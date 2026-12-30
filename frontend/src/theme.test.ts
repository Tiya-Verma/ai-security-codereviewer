import { afterEach, describe, expect, it, vi } from 'vitest';
import { syncThemeWithSystem } from './theme';

function fakeMedia(matches: boolean) {
  let listener: (() => void) | null = null;
  const media = {
    matches,
    addEventListener: (_: string, fn: () => void) => (listener = fn),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal('matchMedia', () => media);
  return {
    media,
    flip(to: boolean) {
      media.matches = to;
      listener?.();
    },
  };
}

describe('syncThemeWithSystem', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('follows the OS appearance and its changes', () => {
    const root = document.createElement('html');
    const { flip } = fakeMedia(true);
    syncThemeWithSystem(root);
    expect(root.getAttribute('nve-theme')).toBe('dark');
    flip(false);
    expect(root.getAttribute('nve-theme')).toBe('light');
  });

  it('falls back to light when matchMedia is unavailable', () => {
    vi.stubGlobal('matchMedia', undefined);
    const root = document.createElement('html');
    syncThemeWithSystem(root);
    expect(root.getAttribute('nve-theme')).toBe('light');
  });
});
