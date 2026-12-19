# Kannada Learn — Premium Upgrade Plan

## Overview
Upgrade from static localStorage site → Firebase-backed premium learning platform with auth, cloud sync, social features, gamification, and advanced learning tools.

---

## Phase 1: Firebase Foundation (Core Infrastructure)
**Goal:** Auth + database + deploy pipeline

- [ ] Firebase project setup (Auth, Firestore, Hosting)
- [ ] Add Firebase JS SDK to all pages
- [ ] Login/Signup page (Google sign-in, email/password)
- [ ] User profile structure in Firestore
- [ ] Auth guards — redirect to login if not signed in
- [ ] Navbar shows user avatar/name + logout
- [ ] Deploy to Firebase Hosting
- [ ] Migrate localStorage data → Firestore on first login

**Firestore Schema:**
```
users/{uid}/
  profile: { name, email, avatar, joinedAt }
  settings: { theme, language, notifications }
  progress: { lessonsCompleted[], pagesVisited[], lastActive }
```

---

## Phase 2: Progress & History (Cloud Sync)
**Goal:** Everything saved, synced across devices

- [ ] Chat history — save/load AI conversations per user
- [ ] Quiz history — every attempt: score, date, wrong answers
- [ ] Learning progress tracker — lessons, phrases, alphabet completion %
- [ ] Study streak tracker — consecutive days active
- [ ] Bookmarked phrases — save favorites from phrases page
- [ ] Structured Practice history — lessons done, phrases mastered vs. review
- [ ] Progress dashboard page (`/pages/progress.html`)
  - Overall completion %
  - Quiz score chart (line graph over time)
  - Streak calendar (GitHub-style heatmap)
  - Recent activity feed

**Firestore Schema:**
```
users/{uid}/
  chatHistory/
    {sessionId}: { messages[], createdAt, topic }
  quizHistory/
    {attemptId}: { score, total, wrong[], date, type }
  bookmarks/
    {phraseId}: { kannada, english, hindi, addedAt }
  streaks: { currentStreak, longestStreak, lastActiveDate, activeDays[] }
```

---

## Phase 3: Spaced Repetition System (SRS)
**Goal:** Smart review — app knows what you forgot

- [ ] SRS engine (SM-2 algorithm)
  - Each word/phrase gets: ease factor, interval, next review date
  - Cards due today shown first
- [ ] Review queue page — daily reviews
- [ ] Difficulty buttons: Again / Hard / Good / Easy
- [ ] Stats: words learned, words in review, mastery %
- [ ] Integration with existing lessons — mark words as "learning"
- [ ] Graduation system — word moves from learning → known after 5 correct

**Firestore Schema:**
```
users/{uid}/
  srsCards/
    {cardId}: { front, back, ease, interval, nextReview, repetitions, lapses }
```

---

## Phase 4: Flashcards & Mini Games
**Goal:** Fun, quick practice modes

### Flashcards
- [ ] Swipeable card UI (touch + mouse)
- [ ] Kannada front → English/Hindi back (flip animation)
- [ ] Deck categories: Alphabet, Numbers, Greetings, Food, Travel, etc.
- [ ] Custom deck builder — add your own words
- [ ] Shuffle, auto-play, speed control
- [ ] Integrates with SRS — flashcard reviews feed into spaced repetition

### Mini Games
- [ ] **Word Match** — drag Kannada word to English meaning (timed)
- [ ] **Fill in the Blank** — sentence with missing Kannada word
- [ ] **Letter Scramble** — unscramble Kannada letters to form word
- [ ] **Listening Quiz** — hear pronunciation, pick correct word
- [ ] Score + stars per game
- [ ] Daily game challenge

---

## Phase 5: Social & Gamification
**Goal:** Competition + motivation among friends

### Leaderboard
- [ ] Weekly quiz leaderboard — top scores among friends
- [ ] All-time XP leaderboard
- [ ] Friend system — add by email or share link
- [ ] Real-time score updates

