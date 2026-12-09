import { CheckCircle2, Download, ExternalLink, Laptop, Smartphone } from 'lucide-react';
import { DOWNLOAD_PACKAGES, GITHUB_REPO_URL } from '../data/appScreens';

export function Downloads() {
  return (
    <section id="downloads" className="section-band py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22D3EE]">
              Shipped Release Artifacts
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Download for Windows &amp; Android.
            </h2>
            <p className="mt-3 text-sm text-[#A1A1AA]">
              Hosted via external GitHub Releases — keeping this web app fast and lightweight.
            </p>
          </div>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs text-white hover:border-white/30"
          >
            View Source on GitHub <ExternalLink className="h-3.5 w-3.5 text-[#22D3EE]" />
          </a>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {DOWNLOAD_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 ${
                pkg.recommended
                  ? 'border-[#22D3EE]/60 bg-[#12151C]'
                  : 'border-white/[0.08] bg-[#12151C]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#22D3EE]">{pkg.format}</span>
                  {pkg.recommended && (
                    <span className="rounded-full bg-[#22D3EE] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#05080F]">
                      RECOMMENDED
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-white">{pkg.title}</h3>
                <div className="mt-1 font-mono text-xs text-[#94A3B8]">
                  {pkg.filename} · <span className="text-white">{pkg.size}</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#CBD5E1]">{pkg.includes}</p>
              </div>

              <a
                href={pkg.url}
                target="_blank"
                rel="noreferrer"
                className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 ${
                  pkg.recommended
                    ? 'bg-[#22D3EE] text-[#05080F]'
                    : 'border border-[#1E293B] bg-[#05080F] text-white hover:border-[#22D3EE]'
                }`}
              >
                <Download className="h-4 w-4" />
                Download {pkg.size}
              </a>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="surface-card flex items-start gap-3 p-4 text-xs">
            <Laptop className="mt-0.5 h-5 w-5 shrink-0 text-[#22D3EE]" />
            <div>
              <div className="font-semibold text-white">Windows x64 Requirements</div>
              <p className="mt-1 text-[#94A3B8]">
                Windows 10 / 11 (x64), built-in Bluetooth 4.0+/5.0 for WinRT BLE, webcam + Python (auto-provisioned via{' '}
                <code className="text-white">Setup_Prerequisites.bat</code>) for local AI posture tracking.
              </p>
            </div>
          </div>

          <div className="surface-card flex items-start gap-3 p-4 text-xs">
            <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]" />
            <div>
              <div className="font-semibold text-white">Android Companion Requirements</div>
              <p className="mt-1 text-[#94A3B8]">
                <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#22C55E]" />
                Android 5.0+ with Bluetooth &amp; Nearby Devices permissions enabled for BLE telemetry sync and Wi-Fi provisioning.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
