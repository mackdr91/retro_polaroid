---
name: railway-deploy
description: >-
  Use this skill to validate build artifacts, check environment variables,
  and safely trigger or troubleshoot deployments on Railway.
---

# Railway Deployment Runbook

## 1. Pre-flight Checklist
- Ensure all CI tests pass locally.
- Verify required production environment variables in Railway project settings.
- Ensure Dockerfile / production entrypoint builds cleanly.

## 2. Deploy
- Trigger deployment via Railway CLI or push to `main` branch.
- Inspect deployment status: `railway status` / `railway logs`.

## 3. Post-Deployment Verification
- Perform a health check query on the live Railway URL (`/api/health`).
