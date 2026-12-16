export const AUDIO_SETTINGS_KEY = 'battletanks.audio';

export interface AudioSettings {
  volume: number;
  muted: boolean;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = { volume: 0.4, muted: false };

/** Limita el volumen a [0, 1]; valores no finitos vuelven al volumen por defecto. */
export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_AUDIO_SETTINGS.volume;
  return Math.max(0, Math.min(1, value));
}

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = globalThis.localStorage?.getItem(AUDIO_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      volume: typeof parsed.volume === 'number' ? clampVolume(parsed.volume) : DEFAULT_AUDIO_SETTINGS.volume,
      muted: parsed.muted === true,
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  try {
    const safe: AudioSettings = { volume: clampVolume(settings.volume), muted: settings.muted === true };
    globalThis.localStorage?.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(safe));
  } catch {
    // Ignorar errores de storage (modo privado, cuota, etc.).
  }
}

export function withVolume(settings: AudioSettings, delta: number): AudioSettings {
  return { ...settings, volume: clampVolume(settings.volume + delta) };
}

export function withMuted(settings: AudioSettings, muted: boolean): AudioSettings {
  return { ...settings, muted };
}
