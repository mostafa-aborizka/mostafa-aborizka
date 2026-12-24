# Design Doc: Retro Terminal GitHub Profile README (`mostafa-aborizka`)

## Intent & Why
Build a self-hosted, zero-lag GitHub profile README with a dark retro-terminal card aesthetic, customized to showcase Mostafa Aborizka's strongest backend engineering work rather than generic GitHub vanity metrics or incomplete repos—while respecting original artwork by using his chosen free pixel GIF banner.

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Open with `Hey 👨‍💻 I'm Mostafa Aborizka` and the animated pixel desk GIF (`https://i.pinimg.com/originals/42/b4/22/42b4229a9ec3145edaa895b2415dd720.gif`).
  - Keep a clean `> ABOUT` card (with live-embedded GitHub avatar, no redundant link row underneath).
  - Highlight core backend strengths: NestJS, TypeScript, Node.js, Express 5, PostgreSQL/Prisma, Redis/Lua, BullMQ, Docker, testing/CI.
  - Keep project focus laser-sharp on the two live-deployed flagship systems: **`wallet-ledger-api`** and **`ClinicAppointmentSystem`** (with clickable repo & Live Swagger UI links underneath each card).
  - Auto-update GitHub avatar and 26-week contribution heatmap + stats via GitHub Actions with zero runtime lag (pre-rendered static SVGs served from GitHub's CDN).
  - End with a clean `> CONNECT WITH ME` section using retro dark-terminal clickable pill buttons for **LinkedIn**, **GitHub**, and **Email (`mostafaaborizka1@gmail.com`)**.
- **Non-Goals:**
  - Not copying GitSkins' custom room artwork or using a paid/third-party proxy server.
  - Excluding `TaskManager`, `TravelTracker`, and `Shell-Scripts`.
- **Anti-Goals:**
  - Never display unflattering zero-metrics (`0 stars`, `0 days current streak`, `1 PR`).
  - No external Vercel/third-party SVG servers that cold-start, lag, or break.

## Constraints
- GitHub Markdown strips `<style>`, `<script>`, and interactive links inside `<img>`-embedded SVGs.
- Zero external npm dependencies (Node.js 24+ built-ins only).
- Solution: split the profile into modular SVG cards (`assets/*.svg`) wrapped in clickable HTML `<a>` tags, plus individual clickable retro-terminal pill SVGs for `> CONNECT WITH ME` (`btn-linkedin.svg`, `btn-github.svg`, `btn-email.svg`) and project links (`btn-repo.svg`, `btn-swagger.svg`).

## Approaches Considered
1. **Option 1 — Modular Self-Hosted SVGs + GitHub Actions *(Selected)***: Zero-dependency Node.js script generates committed SVGs on a 12-hour schedule + manual trigger. Instant CDN load, cohesive dark aesthetic, all links clickable.
2. **Option 2 — Activity SVG + Native Markdown Middle**: Easier plain-text editing, but loses the dark retro-terminal card framing in the middle sections.
3. **All-in-One SVG Poster *(Dropped)***: Breaks clickable repo, Swagger, LinkedIn, and email links in GitHub READMEs.
