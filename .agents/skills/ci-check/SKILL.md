---
name: ci-check
description: >-
  Use this skill to run local test suites, linters, type checkers, and secret key scans
  to ensure code will pass GitHub Actions checks and contain no exposed credentials before pushing.
---

# Local CI Check Runbook

Run these checks in order:
1. **File Headers:** Verify every modified/new code file contains the author header:
   `Author: Domonick Mack`
2. **Secrets Scan:** Scan codebase and staged diffs for exposed secrets, API keys, private tokens, or tracked `.env` files (e.g. check for patterns like `AIza`, `sk-`, `ghp_`, `BEGIN PRIVATE KEY`, or run secret scanners).
3. **Linting & Formatting:** Run the project linter / formatter in `frontend` and `backend` (`npm run lint`).
4. **Type Checking:** Run type checker (`npx tsc --noEmit`).
5. **Unit Tests:** Execute the test runner inside the test container or workspace:
   `docker compose exec backend npm test` / `docker compose exec frontend npm test`
