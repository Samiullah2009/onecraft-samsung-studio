import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import {
  CLOCK_COLORS,
  CLOCK_STYLES,
  SHORTCUT_OPTIONS,
  WALLPAPER_OPTIONS,
} from '../data/presets';
import { LockScreenConfig, ShortcutId, WidgetId } from '../types/customization';

interface LockScreenEditorProps {
  config: LockScreenConfig;
  ecoEnabled: boolean;
  onChange: (next: LockScreenConfig) => void;
}

export const LockScreenEditor: React.FC<LockScreenEditorProps> = ({
  config,
  ecoEnabled,
  onChange,
}) => {
  const toggleWidget = (id: WidgetId) => {
    onChange({
      ...config,
      widgets: config.widgets.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w)),
    });
  };

  const moveWidget = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= config.widgets.length) return;
    const copy = [...config.widgets];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange({ ...config, widgets: copy });
  };

  return (
    <div className="space-y-8">
      {/* Clock Styles */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
            Clock Typography
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            6 One UI clock styles
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CLOCK_STYLES.map((style) => {
            const active = config.clockStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onChange({ ...config, clockStyle: style.id })}
                className={`min-h-[76px] rounded-2xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/35'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {style.name}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                  {style.description}
                </div>
              </button>
            );
          })}
        </div>

        {/* Clock Controls */}
        <div className="mt-4 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-zinc-300">
              <span>Clock Scale</span>
              <span className="font-mono tabular-nums">{Math.round(config.clockScale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.18}
              step={0.01}
              value={config.clockScale}
              onChange={(e) => onChange({ ...config, clockScale: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer accent-blue-600"
            />
          </div>

          <div>
            <div className="mb-2 text-xs font-medium text-slate-700 dark:text-zinc-300">
              Clock Tint
            </div>
            <div className="flex items-center gap-2.5">
              {CLOCK_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => onChange({ ...config, clockColor: c.value })}
                  aria-label={c.label}
                  className={`h-8 w-8 rounded-full border transition-transform ${
                    config.clockColor === c.value
                      ? 'scale-110 ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-zinc-900'
                      : 'border-slate-300 dark:border-zinc-700'
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Alignment
            </span>
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-zinc-800">
              {(['center', 'left'] as const).map((align) => (
                <button
                  key={align}
                  type="button"
                  onClick={() => onChange({ ...config, clockAlign: align })}
                  className={`min-h-[34px] rounded-lg px-3 text-xs font-medium capitalize ${
                    config.clockAlign === align
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-700 dark:text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {align}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Date & Seconds
            </span>
            <div className="flex items-center gap-2">
              <select
                value={config.dateFormat}
                onChange={(e) =>
                  onChange({
                    ...config,
                    dateFormat: e.target.value as LockScreenConfig['dateFormat'],
                  })
                }
                className="min-h-[36px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              >
                <option value="full">Full Date</option>
                <option value="short">Short Date</option>
                <option value="minimal">Minimal</option>
              </select>
              <button
                type="button"
                onClick={() => onChange({ ...config, showSeconds: !config.showSeconds })}
                className={`min-h-[36px] rounded-xl px-3 text-xs font-medium ${
                  config.showSeconds
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                {config.showSeconds ? 'Sec On' : 'Sec Off'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Wallpapers (Static Flagship + Dynamic Live Canvas) */}
      <section className="border-t border-slate-200 pt-7 dark:border-zinc-800">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
            Static & Dynamic Live Wallpapers
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            {ecoEnabled
              ? 'Eco Engine active · Live canvas throttled to static'
              : 'Low-memory canvas · Auto-pauses when screen sleeps'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {WALLPAPER_OPTIONS.map((wp) => {
            const active = config.wallpaperId === wp.id;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...config,
                    wallpaperId: wp.id,
                    wallpaperType: wp.type,
                  })
                }
                className={`group overflow-hidden rounded-2xl border text-left transition-colors ${
                  active
                    ? 'border-blue-600 ring-2 ring-blue-600/20 dark:border-blue-500'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900'
                }`}
              >
                <div className="relative h-28 w-full overflow-hidden bg-zinc-900">
                  {wp.imageUrl ? (
                    <img
                      src={wp.imageUrl}
                      alt={wp.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="h-full w-full"
                      style={{
                        background: `radial-gradient(circle at 30% 35%, ${wp.accentPreview}, #090d16 75%)`,
                      }}
                    />
                  )}
                </div>
                <div className="p-2.5">
                  <div className="truncate text-xs font-semibold text-slate-900 dark:text-zinc-100">
                    {wp.name}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-zinc-400">
                    {wp.type === 'live' ? 'Live' : 'Static'} · {wp.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-zinc-300">
              <span>Contrast Dimming</span>
              <span className="font-mono tabular-nums">{config.wallpaperDim}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={55}
              value={config.wallpaperDim}
              onChange={(e) => onChange({ ...config, wallpaperDim: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer accent-blue-600"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Live Motion Pace
            </span>
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-zinc-800">
              {(
                [
                  { id: 'normal', label: 'Smooth' },
                  { id: 'calm', label: 'Calm' },
                  { id: 'eco-paused', label: 'Static' },
                ] as const
              ).map((spd) => (
                <button
                  key={spd.id}
                  type="button"
                  onClick={() => onChange({ ...config, liveAnimationSpeed: spd.id })}
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-medium ${
                    config.liveAnimationSpeed === spd.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-700 dark:text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {spd.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Lock Screen Widgets & Bottom Shortcuts */}
      <section className="border-t border-slate-200 pt-7 dark:border-zinc-800">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
            Lock Screen Widgets & Shortcuts
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Toggle or reorder
          </span>
        </div>

        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {config.widgets.map((widget, index) => (
            <div
              key={widget.id}
              className="flex min-h-[54px] items-center justify-between gap-3 px-4 py-2.5"
            >
              <label className="flex flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={widget.enabled}
                  onChange={() => toggleWidget(widget.id)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                <span className="text-sm font-medium text-slate-800 dark:text-zinc-200">
                  {widget.label}
                </span>
              </label>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveWidget(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${widget.label} up`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveWidget(index, 1)}
                  disabled={index === config.widgets.length - 1}
                  aria-label={`Move ${widget.label} down`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400">
              Lock Memo Text
            </label>
            <input
              type="text"
              maxLength={48}
              value={config.customNoteText}
              onChange={(e) => onChange({ ...config, customNoteText: e.target.value })}
              className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="Write a quick reminder"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400">
              Left Corner Shortcut
            </label>
            <select
              value={config.shortcuts.left}
              onChange={(e) =>
                onChange({
                  ...config,
                  shortcuts: { ...config.shortcuts, left: e.target.value as ShortcutId },
                })
              }
              className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            >
              {SHORTCUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400">
              Right Corner Shortcut
            </label>
            <select
              value={config.shortcuts.right}
              onChange={(e) =>
                onChange({
                  ...config,
                  shortcuts: { ...config.shortcuts, right: e.target.value as ShortcutId },
                })
              }
              className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            >
              {SHORTCUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </div>
  );
};
