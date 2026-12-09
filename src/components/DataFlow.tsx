import { useState } from 'react';
import { Bell, Cpu, Play, Radio, ShieldAlert, Wifi } from 'lucide-react';

const LOOP_STEPS = [
  { step: '01', fn: 'bleUpdate()', desc: 'Streams 1.5 s fast vitals telemetry & 15 s chunked full state over GATT.' },
  { step: '02', fn: 'button::update()', desc: 'Samples GPIO 3 with 40 ms debounce & emits 1x/2x/3x/1s/3s gestures.' },
  { step: '03', fn: 'display::updateTimeout()', desc: 'Respects user timeout (5s-120s / Always On) before blanking OLED.' },
  { step: '04', fn: 'timeManager & wifiManager', desc: 'Syncs NTP IST (+5:30) and flushes 50-slot offline queue on reconnect.' },
  { step: '05', fn: 'updateHRSensorPower()', desc: 'Powers MAX30102 strictly ON only when active on SCR_HEART_RATE.' },
  { step: '06', fn: 'hr + motion + posture', desc: 'Polls 0x57 PPG, 0x68 IMU, and updates dual-EMA Euler tilt delta.' },
  { step: '07', fn: 'updatePostureAlert()', desc: 'Triggers red LED at 30 s bad posture and double beep at 60 s.' },
  { step: '08', fn: 'activity + history push', desc: 'Credits 4-streak steps and queues HR / SpO2 / step telemetry.' },
  { step: '09', fn: 'wellness::update()', desc: 'Tracks hydration cups, 45m move breaks, 4-2-6-2 breath & 6 goals.' },
  { step: '10', fn: 'timers, reminders, alarms', desc: 'Evaluates countdown, 8 reminder slots, and 5 NVS alarms.' },
  { step: '11', fn: 'battery::update()', desc: 'Samples 100k/100k ADC divider on GPIO 4 every 2000 ms.' },
  { step: '12', fn: 'updateAlertArbitration()', desc: 'Grants hardware ownership strictly by AlertPriority rank 1..5.' },
  { step: '13', fn: 'updateStatusLed + render()', desc: 'Updates PWM RGB LED, pushes I2C frame buffer & yields delay(1).' },
];

const PIPELINE_NODES = [
  {
    id: 'sensors',
    label: 'Sensors (I2C 400 kHz)',
    detail: 'MAX30102 @ 0x57 captures 660nm/880nm PPG when active; MPU-6500 @ 0x68 streams continuous 6-axis motion & tilt.',
  },
  {
    id: 'mcu',
    label: 'ESP32-C3 Firmware',
    detail: '160 MHz RISC-V core runs 13 non-blocking stages per tick, stores 20 HR/SpO2 records & 5 alarms in NVS flash.',
  },
  {
    id: 'outputs',
    label: 'OLED · LED · Buzzer',
    detail: 'SSD1306 (0x3C) draws 32 UI views while RGB PWM (GPIO 0-2) and piezo buzzer (GPIO 6) obey priority arbitration.',
  },
  {
    id: 'ble',
    label: 'BLE 5.0 GATT Link',
    detail: 'MTU 517 Service ...9000 syncs Status (...9003), Commands (...9004), and @S chunked Data (...9005) to Android & Windows.',
  },
  {
    id: 'cloud',
    label: 'Wi-Fi · Supabase · Groq',
    detail: 'FreeRTOS cloudSync task buffers up to 50 samples offline and pushes vitals to Supabase, synced with cross-device Groq AI chat.',
  },
];

const PRIORITIES = [
  { rank: 1, key: 'ALARM', label: 'Wake Alarm', behavior: 'Continuous piezo + custom 24-bit RGB 200ms blink + SCR_ALERT_ALARM' },
  { rank: 2, key: 'CRITICAL', label: 'System Critical', behavior: 'Reserved highest-urgency emergency override channel' },
  { rank: 3, key: 'TIMER', label: 'Timer Finished', behavior: '4-beep cadence + blinking Red LED (400 ms) + 00:00 popup' },
  { rank: 4, key: 'REMINDER', label: 'Wellness Reminder', behavior: 'Custom 15-char popup + 2-beep chime (e.g. Hydration)' },
  { rank: 5, key: 'POSTURE', label: 'Posture Slouch', behavior: 'Solid Red LED at 30 s -> 1.5s double beep at 60 s (30s snooze)' },
];

