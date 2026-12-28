# IELTS Mastery Academy — Frontend Shell & Design System

**Date:** 2026-12-26  
**Scope:** Phase 1 — Complete Mobile-First Frontend Shell, Design System, 3-Language i18n, and Page Architecture  
**Status:** Draft for Builder Check & User Approval

---

## 1. Intent & Why

IELTS Mastery Academy is an AI-powered, step-by-step IELTS learning platform built around one core rule: **the AI never writes or solves for the student — it teaches the student to write and think independently** using official IELTS Band criteria and mastery-locked progression.

Because ordinary learners judge credibility and usability within seconds—especially on mobile—**Phase 1 builds the complete, responsive frontend shell first** before wiring up the backend database, PDF RAG pipeline, and live LLM grading engine. Every route, layout, state, and interaction will be real and navigable:
- **Writing Task 2** opens into the full 8-module hub and 6-step mastery workspace UI.
- **Listening, Reading, Speaking, and Writing Task 1** are visible on the main Dashboard and Writing Hub, opening into clean, branded "Coming Soon / Under Development" pages that preview what each section will teach.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **High-conversion Landing Page (`/`)**: Explains the "AI teaches, never writes for you" philosophy clearly, previews the 4 IELTS skills and Task 2 6-step mastery path, and guides visitors into onboarding/dashboard.
- **3-Language i18n (`uz.json`, `ru.json`, `en.json`)**: All UI copy, navigation, labels, and tooltips live in three strictly separated JSON files with an instant language switcher. (IELTS prompts, essays, and official band criteria stay in English where appropriate.)
- **Mobile-First, Apple-Minimalist UI**: Built on Next.js App Router + TypeScript + Tailwind CSS + `shadcn/ui` (Radix), customized to eliminate generic SaaS bloat. Smooth Dark/Light mode support.
- **Complete Navigation & Page Shell**: Landing, Auth/Onboarding, 4-Skill Dashboard, Coming Soon pages, Writing Hub, Task 2 8-Module Hub, 6-Step Lesson Workspace, and Progress Dashboard.
- **Distraction-Free Writing Workspace**: Clean editor with live word count, paragraph/step status, PDF Toolkit reference drawer, and structured AI Tutor feedback panel—ergonomic on both phone keyboards and desktop split-screens.

### Non-Goals (Deferred to Phase 2+)
- Live LLM API integration, prompt engineering, and backend mastery-lock enforcement.
- PostgreSQL + `pgvector` database setup and `IELTS_Writing_Task_2_Toolkit.pdf` RAG ingestion.
- Real authentication/session persistence (Phase 1 uses client-side demo state / mock user flow).
- Interactive Listening audio players, Reading passage splitters, and Speaking microphone recorders.

### Anti-Goals
- Generic "AI slop" styling (neon purple gradients, mesh backgrounds, glassmorphism on every card, emoji used as UI icons).
- Dead links or unstyled placeholder text (`TODO`). Every "Coming Soon" screen must feel intentional and informative.
- Desktop-only layouts where mobile users have to pinch-zoom or scroll past giant sidebars to type.

---

## 3. Architectural & UI Approaches Considered

### Approach A — Custom Tailwind Primitives from Scratch
- **Description:** Build every modal, sheet, tab, and dropdown manually without a primitive library.
- **Trade-off:** Total styling control, but slower to build accessible keyboard/focus management for mobile drawers, dialogs, and tabs.

### Approach B — Next.js App Router + TypeScript + Tailwind CSS + `shadcn/ui` (Radix) + JSON i18n *(Selected)*
- **Description:** Use `shadcn/ui` (Radix primitives) for accessible sheets, tabs, dialogs, tooltips, and progress indicators, heavily styled with a strict custom design token system.
- **Trade-off:** Faster, battle-tested mobile accessibility (focus traps, swipe/escape dismissal, screen-reader support), provided we strictly override default styles with our locked design tokens so it never looks like a generic template.

**Builder Calls (Decisions Made):**
- **Brand Name:** *IELTS Mastery* (configurable in i18n/brand config).
- **Framework Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS, `next-themes` (Dark/Light mode), `lucide-react` (icons — zero emoji in UI chrome), `shadcn/ui`.
- **i18n Strategy:** Separate `src/messages/uz.json` (Latin Uzbek), `src/messages/ru.json`, and `src/messages/en.json` files loaded via a lightweight typed React context/cookie provider. Official IELTS criterion names (*Task Response*, *Coherence & Cohesion*, *Lexical Resource*, *Grammatical Range & Accuracy*) remain recognizable across languages with localized explanations.
- **Phase 1 Interaction & Evaluation Scope:** "Submit for Check" buttons exist as styled UI controls with clean static/preview feedback states (no live LLM or fake grading state-machine required in Phase 1). All 6 steps in the lesson workspace and sample lessons are inspectable in the UI so the entire layout can be reviewed.
- **Phase 1 Content & Demo Data:** Static structured JSON data provides realistic sample lessons, `[ Toolkit ]` excerpts (tagged as sample reference data until `IELTS_Writing_Task_2_Toolkit.pdf` is integrated in Phase 2), and seeded demo profile progress on `/dashboard` and `/progress`. Visitors can navigate from `/` → `/onboarding` → `/dashboard` without a hard login gate, while `/login` and `/signup` exist as complete UI pages. Phase 1 is track-agnostic (defaulting to Academic previews for Task 1/Reading).

---

## 4. Visual & Anti-Slop Design System

