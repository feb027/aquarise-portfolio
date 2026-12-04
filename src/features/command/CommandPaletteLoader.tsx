import React, { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $commandOpen, closeCommandPalette, toggleCommandPalette } from '@/stores/command';
import { toggleSound } from '@/stores/audio';
import { toggleTheme } from '@/stores/theme';
import { soundEngine } from '@/features/audio/sound-engine';

export interface CommandProjectItem {
  slug: string;
  title: string;
  category: string;
  accent: string;
}

interface CommandPaletteLoaderProps {
  projects: CommandProjectItem[];
}

/**
 * Tiny (~0.6 KB) listener that dynamically imports @base-ui/react/dialog + cmdk
 * ONLY when the user presses Ctrl+K / Cmd+K or clicks the Dock button.
 */
export function CommandPaletteLoader({ projects }: CommandPaletteLoaderProps) {
  const isOpen = useStore($commandOpen);
  const [DialogComp, setDialogComp] = useState<React.ComponentType<{
    open: boolean;
    onClose: () => void;
    projects: CommandProjectItem[];
  }> | null>(null);

  // Global keyboard shortcuts (Ctrl+K / Cmd+K, M for mute, T for theme)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundEngine.playHoverTick(4);
        toggleCommandPalette();
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key.toLowerCase() === 'm') {
        const on = toggleSound();
        if (on) soundEngine.playSwitch(true);
      } else if (e.key.toLowerCase() === 't') {
        const next = toggleTheme();
        soundEngine.playSwitch(next === 'light');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load heavy dialog + cmdk chunk lazily on first open
  useEffect(() => {
    if (isOpen && !DialogComp) {
      void import('./CommandPaletteDialog').then((mod) => {
        setDialogComp(() => mod.CommandPaletteDialog);
      });
    }
  }, [isOpen, DialogComp]);

  if (!DialogComp) return null;

  return <DialogComp open={isOpen} onClose={closeCommandPalette} projects={projects} />;
}
