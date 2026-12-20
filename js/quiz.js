let quizQuestions = [];
let currentQuestion = 0;
let score = 0;
let answered = false;
let quizType = 'all';

function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function startQuiz(type) {
    quizType = type;
    currentQuestion = 0;
    score = 0;
    answered = false;

    let questions = KANNADA_DATA.quizQuestions;
    if (type === 'meaning') questions = questions.filter(q => q.type === 'meaning');
    else if (type === 'reverse') questions = questions.filter(q => q.type === 'reverse');

    quizQuestions = shuffleArray(questions);

    document.getElementById('quiz-start').style.display = 'none';
    document.getElementById('quiz-area').style.display = 'block';
    document.getElementById('quiz-result').style.display = 'none';

    updateScore();
    showQuestion();
}

function showQuestion() {
    if (currentQuestion >= quizQuestions.length) {
        showResult();
        return;
    }

    answered = false;
    const q = quizQuestions[currentQuestion];

    document.getElementById('quiz-question').textContent = q.question;
    document.getElementById('quiz-translit').textContent = q.translit || '';
    document.getElementById('quiz-hint').innerHTML = q.type === 'meaning'
        ? 'What does this Kannada word mean?<span class="hint-kn">ಈ ಪದದ ಅರ್ಥ ಏನು? <em>(Ī padada artha ēnu?)</em></span>'
        : 'Pick the correct Kannada word<span class="hint-kn">ಸರಿಯಾದ ಕನ್ನಡ ಪದವನ್ನು ಆರಿಸಿ <em>(Sariyāda Kannaḍa padavannu ārisi)</em></span>';

    const progress = ((currentQuestion) / quizQuestions.length) * 100;
    document.getElementById('progress-bar').style.width = progress + '%';
    document.getElementById('q-number').textContent = `${currentQuestion + 1} / ${quizQuestions.length}`;

    const optionsDiv = document.getElementById('quiz-options');
    optionsDiv.innerHTML = '';

    const shuffled = shuffleArray(q.options);
    shuffled.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option';
        if (typeof opt === 'object' && opt.kannada) {
            btn.innerHTML = `<span class="opt-kannada">${opt.kannada}</span><span class="opt-translit">${opt.translit}</span>`;
            btn.dataset.value = opt.kannada;
            btn.addEventListener('click', () => selectAnswer(btn, opt.kannada, q.answer));
        } else {
            btn.textContent = opt;
            btn.addEventListener('click', () => selectAnswer(btn, opt, q.answer));
        }
        optionsDiv.appendChild(btn);
    });

    if (q.type === 'meaning') {
        speakKannada(q.question);
    }
}

function selectAnswer(btn, selected, correct) {
    if (answered) return;
    answered = true;

    if (selected === correct) {
        btn.classList.add('correct');
        score++;
    } else {
        btn.classList.add('wrong');
        document.querySelectorAll('.quiz-option').forEach(b => {
            const val = b.dataset.value || b.textContent;
            if (val === correct) b.classList.add('correct');
        });
    }

    updateScore();

    setTimeout(() => {
        currentQuestion++;
        showQuestion();
    }, 1200);
}

function updateScore() {
    document.getElementById('score-correct').textContent = score;
    document.getElementById('score-total').textContent = currentQuestion;
}

function showResult() {
    document.getElementById('quiz-area').style.display = 'none';
    document.getElementById('quiz-result').style.display = 'block';

    const pct = Math.round((score / quizQuestions.length) * 100);
    document.getElementById('result-score').textContent = `${score} / ${quizQuestions.length}`;
    document.getElementById('result-pct').textContent = pct + '%';

    let msg = '';
    if (pct >= 90) msg = '🏆 Amazing! You\'re a Kannada star!';
    else if (pct >= 70) msg = '🌟 Great job! Keep practicing!';
    else if (pct >= 50) msg = '👍 Good start! Review the lessons and try again.';
    else msg = '📖 Keep learning! Check the Lessons and Phrases pages, then retry.';

    document.getElementById('result-msg').textContent = msg;

    const best = localStorage.getItem('kannada-quiz-best') || 0;
    if (pct > best) {
        localStorage.setItem('kannada-quiz-best', pct);
        document.getElementById('result-best').textContent = pct + '% (New best!)';
    } else {
        document.getElementById('result-best').textContent = best + '%';
    }

    if (typeof tracker !== 'undefined') {
        tracker.saveQuizResult(score, quizQuestions.length, quizType);
    } else if (typeof progress !== 'undefined') {
        progress.set({ lastQuizScore: pct, lastQuizDate: new Date().toISOString().split('T')[0] });
    }
    if (typeof Gamify !== 'undefined') Gamify.trackQuiz(pct);
}

function restartQuiz() {
    document.getElementById('quiz-start').style.display = 'block';
    document.getElementById('quiz-area').style.display = 'none';
    document.getElementById('quiz-result').style.display = 'none';
}

