/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: SQLite database initialization and repository operations for retro photos.
 */

import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import type { CreatePhotoInput, PhotoRecord } from '../types/photo.js';

export interface PhotoDatabase {
  listPhotos(): PhotoRecord[];
  getPhotoById(id: string): PhotoRecord | null;
  insertPhoto(input: CreatePhotoInput): PhotoRecord;
  updatePhotoCaption(id: string, caption: string | null): PhotoRecord | null;
  deletePhotoById(id: string): PhotoRecord | null;
  close(): void;
}

const CREATE_PHOTOS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    frame_type TEXT NOT NULL,
    filter_type TEXT NOT NULL,
    caption TEXT,
    date_stamp TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos (created_at DESC);
`;

/**
 * Opens the SQLite database, ensures the schema exists, and returns typed data helpers.
 */
export function createPhotoDatabase(databasePath: string): PhotoDatabase {
  if (databasePath !== ':memory:') {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  }

  const db = new Database(databasePath);
  db.pragma('journal_mode = WAL');
  db.exec(CREATE_PHOTOS_TABLE_SQL);

  const listStmt = db.prepare<[], PhotoRecord>(
    `SELECT id, filename, frame_type, filter_type, caption, date_stamp, created_at
     FROM photos
     ORDER BY created_at DESC, rowid DESC`,
  );

  const getByIdStmt = db.prepare<[string], PhotoRecord>(
    `SELECT id, filename, frame_type, filter_type, caption, date_stamp, created_at
     FROM photos
     WHERE id = ?`,
  );

  const insertStmt = db.prepare<
    [string, string, string, string, string | null, string | null, string]
  >(
    `INSERT INTO photos (id, filename, frame_type, filter_type, caption, date_stamp, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );

  const updateCaptionStmt = db.prepare<[string | null, string]>(
    `UPDATE photos SET caption = ? WHERE id = ?`,
  );

  const deleteStmt = db.prepare<[string]>(`DELETE FROM photos WHERE id = ?`);

  return {
    listPhotos(): PhotoRecord[] {
      return listStmt.all();
    },

    getPhotoById(id: string): PhotoRecord | null {
      return getByIdStmt.get(id) ?? null;
    },

    insertPhoto(input: CreatePhotoInput): PhotoRecord {
      insertStmt.run(
        input.id,
        input.filename,
        input.frame_type,
        input.filter_type,
        input.caption,
        input.date_stamp,
        input.created_at,
      );
      return { ...input };
    },

    updatePhotoCaption(id: string, caption: string | null): PhotoRecord | null {
      const result = updateCaptionStmt.run(caption, id);
      if (result.changes === 0) {
        return null;
      }
      return getByIdStmt.get(id) ?? null;
    },

    deletePhotoById(id: string): PhotoRecord | null {
      const existing = getByIdStmt.get(id);
      if (!existing) {
        return null;
      }
      deleteStmt.run(id);
      return existing;
    },

    close(): void {
      db.close();
    },
  };
}
