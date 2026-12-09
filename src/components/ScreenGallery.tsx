import { useState } from 'react';
import { Monitor, X } from 'lucide-react';
import { DEVICE_SCREENS, type DeviceScreenSpec, type ScreenCategory } from '../data/screens';

const CATEGORIES: { id: 'all' | ScreenCategory; label: string }[] = [
  { id: 'all', label: 'All (32)' },
  { id: 'core', label: 'Core Vitals & UI' },
  { id: 'wellness', label: 'Wellness & Logs' },
  { id: 'settings', label: 'Settings' },
  { id: 'system', label: 'System & Power' },
  { id: 'alert', label: 'Priority Alerts' },
];

export function ScreenGallery() {
  const [filter, setFilter] = useState<'all' | ScreenCategory>('all');
  const [selected, setSelected] = useState<DeviceScreenSpec | null>(null);

  const visible =
    filter === 'all' ? DEVICE_SCREENS : DEVICE_SCREENS.filter((s) => s.category === filter);

  return (
    <section id="screens" className="section-band-alt py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
              SSD1306 128 x 64 Display Atlas
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              All 32 <code className="text-[#22D3EE]">DeviceScreen</code> states.
            </h2>
            <p className="mt-3 text-sm text-[#A1A1AA]">
              Pixel-accurate 128 x 64 recreations audited directly against <code className="text-white">display.h</code> and <code className="text-white">display.cpp</code>. Click any screen to inspect button controls.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilter(c.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  filter === c.id
                    ? 'border-white bg-white font-semibold text-[#09090B]'
                    : 'border-white/10 bg-white/[0.03] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {visible.map((screen) => (
            <button
              key={screen.enumName}
              type="button"
              onClick={() => setSelected(screen)}
              className="surface-card group flex flex-col p-3 text-left transition-all hover:border-white/20 cursor-pointer"
            >
              <div className="overflow-hidden rounded-lg border border-[#1E293B] bg-[#040810] p-1.5">
                <img
                  src={screen.imagePath}
                  alt={`${screen.label} (${screen.enumName})`}
                  className="pixelated aspect-[2/1] w-full object-contain"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-[#22D3EE]">
                  #{String(screen.id + 1).padStart(2, '0')} · {screen.enumName.replace('SCR_', '')}
                </span>
                {!screen.reachableFromNav && screen.enumName === 'SCR_ALERT_FALL' && (
                  <span className="rounded bg-[#F59E0B]/15 px-1.5 py-0.5 font-mono text-[9px] text-[#F59E0B]">
                    DISABLED
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-white group-hover:text-[#22D3EE]">
                {screen.label}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Screen detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#1E293B] bg-[#0B1220] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-[#22D3EE]">
                  <Monitor className="h-3.5 w-3.5" />
                  {selected.enumName} (Index {selected.id})
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-white">{selected.label}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[#1E293B] bg-[#05080F] p-1.5 text-[#94A3B8] hover:text-white cursor-pointer"
                aria-label="Close screen details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#1E293B] bg-[#040810] p-4">
              <img
                src={selected.imagePath}
                alt={selected.label}
                className="pixelated mx-auto aspect-[2/1] w-full max-w-sm object-contain"
              />
            </div>

            <p className="mt-4 text-sm text-[#CBD5E1]">{selected.summary}</p>
            <div className="mt-3 rounded-lg border border-[#1E293B] bg-[#05080F] px-3.5 py-2.5 font-mono text-xs text-[#22D3EE]">
              Controls: {selected.controlsHint}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
