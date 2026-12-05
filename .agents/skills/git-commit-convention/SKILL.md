---
name: git-commit-convention
description: >-
  Enforces the project's Git commit convention: small, ordered commits using
  `<type>: <short description>` followed by a technical description body.
  Activate whenever staging, committing, or pushing changes in this repository.
---

# Git Commit Convention

Follow these rules whenever creating Git commits in this repository:

## 1. Small, Ordered Commits
- Break changes into **small, focused, logically ordered commits** (e.g., scaffolding/config → data & helper layers → hooks → UI components & pages → docs/tooling).
- Avoid bundling unrelated changes into a single monolithic commit.

## 2. Commit Message Format
Every commit message must include both a subject line and a descriptive body:

```text
<type>: <short description>

<technical description or further explanation>
```

### Allowed `<type>` Values
- `feat` — New feature or user-facing capability
- `fix` — Bug fix
- `docs` — Documentation only (`.aidlc/`, `AGENTS.md`, `README.md`, etc.)
- `chore` — Build tooling, scaffolding, dependencies, ESLint/config updates
- `refactor` — Code restructuring without changing behavior
- `style` — Formatting or CSS/visual polish without logic changes
- `test` — Adding or updating tests

### Example
```bash
git commit \
  -m "feat: add SQLite data layer and helper utilities" \
  -m "Add SQLite connection/migration and repositories for timer settings (default 25m/10m) and session history, plus time formatting, 52-week heatmap generation, and OS push notification helpers."
```
