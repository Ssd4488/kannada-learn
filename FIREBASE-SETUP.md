# Firebase Setup Guide — Kannada Learn

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Create a project"**
3. Name: `kannada-learn` (or any name)
4. Enable Google Analytics → **Continue**
5. Wait for project creation → **Continue**

---

## Step 2: Enable Authentication

1. In Firebase Console → **Build** → **Authentication**
2. Click **"Get started"**
3. Go to **Sign-in method** tab
4. Enable these providers:
   - **Google** → Enable → set project support email → Save
   - **Email/Password** → Enable → Save
5. (Optional) **Phone** → Enable (needs billing for SMS)

---

## Step 3: Create Firestore Database

1. In Firebase Console → **Build** → **Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in test mode"** (we'll add rules later)
4. Select region: `asia-south1` (Mumbai) for best latency
5. Click **Enable**

---

## Step 4: Get Firebase Config

1. In Firebase Console → **Project Settings** (gear icon)
2. Scroll to **"Your apps"** section
3. Click **Web** icon (`</>`)
4. Register app name: `kannada-learn-web`
5. **Copy the firebaseConfig object** — looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "kannada-learn-xxxxx.firebaseapp.com",
  projectId: "kannada-learn-xxxxx",
  storageBucket: "kannada-learn-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef",
  measurementId: "G-XXXXXXXXXX"
};
```

6. **Share this config with Claude** — it's safe to share (public by design, security comes from Firestore rules, not config secrecy)

---

## Step 5: Setup Firebase Hosting (Optional — for deployment)

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login:
```bash
firebase login
```

3. Initialize in project folder:
```bash
cd kannada-learn
firebase init hosting
```

4. Choose:
   - Public directory: `.` (current directory)
   - Single-page app: **No**
   - Overwrite index.html: **No**

5. Deploy:
```bash
firebase deploy
```

Your site will be live at: `https://kannada-learn-xxxxx.web.app`

---

## Step 6: Firestore Security Rules

After Phase 1 implementation, update rules in Firebase Console → Firestore → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Leaderboard — anyone authenticated can read, only own entries writable
    match /leaderboard/{doc} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

---

## What to Share with Claude

After completing Steps 1-4, share:
1. The `firebaseConfig` object (from Step 4)
2. Confirm which auth providers you enabled

That's all needed to start Phase 1 implementation.

---

## Cost Estimate (Firebase Pricing)

### Free Tier (Spark Plan) — ₹0
- 50K Firestore reads/day
- 20K Firestore writes/day
- 1 GB Firestore storage
- 10 GB Hosting bandwidth/month
- Unlimited Auth users

### Your Blaze Plan (~₹1000/month)
- Pay-as-you-go beyond free limits
- For 5-10 friends: will stay within free limits
- Actual cost: likely ₹0 usage + plan base fee

**Bottom line:** Your friends won't generate enough usage to cost anything beyond the plan fee.

---

*Follow these steps, then share the config to start building!*
