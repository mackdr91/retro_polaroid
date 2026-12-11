---
name: db-migrate
description: >-
  Use this skill whenever generating, running, testing, or rolling back database
  migrations and schema updates.
---

# Database Migration Runbook

1. **Generate Migration:** Create or update the SQLite schema/migration script in `backend/src/db/`.
2. **Review Diff:** Inspect the generated SQL / migration script to ensure no unintended drops.
3. **Execute:** Run the migration inside the active backend container (`docker compose exec backend npm run migrate`).
4. **Verify Rollback:** Test the down/rollback step or backup restoration before finalizing.
