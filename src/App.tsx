import Lenis from 'lenis';
import { lazy, Suspense, useEffect, useState } from 'react';
import { AiPostureSection } from './components/AiPostureSection';
import { AlgorithmCards } from './components/AlgorithmCards';
import { AppPreviews } from './components/AppPreviews';
import { BleCommandBuilder } from './components/BleCommandBuilder';
import { ComponentsBom } from './components/ComponentsBom';
import { DataFlow } from './components/DataFlow';
import { Downloads } from './components/Downloads';
import { FeatureTabs } from './components/FeatureTabs';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { OledSimulator } from './components/OledSimulator';
import { Overview } from './components/Overview';
import { ScreenGallery } from './components/ScreenGallery';
import { TechStack } from './components/TechStack';
import { VideoModal } from './components/VideoModal';
import type { DeviceHardwareMode } from './three/oledTexture';

const Device3D = lazy(() =>
  import('./components/Device3D').then((m) => ({ default: m.Device3D }))
);

export function App() {
  const [videoOpen, setVideoOpen] = useState(false);
  const [deviceMode, setDeviceMode] = useState<DeviceHardwareMode>('idle');
  const [alarmColor, setAlarmColor] = useState('#22D3EE');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const lenis = new Lenis({ duration: 1.0, smoothWheel: true });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const triggerAlarmPreviewOn3D = () => {
    setDeviceMode('alarm');
    document.getElementById('hardware-3d')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
      <Navbar onOpenVideo={() => setVideoOpen(true)} />
      <main>
        <Hero onOpenVideo={() => setVideoOpen(true)} paused={videoOpen} />
        <Overview />
        <Suspense
          fallback={
            <section
              id="hardware-3d"
              className="section-band py-24 text-center font-mono text-xs text-[#A1A1AA]"
            >
              Loading interactive 3D hardware teardown...
            </section>
          }
        >
          <Device3D
            mode={deviceMode}
            onModeChange={setDeviceMode}
            alarmColor={alarmColor}
          />
        </Suspense>
        <DataFlow />
        <ComponentsBom />
        <FeatureTabs
          alarmColor={alarmColor}
          onAlarmColorChange={setAlarmColor}
          onPreviewAlarmOn3D={triggerAlarmPreviewOn3D}
        />
        <ScreenGallery />
        <OledSimulator />
        <AlgorithmCards />
        <AiPostureSection />
        <AppPreviews
          alarmColor={alarmColor}
          onSelectAlarmColor={(hex) => {
            setAlarmColor(hex);
            setDeviceMode('alarm');
          }}
          onTriggerDeviceSyncEffect={() => setDeviceMode('alarm')}
        />
        <BleCommandBuilder />
        <TechStack />
        <Downloads />
      </main>
      <Footer />
      <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />
    </div>
  );
}

export default App;
