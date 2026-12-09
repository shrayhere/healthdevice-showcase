import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Component, type ErrorInfo, type ReactNode, useRef, useState } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Box, Layers, RotateCcw, RotateCw, Tag, Volume2, VolumeX, Zap } from 'lucide-react';
import { HARDWARE_COMPONENTS, type HardwareComponent } from '../data/components';
import { DeviceModel } from '../three/DeviceModel';
import type { DeviceHardwareMode } from '../three/oledTexture';

interface Device3DProps {
  mode: DeviceHardwareMode;
  onModeChange: (m: DeviceHardwareMode) => void;
  alarmColor: string;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(_err: Error, _info: ErrorInfo) {}
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const MODE_OPTIONS: { id: DeviceHardwareMode; label: string; ledDesc: string }[] = [
  { id: 'idle', label: 'Idle Home', ledDesc: 'Subtle cyan ready heartbeat' },
  { id: 'hr', label: 'Measure HR / SpO2', ledDesc: 'Live PPG waveform + Cyan LED' },
  { id: 'posture', label: 'Bad Posture', ledDesc: 'Solid Red Alert LED (>= 30 s)' },
  { id: 'alarm', label: 'Alarm Ringing', ledDesc: '200 ms custom RGB LED blink' },
  { id: 'lowpower', label: 'Low Power', ledDesc: 'OLED + MAX30102 powered off' },
];

const MODE_ORDER: DeviceHardwareMode[] = ['idle', 'hr', 'posture', 'alarm', 'lowpower'];
const INITIAL_CAM: [number, number, number] = [2.15, 0.55, 4.25];

function playPiezoTone(mode: DeviceHardwareMode) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const playBeep = (freq: number, startOffset: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
      gain.gain.setValueAtTime(0.035, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startOffset);
      osc.stop(ctx.currentTime + startOffset + dur);
    };
    if (mode === 'posture' || mode === 'alarm') {
      playBeep(2450, 0, 0.08);
      playBeep(2450, 0.14, 0.08);
    } else if (mode === 'hr') {
      playBeep(1760, 0, 0.06);
    } else {
      playBeep(1320, 0, 0.04);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Audio playback disabled in restricted context
  }
}

