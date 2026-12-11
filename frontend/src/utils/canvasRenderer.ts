/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: HTML5 Canvas rendering engine applying 90s film filters, frames, and date stamps.
 */

import type { FilterType, FrameType, StudioSettings } from '../types/studio';
import { getFilterDefinition } from './filters';

export type ImageSource = HTMLVideoElement | HTMLImageElement | HTMLCanvasElement;

export interface RenderDimensions {
  canvasWidth: number;
  canvasHeight: number;
  photoX: number;
  photoY: number;
  photoWidth: number;
  photoHeight: number;
}

/**
 * Computes output canvas dimensions and inner photo viewport coordinates for each frame type.
 */
export function getFrameLayout(frameType: FrameType): RenderDimensions {
  switch (frameType) {
    case 'polaroid':
      return {
        canvasWidth: 960,
        canvasHeight: 1140,
        photoX: 68,
        photoY: 72,
        photoWidth: 824,
        photoHeight: 824,
      };
    case 'film_strip':
      return {
        canvasWidth: 1080,
        canvasHeight: 900,
        photoX: 60,
        photoY: 120,
        photoWidth: 960,
        photoHeight: 640,
      };
    case 'disposable':
      return {
        canvasWidth: 1040,
        canvasHeight: 860,
        photoX: 52,
        photoY: 56,
        photoWidth: 936,
        photoHeight: 680,
      };
  }
}

function getSourceDimensions(source: ImageSource): { width: number; height: number } {
  if (source instanceof HTMLVideoElement) {
    return {
      width: source.videoWidth || 1280,
      height: source.videoHeight || 720,
    };
  }
  if (source instanceof HTMLImageElement) {
    return {
      width: source.naturalWidth || source.width || 1200,
      height: source.naturalHeight || source.height || 900,
    };
  }
  return {
    width: source.width || 1200,
    height: source.height || 900,
  };
}

/**
 * Draws the source centered and cropped (cover-fit) into the target rectangle.
 */
