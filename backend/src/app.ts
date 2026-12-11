/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Express application factory wiring middleware, static uploads, and API routes.
 */

import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import { createPhotoDatabase, type PhotoDatabase } from './db/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createPhotosRouter } from './routes/photos.js';

export interface AppConfig {
  databasePath: string;
  uploadDir: string;
  corsOrigin: string;
  staticDir?: string;
}

export interface AppInstance {
  app: Express;
  db: PhotoDatabase;
}

/**
 * Creates a configured Express application and opens its backing SQLite database.
 */
export function createApp(config: AppConfig): AppInstance {
  fs.mkdirSync(config.uploadDir, { recursive: true });
  const db = createPhotoDatabase(config.databasePath);

  const app = express();

  app.use(
    cors({
      origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map((o) => o.trim()),
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.use(
    '/uploads',
    express.static(config.uploadDir, {
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    }),
  );

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'retro-polaroid-backend' });
  });

  app.use('/api/photos', createPhotosRouter(db, config.uploadDir));

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found.' });
  });

  if (config.staticDir && fs.existsSync(config.staticDir)) {
    const resolvedStaticDir = path.resolve(config.staticDir);
    app.use(express.static(resolvedStaticDir));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/uploads')) {
        next();
        return;
      }
      res.sendFile(path.join(resolvedStaticDir, 'index.html'));
    });
  }

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found.' });
  });

  app.use(errorHandler);

  return { app, db };
}
