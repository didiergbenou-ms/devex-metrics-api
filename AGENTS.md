# AGENTS.md

Open, cross-tool agent guidance for this repository. Compatible with coding
agents that read the `AGENTS.md` standard (GitHub Copilot, and others). It
mirrors the project conventions in `.github/copilot-instructions.md`.

## Setup

```bash
npm ci
```

## Build, lint, and test

Run all of these before opening a pull request — they are the same gates CI
enforces:

```bash
npm run lint          # ESLint (type-checked)
npm run format:check  # Prettier
npm run build         # tsc
npm test              # Vitest unit + integration tests
```

## Project map

- `src/domain/` — pure DORA calculations (no I/O). Unit-tested.
- `src/schemas/` — Zod validation schemas for all external input.
- `src/routes/` — Express route handlers (validate → call domain → respond).
- `src/app.ts` — Express app factory (`createApp`).
- `src/server.ts` — process entry point.

## Conventions

- TypeScript ESM with `NodeNext`: local imports use the `.js` extension.
- Validate input at the boundary; keep the domain layer pure.
- Add tests for every behavior change. Tests are deterministic (fixed
  timestamps, no randomness).
- Do not add runtime dependencies without flagging it in the PR.

## Definition of done

A change is complete when lint, format, build, and tests all pass locally, the
PR description explains the change, and any new behavior is covered by tests.
