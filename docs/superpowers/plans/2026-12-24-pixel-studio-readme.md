# Retro Terminal GitHub Profile README Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the self-hosted `mostafa-aborizka` GitHub profile repository (`d:\Backend projects\mostafa-aborizka`) that generates zero-lag retro-terminal SVGs and `README.md` via a zero-dependency Node.js script and a 12-hour GitHub Actions workflow.

**Architecture:** `profile.config.json` holds all static copy, stack pillars, the two flagship systems (`wallet-ledger-api`, `ClinicAppointmentSystem`), and contact links. `scripts/github.mjs` fetches live GitHub contribution calendar data and the base64-encoded GitHub avatar (falling back gracefully offline), `scripts/svg.mjs` renders deterministic XML-escaped SVG assets, `scripts/readme.mjs` renders GitHub-safe `README.md`, and `scripts/generate.mjs` orchestrates the build locally and inside `.github/workflows/update-readme.yml`.

**Tech Stack:** Node.js 24+ (ESM, built-in `fetch`, `node:test`, `node:assert/strict`), zero npm dependencies, GitHub Actions, GitHub GraphQL API.

**Spec:** `docs/superpowers/specs/2026-12-24-pixel-studio-readme-design.md`

## Global Constraints

- Zero third-party npm dependencies; use Node.js 24+ standard modules only.
- All files written as UTF-8 without BOM (preserving emojis like `👨‍💻` and symbols `↗`, `✉`, `▸`, `●`).
- Hero opens with `Hey 👨‍💻 I'm Mostafa Aborizka` and `https://i.pinimg.com/originals/42/b4/22/42b4229a9ec3145edaa895b2415dd720.gif`.
- No link bar under `> ABOUT`; no `TaskManager`, `TravelTracker`, or `Shell-Scripts`; no `0 stars`, `1 PR`, or `0 days current streak`.
- Featured systems strictly limited to `wallet-ledger-api` and `ClinicAppointmentSystem`, each clickable with Source Code and Live Swagger Docs pills.
- `> CONNECT WITH ME` renders clickable retro pill SVGs for LinkedIn (`https://www.linkedin.com/in/mostafa-aborizka/`), GitHub (`https://github.com/mostafa-aborizka`), and Email (`mostafaaborizka1@gmail.com`).

## Review Focus

- Missing `GITHUB_TOKEN`, HTTP 401/500, or network error during GitHub GraphQL/avatar fetch must fall back cleanly to `profile.config.json` fallback data without throwing.
- Special XML characters (`&`, `<`, `>`, `"`, `'`) in config text or SVG labels must be escaped so every generated SVG parses cleanly as valid XML.
- Empty or all-zero contribution calendar weeks from GitHub GraphQL must not produce `NaN`, crash streak math, or render negative/0-day streak callouts.
- Non-image or failed avatar fetch response (e.g. HTTP 404 or `text/html`) must fall back to the built-in stylized pixel avatar silhouette instead of embedding broken base64.
- Repeated runs of `node scripts/generate.mjs` with identical inputs must produce byte-identical SVG and `README.md` outputs so GitHub Actions does not create noisy empty-change commits.

---

### Task 1: Project Scaffold & `profile.config.json`

**Files:**
- Create: `d:\Backend projects\mostafa-aborizka\package.json`
- Create: `d:\Backend projects\mostafa-aborizka\.gitignore`
- Create: `d:\Backend projects\mostafa-aborizka\profile.config.json`

