/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Root React component connecting the retro studio UI to the backend SQLite photo API.
 */

import { useCallback, useEffect, useState } from 'react';
import { deletePhoto, fetchPhotos, updatePhotoCaption, uploadPhoto } from './api/photosApi';
import { ControlDeck } from './components/ControlDeck';
import { PhotoModal } from './components/PhotoModal';
import { StudioHeader } from './components/StudioHeader';
import { TabletopPreview } from './components/TabletopPreview';
import { Viewfinder } from './components/Viewfinder';
import type { CaptureMode, StudioPhoto, StudioSettings } from './types/studio';
import { formatRetroDateStamp } from './utils/filters';

export function App() {
  const [mode, setMode] = useState<CaptureMode>('camera');
  const [settings, setSettings] = useState<StudioSettings>(() => ({
    frameType: 'polaroid',
    filterType: 'warm_90s',
    caption: '',
    showDateStamp: true,
    dateStamp: formatRetroDateStamp(),
  }));
  const [photos, setPhotos] = useState<StudioPhoto[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [developError, setDevelopError] = useState<string | null>(null);
  const [isDeveloping, setIsDeveloping] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<StudioPhoto | null>(null);

  const loadArchive = useCallback(async () => {
    setIsLoadingPhotos(true);
    setLoadError(null);
    try {
      const list = await fetchPhotos();
      setPhotos(list);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to reach the darkroom backend service.',
      );
    } finally {
      setIsLoadingPhotos(false);
    }
  }, []);

  useEffect(() => {
    void loadArchive();
  }, [loadArchive]);

  const handleDevelop = async (blob: Blob) => {
    setIsDeveloping(true);
    setDevelopError(null);
    try {
      const savedPhoto = await uploadPhoto({
        blob,
        frameType: settings.frameType,
        filterType: settings.filterType,
        caption: settings.caption,
        dateStamp: settings.showDateStamp ? settings.dateStamp : null,
      });
      setPhotos((prev) => [savedPhoto, ...prev]);
    } catch (err) {
      setDevelopError(
        err instanceof Error
          ? err.message
          : 'Could not save print to backend. You can still Export PNG directly.',
      );
    } finally {
      setIsDeveloping(false);
    }
  };

  const handleDownloadPhoto = async (photo: StudioPhoto) => {
    const filename = `retroshot-${photo.id.slice(0, 8)}.png`;
    try {
      const response = await fetch(photo.imageUrl);
      if (!response.ok) {
        throw new Error('Download failed');
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(objectUrl);
    } catch {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = photo.imageUrl;
      fallbackLink.download = filename;
      fallbackLink.target = '_blank';
      fallbackLink.rel = 'noopener noreferrer';
      fallbackLink.click();
    }
  };

  const handleUpdateCaption = async (id: string, caption: string | null) => {
    const updated = await updatePhotoCaption(id, caption);
    setPhotos((prev) => prev.map((item) => (item.id === id ? updated : item)));
    setSelectedPhoto((prev) => (prev && prev.id === id ? updated : prev));
  };

  const handleDeletePhoto = async (id: string) => {
    await deletePhoto(id);
    setPhotos((prev) => prev.filter((item) => item.id !== id));
    setSelectedPhoto((prev) => (prev && prev.id === id ? null : prev));
  };

  return (
    <div
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      className="min-h-[100dvh] bg-black text-studio-cream"
    >
      <StudioHeader mode={mode} onModeChange={setMode} photoCount={photos.length} />

      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
        {developError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 border border-rose-500/40 bg-studio-panel px-4 py-2.5 font-mono text-xs text-rose-400"
          >
            <span>{developError}</span>
            <button
              type="button"
              onClick={() => setDevelopError(null)}
              className="border border-studio-border px-2 py-1 text-[10px] uppercase text-studio-cream"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px] lg:gap-6">
          <Viewfinder
            mode={mode}
            settings={settings}
            isDeveloping={isDeveloping}
            photoCount={photos.length}
            onDevelop={handleDevelop}
            onSwitchToUpload={() => setMode('upload')}
          />

          <ControlDeck settings={settings} onChange={setSettings} />
        </div>

        <TabletopPreview
          photos={photos}
          isLoading={isLoadingPhotos}
          loadError={loadError}
          onRetryLoad={() => void loadArchive()}
          onSelectPhoto={setSelectedPhoto}
          onDownload={handleDownloadPhoto}
          onRemove={handleDeletePhoto}
        />
      </main>

      <PhotoModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        onUpdateCaption={handleUpdateCaption}
        onDownload={handleDownloadPhoto}
        onDelete={handleDeletePhoto}
      />
    </div>
  );
}

export default App;
