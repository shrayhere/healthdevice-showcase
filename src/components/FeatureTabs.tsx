import { useEffect, useState } from 'react';
import { Activity, Battery, Bell, HeartPulse, Sparkles, UserCheck, Wind } from 'lucide-react';
import { FEATURE_TABS } from '../data/features';

interface FeatureTabsProps {
  alarmColor: string;
  onAlarmColorChange: (hex: string) => void;
  onPreviewAlarmOn3D: () => void;
}

const PRESET_RGB = ['#EF4444', '#22D3EE', '#22C55E', '#F59E0B', '#A855F7', '#0D6EFD'];

const BREATH_PHASES = [
  { name: 'INHALE', seconds: 4, color: '#22D3EE' },
  { name: 'HOLD', seconds: 2, color: '#38BDF8' },
  { name: 'EXHALE', seconds: 6, color: '#22C55E' },
  { name: 'HOLD', seconds: 2, color: '#71717A' },
];

export function FeatureTabs({ alarmColor, onAlarmColorChange, onPreviewAlarmOn3D }: FeatureTabsProps) {
  const [activeTab, setActiveTab] = useState(FEATURE_TABS[0].id);

  // Heart & Oxygen interactive state
  const [fingerPresent, setFingerPresent] = useState(true);
  const [hrScanMode, setHrScanMode] = useState<'scan' | 'live'>('live');

  // Activity interactive state
  const [simSteps, setSimSteps] = useState(4180);
  const [simActiveMin, setSimActiveMin] = useState(24);

  // Posture interactive state
  const [tiltDeg, setTiltDeg] = useState(7.5);
  const [postureTol, setPostureTol] = useState<6 | 10 | 15>(10);
  const [snoozed, setSnoozed] = useState(false);

  // Wellness breathing + water state
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathTick, setBreathTick] = useState(0);
  const [waterCups, setWaterCups] = useState(5);

  // Power & Settings state
  const [lowPower, setLowPower] = useState(false);
  const [timeoutLabel, setTimeoutLabel] = useState('30s');
  const [volume, setVolume] = useState(80);
  const [dnd, setDnd] = useState(false);

  useEffect(() => {
    if (!breathRunning) return;
    const id = setInterval(() => {
      setBreathTick((t) => (t + 1) % 140);
    }, 100);
    return () => clearInterval(id);
  }, [breathRunning]);

  const currentTab = FEATURE_TABS.find((t) => t.id === activeTab) || FEATURE_TABS[0];

  const secPos = breathTick / 10;
  let breathPhase = BREATH_PHASES[0];
  let remSec = 4;
  if (secPos < 4) {
    breathPhase = BREATH_PHASES[0];
    remSec = Math.ceil(4 - secPos);
  } else if (secPos < 6) {
    breathPhase = BREATH_PHASES[1];
    remSec = Math.ceil(6 - secPos);
  } else if (secPos < 12) {
    breathPhase = BREATH_PHASES[2];
    remSec = Math.ceil(12 - secPos);
  } else {
    breathPhase = BREATH_PHASES[3];
    remSec = Math.ceil(14 - secPos);
  }

  const wellnessScore = Math.min(100, Math.round((simSteps / 6000) * 50 + (simActiveMin / 30) * 30 + (waterCups / 8) * 20));
  const simBpm = fingerPresent ? (hrScanMode === 'live' ? 76 : 74) : 0;
  const simSpo2 = fingerPresent ? 98 : 0;
  const distanceKm = (simSteps * 0.0007).toFixed(2);
  const caloriesKcal = Math.round(simSteps * 0.04);
  const postureBad = tiltDeg > postureTol && !snoozed;

  const iconForTab = (id: string) => {
    switch (id) {
      case 'heart':
        return HeartPulse;
      case 'activity':
        return Activity;
      case 'posture':
        return UserCheck;
      case 'alarms':
        return Bell;
      case 'wellness':
        return Wind;
      default:
        return Battery;
    }
  };

  return (
    <section id="features" className="section-band py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            System Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Every feature built into the capsule.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
            Explore and test all six firmware domains audited directly from the C++ modules.
          </p>
        </div>

        {/* Domain tabs */}
        <div className="mt-10 flex flex-wrap gap-2">
          {FEATURE_TABS.map((tab) => {
            const Icon = iconForTab(tab.id);
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-white bg-white text-[#09090B]'
                    : 'border-white/10 bg-white/[0.03] text-[#A1A1AA] hover:border-white/25 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab Card */}
        <div className="surface-card mt-6 grid gap-8 p-6 lg:grid-cols-12 lg:p-8">
          <div className="lg:col-span-7">
            <h3 className="font-display text-2xl font-bold text-white">{currentTab.headline}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{currentTab.subheadline}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {currentTab.metrics.map((m) => (
                <div key={m.label} className="surface-inset p-3.5">
                  <div className="font-mono text-[10px] uppercase text-[#71717A]">{m.label}</div>
                  <div className="mt-1 font-mono text-xs font-semibold text-[#22D3EE]">{m.value}</div>
                </div>
              ))}
            </div>

            <ul className="mt-6 space-y-2.5 text-sm text-[#D4D4D8]">
              {currentTab.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Dedicated interactive simulator per feature domain */}
          <div className="surface-inset p-5 lg:col-span-5">
            {currentTab.id === 'heart' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                    PPG SENSOR SIMULATOR (0x57)
                  </span>
                  <button
                    type="button"
                    onClick={() => setFingerPresent((f) => !f)}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold cursor-pointer ${
                      fingerPresent
                        ? 'bg-[#22C55E]/15 text-[#22C55E]'
                        : 'bg-[#EF4444]/15 text-[#EF4444]'
                    }`}
                  >
                    {fingerPresent ? 'Finger: IR > 100k' : 'No Finger'}
                  </button>
                </div>

                <div className="flex gap-2">
                  {(['live', 'scan'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setHrScanMode(m)}
                      className={`flex-1 rounded-lg border py-1.5 font-mono text-xs cursor-pointer ${
                        hrScanMode === m
                          ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                          : 'border-white/10 text-[#A1A1AA]'
                      }`}
                    >
                      {m === 'live' ? 'Live Vitals (Cyan LED)' : '8s Spot Scan'}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#12151C] p-4 font-mono">
                  <div>
                    <div className="text-[10px] text-[#71717A]">HEART RATE</div>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {fingerPresent ? `${simBpm} BPM` : '-- BPM'}
                    </div>
                    <div className="text-[11px] text-[#22C55E]">
                      {fingerPresent ? 'NORMAL (50-119)' : 'Place finger on sensor'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#71717A]">BLOOD OXYGEN</div>
                    <div className="mt-1 text-2xl font-bold text-[#22D3EE]">
                      {fingerPresent ? `${simSpo2}%` : '-- %'}
                    </div>
                    <div className="text-[11px] text-[#A1A1AA]">25 Hz 100-sample</div>
                  </div>
                </div>
              </div>
            )}

            {currentTab.id === 'activity' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                    DAILY GOALS TRACKER
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSimSteps(4180);
                      setSimActiveMin(24);
                    }}
                    className="font-mono text-[11px] text-[#71717A] hover:text-white cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-[#A1A1AA]">Steps</span>
                      <span className="text-white">{simSteps.toLocaleString()} / 6,000</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full bg-[#22C55E] transition-all"
                        style={{ width: `${Math.min(100, (simSteps / 6000) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-[#A1A1AA]">Active Minutes</span>
                      <span className="text-white">{simActiveMin} / 30 min</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full bg-[#22D3EE] transition-all"
                        style={{ width: `${Math.min(100, (simActiveMin / 30) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                  <div className="rounded-lg bg-[#12151C] p-3">
                    <div className="text-[10px] text-[#71717A]">DISTANCE (0.70m)</div>
                    <div className="mt-0.5 font-bold text-white">{distanceKm} km</div>
                  </div>
                  <div className="rounded-lg bg-[#12151C] p-3">
                    <div className="text-[10px] text-[#71717A]">CALORIES (0.04/stp)</div>
                    <div className="mt-0.5 font-bold text-[#F59E0B]">{caloriesKcal} kcal</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSimSteps((s) => Math.min(8000, s + 350))}
                    className="flex-1 rounded-lg bg-[#22D3EE]/15 py-2 font-mono text-xs font-semibold text-[#22D3EE] hover:bg-[#22D3EE]/25 cursor-pointer"
                  >
                    +350 Steps
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimActiveMin((m) => Math.min(45, m + 3))}
                    className="flex-1 rounded-lg bg-white/[0.06] py-2 font-mono text-xs font-semibold text-white hover:bg-white/[0.12] cursor-pointer"
                  >
                    +3 Active Min
                  </button>
                </div>
              </div>
            )}

            {currentTab.id === 'posture' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                    WEARABLE TILT MONITOR
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      postureBad
                        ? 'bg-[#EF4444]/15 text-[#EF4444]'
                        : snoozed
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                        : 'bg-[#22C55E]/15 text-[#22C55E]'
                    }`}
                  >
                    {snoozed ? 'SNOOZED 30s' : postureBad ? 'BAD POSTURE' : 'GOOD'}
                  </span>
                </div>

                <label className="block">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-[#A1A1AA]">IMU Tilt Angle</span>
                    <span className="text-white">{tiltDeg.toFixed(1)}° (limit {postureTol}°)</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="24"
                    step="0.5"
                    value={tiltDeg}
                    onChange={(e) => {
                      setTiltDeg(parseFloat(e.target.value));
                      setSnoozed(false);
                    }}
                    className="mt-2 w-full accent-[#22D3EE] cursor-pointer"
                  />
                </label>

                <div className="flex gap-2 font-mono text-xs">
                  {([6, 10, 15] as const).map((tol) => (
                    <button
                      key={tol}
                      type="button"
                      onClick={() => setPostureTol(tol)}
                      className={`flex-1 rounded-lg border py-1.5 cursor-pointer ${
                        postureTol === tol
                          ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                          : 'border-white/10 text-[#A1A1AA]'
                      }`}
                    >
                      {tol === 6 ? 'High (6°)' : tol === 10 ? 'Med (10°)' : 'Low (15°)'}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#12151C] p-3 text-xs">
                  <span className="text-[#A1A1AA]">
                    {postureBad ? '30s Red LED -> 60s Double Beep' : 'Upright within tolerance'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSnoozed((s) => !s)}
                    className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-white cursor-pointer"
                  >
                    {snoozed ? 'Unsnooze' : '1x Snooze 30s'}
                  </button>
                </div>
              </div>
            )}

            {currentTab.id === 'alarms' && (
              <div>
                <div className="font-mono text-xs font-semibold text-[#22D3EE]">
                  LIVE RGB ALARM COLOR SYNC
                </div>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Choose an alarm blink color — updates the 3D hardware LED above immediately.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {PRESET_RGB.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onAlarmColorChange(hex)}
                      className={`h-8 w-8 rounded-full border-2 transition-transform cursor-pointer ${
                        alarmColor.toLowerCase() === hex.toLowerCase()
                          ? 'scale-110 border-white'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Select alarm color ${hex}`}
                    />
                  ))}
                  <input
                    type="color"
                    value={alarmColor}
                    onChange={(e) => onAlarmColorChange(e.target.value)}
                    className="h-8 w-12 cursor-pointer rounded border border-white/15 bg-transparent"
                    aria-label="Custom RGB alarm color"
                  />
                </div>
                <div className="mt-4 rounded-lg bg-[#12151C] p-3 font-mono text-xs text-[#E4E4E7]">
                  Selected LED: <span style={{ color: alarmColor }}>{alarmColor.toUpperCase()}</span>
                </div>
                <button
                  type="button"
                  onClick={onPreviewAlarmOn3D}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2.5 text-xs font-semibold text-[#09090B] hover:opacity-95 cursor-pointer"
                >
                  Trigger Alarm Mode on 3D Capsule
                </button>
              </div>
            )}

            {currentTab.id === 'wellness' && (
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                    INTERACTIVE 4-2-6-2 BREATHING
                  </span>
                  <button
                    type="button"
                    onClick={() => setBreathRunning((r) => !r)}
                    className="rounded-lg border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-2.5 py-1 font-mono text-[11px] text-[#22D3EE] cursor-pointer"
                  >
                    {breathRunning ? 'Pause' : 'Start Cycle'}
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#12151C] p-4">
                  <div>
                    <div className="font-mono text-lg font-bold" style={{ color: breathPhase.color }}>
                      {breathPhase.name}
                    </div>
                    <div className="font-mono text-xs text-[#A1A1AA]">
                      {remSec} s remaining in step
                    </div>
                  </div>
                  <div
                    className="h-12 w-12 rounded-full border-4 transition-all duration-150"
                    style={{
                      borderColor: breathPhase.color,
                      transform:
                        breathPhase.name === 'INHALE'
                          ? 'scale(1.18)'
                          : breathPhase.name === 'EXHALE'
                          ? 'scale(0.82)'
                          : 'scale(1.0)',
                    }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#12151C] p-3.5">
                  <div className="text-xs">
                    <div className="font-mono text-[#A1A1AA]">Hydration + Daily Score</div>
                    <div className="mt-0.5 font-semibold text-white">
                      {waterCups}/8 Cups · Score {wellnessScore}/100
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWaterCups((c) => (c >= 8 ? 0 : c + 1))}
                    className="rounded-lg bg-[#0284C7] px-3 py-1.5 font-mono text-xs font-semibold text-white cursor-pointer"
                  >
                    2x Log +1 Cup
                  </button>
                </div>
              </div>
            )}

            {currentTab.id === 'power' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                    POWER &amp; DISPLAY CONTROLS
                  </span>
                  <button
                    type="button"
                    onClick={() => setLowPower((p) => !p)}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold cursor-pointer ${
                      lowPower ? 'bg-[#F59E0B]/20 text-[#F59E0B]' : 'bg-[#22C55E]/15 text-[#22C55E]'
                    }`}
                  >
                    {lowPower ? 'Low-Power Sleep' : 'Active Mode'}
                  </button>
                </div>

                <div>
                  <div className="font-mono text-[11px] text-[#A1A1AA]">OLED Screen Timeout</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                    {['5s', '15s', '30s', '60s', 'Always On'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTimeoutLabel(t)}
                        className={`rounded-md border px-2.5 py-1 cursor-pointer ${
                          timeoutLabel === t
                            ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                            : 'border-white/10 text-[#A1A1AA]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-[#A1A1AA]">Piezo Volume (GPIO 6)</span>
                    <span className="text-white">{dnd ? 'MUTED (DND)' : `${volume}%`}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="mt-2 w-full accent-[#22D3EE] cursor-pointer"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setDnd((d) => !d)}
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] py-2 font-mono text-xs text-white hover:bg-white/[0.08] cursor-pointer"
                >
                  Do Not Disturb: {dnd ? 'ON' : 'OFF'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
