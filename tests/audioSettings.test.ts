import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AUDIO_SETTINGS_KEY,
  DEFAULT_AUDIO_SETTINGS,
  clampVolume,
  loadAudioSettings,
  saveAudioSettings,
  withMuted,
  withVolume,
} from '../src/audio/settings';

const store = new Map<string, string>();

function installStorage(): void {
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  });
}

describe('ajustes de audio', () => {
  beforeEach(() => {
    store.clear();
    installStorage();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('clampVolume limita el rango', () => {
    expect(clampVolume(-1)).toBe(0);
    expect(clampVolume(0)).toBe(0);
    expect(clampVolume(0.5)).toBe(0.5);
    expect(clampVolume(1)).toBe(1);
    expect(clampVolume(2)).toBe(1);
    expect(clampVolume(Number.NaN)).toBe(DEFAULT_AUDIO_SETTINGS.volume);
  });

  it('withVolume y withMuted no mutan la entrada', () => {
    const original = { volume: 0.4, muted: false };

    expect(withVolume(original, 0.1)).toEqual({ volume: 0.5, muted: false });
    expect(withVolume(original, 1)).toEqual({ volume: 1, muted: false });
    expect(withMuted(original, true)).toEqual({ volume: 0.4, muted: true });
    expect(original).toEqual({ volume: 0.4, muted: false });
  });

  it('guarda y recupera los ajustes', () => {
    saveAudioSettings({ volume: 0.7, muted: true });

    expect(store.get(AUDIO_SETTINGS_KEY)).toBe('{"volume":0.7,"muted":true}');
    expect(loadAudioSettings()).toEqual({ volume: 0.7, muted: true });
  });

  it('un JSON inválido o un volumen fuera de rango se corrigen', () => {
    store.set(AUDIO_SETTINGS_KEY, '{');
    expect(loadAudioSettings()).toEqual(DEFAULT_AUDIO_SETTINGS);

    store.set(AUDIO_SETTINGS_KEY, '{"volume":-3,"muted":false}');
    expect(loadAudioSettings()).toEqual({ volume: 0, muted: false });
  });

  it('sin localStorage no lanza', () => {
    vi.stubGlobal('localStorage', undefined);

    expect(loadAudioSettings()).toEqual(DEFAULT_AUDIO_SETTINGS);
    expect(() => saveAudioSettings({ volume: 0.5, muted: false })).not.toThrow();
  });
});
