import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Cpu, Download, Play, Volume2, VolumeX } from 'lucide-react';

interface HeroProps {
  onOpenVideo: () => void;
  paused?: boolean;
}

const STATS = [
  { target: 160, suffix: ' MHz', label: 'RISC-V ESP32-C3' },
  { target: 32, suffix: '', label: 'OLED Firmware Screens' },
  { target: 5, suffix: '', label: 'RGB Color Alarms' },
  { target: 33, suffix: '-pt', label: 'MediaPipe Pose AI' },
];

export function Hero({ onOpenVideo, paused = false }: HeroProps) {
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [counts, setCounts] = useState<number[]>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? STATS.map((s) => s.target) : [0, 0, 0, 0]
  );

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (paused) v.pause();
    else v.play().catch(() => {});
  }, [paused]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let rafId = 0;
    const duration = 850;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCounts(STATS.map((s) => Math.round(s.target * eased)));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="hero"
      className="section-band relative flex min-h-[86vh] items-center overflow-hidden"
    >
      {/* Subtle studio lighting without distracting background video overlap */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(34,211,238,0.10),transparent_55%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#22D3EE]">
              IoT · Wearable · Local AI
            </p>

            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-[4rem] lg:leading-[1.06]">
              HealthDevice.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              A pocket ESP32-C3 health capsule that tracks heart rate, SpO2, steps, and posture — paired with Android &amp; Windows Flutter apps and a local webcam posture AI.
            </p>

            <p className="mt-4 text-xs text-[#71717A]">
              Designed &amp; built by <span className="font-medium text-[#E4E4E7]">Shaurya Gupta</span> · Computer Science Student, Amity University
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenVideo}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#09090B] transition-transform hover:scale-[1.02] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Watch Full Demo
              </button>

              <a
                href="#hardware-3d"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08]"
              >
                <Cpu className="h-4 w-4 text-[#22D3EE]" />
                Explore 3D Device
              </a>

              <a
                href="#downloads"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-medium text-[#A1A1AA] transition-colors hover:border-white/25 hover:text-white"
              >
                <Download className="h-4 w-4" />
                Downloads
              </a>
            </div>
          </div>

          {/* Single clean hardware demo player (never duplicated behind text) */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101218] shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
              <div className="relative aspect-video bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  poster="/video/hero-poster.jpg"
                  className="h-full w-full object-cover"
                >
                  <source src="/video/healthdevice-demo.mp4" type="video/mp4" />
                </video>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0B0D12] px-4 py-3">
                <span className="font-mono text-xs text-[#A1A1AA]">
                  Prototype Demo · ESP32-C3 + 0.96&quot; OLED
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-[#D4D4D8] transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
                    aria-label={muted ? 'Unmute demo video' : 'Mute demo video'}
                  >
                    {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#22D3EE]" />}
                    {muted ? 'Muted' : 'Sound On'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenVideo}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3 py-1 text-xs font-medium text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/20 cursor-pointer"
                  >
                    <Play className="h-3 w-3 fill-current" /> Fullscreen
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean metric strip without boxy clutter */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-4">
          {STATS.map((stat, idx) => (
            <div key={stat.label}>
              <div className="font-mono text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {counts[idx]}
                <span className="text-[#22D3EE]">{stat.suffix}</span>
              </div>
              <div className="mt-1 text-xs text-[#71717A]">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href="#overview"
            className="inline-flex items-center gap-2 text-xs text-[#71717A] transition-colors hover:text-white"
          >
            Scroll to explore architecture
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
