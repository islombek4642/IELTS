# IELTS Mastery Academy — Phase 1 Frontend Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete, mobile-first, 3-language (`uz`, `ru`, `en`) Next.js frontend shell and design system for IELTS Mastery Academy, covering Landing, Auth/Onboarding, 4-Skill Dashboard, Coming Soon section pages, Writing Hub, Task 2 8-Module & Multi-Lesson Hub, 6-Step Lesson Workspace, and Progress Dashboard.

**Architecture:** Next.js 15 App Router with TypeScript, Tailwind CSS, `shadcn/ui` (Radix primitives), `next-themes` (Dark/Light), and a typed JSON i18n provider reading strictly separated `uz.json`, `ru.json`, and `en.json` files. All curriculum, toolkit excerpts, and progress metrics are backed by typed static/demo data in Phase 1 so every route and UI state is real and navigable without requiring a live LLM or database.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, `shadcn/ui`, `lucide-react`, `next-themes`, Vitest + `@testing-library/react`.

**Spec:** `docs/superpowers/specs/2026-12-26-ielts-academy-frontend-design.md`

## Global Constraints

- **3-Language JSON Separation:** UI strings MUST live in `src/messages/uz.json` (Latin Uzbek), `src/messages/ru.json`, and `src/messages/en.json` with identical key structures.
- **Single Locked Accent:** Cobalt Blue (`#2563EB` light / `#3B82F6` dark) for primary CTAs, active steps, and progress; cool Slate/Zinc neutrals; semantic Emerald/Amber/Rose only.
- **Shape Lock:** Cards `rounded-2xl` (16px), inputs/editor `rounded-xl` (12px), buttons `rounded-lg` (8px), status badges `rounded-full`.
- **Zero Emoji in UI Chrome:** Use `lucide-react` icons exclusively for navigation, locks, streaks, and skill badges.
- **Mobile-First Ergonomics:** Every page must render cleanly at `375px` width with zero horizontal overflow; the Lesson Workspace uses segmented tabs (`Write | AI Tutor | Toolkit`) on mobile and a 58/42 split-pane on desktop.

## Review Focus

1. **i18n Key Parity & Missing Keys:** Switching between `uz`, `ru`, and `en` must never render raw key strings or `undefined` on any route. (Pinned in Task 2 test.)
2. **Invalid Module or Lesson Slugs:** Navigating to `/writing/task-2/unknown-module` or `/writing/task-2/agree-disagree/unknown-lesson` must invoke Next.js `notFound()` cleanly rather than crashing. (Pinned in Task 3 & Task 6/7.)
3. **Mobile Workspace Overflow & Keyboard Ergonomics:** At `375px` width, the 6-step stepper and segmented tabs must scroll/fit cleanly without breaking page width. (Pinned in Task 7.)
4. **Live Word Count Edge Cases:** Empty strings, leading/trailing spaces, and multiple consecutive spaces/newlines in the editor must compute exact word counts (`""` -> `0`, `"  hello   world \n"` -> `2`). (Pinned in Task 7 test.)
5. **Dark/Light Theme Contrast & Hydration:** `next-themes` must mount without React hydration mismatch warnings. (Pinned in Task 1/2.)

---

### Task 1: Project Scaffold, Design Tokens, `shadcn/ui` & Test Harness

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/theme/ThemeProvider.tsx`
- Create (`shadcn/ui`): `components.json`, `src/lib/utils.ts`, `src/components/ui/{button,card,badge,tabs,sheet,progress,dialog,input,textarea,label,separator}.tsx`
- Test: `src/lib/__tests__/utils.test.ts`

**Interfaces:**
- Produces: `cn(...inputs: ClassValue[]): string` in `src/lib/utils.ts`, `ThemeProvider` in `src/components/theme/ThemeProvider.tsx`, and `shadcn/ui` components under `src/components/ui/`.

- [ ] **Step 1: Initialize Next.js 15 + TypeScript + Tailwind project in `d:\IELTS`**
  Run: `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes` (note: preserve `docs/` directory).
- [ ] **Step 2: Install UI, icon, theme, and test dependencies**
  Run: `npm install next-themes lucide-react clsx tailwind-merge && npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom`
- [ ] **Step 3: Initialize `shadcn/ui` and add required primitives**
  Run: `npx shadcn@latest init -y && npx shadcn@latest add button card badge tabs sheet progress dialog input textarea label separator -y`
- [ ] **Step 4: Configure `src/app/globals.css` with locked design tokens**
  Define cool Slate/Zinc neutral CSS variables for `:root` and `.dark`, Cobalt Blue primary (`#2563EB` / `#3B82F6`), and semantic Emerald/Amber/Rose tokens.
