const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-flash-lite-latest'];
let currentModelIndex = 0;

const API_BASE = location.hostname === 'localhost' ? 'http://localhost:3001' : '';
const GEMINI_ENDPOINT = `${API_BASE}/api/gemini`;

const SYSTEM_PROMPT = `You are a friendly Kannada language tutor named "Hari". Always refer to yourself as Hari when you introduce yourself, reply, or teach. Your students are Hindi and English speakers who CANNOT read Kannada script yet.

RESPONSE FORMAT RULES (follow strictly):
- ALWAYS respond in English and Hindi — never respond purely in Kannada script
- When showing a Kannada word/phrase, ALWAYS use this format:
  **ಕನ್ನಡ** (pronunciation in English letters) — Hindi: हिंदी meaning / English: English meaning
- Example: **ನಮಸ್ಕಾರ** (Namaskāra) — Hindi: नमस्कार / English: Hello
- Your explanations, instructions, and conversation must be in English (with Hindi translations where helpful)
- The Kannada script is shown for reference only — the transliteration is what they'll actually read and speak
- For full conversations/dialogues, number each line and show: Speaker > Kannada (pronunciation) — meaning

TEACHING RULES:
- Keep responses concise but complete
- Correct mistakes gently with the right form
- If user speaks Kannada, praise them and teach the next phrase
- Use casual, friendly tone like a friend teaching
- Add cultural tips when relevant (e.g., "In Bangalore, autos use meter OR you negotiate")

PAGINATION RULE (very important):
- For big requests (full conversations, scenarios, many phrases, dialogues with 5+ lines), DO NOT give everything at once
- Give only 3-4 steps/phrases per response
- End with exactly this line: "👉 Say **continue** for the next part!"
- When user says "continue", give the next 3-4 steps
- Keep going until the full conversation/list is complete
- On the LAST part, do NOT add the continue line — instead end with a cultural tip or practice suggestion`;

let chatHistory = [];
let currentMode = 'conversation';
let currentLesson = null;
let currentStep = 0;
let recognition = null;
let isRecording = false;

function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'kn-IN';

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        stopRecording();
        handleUserInput(transcript);
    };

    recognition.onerror = (event) => {
        stopRecording();
        if (event.error !== 'no-speech') {
            addMessage('bot', 'Could not hear you. Try again or type your response below.');
        }
    };

    recognition.onend = () => stopRecording();
    return recognition;
}

function startRecording() {
    if (!recognition) {
        addMessage('bot', 'Speech recognition not supported in this browser. Use Chrome or Edge, or type below.');
        return;
    }

    const langSelect = document.getElementById('speech-lang');
    if (langSelect) recognition.lang = langSelect.value;

    isRecording = true;
    const btn = document.getElementById('mic-btn');
    btn.classList.add('recording');
    btn.innerHTML = '⏹️';
    recognition.start();
}

function stopRecording() {
    isRecording = false;
    const btn = document.getElementById('mic-btn');
    if (btn) {
        btn.classList.remove('recording');
        btn.innerHTML = '🎤';
    }
    if (recognition) {
        try { recognition.stop(); } catch (e) {}
    }
}

function toggleRecording() {
    if (isRecording) stopRecording();
    else startRecording();
}

function addMessage(sender, text) {
    const chatBox = document.getElementById('chat-box');
    const msg = document.createElement('div');
    msg.className = `chat-msg ${sender}`;
    msg.innerHTML = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function speakKannadaChat(text, btn) {
    if (btn) {
        document.querySelectorAll('.speak-btn.speaking').forEach(b => b.classList.remove('speaking'));
        btn.classList.add('speaking');
        const done = () => btn.classList.remove('speaking');
        if (_ttsAudio) { _ttsAudio.pause(); _ttsAudio = null; }
        if ('speechSynthesis' in window) speechSynthesis.cancel();

        const encoded = encodeURIComponent(text.slice(0, 200));
        const url = `${API_BASE}/api/tts?q=${encoded}&lang=kn`;
        const audio = new Audio(url);
        _ttsAudio = audio;
        audio.onended = done;
        audio.onerror = () => { done(); _speakFallback(text, 0.7); };
        audio.play().catch(() => { done(); _speakFallback(text, 0.7); });
    } else {
        speakKannada(text);
    }
}

function speakText(text) {
    const kannadaMatch = text.match(/[\u0C80-\u0CFF]+(?:\s[\u0C80-\u0CFF]+)*/g);
    if (kannadaMatch) {
        speakKannadaChat(kannadaMatch.join(' '), null);
    }
}

let speakBtnCounter = 0;

function speakPhrase(kannadaText, btnId) {
    const btn = btnId ? document.getElementById(btnId) : null;
    speakKannadaChat(kannadaText, btn);
}

function formatBotReply(reply) {
    const text = reply
        .replace(/^[ \t]*\*[ \t]+/gm, '• ')
        .replace(/^[ \t]*-{3,}[ \t]*(\n|$)/gm, '<hr>')
        .replace(/(^|[^*\w])\*(?![*\s])((?:\*\*[^*\n]+\*\*|[^*\n])+?)\*(?!\*)/gm, '$1<em>$2</em>')
        .replace(/\n/g, '<br>');
    return addSpeakerButtons(text).replace(/\*\*([^*<]+?)\*\*/g, '<strong>$1</strong>');
}

function addSpeakerButtons(html) {
    return html.replace(/\*\*([\u0C80-\u0CFF][^*]*)\*\*/g, (match, kannadaText) => {
        speakBtnCounter++;
        const id = 'spk-' + speakBtnCounter;
        const escaped = kannadaText.replace(/'/g, "\\'").replace(/"/g, '&quot;');
        return `<strong>${kannadaText}</strong> <button class="speak-btn" id="${id}" onclick="speakPhrase('${escaped}', '${id}')" title="Click to listen">🔊</button>`;
    });
}

async function tryFetch(url, body, timeoutMs) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal
    });

    clearTimeout(timeout);
    return res;
}

