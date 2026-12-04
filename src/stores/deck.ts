import { atom } from 'nanostores';
import { PORTAL_CARDS, type PortalCardDef } from '@/data/profile';

// Default active portal is index 2 ("projects") in the center of the 5-card fan
export const $activePortalIndex = atom<number>(2);
export const $portalOrder = atom<PortalCardDef[]>(PORTAL_CARDS);
export const $isShuffling = atom<boolean>(false);

export function setActivePortalIndex(nextIndex: number) {
  const len = $portalOrder.get().length;
  const normalized = ((nextIndex % len) + len) % len;
  $activePortalIndex.set(normalized);
}

export function stepPortal(delta: number) {
  setActivePortalIndex($activePortalIndex.get() + delta);
}
