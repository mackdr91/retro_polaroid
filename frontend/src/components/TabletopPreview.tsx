/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Pitch-black architectural tabletop displaying persisted retro prints with modal trigger.
 */

import { Download, Expand, RefreshCw, Trash2 } from 'lucide-react';
import type { StudioPhoto } from '../types/studio';

interface TabletopPreviewProps {
  photos: StudioPhoto[];
  isLoading: boolean;
  loadError: string | null;
  onRetryLoad: () => void;
  onSelectPhoto: (photo: StudioPhoto) => void;
  onDownload: (photo: StudioPhoto) => Promise<void> | void;
  onRemove: (id: string) => Promise<void> | void;
}

const ROTATION_ANGLES = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0'] as const;

export function TabletopPreview({
  photos,
  isLoading,
  loadError,
  onRetryLoad,
  onSelectPhoto,
  onDownload,
  onRemove,
}: TabletopPreviewProps) {
  return (
    <section
      aria-label="Studio tabletop prints"
      className="studio-tabletop-surface mt-5 border border-studio-border p-4 sm:mt-6 sm:p-7"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-studio-border pb-3">
        <div>
          <h2 className="font-serif text-xl font-medium italic text-studio-cream sm:text-2xl">
            Studio Tabletop
          </h2>
          <p className="mt-0.5 text-xs text-studio-muted">
            Tap any print on the darkroom table to inspect, annotate, or export.
          </p>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-studio-muted">
          {photos.length} {photos.length === 1 ? 'Print' : 'Prints'}
        </span>
      </div>

      {loadError && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-rose-500/40 bg-black/80 px-4 py-3"
        >
          <p className="font-mono text-xs text-rose-400">{loadError}</p>
          <button
            type="button"
            onClick={onRetryLoad}
            className="inline-flex min-h-[36px] items-center gap-1.5 border border-studio-border bg-studio-panel px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-studio-cream hover:border-studio-cream/50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[160px] items-center justify-center border border-studio-border bg-black/60 p-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-studio-muted">
            Loading darkroom archive...
          </p>
        </div>
      ) : photos.length === 0 ? (
        <div className="flex min-h-[160px] flex-col items-center justify-center border border-dashed border-studio-border bg-black/60 p-6 text-center">
          <p className="font-serif text-base italic text-studio-cream">
            The studio table is empty
          </p>
          <p className="mt-1 max-w-sm text-xs text-studio-muted">
            Press the shutter above or upload a photograph to lay down your first retro print.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo, index) => {
            const tiltClass = ROTATION_ANGLES[index % ROTATION_ANGLES.length];
            const label = photo.caption || photo.dateStamp || photo.id.slice(0, 8);
            return (
              <li
                key={photo.id}
                className={`group flex flex-col items-center transition duration-200 hover:z-10 hover:rotate-0 hover:-translate-y-1 ${tiltClass}`}
              >
                <button
                  type="button"
                  onClick={() => onSelectPhoto(photo)}
                  aria-label={`Inspect print ${label}`}
                  className="relative w-full max-w-[280px] overflow-hidden bg-studio-panel text-left shadow-[0_24px_48px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition group-hover:ring-studio-amber/60"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.caption ? `Retro print: ${photo.caption}` : 'Developed retro print'}
                    loading="lazy"
                    className="block w-full object-contain"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center border border-white/15 bg-black/70 text-studio-cream opacity-0 transition group-hover:opacity-100"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </button>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Download print ${label}`}
                    onClick={() => void onDownload(photo)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 border border-studio-border bg-black px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-studio-cream transition hover:border-studio-cream/50"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete print ${label}`}
                    onClick={() => void onRemove(photo.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 border border-studio-border bg-black px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-studio-muted transition hover:border-rose-500/60 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
