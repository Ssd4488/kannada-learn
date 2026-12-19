// Gamification — XP, Levels, Badges, Streaks, Leaderboard
const Gamify = {
    _uid: null,
    _data: null,

    LEVELS: [
        { name: 'Beginner',      minXP: 0 },
        { name: 'Explorer',      minXP: 100 },
        { name: 'Learner',       minXP: 300 },
        { name: 'Intermediate',  minXP: 600 },
        { name: 'Skilled',       minXP: 1000 },
        { name: 'Advanced',      minXP: 1500 },
        { name: 'Expert',        minXP: 2500 },
        { name: 'Fluent',        minXP: 4000 },
    ],

    XP_REWARDS: {
        quiz_complete: 20,
        quiz_perfect: 50,
        lesson_view: 5,
        flashcard_review: 2,
        game_complete: 15,
        game_perfect: 40,
        chat_message: 3,
        daily_login: 10,
        streak_bonus_7: 50,
        streak_bonus_30: 200,
        streak_bonus_100: 500,
        daily_quiz: 25,
        scenario_complete: 30,
    },

    BADGES: [
        { id: 'first_quiz',     name: 'First Quiz',       icon: '📝', desc: 'Complete your first quiz',              check: d => (d.stats?.quizzes || 0) >= 1 },
        { id: 'quiz_master',    name: 'Quiz Master',      icon: '🏆', desc: 'Score 100% on any quiz',               check: d => d.stats?.perfectQuizzes >= 1 },
        { id: 'speed_demon',    name: 'Speed Demon',      icon: '⚡', desc: 'Finish a game in under 30 seconds',     check: d => d.stats?.fastGames >= 1 },
        { id: 'word_learner',   name: 'Word Learner',     icon: '📖', desc: 'Add 10 flashcards to study',           check: d => d.stats?.totalCards >= 10 },
        { id: 'word_master',    name: 'Word Master',      icon: '🎓', desc: 'Master 20 flashcards',                 check: d => d.stats?.masteredCards >= 20 },
        { id: 'vowel_master',   name: 'Vowel Master',     icon: 'ಅ',  desc: 'Review all 15 vowel cards',            check: d => d.stats?.vowelsReviewed >= 15 },
        { id: 'chatter',        name: 'Chatterbox',       icon: '💬', desc: 'Send 20 AI chat messages',             check: d => d.stats?.chatMessages >= 20 },
        { id: 'streak_7',       name: 'Week Warrior',     icon: '🔥', desc: '7-day learning streak',                check: d => d.streak?.current >= 7 },
        { id: 'streak_30',      name: 'Monthly Master',   icon: '🌟', desc: '30-day learning streak',               check: d => d.streak?.current >= 30 },
        { id: 'streak_100',     name: 'Centurion',        icon: '💎', desc: '100-day learning streak',              check: d => d.streak?.current >= 100 },
        { id: 'explorer',       name: 'Explorer',         icon: '🗺️', desc: 'Visit all pages',                      check: d => d.stats?.pagesVisited >= 8 },
        { id: 'level_5',        name: 'Rising Star',      icon: '⭐', desc: 'Reach level 5 (Skilled)',              check: d => (d.xp?.total || 0) >= 1000 },
    ],

    init() {
        if (typeof auth === 'undefined') return;
        auth.onAuthStateChanged(async user => {
            if (user) {
                this._uid = user.uid;
                await this._load();
                this._updateStreak();
                this._checkBadges();
                this._renderAll();
                const gh = document.getElementById('gamify-home');
                if (gh) gh.style.display = 'block';
            } else {
                this._uid = null;
                this._data = null;
                const gh = document.getElementById('gamify-home');
                if (gh) gh.style.display = 'none';
            }
        });
    },

    async _load() {
        const ref = db.collection('users').doc(this._uid);
        const doc = await ref.get();
        if (doc.exists) {
            this._data = {
                xp: doc.data().xp || { total: 0, history: [] },
                badges: doc.data().badges || { earned: [] },
                streak: doc.data().streak || { current: 0, longest: 0, lastDate: null },
                stats: doc.data().gamifyStats || {},
                displayName: doc.data().displayName || 'Anonymous',
                photoURL: doc.data().photoURL || '',
            };
        } else {
            this._data = {
                xp: { total: 0, history: [] },
                badges: { earned: [] },
                streak: { current: 0, longest: 0, lastDate: null },
                stats: {},
                displayName: 'Anonymous',
                photoURL: '',
            };
        }
    },

    async _save() {
        if (!this._uid || !this._data) return;
        await db.collection('users').doc(this._uid).update({
            xp: this._data.xp,
            badges: this._data.badges,
            streak: this._data.streak,
            gamifyStats: this._data.stats,
        });
        this._updateLeaderboard();
    },

    // ── XP ──

    async addXP(type, extra) {
        if (!this._data) return;
        const amount = (this.XP_REWARDS[type] || 0) + (extra || 0);
        if (amount <= 0) return;

        const streakMultiplier = this._data.streak.current >= 7 ? 1.5 : 1;
        const finalXP = Math.round(amount * streakMultiplier);

        this._data.xp.total += finalXP;
        this._data.xp.history.push({ type, amount: finalXP, date: new Date().toISOString() });
        if (this._data.xp.history.length > 100) this._data.xp.history = this._data.xp.history.slice(-100);

        await this._save();
        this._showXPToast(finalXP, type);
        this._checkBadges();
        this._renderAll();
    },

    getLevel() {
        if (!this._data) return this.LEVELS[0];
        const xp = this._data.xp.total;
        for (let i = this.LEVELS.length - 1; i >= 0; i--) {
            if (xp >= this.LEVELS[i].minXP) return { ...this.LEVELS[i], idx: i };
        }
        return { ...this.LEVELS[0], idx: 0 };
    },

    getNextLevel() {
        const current = this.getLevel();
        return this.LEVELS[current.idx + 1] || null;
    },

    getLevelProgress() {
        if (!this._data) return 0;
        const current = this.getLevel();
        const next = this.getNextLevel();
        if (!next) return 100;
        const range = next.minXP - current.minXP;
        const progress = this._data.xp.total - current.minXP;
        return Math.round((progress / range) * 100);
    },

    // ── Streaks ──

    _updateStreak() {
        if (!this._data) return;
        const today = new Date().toISOString().split('T')[0];
        const last = this._data.streak.lastDate;

        if (last === today) return;

        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        if (last === yesterday) {
            this._data.streak.current++;
        } else if (last !== today) {
            this._data.streak.current = 1;
        }
        this._data.streak.lastDate = today;
        this._data.streak.longest = Math.max(this._data.streak.longest, this._data.streak.current);

        this._save();
        this.addXP('daily_login');

        if (this._data.streak.current === 7) this.addXP('streak_bonus_7');
        if (this._data.streak.current === 30) this.addXP('streak_bonus_30');
        if (this._data.streak.current === 100) this.addXP('streak_bonus_100');
    },

    // ── Badges ──

    _checkBadges() {
        if (!this._data) return;
        let newBadge = false;
        this.BADGES.forEach(badge => {
            if (!this._data.badges.earned.includes(badge.id) && badge.check(this._data)) {
                this._data.badges.earned.push(badge.id);
                newBadge = true;
                this._showBadgeToast(badge);
            }
        });
        if (newBadge) this._save();
    },

    // ── Stats helpers (called from other modules) ──

    async trackQuiz(pct) {
        if (!this._data) return;
        this._data.stats.quizzes = (this._data.stats.quizzes || 0) + 1;
        if (pct >= 100) this._data.stats.perfectQuizzes = (this._data.stats.perfectQuizzes || 0) + 1;
        await this.addXP(pct >= 100 ? 'quiz_perfect' : 'quiz_complete');
    },

    async trackGame(pct, timeSpent) {
        if (!this._data) return;
        this._data.stats.gamesPlayed = (this._data.stats.gamesPlayed || 0) + 1;
        if (timeSpent && timeSpent < 30) this._data.stats.fastGames = (this._data.stats.fastGames || 0) + 1;
        if (pct >= 100) this._data.stats.perfectGames = (this._data.stats.perfectGames || 0) + 1;
        await this.addXP(pct >= 100 ? 'game_perfect' : 'game_complete');
    },

    async trackChat() {
        if (!this._data) return;
        this._data.stats.chatMessages = (this._data.stats.chatMessages || 0) + 1;
        await this.addXP('chat_message');
    },

    async trackFlashcard() {
        if (!this._data) return;
        this._data.stats.flashcardsReviewed = (this._data.stats.flashcardsReviewed || 0) + 1;
        await this.addXP('flashcard_review');
    },

    async trackPageVisit(page) {
        if (!this._data) return;
        if (!this._data.stats.visitedPages) this._data.stats.visitedPages = [];
        if (!this._data.stats.visitedPages.includes(page)) {
            this._data.stats.visitedPages.push(page);
            this._data.stats.pagesVisited = this._data.stats.visitedPages.length;
            await this.addXP('lesson_view');
        }
    },

    updateCardStats(totalCards, masteredCards) {
        if (!this._data) return;
        this._data.stats.totalCards = totalCards;
        this._data.stats.masteredCards = masteredCards;
        this._checkBadges();
        this._save();
    },

    // ── Leaderboard ──

    async _updateLeaderboard() {
        if (!this._uid || !this._data) return;
        await db.collection('leaderboard').doc(this._uid).set({
            uid: this._uid,
            name: this._data.displayName,
            photoURL: this._data.photoURL,
            xp: this._data.xp.total,
            level: this.getLevel().name,
            streak: this._data.streak.current,
            badges: this._data.badges.earned.length,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        });
    },

    async getLeaderboard(sortBy = 'xp') {
        const snap = await db.collection('leaderboard').orderBy(sortBy, 'desc').limit(20).get();
        return snap.docs.map(d => d.data());
    },

    // ── UI ──

    _showXPToast(amount, type) {
        const toast = document.createElement('div');
        toast.className = 'xp-toast';
        toast.innerHTML = `+${amount} XP`;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 2000);
    },

    _showBadgeToast(badge) {
        const toast = document.createElement('div');
        toast.className = 'badge-toast';
        toast.innerHTML = `<span class="badge-toast-icon">${badge.icon}</span><span>Badge Unlocked: ${badge.name}</span>`;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
    },

    _renderAll() {
        this._renderXPBar();
        this._renderBadgeGrid();
        this._renderStreakWidget();
    },

    _renderXPBar() {
        const el = document.getElementById('xp-bar');
        if (!el || !this._data) return;
        const level = this.getLevel();
        const next = this.getNextLevel();
        const pct = this.getLevelProgress();
        el.innerHTML = `
            <div class="xp-level">${level.name}</div>
            <div class="xp-bar-track">
                <div class="xp-bar-fill" style="width:${pct}%"></div>
            </div>
            <div class="xp-info">
                <span>${this._data.xp.total} XP</span>
                ${next ? `<span>${next.minXP - this._data.xp.total} XP to ${next.name}</span>` : '<span>Max Level!</span>'}
            </div>
        `;
    },

    _renderBadgeGrid() {
        const el = document.getElementById('badge-grid');
        if (!el || !this._data) return;
        el.innerHTML = this.BADGES.map(b => {
            const earned = this._data.badges.earned.includes(b.id);
            return `<div class="badge-item ${earned ? 'earned' : 'locked'}" title="${b.desc}">
                <span class="badge-icon">${earned ? b.icon : '🔒'}</span>
                <span class="badge-name">${b.name}</span>
            </div>`;
        }).join('');
    },

    _renderStreakWidget() {
        const el = document.getElementById('streak-widget');
        if (!el || !this._data) return;
        const s = this._data.streak;
        el.innerHTML = `
            <div class="streak-flame">${s.current > 0 ? '🔥' : '❄️'}</div>
            <div class="streak-num">${s.current}</div>
            <div class="streak-label">Day Streak</div>
            <div class="streak-best">Best: ${s.longest} days</div>
        `;
    },

    async renderLeaderboard(containerId, sortBy = 'xp') {
        const el = document.getElementById(containerId);
        if (!el) return;
        el.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:2rem">Loading...</div>';
        const entries = await this.getLeaderboard(sortBy);
        if (entries.length === 0) {
            el.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:2rem">No entries yet. Start learning to appear!</div>';
            return;
        }
        el.innerHTML = entries.map((e, i) => {
            const initial = (e.name || '?')[0];
            const fallbackAvatar = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%237C3AED"/><text x="20" y="26" text-anchor="middle" fill="white" font-size="18">' + initial + '</text></svg>');
            const rank = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1;
            const me = e.uid === this._uid ? 'lb-me' : '';
            return `<div class="lb-row ${me}">
                <div class="lb-rank">${rank}</div>
                <img class="lb-avatar" src="${e.photoURL || fallbackAvatar}" onerror="this.src='${fallbackAvatar}';this.onerror=null" alt="">
                <div class="lb-info">
                    <div class="lb-name">${e.name || 'Anonymous'}</div>
                    <div class="lb-meta">${e.level} · 🔥${e.streak} · ${e.badges} badges</div>
                </div>
                <div class="lb-xp">${e.xp} XP</div>
            </div>`;
        }).join('');
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Gamify.init());
} else {
    Gamify.init();
}