**Interfaces:**
- Produces: `profile.config.json` schema consumed by `scripts/generate.mjs` and `scripts/readme.mjs`:
  - `username: string` (`"mostafa-aborizka"`)
  - `greeting: string` (`"Hey 👨‍💻 I'm Mostafa Aborizka"`)
  - `heroGifUrl: string` (`"https://i.pinimg.com/originals/42/b4/22/42b4229a9ec3145edaa895b2415dd720.gif"`)
  - `about: { name, headline, bio, status, meta }`
  - `pillars: Array<{ tag, title, line1, line2, color }>` (4 items)
  - `projects: Array<{ id, title, subtitle, statusLine, statusColor, highlights: string[3], stack, stackColor, repoUrl, liveDocsUrl, sprite: "vault" | "clinic" }>` (2 items: `wallet`, `clinic`)
  - `connect: Array<{ id: "linkedin" | "github" | "email", label, url, color }>` (3 items)
  - `activityFallback: { totalContributions, bestStreak, shippedLabel, weeks: number[][] }` (26 weeks × 7 days of levels `0..4`)

- [ ] **Step 1: Initialize git repo and create `package.json`, `.gitignore`, and `profile.config.json`**

  In `d:\Backend projects\mostafa-aborizka`, initialize git (`git init -b main`), create `package.json` with `"type": "module"`, `"engines": { "node": ">=20" }`, `"scripts": { "generate": "node scripts/generate.mjs", "test": "node --test tests/*.test.mjs" }`, create `.gitignore` (`node_modules/`, `.env`), and write `profile.config.json` with Mostafa's exact bio, 4 backend pillars, `wallet-ledger-api` and `ClinicAppointmentSystem` data (exact live Swagger URLs from their READMEs), LinkedIn/GitHub/Email connect entries, and 26×7 fallback activity grid.

- [ ] **Step 2: Validate `profile.config.json` structure**

  Run: `node -e "const c = JSON.parse(require('fs').readFileSync('profile.config.json','utf8')); if (c.projects.length !== 2 || c.connect.length !== 3 || c.pillars.length !== 4) process.exit(1); console.log('OK', c.username);"`
  Expected: `OK mostafa-aborizka` with exit code `0`.

- [ ] **Step 3: Commit scaffold**

  ```powershell
  git add package.json .gitignore profile.config.json docs/
  git commit -m "chore: scaffold profile repo and config"
  ```

---

### Task 2: GitHub Activity & Avatar Fetcher (`scripts/github.mjs`)

**Files:**
- Create: `d:\Backend projects\mostafa-aborizka\scripts\github.mjs`
- Test: `d:\Backend projects\mostafa-aborizka\tests\github.test.mjs`

**Interfaces:**
- Consumes: `activityFallback` shape from `profile.config.json`
- Produces:
  - `computeBestStreak(weeks: Array<{ contributionDays: Array<{ contributionCount: number }> }>): number`
  - `normalizeCalendar(weeks: Array<{ contributionDays: Array<{ contributionCount: number }> }>, maxWeeks?: number): number[][]` (returns `maxWeeks` columns of 7 levels in `0..4`)
  - `fetchAvatarDataUri(username: string, fetchFn?: typeof fetch): Promise<string | null>`
  - `fetchGitHubActivity(options: { username: string, token?: string, fallback: object, fetchFn?: typeof fetch }): Promise<{ totalContributions: number, bestStreak: number, shippedLabel: string, weeks: number[][], avatarDataUri: string | null, isLive: boolean }>`

- [ ] **Step 1: Write failing tests in `tests/github.test.mjs`**

  Cover:
  1. `computeBestStreak` finds longest consecutive run of `contributionCount > 0` across week boundaries and returns `0` for empty or all-zero weeks.
  2. `normalizeCalendar` slices to the latest 26 weeks (padding left with zeros if fewer) and maps counts `0`, `1-2`, `3-5`, `6-9`, `10+` to levels `0..4`.
  3. `fetchAvatarDataUri` returns `data:image/png;base64,...` for valid `image/*` responses and returns `null` for non-2xx or non-image (`text/html`) responses.
  4. `fetchGitHubActivity` parses valid GraphQL `contributionCalendar` + avatar into `{ isLive: true, ... }`.
  5. `fetchGitHubActivity` falls back cleanly to `fallback` with `isLive: false` when `token` is missing, when GraphQL returns HTTP 401/500, or when `fetchFn` rejects.

