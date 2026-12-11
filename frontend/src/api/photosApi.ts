/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Typed REST API client for persisting and managing retro photos on the backend.
 */

import type { FilterType, FrameType, StudioPhoto } from '../types/studio';

interface BackendPhotoRecord {
  id: string;
  filename: string;
  frame_type: FrameType;
  filter_type: FilterType;
  caption: string | null;
  date_stamp: string | null;
  created_at: string;
}

export interface SavePhotoPayload {
  blob: Blob;
  frameType: FrameType;
  filterType: FilterType;
  caption: string;
  dateStamp: string | null;
}

export function getApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  const isLanClient =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1';

  // Use same-origin Vite proxy paths when accessed from a phone/LAN IP.
  if (isLanClient && (!configured || configured.includes('localhost'))) {
    return '';
  }

  return (configured ?? 'http://localhost:4000').replace(/\/+$/, '');
}

function mapBackendPhoto(record: BackendPhotoRecord, apiBase: string): StudioPhoto {
  return {
    id: record.id,
    imageUrl: `${apiBase}/uploads/${encodeURIComponent(record.filename)}`,
    frameType: record.frame_type,
    filterType: record.filter_type,
    caption: record.caption,
    dateStamp: record.date_stamp,
    createdAt: record.created_at,
  };
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: unknown };
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Ignore non-JSON error bodies.
  }
  return fallback;
}

/**
 * Loads all saved retro prints from the backend SQLite database.
 */
export async function fetchPhotos(): Promise<StudioPhoto[]> {
  const apiBase = getApiBaseUrl();
  const response = await fetch(`${apiBase}/api/photos`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Failed to load studio prints.'));
  }
  const data = (await response.json()) as { photos: BackendPhotoRecord[] };
  return data.photos.map((record) => mapBackendPhoto(record, apiBase));
}

/**
 * Uploads a framed PNG blob and its metadata to persist in SQLite and disk storage.
 */
export async function uploadPhoto(payload: SavePhotoPayload): Promise<StudioPhoto> {
  const apiBase = getApiBaseUrl();
  const formData = new FormData();
  formData.append('image', payload.blob, 'retroshot.png');
  formData.append('frame_type', payload.frameType);
  formData.append('filter_type', payload.filterType);

  const trimmedCaption = payload.caption.trim();
  if (trimmedCaption) {
    formData.append('caption', trimmedCaption);
  }
  if (payload.dateStamp && payload.dateStamp.trim()) {
    formData.append('date_stamp', payload.dateStamp.trim());
  }

  const response = await fetch(`${apiBase}/api/photos`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Failed to save developed photo.'));
  }

  const data = (await response.json()) as { photo: BackendPhotoRecord };
  return mapBackendPhoto(data.photo, apiBase);
}

/**
 * Updates the caption of an existing photo on the backend.
 */
export async function updatePhotoCaption(
  id: string,
  caption: string | null,
): Promise<StudioPhoto> {
  const apiBase = getApiBaseUrl();
  const response = await fetch(`${apiBase}/api/photos/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caption }),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Failed to update caption.'));
  }

  const data = (await response.json()) as { photo: BackendPhotoRecord };
  return mapBackendPhoto(data.photo, apiBase);
}

/**
 * Deletes a saved photo from the backend database and storage.
 */
export async function deletePhoto(id: string): Promise<string> {
  const apiBase = getApiBaseUrl();
  const response = await fetch(`${apiBase}/api/photos/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Failed to delete photo.'));
  }

  const data = (await response.json()) as { deletedId: string };
  return data.deletedId;
}
