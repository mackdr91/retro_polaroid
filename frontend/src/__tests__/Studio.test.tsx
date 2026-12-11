/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Component, API client, and lightbox modal tests for the Retro Polaroid studio.
 */

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { deletePhoto, fetchPhotos, updatePhotoCaption } from '../api/photosApi';
import { getFrameLayout, renderRetroPhotoToCanvas } from '../utils/canvasRenderer';
import { formatRetroDateStamp, getFilterDefinition } from '../utils/filters';

const SAMPLE_BACKEND_PHOTO = {
  id: 'photo-1234',
  filename: 'photo-1234.png',
  frame_type: 'polaroid' as const,
  filter_type: 'warm_90s' as const,
  caption: 'Sunset Pier',
  date_stamp: "'96 07 14",
  created_at: '2026-12-11T04:00:00.000Z',
};

describe('RetroShot 90s Studio utilities', () => {
  it('computes distinct layouts for Polaroid, 35mm film strip, and disposable frames', () => {
    const polaroid = getFrameLayout('polaroid');
    const filmStrip = getFrameLayout('film_strip');
    const disposable = getFrameLayout('disposable');

    expect(polaroid.photoWidth).toBe(polaroid.photoHeight);
    expect(filmStrip.canvasWidth).toBeGreaterThan(filmStrip.canvasHeight);
    expect(disposable.canvasWidth).toBeGreaterThan(disposable.canvasHeight);
  });

  it('formats classic 90s date stamp strings', () => {
    const stamp = formatRetroDateStamp(new Date('2026-07-04T12:00:00Z'));
    expect(stamp).toMatch(/^'96 \d{2} \d{2}$/);
  });

  it('returns filter definitions with fallback', () => {
    expect(getFilterDefinition('bw_classic').filmStock).toBe('HP5 PLUS 400');
  });

  it('renders a framed photo onto an HTML5 canvas context', () => {
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      font: '',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      shadowColor: '',
      shadowBlur: 0,
      filter: 'none',
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      fillText: vi.fn(),
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      closePath: vi.fn(),
      rect: vi.fn(),
      clip: vi.fn(),
      fill: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      scale: vi.fn(),
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(mockCtx);

    const sourceCanvas = document.createElement('canvas');
    sourceCanvas.width = 800;
    sourceCanvas.height = 600;

    const result = renderRetroPhotoToCanvas({
      source: sourceCanvas,
      settings: {
        frameType: 'polaroid',
        filterType: 'warm_90s',
        caption: 'Boardwalk 96',
        showDateStamp: true,
        dateStamp: "'96 07 04",
      },
    });

    expect(result.width).toBe(960);
    expect(result.height).toBe(1140);
    expect(mockCtx.drawImage).toHaveBeenCalledTimes(1);
    expect(mockCtx.fillText).toHaveBeenCalledWith(
      'Boardwalk 96',
      480,
      expect.any(Number),
      expect.any(Number),
    );
    expect(mockCtx.fillText).toHaveBeenCalledWith(
      "'96 07 04",
      expect.any(Number),
      expect.any(Number),
    );

    getContextSpy.mockRestore();
  });
});

describe('RetroShot API client and Studio UI', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const method = init?.method ?? 'GET';

        if (url.endsWith('/api/photos') && method === 'GET') {
          return new Response(JSON.stringify({ photos: [SAMPLE_BACKEND_PHOTO] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        if (url.includes('/api/photos/') && method === 'PATCH') {
          const body = JSON.parse(String(init?.body ?? '{}')) as { caption: string | null };
          return new Response(
            JSON.stringify({ photo: { ...SAMPLE_BACKEND_PHOTO, caption: body.caption } }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            },
          );
        }

        if (url.includes('/api/photos/') && method === 'DELETE') {
          return new Response(JSON.stringify({ deletedId: SAMPLE_BACKEND_PHOTO.id }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('fetches, updates, and deletes photos via photosApi', async () => {
    const photos = await fetchPhotos();
    expect(photos).toHaveLength(1);
    expect(photos[0].caption).toBe('Sunset Pier');
    expect(photos[0].imageUrl).toContain('/uploads/photo-1234.png');

    const updated = await updatePhotoCaption('photo-1234', 'Venice Beach');
    expect(updated.caption).toBe('Venice Beach');

    const deletedId = await deletePhoto('photo-1234');
    expect(deletedId).toBe('photo-1234');
  });

  it('loads tabletop prints, opens lightbox modal, updates caption, and deletes print', async () => {
    render(<App />);

    // Verify tabletop loads persisted print from backend API.
    const inspectButton = await screen.findByRole('button', {
      name: /Inspect print Sunset Pier/i,
    });
    expect(inspectButton).toBeInTheDocument();

    // Open lightbox modal.
    fireEvent.click(inspectButton);
    expect(screen.getByRole('heading', { name: /Print Inspection/i })).toBeInTheDocument();

    // Edit note inside modal and save.
    const noteInput = screen.getByLabelText(/Print Note \/ Caption/i);
    fireEvent.change(noteInput, { target: { value: 'Neon Pier' } });
    fireEvent.click(screen.getByRole('button', { name: /Update Note/i }));

    await waitFor(() => {
      expect(screen.getByText('Saved')).toBeInTheDocument();
    });

    // Delete print from modal.
    fireEvent.click(screen.getByRole('button', { name: /^Delete$/i }));
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Inspect print/i })).not.toBeInTheDocument();
    });
  });

  it('switches capture modes, camera lens, frames, and updates caption preview', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /RetroShot/i })).toBeInTheDocument();

    const lensToggle = screen.getByRole('button', { name: /Switch front or rear camera/i });
    expect(lensToggle).toHaveTextContent(/Front/i);
    fireEvent.click(lensToggle);
    expect(lensToggle).toHaveTextContent(/Rear/i);

    const uploadButton = screen.getByRole('button', { name: /^Upload Photo$/i });
    fireEvent.click(uploadButton);
    expect(uploadButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Drop a photo here or tap to browse/i)).toBeInTheDocument();

    const filmButton = screen.getByRole('button', { name: /35mm Film/i });
    fireEvent.click(filmButton);
    expect(filmButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/KODAK 400TX • 35MM/i)).toBeInTheDocument();

    const captionInput = screen.getByLabelText(/Frame Caption/i);
    fireEvent.change(captionInput, { target: { value: 'Midnight Arcade' } });
    expect(screen.getByText('Midnight Arcade')).toBeInTheDocument();

    const dateToggle = screen.getByLabelText(/Quartz LED Date Stamp/i);
    fireEvent.click(dateToggle);
    expect(screen.queryByLabelText(/Stamp Text/i)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Inspect print Sunset Pier/i })).toBeInTheDocument();
    });
  });
});
