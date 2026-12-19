// Mini Games Engine
const Games = {
    _score: 0,
    _total: 0,
    _timer: null,
    _timeLeft: 0,

    // ── Word Match ──
    startWordMatch() {
        this._score = 0;
        this._total = 8;
        this._timeLeft = 60;

        const pool = [
            ...KANNADA_DATA.greetings.map(w => ({ k: w.kannada, e: w.english, t: w.transliteration })),
            ...KANNADA_DATA.food.map(w => ({ k: w.kannada, e: w.english, t: w.transliteration })),
            ...KANNADA_DATA.colors.map(w => ({ k: w.kannada, e: w.english, t: w.transliteration })),
            ...KANNADA_DATA.family.map(w => ({ k: w.kannada, e: w.english, t: w.transliteration })),
        ];
        const words = this._shuffle(pool).slice(0, this._total);

        const area = document.getElementById('game-area');
        const kannadaCol = words.map((w, i) => `<div class="match-item match-left" data-idx="${i}" onclick="Games._selectLeft(this, ${i})">${w.k}<span class="match-translit">${w.t}</span></div>`);
        const englishCol = this._shuffle(words.map((w, i) => ({ ...w, idx: i }))).map(w =>
            `<div class="match-item match-right" data-idx="${w.idx}" onclick="Games._selectRight(this, ${w.idx})">${w.e}</div>`
        );

        area.innerHTML = `
            <div class="game-header">
                <div class="game-score">Score: <span id="gm-score">0</span>/${this._total}</div>
                <div class="game-timer">⏱️ <span id="gm-timer">${this._timeLeft}</span>s</div>
            </div>
            <p class="game-hint">Tap a Kannada word, then tap its English meaning</p>
            <div class="match-grid">
                <div class="match-col">${kannadaCol.join('')}</div>
                <div class="match-col">${englishCol.join('')}</div>
            </div>
        `;
        this._selectedLeft = null;
        this._startTimer();
        document.getElementById('game-select').style.display = 'none';
        area.style.display = 'block';
    },

    _selectedLeft: null,

    _selectLeft(el, idx) {
        document.querySelectorAll('.match-left').forEach(e => e.classList.remove('selected'));
        el.classList.add('selected');
        this._selectedLeft = idx;
    },

    _selectRight(el, idx) {
        if (this._selectedLeft === null) return;
        if (idx === this._selectedLeft) {
            el.classList.add('matched');
            document.querySelector(`.match-left[data-idx="${idx}"]`).classList.add('matched');
            this._score++;
            document.getElementById('gm-score').textContent = this._score;
            this._selectedLeft = null;
            if (this._score >= this._total) this._endGame('Word Match');
        } else {
            el.classList.add('wrong-flash');
            setTimeout(() => el.classList.remove('wrong-flash'), 500);
        }
    },

    // ── Listening Quiz ──
    startListeningQuiz() {
        this._score = 0;
        this._total = 10;
        this._timeLeft = 90;
        this._listeningIdx = 0;

        const pool = [
            ...KANNADA_DATA.greetings,
            ...KANNADA_DATA.food,
            ...KANNADA_DATA.dailyPhrases,
            ...KANNADA_DATA.colors,
        ];
        this._listeningWords = this._shuffle(pool).slice(0, this._total);

        document.getElementById('game-select').style.display = 'none';
        document.getElementById('game-area').style.display = 'block';
        this._startTimer();
        this._showListeningQ();
    },

    _showListeningQ() {
        if (this._listeningIdx >= this._listeningWords.length) {
            this._endGame('Listening Quiz');
            return;
        }

        const word = this._listeningWords[this._listeningIdx];
        const pool = [
            ...KANNADA_DATA.greetings,
            ...KANNADA_DATA.food,
            ...KANNADA_DATA.dailyPhrases,
            ...KANNADA_DATA.colors,
        ];
        const wrongs = this._shuffle(pool.filter(w => w.english !== word.english)).slice(0, 3);
        const options = this._shuffle([word, ...wrongs]);

        const area = document.getElementById('game-area');
        area.innerHTML = `
            <div class="game-header">
                <div class="game-score">Score: <span id="gm-score">${this._score}</span>/${this._total}</div>
                <div class="game-timer">⏱️ <span id="gm-timer">${this._timeLeft}</span>s</div>
            </div>
            <div class="listening-q">
                <div class="listen-prompt">🔊 Listen and pick the correct meaning</div>
                <button class="btn btn-primary listen-btn" onclick="Games._playWord()">▶ Play Sound</button>
                <div class="listen-num">${this._listeningIdx + 1} / ${this._total}</div>
            </div>
            <div class="listen-options">
                ${options.map(o => `<button class="quiz-option" onclick="Games._answerListening(this, '${o.english.replace(/'/g, "\\'")}', '${word.english.replace(/'/g, "\\'")}')">${o.english}</button>`).join('')}
            </div>
        `;
        this._currentListeningWord = word;
        setTimeout(() => this._playWord(), 300);
    },

    _playWord() {
        if (this._currentListeningWord && typeof speakKannada === 'function') {
            speakKannada(this._currentListeningWord.kannada);
        }
    },

    _answerListening(btn, selected, correct) {
        if (btn.classList.contains('correct') || btn.classList.contains('wrong')) return;
        if (selected === correct) {
            btn.classList.add('correct');
            this._score++;
        } else {
            btn.classList.add('wrong');
            document.querySelectorAll('.listen-options .quiz-option').forEach(b => {
                if (b.textContent === correct) b.classList.add('correct');
            });
        }
        setTimeout(() => {
            this._listeningIdx++;
            this._showListeningQ();
        }, 1000);
    },

    // ── Fill in the Blank ──
    startFillBlank() {
        this._score = 0;
        this._total = 8;
        this._timeLeft = 90;
        this._fillIdx = 0;

        const sentences = [
            { sentence: '___ ಹೆಸರು ___', translit: '___ hesaru ___', blank: 'ನನ್ನ', hint: 'My (possessive)', translitOptions: ['Nanna', 'Nīvu', 'Avanu', 'Nāvu'] },
            { sentence: '___ ಚೆನ್ನಾಗಿದ್ದೇನೆ', translit: '___ chennāgiddēne', blank: 'ನಾನು', hint: 'I', translitOptions: ['Nānu', 'Nīnu', 'Avanu', 'Nāvu'] },
            { sentence: 'ನನಗೆ ___ ಬೇಕು', translit: 'Nanage ___ bēku', blank: 'ನೀರು', hint: 'Water', translitOptions: ['Nīru', 'Hālu', 'Kāphi', 'Chahā'] },
            { sentence: '___ ಆಯಿತಾ?', translit: '___ āyitā?', blank: 'ಊಟ', hint: 'Food/Meal', translitOptions: ['Ūṭa', 'Nīru', 'Kāphi', 'Haṇṇu'] },
            { sentence: '___ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?', translit: '___ nildāṇa ellide?', blank: 'ಬಸ್', hint: 'Bus', translitOptions: ['Bus', 'Āṭō', 'Railve', 'Kāru'] },
            { sentence: 'ದಯವಿಟ್ಟು ___ ಮಾತನಾಡಿ', translit: 'Dayaviṭṭu ___ mātanāḍi', blank: 'ನಿಧಾನವಾಗಿ', hint: 'Slowly', translitOptions: ['Nidhānavāgi', 'Bēga', 'Chennāgi', 'Doḍḍa'] },
            { sentence: '___ ಬನ್ನಿ', translit: '___ banni', blank: 'ಹೋಗಿ', hint: 'Go (goodbye)', translitOptions: ['Hōgi', 'Banni', 'Nilli', 'Nōḍi'] },
            { sentence: 'ಎಲ್ಲಿ ___?', translit: 'Elli ___?', blank: 'ಹೋಗಬೇಕು', hint: 'Should go', translitOptions: ['Hōgabēku', 'Baruvenu', 'Māḍuvenu', 'Nōḍuvenu'] },
        ];
        this._fillSentences = this._shuffle(sentences).slice(0, this._total);

        document.getElementById('game-select').style.display = 'none';
        document.getElementById('game-area').style.display = 'block';
        this._startTimer();
        this._showFillQ();
    },

    _showFillQ() {
        if (this._fillIdx >= this._fillSentences.length) {
            this._endGame('Fill in the Blank');
            return;
        }
        const q = this._fillSentences[this._fillIdx];
        const display = q.sentence.replace('___', '<span class="blank-slot">___</span>');
        const options = this._shuffle(q.translitOptions);

        const area = document.getElementById('game-area');
        area.innerHTML = `
            <div class="game-header">
                <div class="game-score">Score: <span id="gm-score">${this._score}</span>/${this._total}</div>
                <div class="game-timer">⏱️ <span id="gm-timer">${this._timeLeft}</span>s</div>
            </div>
            <div class="fill-q">
                <div class="fill-num">${this._fillIdx + 1} / ${this._total}</div>
                <div class="fill-sentence">${display}</div>
                <div class="fill-translit" style="color:var(--text-muted);font-size:0.95rem;margin-top:0.25rem;font-style:italic">${q.translit.replace('___', '<span style="color:var(--primary)">___</span>')}</div>
                <div class="fill-hint">Hint: ${q.hint}</div>
            </div>
            <div class="fill-options">
                ${options.map(o => `<button class="quiz-option" onclick="Games._answerFill(this, '${o}', '${q.translitOptions[0]}')">${o}</button>`).join('')}
            </div>
        `;
    },

    _answerFill(btn, selected, correct) {
        if (btn.classList.contains('correct') || btn.classList.contains('wrong')) return;
        if (selected === correct) {
            btn.classList.add('correct');
            this._score++;
        } else {
            btn.classList.add('wrong');
            document.querySelectorAll('.fill-options .quiz-option').forEach(b => {
                if (b.textContent === correct) b.classList.add('correct');
            });
        }
        setTimeout(() => {
            this._fillIdx++;
            this._showFillQ();
        }, 1000);
    },

    // ── Utilities ──
    _shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    },

    _startTimer() {
        clearInterval(this._timer);
        this._timer = setInterval(() => {
            this._timeLeft--;
            const el = document.getElementById('gm-timer');
            if (el) el.textContent = this._timeLeft;
            if (this._timeLeft <= 0) {
                clearInterval(this._timer);
                this._endGame('Time Up');
            }
        }, 1000);
    },

    _endGame(name) {
        clearInterval(this._timer);
        const pct = Math.round((this._score / this._total) * 100);
        let stars = pct >= 90 ? '⭐⭐⭐' : pct >= 70 ? '⭐⭐' : pct >= 50 ? '⭐' : '';
        const area = document.getElementById('game-area');
        area.innerHTML = `
            <div class="game-complete">
                <div class="game-stars">${stars || '💪'}</div>
                <h2>${name} Complete!</h2>
                <div class="game-final-score">${this._score} / ${this._total}</div>
                <div class="game-final-pct">${pct}%</div>
                <button class="btn btn-primary" onclick="Games.backToMenu()" style="margin-top:1.5rem">Play Again</button>
            </div>
        `;
        if (typeof tracker !== 'undefined') tracker.saveGameResult(this._score, this._total, name);
        if (typeof Gamify !== 'undefined') Gamify.trackGame(pct);
    },

    backToMenu() {
        document.getElementById('game-area').style.display = 'none';
        document.getElementById('game-select').style.display = 'block';
        clearInterval(this._timer);
    }
};
