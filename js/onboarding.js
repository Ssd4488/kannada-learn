// Onboarding flow + PWA install prompt
const Onboarding = {
    LEVELS: [
        { id: 'beginner', icon: '🌱', label: 'Beginner', desc: 'Starting from zero' },
        { id: 'basics', icon: '📗', label: 'Know Basics', desc: 'Some words & phrases' },
        { id: 'intermediate', icon: '📘', label: 'Intermediate', desc: 'Can hold conversations' },
        { id: 'advanced', icon: '📕', label: 'Advanced', desc: 'Want to polish fluency' },
    ],

    GOALS: [
        { id: 'travel', label: '✈️ Travel' },
        { id: 'family', label: '👨‍👩‍👧 Family' },
        { id: 'work', label: '💼 Work' },
        { id: 'culture', label: '🎭 Culture' },
        { id: 'fun', label: '🎉 Fun' },
        { id: 'move', label: '🏠 Moving to Karnataka' },
    ],

    DAILY_TARGETS: [
        { id: '5', label: '5 min/day', desc: 'Casual' },
        { id: '10', label: '10 min/day', desc: 'Regular' },
        { id: '20', label: '20 min/day', desc: 'Serious' },
        { id: '30', label: '30 min/day', desc: 'Intensive' },
    ],

    _step: 0,
    _data: { level: null, goals: [], dailyTarget: '10' },

    shouldShow() {
        return !localStorage.getItem('onboarding_done');
    },

    show() {
        if (!this.shouldShow()) return;
        this._step = 0;
        this._render();
    },

    _render() {
        let existing = document.getElementById('onboard-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'onboard-overlay';
        overlay.className = 'onboard-overlay';

        const steps = [this._stepLevel, this._stepGoals, this._stepTarget, this._stepDone];
        const dots = Array.from({ length: steps.length }, (_, i) =>
            `<div class="onboard-dot ${i === this._step ? 'active' : ''}"></div>`
        ).join('');

        overlay.innerHTML = `<div class="onboard-card">
            <div class="onboard-step-dots">${dots}</div>
            ${steps[this._step].call(this)}
        </div>`;

        document.body.appendChild(overlay);
    },

    _stepLevel() {
        return `
            <h2>🙏 Welcome!</h2>
            <p>What's your Kannada level?</p>
            <div class="onboard-options">
                ${this.LEVELS.map(l => `
                    <div class="onboard-opt ${this._data.level === l.id ? 'selected' : ''}"
                         onclick="Onboarding._selectLevel('${l.id}')">
                        <span class="onboard-opt-icon">${l.icon}</span>
                        <span class="onboard-opt-label">${l.label}</span>
                    </div>
                `).join('')}
            </div>
            <button class="btn btn-primary" onclick="Onboarding._next()" ${!this._data.level ? 'disabled style="opacity:0.5"' : ''}>Next →</button>
        `;
    },

    _stepGoals() {
        return `
            <h2>🎯 Your Goals</h2>
            <p>Why are you learning Kannada? (pick any)</p>
            <div class="onboard-goals">
                ${this.GOALS.map(g => `
                    <div class="onboard-goal ${this._data.goals.includes(g.id) ? 'selected' : ''}"
                         onclick="Onboarding._toggleGoal('${g.id}')">
                        ${g.label}
                    </div>
                `).join('')}
            </div>
            <button class="btn btn-primary" onclick="Onboarding._next()">Next →</button>
        `;
    },

    _stepTarget() {
        return `
            <h2>⏱️ Daily Goal</h2>
            <p>How much time per day?</p>
            <div class="onboard-options">
                ${this.DAILY_TARGETS.map(t => `
                    <div class="onboard-opt ${this._data.dailyTarget === t.id ? 'selected' : ''}"
                         onclick="Onboarding._selectTarget('${t.id}')">
                        <span class="onboard-opt-icon">⏱️</span>
                        <span class="onboard-opt-label">${t.label}</span>
                    </div>
                `).join('')}
            </div>
            <button class="btn btn-primary" onclick="Onboarding._next()">Let's Go! 🚀</button>
        `;
    },

    _stepDone() {
        return `
            <h2>🎉 You're all set!</h2>
            <p>Your learning journey begins now.</p>
            <div style="font-size:3rem;margin:1rem 0">ಕನ್ನಡ</div>
            <p style="color:var(--primary);font-weight:600">Personalized for you as a ${this.LEVELS.find(l => l.id === this._data.level)?.label || 'Beginner'}</p>
            <button class="btn btn-primary" onclick="Onboarding._finish()" style="margin-top:1rem">Start Learning →</button>
        `;
    },

    _selectLevel(id) {
        this._data.level = id;
        this._render();
    },

    _toggleGoal(id) {
        const idx = this._data.goals.indexOf(id);
        if (idx >= 0) this._data.goals.splice(idx, 1);
        else this._data.goals.push(id);
        this._render();
    },

    _selectTarget(id) {
        this._data.dailyTarget = id;
        this._render();
    },

    _next() {
        if (this._step === 0 && !this._data.level) return;
        this._step++;
        this._render();
    },

    _finish() {
        localStorage.setItem('onboarding_done', '1');
        localStorage.setItem('user_settings', JSON.stringify(this._data));

        // Save to Firestore if logged in
        if (typeof db !== 'undefined' && typeof Gamify !== 'undefined' && Gamify._uid) {
            db.collection('users').doc(Gamify._uid).update({
                'settings.level': this._data.level,
                'settings.goals': this._data.goals,
                'settings.dailyTarget': this._data.dailyTarget,
                'settings.onboardedAt': new Date().toISOString(),
            }).catch(() => {});
        }

        document.getElementById('onboard-overlay')?.remove();
    }
};

// ── PWA Install Prompt ──
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;

    if (localStorage.getItem('pwa_dismissed')) return;

    setTimeout(() => {
        const banner = document.createElement('div');
        banner.className = 'pwa-install-banner';
        banner.id = 'pwa-banner';
        banner.innerHTML = `
            <div class="pwa-icon">📱</div>
            <div class="pwa-text">
                <div class="pwa-title">Install Learn Kannada</div>
                <div class="pwa-desc">Add to home screen for quick access</div>
            </div>
            <button class="pwa-btn" onclick="installPWA()">Install</button>
            <button class="pwa-close" onclick="dismissPWA()">✕</button>
        `;
        document.body.appendChild(banner);
    }, 3000);
});

function installPWA() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then(() => {
        deferredInstallPrompt = null;
        document.getElementById('pwa-banner')?.remove();
    });
}

function dismissPWA() {
    localStorage.setItem('pwa_dismissed', '1');
    document.getElementById('pwa-banner')?.remove();
}

// Show onboarding after auth if needed
if (typeof auth !== 'undefined') {
    auth.onAuthStateChanged(user => {
        if (user && Onboarding.shouldShow()) {
            setTimeout(() => Onboarding.show(), 500);
        }
    });
}
