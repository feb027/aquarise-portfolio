import type { ReactNode } from 'react';

interface IconSwapProps {
  swapped: boolean;
  defaultIcon: ReactNode;
  swappedIcon: ReactNode;
  sizeClass?: string;
}

/**
 * Pure-CSS interruptible contextual icon cross-fade (opacity + scale + 2px blur, 200ms).
 * Keeps zero runtime bundle cost and honors prefers-reduced-motion via surfaces.css.
 */
export function IconSwap({
  swapped,
  defaultIcon,
  swappedIcon,
  sizeClass = 'h-4 w-4',
}: IconSwapProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${sizeClass}`}
      aria-hidden="true"
    >
      <span className={`icon-swap-layer ${swapped ? 'icon-swap-hidden' : 'icon-swap-visible'}`}>
        {defaultIcon}
      </span>
      <span className={`icon-swap-layer ${swapped ? 'icon-swap-visible' : 'icon-swap-hidden'}`}>
        {swappedIcon}
      </span>
    </span>
  );
}
