import { BUILTIN_TONES } from '../data/presets';

let sharedAudioCtx: AudioContext | null = null;
let activeHtmlAudio: HTMLAudioElement | null = null;
let activeTimeouts: number[] = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function stopAllAudioAndHaptics(): void {
  activeTimeouts.forEach((id) => window.clearTimeout(id));
  activeTimeouts = [];
  if (activeHtmlAudio) {
    activeHtmlAudio.pause();
    activeHtmlAudio.currentTime = 0;
    activeHtmlAudio = null;
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(0);
    } catch {
      // Ignore on unsupported browsers
    }
  }
}

export function playAudioPreview(options: {
  sourceType: 'builtin' | 'mp3';
  builtinId: string;
  customAudioUrl?: string;
  volume?: number;
  onEnded?: () => void;
}): void {
  stopAllAudioAndHaptics();

  const normalizedVolume = Math.max(0, Math.min(1, (options.volume ?? 80) / 100));

  if (options.sourceType === 'mp3' && options.customAudioUrl) {
    const audio = new Audio(options.customAudioUrl);
    audio.volume = normalizedVolume;
    activeHtmlAudio = audio;
    audio.onended = () => {
      if (activeHtmlAudio === audio) activeHtmlAudio = null;
      options.onEnded?.();
    };
    audio.onerror = () => {
      if (activeHtmlAudio === audio) activeHtmlAudio = null;
      options.onEnded?.();
    };
    // Preview up to 8 seconds so ringtone previews feel crisp
    const stopTimer = window.setTimeout(() => {
      if (activeHtmlAudio === audio) {
        audio.pause();
        audio.currentTime = 0;
        activeHtmlAudio = null;
        options.onEnded?.();
      }
    }, 8000);
    activeTimeouts.push(stopTimer);
    void audio.play().catch(() => {
      options.onEnded?.();
    });
    return;
  }

  const preset = BUILTIN_TONES.find((t) => t.id === options.builtinId) ?? BUILTIN_TONES[0];
  const ctx = getAudioContext();
  if (!ctx) {
    options.onEnded?.();
    return;
  }

  const now = ctx.currentTime;
  preset.notes.forEach((freq, idx) => {
    const start = now + (idx * preset.stepMs) / 1000;
    const duration = Math.max(0.16, preset.stepMs / 1000 + 0.08);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = preset.waveform;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.18 * normalizedVolume + 0.001, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  });

  const totalMs = preset.notes.length * preset.stepMs + 160;
  const endTimer = window.setTimeout(() => {
    options.onEnded?.();
  }, totalMs);
  activeTimeouts.push(endTimer);
}

export function playVibrationPreview(
  timings: number[],
  options?: {
    audioAid?: boolean;
    onPulseChange?: (active: boolean) => void;
    onComplete?: () => void;
  }
): void {
  if (!timings.length) {
    options?.onComplete?.();
    return;
  }

  // Trigger real hardware vibration on Android Chrome / Capacitor WebView
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(timings);
    } catch {
      // Ignore when blocked by browser
    }
  }

  const ctx = options?.audioAid ? getAudioContext() : null;
  let elapsed = 0;

  timings.forEach((durationMs, index) => {
    const isVibrate = index % 2 === 0;
    const startDelay = elapsed;

    const startTimer = window.setTimeout(() => {
      options?.onPulseChange?.(isVibrate);
      if (isVibrate && ctx) {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(88, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + durationMs / 1000);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.04, durationMs / 1000));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + durationMs / 1000 + 0.01);
      }
    }, startDelay);

    activeTimeouts.push(startTimer);
    elapsed += durationMs;
  });

  const endTimer = window.setTimeout(() => {
    options?.onPulseChange?.(false);
    options?.onComplete?.();
  }, elapsed + 40);
  activeTimeouts.push(endTimer);
}
