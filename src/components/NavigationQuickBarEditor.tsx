import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { NavigationConfig, QuickTileId } from '../types/customization';

interface NavigationQuickBarEditorProps {
  config: NavigationConfig;
  onChange: (next: NavigationConfig) => void;
  onFocusQuickBar: () => void;
}

const ACCENT_SWATCHES = [
  { label: 'One UI Blue', value: '#2563eb' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Slate Ink', value: '#334155' },
  { label: 'Amber Gold', value: '#d97706' },
  { label: 'Rose Coral', value: '#e11d48' },
];

export const NavigationQuickBarEditor: React.FC<NavigationQuickBarEditorProps> = ({
  config,
  onChange,
  onFocusQuickBar,
}) => {
  const toggleTileEnabled = (id: QuickTileId) => {
    onChange({
      ...config,
      quickBar: {
        ...config.quickBar,
        tiles: config.quickBar.tiles.map((t) =>
          t.id === id ? { ...t, enabled: !t.enabled } : t
        ),
      },
    });
  };

  const moveTile = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= config.quickBar.tiles.length) return;
    const copy = [...config.quickBar.tiles];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange({
      ...config,
      quickBar: { ...config.quickBar, tiles: copy },
    });
  };

  return (
    <div className="space-y-8">
      {/* Navigation Bar Mode & Gestures */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
            Navigation Bar & Gestures
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Zero-lag touch geometry
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              {
                id: 'gestures',
                title: 'Swipe Gestures',
                desc: 'Bottom pill + side edge back swipe',
              },
              {
                id: 'buttons',
                title: '3-Button Bar',
                desc: 'Classic Samsung tactile navigation',
              },
              {
                id: 'immersive',
                title: 'Immersive Hidden',
                desc: 'Full-screen canvas without bar',
              },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onChange({ ...config, mode: mode.id })}
              className={`min-h-[76px] rounded-2xl border p-3.5 text-left transition-colors ${
                config.mode === mode.id
                  ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/35'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900'
              }`}
            >
              <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {mode.title}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                {mode.desc}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
          {config.mode === 'buttons' && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400">
                  Button Order
                </label>
                <select
                  value={config.buttonOrder}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      buttonOrder: e.target.value as NavigationConfig['buttonOrder'],
                    })
                  }
                  className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  <option value="recents-home-back">Recents · Home · Back (Samsung)</option>
                  <option value="back-home-recents">Back · Home · Recents (Stock)</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400">
                  Icon Geometry
                </label>
                <select
                  value={config.iconStyle}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      iconStyle: e.target.value as NavigationConfig['iconStyle'],
                    })
                  }
                  className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  <option value="oneui">One UI Soft</option>
                  <option value="minimal-line">Minimal Line</option>
                  <option value="geometric">Geometric Shapes</option>
                </select>
              </div>
            </>
          )}

          {config.mode === 'gestures' && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Show Gesture Hint Pill
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...config, gestureHintVisible: !config.gestureHintVisible })
                  }
                  className={`min-h-[36px] rounded-xl px-3.5 text-xs font-medium ${
                    config.gestureHintVisible
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {config.gestureHintVisible ? 'Visible' : 'Hidden'}
                </button>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-zinc-300">
                  <span>Side Back Sensitivity</span>
                  <span className="font-mono tabular-nums">Level {config.gestureSensitivity}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  value={config.gestureSensitivity}
                  onChange={(e) =>
                    onChange({ ...config, gestureSensitivity: Number(e.target.value) })
                  }
                  className="h-2 w-full cursor-pointer accent-blue-600"
                />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-zinc-300">
              <span>Navigation Bar Height</span>
              <span className="font-mono tabular-nums">{config.barHeight}px</span>
            </div>
            <input
              type="range"
              min={36}
              max={56}
              value={config.barHeight}
              onChange={(e) => onChange({ ...config, barHeight: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </section>

      {/* Quick Bar / Quick Settings Shade */}
      <section className="border-t border-slate-200 pt-7 dark:border-zinc-800">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
              Quick Bar & Shade Tiles
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Customize column grid, accent color, and tile priority
            </p>
          </div>
          <button
            type="button"
            onClick={onFocusQuickBar}
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            Preview Quick Bar
          </button>
        </div>

        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Grid Columns
            </span>
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-zinc-800">
              {([3, 4] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      quickBar: { ...config.quickBar, columns: cols },
                    })
                  }
                  className={`min-h-[34px] rounded-lg px-3 text-xs font-medium tabular-nums ${
                    config.quickBar.columns === cols
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-700 dark:text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {cols} Cols
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Tile Accent
            </span>
            <div className="flex items-center gap-2">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  aria-label={swatch.label}
                  onClick={() =>
                    onChange({
                      ...config,
                      quickBar: { ...config.quickBar, accentColor: swatch.value },
                    })
                  }
                  className={`h-7 w-7 rounded-full transition-transform ${
                    config.quickBar.accentColor === swatch.value
                      ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-zinc-900'
                      : ''
                  }`}
                  style={{ backgroundColor: swatch.value }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Backdrop Blur
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  quickBar: {
                    ...config.quickBar,
                    blurEnabled: !config.quickBar.blurEnabled,
                  },
                })
              }
              className={`min-h-[36px] rounded-xl px-3.5 text-xs font-medium ${
                config.quickBar.blurEnabled
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
              }`}
            >
              {config.quickBar.blurEnabled ? 'Blur On' : 'Off (Battery Saver)'}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Tile Spacing
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  quickBar: {
                    ...config.quickBar,
                    compactMode: !config.quickBar.compactMode,
                  },
                })
              }
              className={`min-h-[36px] rounded-xl px-3.5 text-xs font-medium ${
                config.quickBar.compactMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300'
              }`}
            >
              {config.quickBar.compactMode ? 'Compact' : 'Standard'}
            </button>
          </div>
        </div>

        {/* Tile Reorder List */}
        <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {config.quickBar.tiles.map((tile, index) => (
            <div
              key={tile.id}
              className="flex min-h-[52px] items-center justify-between gap-3 px-4 py-2"
            >
              <label className="flex flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={tile.enabled}
                  onChange={() => toggleTileEnabled(tile.id)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                <span className="text-sm font-medium text-slate-800 dark:text-zinc-200">
                  {tile.label}
                </span>
              </label>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveTile(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${tile.label} up`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveTile(index, 1)}
                  disabled={index === config.quickBar.tiles.length - 1}
                  aria-label={`Move ${tile.label} down`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
