// SRS Engine — SM-2 Spaced Repetition with Firestore sync
const SRS = {
    cards: {},
    _uid: null,
    _unsub: null,

    DECKS: {
        vowels:      { label: 'Vowels',    icon: 'ಅ',  source: () => KANNADA_DATA.vowels },
        consonants:  { label: 'Consonants', icon: 'ಕ',  source: () => KANNADA_DATA.consonants },
        numbers:     { label: 'Numbers',    icon: '೧',  source: () => KANNADA_DATA.numbers },
        greetings:   { label: 'Greetings',  icon: '👋', source: () => KANNADA_DATA.greetings },
        dailyPhrases:{ label: 'Daily Phrases', icon: '💬', source: () => KANNADA_DATA.dailyPhrases },
        food:        { label: 'Food',       icon: '🍛', source: () => KANNADA_DATA.food },
        travel:      { label: 'Travel',     icon: '🚌', source: () => KANNADA_DATA.travel },
        colors:      { label: 'Colors',     icon: '🎨', source: () => KANNADA_DATA.colors },
        family:      { label: 'Family',     icon: '👨‍👩‍👧', source: () => KANNADA_DATA.family },
        pronouns:    { label: 'Pronouns',   icon: '👤', source: () => KANNADA_DATA.grammar.pronouns.items },
        verbs:       { label: 'Verbs',      icon: '🏃', source: () => KANNADA_DATA.grammar.commonVerbs.items },
    },

    // SM-2 defaults
    DEFAULT_EASE: 2.5,
    MIN_EASE: 1.3,

    init() {
        if (typeof auth !== 'undefined') {
            auth.onAuthStateChanged(user => {
                if (this._unsub) { this._unsub(); this._unsub = null; }
                if (user) {
                    this._uid = user.uid;
                    this._loadFromFirestore();
                } else {
                    this._uid = null;
                    this._loadFromLocal();
                }
            });
        } else {
            this._loadFromLocal();
        }
    },

    async _loadFromFirestore() {
        const ref = db.collection('users').doc(this._uid);
        const doc = await ref.get();
        if (doc.exists && doc.data().srsCards) {
            this.cards = doc.data().srsCards;
        } else {
            this._loadFromLocal();
            if (Object.keys(this.cards).length > 0) {
                await ref.update({ srsCards: this.cards });
                localStorage.removeItem('kannada-srs');
            }
        }
        this._render();
    },

    _loadFromLocal() {
        try { this.cards = JSON.parse(localStorage.getItem('kannada-srs')) || {}; }
        catch { this.cards = {}; }
        this._render();
    },

    async _save() {
        if (this._uid) {
            await db.collection('users').doc(this._uid).update({ srsCards: this.cards });
        }
        localStorage.setItem('kannada-srs', JSON.stringify(this.cards));
    },

    _cardId(deck, index) {
        return `${deck}_${index}`;
    },

    _getCard(id) {
        return this.cards[id] || null;
    },

    _newCard(deck, index, item) {
        return {
            deck, index,
            front: item.kannada,
            back: item.english + (item.hindi ? ` | ${item.hindi}` : ''),
            transliteration: item.transliteration || item.word || '',
            ease: this.DEFAULT_EASE,
            interval: 0,
            repetitions: 0,
            nextReview: Date.now(),
            lapses: 0
        };
    },

    addDeck(deckKey) {
        const deck = this.DECKS[deckKey];
        if (!deck) return;
        const items = deck.source();
        let added = 0;
        items.forEach((item, i) => {
            const id = this._cardId(deckKey, i);
            if (!this.cards[id]) {
                this.cards[id] = this._newCard(deckKey, i, item);
                added++;
            }
        });
        this._save();
        return added;
    },

    removeDeck(deckKey) {
        Object.keys(this.cards).forEach(id => {
            if (id.startsWith(deckKey + '_')) delete this.cards[id];
        });
        this._save();
    },

    getDueCards() {
        const now = Date.now();
        return Object.entries(this.cards)
            .filter(([_, c]) => c.nextReview <= now)
            .sort((a, b) => a[1].nextReview - b[1].nextReview)
            .map(([id, card]) => ({ id, ...card }));
    },

    getNewCards() {
        return Object.entries(this.cards)
            .filter(([_, c]) => c.repetitions === 0 && c.interval === 0)
            .map(([id, card]) => ({ id, ...card }));
    },

    // SM-2 review: quality 0-5 (0=Again, 1-2=Hard, 3=Good, 4-5=Easy)
    review(cardId, quality) {
        const card = this.cards[cardId];
        if (!card) return;

        if (quality < 3) {
            card.repetitions = 0;
            card.interval = 1;
            card.lapses++;
        } else {
            if (card.repetitions === 0) {
                card.interval = 1;
            } else if (card.repetitions === 1) {
                card.interval = 6;
            } else {
                card.interval = Math.round(card.interval * card.ease);
            }
            card.repetitions++;
        }

        // Update ease factor
        card.ease = Math.max(
            this.MIN_EASE,
            card.ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
        );

        // Set next review (interval in days → ms)
        card.nextReview = Date.now() + card.interval * 24 * 60 * 60 * 1000;
        this._save();
        if (typeof Gamify !== 'undefined') {
            Gamify.trackFlashcard();
            const stats = this.getStats();
            Gamify.updateCardStats(stats.total, stats.mastered);
        }
    },

    getStats() {
        const all = Object.values(this.cards);
        const now = Date.now();
        const due = all.filter(c => c.nextReview <= now).length;
        const newCards = all.filter(c => c.repetitions === 0).length;
        const learning = all.filter(c => c.repetitions > 0 && c.interval < 21).length;
        const mastered = all.filter(c => c.interval >= 21).length;
        return {
            total: all.length,
            due,
            new: newCards,
            learning,
            mastered,
            mastery: all.length ? Math.round((mastered / all.length) * 100) : 0
        };
    },

    getActiveDeckKeys() {
        const keys = new Set();
        Object.values(this.cards).forEach(c => keys.add(c.deck));
        return [...keys];
    },

    // ── UI rendering ──

    _render() {
        this._renderDeckPicker();
        this._renderStats();
        this._renderReviewArea();
    },

    _renderDeckPicker() {
        const el = document.getElementById('srs-decks');
        if (!el) return;
        const active = this.getActiveDeckKeys();
        el.innerHTML = Object.entries(this.DECKS).map(([key, deck]) => {
            const isActive = active.includes(key);
            const count = Object.values(this.cards).filter(c => c.deck === key).length;
            return `
                <button class="deck-btn ${isActive ? 'active' : ''}" data-deck="${key}" onclick="SRS.toggleDeck('${key}')">
                    <span class="deck-icon">${deck.icon}</span>
                    <span class="deck-label">${deck.label}</span>
                    ${isActive ? `<span class="deck-count">${count}</span>` : '<span class="deck-add">+ Add</span>'}
                </button>
            `;
        }).join('');
    },

    toggleDeck(key) {
        if (this.getActiveDeckKeys().includes(key)) {
            this.removeDeck(key);
        } else {
            this.addDeck(key);
        }
        this._render();
    },

    _renderStats() {
        const el = document.getElementById('srs-stats');
        if (!el) return;
        const s = this.getStats();
        el.innerHTML = `
            <div class="srs-stat"><div class="srs-stat-num">${s.due}</div><div class="srs-stat-label">Due Today</div></div>
            <div class="srs-stat"><div class="srs-stat-num">${s.new}</div><div class="srs-stat-label">New</div></div>
            <div class="srs-stat"><div class="srs-stat-num">${s.learning}</div><div class="srs-stat-label">Learning</div></div>
            <div class="srs-stat"><div class="srs-stat-num">${s.mastered}</div><div class="srs-stat-label">Mastered</div></div>
            <div class="srs-stat"><div class="srs-stat-num">${s.mastery}%</div><div class="srs-stat-label">Mastery</div></div>
        `;
    },

    // ── Review session ──

    _queue: [],
    _currentIdx: 0,
    _flipped: false,

    _renderReviewArea() {
        const el = document.getElementById('srs-review');
        if (!el) return;
        const due = this.getDueCards();
        if (due.length === 0) {
            el.innerHTML = `
                <div class="srs-empty">
                    <div style="font-size:3rem;margin-bottom:1rem">🎉</div>
                    <h3>All caught up!</h3>
                    <p>${Object.keys(this.cards).length === 0 ? 'Add some decks above to start learning' : 'No cards due for review. Come back later!'}</p>
                </div>
            `;
            return;
        }
        this._queue = due;
        this._currentIdx = 0;
        this._flipped = false;
        this._showCard();
    },

    _showCard() {
        const el = document.getElementById('srs-review');
        if (!el || this._currentIdx >= this._queue.length) {
            this._renderComplete();
            return;
        }
        const card = this._queue[this._currentIdx];
        const remaining = this._queue.length - this._currentIdx;
        this._flipped = false;

        el.innerHTML = `
            <div class="review-progress">
                <span>${remaining} card${remaining !== 1 ? 's' : ''} remaining</span>
                <div class="review-bar"><div class="review-bar-fill" style="width: ${((this._currentIdx) / this._queue.length) * 100}%"></div></div>
            </div>
            <div class="flashcard" id="flashcard" onclick="SRS.flip()">
                <div class="flashcard-inner">
                    <div class="flashcard-front">
                        <div class="fc-kannada">${card.front}</div>
                        <div class="fc-translit" style="font-size:1.1rem;opacity:0.6;margin-top:0.5rem">${card.transliteration}</div>
                        <div class="fc-hint">Tap to reveal meaning</div>
                    </div>
                    <div class="flashcard-back">
                        <div class="fc-kannada" style="font-size:1.5rem;opacity:0.7">${card.front}</div>
                        <div class="fc-translit">${card.transliteration}</div>
                        <div class="fc-meaning">${card.back}</div>
                    </div>
                </div>
            </div>
            <div class="review-buttons" id="review-buttons" style="display:none">
                <button class="rbtn rbtn-again" onclick="SRS.answer(0)">
                    <span class="rbtn-label">Again</span><span class="rbtn-time">&lt;1m</span>
                </button>
                <button class="rbtn rbtn-hard" onclick="SRS.answer(2)">
                    <span class="rbtn-label">Hard</span><span class="rbtn-time">1d</span>
                </button>
                <button class="rbtn rbtn-good" onclick="SRS.answer(3)">
                    <span class="rbtn-label">Good</span><span class="rbtn-time">${this._nextInterval(card, 3)}d</span>
                </button>
                <button class="rbtn rbtn-easy" onclick="SRS.answer(5)">
                    <span class="rbtn-label">Easy</span><span class="rbtn-time">${this._nextInterval(card, 5)}d</span>
                </button>
            </div>
        `;
        if (typeof speakKannada === 'function') {
            speakKannada(card.front);
        }
        this._initSwipe();
    },

    _nextInterval(card, quality) {
        if (quality < 3) return '<1';
        let interval;
        if (card.repetitions === 0) interval = 1;
        else if (card.repetitions === 1) interval = 6;
        else interval = Math.round(card.interval * card.ease);
        return interval;
    },

    flip() {
        if (this._flipped) return;
        this._flipped = true;
        const fc = document.getElementById('flashcard');
        if (fc) fc.classList.add('flipped');
        const btns = document.getElementById('review-buttons');
        if (btns) btns.style.display = 'flex';
    },

    _initSwipe() {
        const fc = document.getElementById('flashcard');
        if (!fc) return;
        let startX = 0, startY = 0, dx = 0;
        const inner = fc.querySelector('.flashcard-inner');

        fc.addEventListener('touchstart', e => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });

        fc.addEventListener('touchmove', e => {
            if (!this._flipped) return;
            dx = e.touches[0].clientX - startX;
            const dy = Math.abs(e.touches[0].clientY - startY);
            if (Math.abs(dx) > dy) {
                inner.style.transition = 'none';
                inner.style.transform = `rotateY(180deg) translateX(${dx}px) rotate(${dx * 0.05}deg)`;
                inner.style.opacity = Math.max(0.5, 1 - Math.abs(dx) / 300);
            }
        }, { passive: true });

        fc.addEventListener('touchend', () => {
            inner.style.transition = '';
            inner.style.opacity = '';
            if (!this._flipped) return;
            if (Math.abs(dx) > 80) {
                inner.style.transform = `rotateY(180deg) translateX(${dx > 0 ? 400 : -400}px)`;
                setTimeout(() => this.answer(dx > 0 ? 3 : 0), 200);
            } else {
                inner.style.transform = 'rotateY(180deg)';
            }
            dx = 0;
        });
    },

    answer(quality) {
        const card = this._queue[this._currentIdx];
        this.review(card.id, quality);
        this._currentIdx++;
        this._renderStats();
        this._showCard();
    },

    _renderComplete() {
        const el = document.getElementById('srs-review');
        if (!el) return;
        const s = this.getStats();
        el.innerHTML = `
            <div class="srs-empty">
                <div style="font-size:3rem;margin-bottom:1rem">✅</div>
                <h3>Session Complete!</h3>
                <p>You reviewed ${this._queue.length} card${this._queue.length !== 1 ? 's' : ''}.</p>
                <p style="margin-top:0.5rem;color:var(--text-muted)">${s.mastered} mastered · ${s.learning} learning · ${s.new} new</p>
                <button class="btn btn-primary" onclick="SRS._render()" style="margin-top:1.5rem">Back to Overview</button>
            </div>
        `;
    }
};
