import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Cpu, History, Home, Laptop, PackageCheck, Smartphone, User } from 'lucide-react';
import { FLUTTER_TABS, type AppTabScreenSpec } from '../data/appScreens';
import { FlutterScreenContent } from './FlutterScreenUi';

interface AppPreviewsProps {
  alarmColor: string;
  onSelectAlarmColor: (hex: string) => void;
  onTriggerDeviceSyncEffect: () => void;
}

export function AppPreviews({
  alarmColor,
  onSelectAlarmColor,
  onTriggerDeviceSyncEffect,
}: AppPreviewsProps) {
  const [desktopTab, setDesktopTab] = useState<AppTabScreenSpec['id']>('home');
  const [mobileIdx, setMobileIdx] = useState(0);
  const [lastTxPacket, setLastTxPacket] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);

  const mobileTab = FLUTTER_TABS[mobileIdx];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) setMobileIdx((i) => (i + 1) % FLUTTER_TABS.length);
    else setMobileIdx((i) => (i - 1 + FLUTTER_TABS.length) % FLUTTER_TABS.length);
  };

  const handleBleSync = (pkt: string) => {
    setLastTxPacket(pkt);
    onTriggerDeviceSyncEffect();
  };

  const navIcon = (id: AppTabScreenSpec['id']) => {
    switch (id) {
      case 'home':
        return Home;
      case 'history':
        return History;
      case 'device':
        return Cpu;
      default:
        return User;
    }
  };

  return (
    <section id="apps" className="section-band-alt py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            Cross-Platform Flutter Suite
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            One Dart codebase across Windows &amp; Android.
          </h2>
          <p className="mt-3 text-sm text-[#A1A1AA]">
            Interactive recreations of the real desktop{' '}
            <code className="text-white">NavigationRail</code> and Android{' '}
            <code className="text-white">NavigationBar</code> interfaces. Change alarm colors on either device to sync the 3D capsule LED.
          </p>
        </div>

        {lastTxPacket && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#22D3EE]/50 bg-[#22D3EE]/10 px-4 py-2.5 font-mono text-xs text-[#22D3EE]">
            <span>BLE GATT TX (...9004) -&gt; {lastTxPacket}</span>
            <span className="text-[#22C55E]">3D Hardware LED Synced!</span>
          </div>
        )}

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Desktop Windows Laptop Mockup */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#334155] bg-[#070B12] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
              {/* Windows Title Bar */}
              <div className="flex items-center justify-between border-b border-[#18243C] bg-[#0C1322] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Laptop className="h-3.5 w-3.5 text-[#00E5FF]" />
                  <span className="font-mono text-[11px] font-semibold text-white">
                    Health Device.exe · Windows x64 (WinRT BLE + AI Tracker)
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#334155]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#334155]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/80" />
                </div>
              </div>

              {/* NavigationRail + Content */}
              <div className="flex flex-col sm:flex-row min-h-[360px]">
                <aside className="w-full shrink-0 border-b border-[#18243C] bg-[#0C1322] p-2.5 sm:w-44 sm:border-b-0 sm:border-r">
                  <div className="mb-3 flex items-center gap-2 px-2 py-1">
                    <img src="/assets/app_icon.png" alt="" className="h-5 w-5 rounded" />
                    <span className="text-xs font-bold text-white">HealthDevice</span>
                  </div>
                  <div className="flex flex-wrap gap-1 sm:block sm:space-y-1">
                    {FLUTTER_TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDesktopTab(t.id)}
                        className={`flex items-center rounded-lg px-2.5 py-2 text-left text-[11px] font-medium transition-colors sm:w-full cursor-pointer ${
                          desktopTab === t.id
                            ? 'bg-[#0D6EFD]/25 text-[#00E5FF] border border-[#0D6EFD]/40'
                            : 'text-[#94A3B8] hover:bg-[#10192D] hover:text-white'
                        }`}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </aside>

                <main className="flex-1 p-5">
                  <FlutterScreenContent
                    tab={desktopTab}
                    alarmColor={alarmColor}
                    onSelectAlarmColor={onSelectAlarmColor}
                    onSyncBlePacket={handleBleSync}
                  />
                </main>
              </div>
            </div>

            {/* Inno Setup Packaging Card */}
            <div className="surface-card mt-4 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
              <div className="flex items-center gap-3">
                <PackageCheck className="h-5 w-5 text-[#22C55E]" />
                <div>
                  <span className="font-semibold text-white">Inno Setup 7 Desktop Installer</span>
                  <span className="block text-[11px] text-[#94A3B8]">
                    LZMA2 Ultra64 compresses 80 MB raw runtime + MediaPipe model down to 16.18 MB with auto prerequisites setup.
                  </span>
                </div>
              </div>
              <span className="font-mono text-[11px] text-[#22D3EE]">Program Files\Health Device</span>
            </div>
          </div>

          {/* Mobile Android Phone Mockup */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="w-full max-w-[330px] overflow-hidden rounded-[38px] border-[4px] border-[#334155] bg-[#070B12] shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
              {/* Top Phone Notch + Status Bar */}
              <div className="flex items-center justify-between bg-[#0C1322] px-5 pt-3 pb-2 text-[10px] font-mono text-[#94A3B8]">
                <span>09:50</span>
                <span className="h-3.5 w-16 rounded-full bg-black" />
                <span className="text-[#10B981]">BLE · 88%</span>
              </div>

              {/* Screen Header & Carousel Arrows */}
              <div className="flex items-center justify-between border-b border-[#18243C] bg-[#0C1322] px-4 py-2">
                <div className="flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-[#00E5FF]" />
                  <span className="text-xs font-semibold text-white">{mobileTab.title}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setMobileIdx((i) => (i - 1 + FLUTTER_TABS.length) % FLUTTER_TABS.length)}
                    className="rounded border border-[#18243C] p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                    aria-label="Previous Android screen"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileIdx((i) => (i + 1) % FLUTTER_TABS.length)}
                    className="rounded border border-[#18243C] p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                    aria-label="Next Android screen"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Android Screen Body (Swipeable on touchscreens) */}
              <div
                className="min-h-[310px] p-4"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <FlutterScreenContent
                  tab={mobileTab.id}
                  compact
                  alarmColor={alarmColor}
                  onSelectAlarmColor={onSelectAlarmColor}
                  onSyncBlePacket={handleBleSync}
                />
              </div>

              {/* Material 3 NavigationBar */}
              <div className="grid grid-cols-4 border-t border-[#18243C] bg-[#0C1322] py-2">
                {(['home', 'history', 'device', 'profile'] as const).map((tabKey) => {
                  const Icon = navIcon(tabKey);
                  const idx = FLUTTER_TABS.findIndex((t) => t.id === tabKey);
                  const active = mobileTab.id === tabKey;
                  return (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => setMobileIdx(idx >= 0 ? idx : 0)}
                      className={`flex flex-col items-center gap-0.5 text-[10px] cursor-pointer ${
                        active ? 'text-[#00E5FF]' : 'text-[#64748B]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="capitalize">{tabKey}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
