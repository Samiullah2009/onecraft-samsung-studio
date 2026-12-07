import {
  ClockStyleId,
  EdgeToolId,
  OneCraftConfig,
  ShortcutId,
} from '../types/customization';

export interface WallpaperOption {
  id: string;
  name: string;
  type: 'static' | 'live';
  subtitle: string;
  imageUrl?: string;
  livePreset?: 'aurora' | 'starlight' | 'horizon' | 'ripple';
  accentPreview: string;
}

export const WALLPAPER_OPTIONS: WallpaperOption[] = [
  {
    id: 'mineral-silk',
    name: 'Mineral Silk',
    type: 'static',
    subtitle: 'OLED obsidian waves',
    imageUrl: '/src/assets/images/wallpaper_mineral_silk_1796653297195.jpg',
    accentPreview: '#1e3a8a',
  },
  {
    id: 'alpine-dawn',
    name: 'Alpine Dawn',
    type: 'static',
    subtitle: 'Slate mountain mist',
    imageUrl: '/src/assets/images/wallpaper_alpine_dawn_1796653296875.jpg',
    accentPreview: '#475569',
  },
  {
    id: 'ceramic-dune',
    name: 'Ceramic Dune',
    type: 'static',
    subtitle: 'Warm stone light',
    imageUrl: '/src/assets/images/wallpaper_ceramic_dune_1796653297062.jpg',
    accentPreview: '#b48a5a',
  },
  {
    id: 'botanical-shadow',
    name: 'Botanical Shadow',
    type: 'static',
    subtitle: 'Olive & travertine',
    imageUrl: '/src/assets/images/wallpaper_botanical_shadow_1796653297222.jpg',
    accentPreview: '#3f4f3c',
  },
  {
    id: 'live-aurora',
    name: 'Aurora Silk',
    type: 'live',
    subtitle: 'Dynamic drifting waves',
    livePreset: 'aurora',
    accentPreview: '#2563eb',
  },
  {
    id: 'live-starlight',
    name: 'Starlight Drift',
    type: 'live',
    subtitle: 'True-black OLED particles',
    livePreset: 'starlight',
    accentPreview: '#0f172a',
  },
  {
    id: 'live-horizon',
    name: 'Solar Horizon',
    type: 'live',
    subtitle: 'Warm breathing dusk',
    livePreset: 'horizon',
    accentPreview: '#d97706',
  },
  {
    id: 'live-ripple',
    name: 'Touch Ripple',
    type: 'live',
    subtitle: 'Gesture-reactive surface',
    livePreset: 'ripple',
    accentPreview: '#0d9488',
  },
];

export const CLOCK_STYLES: Array<{
  id: ClockStyleId;
  name: string;
  description: string;
}> = [
  { id: 'oneui-bold', name: 'One UI Bold', description: 'Balanced geometric' },
  { id: 'editorial-serif', name: 'Editorial Serif', description: 'High-contrast serif' },
  { id: 'condensed-tall', name: 'Tall Condensed', description: 'Vertical poster clock' },
  { id: 'analog-minimal', name: 'Minimal Analog', description: 'Precision dial hands' },
  { id: 'split-mono', name: 'Split Stacked', description: 'Two-row monospace' },
  { id: 'floating-duo', name: 'Floating Duo', description: 'Asymmetric hours/mins' },
];

export const CLOCK_COLORS = [
  { label: 'Pure White', value: '#ffffff' },
  { label: 'Ice Blue', value: '#dbeafe' },
  { label: 'Sand Gold', value: '#fde68a' },
  { label: 'Sage Mist', value: '#d1fae5' },
  { label: 'Slate Ink', value: '#0f172a' },
];

export const SHORTCUT_OPTIONS: Array<{ id: ShortcutId; label: string }> = [
  { id: 'camera', label: 'Camera' },
  { id: 'torch', label: 'Flashlight' },
  { id: 'phone', label: 'Dialer' },
  { id: 'voice', label: 'Voice Memo' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'qr', label: 'QR Scanner' },
];

export interface BuiltinTone {
  id: string;
  name: string;
  category: 'ringtone' | 'notification' | 'alarm';
  durationLabel: string;
  notes: number[];
  stepMs: number;
  waveform: 'sine' | 'triangle';
}

