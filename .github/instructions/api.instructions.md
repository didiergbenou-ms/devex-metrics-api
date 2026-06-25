---
applyTo: 'src/routes/**/*.ts'
---

# API route conventions

- Validate the request body with a Zod schema from `src/schemas/` using
  `safeParse`. On failure, return HTTP 400 with
  `{ error: 'ValidationError', details: <flattened zod error> }`.
- Routes orchestrate only: parse/validate, call the pure domain layer, shape
  the response. No business logic in route handlers.
- Always set an explicit status code and `return` after sending a response.
- Do not access `req.body` fields before validation succeeds.
- Keep responses JSON; do not leak internal error messages or stack traces to
  clients.
