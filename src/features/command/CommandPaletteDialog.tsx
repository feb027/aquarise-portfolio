import { Dialog } from '@base-ui/react/dialog';
import { Command } from 'cmdk';
import { toast } from 'sonner';
import {
  navigateWithDirection,
  openProjectWithTransition,
} from '@/lib/navigation';
import {
  Compass,
  Copy,
  Crosshair,
  Download,
  FileText,
  FolderKanban,
  Moon,
  Search,
  Volume2,
} from 'lucide-react';
import { PORTAL_CARDS, PROFILE } from '@/data/profile';
import { toggleTheme } from '@/stores/theme';
import { toggleSound } from '@/stores/audio';
import { soundEngine } from '@/features/audio/sound-engine';
import type { CommandProjectItem } from './CommandPaletteLoader';

interface CommandPaletteDialogProps {
  open: boolean;
  onClose: () => void;
  projects: CommandProjectItem[];
}

export function CommandPaletteDialog({ open, onClose, projects }: CommandPaletteDialogProps) {
  const go = (href: string) => {
    onClose();
    navigateWithDirection(href, href === '/' ? 'deck' : 'enter');
  };

  const goProject = (proj: CommandProjectItem) => {
    onClose();
    openProjectWithTransition(proj.slug, proj.title, proj.accent);
  };

  const copyText = (text: string, label: string) => {
    void navigator.clipboard?.writeText(text);
    soundEngine.playLockIn();
    toast.success(`${label} copied to clipboard`);
    onClose();
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[4px] transition-opacity duration-150" />
        <Dialog.Popup className="fixed top-[14vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-[560px] -translate-x-1/2 overflow-hidden rounded-[18px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--fg-primary)] shadow-[var(--shadow-dock)]">
          <Dialog.Title className="sr-only">Command palette</Dialog.Title>
          <Command label="Site command palette" className="flex flex-col">
            <div className="flex items-center gap-2.5 border-b border-[var(--border-hairline)] px-4 py-3.5">
              <Search size={16} className="shrink-0 text-[var(--fg-muted)]" />
              <Command.Input
                autoFocus
                placeholder="Jump to a portal, project, or action..."
                className="w-full bg-transparent text-[16px] text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] focus:outline-none sm:text-[15px]"
              />
              <kbd className="rounded-md border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono-tech text-[13px] text-[var(--fg-muted)]">
                ESC
              </kbd>
            </div>

            <Command.List className="max-h-[360px] overflow-y-auto overscroll-contain p-2 [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]">
              <Command.Empty className="py-8 text-center meta-sm text-[var(--fg-muted)]">
                No matching command or project.
              </Command.Empty>

              <Command.Group
                heading="Portals"
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[13px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--fg-muted)]"
              >
                <Command.Item
                  value="Home Deck"
                  onSelect={() => go('/')}
                  className="flex cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-[14px] text-[var(--fg-primary)] aria-selected:bg-[var(--bg-surface-elevated)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Compass size={15} className="text-[var(--fg-secondary)]" />
                    Home Deck
                  </span>
                  <span className="font-mono-tech text-[13px] text-[var(--fg-muted)]">/</span>
                </Command.Item>

                {PORTAL_CARDS.map((p) => (
                  <Command.Item
                    key={p.id}
                    value={`${p.title} ${p.subtitle}`}
                    onSelect={() => go(p.href)}
                    className="flex cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-[14px] text-[var(--fg-primary)] aria-selected:bg-[var(--bg-surface-elevated)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: p.accent }}
                        aria-hidden="true"
                      />
                      {p.title}
                    </span>
                    <span className="font-mono-tech text-[13px] text-[var(--fg-muted)]">
                      {p.href}
                    </span>
                  </Command.Item>
                ))}

                <Command.Item
                  value="Resume Curriculum Vitae CV"
                  onSelect={() => go('/resume')}
                  className="flex cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-[14px] text-[var(--fg-primary)] aria-selected:bg-[var(--bg-surface-elevated)]"
                >
                  <span className="flex items-center gap-2.5">
                    <FileText size={15} className="text-[var(--accent-bright)]" />
                    Interactive Resume
                  </span>
                  <span className="font-mono-tech text-[13px] text-[var(--fg-muted)]">/resume</span>
                </Command.Item>
              </Command.Group>

              <Command.Group
                heading="Projects"
                className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[13px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--fg-muted)]"
              >
                {projects.map((proj) => (
                  <Command.Item
                    key={proj.slug}
                    value={`${proj.title} ${proj.category}`}
                    onSelect={() => goProject(proj)}
                    className="flex cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-[14px] text-[var(--fg-primary)] aria-selected:bg-[var(--bg-surface-elevated)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <FolderKanban size={15} style={{ color: proj.accent }} />
                      {proj.title}
                    </span>
                    <span className="meta-sm capitalize text-[var(--fg-muted)]">
                      {proj.category}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Group
                heading="Quick actions"
                className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[13px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--fg-muted)]"
              >
                <Command.Item
                  value="Launch FPS & osu! Aim Trainer"
                  onSelect={() => go('/lab')}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[14px] aria-selected:bg-[var(--bg-surface-elevated)]"
                >
                  <Crosshair size={15} className="text-[var(--accent)]" />
                  Launch FPS & osu! Aim Trainer
                </Command.Item>

                <Command.Item
                  value="Toggle Dark Light Theme"
                  onSelect={() => {
                    const next = toggleTheme();
                    soundEngine.playSwitch(next === 'light');
                    toast(`Switched to ${next === 'dark' ? 'Studio Dark' : 'Paper Light'}`);
                    onClose();
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-[14px] aria-selected:bg-[var(--bg-surface-elevated)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Moon size={15} className="text-[var(--fg-secondary)]" />
                    Toggle theme (Studio Dark / Paper Light)
                  </span>
                  <kbd className="font-mono-tech text-[13px] text-[var(--fg-muted)]">T</kbd>
                </Command.Item>

                <Command.Item
                  value="Toggle Sound Mute Audio"
                  onSelect={() => {
                    const on = toggleSound();
                    if (on) soundEngine.playSwitch(true);
                    toast(on ? 'Interface sound enabled' : 'Interface sound muted');
                    onClose();
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-[14px] aria-selected:bg-[var(--bg-surface-elevated)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Volume2 size={15} className="text-[var(--fg-secondary)]" />
                    Toggle interface sound
                  </span>
                  <kbd className="font-mono-tech text-[13px] text-[var(--fg-muted)]">M</kbd>
                </Command.Item>

                <Command.Item
                  value="Copy email address"
                  onSelect={() => copyText(PROFILE.email, 'Email')}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[14px] aria-selected:bg-[var(--bg-surface-elevated)]"
                >
                  <Copy size={15} className="text-[var(--fg-secondary)]" />
                  Copy email ({PROFILE.email})
                </Command.Item>

                <Command.Item
                  value="Download CV Resume PDF ATS"
                  onSelect={() => {
                    soundEngine.playLockIn();
                    const a = document.createElement('a');
                    a.href = '/cv-febnawan.pdf';
                    a.download = 'CV-Febnawan-Fatur-Rochman.pdf';
                    a.click();
                    onClose();
                  }}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[14px] aria-selected:bg-[var(--bg-surface-elevated)]"
                >
                  <Download size={15} className="text-[var(--accent-bright)]" />
                  Download ATS CV (PDF)
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