- [ ] **Step 2: Run tests to verify they fail**

  Run: `node --test tests/github.test.mjs`
  Expected: FAIL (`Cannot find module '../scripts/github.mjs'`).

- [ ] **Step 3: Implement `scripts/github.mjs`**

  Implement `computeBestStreak`, `normalizeCalendar`, `fetchAvatarDataUri`, and `fetchGitHubActivity` using standard `fetch` with `AbortSignal.timeout(10000)`. Ensure `fetchGitHubActivity` never throws on network/auth errors and preserves `fallback.shippedLabel`.

- [ ] **Step 4: Run tests to verify they pass**

  Run: `node --test tests/github.test.mjs`
  Expected: All 5 tests PASS.

- [ ] **Step 5: Commit**

  ```powershell
  git add scripts/github.mjs tests/github.test.mjs
  git commit -m "feat: add GitHub activity and avatar fetcher with fallback"
  ```

---

### Task 3: Deterministic Retro-Terminal SVG Generators (`scripts/svg.mjs`)

**Files:**
- Create: `d:\Backend projects\mostafa-aborizka\scripts\svg.mjs`
- Test: `d:\Backend projects\mostafa-aborizka\tests\svg.test.mjs`

**Interfaces:**
- Consumes: `about`, `pillars`, `projects`, `connect` from `profile.config.json` and activity object from `scripts/github.mjs`
- Produces:
  - `escapeXml(value: string): string`
  - `renderAboutCard(about: object, avatarDataUri: string | null): string`
  - `renderStackCard(pillars: Array<object>): string`
  - `renderProjectCard(project: object): string`
  - `renderActivityCard(activity: object): string`
  - `renderSectionHeading(title: string): string`
  - `renderPillButton(options: { label: string, color: string, borderColor?: string, width?: number }): string`

- [ ] **Step 1: Write failing tests in `tests/svg.test.mjs`**

  Cover:
  1. `escapeXml` escapes `&`, `<`, `>`, `"`, `'`.
  2. `renderAboutCard` renders `> ABOUT`, escapes `&` in headline (`PostgreSQL &amp; Redis`), embeds `<image href="data:image/png;base64,...">` when `avatarDataUri` is provided, and renders the pixel silhouette fallback when `avatarDataUri` is `null`.
  3. `renderStackCard` renders all 4 pillars (`01 // RUNTIME` through `04 // OPS &amp; QA`).
  4. `renderProjectCard` renders both `"vault"` (`wallet-ledger-api`) and `"clinic"` (`ClinicAppointmentSystem`) pixel sprites, `LIVE API` pill, 3 highlights, and stack line.
  5. `renderActivityCard` renders 26×7 heatmap `<rect>` cells, `CONTRIBUTIONS (1Y)`, `BEST STREAK` (showing `1+` days or hiding/showing `—` instead of `0 days` if `bestStreak === 0`), and `SHIPPED` (`2 Live`), and never contains `CURRENT STREAK` or `0 days`.
  6. `renderSectionHeading` and `renderPillButton` render valid `<svg ...>...</svg>` with escaped labels and deterministic output across repeated calls.

- [ ] **Step 2: Run tests to verify they fail**

  Run: `node --test tests/svg.test.mjs`
  Expected: FAIL (`Cannot find module '../scripts/svg.mjs'`).

- [ ] **Step 3: Implement `scripts/svg.mjs`**

  Match the approved `pixel-studio-preview.html` dark retro palette (`#11161f` cards, `#242d3b` borders, `#3fb950` terminal green, `#58a6ff` accent blue, `#d2a8ff` purple, `#ffa657` amber) with crisp pixel sprites for `vault` and `clinic`, clean avatar `<clipPath>` framing when `avatarDataUri` is present, and deterministic formatting (no timestamps inside SVGs so unchanged data produces byte-identical SVGs).

- [ ] **Step 4: Run tests to verify they pass**

  Run: `node --test tests/svg.test.mjs`
  Expected: All 6 tests PASS.

