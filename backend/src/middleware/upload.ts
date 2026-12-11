/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Multer memory upload configuration and image magic-byte validation helpers.
 */

import multer from 'multer';
import { AppError } from './errorHandler.js';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

export const uploadImageMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
  fileFilter(_req, file, callback) {
    if (!ALLOWED_MIME_EXTENSIONS[file.mimetype]) {
      callback(new AppError(400, 'Only PNG, JPEG, and WebP images are supported.'));
      return;
    }
    callback(null, true);
  },
});

/**
 * Verifies the uploaded buffer matches an image magic header and returns its canonical extension.
 */
export function detectImageExtension(buffer: Buffer): string | null {
  if (buffer.length < 12) {
    return null;
  }

  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  if (isPng) {
    return '.png';
  }

  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (isJpeg) {
    return '.jpg';
  }

  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  if (isWebp) {
    return '.webp';
  }

  return null;
}
