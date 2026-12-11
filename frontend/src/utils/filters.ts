/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Metadata, CSS filter strings, and overlay definitions for 90s film looks and frames.
 */

import type { FilterType, FrameType } from '../types/studio';

export interface FilterDefinition {
  id: FilterType;
  label: string;
  filmStock: string;
  cssFilter: string;
  tintOverlay: string | null;
  vignetteAlpha: number;
}

export interface FrameDefinition {
  id: FrameType;
  label: string;
  subtitle: string;
}

export const FILTER_DEFINITIONS: readonly FilterDefinition[] = [
  {
    id: 'warm_90s',
    label: 'Warm Gold',
    filmStock: 'KODAK GOLD 200',
    cssFilter: 'sepia(0.18) saturate(1.24) contrast(1.08) brightness(1.03) hue-rotate(-5deg)',
    tintOverlay: 'rgba(255, 166, 77, 0.09)',
    vignetteAlpha: 0.28,
  },
  {
    id: 'fuji_cool',
    label: 'Fuji Cool',
    filmStock: 'FUJI SUPERIA 400',
    cssFilter: 'saturate(1.16) contrast(1.12) brightness(1.01) hue-rotate(7deg)',
    tintOverlay: 'rgba(64, 185, 175, 0.08)',
    vignetteAlpha: 0.25,
  },
  {
    id: 'retro_fade',
    label: 'Retro Fade',
    filmStock: '90s MATTE PRINT',
    cssFilter: 'sepia(0.25) contrast(0.88) brightness(1.08) saturate(0.84)',
    tintOverlay: 'rgba(235, 200, 165, 0.12)',
    vignetteAlpha: 0.22,
  },
  {
    id: 'bw_classic',
    label: 'Ilford B&W',
    filmStock: 'HP5 PLUS 400',
    cssFilter: 'grayscale(1) contrast(1.28) brightness(0.98)',
    tintOverlay: null,
    vignetteAlpha: 0.34,
  },
  {
    id: 'original',
    label: 'Natural',
    filmStock: 'CLEAN LENS',
    cssFilter: 'contrast(1.02) saturate(1.03)',
    tintOverlay: null,
    vignetteAlpha: 0.1,
  },
] as const;

export const FRAME_DEFINITIONS: readonly FrameDefinition[] = [
  {
    id: 'polaroid',
    label: 'Polaroid',
    subtitle: 'Classic white border & ink caption',
  },
  {
    id: 'film_strip',
    label: '35mm Film',
    subtitle: 'Sprocket holes & amber edge code',
  },
  {
    id: 'disposable',
    label: 'Disposable',
    subtitle: '90s dark lab print & light leak',
  },
] as const;

export function getFilterDefinition(filterType: FilterType): FilterDefinition {
  return (
    FILTER_DEFINITIONS.find((item) => item.id === filterType) ?? FILTER_DEFINITIONS[0]
  );
}

/**
 * Formats a retro 90s quartz date stamp string such as `'96 12 11`.
 */
export function formatRetroDateStamp(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `'96 ${month} ${day}`;
}
