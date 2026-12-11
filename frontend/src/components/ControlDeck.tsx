/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Studio control deck for selecting 90s frames, film filters, date stamps, and captions.
 */

import { Film, Frame, Sparkles } from 'lucide-react';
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
      className="flex flex-col gap-5 rounded-2xl border border-studio-border bg-studio-panel p-5 shadow-xl"
    >
      {/* Frame Style Selector */}
      <section>
        <div className="mb-2.5 flex items-center gap-2">
          <Frame className="h-4 w-4 text-studio-amber" aria-hidden="true" />
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-studio-muted">
            90s Frame Stock
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
          {FRAME_DEFINITIONS.map((frame) => {
            const selected = settings.frameType === frame.id;
            return (
              <button
                key={frame.id}
                type="button"
                aria-pressed={selected}
                onClick={() => updateFrame(frame.id)}
                className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition ${
                  selected
                    ? 'border-studio-amber bg-studio-amber/10 text-studio-cream'
                    : 'border-studio-border bg-studio-bg/70 text-studio-muted hover:border-studio-muted/50 hover:text-studio-cream'
                }`}
              >
                <span className="text-sm font-semibold">{frame.label}</span>
                <span className="text-xs opacity-75">{frame.subtitle}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Film Filter Selector */}
      <section>
        <div className="mb-2.5 flex items-center gap-2">
          <Film className="h-4 w-4 text-studio-amber" aria-hidden="true" />
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-studio-muted">
            Film Emulsion
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {FILTER_DEFINITIONS.map((filter) => {
            const selected = settings.filterType === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={selected}
                onClick={() => updateFilter(filter.id)}
                className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition ${
                  selected
                    ? 'border-studio-amber bg-studio-amber/10 text-studio-cream'
                    : 'border-studio-border bg-studio-bg/70 text-studio-muted hover:border-studio-muted/50 hover:text-studio-cream'
                }`}
              >
                <span className="text-xs font-semibold">{filter.label}</span>
                <span className="font-mono text-[10px] tracking-wider opacity-70">
                  {filter.filmStock}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Caption & Date Stamp */}
      <section className="flex flex-col gap-4 border-t border-studio-border pt-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-studio-amber" aria-hidden="true" />
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-studio-muted">
            Imprint &amp; Caption
          </h2>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="photo-caption" className="text-xs font-medium text-studio-cream">
              Frame Caption
            </label>
            <span className="font-mono text-[11px] text-studio-muted">
              {settings.caption.length}/200
            </span>
          </div>
          <input
            id="photo-caption"
            type="text"
            maxLength={200}
            value={settings.caption}
            onChange={(e) => onChange({ ...settings, caption: e.target.value })}
            placeholder="Summer nights '96..."
            className="w-full rounded-lg border border-studio-border bg-studio-bg px-3 py-2 text-sm text-studio-cream placeholder:text-studio-muted/50"
          />
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl border border-studio-border bg-studio-bg/60 p-3">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="toggle-date-stamp"
              className="cursor-pointer text-xs font-medium text-studio-cream"
            >
              Quartz LED Date Stamp
            </label>
            <input
              id="toggle-date-stamp"
              type="checkbox"
              checked={settings.showDateStamp}
              onChange={(e) => onChange({ ...settings, showDateStamp: e.target.checked })}
              className="h-4 w-4 accent-[#FF7A2F]"
            />
          </div>

          {settings.showDateStamp && (
            <div>
              <label
                htmlFor="date-stamp-input"
                className="mb-1 block font-mono text-[11px] text-studio-muted"
              >
                Stamp Text
              </label>
              <input
                id="date-stamp-input"
                type="text"
                maxLength={24}
                value={settings.dateStamp}
                onChange={(e) => onChange({ ...settings, dateStamp: e.target.value })}
                className="w-full rounded-md border border-studio-border bg-studio-panel px-2.5 py-1.5 font-mono text-xs text-studio-amber"
              />
            </div>
          )}
        </div>
      </section>
    </aside>
  );
}
