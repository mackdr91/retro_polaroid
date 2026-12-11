/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Darkroom studio tabletop layout displaying developed retro prints.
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
      className="studio-tabletop-surface mt-6 rounded-2xl border border-studio-border p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-studio-cream">
            Studio Tabletop
          </h2>
          <p className="text-xs text-studio-muted">
            Developed prints appear on the darkroom table ready to inspect or download.
          </p>
        </div>
        <span className="rounded-full border border-studio-border bg-studio-panel px-3 py-1 font-mono text-xs text-studio-muted">
          {photos.length} {photos.length === 1 ? 'shot' : 'shots'}
        </span>
      </div>

      {photos.length === 0 ? (
        <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-studio-border/80 bg-studio-bg/40 p-6 text-center">
          <p className="text-sm font-medium text-studio-cream">The studio table is clear</p>
          <p className="mt-1 text-xs text-studio-muted">
            Snap from your camera or upload a photo above to lay down your first retro print.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo, index) => {
            const tiltClass = ROTATION_ANGLES[index % ROTATION_ANGLES.length];
            return (
              <li
                key={photo.id}
                className={`group relative flex flex-col items-center transition duration-200 hover:z-10 hover:rotate-0 hover:-translate-y-1 ${tiltClass}`}
              >
                <div className="w-full max-w-[280px] overflow-hidden rounded-sm bg-studio-panel shadow-[0_20px_40px_rgba(0,0,0,0.65)] ring-1 ring-white/10">
                  <img
                    src={photo.imageUrl}
                    alt={photo.caption ? `Retro print: ${photo.caption}` : 'Developed retro print'}
                    className="block w-full object-contain"
                  />
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Download print ${photo.caption || photo.id}`}
                    onClick={() => onDownload(photo)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-studio-border bg-studio-panel px-2.5 py-1 text-xs text-studio-cream transition hover:border-studio-amber"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove print ${photo.caption || photo.id}`}
                    onClick={() => onRemove(photo.id)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-studio-border bg-studio-panel px-2.5 py-1 text-xs text-studio-muted transition hover:border-rose-500/60 hover:text-rose-400"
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