export const BUILTIN_TONES: BuiltinTone[] = [
  {
    id: 'galaxy-horizon',
    name: 'Horizon Lite',
    category: 'ringtone',
    durationLabel: '2.4s',
    notes: [523.25, 659.25, 783.99, 659.25, 880, 783.99],
    stepMs: 260,
    waveform: 'sine',
  },
  {
    id: 'spaceline-pulse',
    name: 'Spaceline Pulse',
    category: 'ringtone',
    durationLabel: '2.0s',
    notes: [440, 554.37, 659.25, 880, 659.25],
    stepMs: 240,
    waveform: 'triangle',
  },
  {
    id: 'cobalt-bell',
    name: 'Cobalt Bell',
    category: 'ringtone',
    durationLabel: '1.8s',
    notes: [587.33, 739.99, 880, 1174.66],
    stepMs: 280,
    waveform: 'sine',
  },
  {
    id: 'crystal-drop',
    name: 'Crystal Drop',
    category: 'notification',
    durationLabel: '0.5s',
    notes: [880, 1174.66],
    stepMs: 140,
    waveform: 'sine',
  },
  {
    id: 'spaceline-tap',
    name: 'Soft Marimba',
    category: 'notification',
    durationLabel: '0.6s',
    notes: [659.25, 783.99, 1046.5],
    stepMs: 110,
    waveform: 'triangle',
  },
  {
    id: 'silk-ping',
    name: 'Silk Ping',
    category: 'notification',
    durationLabel: '0.4s',
    notes: [987.77, 1318.51],
    stepMs: 120,
    waveform: 'sine',
  },
  {
    id: 'morning-dew',
    name: 'Morning Dew',
    category: 'alarm',
    durationLabel: '2.6s',
    notes: [392, 493.88, 587.33, 783.99, 587.33, 783.99],
    stepMs: 320,
    waveform: 'sine',
  },
  {
    id: 'sunrise-chime',
    name: 'Sunrise Chime',
    category: 'alarm',
    durationLabel: '2.4s',
    notes: [440, 523.25, 659.25, 783.99, 1046.5],
    stepMs: 340,
    waveform: 'triangle',
  },
];

export interface VibrationPreset {
  id: string;
  name: string;
  description: string;
  timings: number[]; // [vibrate, pause, vibrate, pause...]
}

export const VIBRATION_PRESETS: VibrationPreset[] = [
  {
    id: 'heartbeat',
    name: 'Heartbeat',
    description: 'Lub-dub organic double pulse',
    timings: [90, 90, 150, 380, 90, 90, 150],
  },
  {
    id: 'short-double',
    name: 'Crisp Double',
    description: 'Sharp notification twin tap',
    timings: [65, 80, 65],
  },
  {
    id: 'waltz',
    name: 'Waltz 3/4',
    description: 'Strong beat followed by two light beats',
    timings: [160, 110, 60, 110, 60],
  },
  {
    id: 'sos-beacon',
    name: 'Beacon',
    description: 'Urgent rhythmic sequence',
    timings: [80, 70, 80, 70, 220, 140, 80, 70, 80],
  },
  {
    id: 'tick-tock',
    name: 'Metronome',
    description: 'Steady calm interval taps',
    timings: [55, 220, 55, 220, 55],
  },
  {
    id: 'custom',
    name: 'Custom Pattern',
    description: 'Your composed pulse timings',
    timings: [120, 100, 220, 120, 90],
  },
];

export const EDGE_TOOL_LABELS: Record<EdgeToolId, string> = {
  screenshot: 'Smart Capture',
  clipboard: 'Clipboard',
  calculator: 'Quick Calc',
  flashlight: 'Torch Boost',
  timer: '1-Tap Timer',
  translate: 'Quick Note',
};