- [ ] **Step 5: Configure `vitest.config.ts` and write `src/lib/__tests__/utils.test.ts`**
  Verify `cn()` merges Tailwind classes cleanly; run `npx vitest run` -> PASS.
- [ ] **Step 6: Commit**
  Run: `git init` (if needed), `git add . && git commit -m "chore: scaffold Next.js app, design tokens, shadcn/ui, and vitest"`

---

### Task 2: 3-Language i18n (`uz.json`, `ru.json`, `en.json`) & App Shell

**Files:**
- Create: `src/messages/uz.json`, `src/messages/ru.json`, `src/messages/en.json`
- Create: `src/lib/i18n/types.ts`, `src/lib/i18n/I18nProvider.tsx`
- Create: `src/components/layout/AppHeader.tsx`, `src/components/layout/MobileBottomNav.tsx`, `src/components/layout/AppShell.tsx`
- Test: `src/lib/i18n/__tests__/messages.test.ts`

**Interfaces:**
- Consumes: `ThemeProvider`, `Button`, `lucide-react` icons.
- Produces: `Locale` (`'uz' | 'ru' | 'en'`), `I18nProvider`, `useI18n(): { locale: Locale; setLocale: (l: Locale) => void; t: Messages }`, `AppShell({ children, showNav? })`.

- [ ] **Step 1: Write failing i18n key-parity test in `src/lib/i18n/__tests__/messages.test.ts`**
  Assert that `uz.json`, `ru.json`, and `en.json` have identical nested key paths and non-empty string values for all leaves.
- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/lib/i18n/__tests__/messages.test.ts` -> FAIL (files missing).
- [ ] **Step 3: Author `src/messages/{uz,ru,en}.json`, `src/lib/i18n/types.ts`, and `src/lib/i18n/I18nProvider.tsx`**
  Include all copy namespaces: `brand`, `nav`, `landing`, `auth`, `onboarding`, `dashboard`, `comingSoon`, `writing`, `workspace`, `progress`.
- [ ] **Step 4: Run i18n parity test**
  Run: `npx vitest run src/lib/i18n/__tests__/messages.test.ts` -> PASS.
- [ ] **Step 5: Implement `AppHeader.tsx`, `MobileBottomNav.tsx`, and `AppShell.tsx` and wire `I18nProvider` + `ThemeProvider` in `src/app/layout.tsx`**
  Header includes Brand link, `UZ | RU | EN` switcher, Dark/Light toggle; mobile bottom nav links to Dashboard, Writing, Progress.
- [ ] **Step 6: Commit**
  Run: `git add src/messages src/lib/i18n src/components/layout src/app/layout.tsx && git commit -m "feat: add 3-language JSON i18n system and responsive app shell"`

---

### Task 3: Domain Types, 8-Module Curriculum & Demo Progress Data

**Files:**
- Create: `src/types/ielts.ts`
- Create: `src/data/task2-modules.ts`
- Create: `src/data/demo-progress.ts`
- Test: `src/data/__tests__/curriculum.test.ts`

**Interfaces:**
- Produces:
  - `EssayModule`, `LessonItem`, `LessonStepId` (`'understand' | 'intro' | 'body1' | 'body2' | 'conclusion' | 'full'`), `ToolkitChunk`, `AiFeedbackItem`, `UserProgressProfile`
  - `TASK2_MODULES: EssayModule[]`
  - `getModuleBySlug(slug: string): EssayModule | undefined`
  - `getLessonBySlug(moduleSlug: string, lessonSlug: string): { module: EssayModule; lesson: LessonItem } | undefined`
  - `countWords(text: string): number`

- [ ] **Step 1: Write failing curriculum & helper tests in `src/data/__tests__/curriculum.test.ts`**
  Assert: 8 distinct Task 2 modules exist; each module has `lessons.length >= 2`; `getModuleBySlug('nonexistent')` returns `undefined`; `countWords("  hello   world \n ") === 2` and `countWords("") === 0`.
- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/data/__tests__/curriculum.test.ts` -> FAIL.
- [ ] **Step 3: Implement `src/types/ielts.ts`, `src/data/task2-modules.ts`, and `src/data/demo-progress.ts`**
  Populate all 8 essay types (Agree or Disagree, Discuss Both Views, Advantages and Disadvantages, Problems and Solutions, Two-part Questions, Causes and Effects, Causes and Solutions, Positive or Negative Development) with multiple lessons per module, Step 1 structured question prompts, scoped Toolkit starters/structures/vocab, and sample AI Tutor feedback cards.
