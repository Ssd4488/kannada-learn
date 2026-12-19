# Kannada Learn — ಕನ್ನಡ ಕಲಿಯಿರಿ

## Project Overview
A free website for friends to learn Kannada from Hindi and English.  
Includes structured lessons, curated videos, interactive voice AI tutor, quizzes, and resources.

**Tech:** HTML + CSS + JavaScript (no framework, no backend)  
**AI Tutor:** Google Gemini API (free tier, Option A — your API key hardcoded)  
**Voice:** Web Speech API (browser-native, no cost)  
**Deploy:** GitHub Pages / Netlify / any static host

---

## Pages & Features

### 1. Home Page (`index.html`)
- Hero section with Kannada letters animation
- Quick-start: 4 essential phrases with click-to-hear audio
- Feature cards linking to all sections
- Mobile responsive navbar

### 2. Lessons Page (`pages/lessons.html`)
- **Alphabet Section**
  - Kannada vowels (ಅ ಆ ಇ ಈ ಉ ಊ...) with Hindi/English equivalents
  - Kannada consonants (ಕ ಖ ಗ ಘ...) with Hindi/English equivalents
  - Click any letter → hear pronunciation
- **Numbers Section**
  - Numbers 1–100 in Kannada, Hindi, English
  - Click-to-hear each number
- **Greetings & Daily Phrases**
  - Hello, goodbye, please, thank you, sorry, etc.
  - Formal vs informal versions
- **Basic Grammar**
  - Sentence structure (Subject + Object + Verb)
  - Gender rules
  - Common verb conjugations

### 3. Videos Page (`pages/videos.html`)
Embedded YouTube videos, categorized:

**Hindi-Medium Channels:**
| Channel | Focus |
|---------|-------|
| @correctKannada | Grammar series |
| Kannada TV | Slow in-depth playlist |

**English-Medium Channels:**
| Channel | Focus |
|---------|-------|
| KannadaGottilla | Phrases, grammar, vocabulary |
| Kannada Baruthe | Beginner lessons |
| Learn Kannada with Kaushik | Comprehensive |
| Mango Kannada | Sentence formation |
| Sugama Kannada | Script learning |
| 1 Minute Kannada Class | Bite-sized daily |

### 4. Phrases Page (`pages/phrases.html`)
Side-by-side phrase tables:

- **Hindi ↔ Kannada** — word lists, common phrases, sentence comparisons
- **English ↔ Kannada** — same structure
- Every phrase has 🔊 button for Kannada pronunciation
- Categories: greetings, food, travel, shopping, emergency, family, time, colors

### 5. Talk & Learn — Interactive Voice Tutor (`pages/talk.html`)
**The main feature.**

- **Structured Mode:**
  - Bot speaks a Kannada phrase
  - Shows meaning in Hindi/English
  - User clicks mic, repeats the phrase
  - Bot checks response, gives feedback
  - Progresses through lessons: greetings → food → directions → numbers

- **Conversation Mode (Gemini AI):**
  - Free-form Kannada conversation with AI
  - User speaks or types in any language
  - AI responds as Kannada tutor
  - Corrects grammar, teaches new words
  - Scenario practice: ordering chai, asking directions, meeting someone

- **Tech:**
  - Text-to-Speech: Web Speech API (`kn-IN` voice)
  - Speech-to-Text: Web Speech API (Chrome/Edge)
  - AI Chat: Google Gemini API (free tier, hardcoded key)
  - Fallback: text input for browsers without mic support

### 6. Quiz Page (`pages/quiz.html`)
- **Match Quiz** — match Kannada word to Hindi/English meaning (drag or click)
- **Listening Quiz** — hear a word, pick correct meaning from 4 options
- **Fill in the Blank** — complete the Kannada sentence
- **Spelling Quiz** — see English/Hindi, type Kannada transliteration
- Score tracking (localStorage)
- Difficulty: Easy → Medium → Hard

### 7. Resources Page (`pages/resources.html`)
Curated links:

**Free Websites:**
- Multibhashi — app + web lessons
- iLanguages.org — vocabulary, phrases, flashcards
- Learn101 — free basics
- Book2 — native speaker audio
- Kannada Kalike — alphabet pronunciation
- Omniglot — alphabet reference

**Apps:**
- Multibhashi (Android/iOS)
- Ling App
- Book2

**Paid Courses (optional):**
- Udemy: Learn Kannada Through English (4.8★)
- Udemy: Spoken Kannada with BLabs
- Preply: 1-on-1 tutors

---

## Folder Structure

```
kannada-learn/
├── index.html
├── PROJECT-PLAN.md
├── css/
│   └── style.css
├── js/
│   ├── app.js          (navbar, shared utilities, TTS)
│   ├── lessons.js      (alphabet/number/grammar data + rendering)
│   ├── talk.js         (voice tutor + Gemini API integration)
│   ├── quiz.js         (quiz logic + scoring)
│   └── data.js         (all Kannada/Hindi/English phrase data)
├── pages/
│   ├── lessons.html
│   ├── videos.html
│   ├── phrases.html
│   ├── talk.html
│   ├── quiz.html
│   └── resources.html
└── assets/
    └── (images if needed)
```

---

## Gemini API Setup (Option A)
- Your Google AI API key hardcoded in `js/talk.js`
- Free tier: 15 requests/minute, 1500/day
- Model: `gemini-2.0-flash` (fast, free)
- System prompt: "You are a friendly Kannada language tutor. Teach Kannada using Hindi and English. Correct mistakes gently. Keep responses short."

---

## Browser Support
| Feature | Chrome | Edge | Firefox | Safari |
|---------|--------|------|---------|--------|
| TTS (speak) | ✅ | ✅ | ✅ | ✅ |
| STT (listen) | ✅ | ✅ | ❌ | ❌ |
| Gemini AI | ✅ | ✅ | ✅ | ✅ |
| Quizzes | ✅ | ✅ | ✅ | ✅ |

Firefox/Safari users get text input fallback instead of mic.

---

## Status: AWAITING APPROVAL
Review this plan. Say "start" when ready to build.
