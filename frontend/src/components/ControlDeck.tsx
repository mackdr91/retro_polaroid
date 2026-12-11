/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Clean-line mobile-first control deck with horizontal swipe strips and Playfair labels.
 */

import type { FilterType, FrameType, StudioSettings } from '../types/studio';
import { FILTER_DEFINITIONS, FRAME_DEFINITIONS } from '../utils/filters';

interface ControlDeckProps {
  settings: StudioSettings;
  onChange: (next: StudioSettings) => void;
}

export function ControlDeck({ settings, onChange }: ControlDeckProps) {
  const updateFrame = (frameType: FrameType) => {
    onChange({ ...settings, frameType });
  };

  const updateFilter = (filterType: FilterType) => {
    onChange({ ...settings, filterType });
  };

  return (
    <aside
      aria-label="Film and frame controls"
      className="flex flex-col gap-6 border border-studio-border bg-studio-panel p-4 sm:p-6"
    >
      {/* Frame Style Selector: Horizontal swipe on mobile, crisp vertical stack on desktop */}
      <section>
        <div className="mb-3 flex items-baseline justify-between border-b border-studio-border pb-2">
          <h2 className="font-serif text-base font-medium italic text-studio-cream">
            Frame Stock
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
            01 / Format
          </span>
        </div>

        <div
          role="region"
          aria-label="Frame styles"
          tabIndex={0}
          className="no-scrollbar flex snap-x gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-1 lg:overflow-visible"
        >
          {FRAME_DEFINITIONS.map((frame) => {
            const selected = settings.frameType === frame.id;
            return (
              <button
                key={frame.id}
                type="button"
                aria-pressed={selected}
                onClick={() => updateFrame(frame.id)}
                className={`flex min-w-[155px] shrink-0 snap-start flex-col items-start border px-3.5 py-2.5 text-left transition lg:min-w-0 ${
                  selected
                    ? 'border-studio-cream bg-white/[0.05] text-studio-cream'
                    : 'border-studio-border bg-black text-studio-muted hover:border-studio-muted/60 hover:text-studio-cream'
                }`}
              >
                <span className="font-serif text-sm font-semibold">{frame.label}</span>
                <span className="mt-0.5 text-[11px] opacity-75">{frame.subtitle}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Film Filter Selector: Horizontal swipe on mobile, 2-col architectural grid on desktop */}
      <section>
        <div className="mb-3 flex items-baseline justify-between border-b border-studio-border pb-2">
          <h2 className="font-serif text-base font-medium italic text-studio-cream">
            Film Emulsion
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
            02 / Tone
          </span>
        </div>

        <div
          role="region"
          aria-label="Film filters"
          tabIndex={0}
          className="no-scrollbar flex snap-x gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible"
        >
          {FILTER_DEFINITIONS.map((filter) => {
            const selected = settings.filterType === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={selected}
                onClick={() => updateFilter(filter.id)}
                className={`flex min-w-[128px] shrink-0 snap-start flex-col items-start border px-3 py-2 text-left transition lg:min-w-0 ${
                  selected
                    ? 'border-studio-amber bg-studio-amber/10 text-studio-cream'
                    : 'border-studio-border bg-black text-studio-muted hover:border-studio-muted/60 hover:text-studio-cream'
                }`}
              >
                <span className="text-xs font-semibold">{filter.label}</span>
                <span className="mt-0.5 font-mono text-[9px] tracking-[0.12em] opacity-70">
                  {filter.filmStock}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Caption & Date Stamp */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between border-b border-studio-border pb-2">
          <h2 className="font-serif text-base font-medium italic text-studio-cream">
            Imprint &amp; Notes
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
            03 / Stamp
          </span>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="photo-caption" className="text-xs font-medium text-studio-cream">
              Frame Caption
            </label>
            <span className="font-mono text-[10px] text-studio-muted">
              {settings.caption.length}/200
            </span>
          </div>
          <input
            id="photo-caption"
            type="text"
            maxLength={200}
            value={settings.caption}
            onChange={(e) => onChange({ ...settings, caption: e.target.value })}
            placeholder="Midnight on Mercer St..."
            className="w-full border-b border-studio-border bg-black px-2 py-2 font-serif text-sm italic text-studio-cream placeholder:text-studio-muted/45 focus:border-studio-amber focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2.5 border border-studio-border bg-black p-3">
          <label
            htmlFor="toggle-date-stamp"
            className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3"
          >
            <span className="text-xs font-medium text-studio-cream">Quartz LED Date Stamp</span>
            <input
              id="toggle-date-stamp"
              type="checkbox"
              checked={settings.showDateStamp}
              onChange={(e) => onChange({ ...settings, showDateStamp: e.target.checked })}
              className="h-4 w-4 accent-[#E8823A]"
            />
          </label>

          {settings.showDateStamp && (
            <div className="border-t border-studio-border pt-2.5">
              <label
                htmlFor="date-stamp-input"
                className="mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted"
              >
                Stamp Text
              </label>
              <input
                id="date-stamp-input"
                type="text"
                maxLength={24}
                value={settings.dateStamp}
                onChange={(e) => onChange({ ...settings, dateStamp: e.target.value })}
                className="w-full border border-studio-border bg-studio-panel px-2.5 py-1.5 font-mono text-xs text-studio-amber"
              />
            </div>
          )}
        </div>
      </section>
    </aside>
  );
}
