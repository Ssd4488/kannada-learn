let _ttsAudio = null;

function speakKannada(text, rate = 0.7) {
    if (!text) return;
    if (_ttsAudio) { _ttsAudio.pause(); _ttsAudio = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();

    const clean = text.replace(/[_—\-–()\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const encoded = encodeURIComponent(clean.slice(0, 200));
    const apiBase = location.hostname === 'localhost' ? 'http://localhost:3001' : '';
    const url = `${apiBase}/api/tts?q=${encoded}&lang=kn`;
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.5, Math.min(rate / 0.7, 2));
    _ttsAudio = audio;

    audio.play().catch(() => {
        _speakFallback(text, rate);
    });
}

function _speakFallback(text, rate) {
    if (!('speechSynthesis' in window)) return;
    const clean = text.replace(/[_—\-–()\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const utterance = new SpeechSynthesisUtterance(clean);
    const voices = speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith('kn'))
        || voices.find(v => v.lang === 'hi-IN')
        || voices.find(v => v.lang.startsWith('hi'))
        || null;
    if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
    } else {
        utterance.lang = 'kn-IN';
    }
    utterance.rate = rate;
    speechSynthesis.speak(utterance);
}

function initNavbar() {
    _injectSkipLink();

    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (toggle && links) {
        toggle.addEventListener('click', () => links.classList.toggle('open'));
    }

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.includes(currentPage)) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    _injectBottomTabBar(currentPage);
}

function _injectSkipLink() {
    if (document.querySelector('.skip-link')) return;
    const main = document.querySelector('main') || document.querySelector('.page-container');
    if (main && !main.id) main.id = 'main-content';
    const targetId = main ? main.id : 'main-content';
    const link = document.createElement('a');
    link.href = '#' + targetId;
    link.className = 'skip-link';
    link.textContent = 'Skip to main content';
    document.body.insertBefore(link, document.body.firstChild);
}

function _injectBottomTabBar(currentPage) {
    if (document.querySelector('.bottom-tab-wrap')) return;
    const isSubpage = window.location.pathname.includes('/pages/');
    const prefix = isSubpage ? '' : 'pages/';
    const homeHref = isSubpage ? '../index.html' : 'index.html';

    const svgI = (d) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const icons = {
        home: svgI('<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
        book: svgI('<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>'),
        mic: svgI('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>'),
        brain: svgI('<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/>'),
        trophy: svgI('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>'),
        more: svgI('<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'),
        lang: svgI('<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>'),
        play: svgI('<polygon points="6 3 20 12 6 21 6 3"/>'),
        layers: svgI('<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>'),
        gamepad: svgI('<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>'),
        drama: svgI('<path d="M10 12.5a3.5 3.5 0 0 0 5 0 3.5 3.5 0 0 0-5 0Z"/><path d="M2 12c0 5.523 4.477 10 10 10s10-4.477 10-10"/><path d="M7 20.7a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/><path d="M17 20.7a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/><path d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10"/><path d="M12 2a14.5 14.5 0 0 0 0 20"/><path d="M12 2a14.5 14.5 0 0 1 0 20"/>'),
        star: svgI('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
        settings: svgI('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
        bookOpen: svgI('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
        sparkle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>`,
    };

    const onTalkPage = currentPage === 'talk.html';
    const talkHref = prefix + 'talk.html';
    const rankItem = { href: prefix + 'leaderboard.html', icon: icons.trophy, label: 'Rank', match: 'leaderboard.html' };
    const talkItem = { href: talkHref, icon: icons.mic, label: 'Talk', match: 'talk.html' };

    const tabs = onTalkPage
        ? [
            { href: homeHref, icon: icons.home, label: 'Home', match: 'index.html' },
            { href: prefix + 'lessons.html', icon: icons.book, label: 'Learn', match: 'lessons.html' },
            talkItem,
            { href: prefix + 'quiz.html', icon: icons.brain, label: 'Quiz', match: 'quiz.html' },
        ]
        : [
            { href: homeHref, icon: icons.home, label: 'Home', match: 'index.html' },
            { href: prefix + 'lessons.html', icon: icons.book, label: 'Learn', match: 'lessons.html' },
            { href: prefix + 'quiz.html', icon: icons.brain, label: 'Quiz', match: 'quiz.html' },
            rankItem,
        ];

    const moreBase = [
        { href: prefix + 'phrases.html', icon: icons.lang, label: 'Phrases', match: 'phrases.html' },
        { href: prefix + 'videos.html', icon: icons.play, label: 'Videos', match: 'videos.html' },
        { href: prefix + 'flashcards.html', icon: icons.layers, label: 'Flashcards', match: 'flashcards.html' },
        { href: prefix + 'games.html', icon: icons.gamepad, label: 'Games', match: 'games.html' },
        { href: prefix + 'scenarios.html', icon: icons.drama, label: 'Scenarios', match: 'scenarios.html' },
        { href: prefix + 'daily.html', icon: icons.star, label: 'Daily', match: 'daily.html' },
        { href: prefix + 'settings.html', icon: icons.settings, label: 'Settings', match: 'settings.html' },
        { href: prefix + 'resources.html', icon: icons.bookOpen, label: 'Resources', match: 'resources.html' },
    ];
    const moreItems = onTalkPage ? [rankItem, ...moreBase] : moreBase;

    const isMoreActive = moreItems.some(m => currentPage === m.match);

    const wrap = document.createElement('div');
    wrap.className = 'bottom-tab-wrap';

    const bar = document.createElement('nav');
    bar.className = 'bottom-tab-bar';

    if (!onTalkPage) {
        bar.classList.add('has-wave');
        bar.innerHTML = `<svg class="bar-bg-wave" viewBox="0 0 375 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path class="bar-bg-fill" d="M0,10 C20,12 45,14 70,16 C120,18 160,14 200,10 C240,6 280,2 320,0 C345,0 360,4 370,8 C375,12 375,16 375,18 L375,80 L0,80 Z"/>
        </svg>
        <a href="${talkHref}" class="bar-leaf">
            <svg class="leaf-svg" viewBox="0 0 220 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                <path class="leaf-back" d="M0,58 Q20,56 40,48 Q65,36 90,26 Q115,16 140,10 Q165,4 190,2 Q205,1 215,4 Q220,6 220,10 L218,58 Q180,54 140,46 Q100,38 60,48 Q30,55 0,58 Z"/>
                <path class="leaf-front" d="M12,58 Q32,52 55,42 Q80,30 105,20 Q130,12 155,6 Q178,2 198,2 Q212,3 218,6 Q220,8 220,12 L218,58 Q185,52 150,44 Q115,36 78,46 Q45,54 15,58 Z"/>
            </svg>
            <span class="leaf-label">${icons.sparkle}<span class="leaf-text">AI Talk</span><svg class="leaf-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></span>
        </a>`;
    }

    bar.innerHTML += tabs.map(t =>
        `<a href="${t.href}" class="${currentPage === t.match ? 'active' : ''}${t.match === 'talk.html' ? ' talk-tab' : ''}">
            <span class="tab-icon">${t.icon}</span>${t.label}</a>`
    ).join('') +
    `<div class="more-menu-trigger">
        <a href="#" class="${isMoreActive ? 'active' : ''}" onclick="event.preventDefault();document.querySelector('.bottom-more-menu').classList.toggle('open')">
            <span class="tab-icon">${icons.more}</span>More</a>
        <div class="bottom-more-menu">${moreItems.map(m =>
            `<a href="${m.href}" class="${currentPage === m.match ? 'active' : ''}">${m.icon} ${m.label}</a>`
        ).join('')}</div>
    </div>`;

    wrap.appendChild(bar);
    document.body.appendChild(wrap);

    if (window.visualViewport) {
        const fixBar = () => {
            const offset = window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop;
            wrap.style.bottom = Math.max(0, offset) + 'px';
        };
        window.visualViewport.addEventListener('resize', fixBar);
        window.visualViewport.addEventListener('scroll', fixBar);
        fixBar();
    }

    document.addEventListener('click', e => {
        const menu = document.querySelector('.bottom-more-menu');
        if (menu && !e.target.closest('.more-menu-trigger')) menu.classList.remove('open');
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initScrollReveal();
    initTheme();
});

function initTheme() {
    const saved = localStorage.getItem('kannada-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeIcon(saved);
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('kannada-theme', next);
    updateThemeIcon(next);
}

function updateThemeIcon(theme) {
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.textContent = theme === 'dark' ? '☀️' : '🌙';
        btn.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    });
}

function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

const progress = {
    get() {
        try { return JSON.parse(localStorage.getItem('kannada-progress')) || {}; }
        catch { return {}; }
    },
    set(data) {
        const current = this.get();
        localStorage.setItem('kannada-progress', JSON.stringify({ ...current, ...data }));
    },
    markVisited(page) {
        const data = this.get();
        if (!data.visited) data.visited = [];
        if (!data.visited.includes(page)) data.visited.push(page);
        localStorage.setItem('kannada-progress', JSON.stringify(data));
    },
    getVisited() {
        return this.get().visited || [];
    }
};

const currentPage = window.location.pathname.split('/').pop() || 'index.html';
progress.markVisited(currentPage);

function initTabs(containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const tabs = container.querySelectorAll('.tab');
    const parent = container.parentElement;
    const contents = parent.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            const target = document.getElementById(tab.dataset.tab);
            if (target) target.classList.add('active');
        });
    });
}
