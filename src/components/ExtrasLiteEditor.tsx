import React, { useRef } from 'react';
import { BatteryCharging, Download, Smartphone, Upload } from 'lucide-react';
import { EDGE_TOOL_LABELS } from '../data/presets';
import { EdgeToolId, ExtrasConfig, OneCraftConfig } from '../types/customization';

interface ExtrasLiteEditorProps {
  config: ExtrasConfig;
  fullConfig: OneCraftConfig;
  onChange: (next: ExtrasConfig) => void;
  onImportConfig: (imported: OneCraftConfig) => void;
  onFocusAod: () => void;
}

const ALL_EDGE_TOOLS: EdgeToolId[] = [
  'screenshot',
  'clipboard',
  'calculator',
  'flashlight',
  'timer',
  'translate',
];

export const ExtrasLiteEditor: React.FC<ExtrasLiteEditorProps> = ({
  config,
  fullConfig,
  onChange,
  onImportConfig,
  onFocusAod,
}) => {
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const toggleEcoMaster = () => {
    const nextEnabled = !config.ecoEngine.enabled;
    onChange({
      ...config,
      ecoEngine: {
        ...config.ecoEngine,
        enabled: nextEnabled,
        fpsCap: nextEnabled ? 15 : 60,
        disableBlur: nextEnabled,
        oledTrueBlack: nextEnabled,
        reduceHaptics: nextEnabled,
      },
    });
  };

  const toggleEdgeTool = (id: EdgeToolId) => {
    const exists = config.edgePanel.pinnedTools.includes(id);
    const nextTools = exists
      ? config.edgePanel.pinnedTools.filter((t) => t !== id)
      : [...config.edgePanel.pinnedTools, id];
    onChange({
      ...config,
      edgePanel: { ...config.edgePanel, pinnedTools: nextTools },
    });
  };

  const handleExportPreset = () => {
    // Strip large temporary blob URLs when exporting portable JSON
    const portable = JSON.stringify(fullConfig, null, 2);
    const blob = new Blob([portable], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'onecraft-samsung-profile.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as OneCraftConfig;
        if (parsed && parsed.lockScreen && parsed.soundHaptics && parsed.navigation) {
          onImportConfig(parsed);
        }
      } catch {
        // Ignore malformed JSON silently
      }
    };
    reader.readAsText(file);
  };

  const estimatedRamMb = config.ecoEngine.enabled ? 18 : 34;
  const estimatedDrainPctHr = config.ecoEngine.enabled ? 0.6 : 1.4;

  return (
    <div className="space-y-8">
      {/* 1GB RAM / 1000mAh Eco Engine */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
              1GB RAM & 1000mAh Ultra-Light Engine
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Hardware-friendly guardrails for older or ultra-compact Galaxy phones
            </p>
          </div>
          <button
            type="button"
            onClick={toggleEcoMaster}
            className={`flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
              config.ecoEngine.enabled
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-900'
            }`}
          >
            <BatteryCharging className="h-4 w-4" />
            <span>{config.ecoEngine.enabled ? 'Eco Engine Active' : 'Enable 1000mAh Eco'}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Memory Footprint</div>
            <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-zinc-100">
              ~{estimatedRamMb} MB
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Render Cap</div>
            <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-zinc-100">
              {config.ecoEngine.fpsCap} FPS
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Est. Battery Use</div>
            <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-zinc-100">
              {estimatedDrainPctHr}%/hr
            </div>
          </div>
        </div>

        <div className="mt-3 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Wallpaper Frame Cap
            </span>
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-zinc-800">
              {([15, 30, 60] as const).map((fps) => (
                <button
                  key={fps}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      ecoEngine: { ...config.ecoEngine, fpsCap: fps },
                    })
                  }
                  className={`min-h-[32px] rounded-lg px-2.5 font-mono text-xs tabular-nums ${
                    config.ecoEngine.fpsCap === fps
                      ? 'bg-white font-semibold text-slate-900 shadow-sm dark:bg-zinc-700 dark:text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {fps}
                </button>
              ))}
            </div>
          </div>

          <label className="flex min-h-[40px] cursor-pointer items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Disable Expensive Blur Filters
            </span>
            <input
              type="checkbox"
              checked={config.ecoEngine.disableBlur}
              onChange={(e) =>
                onChange({
                  ...config,
                  ecoEngine: { ...config.ecoEngine, disableBlur: e.target.checked },
                })
              }
              className="h-4 w-4 rounded accent-blue-600"
            />
          </label>

          <label className="flex min-h-[40px] cursor-pointer items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              True-Black OLED Home Canvas
            </span>
            <input
              type="checkbox"
              checked={config.ecoEngine.oledTrueBlack}
              onChange={(e) =>
                onChange({
                  ...config,
                  ecoEngine: { ...config.ecoEngine, oledTrueBlack: e.target.checked },
                })
              }
              className="h-4 w-4 rounded accent-blue-600"
            />
          </label>

          <label className="flex min-h-[40px] cursor-pointer items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
              Shorten Haptic Motor Duty
            </span>
            <input
              type="checkbox"
              checked={config.ecoEngine.reduceHaptics}
              onChange={(e) =>
                onChange({
                  ...config,
                  ecoEngine: { ...config.ecoEngine, reduceHaptics: e.target.checked },
                })
              }
              className="h-4 w-4 rounded accent-blue-600"
            />
          </label>
        </div>
      </section>

      {/* Edge Panel & Always-On Display */}
      <section className="grid gap-6 border-t border-slate-200 pt-7 sm:grid-cols-2 dark:border-zinc-800">
        {/* Edge Panel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
              One-Handed Edge Panel
            </h3>
            <input
              type="checkbox"
              checked={config.edgePanel.enabled}
              onChange={(e) =>
                onChange({
                  ...config,
                  edgePanel: { ...config.edgePanel, enabled: e.target.checked },
                })
              }
              className="h-4 w-4 rounded accent-blue-600"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600 dark:text-zinc-400">Handle Position</span>
              <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-zinc-800">
                {(['left', 'right'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        edgePanel: { ...config.edgePanel, side },
                      })
                    }
                    className={`min-h-[32px] rounded-lg px-3 text-xs font-medium capitalize ${
                      config.edgePanel.side === side
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-700 dark:text-white'
                        : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    {side}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-zinc-400">
                <span>Handle Height</span>
                <span className="font-mono tabular-nums">{config.edgePanel.handleHeight}px</span>
              </div>
              <input
                type="range"
                min={64}
                max={160}
                value={config.edgePanel.handleHeight}
                onChange={(e) =>
                  onChange({
                    ...config,
                    edgePanel: { ...config.edgePanel, handleHeight: Number(e.target.value) },
                  })
                }
                className="h-2 w-full cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="mb-2 text-xs font-medium text-slate-700 dark:text-zinc-300">
                Pinned Quick Tools
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ALL_EDGE_TOOLS.map((toolId) => {
                  const active = config.edgePanel.pinnedTools.includes(toolId);
                  return (
                    <button
                      key={toolId}
                      type="button"
                      onClick={() => toggleEdgeTool(toolId)}
                      className={`min-h-[36px] rounded-xl border px-2.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                          : 'border-slate-200 text-slate-600 dark:border-zinc-700 dark:text-zinc-400'
                      }`}
                    >
                      {EDGE_TOOL_LABELS[toolId]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Always-On Display */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
              Always-On Display
            </h3>
            <button
              type="button"
              onClick={onFocusAod}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Preview AOD
            </button>
          </div>

          <div className="space-y-3">
            <label className="flex min-h-[36px] cursor-pointer items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                Enable Always-On Display
              </span>
              <input
                type="checkbox"
                checked={config.aod.enabled}
                onChange={(e) =>
                  onChange({ ...config, aod: { ...config.aod, enabled: e.target.checked } })
                }
                className="h-4 w-4 rounded accent-blue-600"
              />
            </label>

            <label className="flex min-h-[36px] cursor-pointer items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                Burn-In Safe Pixel Shift
              </span>
              <input
                type="checkbox"
                checked={config.aod.pixelShift}
                onChange={(e) =>
                  onChange({ ...config, aod: { ...config.aod, pixelShift: e.target.checked } })
                }
                className="h-4 w-4 rounded accent-blue-600"
              />
            </label>

            <label className="flex min-h-[36px] cursor-pointer items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                Charging Ring Indicator
              </span>
              <input
                type="checkbox"
                checked={config.aod.showChargingRing}
                onChange={(e) =>
                  onChange({
                    ...config,
                    aod: { ...config.aod, showChargingRing: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded accent-blue-600"
              />
            </label>

            <div>
              <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-zinc-400">
                <span>OLED Dim Brightness</span>
                <span className="font-mono tabular-nums">{config.aod.brightness}%</span>
              </div>
              <input
                type="range"
                min={25}
                max={100}
                value={config.aod.brightness}
                onChange={(e) =>
                  onChange({
                    ...config,
                    aod: { ...config.aod, brightness: Number(e.target.value) },
                  })
                }
                className="h-2 w-full cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Smart Routines */}
      <section className="border-t border-slate-200 pt-7 dark:border-zinc-800">
        <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-zinc-100">
          Automated Battery & Focus Routines
        </h2>
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {config.routines.map((routine) => (
            <label
              key={routine.id}
              className="flex min-h-[60px] cursor-pointer items-center justify-between gap-4 px-4 py-3"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {routine.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  {routine.trigger} → {routine.action}
                </div>
              </div>
              <input
                type="checkbox"
                checked={routine.enabled}
                onChange={() =>
                  onChange({
                    ...config,
                    routines: config.routines.map((r) =>
                      r.id === routine.id ? { ...r, enabled: !r.enabled } : r
                    ),
                  })
                }
                className="h-4 w-4 shrink-0 rounded accent-blue-600"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Profile Export & Signed APK GitHub Actions Info */}
      <section className="border-t border-slate-200 pt-7 dark:border-zinc-800">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-zinc-100">
                <Smartphone className="h-4 w-4 text-blue-600" />
                <span>Profile Backup & Signed Android APK Workflow</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                Export your Samsung preset as a lightweight JSON backup, or build a signed
                Android <code className="font-mono">.apk</code> using the included{' '}
                <code className="font-mono">.github/workflows/build-signed-apk.yml</code>{' '}
                pipeline with your repository keystore secrets.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportPreset}
                className="flex min-h-[42px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-900"
              >
                <Download className="h-4 w-4" />
                <span>Export Preset JSON</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Upload className="h-4 w-4" />
                <span>Import JSON</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={(e) => handleImportFile(e.target.files?.[0])}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
