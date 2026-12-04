import { atom } from 'nanostores';

export const $commandOpen = atom<boolean>(false);

export function openCommandPalette() {
  $commandOpen.set(true);
}

export function closeCommandPalette() {
  $commandOpen.set(false);
}

export function toggleCommandPalette() {
  $commandOpen.set(!$commandOpen.get());
}
