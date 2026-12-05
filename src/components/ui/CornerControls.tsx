import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { Volume2, VolumeX, Sun, Moon, Search } from 'lucide-react';
import { $soundEnabled, toggleSound } from '@/stores/audio';
import { $theme, applyThemeToDom, toggleTheme } from '@/stores/theme';
import { openCommandPalette } from '@/stores/command';
import { soundEngine } from '@/features/audio/sound-engine';
import { IconSwap } from './IconSwap';

export function CornerControls() {
  const soundRaw = useStore($soundEnabled);
  const theme = useStore($theme);
  const [mounted, setMounted] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    setMounted(true);
    applyThemeToDom($theme.get());
  }, []);

  const soundOn = mounted ? soundRaw === 'true' : true;
  const isDark = mounted ? theme === 'dark' : true;

  const handleToggleSound = () => {
    const next = toggleSound();
    setStatusMessage(next ? 'Interface sounds enabled' : 'Interface sounds muted');
    if (next) {
      soundEngine.playSwitch(true);
    }
  };

  const handleToggleTheme = () => {
    const next = toggleTheme();
    setStatusMessage(next === 'light' ? 'Switched to Paper Light theme' : 'Switched to Studio Dark theme');
    soundEngine.playSwitch(next === 'light');
  };

  const handleOpenCommand = () => {
    soundEngine.playSwitch(true);
    openCommandPalette();
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={handleOpenCommand}
        aria-label="Open quick jump menu (Ctrl+K)"
        title="Quick jump (Ctrl+K)"
        className="btn-tactile flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] sm:h-9 sm:w-auto sm:gap-1.5 sm:px-3"
      >
        <Search size={14} strokeWidth={1.9} />
        <span className="hidden font-mono-tech text-[12px] text-[var(--fg-muted)] sm:inline">⌘K</span>
      </button>

      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={soundOn ? 'Mute interface sounds' : 'Enable interface sounds'}
        title={soundOn ? 'Sound on (M)' : 'Sound muted (M)'}
        className="btn-tactile flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] sm:h-9 sm:w-9"
      >
        <IconSwap
          swapped={!soundOn}
          sizeClass="h-4 w-4"
          defaultIcon={<Volume2 size={16} strokeWidth={1.8} />}
          swappedIcon={<VolumeX size={16} strokeWidth={1.8} />}
        />
      </button>

      <button
        type="button"
        onClick={handleToggleTheme}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={isDark ? 'Switch to Paper Light (T)' : 'Switch to Studio Dark (T)'}
        className="btn-tactile flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)] sm:h-9 sm:w-9"
      >
        <IconSwap
          swapped={!isDark}
          sizeClass="h-4 w-4"
          defaultIcon={<Sun size={16} strokeWidth={1.8} />}
          swappedIcon={<Moon size={16} strokeWidth={1.8} />}
        />
      </button>

      <span className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </span>
    </div>
  );
}