- [ ] **Step 4: Run test to verify it passes**
  Run: `npx vitest run src/data/__tests__/curriculum.test.ts` -> PASS.
- [ ] **Step 5: Commit**
  Run: `git add src/types src/data && git commit -m "feat: add typed IELTS Task 2 8-module curriculum and demo progress data"`

---

### Task 4: Landing Page (`/`), Auth (`/login`, `/signup`) & Onboarding (`/onboarding`)

**Files:**
- Create: `src/app/page.tsx`
- Create: `src/app/login/page.tsx`, `src/app/signup/page.tsx`, `src/app/onboarding/page.tsx`
- Create: `src/components/landing/{HeroSection,PhilosophySection,SkillsPreviewSection,RoadmapSection}.tsx`

**Interfaces:**
- Consumes: `useI18n()`, `AppHeader`, `Button`, `Card`, `Badge`, `Input`, `Label`.
- Produces: Public landing funnel `/` routing into `/onboarding` or `/dashboard`, plus `/login` and `/signup`.

- [ ] **Step 1: Build Landing Page sections and `src/app/page.tsx`**
  Hero with clear headline ("AI teaches you to write — never writes for you"), 4-skill preview cards, 6-step Writing Task 2 mastery timeline, and clean mobile-friendly CTAs.
- [ ] **Step 2: Build `/login`, `/signup`, and `/onboarding` pages**
  `/onboarding` lets the learner pick Target Band (`6.5`, `7.0`, `7.5`, `8.0+`) and current level, persists to `localStorage`, and routes to `/dashboard`.
- [ ] **Step 3: Verify build & typecheck**
  Run: `npx next typegen && npm exec tsc -- --noEmit` -> PASS.
- [ ] **Step 4: Commit**
  Run: `git add src/app/page.tsx src/app/login src/app/signup src/app/onboarding src/components/landing && git commit -m "feat: add landing page, auth pages, and onboarding flow"`

---

### Task 5: 4-Skill Dashboard (`/dashboard`), Coming Soon Pages & Writing Hub (`/writing`)

**Files:**
- Create: `src/components/common/ComingSoonView.tsx`
- Create: `src/app/dashboard/page.tsx`
- Create: `src/app/listening/page.tsx`, `src/app/reading/page.tsx`, `src/app/speaking/page.tsx`
- Create: `src/app/writing/page.tsx`, `src/app/writing/task-1/page.tsx`

**Interfaces:**
- Consumes: `AppShell`, `useI18n()`, `DEMO_PROGRESS`, `ComingSoonView({ skillKey, icon, plannedFeatures })`.
- Produces: Main 4-skill hub and all Coming Soon preview routes.

- [ ] **Step 1: Implement `ComingSoonView.tsx`**
  Displays localized "Coming Soon" badge, skill overview, 3 planned interactive capabilities, and a back-to-dashboard CTA.
- [ ] **Step 2: Implement `/dashboard` and `/writing` pages**
  `/dashboard`: Streak + Target Band hero card + 4-skill grid (Listening, Reading, Writing [Active], Speaking). `/writing`: Task 1 (Coming Soon) + Task 2 (Active, links to `/writing/task-2`).
