# Copilot Instructions — DevEx Metrics API

These instructions apply to GitHub Copilot Chat, the Copilot coding agent, and
Copilot CLI for this repository. They encode the conventions every human and
every AI agent contribution must follow.

## Project overview

A small TypeScript HTTP API that computes the four DORA metrics (deployment
frequency, lead time for changes, change failure rate, mean time to restore)
from a list of deployment events. It exists as a reference example of
**AI-native DevOps**: clean, testable code wrapped in an agent-ready GitHub
workflow.

## Stack

- Runtime: Node.js >= 20, TypeScript 5 (ESM, `NodeNext` module resolution).
- Web framework: Express 4.
- Validation: Zod (all external input validated at the boundary).
- Tests: Vitest + Supertest.
- Tooling: ESLint (type-checked) + Prettier.

## Architecture & conventions

- Keep the domain layer (`src/domain/`) pure: no I/O, no Express, no globals.
  Business logic must be unit-testable in isolation.
- Validate all external input with Zod in `src/schemas/` and call `safeParse`
  in routes. Never trust request bodies in the domain layer.
- Local ESM imports must include the `.js` extension (e.g. `./dora.js`), even
  from `.ts` files. This is required by `NodeNext` resolution.
- Prefer pure functions and `readonly` types. Avoid mutation where practical.
- Use explicit return types on exported functions.
- Use `eqeqeq` (`===`); the linter enforces it.

## Required checks before completing any task

Run and ensure all pass:

```bash
npm run lint
npm run format:check
npm run build
npm test
```

Add or update tests for any behavior change. Aim to keep the domain layer fully
covered.

## Security

- Never log secrets, tokens, or PII.
- Keep the JSON body-size limit in `src/app.ts`; do not remove input caps.
- Validate and sanitize all input at the API boundary.
- Be mindful of the OWASP Top 10 for any new endpoint.

## Do not

- Do not add new runtime dependencies without calling it out in the PR
  description and updating `package.json` intentionally.
- Do not edit generated output in `dist/` or `coverage/` by hand.
- Do not weaken CI checks or branch protection to make a change pass.
