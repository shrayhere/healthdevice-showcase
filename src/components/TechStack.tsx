import { useState } from 'react';
import { Check, Copy, Layers, Sparkles } from 'lucide-react';
import { TECH_STACK_CARDS } from '../data/appScreens';

const BUILD_COMMANDS = `git clone https://github.com/shrayhere/HealthDevice.git
cd HealthDevice/healthdeviceapp
flutter pub get
flutter build apk --release
flutter build windows --release`;

const HIGHLIGHTS = [
  'Duty-cycled MAX30102 powered STRICTLY on SCR_HEART_RATE',
  '4-step rhythmic streak gate filtering erratic hand tremors',
  '50-sample FreeRTOS offline cloud queue flushing on Wi-Fi up',
  'Anti-cheat calibration + 0.2%/frame adaptive webcam baseline',
];

export function TechStack() {
  const [copied, setCopied] = useState(false);

  const copyCli = () => {
    navigator.clipboard?.writeText(BUILD_COMMANDS).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section id="stack" className="section-band-alt py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            Architecture &amp; Tooling
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Full-stack embedded + software build.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TECH_STACK_CARDS.map((card) => (
            <div key={card.layer} className="surface-card p-5">
              <div className="flex items-center justify-between">
                <Layers className="h-4 w-4 text-[#22D3EE]" />
                <span className="rounded-full border border-[#1E293B] bg-[#05080F] px-2.5 py-0.5 font-mono text-[10px] text-[#22D3EE]">
                  {card.badge}
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-white">{card.layer}</h3>
              <ul className="mt-3 space-y-2 text-xs text-[#CBD5E1]">
                {card.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#22D3EE]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="surface-card p-6 lg:col-span-6">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#22D3EE]">
              <Sparkles className="h-4 w-4" /> ENGINEERING HIGHLIGHTS
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-[#1E293B] bg-[#05080F] p-3.5 text-xs text-[#E2E8F0]"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                BUILD FROM SOURCE
              </span>
              <button
                type="button"
                onClick={copyCli}
                className="inline-flex items-center gap-1 rounded-lg border border-[#1E293B] bg-[#05080F] px-2.5 py-1 font-mono text-[11px] text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                {copied ? <Check className="h-3 w-3 text-[#22C55E]" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-[#1E293B] bg-[#05080F] p-4 font-mono text-xs leading-relaxed text-[#E2E8F0]">
              {BUILD_COMMANDS}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
