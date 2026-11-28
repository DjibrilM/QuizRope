<div align="center">
  <img src="frontend/assets/icon.png" alt="QuizRope Logo" width="140" />

  # QuizRope

  **AI homework help & family quiz battles — built for calmer homework nights on iOS.**

  ![Version](https://img.shields.io/badge/version-1.0.0-blue)
  ![Expo](https://img.shields.io/badge/Expo-SDK%2054-black)
  ![React Native](https://img.shields.io/badge/React%20Native-0.81.5-blue)
  ![NestJS](https://img.shields.io/badge/NestJS-10-red)
  ![Next.js](https://img.shields.io/badge/Next.js-15-black)
  ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-green)
</div>

---

## What is QuizRope?

QuizRope pairs photo-based **AI homework tutoring** with playful **tug-of-war quiz battles** and honest **parent analytics** inside one calm family app for iPhone and iPad. Kids solve live AI-generated questions tailored to their age and subject alongside a 60fps GPU-lit living Orb mascot, scan worksheets for step-by-step explanations and interactive diagrams, and link devices with expiring 6-character codes or QR scans.

---

## Features

### Game Modes
| Mode | Description |
|---|---|
| **Solo** | One child answers live AI questions with a 30-second countdown per round, an adaptive GPU-lit Orb buddy with Skia speech-bubble encouragements, streak badges, and full step-by-step correction review at the end. |
| **Split Screen** | Two players on the same iPad or iPhone. Landscape orientation locks automatically during gameplay for head-to-head tug-of-war battles where the first correct answer pulls the rope. |

### Core Features
- **Live AI Question Generation** — Questions are generated live per match with Google Gemini 2.5 Flash via a LangGraph state graph (backed by MongoDB checkpointing to prevent duplicate questions across rounds) and parsed through a dedicated LaTeX/JSON sanitizer.
- **AI Homework Assist, Diagrams & Streaming Chat** — Snap a photo of any math, science, or English worksheet to get clean KaTeX-rendered step-by-step solutions, *Big Idea / Helpful Tip / Watch Out* callouts, interactive visual diagrams (`HomeworkDiagram`), one-tap follow-up practice quizzes, and a dedicated full-screen AI tutor chat (`/homework/chat`) with live WebSocket token streaming and rolling context summarization.
- **60fps Living Orb Mascot** — Custom `@shopify/react-native-skia` GPU-lit companion (`BrainMascot`) with 22 real-time facial expressions, smooth posture/gaze transitions, and unified Skia blur-reveal speech bubbles (`MascotBuddy`) that celebrate streaks and gently coach after misses.
- **Parent Hub & Honest Per-Child Analytics** — Manage multiple child profiles (age, grade, custom avatars), protect profile actions with Face ID / Touch ID / passcode (`expo-local-authentication`), and review accurate per-child analytics computed directly from persisted `Answer` records (including exact timeouts, question-count-weighted response pace, rushing vs. conceptual gap detection, and full per-question match review).
- **Device Linking & Instant Guest Mode** — Start immediately in Guest Mode with local SQLite persistence (`expo-sqlite`) for matches and homework sessions, then seamlessly link a child's iPhone or iPad to a parent account using a QR code or expiring 6-character session code.
- **10 Complete Languages with Full RTL & Native Math** — Full `i18next` localization across English, Arabic (RTL), Spanish, French, Hindi, Bengali, Japanese, Portuguese, Russian, and Chinese.
- **Landing Website (`website/`)** — Next.js 15 + Tailwind CSS v4 marketing site featuring a MacBook-style Dynamic Notch navbar, interactive live LaTeX math hero demo (desktop MacBook Pro lid & mobile iPhone 16 Pro frame) with Orb speech-bubble encouragements, interactive feature spotlight, and off-screen animation pausing.

---

## Tech Stack

### Mobile App (`frontend/`)
| Technology | Version | Role |
|---|---|---|
| Expo | SDK 54 | Build toolchain, native modules |
| React Native | 0.81.5 | iOS app UI |
| Expo Router | v6 | File-system navigation |
| NativeWind | v4 | Tailwind CSS for React Native |
| React Native Skia | v2.2 | GPU-lit Orb mascot, shaders & speech-bubble blur reveal |
| React Native Reanimated | v4.1 | 60fps springs and layout transitions |
| TanStack Query | v5 | Server state, caching & refetch |
| Zustand | v4 | Client-side game & session state |
| Socket.IO Client | v4 | Real-time AI token streaming & device pairing sync |
| Firebase (RNFirebase) | v23 | Authentication |
| Google Sign-In | v16 | OAuth |
| expo-sqlite | v16 | Local Guest Mode persistence |
| expo-local-authentication | v17 | Biometric / passcode parent protection |
| expo-screen-orientation | v9 | Landscape lock for split-screen battles |
| expo-camera / expo-image-picker | v17 | QR scan & homework photo capture |
| react-native-enriched-markdown | v0.4 | Native Fabric Markdown & KaTeX math rendering |
| i18next + react-i18next | v25 / v16 | 10-language localization + RTL |

### Backend (`backend/`)
| Technology | Version | Role |
|---|---|---|
| NestJS | v10 | HTTP + WebSocket server |
| MongoDB + Mongoose | v8 | Primary database |
| LangChain + LangGraph | v1 | AI orchestration for question generation |
| `@langchain/google-genai` | v2 | Gemini 2.5 Flash integration |
| LangGraph MongoDB Saver | v1 | Conversation checkpoint persistence |
| Firebase Admin SDK | v12 | Token verification |
| Socket.IO | v4 | Real-time AI token streaming & session sync |
| Nodemailer | v8 | Email delivery (OTP, verification) |
| class-validator | v0.14 | Request body validation |

### Website (`website/`)
| Technology | Version | Role |
|---|---|---|
| Next.js | v15.3 | App Router + Turbopack marketing site |
| React | v19.1 | UI components |
| Tailwind CSS | v4.1 | Styling & design tokens |
| Motion (`motion/react`) | v14 | Spring Dynamic Notch & interactive animations |
| Streamdown + `@streamdown/math` + KaTeX | v2.8 / v1.0 | Live LaTeX math rendering |
| Lucide React | v0.511 | Icon set |

### Shared (`shared/`)
Workspace package (`@quizrope/shared`) containing shared TypeScript interfaces:
- `user.types.ts` — `Parent`, `Child`, `DeviceSession`
- `match.types.ts` — `Match`, `MatchStatus`
- `analytics.types.ts` — `ChildPerformance`, `ChildMatchSummary`, `SubjectStats`, `AnswerDetail`
- `homework.types.ts` — `HomeworkSession`, `HomeworkChatMessage`
- `socket.events.ts` — typed Socket.IO event constants

---

## Architecture

```
QuizRope/
├── backend/                  NestJS API server (port 3000)
│   └── src/
│       ├── auth/             Firebase auth guard, OTP, email verification
│       ├── children/         Child profiles, device sessions, expiring link codes
│       ├── common/           AllExceptionsFilter, json-sanitizer (LaTeX escape handler)
│       ├── match/            Match CRUD, answer & timeout persistence, analytics, leaderboard
│       ├── question/         LangGraph question generation (Gemini 2.5 Flash)
│       ├── homework/         AI homework analysis, diagrams, streaming chat & summarization
│       ├── realtime/         Socket.IO gateway (AI streaming & QR device pairing)
│       └── subscription/     Access & subscription status management
│
├── frontend/                 Expo / React Native mobile app
│   ├── app/
│   │   ├── _layout.tsx       Root layout & segment-based route protection
│   │   ├── index.tsx         Welcome / role selection
│   │   ├── home.tsx          Parent & child home dashboard
│   │   ├── leaderboard.tsx   Family leaderboard
│   │   ├── connect-device.tsx QR / 6-character device linking
│   │   ├── kid-profile.tsx   Child profile & settings
│   │   ├── parent-profile.tsx Parent account settings
│   │   ├── auth/             Login, signup, verify email, password reset, guest setup, child join
│   │   ├── match/            Create, solo, split, game, correction, review, history, detail
│   │   ├── child/            Child list, stats, match history, link-to-parent
│   │   └── homework/         Capture, processing, session viewer, full-screen AI tutor chat
│   └── src/
│       ├── components/       common/ (Mascots, MascotBuddy), game/, homework/, match/, ui/
│       ├── config/           subjectThemes.ts
│       ├── constants/        theme.ts, sampleQuestions.ts
│       ├── hooks/            useOrientation.ts, useHomeworkChat.ts
│       ├── i18n/             10 locale bundles (en, ar, es, fr, hi, bn, ja, pt, ru, zh)
│       ├── services/         api.ts, socket.ts, guestDb.ts, sound.ts, haptics.ts
│       └── stores/           gameStore.ts (Zustand)
│
├── website/                  Next.js 15 landing site
│   └── src/
│       ├── app/              layout.tsx, page.tsx, globals.css
│       ├── components/       Navbar, HeroSection, FeaturesSpotlight, AppTourSection,
│       │                     FaqAccordion, LandingPage, MathText, OrbAvatar
│       ├── data/             landing.ts
│       └── hooks/            useSectionActive.ts
│
└── shared/                   Shared TypeScript types (@quizrope/shared)
```

---

## Database Schema

### Parent
| Field | Type | Notes |
|---|---|---|
| `email` | String | Required |
| `displayName` | String | Required |
| `firebaseUid` | String | Firebase UID for auth |
| `children` | ObjectId[] | Refs to Child |
| `subscriptionStatus` | Enum | `none / active / cancelled / expired / past_due` |
| `subscriptionExpiresAt` | Date | |

### Child
| Field | Type | Notes |
|---|---|---|
| `displayName` | String | Required |
| `parentId` | ObjectId | Ref to Parent |
| `avatarUrl` | String | |
| `age` | Number | Default 8 |
| `grade` | String | Default "3rd" |

### Match
| Field | Type | Notes |
|---|---|---|
| `hostParentId` | ObjectId | Ref to Parent |
| `subject` | String | `MATH / SCIENCE / ENGLISH / HISTORY / GEOGRAPHY` |
| `difficulty` | String | `EASY / MEDIUM / HARD` |
| `gameMode` | Enum | `solo / splitscreen` |
| `teams` | TeamSubDoc[] | Name, color, side (`LEFT`/`RIGHT`), players |
| `questions` | ObjectId[] | Refs to Question |
| `status` | Enum | `WAITING / IN_PROGRESS / COMPLETED / CANCELLED / ABANDONED` |
| `ropePosition` | Number | -5 to 5 |
| `maxRounds` | Number | Default 10 |
| `teamScoreLeft/Right` | Number | Points (+10 per correct answer) |
| `winner` | String | `LEFT / RIGHT` |
| `childIds` | ObjectId[] | Participating children |

### Answer
| Field | Type | Notes |
|---|---|---|
| `matchId` | ObjectId | Ref to Match |
| `questionId` | ObjectId | Ref to Question |
| `playerId` | String | Child's MongoDB ID or display name |
| `teamSide` | Enum | `LEFT / RIGHT` |
| `answerIndex` | Number | 0–3 (or `-1` on timeout) |
| `isCorrect` | Boolean | |
| `responseTime` | Number | Exact ms elapsed |
| `round` | Number | Question index within match |

### Question
| Field | Type | Notes |
|---|---|---|
| `text` | String | Question text (supports KaTeX math) |
| `options` | String[] | 4 answer choices |
| `correctIndex` | Number | 0–3 |
| `subject` | String | |
| `difficulty` | String | |
| `explanation` | String | Shown in review / correction |

### HomeworkSession
| Field | Type | Notes |
|---|---|---|
| `parentId` | ObjectId | Ref to Parent |
| `childId` | ObjectId? | Optional — ref to Child |
| `imageBase64` | String | Omitted from list responses |
| `title` | String | AI-extracted title |
| `subject` | String | AI-classified subject |
| `topics` | String[] | AI-extracted topic tags |
| `answersMarkdown` | String | Full step-by-step AI walkthrough & callouts |
| `status` | Enum | `PROCESSING / READY / FAILED` |
| `linkedMatchIds` | ObjectId[] | Quizzes generated from this session |
| `quizTaken` | Boolean | |
| `chatSummary` | String | Rolling summary for context engineering |
| `summarizedMessageCount` | Number | How many messages have been summarized |

---

## AI Architecture

### Question Generation (LangGraph & Gemini 2.5 Flash)
Each match triggers a `StateGraph` backed by Gemini 2.5 Flash (`gemini-2.5-flash`) with a **MongoDB checkpoint saver** keyed by `matchId`:
- Follow-up rounds retain full batch history for the match, eliminating duplicate questions
- State persists in MongoDB across server restarts
- **LaTeX Math Sanitization**: Formulas (`\frac`, `\times`, `\ge`, `\le`, `\sqrt`) pass through `backend/src/common/utils/json-sanitizer.ts` so valid Markdown newlines and LaTeX commands never break JSON parsing

### Homework Analysis (Gemini Vision)
Photos are sent to Gemini 2.5 Flash with a structured prompt returning `title`, `subject`, `topics`, and `answers_markdown` (step-by-step K-12 explanations, callouts, and interactive diagrams). Analysis runs asynchronously for signed-in parents and synchronously for guests, backed by an auto-repair JSON parser for truncated responses.

### Homework Chat (Live Streaming & Context Engineering)
1. **Live Token Streaming**: Tokens stream over Socket.IO (`homework:token`) into native bubbles and upgrade cleanly to KaTeX-rendered Markdown once complete.
2. **Safe Disconnections**: `AbortSignal` cleans up active streams cleanly when a client disconnects.
3. **Context Engineering**: Rolling summarization condenses older turns into `chatSummary` while keeping recent messages verbatim.

---

## Analytics

Child performance is computed directly from persisted `Answer` documents rather than cached counters:
- **Exact timeouts & pace**: Timed-out rounds are persisted and average response times are weighted by question count so reports accurately distinguish rushing from conceptual gaps.
- **Completed-match filtering**: Guest SQLite analytics filter strictly to completed matches so abandoned rounds never skew accuracy.
- **Unified child matching**: Matches both explicit child MongoDB IDs and display-name entries across historical games.

---

## Running Locally

### Prerequisites
- Node.js 20+
- Yarn 4 (Berry) / npm
- MongoDB (local or Atlas URI)
- Xcode & iOS Simulator (Expo custom dev client — Expo Go is not supported due to native modules like Skia and RNFirebase)

### Environment Variables

**`backend/.env`**
```env
MONGODB_URI=mongodb://localhost:27017/quizrope
GEMINI_API_KEY=your_google_gemini_key
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=noreply@example.com
EMAIL_PASS=your_email_password
```

### Install & Start

```bash
# Install backend + frontend dependencies
yarn install:all

# Start backend (watch mode on port 3000)
yarn backend:dev

# Start mobile app (Expo dev server)
yarn frontend:dev

# Or start backend + mobile together
yarn dev
```

### Website (`website/`)

```bash
cd website
npm install

# Run Next.js 15 dev server (Turbopack)
npm run dev

# Typecheck
npm run typecheck
```

### iOS Build

```bash
cd frontend

# iPhone simulator
npm run ios:iphone

# iPad simulator
npm run ios:ipad
```

---

## Subjects & Difficulty

| Subject | Difficulties |
|---|---|
| `MATH` | `EASY` (ages 6–12) · `MEDIUM` (ages 13–17) · `HARD` (ages 18+) |
| `SCIENCE` | `EASY` · `MEDIUM` · `HARD` |
| `ENGLISH` | `EASY` · `MEDIUM` · `HARD` |
| `HISTORY` | `EASY` · `MEDIUM` · `HARD` |
| `GEOGRAPHY` | `EASY` · `MEDIUM` · `HARD` |

---

## App Identifiers

| Platform | Value |
|---|---|
| iOS Bundle ID | `com.quizrope.app` |
| Deep link scheme | `quizrope://` |
| Expo slug | `quizrope` |
