import { useState } from 'react';
import { TextMorph } from 'torph/react';
import { toast } from 'sonner';
import { Check, Copy } from 'lucide-react';
import { soundEngine } from '@/features/audio/sound-engine';
import { IconSwap } from './IconSwap';

interface CopyActionButtonProps {
  value: string;
  label: string;
  copiedLabel?: string;
  toastMessage?: string;
  variant?: 'primary' | 'subtle';
  className?: string;
}

export function CopyActionButton({
  value,
  label,
  copiedLabel = 'Copied',
  toastMessage,
  variant = 'primary',
  className = '',
}: CopyActionButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(value);
    soundEngine.playLockIn();
    setCopied(true);
    toast.success(toastMessage ?? `${label} copied`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`btn-tactile inline-flex h-11 items-center gap-2 rounded-full px-4 meta-sm font-medium sm:h-10 ${
        variant === 'primary'
          ? ''
          : 'border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] text-[var(--fg-primary)] hover:border-[var(--border-strong)]'
      } ${className}`}
      style={
        variant === 'primary'
          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
          : undefined
      }
    >
      <IconSwap
        swapped={copied}
        sizeClass="h-3.5 w-3.5"
        defaultIcon={<Copy size={14} strokeWidth={1.9} />}
        swappedIcon={<Check size={14} strokeWidth={2.2} />}
      />
      <TextMorph>{copied ? copiedLabel : label}</TextMorph>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? (toastMessage ?? `${label} copied`) : ''}
      </span>
    </button>
  );
}