export const DEFAULT_CONFIG: OneCraftConfig = {
  lockScreen: {
    clockStyle: 'oneui-bold',
    clockColor: '#ffffff',
    clockScale: 1,
    clockAlign: 'center',
    showSeconds: false,
    dateFormat: 'full',
    wallpaperId: 'mineral-silk',
    wallpaperType: 'static',
    liveAnimationSpeed: 'normal',
    wallpaperDim: 10,
    widgets: [
      { id: 'weather', label: 'Weather & Feels Like', enabled: true },
      { id: 'battery', label: 'Battery & Eco Drain', enabled: true },
      { id: 'alarm', label: 'Next Alarm', enabled: true },
      { id: 'music', label: 'Media Mini Player', enabled: false },
      { id: 'steps', label: 'Daily Steps', enabled: false },
      { id: 'note', label: 'Lock Memo', enabled: false },
    ],
    customNoteText: 'Focus mode until 5:00 PM',
    shortcuts: {
      left: 'torch',
      right: 'camera',
    },
  },
  soundHaptics: {
    ringtone: {
      sourceType: 'builtin',
      builtinId: 'galaxy-horizon',
      volume: 85,
    },
    notification: {
      sourceType: 'builtin',
      builtinId: 'crystal-drop',
      volume: 75,
    },
    alarm: {
      sourceType: 'builtin',
      builtinId: 'morning-dew',
      volume: 90,
    },
    globalVibrationId: 'heartbeat',
    customVibrationTimings: [120, 100, 220, 120, 90],
    hapticAudioAid: true,
    rules: [
      {
        id: 'rule-mom',
        targetType: 'contact',
        name: 'Mom',
        subtitle: 'Priority Call Contact',
        audioSourceType: 'builtin',
        builtinId: 'cobalt-bell',
        vibrationPatternId: 'heartbeat',
        enabled: true,
      },
      {
        id: 'rule-work',
        targetType: 'contact',
        name: 'Team Lead',
        subtitle: 'Work Contact',
        audioSourceType: 'builtin',
        builtinId: 'spaceline-pulse',
        vibrationPatternId: 'waltz',
        enabled: true,
      },
      {
        id: 'rule-whatsapp',
        targetType: 'app',
        name: 'WhatsApp',
        subtitle: 'Messaging App',
        audioSourceType: 'builtin',
        builtinId: 'spaceline-tap',
        vibrationPatternId: 'short-double',
        enabled: true,
      },
      {
        id: 'rule-messages',
        targetType: 'app',
        name: 'Samsung Messages',
        subtitle: 'SMS & OTP Alerts',
        audioSourceType: 'builtin',
        builtinId: 'silk-ping',
        vibrationPatternId: 'tick-tock',
        enabled: true,
      },
    ],
  },
  navigation: {
    mode: 'gestures',
    buttonOrder: 'recents-home-back',
    gestureHintVisible: true,
    gestureSensitivity: 2,
    barHeight: 44,
    iconStyle: 'oneui',
    backSwipeFeedback: true,
    quickBar: {
      columns: 4,
      accentColor: '#2563eb',
      blurEnabled: true,
      compactMode: false,
      tiles: [
        { id: 'wifi', label: 'Wi-Fi', enabled: true, active: true },
        { id: 'bluetooth', label: 'Bluetooth', enabled: true, active: true },
        { id: 'sound', label: 'Sound', enabled: true, active: true },
        { id: 'torch', label: 'Flashlight', enabled: true, active: false },
        { id: 'eco', label: 'Eco 1000mAh', enabled: true, active: false },
        { id: 'hotspot', label: 'Hotspot', enabled: true, active: false },
        { id: 'darkmode', label: 'Dark Mode', enabled: true, active: false },
        { id: 'rotate', label: 'Auto Rotate', enabled: true, active: true },
      ],
    },
  },
  extras: {
    ecoEngine: {
      enabled: false,
      fpsCap: 60,
      disableBlur: false,
      oledTrueBlack: false,
      reduceHaptics: false,
    },
    aod: {
      enabled: true,
      pixelShift: true,
      showChargingRing: true,
      brightness: 70,
    },
    edgePanel: {
      enabled: true,
      side: 'right',
      handleHeight: 112,
      handleOpacity: 70,
      pinnedTools: ['screenshot', 'clipboard', 'calculator', 'flashlight', 'timer'],
    },
    routines: [
      {
        id: 'routine-low-battery',
        name: '1000mAh Emergency Guard',
        trigger: 'Battery below 20%',
        action: 'Enable Eco Engine (15fps, no blur, static OLED)',
        enabled: true,
      },
      {
        id: 'routine-night',
        name: 'Quiet Night Bedside',
        trigger: '11:00 PM – 6:30 AM',
        action: 'Mute non-priority apps & switch AOD to 30% dim',
        enabled: true,
      },
      {
        id: 'routine-headphones',
        name: 'Pocket Audio Boost',
        trigger: 'Bluetooth audio connected',
        action: 'Switch notification chime to Silk Ping',
        enabled: false,
      },
    ],
  },
};
