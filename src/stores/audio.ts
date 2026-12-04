import { persistentAtom } from '@nanostores/persistent';

// Stored as string 'true' | 'false' in localStorage for safe @nanostores/persistent roundtrip
export const $soundEnabled = persistentAtom<string>('aquarise:sound', 'true');

export function isSoundOn(): boolean {
  return $soundEnabled.get() === 'true';
}

export function toggleSound(): boolean {
  const next = !isSoundOn();
  $soundEnabled.set(next ? 'true' : 'false');
  return next;
}
