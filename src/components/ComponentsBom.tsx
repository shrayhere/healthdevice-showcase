import { useState } from 'react';
import { BatteryCharging, Cpu, Network } from 'lucide-react';
import { ESP32_PINOUT, I2C_BUS_DEVICES } from '../data/components';

export function ComponentsBom() {
  const [activeGpio, setActiveGpio] = useState<string>('GPIO 8');
  const [batteryV, setBatteryV] = useState<number>(4.05);

  const batteryPct = Math.round(Math.min(100, Math.max(0, ((batteryV - 3.3) / (4.2 - 3.3)) * 100)));
  const adcVoltage = (batteryV / 2).toFixed(3);
  const adcCounts = Math.round(((batteryV / 2) / 3.3) * 4095);

  return (
    <section id="pinout" className="section-band py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            Electrical Design &amp; BOM
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            ESP32-C3 Pinout, Shared 400 kHz I2C &amp; Power Divider.
          </h2>
          <p className="mt-3 text-sm text-[#A1A1AA]">
            Select any GPIO row to trace its signal path on the microcontroller diagram.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left Interactive ESP32-C3 Board Schematic + I2C Bus */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="surface-card p-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-xs font-semibold text-[#22D3EE]">
                  <Cpu className="h-4 w-4" /> ESP32-C3 Super Mini Trace Map
                </span>
                <span className="font-mono text-[11px] text-[#94A3B8]">Active: {activeGpio}</span>
              </div>

              <svg viewBox="0 0 360 280" className="mt-4 w-full h-auto" role="img" aria-label="ESP32-C3 interactive pinout schematic">
                {/* Main PCB body */}
                <rect x="95" y="25" width="170" height="230" rx="16" fill="#0F3D2E" stroke="#1E293B" strokeWidth="2" />
                <rect x="140" y="14" width="80" height="22" rx="4" fill="#94A3B8" />
                <text x="180" y="29" textAnchor="middle" fill="#05080F" fontSize="9" fontWeight="700" fontFamily="monospace">USB-C</text>

                {/* Silicon package */}
                <rect x="135" y="88" width="90" height="90" rx="6" fill="#05080F" stroke="#334155" strokeWidth="1.5" />
                <text x="180" y="128" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="monospace">ESP32-C3</text>
                <text x="180" y="144" textAnchor="middle" fill="#22D3EE" fontSize="9" fontFamily="monospace">RISC-V 160MHz</text>

                {/* Left header pins (GPIO 0..4) */}
                {['GPIO 0', 'GPIO 1', 'GPIO 2', 'GPIO 3', 'GPIO 4'].map((pin, idx) => {
                  const y = 62 + idx * 38;
                  const on = activeGpio === pin;
                  return (
                    <g key={pin} className="cursor-pointer" onClick={() => setActiveGpio(pin)}>
                      <line x1="25" y1={y} x2="105" y2={y} stroke={on ? '#22D3EE' : '#334155'} strokeWidth={on ? 3 : 1.5} />
                      <circle cx="105" cy={y} r="6" fill={on ? '#22D3EE' : '#F59E0B'} />
                      <text x="20" y={y + 4} fill={on ? '#22D3EE' : '#94A3B8'} fontSize="10" fontFamily="monospace">{pin}</text>
                    </g>
                  );
                })}

                {/* Right header pins (GPIO 5..8, 10) */}
                {['GPIO 5', 'GPIO 6', 'GPIO 7', 'GPIO 8', 'GPIO 10'].map((pin, idx) => {
                  const y = 62 + idx * 38;
                  const on = activeGpio === pin;
                  return (
                    <g key={pin} className="cursor-pointer" onClick={() => setActiveGpio(pin)}>
                      <line x1="255" y1={y} x2="335" y2={y} stroke={on ? '#22D3EE' : '#334155'} strokeWidth={on ? 3 : 1.5} />
                      <circle cx="255" cy={y} r="6" fill={on ? '#22D3EE' : '#F59E0B'} />
                      <text x="292" y={y + 4} fill={on ? '#22D3EE' : '#94A3B8'} fontSize="10" fontFamily="monospace">{pin}</text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Battery 100k/100k Divider Calculator */}
            <div className="surface-card p-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-xs font-semibold text-[#22C55E]">
                  <BatteryCharging className="h-4 w-4" /> Li-Po 100k / 100k Divider (GPIO 4)
                </span>
                <span className="font-mono text-xs text-white">{batteryPct}%</span>
              </div>
              <input
                type="range"
                min="3.30"
                max="4.20"
                step="0.01"
                value={batteryV}
                onChange={(e) => setBatteryV(parseFloat(e.target.value))}
                className="mt-4 w-full accent-[#22C55E] cursor-pointer"
                aria-label="Simulate Li-Po battery voltage"
              />
              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
                <div className="rounded-lg border border-[#1E293B] bg-[#05080F] p-2.5">
                  <div className="text-[10px] text-[#94A3B8]">CELL VBAT</div>
                  <div className="mt-0.5 font-bold text-white">{batteryV.toFixed(2)} V</div>
                </div>
                <div className="rounded-lg border border-[#1E293B] bg-[#05080F] p-2.5">
                  <div className="text-[10px] text-[#94A3B8]">DIVIDED ADC</div>
                  <div className="mt-0.5 font-bold text-[#22D3EE]">{adcVoltage} V</div>
                </div>
                <div className="rounded-lg border border-[#1E293B] bg-[#05080F] p-2.5">
                  <div className="text-[10px] text-[#94A3B8]">12-BIT RAW</div>
                  <div className="mt-0.5 font-bold text-[#22C55E]">{adcCounts}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right GPIO Pinout Table & Shared I2C Devices */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="surface-card overflow-hidden">
              <div className="border-b border-[#1E293B] px-5 py-3.5">
                <h3 className="font-display text-base font-semibold text-white">
                  Verified <code className="text-[#22D3EE]">config.h</code> Pin Assignment
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#1E293B] bg-[#05080F] font-mono text-[11px] uppercase text-[#94A3B8]">
                    <tr>
                      <th className="px-4 py-2.5">Pin</th>
                      <th className="px-4 py-2.5">Macro</th>
                      <th className="px-4 py-2.5">Connected Hardware</th>
                      <th className="px-4 py-2.5">Electrical Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E293B]/70">
                    {ESP32_PINOUT.map((row) => {
                      const active = row.gpio === activeGpio;
                      return (
                        <tr
                          key={row.gpio}
                          onClick={() => setActiveGpio(row.gpio)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#22D3EE]/12 text-white' : 'hover:bg-[#05080F]/70 text-[#CBD5E1]'
                          }`}
                        >
                          <td className="px-4 py-2.5 font-mono font-semibold text-[#22D3EE]">{row.gpio}</td>
                          <td className="px-4 py-2.5 font-mono text-[11px]">{row.signal}</td>
                          <td className="px-4 py-2.5 font-medium">{row.targetComponent}</td>
                          <td className="px-4 py-2.5 text-[#94A3B8]">{row.electricalNote}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="surface-card p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#22D3EE]">
                <Network className="h-4 w-4" /> Shared I2C Bus (SDA GPIO 8 · SCL GPIO 10 · 4.7 kOhm Pull-Ups)
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {I2C_BUS_DEVICES.map((dev) => (
                  <div key={dev.address} className="rounded-xl border border-[#1E293B] bg-[#05080F] p-3.5">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="font-bold text-[#22D3EE]">{dev.address}</span>
                      {dev.whoAmI && <span className="text-[10px] text-[#94A3B8]">ID {dev.whoAmI}</span>}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-white">{dev.device}</div>
                    <p className="mt-1 text-[11px] text-[#94A3B8]">{dev.purpose}</p>
                    <p className="mt-1.5 font-mono text-[10px] text-[#22C55E]">{dev.powerBehavior}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
