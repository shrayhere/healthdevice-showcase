import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Zap } from 'lucide-react';
import { DEVICE_SCREENS, SIMULATOR_FSM } from '../data/screens';

type GestureType = 'single' | 'double' | 'triple' | 'long' | 'hold3s';

export function OledSimulator() {
  const [screenEnum, setScreenEnum] = useState<string>('SCR_HOME');
  const [lastGesture, setLastGesture] = useState<string>('Waiting for button press...');
  const [holdMs, setHoldMs] = useState<number>(0);

  const screenRef = useRef<string>('SCR_HOME');
  const downAtRef = useRef<number>(0);
  const holdTimerRef = useRef<number | null>(null);
  const clickTimerRef = useRef<number | null>(null);
  const clickCountRef = useRef<number>(0);

  const currentScreen = DEVICE_SCREENS.find((s) => s.enumName === screenEnum) || DEVICE_SCREENS[1];
  const edges = SIMULATOR_FSM[screenEnum] || SIMULATOR_FSM.SCR_HOME;

  const dispatchGesture = (g: GestureType) => {
    const active = screenRef.current;
    const curEdges = SIMULATOR_FSM[active] || SIMULATOR_FSM.SCR_HOME;
    const target = curEdges[g] || 'SCR_HOME';
    const labelMap: Record<GestureType, string> = {
      single: 'Single Click (< 500 ms)',
      double: 'Double Click (< 500 ms gap)',
      triple: 'Triple Click (immediate 3rd release)',
      long: 'Long Press (>= 1000 ms)',
      hold3s: 'Hold 3 s -> Low Power Mode',
    };
    screenRef.current = target;
    setScreenEnum(target);
    setLastGesture(`${labelMap[g]} -> ${target}`);
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, []);

  const handlePressStart = () => {
    downAtRef.current = performance.now();
    setHoldMs(1);
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - downAtRef.current;
      setHoldMs(Math.min(3000, Math.round(elapsed)));
    }, 50);
  };

  const handlePressEnd = () => {
    if (!downAtRef.current) return;
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    const held = performance.now() - downAtRef.current;
    downAtRef.current = 0;
    setHoldMs(0);

    if (held >= 2800) {
      clickCountRef.current = 0;
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      dispatchGesture('hold3s');
      return;
    }
    if (held >= 950) {
      clickCountRef.current = 0;
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      dispatchGesture('long');
      return;
    }

    clickCountRef.current += 1;
    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0;
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      dispatchGesture('triple');
      return;
    }

    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = window.setTimeout(() => {
      const count = clickCountRef.current;
      clickCountRef.current = 0;
      if (count === 2) dispatchGesture('double');
      else if (count === 1) dispatchGesture('single');
    }, 460);
  };

  const ledColor =
    screenEnum === 'SCR_ALERT_POSTURE' || screenEnum === 'SCR_ALERT_TIMER_DONE'
      ? '#EF4444'
      : screenEnum === 'SCR_ALERT_ALARM'
      ? '#F59E0B'
      : screenEnum === 'SCR_LOW_POWER'
      ? '#27272A'
      : '#22D3EE';

  return (
    <section id="oled-simulator" className="section-band py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="surface-card grid items-center gap-10 p-6 lg:grid-cols-12 lg:p-10">
          {/* Hardware Bezel Capsule Simulator */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative w-full max-w-[300px] rounded-[34px] border border-white/15 bg-[#15171E] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#71717A]">GPIO 0/1/2 LED</span>
                <span
                  className="h-4 w-4 rounded-full border border-white/20 transition-colors"
                  style={{
                    backgroundColor: ledColor,
                    boxShadow: screenEnum === 'SCR_LOW_POWER' ? 'none' : `0 0 14px ${ledColor}`,
                  }}
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-[#050608] p-2.5 shadow-inner">
                <img
                  src={currentScreen.imagePath}
                  alt={currentScreen.label}
                  className="pixelated aspect-[2/1] w-full rounded object-contain"
                />
              </div>

              <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#090B0F]">
                <div
                  className={`h-3 w-1.5 rounded-sm ${
                    screenEnum === 'SCR_HEART_RATE' ? 'bg-[#EF4444] shadow-[0_0_12px_#EF4444]' : 'bg-[#7F1D1D]'
                  }`}
                />
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onPointerDown={handlePressStart}
                  onPointerUp={handlePressEnd}
                  onPointerLeave={() => {
                    if (downAtRef.current) handlePressEnd();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/15 py-3 font-mono text-xs font-bold text-[#FCA5A5] active:scale-[0.98] cursor-pointer select-none"
                >
                  <Zap className="h-4 w-4 text-[#EF4444]" />
                  HOLD / CLICK GPIO 3 BUTTON
                </button>
                {holdMs > 0 && (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#090B0F]">
                    <div
                      className="h-full bg-gradient-to-r from-[#22D3EE] via-[#F59E0B] to-[#EF4444]"
                      style={{ width: `${(holdMs / 3000) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right FSM Controls & Live Transition Info */}
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
              Interactive Single-Button FSM
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              One button drives every screen.
            </h3>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Click the hardware switch repeatedly (single, double, or triple within 500 ms), hold 1 s for Long Press, hold 3 s for Low-Power sleep, or trigger gestures directly below.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {(['single', 'double', 'triple', 'long', 'hold3s'] as GestureType[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => dispatchGesture(g)}
                  className="rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 font-mono text-xs text-white transition-colors hover:border-[#22D3EE] hover:text-[#22D3EE] cursor-pointer"
                >
                  {g === 'single'
                    ? '1x Single (<500ms)'
                    : g === 'double'
                    ? '2x Double'
                    : g === 'triple'
                    ? '3x Triple'
                    : g === 'long'
                    ? '1s Long Press'
                    : '3s Sleep Hold'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  screenRef.current = 'SCR_HOME';
                  setScreenEnum('SCR_HOME');
                  setLastGesture('Reset -> SCR_HOME');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2 font-mono text-xs text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>

            <div className="surface-inset mt-6 space-y-3 p-4 font-mono text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#71717A]">CURRENT SCREEN</span>
                <span className="font-bold text-[#22D3EE]">
                  {currentScreen.enumName} — {currentScreen.label}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#71717A]">LAST TRANSITION</span>
                <span className="text-[#22C55E]">{lastGesture}</span>
              </div>
              <div className="border-t border-white/[0.06] pt-2.5 font-sans text-xs text-[#D4D4D8]">
                {edges.actionNote}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
