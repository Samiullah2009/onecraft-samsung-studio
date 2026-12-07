export type ClockStyleId =
  | 'oneui-bold'
  | 'editorial-serif'
  | 'condensed-tall'
  | 'analog-minimal'
  | 'split-mono'
  | 'floating-duo';

export type WidgetId =
  | 'weather'
  | 'battery'
  | 'alarm'
  | 'music'
  | 'steps'
  | 'note';

export type ShortcutId =
  | 'camera'
  | 'torch'
  | 'phone'
  | 'voice'
  | 'calculator'
  | 'qr';

export type WallpaperType = 'static' | 'live';

export interface LockWidgetConfig {
  id: WidgetId;
  label: string;
  enabled: boolean;
}

export interface LockScreenConfig {
  clockStyle: ClockStyleId;
  clockColor: string;
  clockScale: number;
  clockAlign: 'center' | 'left';
  showSeconds: boolean;
  dateFormat: 'short' | 'full' | 'minimal';
  wallpaperId: string;
  wallpaperType: WallpaperType;
  liveAnimationSpeed: 'calm' | 'normal' | 'eco-paused';
  wallpaperDim: number;
  widgets: LockWidgetConfig[];
  customNoteText: string;
  shortcuts: {
    left: ShortcutId;
    right: ShortcutId;
  };
}

export type AudioCategory = 'ringtone' | 'notification' | 'alarm';

export interface AudioSlotConfig {
  sourceType: 'builtin' | 'mp3';
  builtinId: string;
  customFileName?: string;
  customAudioUrl?: string;
  volume: number;
}

export interface ContactAppRule {
  id: string;
  targetType: 'contact' | 'app';
  name: string;
  subtitle: string;
  audioSourceType: 'builtin' | 'mp3';
  builtinId: string;
  customFileName?: string;
  customAudioUrl?: string;
  vibrationPatternId: string;
  customTimings?: number[];
  enabled: boolean;
}

export interface SoundHapticsConfig {
  ringtone: AudioSlotConfig;
  notification: AudioSlotConfig;
  alarm: AudioSlotConfig;
  globalVibrationId: string;
  customVibrationTimings: number[];
  hapticAudioAid: boolean;
  rules: ContactAppRule[];
}

export type NavMode = 'gestures' | 'buttons' | 'immersive';
export type NavButtonOrder = 'recents-home-back' | 'back-home-recents';
export type NavIconStyle = 'oneui' | 'minimal-line' | 'geometric';

export type QuickTileId =
  | 'wifi'
  | 'bluetooth'
  | 'sound'
  | 'torch'
  | 'eco'
  | 'hotspot'
  | 'darkmode'
  | 'rotate';

export interface QuickTileConfig {
  id: QuickTileId;
  label: string;
  enabled: boolean;
  active: boolean;
}

export interface NavigationConfig {
  mode: NavMode;
  buttonOrder: NavButtonOrder;
  gestureHintVisible: boolean;
  gestureSensitivity: number;
  barHeight: number;
  iconStyle: NavIconStyle;
  backSwipeFeedback: boolean;
  quickBar: {
    columns: 3 | 4;
    accentColor: string;
    blurEnabled: boolean;
    compactMode: boolean;
    tiles: QuickTileConfig[];
  };
}

export type EdgeToolId =
  | 'screenshot'
  | 'clipboard'
  | 'calculator'
  | 'flashlight'
  | 'timer'
  | 'translate';

export interface RoutineItem {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
}

export interface ExtrasConfig {
  ecoEngine: {
    enabled: boolean;
    fpsCap: 60 | 30 | 15;
    disableBlur: boolean;
    oledTrueBlack: boolean;
    reduceHaptics: boolean;
  };
  aod: {
    enabled: boolean;
    pixelShift: boolean;
    showChargingRing: boolean;
    brightness: number;
  };
  edgePanel: {
    enabled: boolean;
    side: 'left' | 'right';
    handleHeight: number;
    handleOpacity: number;
    pinnedTools: EdgeToolId[];
  };
  routines: RoutineItem[];
}

export type StudioSection = 'lockscreen' | 'sound' | 'navigation' | 'extras';
export type PreviewSurface = 'lockscreen' | 'aod' | 'home' | 'quickbar';

export interface OneCraftConfig {
  lockScreen: LockScreenConfig;
  soundHaptics: SoundHapticsConfig;
  navigation: NavigationConfig;
  extras: ExtrasConfig;
}
