import { useEffect, useState } from 'react';
import { Menu, Play, X } from 'lucide-react';

interface NavbarProps {
  onOpenVideo: () => void;
}

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#hardware-3d', label: '3D Model' },
  { href: '#architecture', label: 'How It Works' },
  { href: '#features', label: 'Features' },
  { href: '#screens', label: 'Screens' },
  { href: '#algorithms', label: 'Maths' },
  { href: '#ai-camera', label: 'AI Cam' },
  { href: '#apps', label: 'Apps' },
  { href: '#downloads', label: 'Downloads' },
];

export function Navbar({ onOpenVideo }: NavbarProps) {
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#09090B]/85 backdrop-blur-xl">
      <div className="h-[2px] w-full bg-white/[0.04]">
        <div
          className="h-full bg-[#22D3EE] transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="#hero" className="flex items-center gap-3">
          <img
            src="/assets/app_icon.png"
            alt="HealthDevice emblem"
            className="h-8 w-8 rounded-lg border border-white/10 object-cover"
          />
          <div>
            <span className="font-display text-sm font-semibold tracking-tight text-white sm:text-base">
              HealthDevice
            </span>
            <span className="hidden sm:block text-[11px] text-[#71717A]">
              ESP32-C3 · Flutter · AI
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Section navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenVideo}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.12] cursor-pointer"
          >
            <Play className="h-3 w-3 fill-current text-[#22D3EE]" />
            Watch Video
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex rounded-lg border border-white/10 bg-white/[0.04] p-2 text-[#A1A1AA] lg:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#09090B] px-4 py-3 lg:hidden">
          <div className="grid grid-cols-3 gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-center text-xs font-medium text-[#D4D4D8] hover:border-white/20"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
