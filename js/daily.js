// Daily Challenge System — Phrase of Day, Mini Quiz, Game Rotation, Notifications
const Daily = {
    _today: new Date().toISOString().split('T')[0],

    // Deterministic "random" from date string
    _seedFromDate(dateStr) {
        let h = 0;
        for (let i = 0; i < dateStr.length; i++) {
            h = ((h << 5) - h + dateStr.charCodeAt(i)) | 0;
        }
        return Math.abs(h);
    },

    // ── Phrase of the Day ──

    PHRASES: [
        { kannada: 'ಶುಭೋದಯ', translit: 'Shubhōdaya', english: 'Good morning', usage: 'Greet someone in the morning' },
        { kannada: 'ಶುಭ ರಾತ್ರಿ', translit: 'Shubha rātri', english: 'Good night', usage: 'Say before sleeping' },
        { kannada: 'ಹೇಗಿದ್ದೀರಾ?', translit: 'Hēgiddīrā?', english: 'How are you?', usage: 'Ask about someone\'s well-being (formal)' },
        { kannada: 'ಚೆನ್ನಾಗಿದ್ದೇನೆ', translit: 'Chennāgiddēne', english: 'I am fine', usage: 'Reply to "How are you?"' },
        { kannada: 'ಬನ್ನಿ ಕೂತ್ಕೊಳ್ಳಿ', translit: 'Banni kūtkōḷḷi', english: 'Please sit down', usage: 'Invite someone to sit (formal)' },
        { kannada: 'ಏನು ಬೇಕು?', translit: 'Ēnu bēku?', english: 'What do you want?', usage: 'Ask what someone needs' },
        { kannada: 'ಸ್ವಲ್ಪ ಹೆಲ್ಪ್ ಮಾಡಿ', translit: 'Svalpa help māḍi', english: 'Please help me', usage: 'Ask for help politely' },
        { kannada: 'ಎಷ್ಟು ಹೊತ್ತಾಯಿತು?', translit: 'Eṣṭu hottāyitu?', english: 'What time is it?', usage: 'Ask for the time' },
        { kannada: 'ನನಗೆ ಗೊತ್ತಿಲ್ಲ', translit: 'Nanage gottilla', english: 'I don\'t know', usage: 'Express that you don\'t know something' },
        { kannada: 'ಹೌದು, ಸರಿ', translit: 'Haudu, sari', english: 'Yes, okay', usage: 'Agree with someone' },
        { kannada: 'ಬೇಡ, ಬೇಡ', translit: 'Bēḍa, bēḍa', english: 'No, no', usage: 'Refuse or decline' },
        { kannada: 'ಇನ್ನೊಂದು ಸಾರಿ ಹೇಳಿ', translit: 'Innondu sāri hēḷi', english: 'Please say it again', usage: 'Ask someone to repeat' },
        { kannada: 'ಕನ್ನಡ ಕಲಿಯುತ್ತಿದ್ದೇನೆ', translit: 'Kannaḍa kaliyuttiddēne', english: 'I am learning Kannada', usage: 'Tell someone you\'re learning' },
        { kannada: 'ಊಟ ಮಾಡಿ', translit: 'Ūṭa māḍi', english: 'Please eat', usage: 'Invite someone to eat' },
        { kannada: 'ಬರುತ್ತೇನೆ', translit: 'Baruttēne', english: 'I will come', usage: 'Promise to come' },
        { kannada: 'ಹೋಗಿ ಬರುತ್ತೇನೆ', translit: 'Hōgi baruttēne', english: 'I\'ll go and come back', usage: 'Common Kannada farewell' },
        { kannada: 'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ', translit: 'Tumbā chennāgide', english: 'Very nice / Very good', usage: 'Compliment something' },
        { kannada: 'ಏನು ಮಾಡುತ್ತಿದ್ದೀಯ?', translit: 'Ēnu māḍuttiddīya?', english: 'What are you doing?', usage: 'Ask what someone is doing (informal)' },
        { kannada: 'ನಾಳೆ ಸಿಗೋಣ', translit: 'Nāḷe sigōṇa', english: 'See you tomorrow', usage: 'Casual goodbye for next day' },
        { kannada: 'ಒಂದು ನಿಮಿಷ', translit: 'Ondu nimiṣa', english: 'One minute', usage: 'Ask someone to wait briefly' },
        { kannada: 'ಎಲ್ಲಿದೆ?', translit: 'Ellide?', english: 'Where is it?', usage: 'Ask location of something' },
        { kannada: 'ಬೆಲೆ ಎಷ್ಟು?', translit: 'Bele eṣṭu?', english: 'What\'s the price?', usage: 'Ask cost while shopping' },
        { kannada: 'ನಿಮಗೆ ಧನ್ಯವಾದಗಳು', translit: 'Nimage dhanyavādagaḷu', english: 'Thank you (formal)', usage: 'Express formal gratitude' },
        { kannada: 'ಬಿಸಿ ನೀರು ಕೊಡಿ', translit: 'Bisi nīru koḍi', english: 'Give me hot water', usage: 'Order at restaurant/hotel' },
        { kannada: 'ಮನೆಗೆ ಹೋಗಬೇಕು', translit: 'Manege hōgabēku', english: 'I need to go home', usage: 'Express need to leave' },
        { kannada: 'ಸ್ವಲ್ಪ ಕಾಯಿರಿ', translit: 'Svalpa kāyiri', english: 'Please wait', usage: 'Ask someone to wait (formal)' },
        { kannada: 'ಏನಾಯ್ತು?', translit: 'Ēnāytu?', english: 'What happened?', usage: 'Ask what happened (casual)' },
        { kannada: 'ಬೇಗ ಬನ್ನಿ', translit: 'Bēga banni', english: 'Come quickly', usage: 'Urge someone to come fast' },
        { kannada: 'ಒಳ್ಳೆಯ ದಿನ', translit: 'Oḷḷeya dina', english: 'Good day', usage: 'Wish someone a good day' },
        { kannada: 'ನಾನು ಕನ್ನಡಿಗ', translit: 'Nānu Kannaḍiga', english: 'I am a Kannadiga', usage: 'Identify yourself as a Kannada speaker' },
    ],

    getPhraseOfDay() {
        const seed = this._seedFromDate(this._today);
        return this.PHRASES[seed % this.PHRASES.length];
    },

    // ── Daily Challenge (3-question mini quiz) ──

    _getAllQuizItems() {
        const items = [];
        const d = typeof KANNADA_DATA !== 'undefined' ? KANNADA_DATA : {};
        const categories = ['greetings', 'dailyPhrases', 'food', 'travel', 'colors', 'family'];
        categories.forEach(cat => {
            if (d[cat]) d[cat].forEach(item => items.push(item));
        });
        if (d.grammar?.pronouns?.items) {
            d.grammar.pronouns.items.forEach(item => items.push(item));
        }
        return items;
    },

    generateDailyQuiz() {
        const seed = this._seedFromDate(this._today);
        const items = this._getAllQuizItems();
        if (items.length < 4) return [];

        const questions = [];
        const used = new Set();

        for (let q = 0; q < 3; q++) {
            let idx = (seed * (q + 7) + q * 13) % items.length;
            while (used.has(idx)) idx = (idx + 1) % items.length;
            used.add(idx);

            const correct = items[idx];
            const wrongSet = new Set([idx]);
            const options = [correct.english];

            while (options.length < 4) {
                let wi = (seed * (q + 3) * options.length + options.length * 17) % items.length;
                while (wrongSet.has(wi)) wi = (wi + 1) % items.length;
                wrongSet.add(wi);
                options.push(items[wi].english);
            }

            // Shuffle using Math.random (non-deterministic but fair)
            for (let i = options.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [options[i], options[j]] = [options[j], options[i]];
            }

            questions.push({
                kannada: correct.kannada,
                transliteration: correct.transliteration || correct.translit,
                answer: correct.english,
                options
            });
        }
        return questions;
    },

    // ── Daily Game Rotation ──

    GAME_TYPES: ['match', 'scramble', 'fill'],
    GAME_NAMES: { match: 'Word Match', scramble: 'Letter Scramble', fill: 'Fill the Blank' },
    GAME_ICONS: { match: '🔗', scramble: '🔀', fill: '📝' },

    getDailyGame() {
        const seed = this._seedFromDate(this._today);
        const type = this.GAME_TYPES[seed % this.GAME_TYPES.length];
        return { type, name: this.GAME_NAMES[type], icon: this.GAME_ICONS[type] };
    },

    // ── Completion tracking (Firestore) ──

    async getCompletionStatus() {
        if (typeof db === 'undefined' || typeof Gamify === 'undefined' || !Gamify._uid) {
            return { phrase: false, quiz: false, game: false };
        }
        const doc = await db.collection('users').doc(Gamify._uid).get();
        const dailyData = doc.exists ? (doc.data().dailyChallenge || {}) : {};
        return {
            phrase: dailyData.lastPhrase === this._today,
            quiz: dailyData.lastQuiz === this._today,
            game: dailyData.lastGame === this._today,
        };
    },

    async markComplete(type) {
        if (typeof db === 'undefined' || typeof Gamify === 'undefined' || !Gamify._uid) return;
        const field = `dailyChallenge.last${type.charAt(0).toUpperCase() + type.slice(1)}`;
        await db.collection('users').doc(Gamify._uid).update({ [field]: this._today });
    },

    // ── Notifications (Browser Notification API) ──

    async requestNotificationPermission() {
        if (!('Notification' in window)) return 'unsupported';
        if (Notification.permission === 'granted') return 'granted';
        if (Notification.permission === 'denied') return 'denied';
        const result = await Notification.requestPermission();
        return result;
    },

    scheduleReminder() {
        if (!('Notification' in window) || Notification.permission !== 'granted') return;

        const stored = localStorage.getItem('daily_reminder_set');
        const now = new Date();
        const targetHour = 9;

        if (stored === this._today) return;
        localStorage.setItem('daily_reminder_set', this._today);

        // If before 9am, schedule for today; else skip
        if (now.getHours() < targetHour) {
            const msUntil = new Date(now.getFullYear(), now.getMonth(), now.getDate(), targetHour) - now;
            setTimeout(() => {
                new Notification('🇰🇳 Kannada Daily Challenge!', {
                    body: 'Your daily phrase and quiz are ready. Keep your streak going!',
                    icon: '/favicon.svg',
                    tag: 'daily-challenge',
                });
            }, msUntil);
        }
    },

    sendStreakReminder(streakDays) {
        if (!('Notification' in window) || Notification.permission !== 'granted') return;
        if (streakDays >= 3) {
            new Notification(`🔥 ${streakDays}-Day Streak!`, {
                body: "Don't break your streak! Complete today's challenge.",
                icon: '/favicon.svg',
                tag: 'streak-reminder',
            });
        }
    },

    // ── Render functions ──

    renderPhraseOfDay(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;
        const p = this.getPhraseOfDay();
        el.innerHTML = `
            <div class="daily-phrase-card">
                <div class="daily-phrase-label">📅 Phrase of the Day</div>
                <div class="daily-phrase-kannada">${p.kannada}</div>
                <div class="daily-phrase-translit">${p.translit}</div>
                <div class="daily-phrase-english">${p.english}</div>
                <div class="daily-phrase-usage">💡 ${p.usage}</div>
                <button class="btn btn-sm daily-phrase-listen" onclick="Daily._speakPhrase('${p.kannada.replace(/'/g, "\\'")}')">🔊 Listen</button>
            </div>
        `;
    },

    _speakPhrase(text) {
        if (typeof speakKannada === 'function') speakKannada(text, 0.8);
    },

    renderDailyQuiz(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;
        this._quizEl = el;
        this._questions = this.generateDailyQuiz();
        this._currentQ = 0;
        this._score = 0;
        this._showQuestion();
    },

    _showQuestion() {
        if (this._currentQ >= this._questions.length) {
            this._showQuizResult();
            return;
        }
        const q = this._questions[this._currentQ];
        this._quizEl.innerHTML = `
            <div class="daily-quiz-card">
                <div class="daily-quiz-header">
                    <span>Question ${this._currentQ + 1} / ${this._questions.length}</span>
                    <span class="daily-quiz-score">Score: ${this._score}/${this._currentQ}</span>
                </div>
                <div class="daily-quiz-prompt">
                    <div class="daily-quiz-kannada">${q.kannada}</div>
                    <div class="daily-quiz-translit">${q.transliteration}</div>
                </div>
                <div class="daily-quiz-options">
                    ${q.options.map(opt => `
                        <button class="daily-quiz-opt" onclick="Daily._answerQuiz('${opt.replace(/'/g, "\\'")}')">${opt}</button>
                    `).join('')}
                </div>
            </div>
        `;
    },

    _answerQuiz(selected) {
        const q = this._questions[this._currentQ];
        const correct = selected === q.answer;
        if (correct) this._score++;

        const opts = this._quizEl.querySelectorAll('.daily-quiz-opt');
        opts.forEach(btn => {
            btn.disabled = true;
            if (btn.textContent === q.answer) btn.classList.add('correct');
            if (btn.textContent === selected && !correct) btn.classList.add('wrong');
        });

        setTimeout(() => {
            this._currentQ++;
            this._showQuestion();
        }, 1200);
    },

    async _showQuizResult() {
        const pct = Math.round((this._score / this._questions.length) * 100);
        const perfect = pct === 100;
        const xpEarned = perfect ? 30 : 15;

        this._quizEl.innerHTML = `
            <div class="daily-quiz-result">
                <div class="daily-quiz-emoji">${perfect ? '🎉' : pct >= 67 ? '👏' : '📚'}</div>
                <div class="daily-quiz-result-text">${this._score} / ${this._questions.length} correct</div>
                <div class="daily-quiz-xp">+${xpEarned} XP ${perfect ? '(Perfect Bonus!)' : ''}</div>
                <button class="btn btn-primary" onclick="Daily.renderDailyQuiz('daily-quiz')">Try Again</button>
            </div>
        `;

        if (typeof Gamify !== 'undefined' && Gamify._data) {
            await Gamify.addXP('daily_quiz', xpEarned - (Gamify.XP_REWARDS.daily_quiz || 0));
        }
        await this.markComplete('quiz');
    },

    renderDailyGame(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;
        const game = this.getDailyGame();
        el.innerHTML = `
            <div class="daily-game-card">
                <div class="daily-game-icon">${game.icon}</div>
                <div class="daily-game-name">Today's Game: ${game.name}</div>
                <a class="btn btn-primary" href="${typeof window !== 'undefined' && window.location.pathname.includes('/pages/') ? '' : 'pages/'}games.html">Play Now →</a>
            </div>
        `;
    },

    renderCompletionStatus(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;
        this.getCompletionStatus().then(status => {
            const items = [
                { label: 'Phrase of Day', done: status.phrase, icon: '📅' },
                { label: 'Daily Quiz', done: status.quiz, icon: '❓' },
                { label: 'Daily Game', done: status.game, icon: '🎮' },
            ];
            el.innerHTML = items.map(i => `
                <div class="daily-status-item ${i.done ? 'done' : ''}">
                    <span class="daily-status-icon">${i.done ? '✅' : i.icon}</span>
                    <span class="daily-status-label">${i.label}</span>
                </div>
            `).join('');
        });
    },

    // ── Home page widget ──

    renderHomeWidget(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;
        const phrase = this.getPhraseOfDay();
        const game = this.getDailyGame();
        el.innerHTML = `
            <div class="daily-home-widget">
                <h3 class="daily-home-title">📅 Today's Challenge</h3>
                <div class="daily-home-phrase">
                    <div class="daily-home-phrase-k">${phrase.kannada}</div>
                    <div class="daily-home-phrase-t">${phrase.translit} — ${phrase.english}</div>
                </div>
                <div class="daily-home-actions">
                    <a class="btn btn-sm btn-primary" href="${window.location.pathname.includes('/pages/') ? '' : 'pages/'}daily.html">Start Daily Challenge →</a>
                </div>
            </div>
        `;
    },

    init() {
        this.scheduleReminder();
        if (typeof Gamify !== 'undefined' && Gamify._data && Gamify._data.streak) {
            this.sendStreakReminder(Gamify._data.streak.current);
        }
    }
};

// Add daily_quiz XP reward
if (typeof Gamify !== 'undefined' && Gamify.XP_REWARDS) {
    Gamify.XP_REWARDS.daily_quiz = 15;
    Gamify.XP_REWARDS.daily_perfect = 30;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Daily.init());
} else {
    Daily.init();
}
