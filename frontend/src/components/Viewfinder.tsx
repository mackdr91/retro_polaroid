/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Mobile-first viewfinder with front/rear lens switching and clean-line shutter controls.
 */

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Download,
  FlipHorizontal2,
  ImagePlus,
  RefreshCw,
  SwitchCamera,
  VideoOff,
} from 'lucide-react';
import type { CaptureMode, StudioSettings } from '../types/studio';
import { canvasToPngBlob, renderRetroPhotoToCanvas } from '../utils/canvasRenderer';
import { getFilterDefinition } from '../utils/filters';

interface ViewfinderProps {
  mode: CaptureMode;
  settings: StudioSettings;
  isDeveloping: boolean;
  photoCount: number;
  onDevelop: (blob: Blob) => Promise<void> | void;
  onSwitchToUpload: () => void;
}

const SPROCKET_COUNT = 10;

export function Viewfinder({
  mode,
  settings,
  isDeveloping,
  photoCount,
  onDevelop,
  onSwitchToUpload,
}: ViewfinderProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const uploadedImgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [mirrorCamera, setMirrorCamera] = useState(true);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filterDef = getFilterDefinition(settings.filterType);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async (lens: 'user' | 'environment') => {
    setCameraError(null);
    setCameraReady(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const insecureHint =
        typeof window !== 'undefined' && !window.isSecureContext
          ? 'Live browser camera requires HTTPS on mobile. Use "Upload Photo Instead" to snap or pick a photo.'
          : 'Live camera capture is unavailable in this browser.';
      setCameraError(insecureHint);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: lens },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraReady(true);
    } catch {
      setCameraError('Camera access was blocked or no camera was detected.');
    }
  }, []);

  useEffect(() => {
    if (mode === 'camera') {
      void startCamera(facingMode);
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [mode, facingMode, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  const handleToggleLens = () => {
    setFacingMode((prev) => {
      const next = prev === 'user' ? 'environment' : 'user';
      setMirrorCamera(next === 'user');
      return next;
    });
  };

  const handleSelectedFile = (file: File | undefined) => {
    if (!file) {
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setActionError('Please choose a PNG, JPEG, or WebP image.');
      return;
    }

    setActionError(null);
    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    setUploadedPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleSelectedFile(event.target.files?.[0]);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleSelectedFile(event.dataTransfer.files?.[0]);
  };

  const renderCurrentCanvas = (): HTMLCanvasElement | null => {
    if (mode === 'camera') {
      if (!videoRef.current || !cameraReady) {
        setActionError('Wait for the live camera feed before snapping.');
        return null;
      }
      return renderRetroPhotoToCanvas({
        source: videoRef.current,
        settings,
        mirrorHorizontal: mirrorCamera,
      });
    }

    if (!uploadedImgRef.current || !uploadedPreviewUrl) {
      setActionError('Upload or drop an image first.');
      return null;
    }

    return renderRetroPhotoToCanvas({
      source: uploadedImgRef.current,
      settings,
      mirrorHorizontal: false,
    });
  };

  const triggerShutterFlash = () => {
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 320);
  };

  const handleSnapAndDevelop = async () => {
    setActionError(null);
    const canvas = renderCurrentCanvas();
    if (!canvas) {
      return;
    }

    triggerShutterFlash();
    const blob = await canvasToPngBlob(canvas);
    await onDevelop(blob);
  };

  const handleDownloadOnly = async () => {
    setActionError(null);
    const canvas = renderCurrentCanvas();
    if (!canvas) {
      return;
    }

    const blob = await canvasToPngBlob(canvas);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `retroshot-${Date.now()}.png`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const canCapture =
    !isDeveloping && (mode === 'camera' ? cameraReady : Boolean(uploadedPreviewUrl));

  const frameOuterStyle =
    settings.frameType === 'polaroid'
      ? 'bg-[#F4EFE6] p-3.5 pb-10 sm:p-4 sm:pb-12 text-[#1E1E24] shadow-[0_24px_70px_rgba(0,0,0,0.9)]'
      : settings.frameType === 'film_strip'
        ? 'bg-[#09090C] px-3.5 py-2.5 sm:px-4 sm:py-3 text-studio-cream border border-studio-border shadow-[0_24px_70px_rgba(0,0,0,0.9)]'
        : 'bg-[#0C0C10] p-3.5 pb-5 sm:p-4 sm:pb-6 text-studio-cream border border-studio-amber/40 shadow-[0_24px_70px_rgba(0,0,0,0.9)]';

  return (
    <section
      aria-label="Camera viewfinder and live preview"
      className="flex flex-col justify-between gap-4 border border-studio-border bg-studio-panel p-3.5 sm:p-6"
    >
      {/* Top Optical Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-studio-border pb-3">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-studio-muted">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              canCapture ? 'bg-studio-amber shadow-[0_0_8px_#E8823A]' : 'bg-studio-muted/50'
            }`}
          />
          <span>
            {mode === 'camera'
              ? cameraReady
                ? 'Lens Ready'
                : 'Warming Optics'
              : uploadedPreviewUrl
                ? 'Negative Loaded'
                : 'Select Image'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'camera' && (
            <>
              <button
                type="button"
                onClick={handleToggleLens}
                aria-label="Switch front or rear camera"
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-studio-border bg-black px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-studio-muted transition hover:border-studio-cream/50 hover:text-studio-cream"
              >
                <SwitchCamera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{facingMode === 'user' ? 'Front' : 'Rear'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMirrorCamera((prev) => !prev)}
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-studio-border bg-black px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-studio-muted transition hover:border-studio-cream/50 hover:text-studio-cream"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{mirrorCamera ? 'Mirrored' : 'Normal'}</span>
              </button>
            </>
          )}

          {mode === 'upload' && uploadedPreviewUrl && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-studio-border bg-black px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-studio-muted transition hover:border-studio-cream/50 hover:text-studio-cream"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replace</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Framed Preview Stage with Clean Optical Reticle */}
      <div className="relative flex w-full flex-1 items-center justify-center py-2 sm:py-4">
        <div className="relative w-full max-w-[420px] p-2 sm:p-3">
          {/* Minimalist corner reticle hairlines */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-studio-cream/30"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-3 w-3 border-r border-t border-studio-cream/30"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l border-studio-cream/30"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b border-r border-studio-cream/30"
          />

          <div className={`relative w-full transition-all duration-200 ${frameOuterStyle}`}>
            {settings.frameType === 'film_strip' && (
              <div aria-hidden="true" className="mb-2 flex justify-between px-1">
                {Array.from({ length: SPROCKET_COUNT }).map((_, index) => (
                  <span key={index} className="h-3 w-2.5 bg-black" />
                ))}
              </div>
            )}

            {settings.frameType === 'film_strip' && (
              <div
                aria-hidden="true"
                className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold text-studio-amber"
              >
                <span>KODAK 400TX • 35MM</span>
                <span>◀ 24A ▶</span>
              </div>
            )}

            {/* Inner Photo Aperture */}
            <div
              className={`relative overflow-hidden bg-black ${
                settings.frameType === 'polaroid' ? 'aspect-square' : 'aspect-[4/3]'
              }`}
            >
              {mode === 'camera' && !cameraError && (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ filter: filterDef.cssFilter }}
                  className={`h-full w-full object-cover transition duration-150 ${
                    mirrorCamera ? '-scale-x-100' : ''
                  }`}
                />
              )}

              {mode === 'camera' && cameraError && (
                <div className="flex h-full flex-col items-center justify-center gap-3 p-5 text-center">
                  <VideoOff className="h-7 w-7 text-studio-amber" aria-hidden="true" />
                  <p className="font-serif text-sm italic text-studio-cream">{cameraError}</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => void startCamera(facingMode)}
                      className="border border-studio-border bg-studio-panel px-3 py-1.5 font-mono text-xs text-studio-cream hover:border-studio-cream/50"
                    >
                      Retry Lens
                    </button>
                    <button
                      type="button"
                      onClick={onSwitchToUpload}
                      className="bg-studio-cream px-3 py-1.5 font-mono text-xs font-medium text-black"
                    >
                      Upload Photo Instead
                    </button>
                  </div>
                </div>
              )}

              {mode === 'upload' && (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`h-full w-full ${
                    isDragging ? 'ring-1 ring-inset ring-studio-amber' : ''
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label="Choose an image file to frame"
                  />

                  {uploadedPreviewUrl ? (
                    <img
                      ref={uploadedImgRef}
                      src={uploadedPreviewUrl}
                      alt="Uploaded preview inside retro frame"
                      style={{ filter: filterDef.cssFilter }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-studio-muted transition hover:bg-white/[0.02] hover:text-studio-cream"
                    >
                      <ImagePlus className="h-8 w-8 text-studio-amber" aria-hidden="true" />
                      <span className="font-serif text-base italic text-studio-cream">
                        Drop a photo here or tap to browse
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
                        PNG • JPEG • WebP
                      </span>
                    </button>
                  )}
                </div>
              )}

              {filterDef.tintOverlay && (
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: filterDef.tintOverlay }}
                  className="pointer-events-none absolute inset-0"
                />
              )}

              {settings.frameType === 'disposable' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-[#ff661a]/30 via-[#ffa540]/10 to-transparent"
                />
              )}

              {settings.showDateStamp && settings.dateStamp.trim() && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 right-3 font-mono text-xs font-bold tracking-wider text-studio-amber drop-shadow-[0_0_8px_rgba(255,68,0,0.85)] sm:text-sm"
                >
                  {settings.dateStamp}
                </span>
              )}

              {flashActive && (
                <div
                  aria-hidden="true"
                  className="animate-shutter-flash pointer-events-none absolute inset-0 bg-white"
                />
              )}
            </div>

            {settings.frameType === 'polaroid' && (
              <p className="mt-3.5 min-h-[26px] text-center font-hand text-lg leading-tight text-[#1E1E24] sm:mt-4 sm:text-xl">
                {settings.caption.trim() || '\u00A0'}
              </p>
            )}

            {settings.frameType === 'film_strip' && (
              <>
                <p className="mt-2 min-h-[18px] text-center font-mono text-xs text-studio-cream">
                  {settings.caption.trim() || '\u00A0'}
                </p>
                <div aria-hidden="true" className="mt-2 flex justify-between px-1">
                  {Array.from({ length: SPROCKET_COUNT }).map((_, index) => (
                    <span key={index} className="h-3 w-2.5 bg-black" />
                  ))}
                </div>
              </>
            )}

            {settings.frameType === 'disposable' && (
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-wider text-studio-muted">
                  ISO 400 • FLASH
                </span>
                <span className="truncate font-serif text-xs italic text-studio-cream">
                  {settings.caption.trim()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {actionError && (
        <p role="alert" className="text-center font-mono text-xs text-rose-400">
          {actionError}
        </p>
      )}

      {/* Tactile Analog Shutter Bar (Mobile Thumb-First) */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-studio-border pt-4">
        <div className="flex justify-start">
          <button
            type="button"
            disabled={!canCapture}
            onClick={() => void handleDownloadOnly()}
            className="inline-flex min-h-[44px] items-center gap-2 border border-studio-border bg-black px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-studio-cream transition hover:border-studio-cream/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Export PNG</span>
            <span className="sm:hidden">Save</span>
          </button>
        </div>

        <button
          type="button"
          disabled={!canCapture}
          aria-label={isDeveloping ? 'Developing photo' : 'Snap and develop photo'}
          onClick={() => void handleSnapAndDevelop()}
          className="group relative flex h-16 w-16 items-center justify-center rounded-full border border-studio-cream/60 bg-black p-1 transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="flex h-full w-full items-center justify-center rounded-full bg-studio-cream transition group-hover:bg-white">
            <span className="h-3 w-3 rounded-full border border-black/25 bg-studio-amber/90 opacity-0 transition group-hover:opacity-100" />
          </span>
        </button>

        <div className="flex justify-end">
          <div className="border border-studio-border bg-black px-2.5 py-1.5 text-right font-mono">
            <span className="block text-[9px] uppercase tracking-[0.2em] text-studio-muted">
              Frame
            </span>
            <span className="text-xs font-bold text-studio-amber">
              EXP {String(photoCount + 1).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
