import type { ProjectTransitionSoundPreset } from '@/features/audio/sound-engine';

export type ProjectTransitionPreset = ProjectTransitionSoundPreset;

export type ProjectLayoutVariant =
  | 'split-dossier'
  | 'studio-console'
  | 'telemetry-hud'
  | 'canvas-workbench';

export type ProjectVisualPattern =
  | 'waveform'
  | 'midi'
  | 'bbox'
  | 'ecg'
  | 'iris'
  | 'diagnostic'
  | 'blueprint'
  | 'oscillator'
  | 'algorithm'
  | 'watermelon'
  | 'aquarium'
  | 'thermal'
  | 'dfs'
  | 'etl'
  | 'ids'
  | 'carprice'
  | 'sarcasm';

export interface ProjectThemeProfile {
  preset: ProjectTransitionPreset;
  layoutVariant: ProjectLayoutVariant;
  badge: string;
  transitionTag: string;
  heroLabel: string;
  accent: string;
  surfaceTint: string;
  pattern: ProjectVisualPattern;
}

const PRESETS_BY_SLUG: Record<string, ProjectThemeProfile> = {
  'mic-hp': {
    preset: 'audio-wave',
    layoutVariant: 'studio-console',
    badge: '48 kHz · RUST WASAPI + RNNOISE',
    transitionTag: 'ROUTING VIRTUAL MIC',
    heroLabel: 'Live Broadcast DSP Console',
    accent: '#049AF4',
    surfaceTint: 'rgba(4, 154, 244, 0.14)',
    pattern: 'waveform',
  },
  'capstone-multitech': {
    preset: 'diagnostic-grid',
    layoutVariant: 'split-dossier',
    badge: 'NEXT.JS 15 · PRISMA · POSTGRES 18',
    transitionTag: 'OPENING SERVICE LEDGER',
    heroLabel: 'BR-03 Workshop Operations',
    accent: '#0484D1',
    surfaceTint: 'rgba(4, 132, 209, 0.14)',
    pattern: 'diagnostic',
  },
  cognipulse: {
    preset: 'ecg-pulse',
    layoutVariant: 'split-dossier',
    badge: 'ICONFEST 2026 · NASA PVT',
    transitionTag: 'SYNCING NEURO-TELEMETRY',
    heroLabel: 'PVT Reaction & Braking Lab',
    accent: '#06B6D4',
    surfaceTint: 'rgba(6, 182, 212, 0.13)',
    pattern: 'ecg',
  },
  mydria: {
    preset: 'iris-aperture',
    layoutVariant: 'split-dossier',
    badge: 'APTOS 2019 · QWK 0.9228',
    transitionTag: 'FOCUSING OPTICAL LENS',
    heroLabel: 'Fundus vs Grad-CAM++ Lens',
    accent: '#3B82F6',
    surfaceTint: 'rgba(59, 130, 246, 0.13)',
    pattern: 'iris',
  },
  'yolo26-edge-vision': {
    preset: 'bbox-scan',
    layoutVariant: 'telemetry-hud',
    badge: 'CPU-ONLY · 59.98 FPS INT8',
    transitionTag: 'CALIBRATING INT8 DETECTOR',
    heroLabel: 'Virtual Counting Line Simulator',
    accent: '#0EA5E9',
    surfaceTint: 'rgba(14, 165, 233, 0.13)',
    pattern: 'bbox',
  },
  'wwm-autobard': {
    preset: 'midi-cascade',
    layoutVariant: 'studio-console',
    badge: '36-KEY MIDI · SKY SHEETS',
    transitionTag: 'LOADING SCORE ENGINE',
    heroLabel: 'Live Auto-Bard Sequence Board',
    accent: '#38BDF8',
    surfaceTint: 'rgba(56, 189, 248, 0.13)',
    pattern: 'midi',
  },
  'gudang-diagram': {
    preset: 'blueprint-fold',
    layoutVariant: 'canvas-workbench',
    badge: 'FASTAPI · SVG ANNOTATION',
    transitionTag: 'UNFOLDING WIRING SHEET',
    heroLabel: 'Drawable ECU Blueprint Canvas',
    accent: '#23A9FA',
    surfaceTint: 'rgba(35, 169, 250, 0.12)',
    pattern: 'blueprint',
  },
  ecusniff: {
    preset: 'ecg-pulse',
    layoutVariant: 'studio-console',
    badge: 'ESP32 · FREERTOS · CKP/CMP',
    transitionTag: 'GENERATING CRANK SIGNAL',
    heroLabel: 'CKP / CMP Tooth Signal Simulator',
    accent: '#049AF4',
    surfaceTint: 'rgba(4, 154, 244, 0.13)',
    pattern: 'oscillator',
  },
  'ignition-coil-simulator': {
    preset: 'ecg-pulse',
    layoutVariant: 'studio-console',
    badge: 'ESP32-S3 · DUAL-CORE RTOS',
    transitionTag: 'ARMING COIL BENCH',
    heroLabel: 'Ignition Dwell Bench Simulator',
    accent: '#23A9FA',
    surfaceTint: 'rgba(35, 169, 250, 0.13)',
    pattern: 'oscillator',
  },
  'pattern-gen': {
    preset: 'blueprint-fold',
    layoutVariant: 'canvas-workbench',
    badge: 'SVELTE · CANVAS SIGNAL LAB',
    transitionTag: 'COMPILING TOOTH PATTERN',
    heroLabel: 'Web Crank/Cam Pattern Lab',
    accent: '#38BDF8',
    surfaceTint: 'rgba(56, 189, 248, 0.13)',
    pattern: 'oscillator',
  },
  'control-fan-radiator': {
    preset: 'diagnostic-grid',
    layoutVariant: 'studio-console',
    badge: 'ARDUINO NANO · OLED · ECT',
    transitionTag: 'READING ECT SENSOR',
    heroLabel: 'ECT Thermal Hysteresis Relay',
    accent: '#0484D1',
    surfaceTint: 'rgba(4, 132, 209, 0.13)',
    pattern: 'thermal',
  },
  aquarius: {
    preset: 'audio-wave',
    layoutVariant: 'telemetry-hud',
    badge: 'ESP32 · MQTT · BUN · GENAI',
    transitionTag: 'LINKING AQUARIUM TELEMETRY',
    heroLabel: 'Smart Aquarium Water Telemetry',
    accent: '#06B6D4',
    surfaceTint: 'rgba(6, 182, 212, 0.14)',
    pattern: 'aquarium',
  },
  'rosetta-hub': {
    preset: 'midi-cascade',
    layoutVariant: 'canvas-workbench',
    badge: '100+ VISUALIZATIONS · TS',
    transitionTag: 'RENDERING ALGORITHM GRAPH',
    heroLabel: 'Interactive Algorithm Visualizer',
    accent: '#23A9FA',
    surfaceTint: 'rgba(35, 169, 250, 0.13)',
    pattern: 'algorithm',
  },
  'melon-ai': {
    preset: 'iris-aperture',
    layoutVariant: 'split-dossier',
    badge: 'NEXT.JS 16 · BUN · AI VISION',
    transitionTag: 'SCANNING RIPENESS MODEL',
    heroLabel: 'Watermelon Ripeness Vision Lab',
    accent: '#0EA5E9',
    surfaceTint: 'rgba(14, 165, 233, 0.13)',
    pattern: 'watermelon',
  },
  hybridfs: {
    preset: 'diagnostic-grid',
    layoutVariant: 'telemetry-hud',
    badge: 'PYTHON · CLOUD-EDGE DFS',
    transitionTag: 'ROUTING EDGE SHARDS',
    heroLabel: 'Cloud-Edge Shard Router',
    accent: '#38BDF8',
    surfaceTint: 'rgba(56, 189, 248, 0.13)',
    pattern: 'dfs',
  },
  'etl-bps-dashboard': {
    preset: 'diagnostic-grid',
    layoutVariant: 'canvas-workbench',
    badge: 'PYTHON ETL · BPS WEB API',
    transitionTag: 'LOADING ANALYTICS PIPELINE',
    heroLabel: 'BPS Socioeconomic ETL Pipeline',
    accent: '#049AF4',
    surfaceTint: 'rgba(4, 154, 244, 0.13)',
    pattern: 'etl',
  },
  'iot-dos-forensics-ids': {
    preset: 'bbox-scan',
    layoutVariant: 'telemetry-hud',
    badge: 'BOT-IOT · ML IDS · FORENSICS',
    transitionTag: 'INSPECTING TRAFFIC ANOMALIES',
    heroLabel: 'Packet Forensics Inspector',
    accent: '#3B82F6',
    surfaceTint: 'rgba(59, 130, 246, 0.13)',
    pattern: 'ids',
  },
  'car-price-prediction': {
    preset: 'diagnostic-grid',
    layoutVariant: 'split-dossier',
    badge: 'CRISP-DM · FASTAPI',
    transitionTag: 'LOADING REGRESSION MODEL',
    heroLabel: 'Resale Value Regression Lab',
    accent: '#0484D1',
    surfaceTint: 'rgba(4, 132, 209, 0.13)',
    pattern: 'carprice',
  },
  'idsarcasm-reproduction': {
    preset: 'bbox-scan',
    layoutVariant: 'canvas-workbench',
    badge: 'PYTORCH · XLM-ROBERTA',
    transitionTag: 'EVALUATING TRANSFORMER',
    heroLabel: 'Indonesian Sarcasm Attention Lab',
    accent: '#0EA5E9',
    surfaceTint: 'rgba(14, 165, 233, 0.13)',
    pattern: 'sarcasm',
  },
};

export function getProjectThemeProfile(
  slug: string,
  fallbackAccent = '#049AF4',
  coverStyle = 'grid'
): ProjectThemeProfile {
  const exact = PRESETS_BY_SLUG[slug];
  if (exact) return exact;

  const pattern: ProjectVisualPattern =
    coverStyle === 'waveform'
      ? 'waveform'
      : coverStyle === 'midi'
        ? 'midi'
        : coverStyle === 'split-frame'
          ? 'bbox'
          : coverStyle === 'signal'
            ? 'oscillator'
            : 'algorithm';

  return {
    preset: 'diagnostic-grid',
    layoutVariant: 'canvas-workbench',
    badge: 'CASE STUDY',
    transitionTag: 'LOADING WORKSPACE',
    heroLabel: 'Interactive Project Stage',
    accent: fallbackAccent,
    surfaceTint: 'rgba(4, 154, 244, 0.12)',
    pattern,
  };
}
