import React, { useEffect, useRef, useState } from 'react';
import {
  AlarmClock,
  BatteryCharging,
  Bluetooth,
  Calculator,
  Camera,
  ChevronLeft,
  Clipboard,
  Flashlight,
  Footprints,
  Home,
  Menu,
  Moon,
  Pause,
  Phone,
  Play,
  QrCode,
  RotateCw,
  Scissors,
  SlidersHorizontal,
  StickyNote,
  SunMedium,
  Timer,
  Volume2,
  Wifi,
  Zap,
} from 'lucide-react';
import { EDGE_TOOL_LABELS, WALLPAPER_OPTIONS } from '../data/presets';
import {
  EdgeToolId,
  OneCraftConfig,
  PreviewSurface,
  QuickTileId,
  ShortcutId,
} from '../types/customization';
import { LiveWallpaperCanvas } from './LiveWallpaperCanvas';

interface PhonePreviewProps {
  config: OneCraftConfig;
  surface: PreviewSurface;
  onSurfaceChange: (s: PreviewSurface) => void;
  isVibrating: boolean;
  activeAlert: { title: string; subtitle: string; type: 'call' | 'notification' | 'alarm' } | null;
  onDismissAlert: () => void;
  onToggleQuickTile: (id: QuickTileId) => void;
}

function ShortcutIcon({ id, className }: { id: ShortcutId; className?: string }) {
  switch (id) {
    case 'camera':
      return <Camera className={className} />;
    case 'torch':
      return <Flashlight className={className} />;
    case 'phone':
      return <Phone className={className} />;
    case 'voice':
      return <Volume2 className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'qr':
      return <QrCode className={className} />;
  }
}

function QuickTileIcon({ id, className }: { id: QuickTileId; className?: string }) {
  switch (id) {
    case 'wifi':
      return <Wifi className={className} />;
    case 'bluetooth':
      return <Bluetooth className={className} />;
    case 'sound':
      return <Volume2 className={className} />;
    case 'torch':
      return <Flashlight className={className} />;
    case 'eco':
      return <Zap className={className} />;
    case 'hotspot':
      return <SlidersHorizontal className={className} />;
    case 'darkmode':
      return <Moon className={className} />;
    case 'rotate':
      return <RotateCw className={className} />;
  }
}

function EdgeToolIcon({ id, className }: { id: EdgeToolId; className?: string }) {
  switch (id) {
    case 'screenshot':
      return <Scissors className={className} />;
    case 'clipboard':
      return <Clipboard className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'flashlight':
      return <Flashlight className={className} />;
    case 'timer':
      return <Timer className={className} />;
    case 'translate':
      return <StickyNote className={className} />;
  }
}

