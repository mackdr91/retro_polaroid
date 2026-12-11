---
name: dev-environment
description: >-
  Use this skill to start, restart, verify, or troubleshoot the local Docker Compose
  development environment, services, and container logs.
---

# Local Development Environment Runbook

## 1. Environment Verification
- Ensure `.env` exists; if not, copy `.env.example` to `.env`.

## 2. Start Services
- Build and spin up: `docker compose up -d --build`
- Verify running containers: `docker compose ps`

## 3. Logs and Health Check
- Inspect logs: `docker compose logs -f <service_name>`
- Verify API/app responsiveness at the designated localhost port:
  - Backend health: `curl http://localhost:4000/api/health`
  - Frontend app: `http://localhost:5173`
