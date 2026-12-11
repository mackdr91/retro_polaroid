/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: REST API router for listing, creating, updating, and deleting retro photos.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import type { PhotoDatabase } from '../db/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { detectImageExtension, uploadImageMiddleware } from '../middleware/upload.js';
import {
  FILTER_TYPES,
  FRAME_TYPES,
  MAX_CAPTION_LENGTH,
  MAX_DATE_STAMP_LENGTH,
  isValidFilterType,
  isValidFrameType,
} from '../types/photo.js';

function normalizeOptionalText(value: unknown, maxLength: number, fieldName: string): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    throw new AppError(400, `${fieldName} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed.length > maxLength) {
    throw new AppError(400, `${fieldName} must be at most ${maxLength} characters.`);
  }
  return trimmed;
}

/**
 * Builds the /api/photos router bound to the provided PhotoDatabase and upload directory.
 */
export function createPhotosRouter(db: PhotoDatabase, uploadDir: string): Router {
  const router = Router();

  router.get('/', (_req: Request, res: Response) => {
    const photos = db.listPhotos();
    res.json({ photos });
  });

  router.post(
    '/',
    uploadImageMiddleware.single('image'),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        if (!req.file) {
          throw new AppError(400, 'An image file is required under the "image" field.');
        }

        const extension = detectImageExtension(req.file.buffer);
        if (!extension) {
          throw new AppError(400, 'Uploaded file is not a valid PNG, JPEG, or WebP image.');
        }

        const { frame_type: frameType, filter_type: filterType } = req.body as Record<
          string,
          unknown
        >;

        if (!isValidFrameType(frameType)) {
          throw new AppError(
            400,
            `Invalid frame_type. Expected one of: ${FRAME_TYPES.join(', ')}.`,
          );
        }

        if (!isValidFilterType(filterType)) {
          throw new AppError(
            400,
            `Invalid filter_type. Expected one of: ${FILTER_TYPES.join(', ')}.`,
          );
        }

        const caption = normalizeOptionalText(
          (req.body as Record<string, unknown>).caption,
          MAX_CAPTION_LENGTH,
          'caption',
        );
        const dateStamp = normalizeOptionalText(
          (req.body as Record<string, unknown>).date_stamp,
          MAX_DATE_STAMP_LENGTH,
          'date_stamp',
        );

        const id = uuidv4();
        const filename = `${id}${extension}`;
        const filePath = path.join(uploadDir, filename);

        await fs.mkdir(uploadDir, { recursive: true });
        await fs.writeFile(filePath, req.file.buffer);

        try {
          const photo = db.insertPhoto({
            id,
            filename,
            frame_type: frameType,
            filter_type: filterType,
            caption,
            date_stamp: dateStamp,
            created_at: new Date().toISOString(),
          });
          res.status(201).json({ photo });
        } catch (dbErr) {
          await fs.unlink(filePath).catch(() => undefined);
          throw dbErr;
        }
      } catch (err) {
        next(err);
      }
    },
  );

  router.patch('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id ?? '').trim();
      if (!id) {
        throw new AppError(400, 'Photo ID is required.');
      }

      const body = req.body as Record<string, unknown> | undefined;
      if (!body || !Object.prototype.hasOwnProperty.call(body, 'caption')) {
        throw new AppError(400, 'Request body must include a "caption" field.');
      }

      const caption = normalizeOptionalText(body.caption, MAX_CAPTION_LENGTH, 'caption');
      const updated = db.updatePhotoCaption(id, caption);
      if (!updated) {
        throw new AppError(404, 'Photo not found.');
      }

      res.json({ photo: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id ?? '').trim();
      if (!id) {
        throw new AppError(400, 'Photo ID is required.');
      }

      const deleted = db.deletePhotoById(id);
      if (!deleted) {
        throw new AppError(404, 'Photo not found.');
      }

      // Guard with path.basename so stored filenames cannot escape uploadDir.
      const safeFilename = path.basename(deleted.filename);
      const filePath = path.join(uploadDir, safeFilename);
      await fs.unlink(filePath).catch((err: NodeJS.ErrnoException) => {
        if (err.code !== 'ENOENT') {
          throw err;
        }
      });

      res.json({ deletedId: deleted.id });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
