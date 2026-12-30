/**
 * Elements themes ship no prefers-color-scheme rule: the theme is chosen by the
 * `nve-theme` attribute. Mirror the OS appearance onto it and keep it in sync,
 * so the dashboard follows Light/Dark Mode like a native app.
 */
export function syncThemeWithSystem(root: HTMLElement = document.documentElement): () => void {
  if (typeof window.matchMedia !== 'function') {
    root.setAttribute('nve-theme', 'light');
    return () => {};
  }
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => root.setAttribute('nve-theme', media.matches ? 'dark' : 'light');
  apply();
  media.addEventListener('change', apply);
  return () => media.removeEventListener('change', apply);
}
