import { persistentAtom } from '@nanostores/persistent';

export type ThemeMode = 'dark' | 'light';

export const $theme = persistentAtom<ThemeMode>('aquarise:theme', 'dark');

export const THEME_COLORS: Record<ThemeMode, string> = {
  dark: '#131417',
  light: '#f4f4f0',
};

export function applyThemeToDom(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = mode;
  const colorScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (colorScheme) {
    colorScheme.content = mode;
  }
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.content = THEME_COLORS[mode];
  }
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = $theme.get() === 'dark' ? 'light' : 'dark';
  $theme.set(next);
  applyThemeToDom(next);
  return next;
}
