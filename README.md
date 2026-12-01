<div align="center">

# SIGNAL — Career Intelligence

**Make your next move count.**

*A local-first career intelligence workspace that turns raw job descriptions into structured skill gap matrices, phased execution sprints, evidence-backed portfolios, and timed interview rehearsals.*

[![Live on Embarko](https://img.shields.io/badge/Live%20Demo-Embarko-d88c9a?style=for-the-badge)](https://signal-career-intelligence.embarko.app)
[![React 19](https://img.shields.io/badge/React-19-14101c?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-14101c?style=for-the-badge&logo=typescript&logoColor=3178c6)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-14101c?style=for-the-badge&logo=vite&logoColor=646cff)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-14101c?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com/)
[![Local-First](https://img.shields.io/badge/Storage-LocalStorage%20%2B%20JSON-7cc4a0?style=for-the-badge)](#architecture--data-flow)

[Live Deployment](https://signal-career-intelligence.embarko.app) · [Features](#core-features) · [Architecture](#architecture--data-flow) · [Module Breakdown](#module-breakdown) · [Local Setup](#local-development) · [Promo Video](promo-video/STORYBOARD.md)

</div>

---

## Why SIGNAL Exists

Technical job postings pack dozens of frameworks, architectures, infrastructure tools, and soft requirements into dense walls of text. For engineering students and aspiring AI/ML engineers, turning a job description into an honest self-assessment and a concrete weekly execution plan usually means scattered spreadsheets, guesswork about what to study next, and disconnected project links.

**SIGNAL** solves this by closing the entire preparation loop inside a single, distraction-free, local-first workspace:

1. **Decode** a job description locally into structured technical requirements, responsibilities, qualifications, and matrix overlap.
2. **Measure** your real standing across 6 engineering domains on an explicit `0–5` proficiency scale.
3. **Execute** an automatically generated `7-day`, `30-day`, or `90-day` sprint targeting your highest-priority gaps.
4. **Prove** every capability by linking real repositories, research, write-ups, and projects in the Proof Vault.
5. **Rehearse** technical, system design, and behavioral prompts with a live stopwatch, STAR study guide, and 3-axis rubric.

Everything persists locally in your browser (`localStorage`) with zero backend lock-in and full JSON export/import portability.

---

## Core Features

- **Rule-Based Role Decoder:** Client-side regex and sentence parser matching **21 canonical technical skill rules** across 6 engineering domains and **5 soft-skill cues**, with required vs. preferred detection, editable skill extraction, Markdown dossier export, and one-click Skill Matrix synchronization.
- **Interactive 0–5 Skill Gap Matrix:** Inline `0–5` proficiency steppers for current and target levels, automatic gap and priority tiering (`Critical`, `Moderate`, `Aligned`, `Strength`), domain-level bar charts, and evidence-backed counts synced from Proof Vault.
- **Gap-Driven Sprint Planner:** Generates phased `7-day` (2 phases), `30-day` (4 weekly phases), or `90-day` (3 monthly phases) roadmaps directly from your largest skill gaps, complete with deliverable tags, hour estimates, daily filters, and multi-sprint management.
- **Evidence-Linked Proof Vault:** Organizes projects, GitHub repositories, certificates, research, internship work, and technical write-ups; linking skills to proof entries automatically updates `verifiedEvidenceCount` across the Skill Matrix and Analytics.
- **Timed Interview Lab:** Split-pane practice workspace with a live stopwatch, auto-saved answer outline editor, collapsible STAR + engineering tradeoffs study guides, 3-axis self-evaluation rubric (`Clarity & Structure`, `Technical Depth`, `Tradeoffs & Edge Cases`), and session history tracking.
- **State-Derived Analytics:** Real-time KPIs and Recharts visualizations computed directly from workspace state—domain mastery comparison, stacked sprint phase hours, proof artifact composition, unbacked skills watchlist, and chronological activity log.
- **Local-First Persistence & Portability:** Zero-server state stored under `localStorage` (`signal_app_state_v2`), paired with one-click JSON export/import backups, a 2-step Setup Guide modal, an active target-role benchmark switcher, and reset-to-defaults safeguards.
- **Remotion Promotional Video Suite (`promo-video/`):** Self-contained `1080×1920` (`30 fps`) vertical video production pipeline built with Remotion 4, combining real Playwright browser captures with synchronized narration and ducked ambient audio.

---

## Module Breakdown

| Module | Source File | What It Does |
|---|---|---|
| **Workspace (Dashboard)** | [`src/pages/DashboardPage.tsx`](src/pages/DashboardPage.tsx) | Editorial overview showing primary goal, active target role, current focus, matrix fulfillment KPIs, active sprint progress bar, clickable today/upcoming priorities, domain average chart, featured Proof Vault items, and a state-grounded **Next Action** card. |
| **Role Decoder** | [`src/pages/RoleDecoderPage.tsx`](src/pages/RoleDecoderPage.tsx) | Includes 3 sample AI/ML role presets plus custom JD input (`Title`, `Company`, `Seniority`, `Raw Text`). Displays overlap percentage (`matched`, `to grow`, `untracked`), editable extracted skills, soft skills, responsibilities, qualifications, Markdown download, and **Sync to Skill Matrix**. |
| **Skill Gap Analysis** | [`src/pages/SkillGapPage.tsx`](src/pages/SkillGapPage.tsx) | Tracks capabilities across 6 domains on a `0–5` scale with inline level steppers, Recharts domain comparison chart, interactive priority tier distribution bars, search/domain/priority filters, sorting (`gap`, `evidence`, `name`), and custom skill CRUD. |
| **Sprint Planner** | [`src/pages/SprintPlannerPage.tsx`](src/pages/SprintPlannerPage.tsx) | One-click `7-day`, `30-day`, or `90-day` sprint generation from active skill gaps, phase-by-phase task checklists, sprint switcher, task filters (`all`, `today`, `pending`, `completed`), and full task/sprint creation, editing, and deletion. |
| **Proof Vault** | [`src/pages/ProofVaultPage.tsx`](src/pages/ProofVaultPage.tsx) | Manages 7 artifact types (`Project`, `GitHub Repository`, `Certificate`, `Achievement`, `Research`, `Internship Work`, `Technical Writeup`), featured pinning, completion status, repo/live URLs, skill-link chips, and one-click Markdown portfolio brief copy. |
| **Interview Lab** | [`src/pages/InterviewLabPage.tsx`](src/pages/InterviewLabPage.tsx) | Filterable prompt bank (`technical`, `system_design`, `behavioural`, `scenario` × `Foundational` / `Intermediate` / `Advanced`), live stopwatch, auto-saved answer notes, collapsible STAR study guide, 3-axis `1–5` rubric, and practice session logging. |
| **Analytics** | [`src/pages/AnalyticsPage.tsx`](src/pages/AnalyticsPage.tsx) | Surfaces sprint execution hours, skill fulfillment %, evidence coverage, and interview practice metrics via Recharts bar/stacked/donut charts, an unbacked skills audit list, and the workspace `activityLog`. |
| **Settings** | [`src/pages/SettingsPage.tsx`](src/pages/SettingsPage.tsx) | Profile & career target calibration (name, email, headline, primary goal, current focus, experience level, weekly hours commitment, timeframe), JSON workspace export/import (file upload or paste), notification clearing, and reset-to-defaults confirmation. |
| **Global Shell** | [`src/components/Navbar.tsx`](src/components/Navbar.tsx), [`src/components/OnboardingModal.tsx`](src/components/OnboardingModal.tsx), [`src/components/Toast.tsx`](src/components/Toast.tsx) | Sticky navigation with goal context strip, active decoded-role benchmark switcher, matrix fit badge, unread notification popover, 2-step Setup Guide dialog, and toast feedback. |

---

## Technology Stack

### Core Web Application (`/`)

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **UI Framework** | React + React DOM | `19.0.0` | Component architecture and SPA views |
| **Language** | TypeScript | `5.7.3` | Strict static typing (`src/types/index.ts`) |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `6.2.0` | Dev server (port `3000`) and manual chunked production bundling |
| **Styling** | Tailwind CSS + PostCSS | `3.4.17` | Nocturnal dark-plum editorial design system (`tailwind.config.js`, `src/index.css`) |
| **Visualizations** | Recharts | `2.15.1` | Responsive bar, stacked bar, and donut charts |
| **Icons & Typography** | Lucide React + Google Fonts | `1.16.0` | Minimalist iconography + `Instrument Serif`, `Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono` |
| **Hosting** | Embarko | — | Static production hosting configured via [`embarko.json`](embarko.json) |

### Promotional Video Suite (`promo-video/`)

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Video Engine** | Remotion (`remotion`, `@remotion/cli`, `@remotion/transitions`, `@remotion/media-utils`, `@remotion/google-fonts`) | `4.0.286` | Programmatic `1080×1920` @ `30 fps` scene composition & H.264 rendering |
| **UI Runtime** | React + TypeScript | `18.3.1` / `5.7.3` | Isolated Remotion scene components and timeline orchestration |
| **Capture & Audio Scripts** | Python (`promo-video/scripts/`) | — | Playwright screen capture, Edge TTS voiceover generation, and soundtrack mixing |

---

## Architecture & Data Flow

SIGNAL is engineered as a **client-side, unidirectional state architecture** centered around [`AppProvider`](src/context/AppContext.tsx), deterministic local service engines, and `localStorage` persistence.

```mermaid
flowchart TD
    LS["Browser localStorage (signal_app_state_v2)"] <-->|"Load on mount / Persist on change"| CTX["AppProvider (src/context/AppContext.tsx)"]
    INIT["Seeded Baseline (src/data/initialData.ts)"] -->|"Fallback & Reset"| CTX

    CTX -->|"jdText + userSkills"| DEC["jobDecoderEngine.ts\n(21 Skill Rules · 5 Soft Cues)"]
    DEC -->|"DecodedRole + overlapPercent"| CTX

    CTX -->|"Top Skill Gaps"| SPR["sprintGenerator.ts\n(7d / 30d / 90d Plans)"]
    SPR -->|"SprintPlan[] + Phases + Tasks"| CTX

    CTX -->|"ProofItem[] skillsLinked"| EV["recomputeEvidenceCounts()"]
    EV -->|"Updates verifiedEvidenceCount"| CTX

    CTX -->|"useMemo Derived Metrics"| UI["8 Workspace Pages + Navbar + Analytics"]
    UI -->|"CRUD / Toggle / Practice / Sync"| CTX
    CTX <-->|"Export / Import JSON Backup"| JSON["Portable Workspace Snapshot (.json)"]
```

### How State Calculations Work

- **Priority Classification (`calculatePriority`):** Each skill computes `gap = targetLevel - currentLevel` (`0–5` scale) and maps deterministically to `Critical` (`gap >= 2`), `Moderate` (`gap === 1`), `Aligned` (`gap === 0`), or `Strength` (`gap < 0`).
- **Live Role Overlap (`recomputeRoleOverlap`):** Whenever you add, update, delete, or sync a skill, SIGNAL automatically recomputes `overlapPercent` across every saved `DecodedRole`:
  $$\text{overlapPercent} = \text{round}\left(\frac{\text{matched} + 0.5 \times \text{skillsToGrow}}{\text{totalExtractedSkills}} \times 100\right)$$
- **Bidirectional Evidence Coupling (`recomputeEvidenceCounts`):** Adding, editing, or deleting any item in Proof Vault recalculates `verifiedEvidenceCount` on matching skills in real time via case-insensitive name matching.
- **State-Grounded Telemetry:** `avgSkillFulfillmentPercent`, `skillsCoveragePercent`, `sprintCompletionPercent`, `totalSprintHoursCompleted`, `masteredQuestionsCount`, and the 60-entry `activityLog` are derived directly from `AppState` with no fabricated numbers.

---

## Project Structure

```text
Signal/
├── embarko.json                    # Embarko deployment app identifier
├── index.html                      # Document shell & Google Fonts imports
├── package.json                    # Core app manifest & scripts
├── tailwind.config.js              # Nocturnal plum/rose/lavender design tokens
├── tsconfig.json                   # TypeScript configuration for src/
├── vite.config.ts                  # Vite dev server (port 3000) & Rollup chunking
├── src/
│   ├── App.tsx                     # Root layout, page router, footer, modals
│   ├── main.tsx                    # React 19 entry point
│   ├── index.css                   # Surface tokens, dark scrollbars, canvas gradient
│   ├── types/index.ts              # Shared domain interfaces (AppState, SkillItem, etc.)
│   ├── context/AppContext.tsx      # State store, localStorage sync, derived metrics
│   ├── data/initialData.ts         # Default seeded profile, skills, sprints, proofs, prompts
│   ├── services/
│   │   ├── jobDecoderEngine.ts     # Local regex/keyword JD parser & overlap engine
│   │   └── sprintGenerator.ts      # 7-day, 30-day, and 90-day sprint roadmap builder
│   ├── components/
│   │   ├── Navbar.tsx              # Top context strip, role switcher, notifications, nav
│   │   ├── OnboardingModal.tsx     # 2-step Workspace Setup Guide modal
│   │   └── Toast.tsx               # Transient status notifications
│   └── pages/
│       ├── DashboardPage.tsx       # Workspace home & Next Action summary
│       ├── RoleDecoderPage.tsx     # JD parser, presets, and Markdown dossier export
│       ├── SkillGapPage.tsx        # 0–5 Skill Matrix & domain comparison chart
│       ├── SprintPlannerPage.tsx   # Phased sprint generator & task tracker
│       ├── ProofVaultPage.tsx      # Evidence portfolio & Markdown brief generator
│       ├── InterviewLabPage.tsx    # Timed practice, STAR guide, and 3-axis rubric
│       ├── AnalyticsPage.tsx       # Recharts dashboards, unbacked skills, activity log
│       └── SettingsPage.tsx        # Profile editor, JSON import/export, workspace reset
└── promo-video/                    # Isolated Remotion 4 vertical promo video project
    ├── package.json                # Remotion dependencies & render scripts
    ├── STORYBOARD.md               # Scene-by-scene visual breakdown
    ├── NARRATION_SCRIPT.md         # Time-coded narration script
    ├── public/assets/              # Recorded UI clips, voiceover segments, SFX, soundtrack
    ├── scripts/                    # Playwright capture & TTS/audio generation scripts
    └── src/                        # Remotion Root, timeline, scenes, and overlays
```

---

## Local Development

### Prerequisites

- **Node.js** `18+` (with `npm`)
- **Python** `3.9+` *(optional, only needed if regenerating browser captures or audio in `promo-video/scripts/`)*

### Installation & Running the Web App

```bash
# 1. Clone the repository
git clone https://github.com/homtie/signal-career-intelligence.git
cd signal-career-intelligence

# 2. Install dependencies
npm install

# 3. Start the Vite development server (http://localhost:3000)
npm run dev
```

### Build & Preview

```bash
# Type-check with tsc and bundle production assets into dist/
npm run build

# Preview the production bundle locally
npm run preview
```

### Optional: Running the Remotion Promo Video Studio

```bash
cd promo-video
npm install

# Launch interactive Remotion Studio
npm run studio

# Render the 1080x1920 promo MP4 (output/SIGNAL-Embarko-Promo.mp4)
npm run render
```

---

## Screenshots

> **Note:** Static screenshots are not yet committed to the repository. Capture and place images under `docs/screenshots/` and update the placeholders below.

| View | Preview |
|---|---|
| **Workspace Dashboard** | *Placeholder: `![Workspace Dashboard](docs/screenshots/01-workspace.png)` — Goal strip, active sprint progress, today's priorities, domain mastery chart, and Next Action.* |
| **Role Decoder** | *Placeholder: `![Role Decoder](docs/screenshots/02-role-decoder.png)` — Job description input, extracted skills, matrix overlap score, and one-click Skill Matrix sync.* |
| **Skill Gap Matrix** | *Placeholder: `![Skill Gap Matrix](docs/screenshots/03-skill-gap.png)` — Inline 0–5 proficiency steppers, priority tiers, and domain comparison chart.* |
| **Sprint Planner** | *Placeholder: `![Sprint Planner](docs/screenshots/04-sprint-planner.png)` — 7/30/90-day phased roadmap generator and task completion tracking.* |
| **Proof Vault** | *Placeholder: `![Proof Vault](docs/screenshots/05-proof-vault.png)` — Featured engineering artifacts linked directly to Skill Matrix items.* |
| **Interview Lab & Analytics** | *Placeholder: `![Interview Lab](docs/screenshots/06-interview-analytics.png)` — Live stopwatch, STAR study guide, 3-axis rubric, and Recharts analytics.* |

---

## Live Demo & Promo Video

- **Live Web Application:** [https://signal-career-intelligence.embarko.app](https://signal-career-intelligence.embarko.app) (deployed via Embarko; app config in [`embarko.json`](embarko.json))
- **Remotion Video Documentation:**
  - [`promo-video/STORYBOARD.md`](promo-video/STORYBOARD.md) — 10-scene `9:16` vertical storyboard built from authentic app captures and deployment artifacts.
  - [`promo-video/NARRATION_SCRIPT.md`](promo-video/NARRATION_SCRIPT.md) — Complete narration script covering the problem, architecture, and Embarko deployment flow.

---

## Engineering Highlights

- **Deterministic, Transparent Role Parsing:** Rather than hiding skill extraction behind an opaque API call, [`jobDecoderEngine.ts`](src/services/jobDecoderEngine.ts) runs deterministic pattern matching with visible `contextSnippet` evidence, `required`/`preferred` classification, and full user editability—keeping overlap math transparent and reproducible offline.
- **No-Backend Local-First Architecture:** By keeping state in `localStorage` (`signal_app_state_v2`) with schema-validated JSON export/import in [`AppContext.tsx`](src/context/AppContext.tsx), the app loads instantaneously, preserves user privacy, and deploys cleanly as a static Vite bundle.
- **Coupled Domain Graph Without Prop Drilling:** Proof linking, skill calibration, role overlap scoring, sprint task completion, and interview practice all converge in `AppContext` selectors so downstream views (`DashboardPage`, `AnalyticsPage`, `Navbar`) stay synchronized automatically.
- **Editorial Dark-Plum Design System & Chunk Splitting:** Custom Tailwind palette (`plum`, `rose`, `lavender`, `sage`, `ochre`, `ink`) in [`tailwind.config.js`](tailwind.config.js) paired with manual Rollup vendor chunking (`vendor-recharts`, `vendor-lucide`) in [`vite.config.ts`](vite.config.ts).

---

## Roadmap

The items below represent **planned future work** and are **not yet implemented** in the current codebase:

- [ ] **Optional AI-Assisted JD & Answer Critique (BYOK):** Add optional user-supplied LLM integration alongside the offline rule-based parser for deeper semantic JD extraction and answer feedback.
- [ ] **GitHub API Sync for Proof Vault:** Automatically fetch repository metadata, stars, language breakdown, and latest commit timestamps from linked GitHub URLs.
- [ ] **Spaced-Repetition Interview Scheduling:** Surface due interview prompts in Interview Lab based on prior `selfScore` and `lastPracticed` decay.
- [ ] **Automated Test Suite:** Add Vitest unit tests for `jobDecoderEngine.ts`, `sprintGenerator.ts`, and `AppContext` state reducers, plus Playwright smoke tests.
- [ ] **Optional Encrypted Cloud Sync:** Cross-device state synchronization while preserving local-first offline operation as the default.

---

## Author & Credits

**Lavanya Gupta** — [@homtie](https://github.com/homtie)

Built as an end-to-end engineering portfolio project and deployed with **Embarko** for the **Embarko Challenge**.
