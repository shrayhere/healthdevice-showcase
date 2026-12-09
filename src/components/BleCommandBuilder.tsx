import { useMemo, useState } from 'react';
import { Check, Copy, Radio, Terminal } from 'lucide-react';
import { BLE_COMMANDS, BLE_GATT_SPEC } from '../data/bleCommands';

export function BleCommandBuilder() {
  const [selectedCmdId, setSelectedCmdId] = useState(BLE_COMMANDS[0].id);
  const [paramValues, setParamValues] = useState<Record<string, Record<string, string>>>({});
  const [copied, setCopied] = useState(false);

  const template = BLE_COMMANDS.find((c) => c.id === selectedCmdId) || BLE_COMMANDS[0];

  const currentValues = useMemo(() => {
    const base: Record<string, string> = {};
    for (const p of template.params) {
      base[p.key] = paramValues[template.id]?.[p.key] ?? p.defaultValue;
    }
    return base;
  }, [template, paramValues]);

  const builtPacket = template.buildCommand(currentValues);

  const updateParam = (key: string, val: string) => {
    setParamValues((prev) => ({
      ...prev,
      [template.id]: {
        ...(prev[template.id] || {}),
        [key]: val,
      },
    }));
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(builtPacket).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section id="ble" className="section-band py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            BLE 5.0 GATT Protocol
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Verified UUIDs &amp; Interactive Command Builder.
          </h2>
          <p className="mt-3 text-sm text-[#A1A1AA]">
            Actual custom GATT characteristics from <code className="text-white">ble_manager.cpp</code> (MTU {BLE_GATT_SPEC.mtu}, chunking at {BLE_GATT_SPEC.chunkPrefixFormat}).
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* GATT Service Schema Card */}
          <div className="surface-card p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono text-xs font-semibold text-[#22D3EE]">
                <Radio className="h-4 w-4" /> Service UUID (Device: {BLE_GATT_SPEC.deviceName})
              </span>
            </div>
            <div className="mt-3 rounded-xl border border-[#1E293B] bg-[#05080F] px-3.5 py-2.5 font-mono text-xs text-white break-all">
              {BLE_GATT_SPEC.serviceUuid}
            </div>

            <div className="mt-4 space-y-3">
              {BLE_GATT_SPEC.characteristics.map((ch) => (
                <div key={ch.uuid} className="rounded-xl border border-[#1E293B] bg-[#05080F] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">{ch.name} Characteristic</span>
                    <span className="rounded bg-[#22D3EE]/15 px-2 py-0.5 font-mono text-[10px] text-[#22D3EE]">
                      {ch.properties}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#94A3B8] break-all">{ch.uuid}</div>
                  <p className="mt-1.5 text-xs text-[#CBD5E1]">{ch.purpose}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Packet Composer */}
          <div className="surface-card p-6 lg:col-span-7">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#22D3EE]">
              <Terminal className="h-4 w-4" /> LIVE ASCII COMMAND COMPOSER
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {BLE_COMMANDS.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setSelectedCmdId(cmd.id)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                    cmd.id === selectedCmdId
                      ? 'border-[#22D3EE] bg-[#22D3EE] font-semibold text-[#05080F]'
                      : 'border-[#1E293B] bg-[#05080F] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {cmd.name}
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-[#1E293B] bg-[#05080F] p-4">
              <div className="font-mono text-xs text-[#22D3EE]">{template.syntax}</div>
              <p className="mt-1 text-xs text-[#94A3B8]">{template.description}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {template.params.map((p) => (
                  <label key={p.key} className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#94A3B8]">{p.label}</span>
                    {p.type === 'select' ? (
                      <select
                        value={currentValues[p.key]}
                        onChange={(e) => updateParam(p.key, e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#1E293B] bg-[#0B1220] px-3 py-2 text-xs text-white"
                      >
                        {p.options?.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    ) : p.type === 'color' ? (
                      <div className="mt-1 flex items-center gap-2">
                        <input
                          type="color"
                          value={currentValues[p.key]}
                          onChange={(e) => updateParam(p.key, e.target.value)}
                          className="h-8 w-12 cursor-pointer rounded border border-[#1E293B] bg-transparent"
                        />
                        <span className="font-mono text-xs text-white">{currentValues[p.key]}</span>
                      </div>
                    ) : (
                      <input
                        type={p.type}
                        min={p.min}
                        max={p.max}
                        value={currentValues[p.key]}
                        onChange={(e) => updateParam(p.key, e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#1E293B] bg-[#0B1220] px-3 py-2 font-mono text-xs text-white"
                      />
                    )}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-4 py-3">
              <div className="font-mono text-xs sm:text-sm font-semibold text-white break-all">
                {builtPacket}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22D3EE] px-3 py-1.5 font-mono text-xs font-semibold text-[#05080F] hover:opacity-95 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Packet'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
