---
applyTo: '**/*.test.ts'
---

# Test authoring conventions

- Use Vitest (`describe` / `it` / `expect`) with explicit imports from
  `vitest`. Do not rely on globals.
- For HTTP tests, use Supertest against an app built with `createApp()` so no
  network port is bound.
- Name tests by observable behavior, not implementation
  (e.g. "rejects an empty deployments array").
- Cover the happy path, validation failures, and at least one edge case
  (empty input, boundary values) per unit of behavior.
- Keep tests deterministic: use fixed ISO-8601 timestamps, never `Date.now()`
  or randomness.
- Prefer small factory helpers (e.g. `makeDeployment`) over large inline
  fixtures.
