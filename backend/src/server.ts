/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: HTTP server entrypoint with environment loading and graceful shutdown handling.
 */

import path from 'node:path';
import dotenv from 'dotenv';
import { createApp } from './app.js';

dotenv.config();

const port = Number(process.env.PORT ?? 4000);
const databasePath = path.resolve(process.env.DATABASE_PATH ?? './data/retro_polaroid.db');
const uploadDir = path.resolve(process.env.UPLOAD_DIR ?? './uploads');
const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
const staticDir = process.env.STATIC_DIR ? path.resolve(process.env.STATIC_DIR) : undefined;

const { app, db } = createApp({
  databasePath,
  uploadDir,
  corsOrigin,
  staticDir,
});

const server = app.listen(port, () => {
  console.info(`Retro Polaroid backend listening on port ${port}`);
});

function shutdown(signal: string): void {
  console.info(`Received ${signal}; shutting down gracefully...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
