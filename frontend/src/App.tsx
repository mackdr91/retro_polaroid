/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Root React component orchestrating the pitch-black mobile-first retro studio.
 */

import { useEffect, useRef, useState } from 'react';
import { ControlDeck } from './components/ControlDeck';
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
  const [isDeveloping, setIsDeveloping] = useState(false);
  const photosRef = useRef<StudioPhoto[]>([]);
  photosRef.current = photos;

  useEffect(() => {
    return () => {
      for (const photo of photosRef.current) {
        if (photo.imageUrl.startsWith('blob:')) {
          URL.revokeObjectURL(photo.imageUrl);
        }
      }
    };
  }, []);

  const handleDevelop = (blob: Blob) => {
    setIsDeveloping(true);
    try {
      const objectUrl = URL.createObjectURL(blob);
      const nextPhoto: StudioPhoto = {
        id: crypto.randomUUID(),
        imageUrl: objectUrl,
        frameType: settings.frameType,
        filterType: settings.filterType,
        caption: settings.caption.trim() || null,
        dateStamp: settings.showDateStamp ? settings.dateStamp.trim() || null : null,
        createdAt: new Date().toISOString(),
      };
      setPhotos((prev) => [nextPhoto, ...prev]);
    } finally {
      setIsDeveloping(false);
    }
  };

  const handleDownloadPhoto = (photo: StudioPhoto) => {
    const link = document.createElement('a');
    link.href = photo.imageUrl;
    link.download = `retroshot-${photo.id.slice(0, 8)}.png`;
    link.click();
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target && target.imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(target.imageUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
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
          onDownload={handleDownloadPhoto}
          onRemove={handleRemovePhoto}
        />
      </main>
    </div>
  );
}

export default App;
