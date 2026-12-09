import { useState } from 'react';
import { Bell, BluetoothConnected, Bot, Camera, Flame, Footprints, Heart, Send, Sparkles, UserCheck } from 'lucide-react';
import type { AppTabScreenSpec } from '../data/appScreens';

interface FlutterScreenContentProps {
  tab: AppTabScreenSpec['id'];
  compact?: boolean;
  alarmColor: string;
  onSelectAlarmColor: (hex: string) => void;
  onSyncBlePacket: (packet: string) => void;
}

const ALARM_SWATCHES = ['#EF4444', '#22D3EE', '#10B981', '#A855F7', '#F59E0B'];

export function FlutterScreenContent({
  tab,
  compact = false,
  alarmColor,
  onSelectAlarmColor,
  onSyncBlePacket,
}: FlutterScreenContentProps) {
  const [aiReply, setAiReply] = useState(
    'Your resting heart rate (74 BPM) and SpO2 (98%) sit inside healthy resting bounds, and daily posture stability is 91%.'
  );
  const [voiceMode, setVoiceMode] = useState<'sir' | 'maam' | 'neutral' | 'beep'>('sir');
  const [rangeTab, setRangeTab] = useState<'Day' | 'Week' | 'Month'>('Week');

  if (tab === 'home') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-white">Today&apos;s Vitals</div>
            <div className="text-[10px] text-[#94A3B8]">Modular Dashboard · Live Sync</div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2 py-0.5 text-[10px] text-[#10B981]">
            <BluetoothConnected className="h-3 w-3" /> 88%
          </span>
        </div>

        <div className={`grid gap-2.5 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
          <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-3">
            <Heart className="h-3.5 w-3.5 text-[#FF453A]" />
            <div className="mt-1.5 text-lg font-bold text-white">74 <span className="text-[10px] text-[#94A3B8]">BPM</span></div>
            <div className="text-[10px] text-[#94A3B8]">Heart Rate</div>
          </div>
          <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-3">
            <Sparkles className="h-3.5 w-3.5 text-[#00E5FF]" />
            <div className="mt-1.5 text-lg font-bold text-white">98 <span className="text-[10px] text-[#94A3B8]">%</span></div>
            <div className="text-[10px] text-[#94A3B8]">Blood Oxygen</div>
          </div>
          <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-3">
            <Footprints className="h-3.5 w-3.5 text-[#00E676]" />
            <div className="mt-1.5 text-lg font-bold text-white">4,180</div>
            <div className="text-[10px] text-[#94A3B8]">Steps (/6000)</div>
          </div>
          <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-3">
            <UserCheck className="h-3.5 w-3.5 text-[#10B981]" />
            <div className="mt-1.5 text-lg font-bold text-[#10B981]">GOOD</div>
            <div className="text-[10px] text-[#94A3B8]">Tilt 4.2 deg</div>
          </div>
        </div>

        <div className="rounded-xl border border-[#18243C] bg-[#15213B] p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-[#0D6EFD]/20 p-2 text-[#00E5FF]">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">AI Health Assistant</div>
              <div className="text-[10px] text-[#94A3B8]">Groq Cloud LLM · Synced across devices</div>
            </div>
          </div>
          <Flame className="h-4 w-4 text-[#FF7A00]" />
        </div>
      </div>
    );
  }

  if (tab === 'device') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-[#18243C] bg-[#10192D] p-3">
          <div>
            <div className="text-xs font-bold text-white">HealthDevice · ESP32-C3</div>
            <div className="font-mono text-[10px] text-[#00E5FF]">UUID ...9000 · Connected</div>
          </div>
          <span className="rounded-full bg-[#10B981]/20 px-2 py-0.5 text-[10px] font-semibold text-[#10B981]">
            ACTIVE
          </span>
        </div>

        <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <Bell className="h-3.5 w-3.5 text-[#FF453A]" /> Alarm 1 · 09:50 AM
            </span>
            <span className="text-[10px] text-[#00E5FF]">Mon–Fri</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {ALARM_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onSelectAlarmColor(hex)}
                  className={`h-5 w-5 rounded-full border cursor-pointer ${
                    alarmColor.toLowerCase() === hex.toLowerCase() ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Alarm swatch ${hex}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                const c = alarmColor.replace('#', '');
                const r = parseInt(c.slice(0, 2), 16);
                const g = parseInt(c.slice(2, 4), 16);
                const b = parseInt(c.slice(4, 6), 16);
                onSyncBlePacket(`ADD_ALARM:9,50,1,62,${r},${g},${b}`);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0D6EFD] px-2.5 py-1 text-[10px] font-semibold text-white hover:opacity-90 cursor-pointer"
            >
              <Send className="h-3 w-3" /> Sync RGB LED
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-3 flex items-center justify-between text-[11px]">
          <span className="text-[#94A3B8]">Reminders (8 slots) · Drink Water</span>
          <span className="font-mono text-[#A855F7]">EVERY 60m</span>
        </div>
      </div>
    );
  }

  if (tab === 'posture') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-[#18243C] bg-[#10192D] p-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Camera className="h-3.5 w-3.5 text-[#10B981]" /> AI Posture Tracker
            </div>
            <div className="font-mono text-[10px] text-[#94A3B8]">http://127.0.0.1:8765 · Windows</div>
          </div>
          <div className="text-right">
            <div className="font-mono text-base font-bold text-[#10B981]">92%</div>
            <div className="text-[9px] text-[#94A3B8]">GOOD POSTURE</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded-lg border border-[#18243C] bg-[#10192D] p-2.5">
            <div className="text-[#94A3B8]">SHOULDER TILT</div>
            <div className="mt-0.5 font-mono font-bold text-white">1.4 deg</div>
          </div>
          <div className="rounded-lg border border-[#18243C] bg-[#10192D] p-2.5">
            <div className="text-[#94A3B8]">SNOOZE HOTKEY</div>
            <div className="mt-0.5 font-mono font-bold text-[#00E5FF]">Ctrl + B</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['sir', 'maam', 'neutral', 'beep'] as const).map((vm) => (
            <button
              key={vm}
              type="button"
              onClick={() => setVoiceMode(vm)}
              className={`rounded-md border px-2 py-1 font-mono text-[10px] uppercase cursor-pointer ${
                voiceMode === vm
                  ? 'border-[#0D6EFD] bg-[#0D6EFD]/25 text-white'
                  : 'border-[#18243C] bg-[#10192D] text-[#94A3B8]'
              }`}
            >
              {vm}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'ai') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white">AI Health Assistant</span>
          <span className="font-mono text-[10px] text-[#00E5FF]">gpt-oss-120b · Synced</span>
        </div>
        <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-3 text-[11px] leading-relaxed text-[#E2E8F0]">
          {aiReply}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() =>
              setAiReply('Recommended step target: 7,500 steps/day (+4% vs current pace) based on your BMR and 4,180 afternoon step count.')
            }
            className="rounded-lg border border-[#18243C] bg-[#15213B] px-2.5 py-1 text-[10px] text-[#00E5FF] cursor-pointer"
          >
            Ask Goal Plan
          </button>
          <button
            type="button"
            onClick={() =>
              setAiReply('Desk posture stayed >= 85 for 42 min straight. Keep your screen raised to eye level to reduce neck compression.')
            }
            className="rounded-lg border border-[#18243C] bg-[#15213B] px-2.5 py-1 text-[10px] text-[#10B981] cursor-pointer"
          >
            Posture Summary
          </button>
        </div>
      </div>
    );
  }

  if (tab === 'history') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white">Health Trends</span>
          <div className="flex gap-1">
            {(['Day', 'Week', 'Month'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRangeTab(r)}
                className={`rounded px-2 py-0.5 text-[10px] cursor-pointer ${
                  rangeTab === r ? 'bg-[#0D6EFD] text-white' : 'bg-[#10192D] text-[#94A3B8]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-3">
          <div className="flex justify-between text-[10px] text-[#94A3B8]">
            <span>{rangeTab} HR Average: 75 BPM</span>
            <span className="text-[#10B981]">Supabase Cloud Synced</span>
          </div>
          <svg viewBox="0 0 260 64" className="mt-2 w-full h-14">
            <polyline
              fill="none"
              stroke="#FF453A"
              strokeWidth="2.5"
              points={
                rangeTab === 'Day'
                  ? '5,44 45,38 85,22 125,35 165,28 205,36 255,26'
                  : rangeTab === 'Week'
                  ? '5,38 45,34 85,30 125,26 165,33 205,22 255,28'
                  : '5,46 45,36 85,38 125,28 165,24 205,29 255,20'
              }
            />
          </svg>
        </div>
      </div>
    );
  }

  // Profile / BMR / TDEE
  return (
    <div className="space-y-3">
      <div className="text-xs font-bold text-white">Mifflin-St Jeor Health Engine</div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-2.5">
          <div className="text-[10px] text-[#94A3B8]">BMI</div>
          <div className="font-bold text-[#10B981]">22.1 Normal</div>
        </div>
        <div className="rounded-xl border border-[#18243C] bg-[#10192D] p-2.5">
          <div className="text-[10px] text-[#94A3B8]">BMR / TDEE</div>
          <div className="font-bold text-white">1,680 / 2,604 kcal</div>
        </div>
      </div>
    </div>
  );
}
