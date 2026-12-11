---
name: pr-review-prep
description: >-
  Use this skill to perform post-implementation refactoring checks, verify file headers,
  audit for exposed secrets or credentials, and prepare clean commits and pull requests.
---

# Pull Request & Commit Prep Runbook

1. **Refactor Review:** Review modified files for cleanliness and performance without changing behavior.
2. **Header Audit:** Ensure all new code files have the standard author header:
   ```
   Author: Domonick Mack
   Date: <date>
   Description: <brief description>
   ```
3. **Secrets Audit:** Inspect `git diff --staged` and untracked files to guarantee no API keys, private tokens, credentials, or `.env` files are accidentally staged or committed.
4. **Git Status:** Check `git status` and `git diff` for untracked files or leftover debug logs.
5. **Commit:** Write a clear conventional commit message.
