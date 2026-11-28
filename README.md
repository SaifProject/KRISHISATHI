# KRISHISATHI AI — Bangladesh Agricultural Intelligence Operating System

KRISHISATHI AI is a Bangla-first, AI-native agricultural intelligence operating system engineered for smallholder farmers, women farmers, extension workers (SAAOs), and agricultural cooperatives across Bangladesh.

## Core Modules & Capabilities

- **Bilingual Experience (`বাংলা` / `English`)**: Persistent language toggle with Bengali numerals (`৳`, `বিঘা`, `মণ`, `শতাংশ`) and `Noto Sans Bengali` typography.
- **Multi-Agent AI Orchestration (`KRISHI AI`)**: Central orchestrator coordinating 8 specialized agents:
  1. `Farm Advisor Agent`
  2. `Crop Doctor Agent` (supports text + validated plant image uploads)
  3. `Climate Intelligence Agent`
  4. `Market Intelligence Agent`
  5. `Farm Finance Agent`
  6. `Knowledge Research Agent` (RAG retrieval + prompt-injection filtering)
  7. `Safety & Verification Agent` (uncertainty disclosure, banned chemical blocklist, non-diagnostic disclaimer)
  8. `Follow-up Agent` (creates actionable workflow tasks)
- **Firebase Firestore & Google Sign-In**: Live workspaces (`/app` and `/admin`) persist farmer profiles, workflow tasks, consented diagnosis/recommendation logs, curated knowledge articles, and feedback issues in Cloud Firestore with deployed security rules (`firestore.rules` + `firebase-blueprint.json`).
- **Model Adapter Pattern**: Uses `@google/genai` (`gemini-4-hydrogen`) on the server when `GEMINI_API_KEY` is configured, and gracefully switches to an explicit, transparently labeled `Deterministic Demo Engine` when credentials are unavailable.
- **Farm Economics & Planning**: Converts between Bangladesh land units (`1 bigha = 33 decimals`, `1 acre = 100 decimals`, `1 maund = 40 kg`), calculates BDT cost breakdown, revenue, net profit/loss, break-even price, and multi-crop scenario comparisons.
- **Consent-Based Farm Memory**: View, edit, export JSON, and delete stored farm records with explicit consent controls.
- **Public & Governance Routes**:
  - `/` — Public landing page
  - `/app` — Live farmer operating system (Google Sign-In + Firestore persistence)
  - `/demo-user` — No-login farmer demonstration workspace
  - `/demo-admin` — No-login administrator governance demonstration
  - `/admin` — Protected administration console (Google Admin Sign-In or server passcode)
  - `/audit` — Audit & activity log viewer
  - `/data` — Data governance & data dictionary
  - `/security` — Security, privacy & responsible AI architecture
  - `/architecture` — Technical system architecture
  - `/presentation` — Product presentation
  - `/pitchdeck` — 10-slide interactive competition & investor pitch deck

## Local Development Setup

```bash
npm install
cp .env.example .env
npm test
npm run dev
```

The server listens on `http://localhost:3000`.

## Environment Variables

See `.env.example`:
- `GEMINI_API_KEY` — Optional server-side Gemini API key. Never exposed to the browser.
- `APP_URL` — Application base URL.
- `ADMIN_PASSCODE` — Optional passcode for live `/admin` server mutations (alongside Google Admin Sign-In).

Firebase configuration is stored in `firebase-applet-config.json`, schema blueprint in `firebase-blueprint.json`, and security rules in `firestore.rules`.

## Build & Production Deployment

```bash
npm run lint
npm run build
npm run start
```

## Pushing to GitHub

1. Export or download the project code (or connect GitHub directly from the toolbar).
2. Extract locally if downloaded as a ZIP, then run:

```bash
git init
git add .
git commit -m "Initial commit: KRISHISATHI AI"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