export function DataFlow() {
  const [selectedNode, setSelectedNode] = useState<string>('mcu');
  const [activeLoopIdx, setActiveLoopIdx] = useState(0);
  const [conflictA, setConflictA] = useState(1);
  const [conflictB, setConflictB] = useState(5);

  const winner = PRIORITIES.find((p) => p.rank === Math.min(conflictA, conflictB)) || PRIORITIES[0];
  const nodeInfo = PIPELINE_NODES.find((n) => n.id === selectedNode) || PIPELINE_NODES[1];

  return (
    <section id="architecture" className="section-band-alt py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            How It Works
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Deterministic sensor loop to cloud telemetry.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
            Click any node in the pipeline to trace how raw optical &amp; motion signals flow without blocking the UI.
          </p>
        </div>

        {/* Animated Interactive SVG Signal Flow Diagram */}
        <div className="surface-card mt-10 p-6">
          <svg
            viewBox="0 0 920 210"
            className="w-full h-auto"
            role="img"
            aria-label="HealthDevice sensor to cloud data flow diagram"
          >
            {/* Connecting animated data bus lines */}
            <path d="M165 105 L245 105" stroke="#22D3EE" strokeWidth="2.5" className="animate-flow-dash" fill="none" />
            <path d="M405 105 L485 52" stroke="#22C55E" strokeWidth="2" className="animate-flow-dash" fill="none" />
            <path d="M405 105 L485 158" stroke="#0284C7" strokeWidth="2.5" className="animate-flow-dash" fill="none" />
            <path d="M665 158 L735 105" stroke="#A855F7" strokeWidth="2" className="animate-flow-dash" fill="none" />
            <path d="M405 90 Q570 12 735 90" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 5" fill="none" />

            {/* Node 1: Sensors */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('sensors')}>
              <rect x="15" y="55" width="150" height="100" rx="14" fill="#05080F" stroke={selectedNode === 'sensors' ? '#22D3EE' : '#1E293B'} strokeWidth="2" />
              <text x="90" y="92" textAnchor="middle" fill="#22D3EE" fontSize="11" fontFamily="monospace">I2C @ 400 kHz</text>
              <text x="90" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">MAX30102 +</text>
              <text x="90" y="132" textAnchor="middle" fill="#CBD5E1" fontSize="12">MPU-6500 IMU</text>
            </g>

            {/* Node 2: ESP32-C3 */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('mcu')}>
              <rect x="245" y="55" width="160" height="100" rx="14" fill="#05080F" stroke={selectedNode === 'mcu' ? '#22D3EE' : '#1E293B'} strokeWidth="2" />
              <text x="325" y="88" textAnchor="middle" fill="#22D3EE" fontSize="11" fontFamily="monospace">160 MHz RISC-V</text>
              <text x="325" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">ESP32-C3 Core</text>
              <text x="325" y="132" textAnchor="middle" fill="#94A3B8" fontSize="11">loop() + NVS Flash</text>
            </g>

            {/* Node 3: On-device UI */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('outputs')}>
              <rect x="485" y="18" width="180" height="72" rx="12" fill="#05080F" stroke={selectedNode === 'outputs' ? '#22C55E' : '#1E293B'} strokeWidth="2" />
              <text x="575" y="45" textAnchor="middle" fill="#22C55E" fontSize="11" fontFamily="monospace">LOCAL FEEDBACK</text>
              <text x="575" y="66" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="600">OLED + RGB LED + Buzzer</text>
            </g>

            {/* Node 4: BLE -> Flutter App */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('ble')}>
              <rect x="485" y="122" width="180" height="72" rx="12" fill="#05080F" stroke={selectedNode === 'ble' ? '#22D3EE' : '#1E293B'} strokeWidth="2" />
              <text x="575" y="149" textAnchor="middle" fill="#38BDF8" fontSize="11" fontFamily="monospace">BLE 5.0 (...9000)</text>
              <text x="575" y="170" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="600">Flutter Android / Win11</text>
            </g>

            {/* Node 5: Cloud & AI */}
            <g className="cursor-pointer" onClick={() => setSelectedNode('cloud')}>
              <rect x="735" y="55" width="170" height="100" rx="14" fill="#05080F" stroke={selectedNode === 'cloud' ? '#A855F7' : '#1E293B'} strokeWidth="2" />
              <text x="820" y="90" textAnchor="middle" fill="#F59E0B" fontSize="11" fontFamily="monospace">Wi-Fi / QUEUE (50)</text>
              <text x="820" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">Supabase +</text>
              <text x="820" y="132" textAnchor="middle" fill="#CBD5E1" fontSize="12">Groq AI &amp; Posture</text>
            </g>
          </svg>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#05080F] p-4">
            <div className="flex items-center gap-3">
              {selectedNode === 'ble' ? (
                <Radio className="h-5 w-5 text-[#22D3EE]" />
              ) : selectedNode === 'cloud' ? (
                <Wifi className="h-5 w-5 text-[#F59E0B]" />
              ) : (
                <Cpu className="h-5 w-5 text-[#22D3EE]" />
              )}
              <div>
                <div className="font-mono text-xs font-semibold text-[#22D3EE]">{nodeInfo.label}</div>
                <p className="text-sm text-[#E2E8F0]">{nodeInfo.detail}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Split: Non-Blocking loop() Stepper + Alert Priority Arbiter */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="surface-card p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="h-4 w-4 text-[#22D3EE]" />
                <h3 className="font-display text-lg font-semibold text-white">
                  Non-Blocking Firmware <code className="text-[#22D3EE]">loop()</code> Order
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLoopIdx((i) => (i + 1) % LOOP_STEPS.length)}
                className="rounded-lg border border-[#1E293B] bg-[#05080F] px-3 py-1 font-mono text-xs text-[#22D3EE] hover:border-[#22D3EE] cursor-pointer"
              >
                Step Next ({activeLoopIdx + 1}/13)
              </button>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {LOOP_STEPS.map((item, idx) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveLoopIdx(idx)}
                  className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                    idx === activeLoopIdx
                      ? 'border-[#22D3EE] bg-[#22D3EE]/10'
                      : 'border-[#1E293B] bg-[#05080F] hover:border-[#334155]'
                  }`}
                >
                  <span className="font-mono text-[11px] font-bold text-[#22D3EE]">{item.step}</span>
                  <div>
                    <div className="font-mono text-xs font-semibold text-white">{item.fn}</div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[#94A3B8]">{item.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="surface-card p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#F59E0B]" />
              <h3 className="font-display text-lg font-semibold text-white">
                5-Tier <code className="text-[#22D3EE]">AlertPriority</code> Arbiter
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              Pick two simultaneous events to see which one owns the OLED, LED, and piezo buzzer.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-mono text-[10px] uppercase text-[#94A3B8]">Event A</span>
                <select
                  value={conflictA}
                  onChange={(e) => setConflictA(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#1E293B] bg-[#05080F] px-3 py-2 text-xs text-white"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.rank} value={p.rank}>
                      P{p.rank} · {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-mono text-[10px] uppercase text-[#94A3B8]">Event B</span>
                <select
                  value={conflictB}
                  onChange={(e) => setConflictB(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#1E293B] bg-[#05080F] px-3 py-2 text-xs text-white"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.rank} value={p.rank}>
                      P{p.rank} · {p.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#22D3EE]">
                <Bell className="h-3.5 w-3.5" />
                WINNER: ALERT_{winner.key} (Rank {winner.rank})
              </div>
              <p className="mt-1 text-xs text-[#E2E8F0]">{winner.behavior}</p>
            </div>

            <div className="mt-4 space-y-2">
              {PRIORITIES.map((p) => (
                <div
                  key={p.key}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                    p.rank === winner.rank
                      ? 'border-[#22D3EE]/50 bg-[#05080F] text-white'
                      : 'border-[#1E293B] bg-[#05080F]/60 text-[#94A3B8]'
                  }`}
                >
                  <span className="font-mono font-semibold">
                    P{p.rank} · {p.key}
                  </span>
                  <span className="text-[11px]">{p.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
