/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Domain types, allowed enum constants, and validation helpers for photos.
 */

export const FRAME_TYPES = ['polaroid', 'film_strip', 'disposable'] as const;
export type FrameType = (typeof FRAME_TYPES)[number];

export const FILTER_TYPES = [
  'original',
  'warm_90s',
  'fuji_cool',
  'retro_fade',
  'bw_classic',
] as const;
export type FilterType = (typeof FILTER_TYPES)[number];

export const MAX_CAPTION_LENGTH = 200;
export const MAX_DATE_STAMP_LENGTH = 24;

export interface PhotoRecord {
  id: string;
  filename: string;
  frame_type: FrameType;
  filter_type: FilterType;
  caption: string | null;
  date_stamp: string | null;
  created_at: string;
}

export interface CreatePhotoInput {
  id: string;
  filename: string;
  frame_type: FrameType;
  filter_type: FilterType;
  caption: string | null;
  date_stamp: string | null;
  created_at: string;
}

export function isValidFrameType(value: unknown): value is FrameType {
  return typeof value === 'string' && (FRAME_TYPES as readonly string[]).includes(value);
}

export function isValidFilterType(value: unknown): value is FilterType {
  return typeof value === 'string' && (FILTER_TYPES as readonly string[]).includes(value);
}