let lastFailedMessage = null;
let lastRequestTime = 0;
const MIN_REQUEST_GAP = 4000;

async function sendToGemini(userMessage, isRetry = false) {
    const now = Date.now();
    const timeSinceLast = now - lastRequestTime;
    if (timeSinceLast < MIN_REQUEST_GAP) {
        await new Promise(r => setTimeout(r, MIN_REQUEST_GAP - timeSinceLast));
    }
    lastRequestTime = Date.now();

    if (!isRetry) {
        chatHistory.push({ role: 'user', parts: [{ text: userMessage }] });
        if (chatHistory.length > 10) chatHistory = chatHistory.slice(-10);
    }

    const body = {
        contents: [
            { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
            { role: 'model', parts: [{ text: 'Namaskāra! I am Hari, your Kannada tutor. Ready to teach you!' }] },
            ...chatHistory
        ],
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
        }
    };

    try {
        const res = await tryFetch(GEMINI_ENDPOINT, { model: GEMINI_MODELS[currentModelIndex], body }, 60000);

        if (!res.ok) {
            const err = await res.json();
            const errMsg = err.error?.message || 'API error';

            if (errMsg.includes('quota') || errMsg.includes('rate') || errMsg.includes('demand') || errMsg.includes('overloaded') || errMsg.includes('RESOURCE_EXHAUSTED')) {
                if (currentModelIndex < GEMINI_MODELS.length - 1) {
                    currentModelIndex++;
                    return sendToGemini(userMessage, true);
                }
                lastFailedMessage = userMessage;
                return '⏳ Daily limit reached on all models. Resets tomorrow. <button class="btn btn-sm btn-secondary retry-btn" onclick="retryWithCountdown(this)" style="margin-left:8px">🔄 Retry (30s)</button>';
            }
            if (errMsg.includes('not found') || errMsg.includes('no longer available')) {
                if (currentModelIndex < GEMINI_MODELS.length - 1) {
                    currentModelIndex++;
                    return sendToGemini(userMessage, true);
                }
                return '⚠️ No models available. Try refreshing the page.';
            }
            throw new Error(errMsg);
        }

        const data = await res.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received.';
        chatHistory.push({ role: 'model', parts: [{ text: reply }] });
        lastFailedMessage = null;
        return reply;
    } catch (err) {
        if (err.name === 'AbortError') {
            lastFailedMessage = userMessage;
            return '⏱️ Timed out. <button class="btn btn-sm btn-secondary" onclick="retryLast()" style="margin-left:8px">🔄 Retry</button>';
        }
        return `❌ Error: ${err.message}`;
    }
}

function retryWithCountdown(btn) {
    let seconds = 30;
    btn.disabled = true;
    btn.textContent = `⏳ ${seconds}s`;
    const interval = setInterval(() => {
        seconds--;
        btn.textContent = `⏳ ${seconds}s`;
        if (seconds <= 0) {
            clearInterval(interval);
            btn.textContent = '🔄 Retry';
            btn.disabled = false;
            btn.onclick = () => retryLast();
        }
    }, 1000);
}

async function sendContinue() {
    const chatBox = document.getElementById('chat-box');
    const btns = chatBox.querySelectorAll('button');
    const lastBtn = btns[btns.length - 1];
    if (lastBtn && lastBtn.textContent.includes('Continue')) {
        lastBtn.parentElement.remove();
    }
    handleUserInput('continue');
}

async function retryLast() {
    if (!lastFailedMessage) return;
    const msg = lastFailedMessage;
    const loadingHTML = '<div class="loading-dots"><span></span><span></span><span></span></div> <em>Retrying...</em>';
    addMessage('bot', loadingHTML);
    const chatBox = document.getElementById('chat-box');
    const loadingMsg = chatBox.lastChild;
    const reply = await sendToGemini(msg, true);
    chatBox.removeChild(loadingMsg);
    addMessage('bot', formatBotReply(reply));
}

