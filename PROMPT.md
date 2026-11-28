# MASTER PROMPT — KRISHISATHI AI
## Bangladesh's Bangla-First Agricultural Intelligence Operating System

Build a complete, production-oriented, full-stack agricultural intelligence web application called **KRISHISATHI AI** for smallholder farmers, women farmers, agricultural extension workers (SAAOs), and agricultural cooperatives in Bangladesh.

### 1. Design & Localization Requirements
- **Visual System**: Clean green (`#15613B`), warm paper neutral (`#FAF9F5` / `#F4F2EC`), and high-contrast slate typography (`#1B241E`, `#57635A`).
- **Bangla-First Experience**: Persistent `বাংলা` / `EN` language toggle across every page, proper Bengali typography (`Noto Sans Bengali`), Bengali numerals, BDT (`৳`) currency, Bigha (`১ বিঘা = ৩৩ শতাংশ`), Decimal, Acre, Hectare, and Maund (`১ মণ = ৪০ কেজি`) units.
- **Responsive Mobile-First Layout**: Clean navigation on both desktop (`1440px`) and mobile (`390px`), accessible form controls, loading skeletons, and clear empty/error states.

### 2. Core Application Modules & Routes
1. **Public Landing Page (`/`)**: Clear product overview, feature demonstrations, transparently labeled illustrative benchmarks, and direct CTAs to `/app` and `/demo-user`.
2. **Live Farmer Workspace (`/app`) & No-Login Demo (`/demo-user`)**:
   - **AI Farm Dashboard**: Farm profile, District/Upazila location, registered crops, growth stages, upcoming tasks, weather risks, and quick links to every module.
   - **KRISHI AI — 8-Agent Orchestrator**: Coordinates `Farm Advisor`, `Crop Doctor`, `Climate Intelligence`, `Market Intelligence`, `Farm Finance`, `Knowledge Research`, `Safety & Verification`, and `Follow-up` agents via a server-side Gemini adapter (`@google/genai`) with an explicit deterministic demo engine fallback.
   - **AI Crop Doctor**: Crop type, district, cultivation stage, Bangla/English symptom input, and validated image upload (`JPEG/PNG/WEBP <= 4MB`) plus sample specimens. Returns possible causes, uncertainty assessment, clarifying questions, safe preventive actions, and extension-officer escalation rules without ever diagnosing conclusively or recommending banned pesticides.
   - **Climate & Disaster Intelligence**: District/Upazila climate profiles (Bogura, Sunamganj, Rangpur, Khulna, Cumilla), rainfall/temperature charts, flood-risk guidance, and preparedness checklists.
   - **Market Intelligence**: Sample DAM-style Haat vs Wholesale price comparisons with transport cost net margin estimation.
   - **Farm Economics Calculator**: Bigha/Decimal/Acre/Hectare & Maund/Kg converter, BDT input cost breakdown, revenue, net profit/loss, break-even price, and multi-crop comparison.
   - **Consent-Based Farm Memory**: View, edit, export JSON, and delete personal farm data and diagnosis history.
   - **Knowledge Base (RAG)**: 10 Bangladesh agricultural categories (BRRI, BARI, DAE, SRDI, BWDB sources) with search and prompt-injection sanitization.
   - **Workflow & Follow-Up Planner**: Actionable task CRUD with interactive SMS reminder simulation.
3. **Persistence & Security**:
   - Firebase Authentication (Google Sign-In) and Cloud Firestore persistence for `/app` and `/admin`, with strict `firestore.rules` enforcing owner isolation, verified emails, bounded fields, and admin governance.
   - Isolated `/demo-user` and `/demo-admin` routes requiring zero login.
4. **Governance & Documentation Routes**:
   - `/admin` (Protected live admin console), `/demo-admin`, `/audit`, `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck` (10-slide interactive deck).
