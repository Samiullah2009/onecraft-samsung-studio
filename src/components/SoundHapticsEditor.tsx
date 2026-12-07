import React, { useRef, useState } from 'react';
import { Play, Plus, Square, Trash2, Upload, Vibrate } from 'lucide-react';
import { BUILTIN_TONES, VIBRATION_PRESETS } from '../data/presets';
import {
  AudioCategory,
  ContactAppRule,
  SoundHapticsConfig,
} from '../types/customization';
import {
  playAudioPreview,
  playVibrationPreview,
  stopAllAudioAndHaptics,
} from '../utils/audioEngine';

interface SoundHapticsEditorProps {
  config: SoundHapticsConfig;
  onChange: (next: SoundHapticsConfig) => void;
  onTriggerAlert: (alert: {
    title: string;
    subtitle: string;
    type: 'call' | 'notification' | 'alarm';
  }) => void;
  onVibrationStateChange: (active: boolean) => void;
}

export const SoundHapticsEditor: React.FC<SoundHapticsEditorProps> = ({
  config,
  onChange,
  onTriggerAlert,
  onVibrationStateChange,
}) => {
  const [playingSlot, setPlayingSlot] = useState<string | null>(null);
  const [tapRecording, setTapRecording] = useState<number[]>([]);
  const lastTapTimeRef = useRef<number | null>(null);

  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleType, setNewRuleType] = useState<'contact' | 'app'>('contact');
  const [newRuleBuiltin, setNewRuleBuiltin] = useState('cobalt-bell');
  const [newRuleVibration, setNewRuleVibration] = useState('heartbeat');
  const [newRuleMp3, setNewRuleMp3] = useState<{ name: string; url: string } | null>(null);

  const handleFileUpload = (
    file: File | undefined,
    onLoaded: (fileName: string, url: string) => void
  ) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    onLoaded(file.name, url);
  };

  const handlePreviewCategory = (category: AudioCategory) => {
    if (playingSlot === category) {
      stopAllAudioAndHaptics();
      setPlayingSlot(null);
      onVibrationStateChange(false);
      return;
    }

    const slot = config[category];
    setPlayingSlot(category);

    const vibPreset =
      VIBRATION_PRESETS.find((v) => v.id === config.globalVibrationId) ?? VIBRATION_PRESETS[0];
    const timings =
      config.globalVibrationId === 'custom'
        ? config.customVibrationTimings
        : vibPreset.timings;

    onTriggerAlert({
      title:
        category === 'ringtone'
          ? 'Galaxy Voice Call'
          : category === 'alarm'
            ? '06:45 AM Wake Alarm'
            : 'System Notification',
      subtitle:
        slot.sourceType === 'mp3' && slot.customFileName
          ? slot.customFileName
          : BUILTIN_TONES.find((t) => t.id === slot.builtinId)?.name ?? 'Tone',
      type: category === 'ringtone' ? 'call' : category === 'alarm' ? 'alarm' : 'notification',
    });

    playAudioPreview({
      sourceType: slot.sourceType,
      builtinId: slot.builtinId,
      customAudioUrl: slot.customAudioUrl,
      volume: slot.volume,
      onEnded: () => setPlayingSlot(null),
    });

    playVibrationPreview(timings, {
      audioAid: config.hapticAudioAid,
      onPulseChange: onVibrationStateChange,
    });
  };

  const handlePreviewVibration = (patternId: string, customTimings?: number[]) => {
    stopAllAudioAndHaptics();
    const preset = VIBRATION_PRESETS.find((v) => v.id === patternId);
    const timings =
      patternId === 'custom'
        ? customTimings ?? config.customVibrationTimings
        : preset?.timings ?? [100, 80, 100];

    playVibrationPreview(timings, {
      audioAid: config.hapticAudioAid,
      onPulseChange: onVibrationStateChange,
    });
  };

  const handleTapComposer = () => {
    const now = performance.now();
    if (lastTapTimeRef.current === null) {
      lastTapTimeRef.current = now;
      setTapRecording([95]);
      playVibrationPreview([95], {
        audioAid: config.hapticAudioAid,
        onPulseChange: onVibrationStateChange,
      });
      return;
    }

    const gap = Math.max(60, Math.min(700, Math.round(now - lastTapTimeRef.current)));
    lastTapTimeRef.current = now;
    const next = [...tapRecording, gap, 95].slice(0, 11);
    setTapRecording(next);
    onChange({
      ...config,
      globalVibrationId: 'custom',
      customVibrationTimings: next,
    });
    playVibrationPreview([95], {
      audioAid: config.hapticAudioAid,
      onPulseChange: onVibrationStateChange,
    });
  };

  const resetTapComposer = () => {
    lastTapTimeRef.current = null;
    setTapRecording([]);
  };

  const handlePreviewRule = (rule: ContactAppRule) => {
    if (playingSlot === rule.id) {
      stopAllAudioAndHaptics();
      setPlayingSlot(null);
      onVibrationStateChange(false);
      return;
    }

    setPlayingSlot(rule.id);
    const preset = VIBRATION_PRESETS.find((v) => v.id === rule.vibrationPatternId);
    const timings =
      rule.vibrationPatternId === 'custom'
        ? rule.customTimings ?? config.customVibrationTimings
        : preset?.timings ?? [90, 90, 150];

    onTriggerAlert({
      title: rule.name,
      subtitle: `${rule.targetType === 'contact' ? 'Contact' : 'App'} · ${
        rule.audioSourceType === 'mp3' && rule.customFileName
          ? rule.customFileName
          : BUILTIN_TONES.find((t) => t.id === rule.builtinId)?.name ?? 'Tone'
      }`,
      type: rule.targetType === 'contact' ? 'call' : 'notification',
    });

    playAudioPreview({
      sourceType: rule.audioSourceType,
      builtinId: rule.builtinId,
      customAudioUrl: rule.customAudioUrl,
      volume: 85,
      onEnded: () => setPlayingSlot(null),
    });

    playVibrationPreview(timings, {
      audioAid: config.hapticAudioAid,
      onPulseChange: onVibrationStateChange,
    });
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newRuleName.trim();
    if (!trimmed) return;

    const newRule: ContactAppRule = {
      id: `rule-${Date.now()}`,
      targetType: newRuleType,
      name: trimmed,
      subtitle: newRuleType === 'contact' ? 'Custom Contact Rule' : 'Custom App Alert',
      audioSourceType: newRuleMp3 ? 'mp3' : 'builtin',
      builtinId: newRuleBuiltin,
      customFileName: newRuleMp3?.name,
      customAudioUrl: newRuleMp3?.url,
      vibrationPatternId: newRuleVibration,
      enabled: true,
    };

    onChange({
      ...config,
      rules: [newRule, ...config.rules],
    });
    setNewRuleName('');
    setNewRuleMp3(null);
  };

  const categories: Array<{ id: AudioCategory; label: string; hint: string }> = [
    { id: 'ringtone', label: 'Incoming Ringtone', hint: 'Calls & voice' },
    { id: 'notification', label: 'Notification Sound', hint: 'Messages & alerts' },
    { id: 'alarm', label: 'Alarm Sound', hint: 'Wake & timers' },
  ];

  return (
    <div className="space-y-8">
      {/* Global Ringtone / Notification / Alarm MP3 & Built-in Switcher */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
            Ringtone, Notification & Alarm
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Select .mp3 or built-in chimes
          </span>
        </div>

        <div className="space-y-3">
          {categories.map((cat) => {
            const slot = config[cat.id];
            const matchingBuiltins = BUILTIN_TONES.filter((t) => t.category === cat.id);
            const isPlaying = playingSlot === cat.id;

            return (
              <div
                key={cat.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {cat.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {cat.hint} ·{' '}
                      {slot.sourceType === 'mp3' && slot.customFileName
                        ? `MP3: ${slot.customFileName}`
                        : BUILTIN_TONES.find((t) => t.id === slot.builtinId)?.name}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Select .mp3</span>
                      <input
                        type="file"
                        accept=".mp3,audio/mpeg,audio/*"
                        className="sr-only"
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], (fileName, url) =>
                            onChange({
                              ...config,
                              [cat.id]: {
                                ...slot,
                                sourceType: 'mp3',
                                customFileName: fileName,
                                customAudioUrl: url,
                              },
                            })
                          )
                        }
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => handlePreviewCategory(cat.id)}
                      className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium transition-colors ${
                        isPlaying
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-900'
                      }`}
                    >
                      {isPlaying ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>{isPlaying ? 'Stop' : 'Test'}</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <select
                    value={slot.sourceType === 'mp3' ? '__mp3__' : slot.builtinId}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '__mp3__') return;
                      onChange({
                        ...config,
                        [cat.id]: {
                          ...slot,
                          sourceType: 'builtin',
                          builtinId: val,
                        },
                      });
                    }}
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  >
                    {slot.customFileName && (
                      <option value="__mp3__">Custom MP3: {slot.customFileName}</option>
                    )}
                    {matchingBuiltins.map((tone) => (
                      <option key={tone.id} value={tone.id}>
                        {tone.name} ({tone.durationLabel})
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 dark:text-zinc-400">Volume</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={slot.volume}
                      onChange={(e) =>
                        onChange({
                          ...config,
                          [cat.id]: { ...slot, volume: Number(e.target.value) },
                        })
                      }
                      className="h-2 flex-1 cursor-pointer accent-blue-600"
                    />
                    <span className="w-9 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-zinc-300">
                      {slot.volume}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Vibration Pattern Composer */}
      <section className="border-t border-slate-200 pt-7 dark:border-zinc-800">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
            Vibration Pattern Studio
          </h2>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={config.hapticAudioAid}
              onChange={(e) => onChange({ ...config, hapticAudioAid: e.target.checked })}
              className="h-4 w-4 rounded accent-blue-600"
            />
            <span>Play tactile bass pulse on desktop</span>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {VIBRATION_PRESETS.map((preset) => {
            const active = config.globalVibrationId === preset.id;
            const timings =
              preset.id === 'custom' ? config.customVibrationTimings : preset.timings;
            return (
              <div
                key={preset.id}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/35'
                    : 'border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange({ ...config, globalVibrationId: preset.id });
                    handlePreviewVibration(preset.id, timings);
                  }}
                  className="text-left"
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    {preset.name}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                    {preset.description}
                  </div>
                  {/* Visual Bar Cadence */}
                  <div className="mt-3 flex h-4 items-end gap-1">
                    {timings.map((ms, i) =>
                      i % 2 === 0 ? (
                        <span
                          key={i}
                          className="h-3.5 rounded-sm bg-blue-600 dark:bg-blue-400"
                          style={{ width: `${Math.max(6, Math.min(28, Math.round(ms / 8)))}px` }}
                        />
                      ) : (
                        <span
                          key={i}
                          className="h-1 rounded-sm bg-slate-200 dark:bg-zinc-700"
                          style={{ width: `${Math.max(4, Math.min(22, Math.round(ms / 14)))}px` }}
                        />
                      )
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Tap-to-Compose Pad */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              Tap-to-Compose Custom Pattern
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-zinc-400">
              Timings (ms): {config.customVibrationTimings.join(' · ')}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetTapComposer}
              className="min-h-[44px] rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Reset Tap
            </button>
            <button
              type="button"
              onClick={handleTapComposer}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 active:scale-95 transition-transform"
            >
              <Vibrate className="h-4 w-4" />
              <span>Tap Beat</span>
            </button>
          </div>
        </div>
      </section>

      {/* Per-Contact & Per-App Sound + Vibration Rules */}
      <section className="border-t border-slate-200 pt-7 dark:border-zinc-800">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
            Per-Contact & App Overrides
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Custom .mp3 & haptic per caller or app
          </span>
        </div>

        <form
          onSubmit={handleAddRule}
          className="mb-4 grid gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <select
            value={newRuleType}
            onChange={(e) => setNewRuleType(e.target.value as 'contact' | 'app')}
            className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            <option value="contact">Contact</option>
            <option value="app">App</option>
          </select>
          <input
            type="text"
            value={newRuleName}
            onChange={(e) => setNewRuleName(e.target.value)}
            placeholder={newRuleType === 'contact' ? 'Contact name (e.g. Alex)' : 'App name (e.g. Telegram)'}
            className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
          <select
            value={newRuleVibration}
            onChange={(e) => setNewRuleVibration(e.target.value)}
            className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            {VIBRATION_PRESETS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{newRuleMp3 ? newRuleMp3.name : 'Pick .mp3'}</span>
            <input
              type="file"
              accept=".mp3,audio/mpeg,audio/*"
              className="sr-only"
              onChange={(e) =>
                handleFileUpload(e.target.files?.[0], (name, url) => setNewRuleMp3({ name, url }))
              }
            />
          </label>
          <button
            type="submit"
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 sm:col-span-2 dark:bg-white dark:text-zinc-900"
          >
            <Plus className="h-4 w-4" />
            <span>Add Rule</span>
          </button>
        </form>

        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {config.rules.map((rule) => {
            const isPlaying = playingSlot === rule.id;
            return (
              <div
                key={rule.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={() =>
                        onChange({
                          ...config,
                          rules: config.rules.map((r) =>
                            r.id === rule.id ? { ...r, enabled: !r.enabled } : r
                          ),
                        })
                      }
                      className="h-4 w-4 rounded accent-blue-600"
                    />
                    <span className="truncate text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {rule.name}
                    </span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs capitalize text-slate-500 dark:text-zinc-400">
                      {rule.targetType}
                    </span>
                  </div>
                  <div className="mt-1 pl-7 text-xs text-slate-500 dark:text-zinc-400">
                    {rule.audioSourceType === 'mp3' && rule.customFileName
                      ? `MP3: ${rule.customFileName}`
                      : BUILTIN_TONES.find((t) => t.id === rule.builtinId)?.name}{' '}
                    ·{' '}
                    {VIBRATION_PRESETS.find((v) => v.id === rule.vibrationPatternId)?.name}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">
                    <Upload className="h-3.5 w-3.5" />
                    <span>.mp3</span>
                    <input
                      type="file"
                      accept=".mp3,audio/mpeg,audio/*"
                      className="sr-only"
                      onChange={(e) =>
                        handleFileUpload(e.target.files?.[0], (fileName, url) =>
                          onChange({
                            ...config,
                            rules: config.rules.map((r) =>
                              r.id === rule.id
                                ? {
                                    ...r,
                                    audioSourceType: 'mp3',
                                    customFileName: fileName,
                                    customAudioUrl: url,
                                  }
                                : r
                            ),
                          })
                        )
                      }
                    />
                  </label>

                  <select
                    value={rule.vibrationPatternId}
                    onChange={(e) =>
                      onChange({
                        ...config,
                        rules: config.rules.map((r) =>
                          r.id === rule.id ? { ...r, vibrationPatternId: e.target.value } : r
                        ),
                      })
                    }
                    className="min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  >
                    {VIBRATION_PRESETS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handlePreviewRule(rule)}
                    className={`flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium ${
                      isPlaying
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-900'
                    }`}
                  >
                    {isPlaying ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{isPlaying ? 'Stop' : 'Test'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        rules: config.rules.filter((r) => r.id !== rule.id),
                      })
                    }
                    aria-label={`Delete ${rule.name} rule`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
