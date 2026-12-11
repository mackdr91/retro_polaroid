/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Component and utility tests for the Retro Polaroid studio UI and canvas layouts.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { getFrameLayout, renderRetroPhotoToCanvas } from '../utils/canvasRenderer';
import { formatRetroDateStamp, getFilterDefinition } from '../utils/filters';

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

describe('RetroShot 90s Studio UI', () => {
  it('switches capture modes, camera lens, frames, and updates caption preview', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /RetroShot/i })).toBeInTheDocument();

    // Toggle front/rear camera lens for mobile devices.
    const lensToggle = screen.getByRole('button', { name: /Switch front or rear camera/i });
    expect(lensToggle).toHaveTextContent(/Front/i);
    fireEvent.click(lensToggle);
    expect(lensToggle).toHaveTextContent(/Rear/i);

    // Switch to Upload Photo mode.
    const uploadButton = screen.getByRole('button', { name: /^Upload Photo$/i });
    fireEvent.click(uploadButton);
    expect(uploadButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Drop a photo here or tap to browse/i)).toBeInTheDocument();

    // Switch frame to 35mm Film.
    const filmButton = screen.getByRole('button', { name: /35mm Film/i });
    fireEvent.click(filmButton);
    expect(filmButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/KODAK 400TX • 35MM/i)).toBeInTheDocument();

    // Update caption input and verify live caption preview updates.
    const captionInput = screen.getByLabelText(/Frame Caption/i);
    fireEvent.change(captionInput, { target: { value: 'Midnight Arcade' } });
    expect(screen.getByText('Midnight Arcade')).toBeInTheDocument();

    // Toggle date stamp off.
    const dateToggle = screen.getByLabelText(/Quartz LED Date Stamp/i);
    fireEvent.click(dateToggle);
    expect(screen.queryByLabelText(/Stamp Text/i)).not.toBeInTheDocument();
  });
});