function hasWebGLSupport(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export function Device3D({ mode, onModeChange, alarmColor }: Device3DProps) {
  const [exploded, setExploded] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0.9);
  const [selectedId, setSelectedId] = useState<string>('esp32');
  const [showLabels, setShowLabels] = useState(false);
  const [gentleSway, setGentleSway] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [webglOk] = useState(() => hasWebGLSupport());
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const selected: HardwareComponent =
    HARDWARE_COMPONENTS.find((c) => c.id === selectedId) || HARDWARE_COMPONENTS[2];

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.object.position.set(...INITIAL_CAM);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleModeSwitch = (nextMode: DeviceHardwareMode) => {
    onModeChange(nextMode);
    if (soundEnabled) playPiezoTone(nextMode);
  };

  const handleCycleButton = () => {
    const idx = MODE_ORDER.indexOf(mode);
    const next = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
    handleModeSwitch(next);
  };

  const fallbackView = (
    <div className="flex h-full flex-col justify-between p-6">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-[#22D3EE]">2D LAYERED SCHEMATIC VIEW</span>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-[#A1A1AA]">
          Interactive Stack
        </span>
      </div>
      <div className="my-auto grid grid-cols-2 gap-3 sm:grid-cols-3">
        {HARDWARE_COMPONENTS.map((comp) => (
          <button
            key={comp.id}
            type="button"
            onClick={() => setSelectedId(comp.id)}
            className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
              selectedId === comp.id
                ? 'border-[#22D3EE] bg-[#22D3EE]/10 text-white'
                : 'border-white/[0.08] bg-white/[0.03] text-[#D4D4D8] hover:border-white/25'
            }`}
          >
            <div className="font-mono text-[10px] uppercase text-[#22D3EE]">{comp.category}</div>
            <div className="mt-0.5 text-xs font-semibold text-white">{comp.name}</div>
            <div className="mt-1 font-mono text-[10px] text-[#71717A]">{comp.partNumber}</div>
          </button>
        ))}
      </div>
      <p className="font-mono text-[11px] text-[#71717A]">
        Click any subsystem card to inspect pins, electrical interfaces, and firmware behavior.
      </p>
    </div>
  );

  return (
    <section id="hardware-3d" className="section-band py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
              Interactive Hardware Teardown
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Explore every layer inside the capsule.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              Drag to orbit, click Exploded View to separate all 10 hardware subsystems, or switch modes to watch the live OLED and RGB LED react.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setExploded((e) => !e);
                resetCamera();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                exploded
                  ? 'border-[#22D3EE] bg-[#22D3EE] text-[#09090B]'
                  : 'border-white/15 bg-white/[0.05] text-white hover:border-white/30'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {exploded ? 'Assemble Capsule' : 'Exploded View'}
            </button>

            <button
              type="button"
              onClick={() => setShowLabels((l) => !l)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                showLabels
                  ? 'border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#22D3EE]'
                  : 'border-white/10 bg-white/[0.03] text-[#A1A1AA] hover:text-white'
              }`}
            >
              <Tag className="h-3.5 w-3.5" />
              Labels
            </button>

            <button
              type="button"
              onClick={() => setGentleSway((r) => !r)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                gentleSway
                  ? 'border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#22D3EE]'
                  : 'border-white/10 bg-white/[0.03] text-[#A1A1AA] hover:text-white'
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" />
              Motion
            </button>

            <button
              type="button"
              onClick={resetCamera}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-white cursor-pointer"
              title="Reset camera angle to front face"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset View
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-[#22C55E]/50 bg-[#22C55E]/15 text-[#22C55E]'
                  : 'border-white/10 bg-white/[0.03] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              Buzzer Audio
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left: 3D Studio Viewport */}
          <div className="min-w-0 lg:col-span-7">
            <div className="relative h-[470px] w-full min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D12] sm:h-[540px]">
              {/* Mode selector bar */}
              <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="pointer-events-auto flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#09090B]/85 p-1 backdrop-blur-md">
                  {MODE_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleModeSwitch(m.id)}
                      className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                        mode === m.id
                          ? 'bg-white font-semibold text-[#09090B]'
                          : 'text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {exploded && (
                  <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090B]/85 px-3 py-1.5 backdrop-blur-md">
                    <span className="font-mono text-[10px] text-[#A1A1AA]">SPREAD</span>
                    <input
                      type="range"
                      min="0.2"
                      max="1.2"
                      step="0.05"
                      value={explodeAmount}
                      onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                      className="h-1.5 w-24 accent-[#22D3EE] cursor-pointer"
                      aria-label="Exploded view separation amount"
                    />
                  </div>
                )}
              </div>

              {webglOk ? (
                <CanvasErrorBoundary fallback={fallbackView}>
                  <Canvas
                    dpr={[1, 2]}
                    camera={{ position: INITIAL_CAM, fov: 35 }}
                    className="h-full w-full"
                  >
                    <color attach="background" args={['#0B0D12']} />
                    <ambientLight intensity={1.15} />
                    <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFFFFF" />
                    <directionalLight position={[-4, 2, 4]} intensity={1.1} color="#E4E4E7" />
                    <directionalLight position={[0, 3, -5]} intensity={1.1} color="#A1A1AA" />
                    <pointLight position={[0, -3, 3.5]} intensity={0.65} color="#38BDF8" />

                    <DeviceModel
                      exploded={exploded}
                      explodeAmount={explodeAmount}
                      selectedId={selectedId}
                      onSelect={setSelectedId}
                      showLabels={showLabels}
                      gentleSway={gentleSway}
                      mode={mode}
                      alarmColor={alarmColor}
                      onPhysicalButtonPress={handleCycleButton}
                    />

                    <OrbitControls
                      ref={controlsRef}
                      enablePan={false}
                      minDistance={2.8}
                      maxDistance={8.0}
                      onStart={() => setGentleSway(false)}
                    />
                  </Canvas>
                </CanvasErrorBoundary>
              ) : (
                fallbackView
              )}

              {/* Bottom bar */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg border border-white/10 bg-[#09090B]/85 px-3 py-1 font-mono text-[11px] text-[#A1A1AA] backdrop-blur-md">
                  LED: <span className="text-white">{MODE_OPTIONS.find((m) => m.id === mode)?.ledDesc}</span>
                </span>
                <button
                  type="button"
                  onClick={handleCycleButton}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/15 px-3 py-1 font-mono text-[11px] text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/25 cursor-pointer"
                >
                  <Zap className="h-3 w-3" /> Press Side Button
                </button>
              </div>
            </div>
          </div>

          {/* Right: Subsystem Inspector & Quick Picker */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="surface-card p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] uppercase text-[#22D3EE]">
                  <Box className="h-3 w-3" />
                  {selected.category}
                </span>
                <span className="font-mono text-xs text-[#71717A]">{selected.interfaceBus}</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold text-white">{selected.name}</h3>
              <p className="font-mono text-xs text-[#22D3EE]">{selected.partNumber}</p>

              <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">{selected.role}</p>

              <div className="surface-inset mt-4 px-3.5 py-2.5 font-mono text-xs text-[#E4E4E7]">
                {selected.pins}
              </div>

              <ul className="mt-4 space-y-2 text-xs text-[#A1A1AA]">
                {selected.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#22D3EE]" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-card p-5">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                Subsystems ({HARDWARE_COMPONENTS.length} parts)
              </p>
              <div className="flex flex-wrap gap-2">
                {HARDWARE_COMPONENTS.map((comp) => (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedId(comp.id)}
                    className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                      selectedId === comp.id
                        ? 'border-[#22D3EE] bg-[#22D3EE]/12 text-white'
                        : 'border-white/[0.08] bg-white/[0.02] text-[#A1A1AA] hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {comp.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