function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: ImageSource,
  dx: number,
  dy: number,
  dWidth: number,
  dHeight: number,
  mirrorHorizontal: boolean,
): void {
  const { width: sWidth, height: sHeight } = getSourceDimensions(source);
  if (sWidth === 0 || sHeight === 0) {
    return;
  }

  const targetRatio = dWidth / dHeight;
  const sourceRatio = sWidth / sHeight;

  let sx = 0;
  let sy = 0;
  let cropWidth = sWidth;
  let cropHeight = sHeight;

  if (sourceRatio > targetRatio) {
    cropWidth = sHeight * targetRatio;
    sx = (sWidth - cropWidth) / 2;
  } else {
    cropHeight = sWidth / targetRatio;
    sy = (sHeight - cropHeight) / 2;
  }

  ctx.save();
  if (mirrorHorizontal) {
    ctx.translate(dx + dWidth, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(source, sx, sy, cropWidth, cropHeight, 0, 0, dWidth, dHeight);
  } else {
    ctx.drawImage(source, sx, sy, cropWidth, cropHeight, dx, dy, dWidth, dHeight);
  }
  ctx.restore();
}

function drawFilmOverlays(
  ctx: CanvasRenderingContext2D,
  layout: RenderDimensions,
  filterType: FilterType,
  frameType: FrameType,
): void {
  const filter = getFilterDefinition(filterType);
  const { photoX, photoY, photoWidth, photoHeight } = layout;

  if (filter.tintOverlay) {
    ctx.save();
    ctx.fillStyle = filter.tintOverlay;
    ctx.fillRect(photoX, photoY, photoWidth, photoHeight);
    ctx.restore();
  }

  if (frameType === 'disposable') {
    // Subtle warm 90s light leak along the left film edge.
    const leakGradient = ctx.createLinearGradient(photoX, photoY, photoX + photoWidth * 0.28, photoY);
    leakGradient.addColorStop(0, 'rgba(255, 102, 26, 0.34)');
    leakGradient.addColorStop(0.45, 'rgba(255, 165, 64, 0.12)');
    leakGradient.addColorStop(1, 'rgba(255, 165, 64, 0)');
    ctx.save();
    ctx.fillStyle = leakGradient;
    ctx.fillRect(photoX, photoY, photoWidth, photoHeight);
    ctx.restore();
  }

  if (filter.vignetteAlpha > 0) {
    const centerX = photoX + photoWidth / 2;
    const centerY = photoY + photoHeight / 2;
    const innerRadius = Math.min(photoWidth, photoHeight) * 0.36;
    const outerRadius = Math.max(photoWidth, photoHeight) * 0.74;
    const vignette = ctx.createRadialGradient(
      centerX,
      centerY,
      innerRadius,
      centerX,
      centerY,
      outerRadius,
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, `rgba(10, 8, 12, ${filter.vignetteAlpha})`);
    ctx.save();
    ctx.fillStyle = vignette;
    ctx.fillRect(photoX, photoY, photoWidth, photoHeight);
    ctx.restore();
  }
}

function drawDateStamp(
  ctx: CanvasRenderingContext2D,
  layout: RenderDimensions,
  dateStamp: string,
): void {
  const { photoX, photoY, photoWidth, photoHeight } = layout;
  ctx.save();
  ctx.font = '700 30px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.shadowColor = 'rgba(255, 68, 0, 0.85)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#FF7A2F';
  ctx.fillText(dateStamp, photoX + photoWidth - 26, photoY + photoHeight - 20);
  ctx.restore();
}

function drawPolaroidFrame(
  ctx: CanvasRenderingContext2D,
  layout: RenderDimensions,
  caption: string,
): void {
  const { canvasWidth, canvasHeight, photoX, photoY, photoWidth, photoHeight } = layout;

  // Classic off-white Polaroid stock.
  ctx.fillStyle = '#F5F2EB';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Subtle top-to-bottom paper sheen.
  const paperGradient = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  paperGradient.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
  paperGradient.addColorStop(1, 'rgba(218, 212, 198, 0.25)');
  ctx.fillStyle = paperGradient;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Recessed inner border around the photo slot.
  ctx.strokeStyle = 'rgba(30, 28, 24, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(photoX - 1.5, photoY - 1.5, photoWidth + 3, photoHeight + 3);

  if (caption.trim()) {
    ctx.save();
    ctx.fillStyle = '#1E1E24';
    ctx.font = '400 36px "Playwrite US Trad", "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption.trim(), canvasWidth / 2, photoY + photoHeight + 120, photoWidth - 48);
    ctx.restore();
  }
}

function drawFilmStripFrame(
  ctx: CanvasRenderingContext2D,
  layout: RenderDimensions,
  caption: string,
): void {
  const { canvasWidth, canvasHeight, photoX, photoY, photoWidth, photoHeight } = layout;

  ctx.fillStyle = '#121216';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Draw top and bottom 35mm sprocket holes.
  const holeWidth = 36;
  const holeHeight = 46;
  const holeRadius = 7;
  const spacing = 72;
  const startX = 48;

  ctx.fillStyle = '#070709';
  for (let x = startX; x + holeWidth <= canvasWidth - 40; x += spacing) {
    drawRoundedRect(ctx, x, 26, holeWidth, holeHeight, holeRadius);
    ctx.fill();
    drawRoundedRect(ctx, x, canvasHeight - 26 - holeHeight, holeWidth, holeHeight, holeRadius);
    ctx.fill();
  }

  // Classic amber film edge markings.
  ctx.save();
  ctx.fillStyle = '#FF914D';
  ctx.font = '700 18px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('KODAK 400TX • 35MM', photoX, 96);
  ctx.textAlign = 'right';
  ctx.fillText('◀ 24A ▶', photoX + photoWidth, 96);

  if (caption.trim()) {
    ctx.fillStyle = '#F5F2EB';
    ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(caption.trim(), canvasWidth / 2, photoY + photoHeight + 36, photoWidth - 32);
  }
  ctx.restore();
}

function drawDisposableFrame(
  ctx: CanvasRenderingContext2D,
  layout: RenderDimensions,
  caption: string,
): void {
  const { canvasWidth, canvasHeight, photoX, photoY, photoWidth, photoHeight } = layout;

  ctx.fillStyle = '#1A1A20';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Inner matte amber pinstripe.
  ctx.strokeStyle = 'rgba(255, 122, 47, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, canvasWidth - 36, canvasHeight - 36);

  // Photo inner matte border.
  ctx.strokeStyle = '#0B0B0E';
  ctx.lineWidth = 4;
  ctx.strokeRect(photoX - 2, photoY - 2, photoWidth + 4, photoHeight + 4);

  ctx.save();
  ctx.fillStyle = '#9A9AA6';
  ctx.font = '600 16px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('ISO 400 • FLASH READY', photoX, photoY + photoHeight + 56);

  if (caption.trim()) {
    ctx.fillStyle = '#F5F2EB';
    ctx.font = '600 26px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(caption.trim(), photoX + photoWidth, photoY + photoHeight + 56, photoWidth * 0.62);
  }
  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export interface RenderPhotoOptions {
  source: ImageSource;
  settings: StudioSettings;
  mirrorHorizontal?: boolean;
}

/**
 * Renders the supplied image or video frame into an HTMLCanvasElement with 90s frame & filter.
 */
export function renderRetroPhotoToCanvas({
  source,
  settings,
  mirrorHorizontal = false,
}: RenderPhotoOptions): HTMLCanvasElement {
  const layout = getFrameLayout(settings.frameType);
  const canvas = document.createElement('canvas');
  canvas.width = layout.canvasWidth;
  canvas.height = layout.canvasHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context.');
  }

  // 1. Paint frame background and text chrome.
  if (settings.frameType === 'polaroid') {
    drawPolaroidFrame(ctx, layout, settings.caption);
  } else if (settings.frameType === 'film_strip') {
    drawFilmStripFrame(ctx, layout, settings.caption);
  } else {
    drawDisposableFrame(ctx, layout, settings.caption);
  }

  // 2. Clip photo viewport and apply 90s CSS filter if supported.
  const filterDef = getFilterDefinition(settings.filterType);
  ctx.save();
  ctx.beginPath();
  ctx.rect(layout.photoX, layout.photoY, layout.photoWidth, layout.photoHeight);
  ctx.clip();

  if ('filter' in ctx) {
    ctx.filter = filterDef.cssFilter;
  }

  drawCoverImage(
    ctx,
    source,
    layout.photoX,
    layout.photoY,
    layout.photoWidth,
    layout.photoHeight,
    mirrorHorizontal,
  );
  ctx.restore();

  // 3. Apply tint overlay, light leak (for disposable), and lens vignette.
  drawFilmOverlays(ctx, layout, settings.filterType, settings.frameType);

  // 4. Burn in classic orange quartz date stamp when enabled.
  if (settings.showDateStamp && settings.dateStamp.trim()) {
    drawDateStamp(ctx, layout, settings.dateStamp.trim());
  }

  return canvas;
}

/**
 * Converts a rendered canvas to a PNG Blob for uploading or downloading.
 */
export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to export framed photo as PNG.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}
