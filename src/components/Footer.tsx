import { AlertTriangle, Cpu, ExternalLink } from 'lucide-react';
import { GITHUB_REPO_URL } from '../data/appScreens';

export function Footer() {
  return (
    <footer className="bg-[#09090B] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Mandatory Medical Disclaimer */}
        <div className="rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
            <div className="text-xs leading-relaxed text-[#FDE68A]">
              <span className="font-semibold text-white">Engineering &amp; Educational Notice:</span>{' '}
              HealthDevice is a student engineering project. It is not a medical device and its readings must not be used for diagnosis or treatment.
            </div>
          </div>
        </div>

        {/* Maker Section */}
        <div className="surface-card mt-8 grid items-center gap-6 p-6 md:grid-cols-12">
          <div className="md:col-span-8">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#22D3EE]">
              <Cpu className="h-3.5 w-3.5" /> About the Maker
            </div>
            <h3 className="mt-1.5 font-display text-2xl font-bold text-white">Shaurya Gupta</h3>
            <p className="mt-1 text-sm text-[#CBD5E1]">
              Computer Science Diploma Student, Amity University — built end-to-end across ESP32-C3 hardware design, C++ firmware, Flutter cross-platform software, and local MediaPipe computer vision.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
            <a
              href="https://github.com/shrayhere"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#05080F] px-4 py-2.5 font-mono text-xs text-white hover:border-[#22D3EE]"
            >
              GitHub <ExternalLink className="h-3.5 w-3.5 text-[#22D3EE]" />
            </a>
            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noreferrer"
              title="LinkedIn placeholder — update with Shaurya Gupta profile URL"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#05080F] px-4 py-2.5 font-mono text-xs text-[#CBD5E1] hover:border-[#22D3EE] hover:text-white"
            >
              LinkedIn <ExternalLink className="h-3.5 w-3.5 text-[#22D3EE]" />
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 py-2.5 font-mono text-xs font-semibold text-[#05080F]"
            >
              Project Repo
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E293B] pt-6 text-xs text-[#64748B]">
          <span>&copy; 2026 HealthDevice &middot; Shaurya Gupta</span>
          <span className="font-mono">ESP32-C3 · Flutter · MediaPipe · Supabase</span>
        </div>
      </div>
    </footer>
  );
}
