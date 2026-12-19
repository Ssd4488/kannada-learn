// Progress Tracker — syncs to Firestore when logged in, localStorage fallback
const tracker = {
    _cache: null,
    _uid: null,
    _unsubscribe: null,

    init() {
        if (typeof auth === 'undefined') return;
        auth.onAuthStateChanged(user => {
            if (this._unsubscribe) { this._unsubscribe(); this._unsubscribe = null; }
            if (user) {
                this._uid = user.uid;
                this._listenToFirestore();
                this._migrateLocalToFirestore();
            } else {
                this._uid = null;
                this._cache = null;
            }
            this._renderDashboard();
        });
    },

    _getRef() {
        return this._uid ? db.collection('users').doc(this._uid) : null;
    },

    _listenToFirestore() {
        const ref = this._getRef();
        if (!ref) return;
        this._unsubscribe = ref.onSnapshot(doc => {
            if (doc.exists) {
                this._cache = doc.data().progress || {};
                this._renderDashboard();
            }
        });
    },

    async _migrateLocalToFirestore() {
        const local = this._getLocal();
        if (!local || Object.keys(local).length === 0) return;
        const ref = this._getRef();
        if (!ref) return;
        const doc = await ref.get();
        const existing = doc.exists ? (doc.data().progress || {}) : {};
        const merged = this._mergeProgress(existing, local);
        await ref.update({ progress: merged });
        localStorage.removeItem('kannada-progress');
        localStorage.removeItem('kannada-quiz-best');
    },

    _mergeProgress(cloud, local) {
        const merged = { ...cloud };
        if (local.visited) {
            merged.visited = [...new Set([...(cloud.visited || []), ...local.visited])];
        }
        if (local.quizHistory) {
            merged.quizHistory = [...(cloud.quizHistory || []), ...(local.quizHistory || [])];
        }
        if (local.lessonsCompleted) {
            merged.lessonsCompleted = [...new Set([...(cloud.lessonsCompleted || []), ...local.lessonsCompleted])];
        }
        if (local.lastQuizScore !== undefined) {
            const cloudBest = cloud.bestQuizScore || 0;
            merged.bestQuizScore = Math.max(cloudBest, local.lastQuizScore);
        }
        if (local.chatCount) {
            merged.chatCount = (cloud.chatCount || 0) + local.chatCount;
        }
        merged.totalQuizzes = (merged.quizHistory || []).length;
        return merged;
    },

    _getLocal() {
        try { return JSON.parse(localStorage.getItem('kannada-progress')) || {}; }
        catch { return {}; }
    },

    _setLocal(data) {
        const current = this._getLocal();
        localStorage.setItem('kannada-progress', JSON.stringify({ ...current, ...data }));
    },

    async get() {
        if (this._uid && this._cache) return this._cache;
        return this._getLocal();
    },

    async saveQuizResult(score, total, type) {
        const pct = Math.round((score / total) * 100);
        const entry = {
            score, total, pct, type,
            date: new Date().toISOString()
        };

        if (this._uid) {
            const ref = this._getRef();
            const doc = await ref.get();
            const prog = doc.exists ? (doc.data().progress || {}) : {};
            const history = prog.quizHistory || [];
            history.push(entry);
            const best = Math.max(prog.bestQuizScore || 0, pct);
            await ref.update({
                progress: {
                    ...prog,
                    quizHistory: history,
                    bestQuizScore: best,
                    lastQuizScore: pct,
                    lastQuizDate: entry.date,
                    totalQuizzes: history.length
                }
            });
        } else {
            const local = this._getLocal();
            local.quizHistory = local.quizHistory || [];
            local.quizHistory.push(entry);
            local.lastQuizScore = pct;
            local.lastQuizDate = entry.date;
            const best = parseInt(localStorage.getItem('kannada-quiz-best') || '0');
            if (pct > best) localStorage.setItem('kannada-quiz-best', pct);
            localStorage.setItem('kannada-progress', JSON.stringify(local));
        }
    },

    async markLessonComplete(lessonId) {
        if (this._uid) {
            const ref = this._getRef();
            const doc = await ref.get();
            const prog = doc.exists ? (doc.data().progress || {}) : {};
            const completed = prog.lessonsCompleted || [];
            if (!completed.includes(lessonId)) {
                completed.push(lessonId);
                await ref.update({
                    progress: { ...prog, lessonsCompleted: completed }
                });
            }
        } else {
            const local = this._getLocal();
            local.lessonsCompleted = local.lessonsCompleted || [];
            if (!local.lessonsCompleted.includes(lessonId)) {
                local.lessonsCompleted.push(lessonId);
                localStorage.setItem('kannada-progress', JSON.stringify(local));
            }
        }
    },

    async incrementChatCount() {
        if (this._uid) {
            const ref = this._getRef();
            const doc = await ref.get();
            const prog = doc.exists ? (doc.data().progress || {}) : {};
            await ref.update({
                progress: { ...prog, chatCount: (prog.chatCount || 0) + 1 }
            });
        } else {
            const local = this._getLocal();
            local.chatCount = (local.chatCount || 0) + 1;
            localStorage.setItem('kannada-progress', JSON.stringify(local));
        }
    },

    async saveGameResult(score, total, gameName) {
        const pct = Math.round((score / total) * 100);
        const entry = { score, total, pct, type: 'game', game: gameName, date: new Date().toISOString() };
        if (this._uid) {
            const ref = this._getRef();
            const doc = await ref.get();
            const prog = doc.exists ? (doc.data().progress || {}) : {};
            const history = prog.gameHistory || [];
            history.push(entry);
            if (history.length > 50) history.splice(0, history.length - 50);
            await ref.update({ progress: { ...prog, gameHistory: history, totalGames: history.length } });
        } else {
            const local = this._getLocal();
            local.gameHistory = local.gameHistory || [];
            local.gameHistory.push(entry);
            localStorage.setItem('kannada-progress', JSON.stringify(local));
        }
    },

    async saveChatMessage(role, text) {
        if (!this._uid) return;
        const ref = this._getRef();
        await ref.collection('chatHistory').add({
            role, text,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
    },

    _renderDashboard() {
        const container = document.getElementById('progress-dashboard');
        if (!container) return;

        const data = this._uid ? (this._cache || {}) : this._getLocal();
        const quizzes = data.totalQuizzes || (data.quizHistory || []).length || 0;
        const best = data.bestQuizScore || parseInt(localStorage.getItem('kannada-quiz-best') || '0');
        const lessonsArr = data.lessonsCompleted || [];
        const lessons = lessonsArr.length;
        const totalLessons = 5;
        const lessonPct = Math.round((lessons / totalLessons) * 100);
        const chats = data.chatCount || 0;
        const games = data.totalGames || (data.gameHistory || []).length || 0;
        const isLoggedIn = !!this._uid;

        const allActivity = [
            ...(data.quizHistory || []).map(e => ({ ...e, actType: 'Quiz' })),
            ...(data.gameHistory || []).map(e => ({ ...e, actType: e.game || 'Game' })),
        ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

        const activityHTML = allActivity.length ? allActivity.map(a => {
            const d = new Date(a.date);
            const dateStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
            const icoName = a.actType === 'Quiz' ? 'file-text' : 'gamepad-2';
            const icoColor = a.actType === 'Quiz' ? 'accent-gold' : 'accent-green';
            return `<div class="activity-row">
                <div class="activity-icon-wrap ${icoColor}"><i data-lucide="${icoName}" class="act-ico"></i></div>
                <span class="activity-name">${a.actType}</span>
                <span class="activity-score">${a.pct}%</span>
                <span class="activity-date">${dateStr}</span>
            </div>`;
        }).join('') : '<div style="color:var(--text-muted);text-align:center;padding:1rem">No activity yet. Take a quiz or play a game!</div>';

        const nextLesson = ['tab-vowels','tab-consonants','tab-numbers','tab-greetings','tab-grammar'].find(l => !lessonsArr.includes(l));
        const continueBtn = nextLesson ? `<a href="pages/lessons.html#${nextLesson}" class="btn btn-primary" style="margin-top:1rem">Continue Learning</a>` : '';

        container.innerHTML = `
            <div class="dashboard-header">
                <h2 class="section-title">Your Progress</h2>
                ${!isLoggedIn ? '<p class="section-subtitle">Sign in to sync progress across devices</p>' : '<p class="section-subtitle">Synced to your account</p>'}
            </div>
            <div class="progress-overview">
                <div class="progress-label">Lessons: ${lessons}/${totalLessons}</div>
                <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${lessonPct}%"></div></div>
                ${continueBtn}
            </div>
            <div class="dashboard-grid">
                <div class="dash-card">
                    <div class="dash-icon-wrap accent-gold"><i data-lucide="file-text" class="dash-ico"></i></div>
                    <div class="dash-num">${quizzes}</div>
                    <div class="dash-label">Quizzes</div>
                </div>
                <div class="dash-card">
                    <div class="dash-icon-wrap accent-orange"><i data-lucide="trophy" class="dash-ico"></i></div>
                    <div class="dash-num">${best}%</div>
                    <div class="dash-label">Best Score</div>
                </div>
                <div class="dash-card">
                    <div class="dash-icon-wrap accent-green"><i data-lucide="gamepad-2" class="dash-ico"></i></div>
                    <div class="dash-num">${games}</div>
                    <div class="dash-label">Games</div>
                </div>
                <div class="dash-card">
                    <div class="dash-icon-wrap accent-gold"><i data-lucide="message-circle" class="dash-ico"></i></div>
                    <div class="dash-num">${chats}</div>
                    <div class="dash-label">AI Chats</div>
                </div>
            </div>
            <div class="activity-section">
                <h3 class="section-subtitle" style="font-weight:600;margin-bottom:0.75rem">Recent Activity</h3>
                ${activityHTML}
            </div>
        `;
        container.style.display = 'block';
        if (typeof lucide !== 'undefined') lucide.createIcons({ attrs: { class: '' } });
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => tracker.init());
} else {
    tracker.init();
}
