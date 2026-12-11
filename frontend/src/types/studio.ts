/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Frontend TypeScript types for studio frames, filters, capture modes, and photos.
 */

export type FrameType = 'polaroid' | 'film_strip' | 'disposable';

export type FilterType =
  | 'original'
  | 'warm_90s'
  | 'fuji_cool'
  | 'retro_fade'
  | 'bw_classic';

export type CaptureMode = 'camera' | 'upload';

export interface StudioSettings {
  frameType: FrameType;
  filterType: FilterType;
  caption: string;
  showDateStamp: boolean;
  dateStamp: string;
}

export interface StudioPhoto {
  id: string;
  imageUrl: string;
  frameType: FrameType;
  filterType: FilterType;
  caption: string | null;
  dateStamp: string | null;
  createdAt: string;
}
