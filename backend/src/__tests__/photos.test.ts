/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Integration tests for health check and /api/photos CRUD endpoints.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, type AppInstance } from '../app.js';

// Minimal valid 1x1 PNG binary header + IHDR/IDAT/IEND bytes.
const SAMPLE_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489' +
    '0000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex',
);

describe('Retro Polaroid API', () => {
  let tempDir: string;
  let uploadDir: string;
  let instance: AppInstance;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'retro-polaroid-test-'));
    uploadDir = path.join(tempDir, 'uploads');
    instance = createApp({
      databasePath: path.join(tempDir, 'test.db'),
      uploadDir,
      corsOrigin: 'http://localhost:5173',
    });
  });

  afterEach(() => {
    instance.db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('returns service status on GET /api/health', async () => {
    const res = await request(instance.app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: 'ok',
      service: 'retro-polaroid-backend',
    });
  });

  it('lists an empty array initially on GET /api/photos', async () => {
    const res = await request(instance.app).get('/api/photos');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ photos: [] });
  });

  it('creates, lists, serves, updates, and deletes a photo', async () => {
    const createRes = await request(instance.app)
      .post('/api/photos')
      .field('frame_type', 'polaroid')
      .field('filter_type', 'warm_90s')
      .field('caption', 'Summer 96')
      .field('date_stamp', "'96 07 14")
      .attach('image', SAMPLE_PNG, {
        filename: 'shot.png',
        contentType: 'image/png',
      });

    expect(createRes.status).toBe(201);
    const created = createRes.body.photo;
    expect(created.id).toBeTypeOf('string');
    expect(created.filename).toMatch(/\.png$/);
    expect(created.frame_type).toBe('polaroid');
    expect(created.filter_type).toBe('warm_90s');
    expect(created.caption).toBe('Summer 96');
    expect(created.date_stamp).toBe("'96 07 14");

    // Stored file exists on disk and is served via /uploads.
    const storedPath = path.join(uploadDir, created.filename);
    expect(fs.existsSync(storedPath)).toBe(true);

    const staticRes = await request(instance.app).get(`/uploads/${created.filename}`);
    expect(staticRes.status).toBe(200);
    expect(staticRes.headers['x-content-type-options']).toBe('nosniff');

    // Listing returns the created photo.
    const listRes = await request(instance.app).get('/api/photos');
    expect(listRes.status).toBe(200);
    expect(listRes.body.photos).toHaveLength(1);
    expect(listRes.body.photos[0].id).toBe(created.id);

    // Updating caption persists to SQLite.
    const patchRes = await request(instance.app)
      .patch(`/api/photos/${created.id}`)
      .send({ caption: 'Boardwalk Night' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.photo.caption).toBe('Boardwalk Night');

    // Deleting removes DB record and image file.
    const deleteRes = await request(instance.app).delete(`/api/photos/${created.id}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body).toEqual({ deletedId: created.id });
    expect(fs.existsSync(storedPath)).toBe(false);

    const afterDeleteList = await request(instance.app).get('/api/photos');
    expect(afterDeleteList.body.photos).toHaveLength(0);
  });

  it('rejects missing image, invalid metadata, and spoofed image bytes', async () => {
    const missingFileRes = await request(instance.app)
      .post('/api/photos')
      .field('frame_type', 'polaroid')
      .field('filter_type', 'original');
    expect(missingFileRes.status).toBe(400);

    const invalidFrameRes = await request(instance.app)
      .post('/api/photos')
      .field('frame_type', 'hologram')
      .field('filter_type', 'original')
      .attach('image', SAMPLE_PNG, {
        filename: 'shot.png',
        contentType: 'image/png',
      });
    expect(invalidFrameRes.status).toBe(400);

    const spoofedRes = await request(instance.app)
      .post('/api/photos')
      .field('frame_type', 'film_strip')
      .field('filter_type', 'bw_classic')
      .attach('image', Buffer.from('not really a png file'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    expect(spoofedRes.status).toBe(400);
    expect(fs.readdirSync(uploadDir)).toHaveLength(0);
  });

  it('returns 404 when patching or deleting a nonexistent photo', async () => {
    const patchRes = await request(instance.app)
      .patch('/api/photos/missing-id')
      .send({ caption: 'Hello' });
    expect(patchRes.status).toBe(404);

    const deleteRes = await request(instance.app).delete('/api/photos/missing-id');
    expect(deleteRes.status).toBe(404);
  });
});
