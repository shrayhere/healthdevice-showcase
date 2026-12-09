import katex from 'katex';
import { Highlight, themes } from 'prism-react-renderer';
import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Code2, Droplets, Footprints, HeartPulse, Sliders } from 'lucide-react';
import { ALGORITHMS } from '../data/algorithms';

function MathFormula({ latex }: { latex: string }) {
  const html = useMemo(
    () =>
      katex.renderToString(latex, {
        throwOnError: false,
        displayMode: true,
      }),
    [latex]
  );
  return (
    <div
      className="surface-inset overflow-x-auto px-4 py-3 text-center"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function AlgorithmCards() {
  const [expandedCode, setExpandedCode] = useState<Record<string, boolean>>({});
  const [simBpm, setSimBpm] = useState(74);
  const [ratioR, setRatioR] = useState(0.5);
  const [pitchErr, setPitchErr] = useState(4.5);
  const [rollErr, setRollErr] = useState(3.0);
  const [tolDeg, setTolDeg] = useState(15);
  const [rawImpulses, setRawImpulses] = useState(0);
  const [creditedSteps, setCreditedSteps] = useState(0);

  const toggleCode = (id: string) =>
    setExpandedCode((prev) => ({ ...prev, [id]: !prev[id] }));

  const beatPeriodMs = Math.round(60000 / simBpm);
  const hrZone = simBpm < 50 ? 'LOW' : simBpm >= 120 ? 'HIGH' : 'NORMAL';
  const estSpo2 = Math.round(Math.min(100, Math.max(70, 110 - 25 * ratioR)));
  const eulerDelta = Math.sqrt(pitchErr * pitchErr + rollErr * rollErr);
  const postureBad = eulerDelta > tolDeg;

  const triggerImpulse = () => {
    const next = rawImpulses + 1;
    setRawImpulses(next);
    if (next === 4) setCreditedSteps((s) => s + 4);
    else if (next > 4) setCreditedSteps((s) => s + 1);
  };

  return (
    <section id="algorithms" className="section-band-alt py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            The Maths Inside
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Verified signal-processing algorithms.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
            Exact filter weights, window lengths, and thresholds extracted straight from firmware C++ modules.
          </p>
        </div>

        {/* Interactive Signal Playground */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* PPG BPM Calculator */}
          <div className="surface-card p-5">
            <div className="flex items-center justify-between font-mono text-xs text-[#22D3EE]">
              <span className="flex items-center gap-1.5">
                <HeartPulse className="h-4 w-4 text-[#EF4444]" /> PPG Beat Window
              </span>
              <span className={hrZone === 'HIGH' ? 'text-[#F59E0B]' : 'text-[#22C55E]'}>{hrZone}</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between font-mono">
              <span className="text-2xl font-bold text-white">{simBpm} BPM</span>
              <span className="text-xs text-[#71717A]">Δt = {beatPeriodMs} ms</span>
            </div>
            <input
              type="range"
              min="45"
              max="170"
              value={simBpm}
              onChange={(e) => setSimBpm(Number(e.target.value))}
              className="mt-3 w-full accent-[#EF4444] cursor-pointer"
              aria-label="Simulate heart rate BPM"
            />
            <p className="mt-2 text-[11px] text-[#71717A]">
              Bounds: 400–2000 ms (40–180 BPM), <code className="text-[#D4D4D8]">RATE_SIZE = 6</code>.
            </p>
          </div>

          {/* SpO2 Ratio-of-Ratios Simulator */}
          <div className="surface-card p-5">
            <div className="flex items-center justify-between font-mono text-xs text-[#22D3EE]">
              <span className="flex items-center gap-1.5">
                <Droplets className="h-4 w-4 text-[#22D3EE]" /> SpO2 Ratio (R)
              </span>
              <span className="text-[#A1A1AA]">R = {ratioR.toFixed(2)}</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between font-mono">
              <span className="text-2xl font-bold text-white">{estSpo2}%</span>
              <span className="text-xs text-[#22C55E]">{estSpo2 >= 95 ? 'NORMAL' : 'LOW'}</span>
            </div>
            <input
              type="range"
              min="0.4"
              max="1.6"
              step="0.02"
              value={ratioR}
              onChange={(e) => setRatioR(parseFloat(e.target.value))}
              className="mt-3 w-full accent-[#22D3EE] cursor-pointer"
              aria-label="Simulate SpO2 R ratio"
            />
            <p className="mt-2 text-[11px] text-[#71717A]">
              Maxim regression window: 100 samples @ 25 Hz (70–100%).
            </p>
          </div>

          {/* 4-Streak Pedometer Filter */}
          <div className="surface-card p-5">
            <div className="flex items-center justify-between font-mono text-xs text-[#22D3EE]">
              <span className="flex items-center gap-1.5">
                <Footprints className="h-4 w-4" /> 4-Streak Step Filter
              </span>
              <button
                type="button"
                onClick={() => {
                  setRawImpulses(0);
                  setCreditedSteps(0);
                }}
                className="text-[11px] text-[#71717A] hover:text-white cursor-pointer"
              >
                Reset
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="surface-inset p-2">
                <div className="text-[10px] text-[#71717A]">RAW</div>
                <div className="text-lg font-bold text-[#F59E0B]">{rawImpulses}</div>
              </div>
              <div className="surface-inset p-2">
                <div className="text-[10px] text-[#71717A]">CREDITED</div>
                <div className="text-lg font-bold text-[#22C55E]">{creditedSteps}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={triggerImpulse}
              className="mt-3 w-full rounded-lg border border-[#22D3EE]/35 bg-[#22D3EE]/12 py-2 font-mono text-[11px] font-semibold text-[#22D3EE] hover:bg-[#22D3EE]/20 cursor-pointer"
            >
              Swing (&gt;1.38g -&gt; &lt;0.90g)
            </button>
          </div>

          {/* Euler Posture Tilt Vector */}
          <div className="surface-card p-5">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="flex items-center gap-1.5 text-[#22D3EE]">
                <Sliders className="h-4 w-4" /> Tilt Delta
              </span>
              <span className={postureBad ? 'font-bold text-[#EF4444]' : 'font-bold text-[#22C55E]'}>
                {eulerDelta.toFixed(1)}° ({postureBad ? 'BAD' : 'GOOD'})
              </span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <label className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#A1A1AA]">Pitch {pitchErr.toFixed(1)}°</span>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.5"
                  value={pitchErr}
                  onChange={(e) => setPitchErr(parseFloat(e.target.value))}
                  className="w-24 accent-[#22D3EE] cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#A1A1AA]">Roll {rollErr.toFixed(1)}°</span>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="0.5"
                  value={rollErr}
                  onChange={(e) => setRollErr(parseFloat(e.target.value))}
                  className="w-24 accent-[#22D3EE] cursor-pointer"
                />
              </label>
            </div>
            <div className="mt-2.5 flex gap-1.5 font-mono text-[10px]">
              {[6, 10, 15].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setTolDeg(deg)}
                  className={`flex-1 rounded border py-1 cursor-pointer ${
                    tolDeg === deg
                      ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                      : 'border-white/10 text-[#71717A]'
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Full Mathematical Breakdown Cards */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {ALGORITHMS.map((algo) => {
            const isOpen = !!expandedCode[algo.id];
            return (
              <article
                key={algo.id}
                className="surface-card flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-white">{algo.title}</h3>
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-[#22D3EE]">
                      {algo.module}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">{algo.explanation}</p>

                  <div className="mt-4">
                    <MathFormula latex={algo.latex} />
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {algo.constants.map((c) => (
                      <div key={c.name} className="surface-inset px-3 py-2">
                        <div className="font-mono text-[10px] uppercase text-[#71717A]">{c.name}</div>
                        <div className="font-mono text-xs font-medium text-white">{c.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => toggleCode(algo.id)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[#22D3EE] hover:underline cursor-pointer"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    {isOpen ? 'Hide Firmware Snippet' : 'Inspect Firmware Snippet'}
                    {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>

                  {isOpen && (
                    <div className="surface-inset mt-3 overflow-x-auto p-3 text-xs">
                      <Highlight theme={themes.nightOwl} code={algo.codeSnippet} language="cpp">
                        {({ style, tokens, getLineProps, getTokenProps }) => (
                          <pre style={{ ...style, background: 'transparent', margin: 0 }}>
                            {tokens.map((line, i) => (
                              <div key={i} {...getLineProps({ line })}>
                                {line.map((token, key) => (
                                  <span key={key} {...getTokenProps({ token })} />
                                ))}
                              </div>
                            ))}
                          </pre>
                        )}
                      </Highlight>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
