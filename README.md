# Retro Polaroid — 90s Darkroom Studio

A classic, sleek darkroom-inspired retro 90s camera and photo-framing web app. Capture live photos via webcam or upload existing images, apply authentic 90s film filters, Polaroid/35mm/disposable frames, orange LED date stamps, and handwritten captions, and arrange developed prints on a dark studio tabletop gallery.

## Tech Stack
- **Frontend:** React, Vite, TypeScript, Tailwind CSS, HTML5 Canvas
- **Backend:** Node.js, Express, TypeScript, SQLite (`better-sqlite3`)
- **Infrastructure:** Docker, Docker Compose, GitHub Actions, Railway-ready

## Getting Started

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Start the containerized development environment:
   ```bash
   docker compose up -d --build
   ```
3. Open the app at `http://localhost:5173` (Backend API at `http://localhost:4000`).
