import { getProjectThemeProfile } from './project-themes';
import { AcousticStudioWorld } from './worlds/AcousticStudioWorld';
import { EdgeVisionWorld } from './worlds/EdgeVisionWorld';
import { NeuroTelemetryWorld } from './worlds/NeuroTelemetryWorld';
import { OpticalLensWorld } from './worlds/OpticalLensWorld';
import { MidiBardWorld } from './worlds/MidiBardWorld';
import { WorkshopLedgerWorld } from './worlds/WorkshopLedgerWorld';
import { BlueprintCanvasWorld } from './worlds/BlueprintCanvasWorld';
import { SignalOscillatorWorld } from './worlds/SignalOscillatorWorld';
import { AlgorithmVizWorld } from './worlds/AlgorithmVizWorld';
import { WatermelonVisionWorld } from './worlds/WatermelonVisionWorld';
import { AquariumTankWorld } from './worlds/AquariumTankWorld';
import { ThermalFanWorld } from './worlds/ThermalFanWorld';
import { CloudEdgeDfsWorld } from './worlds/CloudEdgeDfsWorld';
import { BpsEtlWorld } from './worlds/BpsEtlWorld';
import { IotIdsWorld } from './worlds/IotIdsWorld';
import { CarPriceWorld } from './worlds/CarPriceWorld';
import { SarcasmAttentionWorld } from './worlds/SarcasmAttentionWorld';

interface ProjectHeroExperienceProps {
  slug: string;
  title: string;
  accent: string;
  coverStyle: string;
}

export function ProjectHeroExperience({
  slug,
  title,
  accent,
  coverStyle,
}: ProjectHeroExperienceProps) {
  const profile = getProjectThemeProfile(slug, accent, coverStyle);
  const col = profile.accent || accent;

  switch (profile.pattern) {
    case 'waveform':
      return <AcousticStudioWorld accent={col} />;
    case 'bbox':
      return <EdgeVisionWorld accent={col} />;
    case 'ecg':
      return <NeuroTelemetryWorld accent={col} />;
    case 'iris':
      return <OpticalLensWorld accent={col} />;
    case 'midi':
      return <MidiBardWorld accent={col} />;
    case 'diagnostic':
      return <WorkshopLedgerWorld accent={col} />;
    case 'blueprint':
      return <BlueprintCanvasWorld accent={col} />;
    case 'oscillator': {
      const variant =
        slug === 'ignition-coil-simulator'
          ? 'ignition-dwell'
          : slug === 'pattern-gen'
            ? 'tooth-editor'
            : 'crank-cam';
      return <SignalOscillatorWorld accent={col} title={title} variant={variant} />;
    }
    case 'watermelon':
      return <WatermelonVisionWorld accent={col} />;
    case 'aquarium':
      return <AquariumTankWorld accent={col} />;
    case 'thermal':
      return <ThermalFanWorld accent={col} />;
    case 'dfs':
      return <CloudEdgeDfsWorld accent={col} />;
    case 'etl':
      return <BpsEtlWorld accent={col} />;
    case 'ids':
      return <IotIdsWorld accent={col} />;
    case 'carprice':
      return <CarPriceWorld accent={col} />;
    case 'sarcasm':
      return <SarcasmAttentionWorld accent={col} />;
    case 'algorithm':
    default:
      return <AlgorithmVizWorld accent={col} title={title} />;
  }
}
