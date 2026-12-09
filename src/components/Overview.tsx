import { Camera, Cpu, Smartphone } from 'lucide-react';
import { useState } from 'react';

const TIERS = [
  {
    icon: Cpu,
    tier: 'Tier 01 · Hardware',
    title: 'Wearable Sensor Capsule',
    accent: '#22D3EE',
    highlights: [
      'ESP32-C3 Super Mini running 14 non-blocking C++ modules',
      'MAX30102 PPG oximeter + MPU-6500 IMU + 0.96" OLED',
      '1-button FSM, RGB alarm LED & offline 50-item cloud buffer',
    ],
  },
  {
    icon: Smartphone,
    tier: 'Tier 02 · Software',
    title: 'Flutter Companion App',
    accent: '#38BDF8',
    highlights: [
      'Single Dart codebase on Android (APK) and Windows x64',
      'Live GATT BLE vitals, RGB alarm wheel & Wi-Fi provisioning',
      'Supabase cloud history, BMR/TDEE engine & Groq AI chat',
    ],
  },
  {
    icon: Camera,
    tier: 'Tier 03 · Desktop Vision',
    title: 'MediaPipe Posture Camera',
    accent: '#22C55E',
    highlights: [
      'Local Python + OpenCV + PoseLandmarker Lite on 127.0.0.1:8765',
      '5-factor slouch scoring (shoulder drop, head forward, tilt)',
      'Personalized sir/maam/neutral MP3 voice prompts & Ctrl+B snooze',
    ],
  },
];

const GALLERY_PHOTOS = [
  { src: '/frames/video-02.jpg', caption: 'Boot splash on the 0.96" OLED inside the assembled capsule' },
  { src: '/frames/video-03.jpg', caption: 'Assembled matte black capsule measuring live PPG heart rate waveform' },
  { src: '/frames/video-04.jpg', caption: 'MPU-6500 upright posture telemetry in hand' },
  { src: '/frames/video-07.jpg', caption: 'Flutter Android companion Alarms screen with RGB LED colors' },
  { src: '/frames/hardware-front.jpg', caption: '3D-printed shell parts: inner spacer plate, front lid cutouts & rear housing' },
  { src: '/frames/hardware-angle.jpg', caption: 'Front faceplate cutouts for RGB LED, 0.96" OLED & MAX30102' },
];

export function Overview() {
  const [activePhoto, setActivePhoto] = useState(0);

  return (
    <section id="overview" className="section-band-alt py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
            System Overview
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Three connected layers. One unified health loop.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
            Embedded C++ firmware, cross-platform Flutter apps, and local desktop computer vision built together end-to-end.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TIERS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.tier}
                className="surface-card p-6 transition-colors hover:border-white/15"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]"
                    style={{ color: item.accent }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="font-mono text-xs text-[#71717A]">{item.tier}</p>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-white">{item.title}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D4D4D8]">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Hardware & Prototype Gallery */}
        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="surface-card overflow-hidden">
              <img
                src={GALLERY_PHOTOS[activePhoto].src}
                alt={GALLERY_PHOTOS[activePhoto].caption}
                className="aspect-video w-full object-cover"
              />
              <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-3.5">
                <span className="text-xs text-[#D4D4D8]">{GALLERY_PHOTOS[activePhoto].caption}</span>
                <span className="font-mono text-xs text-[#71717A]">
                  {activePhoto + 1} / {GALLERY_PHOTOS.length}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-2">
            {GALLERY_PHOTOS.map((photo, index) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setActivePhoto(index)}
                className={`group overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                  index === activePhoto
                    ? 'border-[#22D3EE] ring-1 ring-[#22D3EE]/40'
                    : 'border-white/[0.08] opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
