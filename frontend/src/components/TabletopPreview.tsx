/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Pitch-black architectural tabletop displaying developed retro prints.
 */

import { Download, Trash2 } from 'lucide-react';
import type { StudioPhoto } from '../types/studio';

interface TabletopPreviewProps {
  photos: StudioPhoto[];
  onDownload: (photo: StudioPhoto) => void;
  onRemove: (id: string) => void;
}

const ROTATION_ANGLES = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0'] as const;

export function TabletopPreview({ photos, onDownload, onRemove }: TabletopPreviewProps) {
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
            Developed prints laid across the darkroom table.
          </p>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-studio-muted">
          {photos.length} {photos.length === 1 ? 'Print' : 'Prints'}
        </span>
      </div>

      {photos.length === 0 ? (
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
            return (
              <li
                key={photo.id}
                className={`group flex flex-col items-center transition duration-200 hover:z-10 hover:rotate-0 hover:-translate-y-1 ${tiltClass}`}
              >
                <div className="w-full max-w-[280px] overflow-hidden bg-studio-panel shadow-[0_24px_48px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
                  <img
                    src={photo.imageUrl}
                    alt={photo.caption ? `Retro print: ${photo.caption}` : 'Developed retro print'}
                    className="block w-full object-contain"
                  />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Download print ${photo.caption || photo.id}`}
                    onClick={() => onDownload(photo)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 border border-studio-border bg-black px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-studio-cream transition hover:border-studio-cream/50"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove print ${photo.caption || photo.id}`}
                    onClick={() => onRemove(photo.id)}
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
