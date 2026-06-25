# DevEx Metrics API

A small, production-style TypeScript API that computes the four **DORA metrics**
— deployment frequency, lead time for changes, change failure rate, and mean
time to restore — from a list of deployment events.

The app is deliberately simple. The point of this repository is the **way it is
built**: it is a reference example of **AI-native DevOps**, where clean,
testable code is wrapped in an agent-ready GitHub workflow with automation,
security scanning, and governance baked in.

> Built as an interview demo for the **AI Powered Developer Productivity
> Architect** role — it doubles as a talking-point map for how to help teams
> adopt agentic development safely.

---

## Why this repo is the demo

The code computes developer-productivity metrics; the repository itself
demonstrates the practices that improve them. Each piece below maps to a
responsibility of the role.

| Capability                     | Where to find it                                                                 | Role talking point                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Custom agent context**       | [`.github/copilot-instructions.md`](.github/copilot-instructions.md)             | Highest-ROI step in agent adoption: encode conventions once, every agent inherits them.              |
| **Path-specific instructions** | [`.github/instructions/`](.github/instructions/)                                 | Different rules for tests vs. routes via `applyTo` globs.                                            |
| **Cross-tool agent guidance**  | [`AGENTS.md`](AGENTS.md)                                                         | Open standard so Copilot, Claude, Codex and others share one playbook (interoperability / Agent HQ). |
| **Agent-ready issues**         | [`.github/ISSUE_TEMPLATE/agent_task.yml`](.github/ISSUE_TEMPLATE/agent_task.yml) | Well-scoped issues are what make "assign to coding agent" reliable.                                  |
| **CI quality gates**           | [`.github/workflows/ci.yml`](.github/workflows/ci.yml)                           | Lint, format, build, test on every PR — the bar agent PRs must clear.                                |
| **SAST**                       | [`.github/workflows/codeql.yml`](.github/workflows/codeql.yml)                   | CodeQL `security-and-quality` on push, PR, and weekly.                                               |
| **Dependency hygiene**         | [`.github/dependabot.yml`](.github/dependabot.yml)                               | Automated updates for npm + Actions.                                                                 |
| **Human-in-the-loop**          | [`.github/CODEOWNERS`](.github/CODEOWNERS)                                       | A human approves every change, including agent PRs.                                                  |
| **Least-privilege CI**         | workflow `permissions:` blocks                                                   | `contents: read` by default; elevate only where needed.                                              |
| **Input validation**           | [`src/schemas/`](src/schemas/)                                                   | Zod at the boundary; the domain layer stays pure and safe.                                           |

---

## The DORA loop, in this repo's terms

```
Issue (agent-ready template)
   │  assign to a coding agent
   ▼
Agent implements in an isolated env  →  opens a Pull Request
   │
   ▼
CI gates: lint · format · build · tests · CodeQL · dependency review
   │
   ▼
CODEOWNERS review (human-in-the-loop)  →  merge to protected main
```

Agents propose; humans dispose. Speed comes from automation, safety comes from
making the existing guardrails mandatory for agents too.

---

## Getting started

Requires Node.js >= 20.

```bash
npm ci          # install
npm test        # run unit + integration tests
npm run dev     # start the API on http://localhost:3000 (watch mode)
```

Quality gates (the same ones CI runs):

```bash
npm run lint
npm run format:check
npm run build
npm test
```

---

## Using the API

### Health check

```bash
curl http://localhost:3000/health
# { "status": "ok" }
```

### Compute DORA metrics

`POST /api/metrics/dora` with a period and a list of deployments. A ready-made
payload lives in [`examples/sample-request.json`](examples/sample-request.json).

```bash
curl -X POST http://localhost:3000/api/metrics/dora \
  -H 'Content-Type: application/json' \
  -d @examples/sample-request.json
```

Example response:

```json
{
  "deploymentFrequencyPerDay": 0.36,
  "leadTimeHours": 2.17,
  "changeFailureRatePct": 20,
  "meanTimeToRestoreHours": 0.75,
  "performanceLevel": "Low",
  "sampleSize": 5
}
```

> Note how a single failure in five deployments (20% change failure rate) pulls
> the overall level down to `Low`: the score is gated by the weakest metric — a
> useful talking point about why all four DORA metrics matter together.

### Request shape

```ts
{
  periodDays: number; // > 0
  deployments: Array<{
    id: string;
    firstCommitAt: string; // ISO-8601
    deployedAt: string; // ISO-8601, >= firstCommitAt
    success: boolean;
    restoredAt?: string; // ISO-8601, required-ish for failures
  }>; // at least one
}
```

Invalid input returns `400` with a structured `ValidationError`.

---

## Project structure

```
src/
  domain/      Pure DORA calculations (no I/O) + unit tests
  schemas/     Zod validation schemas (boundary)
  routes/      Express handlers (validate -> domain -> respond)
  app.ts       Express app factory (createApp)
  server.ts    Process entry point
.github/
  copilot-instructions.md   Repo-wide AI agent context
  instructions/             Path-specific instructions (applyTo)
  workflows/                CI + CodeQL
  ISSUE_TEMPLATE/           Bug / feature / agent-ready task
  dependabot.yml, CODEOWNERS, pull_request_template.md
AGENTS.md                   Cross-tool agent guidance
```

---

## Suggested live-demo script

1. Open [`.github/copilot-instructions.md`](.github/copilot-instructions.md) and
   [`AGENTS.md`](AGENTS.md) — explain how context shapes agent output and enables
   multi-agent interoperability.
2. Open an issue from the **Agent-ready task** template; show how scope +
   acceptance criteria make delegation to a coding agent reliable.
3. Open a PR and watch **CI + CodeQL** run as required checks; point out
   `CODEOWNERS` enforcing human review.
4. Tie it back to **DORA**: this exact workflow is what moves a team toward
   Elite performance — and the app measures it.

## License

[MIT](LICENSE)