export const PhonePreview: React.FC<PhonePreviewProps> = ({
  config,
  surface,
  onSurfaceChange,
  isVibrating,
  activeAlert,
  onDismissAlert,
  onToggleQuickTile,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [mediaPlaying, setMediaPlaying] = useState(false);
  const [edgeOpen, setEdgeOpen] = useState(false);
  const [gestureFeedback, setGestureFeedback] = useState<string | null>(null);
  const [dragY, setDragY] = useState(0);
  const [touchPoint, setTouchPoint] = useState<{ x: number; y: number; id: number } | null>(null);
  const dragStartRef = useRef<number | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);

  const { lockScreen, navigation, extras } = config;
  const ecoActive = extras.ecoEngine.enabled;

  useEffect(() => {
    const intervalMs = lockScreen.showSeconds ? 1000 : 15000;
    const timer = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(timer);
  }, [lockScreen.showSeconds]);

  const showToast = (msg: string) => {
    setGestureFeedback(msg);
    window.setTimeout(() => setGestureFeedback(null), 1300);
  };

  const selectedWallpaper =
    WALLPAPER_OPTIONS.find((w) => w.id === lockScreen.wallpaperId) ?? WALLPAPER_OPTIONS[0];

  const hours24 = now.getHours();
  const hours12 = hours24 % 12 || 12;
  const hh = String(hours12).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  const dateText =
    lockScreen.dateFormat === 'minimal'
      ? now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
      : lockScreen.dateFormat === 'short'
        ? now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
        : now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = e.clientY;
    if (screenRef.current) {
      const rect = screenRef.current.getBoundingClientRect();
      setTouchPoint({
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        id: Date.now(),
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    const delta = e.clientY - dragStartRef.current;
    if (surface === 'lockscreen' && delta < 0) {
      setDragY(Math.max(-90, delta));
    } else if (surface === 'home' && delta > 0) {
      setDragY(Math.min(90, delta));
    }
  };

  const handlePointerUp = () => {
    if (surface === 'lockscreen' && dragY <= -48) {
      onSurfaceChange('home');
      showToast('Unlocked via swipe gesture');
    } else if (surface === 'home' && dragY >= 45) {
      onSurfaceChange('quickbar');
      showToast('Quick panel opened');
    }
    dragStartRef.current = null;
    setDragY(0);
  };

  const renderClock = (isAod = false) => {
    const color = isAod ? '#e2e8f0' : lockScreen.clockColor;
    const alignClass =
      lockScreen.clockAlign === 'left' ? 'items-start text-left' : 'items-center text-center';

    const scaleStyle = {
      transform: `scale(${lockScreen.clockScale})`,
      transformOrigin: lockScreen.clockAlign === 'left' ? 'left center' : 'center center',
      color,
    };

    if (lockScreen.clockStyle === 'analog-minimal') {
      const minuteDeg = now.getMinutes() * 6;
      const hourDeg = (hours12 % 12) * 30 + now.getMinutes() * 0.5;
      return (
        <div className={`flex flex-col ${alignClass}`} style={scaleStyle}>
          <svg
            viewBox="0 0 100 100"
            className="h-24 w-24"
            aria-label={`Analog clock ${hh}:${mm}`}
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="rgba(15,23,42,0.22)"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="50"
                y1="9"
                x2="50"
                y2={deg % 90 === 0 ? '15' : '12'}
                stroke="currentColor"
                strokeOpacity={deg % 90 === 0 ? '0.9' : '0.4'}
                strokeWidth={deg % 90 === 0 ? '2' : '1'}
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
            <line
              x1="50"
              y1="50"
              x2="50"
              y2="27"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              transform={`rotate(${hourDeg} 50 50)`}
            />
            <line
              x1="50"
              y1="50"
              x2="50"
              y2="17"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${minuteDeg} 50 50)`}
            />
            <circle cx="50" cy="50" r="3" fill="currentColor" />
          </svg>
          <span className="mt-1.5 text-xs font-medium opacity-85">{dateText}</span>
        </div>
      );
    }

    if (lockScreen.clockStyle === 'split-mono') {
      return (
        <div className={`flex flex-col ${alignClass}`} style={scaleStyle}>
          <div className="font-clock-mono text-[46px] font-semibold leading-[0.95] tracking-tight tabular-nums">
            <div>{hh}</div>
            <div className="opacity-85">{mm}</div>
          </div>
          {lockScreen.showSeconds && (
            <span className="font-clock-mono mt-1 text-xs opacity-75 tabular-nums">:{ss}</span>
          )}
          <span className="mt-2 text-xs font-medium tracking-wide opacity-85">{dateText}</span>
        </div>
      );
    }

    if (lockScreen.clockStyle === 'floating-duo') {
      return (
        <div className={`flex flex-col ${alignClass}`} style={scaleStyle}>
          <div className="flex items-baseline gap-1.5 font-display">
            <span className="text-[52px] font-bold leading-none tabular-nums">{hh}</span>
            <span className="text-[36px] font-medium leading-none opacity-75 translate-y-2 tabular-nums">
              {mm}
            </span>
          </div>
          <span className="mt-3 text-xs font-medium opacity-85">{dateText}</span>
        </div>
      );
    }

    const fontClass =
      lockScreen.clockStyle === 'editorial-serif'
        ? 'font-clock-serif font-medium text-[54px]'
        : lockScreen.clockStyle === 'condensed-tall'
          ? 'font-clock-condensed font-bold text-[64px] tracking-tight'
          : 'font-display font-semibold text-[54px] tracking-tight';

    return (
      <div className={`flex flex-col ${alignClass}`} style={scaleStyle}>
        <div className={`${fontClass} leading-none tabular-nums`}>
          {hh}:{mm}
          {lockScreen.showSeconds && (
            <span className="ml-1 text-lg font-medium opacity-75">:{ss}</span>
          )}
        </div>
        <span className="mt-2 text-xs font-medium opacity-90">{dateText}</span>
      </div>
    );
  };

  const enabledWidgets = lockScreen.widgets.filter((w) => w.enabled);

  const renderWidgets = () => {
    if (!enabledWidgets.length) return null;
    return (
      <div className="mt-4 grid grid-cols-2 gap-2 px-4">
        {enabledWidgets.map((w) => {
          const wide = w.id === 'music' || w.id === 'note';
          return (
            <div
              key={w.id}
              className={`${wide ? 'col-span-2' : 'col-span-1'} rounded-2xl border border-white/15 bg-black/35 px-3 py-2 text-white ${
                ecoActive || extras.ecoEngine.disableBlur ? '' : 'backdrop-blur-md'
              }`}
            >
              {w.id === 'weather' && (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-white/70">Seoul</div>
                    <div className="text-sm font-semibold tabular-nums">21° Clear</div>
                  </div>
                  <SunMedium className="h-4 w-4 text-amber-300" />
                </div>
              )}
              {w.id === 'battery' && (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-white/70">
                      {ecoActive ? '1000mAh Eco' : 'Battery'}
                    </div>
                    <div className="text-sm font-semibold tabular-nums">
                      {ecoActive ? '84% · 14h' : '84% · 9h'}
                    </div>
                  </div>
                  <BatteryCharging className="h-4 w-4 text-emerald-300" />
                </div>
              )}
              {w.id === 'alarm' && (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-white/70">Next Alarm</div>
                    <div className="text-sm font-semibold tabular-nums">06:45 AM</div>
                  </div>
                  <AlarmClock className="h-4 w-4 text-sky-300" />
                </div>
              )}
              {w.id === 'steps' && (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-white/70">Steps</div>
                    <div className="text-sm font-semibold tabular-nums">6,420</div>
                  </div>
                  <Footprints className="h-4 w-4 text-teal-300" />
                </div>
              )}
              {w.id === 'music' && (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold">Over the Horizon</div>
                    <div className="truncate text-[10px] text-white/70">Samsung Soundscapes</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMediaPlaying((p) => !p);
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
                    aria-label={mediaPlaying ? 'Pause music' : 'Play music'}
                  >
                    {mediaPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                </div>
              )}
              {w.id === 'note' && (
                <div className="flex items-center gap-2">
                  <StickyNote className="h-3.5 w-3.5 shrink-0 text-amber-200" />
                  <span className="truncate text-[11px] text-white/90">
                    {lockScreen.customNoteText || 'Add lock memo'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderNavBar = () => {
    if (navigation.mode === 'immersive') return null;

    if (navigation.mode === 'gestures') {
      if (!navigation.gestureHintVisible) return null;
      return (
        <div
          className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-center"
          style={{ height: `${Math.max(20, Math.round(navigation.barHeight * 0.52))}px` }}
        >
          <button
            type="button"
            onClick={() => {
              onSurfaceChange('home');
              showToast('Home gesture triggered');
            }}
            className="h-1.5 w-24 rounded-full bg-white/80 transition-transform active:scale-95"
            aria-label="Gesture navigation pill"
          />
        </div>
      );
    }

    const order =
      navigation.buttonOrder === 'recents-home-back'
        ? (['recents', 'home', 'back'] as const)
        : (['back', 'home', 'recents'] as const);

    return (
      <div
        className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-around bg-black/55 px-6 text-white backdrop-blur-sm"
        style={{ height: `${navigation.barHeight}px` }}
      >
        {order.map((btn) => (
          <button
            key={btn}
            type="button"
            onClick={() => {
              if (btn === 'home') onSurfaceChange('home');
              if (btn === 'back' && surface === 'quickbar') onSurfaceChange('home');
              showToast(`${btn.charAt(0).toUpperCase() + btn.slice(1)} pressed`);
            }}
            className="flex h-9 w-12 items-center justify-center rounded-xl hover:bg-white/15 active:scale-90 transition-transform"
            aria-label={btn}
          >
            {btn === 'recents' &&
              (navigation.iconStyle === 'geometric' ? (
                <span className="h-3.5 w-3.5 rounded-[3px] border-2 border-white" />
              ) : (
                <Menu className="h-4 w-4" />
              ))}
            {btn === 'home' &&
              (navigation.iconStyle === 'geometric' ? (
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white" />
              ) : (
                <Home className="h-4 w-4" />
              ))}
            {btn === 'back' && <ChevronLeft className="h-4 w-4" />}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center">
      {/* Surface Switcher above device */}
      <div className="mb-3 flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
        {(
          [
            { id: 'lockscreen', label: 'Lock' },
            { id: 'aod', label: 'AOD' },
            { id: 'home', label: 'Home' },
            { id: 'quickbar', label: 'Quick Bar' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSurfaceChange(tab.id)}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors ${
              surface === tab.id
                ? 'bg-slate-900 text-white dark:bg-white dark:text-zinc-900'
                : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Samsung Galaxy Device Frame */}
      <div
        className={`relative w-[312px] rounded-[42px] border-[7px] border-zinc-900 bg-zinc-950 p-1.5 shadow-2xl transition-transform duration-150 dark:border-zinc-800 ${
          isVibrating ? 'animate-haptic-pulse ring-2 ring-blue-500/70' : ''
        }`}
      >
        {/* Screen Viewport */}
        <div
          ref={screenRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative h-[632px] w-full overflow-hidden rounded-[34px] bg-black select-none touch-none"
        >
          {/* Wallpaper Layer */}
          {surface !== 'aod' && (
            <div className="absolute inset-0">
              {extras.ecoEngine.oledTrueBlack && surface === 'home' ? (
                <div className="h-full w-full bg-black" />
              ) : selectedWallpaper.type === 'live' && selectedWallpaper.livePreset ? (
                <LiveWallpaperCanvas
                  preset={selectedWallpaper.livePreset}
                  speed={ecoActive ? 'eco-paused' : lockScreen.liveAnimationSpeed}
                  fpsCap={ecoActive ? 15 : extras.ecoEngine.fpsCap}
                  touchPoint={touchPoint}
                />
              ) : (
                <img
                  src={selectedWallpaper.imageUrl}
                  alt={selectedWallpaper.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
              <div
                className="absolute inset-0 bg-black transition-opacity"
                style={{ opacity: lockScreen.wallpaperDim / 100 }}
              />
            </div>
          )}

          {/* Top Status Bar & Punch-Hole Camera */}
          <div className="relative z-20 flex items-center justify-between px-5 pt-2.5 text-[11px] font-medium text-white">
            <span className="tabular-nums">
              {hh}:{mm}
            </span>
            <div className="h-3.5 w-3.5 rounded-full bg-black ring-1 ring-white/15" aria-hidden="true" />
            <div className="flex items-center gap-1.5 tabular-nums">
              <span>5G</span>
              <span>84%</span>
            </div>
          </div>

          {/* AOD SURFACE */}
          {surface === 'aod' && (
            <div className="relative z-10 flex h-[560px] flex-col items-center justify-between py-14 text-white">
              {extras.aod.enabled ? (
                <>
                  <div
                    className="transition-transform"
                    style={{
                      opacity: extras.aod.brightness / 100,
                      transform: extras.aod.pixelShift ? 'translateY(6px)' : 'none',
                    }}
                  >
                    {renderClock(true)}
                  </div>
                  {extras.aod.showChargingRing && (
                    <div className="flex flex-col items-center gap-1.5 opacity-85">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-emerald-400/80 text-xs font-semibold tabular-nums text-emerald-300">
                        84%
                      </div>
                      <span className="text-[11px] text-zinc-400">
                        Fast Charging · {extras.aod.pixelShift ? 'Pixel Shift On' : 'Static'}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="my-auto text-center text-xs text-zinc-500">
                  Always-On Display disabled
                </div>
              )}
            </div>
          )}

          {/* LOCK SCREEN SURFACE */}
          {surface === 'lockscreen' && (
            <div
              className="relative z-10 flex h-[585px] flex-col justify-between pt-8 pb-11 transition-transform duration-150"
              style={{ transform: `translateY(${dragY * 0.45}px)` }}
            >
              <div>
                <div className="px-6">{renderClock(false)}</div>
                {renderWidgets()}
              </div>

              <div className="flex flex-col items-center gap-3 px-5">
                <div className="text-[11px] font-medium text-white/75">
                  Swipe up to unlock
                </div>
                <div className="flex w-full items-center justify-between">
                  <button
                    type="button"
                    onClick={() => showToast(`Opened ${lockScreen.shortcuts.left}`)}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60"
                    aria-label={lockScreen.shortcuts.left}
                  >
                    <ShortcutIcon id={lockScreen.shortcuts.left} className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast(`Opened ${lockScreen.shortcuts.right}`)}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60"
                    aria-label={lockScreen.shortcuts.right}
                  >
                    <ShortcutIcon id={lockScreen.shortcuts.right} className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* HOME SURFACE */}
          {surface === 'home' && (
            <div className="relative z-10 flex h-[575px] flex-col justify-between px-4 pt-6 pb-14">
              <div className="rounded-2xl border border-white/15 bg-black/35 p-3.5 text-white">
                <div className="text-xs font-medium text-white/75">OneCraft Home</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-2xl font-semibold tabular-nums">
                    {hh}:{mm}
                  </span>
                  <span className="text-xs text-white/80">Swipe down for Quick Bar</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 px-1">
                {[
                  { label: 'Phone', icon: Phone, bg: 'bg-emerald-600' },
                  { label: 'Camera', icon: Camera, bg: 'bg-rose-600' },
                  { label: 'Calc', icon: Calculator, bg: 'bg-amber-600' },
                  { label: 'Quick', icon: SlidersHorizontal, bg: 'bg-blue-600' },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                      item.label === 'Quick'
                        ? onSurfaceChange('quickbar')
                        : showToast(`Launched ${item.label}`)
                    }
                    className="flex flex-col items-center gap-1.5 text-white"
                  >
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.bg} shadow-sm`}
                    >
                      <item.icon className="h-5 w-5" />
                    </span>
                    <span className="text-[10px] font-medium">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* QUICK BAR / SETTINGS PANEL SURFACE */}
          {surface === 'quickbar' && (
            <div
              className={`relative z-10 mx-2.5 mt-3 rounded-3xl border border-white/15 bg-zinc-900/90 p-3.5 text-white ${
                navigation.quickBar.blurEnabled && !ecoActive ? 'backdrop-blur-xl' : ''
              }`}
            >
              <div className="mb-3 flex items-center justify-between text-xs font-medium text-zinc-300">
                <span>Quick Settings</span>
                <button
                  type="button"
                  onClick={() => onSurfaceChange('home')}
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  Close
                </button>
              </div>
              <div
                className={`grid gap-2 ${
                  navigation.quickBar.columns === 3 ? 'grid-cols-3' : 'grid-cols-4'
                }`}
              >
                {navigation.quickBar.tiles
                  .filter((t) => t.enabled)
                  .map((tile) => (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => onToggleQuickTile(tile.id)}
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl ${
                        navigation.quickBar.compactMode ? 'py-2 px-1' : 'py-3 px-1.5'
                      } text-center transition-colors`}
                      style={{
                        backgroundColor: tile.active
                          ? navigation.quickBar.accentColor
                          : 'rgba(255,255,255,0.09)',
                      }}
                    >
                      <QuickTileIcon id={tile.id} className="h-4 w-4 text-white" />
                      <span className="w-full truncate text-[10px] font-medium text-white">
                        {tile.label}
                      </span>
                    </button>
                  ))}
              </div>

              {/* Brightness Slider */}
              <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-white/10 px-3 py-2">
                <SunMedium className="h-4 w-4 text-zinc-200" />
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full w-3/4 rounded-full"
                    style={{ backgroundColor: navigation.quickBar.accentColor }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Edge Panel Handle & Drawer */}
          {extras.edgePanel.enabled && surface !== 'aod' && (
            <>
              <button
                type="button"
                onClick={() => setEdgeOpen((o) => !o)}
                className={`absolute top-1/3 z-30 w-2 rounded-full bg-white transition-all ${
                  extras.edgePanel.side === 'right' ? 'right-0.5' : 'left-0.5'
                }`}
                style={{
                  height: `${extras.edgePanel.handleHeight}px`,
                  opacity: extras.edgePanel.handleOpacity / 100,
                }}
                aria-label="Toggle Edge Panel"
              />
              {edgeOpen && (
                <div
                  className={`absolute top-20 z-30 flex w-24 flex-col gap-2 rounded-2xl border border-white/15 bg-zinc-900/95 p-2 text-white shadow-xl ${
                    extras.edgePanel.side === 'right' ? 'right-3' : 'left-3'
                  }`}
                >
                  <div className="flex items-center justify-between px-1 text-[10px] font-medium text-zinc-400">
                    <span>Edge</span>
                    <button type="button" onClick={() => setEdgeOpen(false)} className="text-white">
                      ×
                    </button>
                  </div>
                  {extras.edgePanel.pinnedTools.map((toolId) => (
                    <button
                      key={toolId}
                      type="button"
                      onClick={() => {
                        setEdgeOpen(false);
                        showToast(EDGE_TOOL_LABELS[toolId]);
                      }}
                      className="flex flex-col items-center gap-1 rounded-xl bg-white/10 px-2 py-2 text-[10px] hover:bg-white/20"
                    >
                      <EdgeToolIcon id={toolId} className="h-4 w-4" />
                      <span className="truncate w-full text-center">
                        {EDGE_TOOL_LABELS[toolId]}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Incoming Call / Notification Alert Overlay */}
          {activeAlert && (
            <div className="absolute inset-x-3 top-10 z-40 rounded-2xl border border-white/20 bg-zinc-900/95 p-3.5 text-white shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-blue-300">
                    {activeAlert.type === 'call'
                      ? 'Incoming Call'
                      : activeAlert.type === 'alarm'
                        ? 'Alarm Triggered'
                        : 'App Notification'}
                  </div>
                  <div className="truncate text-sm font-semibold">{activeAlert.title}</div>
                  <div className="truncate text-xs text-zinc-400">{activeAlert.subtitle}</div>
                </div>
                <button
                  type="button"
                  onClick={onDismissAlert}
                  className="shrink-0 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-medium hover:bg-white/25"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Gesture Feedback Toast */}
          {gestureFeedback && (
            <div className="pointer-events-none absolute inset-x-6 bottom-14 z-40 rounded-xl bg-zinc-900/90 px-3 py-1.5 text-center text-[11px] font-medium text-white shadow">
              {gestureFeedback}
            </div>
          )}

          {renderNavBar()}
        </div>
      </div>
    </div>
  );
};
