import { isSoundOn } from '@/stores/audio';
import type { ProjectVisualPattern } from '@/features/projects/project-themes';

// Minor pentatonic semitone offsets for "no wrong notes" tactile audio
const PENTATONIC_OFFSETS = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27];
const BASE_C4_HZ = 261.63;

export type ProjectTransitionSoundPreset =
  | 'audio-wave'
  | 'rec-shutter'
  | 'midi-cascade'
  | 'bbox-scan'
  | 'ecg-pulse'
  | 'iris-aperture'
  | 'diagnostic-grid'
  | 'blueprint-fold';

export type PortalSoundId = 'about' | 'lab' | 'projects' | 'now' | 'contact';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private longNoiseBuffer: AudioBuffer | null = null;
  private unlocked = false;
  private listenersAttached = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.attachUnlockListeners();
    }
  }

  private attachUnlockListeners() {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;

    const unlockOnGesture = () => {
      this.unlocked = true;
      if (isSoundOn()) {
        this.getContext(true);
      }
      window.removeEventListener('pointerdown', unlockOnGesture, true);
      window.removeEventListener('keydown', unlockOnGesture, true);
      window.removeEventListener('touchstart', unlockOnGesture, true);
    };

    window.addEventListener('pointerdown', unlockOnGesture, { capture: true, passive: true });
    window.addEventListener('keydown', unlockOnGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockOnGesture, { capture: true, passive: true });
  }

  private canActivate(allowUnlock: boolean): boolean {
    if (typeof window === 'undefined' || !isSoundOn()) return false;
    if (this.unlocked) return true;
    if (!allowUnlock) {
      const ua = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } })
        .userActivation;
      if (ua?.hasBeenActive) {
        this.unlocked = true;
        return true;
      }
      return false;
    }
    this.unlocked = true;
    return true;
  }

  private getContext(allowUnlock: boolean): AudioContext | null {
    if (!this.canActivate(allowUnlock)) return null;

    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        this.ctx = new AudioCtor();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      if (!allowUnlock) return null;
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx.state === 'running' || allowUnlock ? this.ctx : null;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.065);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.34));
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private getLongNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.longNoiseBuffer && this.longNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.longNoiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.32);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      // Soft pink-ish filtered noise for natural paper & air foley
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.08 * white) / 1.08;
      data[i] = lastOut * 3.2;
    }
    this.longNoiseBuffer = buffer;
    return buffer;
  }

  /** Helper: synthesize one realistic matte cardstock slide/flick at time `t` */
  private scheduleCardFlick(
    ctx: AudioContext,
    t: number,
    pitchOffset = 0,
    volume = 0.095
  ) {
    // 1. Paper friction brush (shaped bandpass noise sweep)
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const baseHz = 1950 + pitchOffset * 210;
    bp.frequency.setValueAtTime(baseHz, t);
    bp.frequency.exponentialRampToValueAtTime(baseHz * 1.65, t + 0.042);
    bp.Q.setValueAtTime(1.15, t);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(700, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.052);

    src.connect(bp);
    bp.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.058);

    // 2. Subtle cardstock corner snap (tiny woody low-mid pop)
    const snap = ctx.createOscillator();
    const sGain = ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(340 + pitchOffset * 28, t + 0.003);
    snap.frequency.exponentialRampToValueAtTime(145, t + 0.022);

    sGain.gain.setValueAtTime(volume * 0.32, t + 0.003);
    sGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.024);

    snap.connect(sGain);
    sGain.connect(ctx.destination);
    snap.start(t + 0.003);
    snap.stop(t + 0.028);
  }

  /** Realistic matte playing-card flick when gliding across cards on the Home Deck */
  playCardFlick(cardIndex = 0) {
    const ctx = this.getContext(false);
    if (!ctx || ctx.state !== 'running') return;
    this.scheduleCardFlick(ctx, ctx.currentTime, cardIndex - 2, 0.095);
  }

  /** Realistic 5-card riffle gather into a neat stack for the Deck Retract SVG transition */
  playDeckGather() {
    const ctx = this.getContext(true);
    if (!ctx) return;
    const now = ctx.currentTime;

    // 4 staggered soft card slides collapsing inward
    [0, 0.032, 0.062, 0.092].forEach((offset, i) => {
      this.scheduleCardFlick(ctx, now + offset, 2 - i, 0.072);
    });

    // Soft matte stack settle thump
    const settleT = now + 0.12;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(142, settleT);
    osc.frequency.exponentialRampToValueAtTime(62, settleT + 0.055);
    gain.gain.setValueAtTime(0.075, settleT);
    gain.gain.exponentialRampToValueAtTime(0.0008, settleT + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(settleT);
    osc.stop(settleT + 0.07);
  }

  /** Subtle air-swoosh + precision tick for directional arrow SVG transitions (NEXT / PREV / BACK) */
  playDirectionalSwoosh(direction: 'next' | 'prev' = 'next') {
    const ctx = this.getContext(true);
    if (!ctx) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.getLongNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(1.8, now);
    bp.frequency.setValueAtTime(direction === 'next' ? 850 : 2100, now);
    bp.frequency.exponentialRampToValueAtTime(direction === 'next' ? 2350 : 780, now + 0.13);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.075, now + 0.03);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.145);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.16);

    // Subtle glass guide tone matching the gliding arrow vector
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(direction === 'next' ? 520 : 660, now + 0.015);
    osc.frequency.exponentialRampToValueAtTime(direction === 'next' ? 740 : 460, now + 0.11);
    oGain.gain.setValueAtTime(0.04, now + 0.015);
    oGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now + 0.015);
    osc.stop(now + 0.13);
  }

  /** Per-portal subtle SVG-matched foley when entering a portal card from the Deck */
  playPortalTransition(portalId: PortalSoundId) {
    const ctx = this.getContext(true);
    if (!ctx) return;
    const now = ctx.currentTime;

    // Slight card pull foley first (since you opened a card from the hand!)
    this.scheduleCardFlick(ctx, now, 1, 0.065);

    if (portalId === 'now') {
      // Mechanical watch escapement tick-tock matching spinning clock hand SVG
      [0.04, 0.14].forEach((offset, i) => {
        const src = ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(i === 0 ? 3400 : 2500, now + offset);
        bp.Q.setValueAtTime(6.0, now + offset);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.09, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.018);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now + offset);
        src.stop(now + offset + 0.025);
      });
      return;
    }

    if (portalId === 'contact') {
      // Soft concentric radar/radio sonar ping + quiet echo matching expanding rings SVG
      [
        { offset: 0.03, vol: 0.06 },
        { offset: 0.15, vol: 0.025 },
      ].forEach(({ offset, vol }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(988, now + offset);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(vol, now + offset + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
      return;
    }

    if (portalId === 'lab') {
      // Spinning orbital harmonic chime matching 3-ellipse atom SVG
      [523.25, 783.99].forEach((hz, i) => {
        const t = now + 0.03 + i * 0.045;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.055, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
      return;
    }

    if (portalId === 'projects') {
      // Clean drafting blueprint ruler ticks matching modular frame SVG
      [0.04, 0.105].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(i === 0 ? 640 : 880, now + offset);
        osc.frequency.exponentialRampToValueAtTime(i === 0 ? 480 : 660, now + offset + 0.035);
        g.gain.setValueAtTime(0.05, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.045);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.05);
      });
      return;
    }

    // about: subtle concentric optical focus lock
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now + 0.035);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.14);
    g.gain.setValueAtTime(0.05, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + 0.035);
    osc.stop(now + 0.18);
  }

  /** Exact SVG-matched procedural foley for every project transition motif */
  playProjectPattern(pattern: ProjectVisualPattern) {
    const ctx = this.getContext(true);
    if (!ctx) return;
    const now = ctx.currentTime;

    if (pattern === 'waveform') {
      // Studio broadcast mic-check sweep
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.1);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    if (pattern === 'oscillator') {
      // Electronic crank-tooth pulse train (5 crisp short trigger ticks)
      [0, 0.028, 0.056, 0.084, 0.132].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i === 4 ? 720 : 520, now + offset);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now + offset);
        g.gain.setValueAtTime(0.04, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.018);
        osc.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.022);
      });
      return;
    }

    if (pattern === 'midi') {
      // 4-note pentatonic harp cascade matching falling MIDI note bars
      [5, 7, 8, 10].forEach((pIdx, step) => {
        const t = now + step * 0.048;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(BASE_C4_HZ * Math.pow(2, PENTATONIC_OFFSETS[pIdx] / 12), t);
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.18);
      });
      return;
    }

    if (pattern === 'aquarium') {
      // Liquid water bubble bloop matching aquarium wave + bubbles SVG
      [
        { offset: 0, f1: 290, f2: 760, dur: 0.075 },
        { offset: 0.085, f1: 420, f2: 1080, dur: 0.065 },
      ].forEach(({ offset, f1, f2, dur }) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f1, t);
        osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.07, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.015);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      });
      return;
    }

    if (pattern === 'thermal') {
      // Subtle cooling fan air spin-up matching rotating fan blades SVG
      const src = ctx.createBufferSource();
      src.buffer = this.getLongNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(2.6, now);
      bp.frequency.setValueAtTime(340, now);
      bp.frequency.exponentialRampToValueAtTime(1280, now + 0.22);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.26);
      return;
    }

    if (pattern === 'iris' || pattern === 'watermelon') {
      // Crisp optical camera aperture shutter double-click matching aperture ring SVG
      [0, 0.055].forEach((offset, i) => {
        const src = ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(i === 0 ? 2900 : 1900, now + offset);
        bp.Q.setValueAtTime(2.4, now + offset);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.085, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.026);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now + offset);
        src.stop(now + offset + 0.032);
      });
      return;
    }

    if (pattern === 'ecg') {
      // Soft medical ECG heartbeat + gentle monitor blip matching ECG waveform SVG
      const thump = ctx.createOscillator();
      const tGain = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(110, now);
      thump.frequency.exponentialRampToValueAtTime(52, now + 0.06);
      tGain.gain.setValueAtTime(0.08, now);
      tGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
      thump.connect(tGain);
      tGain.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.075);

      const blip = ctx.createOscillator();
      const bGain = ctx.createGain();
      blip.type = 'sine';
      blip.frequency.setValueAtTime(1180, now + 0.075);
      bGain.gain.setValueAtTime(0.045, now + 0.075);
      bGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.145);
      blip.connect(bGain);
      bGain.connect(ctx.destination);
      blip.start(now + 0.075);
      blip.stop(now + 0.155);
      return;
    }

    if (pattern === 'bbox' || pattern === 'ids') {
      // Precision optical/radar scanner target lock chirp
      [0, 0.07].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i === 0 ? 780 : 1240, now + offset);
        osc.frequency.exponentialRampToValueAtTime(i === 0 ? 960 : 1480, now + offset + 0.05);
        g.gain.setValueAtTime(0.055, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.06);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.065);
      });
      return;
    }

    if (pattern === 'dfs' || pattern === 'etl' || pattern === 'sarcasm') {
      // 3-node data routing micro-pings matching branching node graph SVG
      [587.33, 739.99, 987.77].forEach((hz, i) => {
        const t = now + i * 0.045;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, t);
        g.gain.setValueAtTime(0.045, t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.075);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.085);
      });
      return;
    }

    if (pattern === 'algorithm' || pattern === 'carprice') {
      // Crisp 4-step ascending plot/sorting ticks matching polyline graph SVG
      [0, 2, 4, 7].forEach((pIdx, i) => {
        const t = now + i * 0.036;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(BASE_C4_HZ * 1.5 * Math.pow(2, PENTATONIC_OFFSETS[pIdx] / 12), t);
        g.gain.setValueAtTime(0.048, t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.07);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.08);
      });
      return;
    }

    // blueprint & diagnostic: architectural sheet slide + drafting click
    this.scheduleCardFlick(ctx, now, 0, 0.075);
    const click = ctx.createOscillator();
    const cGain = ctx.createGain();
    click.type = 'sine';
    click.frequency.setValueAtTime(840, now + 0.065);
    click.frequency.exponentialRampToValueAtTime(420, now + 0.11);
    cGain.gain.setValueAtTime(0.045, now + 0.065);
    cGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    click.connect(cGain);
    cGain.connect(ctx.destination);
    click.start(now + 0.065);
    click.stop(now + 0.125);
  }

  /** Ultra-crisp hover tick for lists, filters, and controls */
  playHoverTick(stepIndex = 0) {
    const ctx = this.getContext(false);
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const semitone = PENTATONIC_OFFSETS[Math.abs(stepIndex) % 5];
    const freq = 520 * Math.pow(2, semitone / 12);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.018);

    gain.gain.setValueAtTime(0.048, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.025);
  }

  /** Soft harp/string pluck for mouse-reactive elastic strings in Lab & Notes */
  playStringPluck(stringIndex = 0, intensity = 0.7) {
    const ctx = this.getContext(false);
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const semitone = PENTATONIC_OFFSETS[Math.abs(stringIndex) % PENTATONIC_OFFSETS.length];
    const freq = BASE_C4_HZ * Math.pow(2, semitone / 12);
    const vol = Math.min(0.11, Math.max(0.02, intensity * 0.09));

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.26);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Tactical confirmation thud when committing an action */
  playLockIn() {
    const ctx = this.getContext(true);
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.055);
    gain.gain.setValueAtTime(0.095, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(2.0, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.07, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  /** Backwards-compatible wrapper */
  playPageTurn(direction: 'next' | 'prev' | 'deck' = 'next') {
    if (direction === 'deck') {
      this.playDeckGather();
    } else {
      this.playDirectionalSwoosh(direction);
    }
  }

  /** Backwards-compatible wrapper */
  playProjectTransition(preset: ProjectTransitionSoundPreset) {
    const map: Record<ProjectTransitionSoundPreset, ProjectVisualPattern> = {
      'audio-wave': 'waveform',
      'rec-shutter': 'bbox',
      'midi-cascade': 'midi',
      'bbox-scan': 'bbox',
      'ecg-pulse': 'ecg',
      'iris-aperture': 'iris',
      'diagnostic-grid': 'diagnostic',
      'blueprint-fold': 'blueprint',
    };
    this.playProjectPattern(map[preset] ?? 'diagnostic');
  }

  /** Mechanical switch snap for toggles & tactile toys */
  playSwitch(on = true) {
    const ctx = this.getContext(true);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(on ? 420 : 310, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 740 : 190, now + 0.028);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  /** Staggered playing-card riffle for deck shuffle (R key) */
  playShuffle() {
    this.playDeckGather();
  }

  /** Crisp osu! / FPS hit confirmation sound */
  playHitConfirm(combo = 1, perfect = true) {
    const ctx = this.getContext(true);
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1600, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.11, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pitchBoost = Math.min(combo, 12) * 18;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime((perfect ? 880 : 620) + pitchBoost, now);
    osc.frequency.exponentialRampToValueAtTime((perfect ? 1180 : 720) + pitchBoost, now + 0.045);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playMiss() {
    const ctx = this.getContext(true);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.09);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  /** Musical pentatonic tone for resonance & pads */
  playSynthNote(padIndex: number) {
    const ctx = this.getContext(true);
    if (!ctx) return;
    const now = ctx.currentTime;
    const semitone = PENTATONIC_OFFSETS[Math.abs(padIndex) % PENTATONIC_OFFSETS.length];
    const freq = BASE_C4_HZ * Math.pow(2, semitone / 12);

    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(640, now + 0.32);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.38);
    sub.stop(now + 0.38);
  }
}

export const soundEngine = new SoundEngine();
