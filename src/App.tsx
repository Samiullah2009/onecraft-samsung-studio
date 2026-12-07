import { useEffect, useState } from 'react';
import {
  LayoutGrid,
  Lock,
  Moon,
  RotateCcw,
  Sliders,
  Sun,
  Volume2,
} from 'lucide-react';
import { ExtrasLiteEditor } from './components/ExtrasLiteEditor';
import { LockScreenEditor } from './components/LockScreenEditor';
import { NavigationQuickBarEditor } from './components/NavigationQuickBarEditor';
import { PhonePreview } from './components/PhonePreview';
import { SoundHapticsEditor } from './components/SoundHapticsEditor';
import { DEFAULT_CONFIG } from './data/presets';
import {
  OneCraftConfig,
  PreviewSurface,
  QuickTileId,
  StudioSection,
} from './types/customization';

const STORAGE_KEY = 'onecraft_samsung_config_v1';
const THEME_KEY = 'onecraft_ui_theme';

function loadInitialConfig(): OneCraftConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<OneCraftConfig>;
    return {
      lockScreen: { ...DEFAULT_CONFIG.lockScreen, ...parsed.lockScreen },
      soundHaptics: { ...DEFAULT_CONFIG.soundHaptics, ...parsed.soundHaptics },
      navigation: {
        ...DEFAULT_CONFIG.navigation,
        ...parsed.navigation,
        quickBar: {
          ...DEFAULT_CONFIG.navigation.quickBar,
          ...parsed.navigation?.quickBar,
        },
      },
      extras: {
        ...DEFAULT_CONFIG.extras,
        ...parsed.extras,
        ecoEngine: {
          ...DEFAULT_CONFIG.extras.ecoEngine,
          ...parsed.extras?.ecoEngine,
        },
        aod: {
          ...DEFAULT_CONFIG.extras.aod,
          ...parsed.extras?.aod,
        },
        edgePanel: {
          ...DEFAULT_CONFIG.extras.edgePanel,
          ...parsed.extras?.edgePanel,
        },
      },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function App() {
  const [config, setConfig] = useState<OneCraftConfig>(loadInitialConfig);
  const [activeSection, setActiveSection] = useState<StudioSection>('lockscreen');
  const [previewSurface, setPreviewSurface] = useState<PreviewSurface>('lockscreen');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [isVibrating, setIsVibrating] = useState(false);
  const [activeAlert, setActiveAlert] = useState<{
    title: string;
    subtitle: string;
    type: 'call' | 'notification' | 'alarm';
  } | null>(null);
  const [applyBanner, setApplyBanner] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [isDark]);

  useEffect(() => {
    try {
      // Omit temporary blob object URLs so localStorage remains fast and lightweight
      const serializable: OneCraftConfig = {
        ...config,
        soundHaptics: {
          ...config.soundHaptics,
          ringtone: { ...config.soundHaptics.ringtone, customAudioUrl: undefined },
          notification: { ...config.soundHaptics.notification, customAudioUrl: undefined },
          alarm: { ...config.soundHaptics.alarm, customAudioUrl: undefined },
          rules: config.soundHaptics.rules.map((r) => ({ ...r, customAudioUrl: undefined })),
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore quota errors on constrained devices
    }
  }, [config]);

  const handleSectionSelect = (section: StudioSection) => {
    setActiveSection(section);
    if (section === 'lockscreen') setPreviewSurface('lockscreen');
    if (section === 'navigation') setPreviewSurface('quickbar');
    if (section === 'extras') setPreviewSurface('aod');
  };

  const handleToggleQuickTile = (id: QuickTileId) => {
    setConfig((prev) => {
      const nextTiles = prev.navigation.quickBar.tiles.map((t) =>
        t.id === id ? { ...t, active: !t.active } : t
      );
      const clicked = nextTiles.find((t) => t.id === id);
      let nextExtras = prev.extras;
      if (id === 'eco' && clicked) {
        nextExtras = {
          ...prev.extras,
          ecoEngine: {
            ...prev.extras.ecoEngine,
            enabled: clicked.active,
            fpsCap: clicked.active ? 15 : 60,
            disableBlur: clicked.active,
            oledTrueBlack: clicked.active,
          },
        };
      }
      if (id === 'darkmode' && clicked) {
        setIsDark(clicked.active);
      }
      return {
        ...prev,
        extras: nextExtras,
        navigation: {
          ...prev.navigation,
          quickBar: { ...prev.navigation.quickBar, tiles: nextTiles },
        },
      };
    });
  };

  const handleApplyProfile = () => {
    setApplyBanner('Profile saved locally for Samsung One UI');
    window.setTimeout(() => setApplyBanner(null), 2200);
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setApplyBanner('Restored default Samsung profile');
    window.setTimeout(() => setApplyBanner(null), 2000);
  };

  const navItems: Array<{ id: StudioSection; label: string; shortLabel: string; icon: typeof Lock }> = [
    { id: 'lockscreen', label: 'Lock Screen', shortLabel: 'Lock', icon: Lock },
    { id: 'sound', label: 'Sound & Haptics', shortLabel: 'Sound', icon: Volume2 },
    { id: 'navigation', label: 'Nav & Quick Bar', shortLabel: 'Nav Bar', icon: LayoutGrid },
    { id: 'extras', label: 'Extras & Lite', shortLabel: 'Extras', icon: Sliders },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSectionSelect('lockscreen');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            OneCraft
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSectionSelect(item.id)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-4 transition-colors ${
                    active
                      ? 'border-blue-600 text-slate-900 dark:border-blue-400 dark:text-white'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleApplyProfile}
              className="min-h-[38px] rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0 transition-colors"
            >
              Apply Profile
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main id="top" className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 md:pb-12">
        {/* Workspace Toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-zinc-800">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Samsung One UI Customization Studio
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-zinc-400">
              Lock screen clocks · Custom .mp3 ringtones · Gesture navigation · 1GB RAM Eco Mode
            </p>
          </div>

          <div className="flex items-center gap-2">
            {applyBanner && (
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {applyBanner}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              aria-label="Toggle studio dark mode"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span>{isDark ? 'Light UI' : 'Dark UI'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* 2-Column Studio Grid: Sticky Galaxy Preview + Active Customizer */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <aside className="lg:sticky lg:top-20 lg:col-span-5 xl:col-span-4">
            <PhonePreview
              config={config}
              surface={previewSurface}
              onSurfaceChange={setPreviewSurface}
              isVibrating={isVibrating}
              activeAlert={activeAlert}
              onDismissAlert={() => setActiveAlert(null)}
              onToggleQuickTile={handleToggleQuickTile}
            />
          </aside>

          <section className="lg:col-span-7 xl:col-span-8">
            {activeSection === 'lockscreen' && (
              <LockScreenEditor
                config={config.lockScreen}
                ecoEnabled={config.extras.ecoEngine.enabled}
                onChange={(nextLock) => setConfig({ ...config, lockScreen: nextLock })}
              />
            )}

            {activeSection === 'sound' && (
              <SoundHapticsEditor
                config={config.soundHaptics}
                onChange={(nextSound) => setConfig({ ...config, soundHaptics: nextSound })}
                onTriggerAlert={(alert) => {
                  setActiveAlert(alert);
                  setPreviewSurface('lockscreen');
                }}
                onVibrationStateChange={setIsVibrating}
              />
            )}

            {activeSection === 'navigation' && (
              <NavigationQuickBarEditor
                config={config.navigation}
                onChange={(nextNav) => setConfig({ ...config, navigation: nextNav })}
                onFocusQuickBar={() => setPreviewSurface('quickbar')}
              />
            )}

            {activeSection === 'extras' && (
              <ExtrasLiteEditor
                config={config.extras}
                fullConfig={config}
                onChange={(nextExtras) => setConfig({ ...config, extras: nextExtras })}
                onImportConfig={(imported) => {
                  setConfig(imported);
                  setApplyBanner('Imported custom Samsung profile');
                  window.setTimeout(() => setApplyBanner(null), 2000);
                }}
                onFocusAod={() => setPreviewSurface('aod')}
              />
            )}
          </section>
        </div>
      </main>

      {/* Mobile Bottom Thumb-Zone Tab Bar (<= 64px height) */}
      <nav
        aria-label="Mobile sections"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden dark:border-zinc-800 dark:bg-zinc-950/95"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSectionSelect(item.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium tracking-tight">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
