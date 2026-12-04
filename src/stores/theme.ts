import { persistentAtom } from '@nanostores/persistent';

export type ThemeMode = 'dark' | 'light';

export const $theme = persistentAtom<ThemeMode>('aquarise:theme', 'dark');

export function applyThemeToDom(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = mode;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = mode;
  }
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = $theme.get() === 'dark' ? 'light' : 'dark';
  $theme.set(next);
  applyThemeToDom(next);
  return next;
}
