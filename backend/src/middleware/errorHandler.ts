/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Custom error class and centralized Express error-handling middleware.
 */

import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

/**
 * Normalizes known application and upload errors into consistent JSON responses.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image file exceeds the 10 MB size limit.'
        : `Upload error: ${err.message}`;
    res.status(400).json({ error: message });
    return;
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
}
