/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Studio top bar with darkroom branding and capture mode switcher.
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
    <header className="border-b border-studio-border bg-studio-panel/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-3 w-3 rounded-full bg-studio-amber shadow-[0_0_12px_rgba(255,122,47,0.85)]"
          />
          <div>
            <h1 className="font-mono text-base font-bold tracking-wider text-studio-cream sm:text-lg">
              RETROSHOT &apos;96
            </h1>
            <p className="font-mono text-[11px] tracking-widest text-studio-muted">
              DARKROOM STUDIO • {photoCount} {photoCount === 1 ? 'PRINT' : 'PRINTS'}
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Capture source mode"
          className="inline-flex rounded-lg border border-studio-border bg-studio-bg p-1"
        >
          <button
            type="button"
            aria-pressed={mode === 'camera'}
            onClick={() => onModeChange('camera')}
            className={`inline-flex min-h-[36px] items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
              mode === 'camera'
                ? 'bg-studio-amber text-[#111115] shadow-sm'
                : 'text-studio-muted hover:text-studio-cream'
            }`}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>Live Camera</span>
          </button>

          <button
            type="button"
            aria-pressed={mode === 'upload'}
            onClick={() => onModeChange('upload')}
            className={`inline-flex min-h-[36px] items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
              mode === 'upload'
                ? 'bg-studio-amber text-[#111115] shadow-sm'
                : 'text-studio-muted hover:text-studio-cream'
            }`}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Upload Photo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
