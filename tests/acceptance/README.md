# Acceptance specs

Each file is one buildout milestone. Each `test.todo` is an acceptance criterion written before the code exists. To implement a criterion, replace `test.todo(...)` with a real test that passes. `npm run progress` counts implemented versus todo for each milestone.

Rules:
- Do not delete a criterion to get green. Change one only through a PR that explains why, linked to `BUILDOUT.md`.
- Tests use `node:test` with no network. Use fixtures and injectable DNS and HTTP fakes.
