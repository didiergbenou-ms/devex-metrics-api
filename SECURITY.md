# Security Policy

## Reporting a vulnerability

This is a demonstration repository. If you spot a security issue, please open a
[private security advisory](https://github.com/didiergbenou-ms/devex-metrics-api/security/advisories/new)
rather than a public issue.

## Security practices in this repo

- **Input validation** at the API boundary with Zod; the pure domain layer
  never trusts raw input.
- **Request size limits** on the JSON body parser to limit abuse.
- **Static analysis** via CodeQL (`security-and-quality` queries) on every push
  and PR, plus a weekly scheduled scan.
- **Dependency hygiene** via Dependabot for npm and GitHub Actions.
- **Least-privilege CI**: workflows default to `contents: read`; elevated scopes
  are granted only where required (e.g. `security-events: write` for CodeQL).
- **Human review required**: `CODEOWNERS` ensures a human approves every change,
  including pull requests opened by AI coding agents.