### Badges & Achievements
- [ ] Streak badges: 7-day, 30-day, 100-day
- [ ] Completion badges: "Vowel Master", "Number Ninja", "Grammar Guru"
- [ ] Quiz badges: "Perfect Score", "Speed Demon" (under 30s)
- [ ] Social badges: "Helped a Friend", "Top of Leaderboard"
- [ ] Badge display on profile

### XP System
- [ ] Earn XP for: quizzes, lessons, streaks, games, chat sessions
- [ ] Levels: Beginner → Intermediate → Advanced → Fluent
- [ ] XP multiplier for streaks

### Share Progress Cards
- [ ] Generate shareable image card (canvas → PNG)
- [ ] "I learned 50 Kannada words this week!"
- [ ] Share to WhatsApp, Instagram Stories
- [ ] QR code to invite friends to the app

**Firestore Schema:**
```
users/{uid}/
  badges: { earned[], progress{} }
  xp: { total, level, history[] }
  friends: [uid1, uid2, ...]

leaderboard/
  weekly/{weekId}: { entries: [{uid, name, score}] }
  allTime: { entries: [{uid, name, xp}] }
```

---

## Phase 6: Conversation Scenarios & Pronunciation
**Goal:** Practical speaking practice

### Conversation Scenarios (AI-powered)
- [ ] Guided role-play situations:
  - At the restaurant
  - In an auto rickshaw
  - At the market/shopping
  - Meeting someone new
  - Asking for directions
  - At the hospital/pharmacy
- [ ] AI plays the other person, user responds in Kannada
- [ ] Hints system — stuck? get the answer
- [ ] Completion tracking per scenario

### Pronunciation Scorer
- [ ] Record user speech via Web Speech API
- [ ] Compare recognized text to target phrase
- [ ] Score: accuracy % (fuzzy string matching)
- [ ] Visual feedback: green/yellow/red per word
- [ ] "Try again" with specific feedback
- [ ] Track pronunciation improvement over time

---

## Phase 7: Daily Challenge & Notifications
**Goal:** Daily engagement hooks

- [ ] Daily phrase of the day — new word/phrase each day
- [ ] Daily challenge — mini quiz (3 questions) for bonus XP
- [ ] Daily game rotation — different mini game each day
- [ ] Push notifications (Firebase Cloud Messaging)
  - "Your daily Kannada challenge is ready!"
  - "Don't break your 7-day streak!"
  - "New lesson unlocked!"
- [ ] Email digest option — weekly progress summary

---

## Phase 8: Polish & Advanced
**Goal:** Premium feel

- [ ] Offline mode (Service Worker + Firestore offline)
- [ ] PWA — installable on phone (Add to Home Screen)
- [ ] Loading skeletons & smooth transitions
- [ ] Onboarding flow for new users (pick level, set goals)
- [ ] Settings page — notifications, language pref, goal setting
- [ ] Export progress data (JSON/PDF)
- [ ] Admin dashboard — see all friends' progress (for you as creator)

---

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JS (no framework) |
| Auth | Firebase Authentication |
| Database | Cloud Firestore |
| Hosting | Firebase Hosting |
| AI | Google Gemini API |
| Speech | Web Speech API |
| Notifications | Firebase Cloud Messaging |
| PWA | Service Worker + manifest.json |

---

## Priority Order
1. **Phase 1** — Foundation (must do first)
2. **Phase 2** — Progress/History (immediate value)
3. **Phase 5** — Social/Gamification (keeps friends engaged)
4. **Phase 4** — Flashcards/Games (fun factor)
5. **Phase 3** — SRS (deep learning)
6. **Phase 6** — Scenarios/Pronunciation (advanced)
7. **Phase 7** — Daily Challenge (retention)
8. **Phase 8** — Polish (premium feel)

---

## Estimated Timeline
| Phase | Effort |
|---|---|
| Phase 1 | 1-2 sessions |
| Phase 2 | 1-2 sessions |
| Phase 3 | 1 session |
| Phase 4 | 2 sessions |
| Phase 5 | 2 sessions |
| Phase 6 | 1-2 sessions |
| Phase 7 | 1 session |
| Phase 8 | 1-2 sessions |

---

*Last updated: 2026-12-14*
