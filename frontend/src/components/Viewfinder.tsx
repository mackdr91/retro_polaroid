/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Live webcam and image upload viewfinder with real-time 90s frame/filter preview.
 */

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Aperture, Download, FlipHorizontal2, ImagePlus, RefreshCw, VideoOff } from 'lucide-react';
import type { CaptureMode, StudioSettings } from '../types/studio';
import { canvasToPngBlob, renderRetroPhotoToCanvas } from '../utils/canvasRenderer';
import { getFilterDefinition } from '../utils/filters';

interface ViewfinderProps {
  mode: CaptureMode;
  settings: StudioSettings;
  isDeveloping: boolean;
  onDevelop: (blob: Blob) => Promise<void> | void;
  onSwitchToUpload: () => void;
}

const SPROCKET_COUNT = 10;

export function Viewfinder({
  mode,
  settings,
  isDeveloping,
  onDevelop,
  onSwitchToUpload,
}: ViewfinderProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const uploadedImgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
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

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setCameraReady(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera capture is unavailable in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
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
      setCameraError('Camera access was blocked or no webcam was detected.');
    }
  }, []);

  useEffect(() => {
    if (mode === 'camera') {
      void startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [mode, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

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
    window.setTimeout(() => setFlashActive(false), 350);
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
      ? 'bg-[#F5F2EB] p-4 pb-12 text-[#23232A] shadow-[0_25px_65px_rgba(0,0,0,0.65)]'
      : settings.frameType === 'film_strip'
        ? 'bg-[#121216] px-4 py-3 text-studio-cream border border-[#2B2B33] shadow-[0_25px_65px_rgba(0,0,0,0.75)]'
        : 'bg-[#1A1A20] p-4 pb-6 text-studio-cream border border-studio-amber/40 shadow-[0_25px_65px_rgba(0,0,0,0.7)]';

  return (
    <section
      aria-label="Camera viewfinder and live preview"
      className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-studio-border bg-studio-panel p-5 shadow-xl"
    >
      {/* Top Viewfinder Status Strip */}
      <div className="flex w-full items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-mono text-xs text-studio-muted">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              canCapture ? 'bg-emerald-400' : 'bg-studio-amber/60'
            }`}
          />
          <span>
            {mode === 'camera'
              ? cameraReady
                ? 'OPTICS READY'
                : 'INITIALIZING LENS'
              : uploadedPreviewUrl
                ? 'NEGATIVE LOADED'
                : 'AWAITING IMAGE'}
          </span>
        </div>

        {mode === 'camera' && (
          <button
            type="button"
            onClick={() => setMirrorCamera((prev) => !prev)}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-studio-border bg-studio-bg px-2.5 py-1 text-xs text-studio-muted transition hover:text-studio-cream"
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mirrorCamera ? 'Mirrored' : 'Unmirrored'}</span>
          </button>
        )}

        {mode === 'upload' && uploadedPreviewUrl && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-studio-border bg-studio-bg px-2.5 py-1 text-xs text-studio-muted transition hover:text-studio-cream"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replace Photo</span>
          </button>
        )}
      </div>

      {/* Live Framed Preview Stage */}
      <div className="flex w-full flex-1 items-center justify-center py-1">
        <div
          className={`relative w-full max-w-[440px] rounded-sm transition-all duration-200 ${frameOuterStyle}`}
        >
          {settings.frameType === 'film_strip' && (
            <div aria-hidden="true" className="mb-2 flex justify-between px-1">
              {Array.from({ length: SPROCKET_COUNT }).map((_, index) => (
                <span key={index} className="h-3.5 w-3 rounded-[2px] bg-[#070709]" />
              ))}
            </div>
          )}

          {settings.frameType === 'film_strip' && (
            <div
              aria-hidden="true"
              className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold text-[#FF914D]"
            >
              <span>KODAK 400TX • 35MM</span>
              <span>◀ 24A ▶</span>
            </div>
          )}

          {/* Inner Photo Aperture */}
          <div
            className={`relative overflow-hidden bg-[#09090C] ${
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
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <VideoOff className="h-8 w-8 text-studio-amber" aria-hidden="true" />
                <p className="text-sm text-studio-cream">{cameraError}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="rounded-lg border border-studio-border bg-studio-panel px-3 py-1.5 text-xs font-medium text-studio-cream hover:border-studio-amber"
                  >
                    Retry Camera
                  </button>
                  <button
                    type="button"
                    onClick={onSwitchToUpload}
                    className="rounded-lg bg-studio-amber px-3 py-1.5 text-xs font-semibold text-[#111115]"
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
                  isDragging ? 'ring-2 ring-inset ring-studio-amber' : ''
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
                    <ImagePlus className="h-10 w-10 text-studio-amber" aria-hidden="true" />
                    <span className="text-sm font-medium text-studio-cream">
                      Drop a photo here or click to browse
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-studio-muted">
                      PNG, JPEG, or WebP • Max 10 MB
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Tint, disposable light-leak, and subtle vignette overlays */}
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
                className="pointer-events-none absolute bottom-2.5 right-3 font-mono text-sm font-bold tracking-wider text-studio-amber drop-shadow-[0_0_8px_rgba(255,68,0,0.85)]"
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

          {/* Live Caption Preview Footer */}
          {settings.frameType === 'polaroid' && (
            <p className="mt-4 min-h-[28px] text-center font-hand text-2xl font-bold leading-tight text-[#23232A]">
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
                  <span key={index} className="h-3.5 w-3 rounded-[2px] bg-[#070709]" />
                ))}
              </div>
            </>
          )}

          {settings.frameType === 'disposable' && (
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-wider text-studio-muted">
                ISO 400 • FLASH READY
              </span>
              <span className="truncate text-xs font-semibold text-studio-cream">
                {settings.caption.trim()}
              </span>
            </div>
          )}
        </div>
      </div>

      {actionError && (
        <p role="alert" className="text-xs font-medium text-rose-400">
          {actionError}
        </p>
      )}

      {/* Shutter & Download Action Bar */}
      <div className="flex w-full flex-wrap items-center justify-center gap-3 border-t border-studio-border pt-4">
        <button
          type="button"
          disabled={!canCapture}
          onClick={() => void handleSnapAndDevelop()}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-studio-amber px-5 py-2.5 text-sm font-bold text-[#111115] shadow-[0_0_24px_rgba(255,122,47,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none"
        >
          <Aperture className="h-4 w-4" aria-hidden="true" />
          <span>{isDeveloping ? 'Developing...' : 'Snap & Develop'}</span>
        </button>

        <button
          type="button"
          disabled={!canCapture}
          onClick={() => void handleDownloadOnly()}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-studio-border bg-studio-bg px-4 py-2.5 text-sm font-medium text-studio-cream transition hover:border-studio-muted disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Download PNG</span>
        </button>
      </div>
    </section>
  );
}
