# AGENTS.md — Pomodoro Focus & Break Desktop Application

## Project Overview
Desktop Pomodoro application for tracking Focus and Break sessions with customizable durations, SQLite persistence, OS native push notifications, and GitHub-style Activity Heatmap & Contribution Timeline.

## Tech Stack
- **Frontend**: React 19, React Router v7, TypeScript, Vite, Tailwind CSS v4
- **Icons**: `lucide-react` (**never use emojis** in desktop app UI)
- **Desktop Runtime**: Tauri v2 (`src-tauri/`)
- **Tauri Plugins**:
  - `@tauri-apps/plugin-sql` (`features = ["sqlite"]`) — local SQLite (`sqlite:pomodoro.db`)
  - `@tauri-apps/plugin-notification` — Windows & macOS native push notifications

## Software Architecture (Layered Architecture)
Keep code strictly separated by technical layer under `src/`:
- `src/pages/` — Route-level screens (`TimerPage`, `ActivityPage`)
- `src/template/` — Shared application layouts (`AppLayout`)
- `src/components/` — Reusable UI components
- `src/hooks/` — State management & business logic (`usePomodoroTimer`, `useTimerSettings`, `useActivityData`, `useTheme`)
- `src/sqlite/` — Data Access Layer (`db.ts`, `settingsRepository.ts`, `sessionRepository.ts`) with `localStorage` fallback when running outside Tauri
- `src/helper/` — Pure utility functions (`timeHelper.ts`, `heatmapHelper.ts`, `notificationHelper.ts`)

## Domain & UI Rules
- **Default Timer**: Focus `25` minutes, Break `10` minutes on first launch; custom values persist in SQLite (`timer_settings`).
- **Round Counting Rule**: Only a Focus session that runs to completion counts as `1` round in `pomodoro_sessions`. Pressing **Reset** or stopping early must **not** record a round.
- **Timezone**: Always compute heatmap `date_key` (`YYYY-MM-DD`) in the user's **local timezone**, never UTC.
- **Timer Accuracy**: Use target timestamp delta (`Date.now()`) rather than naive interval decrement to prevent background drift.
- **Themes & Fonts**: Support both **Dark** and **Light** themes via `[data-theme]` CSS variables. Use `Plus Jakarta Sans` + `IBM Plex Sans Thai` for UI text and `JetBrains Mono` (`font-variant-numeric: tabular-nums`) for timer digits and stats.

## AI-DLC Documentation Workflow (`.aidlc/`)
Before implementing new features, maintain date-stamped artifacts under `.aidlc/` in order:
1. `.aidlc/intent/intent-DD-MM-YYYY.md` — Intent (`Problem`, `Proposed outcome`, `Affected users and systems`, `Constraints`, `Open questions` with answer author & date)
2. `.aidlc/prototype/` — Static HTML/CSS UI prototype for layout, style, and font approval
3. `.aidlc/spec/spec-DD-MM-YYYY.md` — Complete Requirement and Design Specification
4. `.aidlc/plan/plan-DD-MM-YYYY.md` — Implementation Plan (`Files that change`, `Order of work`, `Risks`, `Proof`)
5. **Plan Review Gate**: Always present the written plan for user review and explicit approval **before** starting build / code implementation.
6. **Implementation & Unit Testing**: After implementing any feature or change, always write unit tests using **Vitest**. Unit tests must follow the exact same engineering practices and conventions as production code (`typescript-best-practices`, ESLint rules, no `as` casts, etc.).
7. **Verify (Post-Implementation)**: Before completing any task, verify the implementation by:
   - Running `bun run lint` to confirm code convention and Layered Architecture compliance.
   - Reviewing `the diff` against workspace skills: `/unslop`, `/no-comments`, and `typescript-best-practices`.
   - Running all Vitest unit tests (`bun run test` / `npx vitest run`) and ensuring every test case passes.

## Build & Verification Commands
```bash
npm run dev                                        # Web preview (localStorage fallback)
bun run lint                                       # ESLint code convention & architecture check
bun run test                                       # Run all Vitest unit tests
npm run build                                      # TypeScript check + Vite production build
npm run tauri dev                                  # Launch Tauri Desktop App
cargo check --manifest-path src-tauri/Cargo.toml   # Verify Rust backend & Tauri plugins

# Desktop Production Builds (run natively on target OS)
npm run tauri build -- --bundles msi,nsis                # Windows (.msi / .exe NSIS installer)
npm run tauri build -- --target aarch64-apple-darwin     # macOS Apple Silicon (.app / .dmg)
npm run tauri build -- --target x86_64-apple-darwin      # macOS Intel (.app / .dmg)
npm run tauri build -- --target universal-apple-darwin   # macOS Universal (.app / .dmg)
```
