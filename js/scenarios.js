// Conversation Scenarios & Pronunciation Scorer
const Scenarios = {
    _history: [],
    _currentScenario: null,
    _turnCount: 0,
    _recognition: null,
    _isListening: false,

    SCENARIOS: [
        {
            id: 'restaurant',
            title: 'At the Restaurant',
            icon: '🍽️',
            desc: 'Order food and drinks at a Kannada restaurant',
            setup: 'You are at a restaurant in Bangalore. The waiter comes to your table.',
            aiRole: 'a waiter at a restaurant in Bangalore',
            starterLine: 'Namaskāra! Yēnu bēku? (Hello! What would you like?)',
            hints: ['I want dosa', 'Give me coffee', 'What is today\'s special?', 'The bill please'],
        },
        {
            id: 'auto',
            title: 'In an Auto Rickshaw',
            icon: '🛺',
            desc: 'Negotiate and ride an auto in Bangalore',
            setup: 'You need to get to MG Road. You see an auto rickshaw.',
            aiRole: 'an auto rickshaw driver in Bangalore',
            starterLine: 'Yelli hogbēku sir/madam? (Where do you want to go?)',
            hints: ['I want to go to MG Road', 'How much?', 'Too expensive, reduce please', 'Use meter'],
        },
        {
            id: 'market',
            title: 'At the Market',
            icon: '🛒',
            desc: 'Buy vegetables and fruits, bargain prices',
            setup: 'You are at KR Market buying vegetables.',
            aiRole: 'a vegetable vendor at KR Market in Bangalore',
            starterLine: 'Banni banni! Fresh tarkāri ide! (Come come! Fresh vegetables available!)',
            hints: ['How much for tomatoes?', 'Give me 1 kg onions', 'Too expensive', 'Give less price'],
        },
        {
            id: 'meeting',
            title: 'Meeting Someone New',
            icon: '🤝',
            desc: 'Introduce yourself and make small talk',
            setup: 'You are at a party and someone walks up to introduce themselves.',
            aiRole: 'a friendly person you meet at a party in Bangalore',
            starterLine: 'Namaskāra! Nanna hesaru Ravi. Nīvu? (Hello! My name is Ravi. And you?)',
            hints: ['My name is...', 'I am from...', 'I am learning Kannada', 'Nice to meet you'],
        },
        {
            id: 'directions',
            title: 'Asking for Directions',
            icon: '🗺️',
            desc: 'Find your way around the city',
            setup: 'You are lost and need to find the bus station.',
            aiRole: 'a helpful local person on the street in Bangalore',
            starterLine: 'Hēḷi, ēnu bēku? (Tell me, what do you need?)',
            hints: ['Where is bus station?', 'Is it far?', 'Left or right?', 'Thank you very much'],
        },
        {
            id: 'hospital',
            title: 'At the Hospital',
            icon: '🏥',
            desc: 'Describe symptoms and understand a doctor',
            setup: 'You are not feeling well and visit a clinic.',
            aiRole: 'a doctor at a clinic in Bangalore',
            starterLine: 'Namaskāra, ēnu āgide? (Hello, what happened?)',
            hints: ['I have headache', 'I have fever', 'Since yesterday', 'Give me medicine'],
        },
    ],

    init() {
        this._initSpeechRecognition();
    },

    _initSpeechRecognition() {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) return;
        this._recognition = new SR();
        this._recognition.lang = 'kn-IN';
        this._recognition.interimResults = false;
        this._recognition.maxAlternatives = 3;

        this._recognition.onresult = (event) => {
            const results = Array.from(event.results[0]).map(r => ({
                transcript: r.transcript,
                confidence: r.confidence
            }));
            this._onSpeechResult(results);
        };

        this._recognition.onerror = (event) => {
            this._isListening = false;
            this._updateMicBtn();
            if (event.error === 'no-speech') {
                this._addSystemMsg('No speech detected. Try again — speak clearly into the mic.');
            }
        };

        this._recognition.onend = () => {
            this._isListening = false;
            this._updateMicBtn();
        };
    },

    // ── Scenario Flow ──

    startScenario(id) {
        const s = this.SCENARIOS.find(s => s.id === id);
        if (!s) return;
        this._currentScenario = s;
        this._history = [];
        this._turnCount = 0;

        document.getElementById('scenario-select').style.display = 'none';
        document.getElementById('scenario-play').style.display = 'block';
        document.getElementById('sp-title').textContent = s.icon + ' ' + s.title;
        document.getElementById('sp-setup').textContent = s.setup;
        document.getElementById('sp-chat').innerHTML = '';

        // AI starter line
        this._addAIMsg(s.starterLine);
        this._history.push({ role: 'model', parts: [{ text: s.starterLine }] });

        // Show hints
        this._renderHints();

        // Focus input
        document.getElementById('sp-input').focus();

        // Track page visit for gamification
        if (typeof Gamify !== 'undefined') Gamify.trackPageVisit('scenarios');
    },

    _renderHints() {
        const bar = document.getElementById('sp-hints');
        if (!this._currentScenario) return;
        bar.innerHTML = '<span class="hint-label">💡 Hints:</span>' +
            this._currentScenario.hints.map(h =>
                `<button class="hint-chip" onclick="Scenarios.useHint('${h.replace(/'/g, "\\'")}')">${h}</button>`
            ).join('');
    },

    useHint(text) {
        document.getElementById('sp-input').value = text;
        document.getElementById('sp-input').focus();
    },

    async sendMessage() {
        const input = document.getElementById('sp-input');
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        this._turnCount++;

        this._addUserMsg(text);
        this._history.push({ role: 'user', parts: [{ text }] });

        // Show typing indicator
        this._showTyping();

        try {
            const response = await this._callGemini(text);
            this._hideTyping();
            this._addAIMsg(response);
            this._history.push({ role: 'model', parts: [{ text: response }] });

            // Speak the Kannada parts
            this._speakKannada(response);
        } catch (err) {
            this._hideTyping();
            this._addSystemMsg('Connection error. Try again.');
        }
    },

    async _callGemini(userText) {
        const s = this._currentScenario;
        const systemPrompt = `You are playing the role of ${s.aiRole} in a Kannada conversation practice scenario.
The scenario: ${s.setup}

RULES (follow every single one strictly):
1. Stay in character as ${s.aiRole}. Keep the conversation within this scenario.
2. EVERY response MUST contain BOTH Kannada AND English. Format each line as: **ಕನ್ನಡ ವಾಕ್ಯ** (Transliteration) — English translation. NEVER respond in only Kannada or only English.
3. If the user writes in English, translate their intent to Kannada and respond in character. Show them how to say it: "You could say: **ಕನ್ನಡ** (transliteration)"
4. If the user tries Kannada, CHECK correctness. Mistakes: "You said X, it should be Y" then continue. Only praise when actually correct.
5. If the user says something unrelated to the scenario (wrong topic, random text, place names that don't fit), gently redirect: "Let's stay in our scenario! You could say: **ಕನ್ನಡ** (transliteration) — English"
6. Keep responses short (1-3 lines max)
7. After every response, suggest what user could say next: "💡 You could say: **ಕನ್ನಡ** (transliteration) — English"
8. After 6-8 exchanges, say "🎉 Great practice!" and list 3-4 key phrases learned
9. Use simple, beginner Kannada only`;

        const apiBase = location.hostname === 'localhost' ? 'http://localhost:3001' : '';

        const body = {
            contents: [
                { role: 'user', parts: [{ text: systemPrompt }] },
                { role: 'model', parts: [{ text: 'I understand. I\'ll play the role and follow these rules. Let\'s begin!' }] },
                ...this._history
            ],
            generationConfig: {
                temperature: 0.8,
                maxOutputTokens: 500,
            }
        };

        const res = await fetch(`${apiBase}/api/gemini`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: 'gemini-3.8-flash', body })
        });

        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I didn\'t understand. Can you try again?';
    },

    // ── Pronunciation Scorer ──

    startPronunciation(kannadaText, transliteration, english) {
        this._pronTarget = { kannada: kannadaText, translit: transliteration, english };
        const area = document.getElementById('pronunciation-area');
        area.style.display = 'block';
        area.innerHTML = `
            <div class="pron-card">
                <div class="pron-target">${kannadaText}</div>
                <div class="pron-translit">${transliteration}</div>
                <div class="pron-english">${english}</div>
                <button class="pron-play-btn" onclick="Scenarios.playTargetAudio()">🔊 Listen First</button>
                <button class="pron-mic-btn" id="pron-mic" onclick="Scenarios.toggleMic()">🎤 Tap to Speak</button>
                <div id="pron-result" class="pron-result"></div>
            </div>
        `;
    },

    playTargetAudio() {
        if (typeof speakKannada === 'function') speakKannada(this._pronTarget.kannada, 0.8);
    },

    toggleMic() {
        if (!this._recognition) {
            this._addSystemMsg('Speech recognition not supported in this browser. Try Chrome.');
            return;
        }
        if (this._isListening) {
            this._recognition.stop();
        } else {
            this._isListening = true;
            this._updateMicBtn();
            this._recognition.start();
        }
    },

    _updateMicBtn() {
        const btn = document.getElementById('pron-mic');
        if (!btn) return;
        if (this._isListening) {
            btn.textContent = '⏹️ Listening...';
            btn.classList.add('listening');
        } else {
            btn.textContent = '🎤 Tap to Speak';
            btn.classList.remove('listening');
        }
    },

    _onSpeechResult(results) {
        const target = this._pronTarget;
        if (!target) return;

        const best = results[0];
        const score = this._scorePronunciation(best.transcript, target.kannada, target.translit);

        const resultEl = document.getElementById('pron-result');
        const color = score >= 80 ? '#22c55e' : score >= 50 ? '#eab308' : '#ef4444';
        const emoji = score >= 80 ? '🌟' : score >= 50 ? '👍' : '💪';
        const feedback = score >= 80 ? 'Excellent pronunciation!' :
                         score >= 50 ? 'Good try! Practice a bit more.' :
                         'Keep practicing! Listen and try again.';

        resultEl.innerHTML = `
            <div class="pron-score" style="color:${color}">${emoji} ${score}%</div>
            <div class="pron-heard">You said: "${best.transcript}"</div>
            <div class="pron-feedback">${feedback}</div>
            <button class="btn btn-sm" onclick="Scenarios.toggleMic()" style="margin-top:0.5rem">🎤 Try Again</button>
        `;

        if (typeof Gamify !== 'undefined' && score >= 50) {
            Gamify.addXP('scenario_complete', Math.round(score / 10));
        }
        if (typeof tracker !== 'undefined' && score >= 50) {
            tracker.markLessonComplete('scenario-' + (this._currentScenario || 'practice'));
        }
    },

    _scorePronunciation(spoken, targetKannada, targetTranslit) {
        const normalize = s => s.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
        const spokenNorm = normalize(spoken);
        const kannadaNorm = normalize(targetKannada);
        const translitNorm = normalize(targetTranslit);

        // Check both Kannada and transliteration matches
        const kannadaScore = this._similarity(spokenNorm, kannadaNorm);
        const translitScore = this._similarity(spokenNorm, translitNorm);

        return Math.round(Math.max(kannadaScore, translitScore) * 100);
    },

    _similarity(a, b) {
        if (a === b) return 1;
        if (!a.length || !b.length) return 0;

        // Levenshtein distance
        const matrix = [];
        for (let i = 0; i <= b.length; i++) matrix[i] = [i];
        for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b[i - 1] === a[j - 1]) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        const maxLen = Math.max(a.length, b.length);
        return 1 - matrix[b.length][a.length] / maxLen;
    },

    // ── Chat UI helpers ──

    _addAIMsg(text) {
        const chat = document.getElementById('sp-chat');
        const div = document.createElement('div');
        div.className = 'sp-msg sp-ai';
        div.innerHTML = this._formatMsg(text);
        chat.appendChild(div);
        chat.scrollTop = chat.scrollHeight;
    },

    _addUserMsg(text) {
        const chat = document.getElementById('sp-chat');
        const div = document.createElement('div');
        div.className = 'sp-msg sp-user';
        div.textContent = text;
        chat.appendChild(div);
        chat.scrollTop = chat.scrollHeight;
    },

    _addSystemMsg(text) {
        const chat = document.getElementById('sp-chat');
        const div = document.createElement('div');
        div.className = 'sp-msg sp-system';
        div.textContent = text;
        chat.appendChild(div);
        chat.scrollTop = chat.scrollHeight;
    },

    _showTyping() {
        const chat = document.getElementById('sp-chat');
        const div = document.createElement('div');
        div.className = 'sp-msg sp-ai sp-typing';
        div.id = 'sp-typing';
        div.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
        chat.appendChild(div);
        chat.scrollTop = chat.scrollHeight;
    },

    _hideTyping() {
        const el = document.getElementById('sp-typing');
        if (el) el.remove();
    },

    _formatMsg(text) {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
    },

    _speakKannada(text) {
        const match = text.match(/\*\*(.*?)\*\*/);
        if (match && typeof speakKannada === 'function') speakKannada(match[1], 0.8);
    },

    backToMenu() {
        document.getElementById('scenario-play').style.display = 'none';
        document.getElementById('scenario-select').style.display = 'block';
        this._currentScenario = null;
        this._history = [];
    },

    // ── Pronunciation practice phrases ──
    PRACTICE_PHRASES: [
        { kannada: 'ನಮಸ್ಕಾರ', translit: 'Namaskāra', english: 'Hello' },
        { kannada: 'ಹೇಗಿದ್ದೀರಾ', translit: 'Hēgiddīrā', english: 'How are you?' },
        { kannada: 'ಧನ್ಯವಾದ', translit: 'Dhanyavāda', english: 'Thank you' },
        { kannada: 'ದಯವಿಟ್ಟು', translit: 'Dayaviṭṭu', english: 'Please' },
        { kannada: 'ಹೌದು', translit: 'Haudu', english: 'Yes' },
        { kannada: 'ಇಲ್ಲ', translit: 'Illa', english: 'No' },
        { kannada: 'ಒಳ್ಳೆಯದು', translit: 'Oḷḷeyadu', english: 'Good' },
        { kannada: 'ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ', translit: 'Nanage arthavāgalilla', english: 'I don\'t understand' },
        { kannada: 'ನೀರು ಕೊಡಿ', translit: 'Nīru koḍi', english: 'Give me water' },
        { kannada: 'ಎಷ್ಟು ರೂಪಾಯಿ', translit: 'Eshṭu rūpāyi', english: 'How much rupees?' },
    ],

    renderPracticePhrases(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;
        el.innerHTML = this.PRACTICE_PHRASES.map((p, i) => `
            <div class="pron-phrase-card">
                <div class="pron-phrase-text">
                    <span class="pron-phrase-kn">${p.kannada}</span>
                    <span class="pron-phrase-tr">${p.translit}</span>
                    <span class="pron-phrase-en">${p.english}</span>
                </div>
                <div class="pron-phrase-actions">
                    <button class="btn btn-sm" onclick="Scenarios.playPhrase(${i})">🔊</button>
                    <button class="btn btn-sm btn-primary" onclick="Scenarios.startPronunciation('${p.kannada}','${p.translit}','${p.english}')">🎤 Practice</button>
                </div>
            </div>
        `).join('');
    },

    playPhrase(idx) {
        const p = this.PRACTICE_PHRASES[idx];
        if (p && typeof speakKannada === 'function') speakKannada(p.kannada, 0.8);
    },
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Scenarios.init());
} else {
    Scenarios.init();
}
