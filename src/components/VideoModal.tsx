import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface VideoModalProps {
  open: boolean;
  onClose: () => void;
}

export function VideoModal({ open, onClose }: VideoModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open && videoRef.current) {
      videoRef.current.pause();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="HealthDevice Full Engineering Demo Video"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#12151C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3">
          <div>
            <p className="font-display text-sm font-semibold text-white">
              HealthDevice Hardware &amp; Software Walkthrough
            </p>
            <p className="font-mono text-[11px] text-[#94A3B8]">
              Real prototype build · OLED screens, PPG sensor, posture alarm &amp; Android BLE sync
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#1E293B] bg-[#05080F] p-2 text-[#94A3B8] hover:text-white cursor-pointer"
            aria-label="Close video modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="aspect-video w-full bg-black">
          <video
            ref={videoRef}
            src="/video/healthdevice-demo.mp4"
            poster="/video/hero-poster.jpg"
            controls
            autoPlay
            playsInline
            className="h-full w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}