1. **Color Discipline:**
   - **Neutral Family:** Cool Slate/Zinc greys (`#FFFFFF` / `#F8FAFC` light surfaces; `#09090B` / `#18181B` dark surfaces).
   - **Single Locked Accent:** Crisp Cobalt Blue (`#2563EB` light / `#3B82F6` dark) used exclusively for primary CTAs, active step indicators, and mastery progress.
   - **Semantic Colors:** Emerald (`#10B981`) for mastered/passed criteria, Amber (`#F59E0B`) for hints/needs revision, Rose (`#EF4444`) for grammar/task errors.
2. **Shape Lock:**
   - Cards & Containers: `rounded-2xl` (`16px`)
   - Inputs & Editor surfaces: `rounded-xl` (`12px`)
   - Buttons & Pills: `rounded-lg` (`8px`) or `rounded-full` for status pills
3. **Typography:**
   - UI & Headings: `Inter` / `Plus Jakarta Sans` (clean geometric sans-serif).
   - Writing Editor & Essay Text: `Inter` with generous line-height (`1.7`) and max-width (`68ch`) for comfortable reading/writing.
4. **No Emoji in Chrome:** All navigation, lock states, streaks, and skill icons use `lucide-react` stroke icons.

---

## 5. Site Architecture & Page Inventory

```text
/                                   → Landing Page (Hero, Philosophy, 4-Skill Preview, Task 2 Roadmap, CTA)
├── /login                          → Sign In
├── /signup                         → Create Account
├── /onboarding                     → Quick 2-step setup (Target Band 6.5–8.5, Current Level)
├── /dashboard                      → Main 4-Skill Hub (Listening, Reading, Writing, Speaking) + Streak
├── /listening                      → Coming Soon (Planned features & roadmap preview)
├── /reading                        → Coming Soon (Planned features & roadmap preview)
├── /speaking                       → Coming Soon (Planned features & roadmap preview)
├── /writing                        → Writing Hub (Task 1: Coming Soon | Task 2: Active)
│   ├── /writing/task-1             → Coming Soon (Academic/General Task 1 preview)
│   └── /writing/task-2             → 8 Essay Type Modules Hub
│       └── /writing/task-2/[moduleSlug]               → Module Lessons List (Multiple topics/lessons per module)
│           └── /writing/task-2/[moduleSlug]/[lessonSlug] → 6-Step Mastery Lesson Workspace
└── /progress                       → Progress Dashboard (Band Criteria, Mistakes, Streak, Attempts)
```

### Key Screen Specifications

#### A. Main Dashboard (`/dashboard`)
- **Top Bar:** Brand logo, Language switcher (`UZ | RU | EN`), Theme toggle (Light/Dark), Profile/Progress link.
- **Hero Summary:** Greeting, Current Streak counter, Target Band badge, Quick "Continue Writing Task 2" button.
- **4-Skill Grid (1 col mobile, 2x2 desktop):**
  1. **Listening** — Badge: *Tez kunda / Coming Soon*
  2. **Reading** — Badge: *Tez kunda / Coming Soon*
  3. **Writing** — Badge: *Faol / Active* (Shows Task 2 progress bar)
  4. **Speaking** — Badge: *Tez kunda / Coming Soon*

#### B. Writing Task 2 Hub (`/writing/task-2`) & Module Lessons (`/writing/task-2/[moduleSlug]`)
Displays all **8 Essay Modules** with clear status (*In Progress*, *Locked*, *Completed*) and mastery percentage:
1. Agree or Disagree *(Default unlocked starter module)*
2. Discuss Both Views
3. Advantages and Disadvantages
4. Problems and Solutions
5. Two-part Questions
6. Causes and Effects
7. Causes and Solutions
8. Positive or Negative Development

Clicking a module opens `/writing/task-2/[moduleSlug]`, which lists **multiple lessons/topics** inside that essay type (e.g., Lesson 1: *Technology & Remote Work*, Lesson 2: *Free University Education*, Lesson 3: *Urbanization*), showing each lesson's completion status, target word count, and lock state before entering the workspace.

#### C. 6-Step Lesson Workspace (`/writing/task-2/[moduleSlug]/[lessonSlug]`)
- **Top Stepper (Sticky):**
  1. `Understand Question` (Structured prompt breakdown: essay type, key terms, position selector)
  2. `Introduction`
  3. `Body Paragraph 1`
  4. `Body Paragraph 2`
  5. `Conclusion`
  6. `Full Essay` (Cohesion assembly & full draft view)
- **Mobile Layout (Segmented Tabs above keyboard):**
  - `[ Write ]` — Collapsible question card + Step-appropriate editor (structured check in Step 1, distraction-free textarea with Live Word Count in Steps 2–6) + "Submit for Check" button.
  - `[ AI Tutor ]` — Sample/preview structured feedback cards (Grammar, Vocabulary, Task Response, Coherence, Structure) with localized explanations, guiding questions, and rewrite micro-task prompts.
  - `[ Toolkit ]` — Scoped reference materials (Essay starters, structures, vocabulary chunks) filtered to the current essay type & step.
- **Desktop Layout:** Left 58% (Stepper + Question + Editor) | Right 42% (Tabbed `AI Tutor` / `Toolkit` panel).

#### D. Progress Dashboard (`/progress`)
- Completed vs. Locked lessons across the 8 modules.
- 4 Official IELTS Criteria radar/bar breakdown (Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy).
- Recurring Grammar Weaknesses & Mistakes History list.
- Practice Attempts & Daily Streak calendar strip.

---

## 6. Verification & Acceptance Criteria (Phase 1)

1. `npm run build` and TypeScript typecheck pass with zero errors.
2. Switching between `UZ`, `RU`, and `EN` updates all UI text immediately from `uz.json`, `ru.json`, and `en.json` with no missing keys.
3. Dark and Light modes render cleanly with high contrast.
4. Mobile viewport (`375px` width) and Desktop viewport (`1280px+`) tested: no horizontal overflow, workspace tabs work smoothly on mobile, and all routes resolve cleanly.

