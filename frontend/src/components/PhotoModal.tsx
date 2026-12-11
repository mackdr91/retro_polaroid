/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Accessible native <dialog> lightbox modal for inspecting, editing, downloading, and deleting prints.
 */

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Check, Download, Trash2, X } from 'lucide-react';
import type { StudioPhoto } from '../types/studio';
import { getFilterDefinition } from '../utils/filters';

interface PhotoModalProps {
  photo: StudioPhoto | null;
  onClose: () => void;
  onUpdateCaption: (id: string, caption: string | null) => Promise<void>;
  onDownload: (photo: StudioPhoto) => Promise<void> | void;
  onDelete: (id: string) => Promise<void>;
}

const FRAME_LABELS: Record<StudioPhoto['frameType'], string> = {
  polaroid: 'Classic Polaroid',
  film_strip: '35mm Film Strip',
  disposable: '90s Disposable',
};

export function PhotoModal({
  photo,
  onClose,
  onUpdateCaption,
  onDownload,
  onDelete,
}: PhotoModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const captionInputId = useId();

  const [captionDraft, setCaptionDraft] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setCaptionDraft(photo?.caption ?? '');
    setErrorMessage(null);
    setSavedNotice(false);
  }, [photo]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (photo) {
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [photo]);

  // Fallback for browsers without native <dialog closedby="any"> support.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }

    let pressedOutside = false;
    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleSaveCaption = async (event: FormEvent) => {
    event.preventDefault();
    if (!photo) {
      return;
    }

    setErrorMessage(null);
    setSavedNotice(false);
    setIsSaving(true);
    try {
      await onUpdateCaption(photo.id, captionDraft.trim() || null);
      setSavedNotice(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save caption.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!photo) {
      return;
    }

    setErrorMessage(null);
    setIsDeleting(true);
    try {
      await onDelete(photo.id);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete print.');
    } finally {
      setIsDeleting(false);
    }
  };

  const filterMeta = photo ? getFilterDefinition(photo.filterType) : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="m-auto w-[calc(100%-1.5rem)] max-w-3xl border border-studio-border bg-studio-panel p-0 text-studio-cream shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
    >
      {photo && (
        <div className="flex flex-col">
          {/* Modal Header */}
          <div className="flex items-center justify-between gap-4 border-b border-studio-border px-4 py-3 sm:px-6">
            <div>
              <h1 id={titleId} className="font-serif text-lg font-medium italic text-studio-cream">
                Print Inspection
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-studio-muted">
                {FRAME_LABELS[photo.frameType]} • {filterMeta?.filmStock}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close print inspection modal"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-studio-border bg-black text-studio-muted transition hover:border-studio-cream/50 hover:text-studio-cream"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-[1.2fr_1fr] sm:p-6">
            <div className="flex items-center justify-center border border-studio-border bg-black p-3">
              <img
                src={photo.imageUrl}
                alt={photo.caption ? `Retro print: ${photo.caption}` : 'Full-size retro print'}
                className="max-h-[60vh] w-auto object-contain shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
              />
            </div>

            <div className="flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-4">
                <dl className="grid grid-cols-2 gap-3 border border-studio-border bg-black p-3 font-mono text-xs">
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.14em] text-studio-muted">
                      Format
                    </dt>
                    <dd className="mt-0.5 text-studio-cream">{FRAME_LABELS[photo.frameType]}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.14em] text-studio-muted">
                      Date Stamp
                    </dt>
                    <dd className="mt-0.5 text-studio-amber">{photo.dateStamp ?? 'None'}</dd>
                  </div>
                </dl>

                <form onSubmit={(e) => void handleSaveCaption(e)} className="flex flex-col gap-2.5">
                  <label
                    htmlFor={captionInputId}
                    className="font-mono text-[10px] uppercase tracking-[0.16em] text-studio-muted"
                  >
                    Print Note / Caption
                  </label>
                  <input
                    id={captionInputId}
                    type="text"
                    maxLength={200}
                    value={captionDraft}
                    onChange={(e) => {
                      setCaptionDraft(e.target.value);
                      setSavedNotice(false);
                    }}
                    placeholder="Add a memory..."
                    className="w-full border border-studio-border bg-black px-3 py-2 font-serif text-sm italic text-studio-cream placeholder:text-studio-muted/45"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-studio-cream/60 bg-studio-cream px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-black transition hover:bg-white disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isSaving ? 'Saving...' : 'Update Note'}</span>
                    </button>

                    {savedNotice && (
                      <span className="font-mono text-[11px] text-emerald-400">Saved</span>
                    )}
                  </div>
                </form>

                {errorMessage && (
                  <p role="alert" className="font-mono text-xs text-rose-400">
                    {errorMessage}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-studio-border pt-4">
                <button
                  type="button"
                  onClick={() => void onDownload(photo)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-studio-border bg-black px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-studio-cream transition hover:border-studio-cream/50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download</span>
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void handleDelete()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-rose-500/40 bg-black px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-rose-400 transition hover:bg-rose-500/10 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isDeleting ? 'Removing...' : 'Delete'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