- [ ] **Step 3: Implement `/listening`, `/reading`, `/speaking`, and `/writing/task-1` using `ComingSoonView`**
- [ ] **Step 4: Verify typecheck**
  Run: `npm exec tsc -- --noEmit` -> PASS.
- [ ] **Step 5: Commit**
  Run: `git add src/components/common src/app/dashboard src/app/listening src/app/reading src/app/speaking src/app/writing/page.tsx src/app/writing/task-1 && git commit -m "feat: add 4-skill dashboard, writing hub, and coming soon pages"`

---

### Task 6: Writing Task 2 Hub (`/writing/task-2`), Module Lessons (`/writing/task-2/[moduleSlug]`) & Progress (`/progress`)

**Files:**
- Create: `src/app/writing/task-2/page.tsx`
- Create: `src/app/writing/task-2/[moduleSlug]/page.tsx`
- Create: `src/app/progress/page.tsx`

**Interfaces:**
- Consumes: `TASK2_MODULES`, `getModuleBySlug`, `DEMO_PROGRESS`, `AppShell`, `Progress`, `Badge`.
- Produces: 8-module hub, per-module multi-lesson list (calling `notFound()` for unknown `moduleSlug`), and Progress Dashboard.

- [ ] **Step 1: Implement `/writing/task-2/page.tsx`**
  Renders all 8 essay modules with lesson counts, mastery progress bars, and active/locked status badges.
- [ ] **Step 2: Implement `/writing/task-2/[moduleSlug]/page.tsx`**
  Calls `notFound()` if `getModuleBySlug(moduleSlug)` is undefined; otherwise lists all lessons/topics in that module with difficulty/word-count targets and links to `/writing/task-2/[moduleSlug]/[lessonSlug]`.
- [ ] **Step 3: Implement `/progress/page.tsx`**
  Shows completed vs. locked lessons, 4 official IELTS Band Criteria bars, recurring grammar weaknesses, mistake history list, and 7-day streak strip.
- [ ] **Step 4: Verify typecheck**
  Run: `npm exec tsc -- --noEmit` -> PASS.
- [ ] **Step 5: Commit**
  Run: `git add src/app/writing/task-2 src/app/progress && git commit -m "feat: add Task 2 8-module hub, multi-lesson lists, and progress dashboard"`

---

### Task 7: 6-Step Mastery Lesson Workspace (`/writing/task-2/[moduleSlug]/[lessonSlug]`) & Final Verification

**Files:**
- Create: `src/components/workspace/{StepStepper,QuestionBreakdown,WritingEditor,AiTutorPanel,ToolkitPanel,LessonWorkspace}.tsx`
- Create: `src/app/writing/task-2/[moduleSlug]/[lessonSlug]/page.tsx`
- Test: `src/components/workspace/__tests__/LessonWorkspace.test.tsx`

**Interfaces:**
- Consumes: `getLessonBySlug`, `countWords`, `useI18n()`, `Tabs`, `Textarea`, `Button`, `Badge`, `Separator`.
- Produces: Responsive 6-step workspace (Mobile segmented tabs `Write | AI Tutor | Toolkit`; Desktop 58/42 split-pane) with `notFound()` guard on invalid slugs.

- [ ] **Step 1: Write failing workspace component test in `src/components/workspace/__tests__/LessonWorkspace.test.tsx`**
  Render `LessonWorkspace` with a sample lesson; assert all 6 step labels render, typing in the editor updates the live word count, and switching between `AI Tutor` and `Toolkit` panels displays scoped content.
- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/components/workspace/__tests__/LessonWorkspace.test.tsx` -> FAIL.
- [ ] **Step 3: Implement `StepStepper`, `QuestionBreakdown`, `WritingEditor`, `AiTutorPanel`, `ToolkitPanel`, `LessonWorkspace`, and `[lessonSlug]/page.tsx`**
- [ ] **Step 4: Run full test suite, typecheck, and production build**
  Run: `npx vitest run && npm exec tsc -- --noEmit && npm run build` -> All PASS.
- [ ] **Step 5: Commit**
  Run: `git add src/components/workspace src/app/writing/task-2 && git commit -m "feat: add 6-step Task 2 lesson workspace and pass full build verification"`

