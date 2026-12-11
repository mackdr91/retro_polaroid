/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Editorial black top bar with Playfair Display branding and mobile-first mode toggle.
 */

import { Camera, Upload } from 'lucide-react';
import type { CaptureMode } from '../types/studio';

interface StudioHeaderProps {
  mode: CaptureMode;
  onModeChange: (mode: CaptureMode) => void;
  photoCount: number;
}

export function StudioHeader({ mode, onModeChange, photoCount }: StudioHeaderProps) {
  return (
    <header
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}
      className="sticky top-0 z-30 border-b border-studio-border bg-black/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-baseline gap-2.5">
          <h1 className="font-serif text-xl font-semibold italic tracking-tight text-studio-cream sm:text-2xl">
            RetroShot
          </h1>
          <span className="font-mono text-[10px] tracking-[0.2em] text-studio-amber">
            &apos;96
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-studio-border sm:inline-block"
          />
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted sm:inline">
            Analog Lab • {photoCount} {photoCount === 1 ? 'Print' : 'Prints'}
          </p>
        </div>

        <div
          role="group"
          aria-label="Capture source mode"
          className="inline-flex border border-studio-border bg-studio-panel p-0.5"
        >
          <button
            type="button"
            aria-pressed={mode === 'camera'}
            onClick={() => onModeChange('camera')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wide transition sm:px-4 ${
              mode === 'camera'
                ? 'bg-studio-cream text-black'
                : 'text-studio-muted hover:text-studio-cream'
            }`}
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Live Camera</span>
          </button>

          <button
            type="button"
            aria-pressed={mode === 'upload'}
            onClick={() => onModeChange('upload')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wide transition sm:px-4 ${
              mode === 'upload'
                ? 'bg-studio-cream text-black'
                : 'text-studio-muted hover:text-studio-cream'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Photo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