- [ ] **Step 5: Commit**

  ```powershell
  git add scripts/svg.mjs tests/svg.test.mjs
  git commit -m "feat: add retro-terminal SVG card and pill generators"
  ```

---

### Task 4: README Renderer, Generator CLI & GitHub Actions Workflow

**Files:**
- Create: `d:\Backend projects\mostafa-aborizka\scripts\readme.mjs`
- Create: `d:\Backend projects\mostafa-aborizka\scripts\generate.mjs`
- Create: `d:\Backend projects\mostafa-aborizka\.github\workflows\update-readme.yml`
- Test: `d:\Backend projects\mostafa-aborizka\tests\readme.test.mjs`
- Test: `d:\Backend projects\mostafa-aborizka\tests\generate.test.mjs`

**Interfaces:**
- Consumes: `profile.config.json`, `scripts/github.mjs`, `scripts/svg.mjs`
- Produces:
  - `renderReadme(config: object): string` in `scripts/readme.mjs`
  - `generateAll(options?: { rootDir?: string, token?: string, fetchFn?: typeof fetch }): Promise<{ writtenFiles: string[], isLive: boolean }>` in `scripts/generate.mjs`
  - Generated `README.md` and `assets/*.svg` (`about.svg`, `stack.svg`, `heading-projects.svg`, `project-wallet.svg`, `project-clinic.svg`, `btn-repo.svg`, `btn-swagger.svg`, `activity.svg`, `heading-connect.svg`, `btn-linkedin.svg`, `btn-github.svg`, `btn-email.svg`)

- [ ] **Step 1: Write failing tests in `tests/readme.test.mjs` and `tests/generate.test.mjs`**

  Cover:
  1. `renderReadme` outputs `Hey 👨‍💻 I'm Mostafa Aborizka`, the exact hero GIF URL, `assets/about.svg` with NO link strip underneath it, `assets/stack.svg`, 2-column project table for `wallet-ledger-api` and `ClinicAppointmentSystem` with clickable card + `btn-repo.svg` + `btn-swagger.svg` links, `assets/activity.svg`, and `heading-connect.svg` + clickable `btn-linkedin.svg`, `btn-github.svg`, `btn-email.svg` (`mailto:mostafaaborizka1@gmail.com`).
  2. `renderReadme` does NOT reference `TaskManager`, `<style`, or `<script`.
  3. `generateAll` writes all 12 SVGs and `README.md` into a temp directory and produces byte-identical files when run twice with identical inputs.

- [ ] **Step 2: Run tests to verify they fail**

  Run: `node --test tests/readme.test.mjs tests/generate.test.mjs`
  Expected: FAIL (`Cannot find module`).

- [ ] **Step 3: Implement `scripts/readme.mjs`, `scripts/generate.mjs`, and `.github/workflows/update-readme.yml`**

  - `scripts/readme.mjs`: Pure Markdown/HTML template using GitHub-safe centered `<div align="center">` and a 2-column borderless `<table>` for the two flagship cards.
  - `scripts/generate.mjs`: Exports `generateAll` and executes it when run directly as CLI (`import.meta.url`), writing all files UTF-8 without BOM.
  - `.github/workflows/update-readme.yml`: `schedule: [{ cron: '0 */12 * * *' }]` + `workflow_dispatch`, `permissions: { contents: write }`, Node 24, runs `npm test` and `npm run generate` with `GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}`, commits & pushes only if `git status --porcelain assets README.md` is non-empty.

- [ ] **Step 4: Run full test suite and generate real assets**

  Run: `npm test` then `npm run generate`
  Expected: All tests PASS; all 12 SVGs in `assets/` and `README.md` generated cleanly. Verify deterministic re-run produces zero `git diff`.

- [ ] **Step 5: Commit generated assets, workflow, and scripts**

  ```powershell
  git add scripts/ tests/ .github/ assets/ README.md
  git commit -m "feat: add README generator, SVGs, and GitHub Actions auto-sync"
  ```
