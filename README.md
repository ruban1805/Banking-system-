# BankPrep

BankPrep is a responsive study desk for Indian banking exam preparation. This delivery includes **learning and untimed topic practice**, timed **IBPS PO and IBPS Clerk Prelims and Mains mock previews**, and Google sign-in with Firebase progress sync. Guests can still try the app without an account.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Google sign-in and progress sync

1. Create a Firebase project, register a web app, enable **Google** under Authentication sign-in providers, and create a Cloud Firestore database.
2. Copy `.env.example` to `.env.local` and fill in the web app's Firebase config values. These are public client configuration values; do not put service-account credentials in the frontend.
3. Add `localhost` and your deployed site's hostname to Firebase Authentication's authorized domains.
4. Apply Firestore rules that restrict each account to its own progress document:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/private/{document} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

The sign-in page lets each learner continue with their own Google account; Google handles authentication, so the app never asks for a Google password. Existing guest progress is copied to the first signed-in account; subsequent accounts load their own saved progress. Bookmarks, completed topics, preferences, and mock attempt state sync to that account. If Firebase is not configured, the app remains usable in guest mode and explains the missing setup. Configure the same Firebase values in the deployment environment before building.

## Phase 1 features

- Responsive study dashboard, exam selector, searchable syllabus, six subject filters, light/dark theme, and mobile navigation.
- Topic lesson pages with concept notes, a quick-reference method, bookmark and completion controls, and worked examples where seed questions are available.
- Untimed multiple-choice practice with immediate step-by-step solutions, difficulty selection in the question model, shuffled options, and local repeat avoidance until the available section bank is exhausted.
- Guest progress is stored in this browser using local storage.
- Google sign-in through Firebase Authentication; bookmarks, completed topics, preferences, and mock attempts sync through per-user Firestore documents.
- The syllabus includes quantitative aptitude, reasoning, English, general and financial awareness, computer awareness, and descriptive English topics.
- IBPS PO Prelims target pattern: English Language (30/20 min), Quantitative Aptitude (35/20 min), and Reasoning Ability (35/20 min). The original Prelims bank contains 100 questions and supports a full 60-minute attempt.
- IBPS PO Mains target pattern: Reasoning & Computer Aptitude (45/60 min), General / Economy / Banking Awareness (35/35 min), English (35/40 min), and Data Analysis & Interpretation (35/45 min). Mock results show answer reviews after submission and can be downloaded as a CSV with each question, selected answer, correct answer, and solution. Each mock allows one attempt per local calendar day; in-progress attempts resume on the same day. Question IDs are tracked separately for each pattern and excluded from later attempts until its bank is exhausted.
- IBPS Clerk Prelims target: 100 questions and 100 marks in 60 minutes, split across English (30), Quantitative Aptitude (35), and Reasoning Ability (35).
- IBPS Clerk Mains target from the provided 2026 reference: 160 questions, 200 marks, and 125 minutes. The configured split is 40 questions per section: General / Financial Awareness (50 marks/20 min), English (40 marks/35 min), Reasoning & Computer Aptitude (60 marks/35 min), and Quantitative Aptitude (50 marks/35 min). Section marks are weighted in the result.

## Project structure

```text
bankprep/
  index.html
  package.json
  vite.config.js
  src/
    main.jsx
    MockExam.jsx
    firebase.js
    mock.css
    styles.css
    topics.js
    auth/
      AuthContext.jsx
      auth.css
    lib/
      progressStorage.js
    config/
      examPatterns.js
    seed/
      questions.json
      mainsQuestions.json
      generatedMainsQuestions.js
      prelimsQuestions.js
      clerkMainsQuestions.js
  scripts/
    validateMainsBank.mjs
```

## Question data

`src/seed/questions.json` is the starter bank. Each record has an id, section, topic, difficulty, question, four options, correct answer, worked solution, optional shortcut, expected time, and tags. Add original questions using the same schema. Questions are shuffled for practice, and previously seen question IDs are tracked per topic in local storage until the local set has been attempted.

This Phase 1 seed is intentionally a small starter set, not the requested production-scale 20–30 questions per topic. Topics without a direct question yet can use questions from the same section in practice; worked examples are shown when topic-specific questions exist. Expand and review the bank before relying on it for exam preparation.

The PO Mains bank contains 150 original difficult questions: 45 Reasoning/Computer, 35 General Awareness, 35 English, and 35 multi-step DI. The Prelims bank contains 100 questions across English, Quantitative Aptitude, and Reasoning Ability. Its original questions are in `src/seed/prelimsQuestions.js`; 14 relevant Phase 1 starter questions are included with the new set. Clerk Mains assembles 160 questions from the existing Mains and starter banks, plus five additional questions in `src/seed/clerkMainsQuestions.js`. Questions assigned to an attempt are retired in this browser and are not automatically repeated. Results show incorrect answers and solutions, with a full review of every question. Run `npm run validate:bank` to verify question counts, unique IDs and prompts, four-option structure, and answer keys. Verify patterns and sectional splits against the latest official IBPS notification before treating them as official replicas.

## Next phases

- **Phase 2 follow-up:** timed sectional tests and additional configurable exam patterns. Verify patterns against the relevant official notifications before using them.
- **Phase 3:** admin question management/import, leaderboard, planner, and supporting study tools.

## Deployment

The frontend can be deployed as a static Vite site to Netlify or Vercel. Set the build command to `npm run build`, the publish/output directory to `dist`, and configure `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID` in the deployment environment. Add the deployed hostname to Firebase Authentication's authorized domains. If these values are omitted, the site still works in guest mode, but Google sign-in and cloud sync are unavailable.