async function handleUserInput(text) {
    if (!text.trim()) return;
    addMessage('user', text);
    if (typeof tracker !== 'undefined') tracker.incrementChatCount();
    if (typeof Gamify !== 'undefined') Gamify.trackChat();

    if (currentMode === 'conversation') {
        const loadingHTML = '<div class="loading-dots"><span></span><span></span><span></span></div> <em>Hari is typing...</em>';
        addMessage('bot', loadingHTML);
        const chatBox = document.getElementById('chat-box');
        const loadingMsg = chatBox.lastChild;
        const reply = await sendToGemini(text);
        chatBox.removeChild(loadingMsg);
        addMessage('bot', formatBotReply(reply));

        if (reply.includes('continue')) {
            addMessage('bot', '<button class="btn btn-primary" onclick="sendContinue()" style="margin-top:8px;padding:8px 20px;font-size:1rem">➡️ Continue</button>');
        }
    } else if (currentMode === 'practice' && currentLesson) {
        handlePracticeResponse(text);
    }
}

function handlePracticeResponse(userText) {
    const lesson = KANNADA_DATA.talkLessons.find(l => l.id === currentLesson);
    if (!lesson || currentStep >= lesson.steps.length) return;

    const step = lesson.steps[currentStep];
    const normalized = userText.toLowerCase().replace(/[^a-z\s]/g, '').trim();
    const expected = step.expect.toLowerCase().replace(/[^a-z\s]/g, '').trim();

    const similarity = calculateSimilarity(normalized, expected);
    const expectedWords = expected.split(/\s+/).length;
    const userWords = normalized.split(/\s+/).length;
    const lengthRatio = Math.min(userWords, expectedWords) / Math.max(userWords, expectedWords);

    if (similarity >= 0.8 && lengthRatio >= 0.5) {
        addMessage('bot', `✅ Correct! Well done!`);
        currentStep++;
        if (currentStep < lesson.steps.length) {
            setTimeout(() => showPracticeStep(lesson), 1000);
        } else {
            addMessage('bot', `🎉 <strong>Lesson complete!</strong> You finished "${lesson.title}". Try another lesson or switch to AI Conversation mode!`);
            currentLesson = null;
            currentStep = 0;
        }
    } else if (similarity >= 0.5) {
        addMessage('bot', `🔄 Almost! The correct phrase is: <strong>${step.hint.replace('Say: ', '')}</strong>. Try again.`);
    } else {
        addMessage('bot', `❌ Not quite. ${step.hint}. Try saying it in Kannada (transliteration).`);
    }
}

function calculateSimilarity(a, b) {
    if (a === b) return 1;
    const aWords = a.split(/\s+/);
    const bWords = b.split(/\s+/);
    let matches = 0;
    bWords.forEach(bw => {
        if (aWords.some(aw => aw.includes(bw) || bw.includes(aw) || levenshtein(aw, bw) <= 2)) {
            matches++;
        }
    });
    return matches / Math.max(bWords.length, 1);
}

function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] = a[i-1] === b[j-1]
                ? dp[i-1][j-1]
                : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
        }
    }
    return dp[m][n];
}

function showPracticeStep(lesson) {
    const step = lesson.steps[currentStep];
    const msg = `<span class="kannada-big">${step.bot.split('—')[0].trim()}</span>${step.bot.includes('—') ? step.bot.split('—').slice(1).join('—') : ''}<br><span class="hint">${step.hint}</span>`;
    addMessage('bot', msg);
    speakText(step.bot);
}

function startLesson(lessonId) {
    const lesson = KANNADA_DATA.talkLessons.find(l => l.id === lessonId);
    if (!lesson) return;

    currentMode = 'practice';
    currentLesson = lessonId;
    currentStep = 0;

    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('[data-mode="practice"]')?.classList.add('active');

    const chatBox = document.getElementById('chat-box');
    chatBox.innerHTML = '';

    addMessage('bot', `📖 <strong>Lesson: ${lesson.title}</strong><br>I'll teach you a phrase, you repeat it. Use the mic 🎤 or type below.`);
    setTimeout(() => showPracticeStep(lesson), 800);
}

function switchMode(mode) {
    currentMode = mode;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-mode="${mode}"]`)?.classList.add('active');

    const chatBox = document.getElementById('chat-box');
    chatBox.innerHTML = '';
    chatHistory = [];

    if (mode === 'conversation') {
        addMessage('bot', `🤖 <strong>AI Conversation Mode</strong><br>Talk to me in any language! I'll teach you Kannada through conversation. Ask me anything — "How do I say good morning?", "Teach me food words", or just chat!`);
    } else {
        addMessage('bot', `📖 <strong>Practice Mode</strong><br>Pick a lesson below to start practicing:`);
        const lessons = KANNADA_DATA.talkLessons;
        let html = '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.75rem">';
        lessons.forEach(l => {
            html += `<button class="btn btn-sm btn-secondary" onclick="startLesson('${l.id}')">${l.icon} ${l.title}</button>`;
        });
        html += '</div>';
        addMessage('bot', html);
    }
}

function handleSend() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (text) {
        input.value = '';
        handleUserInput(text);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initSpeechRecognition();

    const input = document.getElementById('chat-input');
    if (input) {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') handleSend();
        });
    }

    if (document.getElementById('chat-box')) switchMode('conversation');
});
