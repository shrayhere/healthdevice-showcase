import { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Play, Shield, Square, Volume2 } from 'lucide-react';
import {
  AI_POSTURE_ENDPOINTS,
  computeAiPostureScore,
  VOICE_CLIPS,
  WEARABLE_VS_WEBCAM,
} from '../data/aiPosture';

export function AiPostureSection() {
  const [shoulderDrop, setShoulderDrop] = useState(0.01);
  const [headForward, setHeadForward] = useState(0.02);
  const [chinDroop, setChinDroop] = useState(0.01);
  const [shoulderTiltDeg, setShoulderTiltDeg] = useState(1.2);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [camActive, setCamActive] = useState(false);
  const [camMessage, setCamMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const landmarkerRef = useRef<{ detectForVideo: (v: HTMLVideoElement, t: number) => { landmarks: { x: number; y: number }[][] }; close: () => void } | null>(null);
  const [liveScore, setLiveScore] = useState<{ score: number; status: string } | null>(null);

  const result = computeAiPostureScore({
    shoulderDrop,
    headForward,
    chinDroop,
    shoulderTiltDeg,
  });

  const toggleVoice = (id: string, file: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingVoice === id) {
      setPlayingVoice(null);
      return;
    }
    const audio = new Audio(file);
    audioRef.current = audio;
    setPlayingVoice(id);
    audio.onended = () => setPlayingVoice(null);
    audio.onerror = () => setPlayingVoice(null);
    audio.play().catch(() => setPlayingVoice(null));
  };

  const stopCamera = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    landmarkerRef.current?.close();
    landmarkerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamActive(false);
    setLiveScore(null);
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      landmarkerRef.current?.close();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startOptInCamera = async () => {
    if (camActive) {
      stopCamera();
      setCamMessage(null);
      return;
    }
    try {
      setCamMessage('Requesting local webcam... Video never leaves your device.');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      setCamActive(true);
      setTimeout(async () => {
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});

        try {
          setCamMessage('Loading local MediaPipe PoseLandmarker Lite (video never leaves your device)...');
          const mp = await import('@mediapipe/tasks-vision');
          const fileset = await mp.FilesetResolver.forVisionTasks(
            'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm'
          );
          const lm = await mp.PoseLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            },
            runningMode: 'VIDEO',
            numPoses: 1,
          });
          landmarkerRef.current = lm as unknown as typeof landmarkerRef.current;
          setCamMessage('MediaPipe Pose AI active locally (0 bytes leave your device).');

          let baseShoulderY: number | null = null;
          let baseNeckRatio: number | null = null;
          let lastTime = -1;

          const loop = () => {
            const vid = videoRef.current;
            const cvs = canvasRef.current;
            const detector = landmarkerRef.current;
            if (!vid || !cvs || !detector) return;
            if (vid.readyState >= 2 && vid.currentTime !== lastTime) {
              lastTime = vid.currentTime;
              const out = detector.detectForVideo(vid, performance.now());
              const ctx = cvs.getContext('2d');
              if (ctx) {
                ctx.clearRect(0, 0, cvs.width, cvs.height);
                const pts = out.landmarks?.[0];
                if (pts && pts.length > 12) {
                  const nose = pts[0];
                  const lEar = pts[7];
                  const rEar = pts[8];
                  const lSh = pts[11];
                  const rSh = pts[12];
                  const midShY = (lSh.y + rSh.y) / 2;
                  const shWidth = Math.max(0.05, Math.hypot(rSh.x - lSh.x, rSh.y - lSh.y));
                  const neckRatio = Math.max(0, midShY - nose.y) / shWidth;
                  const tiltDeg = Math.abs((Math.atan2(rSh.y - lSh.y, rSh.x - lSh.x) * 180) / Math.PI);
                  if (baseShoulderY === null) baseShoulderY = midShY;
                  if (baseNeckRatio === null) baseNeckRatio = neckRatio;
                  const sim = computeAiPostureScore({
                    shoulderDrop: Math.max(0, midShY - baseShoulderY),
                    headForward: Math.max(0, baseNeckRatio - neckRatio),
                    chinDroop: Math.max(0, nose.y - (lEar.y + rEar.y) / 2 - 0.02),
                    shoulderTiltDeg: tiltDeg,
                  });
                  setLiveScore({ score: sim.score, status: sim.status });

                  ctx.strokeStyle = sim.bandColor;
                  ctx.lineWidth = 3;
                  ctx.beginPath();
                  ctx.moveTo(lSh.x * cvs.width, lSh.y * cvs.height);
                  ctx.lineTo(rSh.x * cvs.width, rSh.y * cvs.height);
                  ctx.stroke();

                  for (const idx of [0, 7, 8, 11, 12]) {
                    const p = pts[idx];
                    ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#22D3EE';
                    ctx.beginPath();
                    ctx.arc(p.x * cvs.width, p.y * cvs.height, 5, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
              }
            }
            rafRef.current = requestAnimationFrame(loop);
          };
          rafRef.current = requestAnimationFrame(loop);
        } catch {
          setCamMessage('Local webcam preview active (video never leaves your device; Pose WASM offline fallback).');
        }
      }, 60);
    } catch {
      setCamActive(false);
      setCamMessage('Camera access unavailable or denied — use the interactive landmark demo above.');
    }
  };

  // Coordinates derived from sliders for live 5-landmark MediaPipe skeleton overlay
  const tiltRad = (shoulderTiltDeg * Math.PI) / 180;
  const sMidY = 178 + shoulderDrop * 260;
  const lShoulderX = 105;
  const rShoulderX = 215;
  const lShoulderY = sMidY - Math.sin(tiltRad) * 28;
  const rShoulderY = sMidY + Math.sin(tiltRad) * 28;
  const headY = 102 + headForward * 240 + shoulderDrop * 120;
  const noseY = headY + 12 + chinDroop * 170;

  return (
    <section id="ai-camera" className="section-band py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#22C55E]">
              Desktop Computer Vision Companion
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              AI Posture Camera (Windows Local Daemon).
            </h2>
            <p className="mt-3 text-sm text-[#A1A1AA]">
              OpenCV (<code className="text-white">640x480 @ 30fps</code>) + MediaPipe{' '}
              <code className="text-white">pose_landmarker_lite.task</code> (5.78 MB) scoring 5 anatomical penalties locally on{' '}
              <code className="text-[#22D3EE]">http://127.0.0.1:8765</code>.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#22C55E]/30 bg-[#22C55E]/10 px-4 py-2 font-mono text-xs text-[#22C55E]">
            <Shield className="h-3.5 w-3.5" />
            100% Offline Vision · Zero Cloud Video Upload
          </div>
        </div>

        {/* Interactive 5-Landmark Slouch Simulator + Penalty Breakdown */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="surface-card p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                LIVE 5-LANDMARK SKELETON SIMULATOR (0, 7, 8, 11, 12)
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShoulderDrop(0.01);
                    setHeadForward(0.01);
                    setChinDroop(0.01);
                    setShoulderTiltDeg(1.0);
                  }}
                  className="rounded border border-[#22C55E]/40 bg-[#22C55E]/10 px-2 py-0.5 font-mono text-[10px] text-[#22C55E] cursor-pointer"
                >
                  Upright
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShoulderDrop(0.06);
                    setHeadForward(0.09);
                    setChinDroop(0.06);
                    setShoulderTiltDeg(7.5);
                  }}
                  className="rounded border border-[#EF4444]/40 bg-[#EF4444]/10 px-2 py-0.5 font-mono text-[10px] text-[#EF4444] cursor-pointer"
                >
                  Slouch
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6 rounded-xl border border-[#1E293B] bg-[#05080F] p-3">
                <svg viewBox="0 0 320 250" className="w-full h-auto" role="img" aria-label="MediaPipe 5-landmark posture skeleton visualization">
                  <rect width="320" height="250" rx="12" fill="#05080F" />
                  {/* Neck & shoulder vector segments */}
                  <line x1={lShoulderX} y1={lShoulderY} x2={rShoulderX} y2={rShoulderY} stroke={result.bandColor} strokeWidth="3" />
                  <line x1="160" y1={sMidY} x2="160" y2={headY} stroke="#64748B" strokeWidth="2" strokeDasharray="4 4" />
                  <line x1="138" y1={headY} x2="160" y2={noseY} stroke={result.bandColor} strokeWidth="2" />
                  <line x1="182" y1={headY} x2="160" y2={noseY} stroke={result.bandColor} strokeWidth="2" />

                  {/* Ears (7, 8), Nose (0), Shoulders (11, 12) */}
                  <circle cx="138" cy={headY} r="6" fill="#22D3EE" />
                  <circle cx="182" cy={headY} r="6" fill="#22D3EE" />
                  <circle cx="160" cy={noseY} r="7" fill="#FFFFFF" stroke={result.bandColor} strokeWidth="2.5" />
                  <circle cx={lShoulderX} cy={lShoulderY} r="8" fill={result.bandColor} />
                  <circle cx={rShoulderX} cy={rShoulderY} r="8" fill={result.bandColor} />

                  <text x="160" y="26" textAnchor="middle" fill={result.bandColor} fontSize="14" fontWeight="700" fontFamily="monospace">
                    SCORE {result.score} · {result.status.toUpperCase()}
                  </text>
                  <text x="160" y="232" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                    4s alert -&gt; Ctrl+B snooze -&gt; 10s visual popup
                  </text>
                </svg>
              </div>

              <div className="sm:col-span-6 flex flex-col justify-between space-y-2.5 text-xs">
                <label className="block">
                  <div className="flex justify-between font-mono text-[11px] text-[#94A3B8]">
                    <span>Shoulder Drop</span>
                    <span className="text-white">-{result.penalties.shoulderDrop} pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="0.11"
                    step="0.005"
                    value={shoulderDrop}
                    onChange={(e) => setShoulderDrop(parseFloat(e.target.value))}
                    className="w-full accent-[#22D3EE] cursor-pointer"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between font-mono text-[11px] text-[#94A3B8]">
                    <span>Neck Compression</span>
                    <span className="text-white">-{result.penalties.neckCompression} pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="0.14"
                    step="0.005"
                    value={headForward}
                    onChange={(e) => setHeadForward(parseFloat(e.target.value))}
                    className="w-full accent-[#22D3EE] cursor-pointer"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between font-mono text-[11px] text-[#94A3B8]">
                    <span>Chin Droop</span>
                    <span className="text-white">-{result.penalties.chinDroop} pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="0.12"
                    step="0.005"
                    value={chinDroop}
                    onChange={(e) => setChinDroop(parseFloat(e.target.value))}
                    className="w-full accent-[#22D3EE] cursor-pointer"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between font-mono text-[11px] text-[#94A3B8]">
                    <span>Shoulder Tilt ({shoulderTiltDeg.toFixed(1)}°)</span>
                    <span className="text-white">-{result.penalties.shoulderTilt} pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="12"
                    step="0.5"
                    value={shoulderTiltDeg}
                    onChange={(e) => setShoulderTiltDeg(parseFloat(e.target.value))}
                    className="w-full accent-[#22D3EE] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Real MP3 voice cues + Opt-in webcam */}
            <div className="mt-5 border-t border-[#1E293B] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase text-[#94A3B8]">
                  Profile Voice Cues (Play Real .mp3 Audio)
                </span>
                <button
                  type="button"
                  onClick={startOptInCamera}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-3 py-1 font-mono text-[11px] text-[#22D3EE] cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {camActive ? 'Stop Webcam Demo' : 'Try It With Your Webcam'}
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {VOICE_CLIPS.map((clip) => (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => toggleVoice(clip.id, clip.file)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                      playingVoice === clip.id
                        ? 'border-[#22C55E] bg-[#22C55E]/15 text-[#22C55E]'
                        : 'border-[#1E293B] bg-[#05080F] text-[#CBD5E1] hover:border-[#22D3EE]/50'
                    }`}
                  >
                    {playingVoice === clip.id ? (
                      <Square className="h-3 w-3 fill-current" />
                    ) : (
                      <Play className="h-3 w-3 fill-current" />
                    )}
                    <Volume2 className="h-3 w-3" />
                    {clip.label}
                  </button>
                ))}
              </div>

              {camMessage && (
                <p className="mt-2 font-mono text-[11px] text-[#22D3EE]">{camMessage}</p>
              )}
              {camActive && (
                <div className="relative mt-3 aspect-video w-full max-w-xs overflow-hidden rounded-xl border border-[#1E293B] bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full -scale-x-100 object-cover"
                  />
                  <canvas
                    ref={canvasRef}
                    width={320}
                    height={240}
                    className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100"
                  />
                  {liveScore && (
                    <span className="absolute top-2 left-2 rounded bg-[#05080F]/85 px-2 py-0.5 font-mono text-[10px] font-bold text-[#22D3EE]">
                      {liveScore.score} · {liveScore.status}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: HTTP :8765 API + Wearable vs AI Cam Table */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div className="surface-card overflow-hidden">
              <div className="border-b border-[#1E293B] px-5 py-3.5">
                <h3 className="font-display text-base font-semibold text-white">
                  Local Telemetry Server (<code className="text-[#22D3EE]">127.0.0.1:8765</code>)
                </h3>
              </div>
              <div className="divide-y divide-[#1E293B]/70">
                {AI_POSTURE_ENDPOINTS.map((ep) => (
                  <div key={ep.path} className="px-4 py-2.5 text-xs">
                    <div className="flex items-center gap-2 font-mono">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          ep.method === 'GET'
                            ? 'bg-[#22C55E]/15 text-[#22C55E]'
                            : 'bg-[#0284C7]/20 text-[#38BDF8]'
                        }`}
                      >
                        {ep.method}
                      </span>
                      <span className="font-semibold text-white">{ep.path}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#94A3B8]">{ep.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card overflow-hidden">
              <div className="border-b border-[#1E293B] px-5 py-3.5">
                <h3 className="font-display text-base font-semibold text-white">
                  Wearable IMU vs. AI Webcam Posture
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#1E293B] bg-[#05080F] font-mono text-[10px] uppercase text-[#94A3B8]">
                    <tr>
                      <th className="px-4 py-2">Aspect</th>
                      <th className="px-4 py-2">Wearable (ESP32)</th>
                      <th className="px-4 py-2">Webcam AI (Windows)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E293B]/60">
                    {WEARABLE_VS_WEBCAM.map((row) => (
                      <tr key={row.metric} className="text-[11px]">
                        <td className="px-4 py-2 font-medium text-white">{row.metric}</td>
                        <td className="px-4 py-2 text-[#CBD5E1]">{row.wearable}</td>
                        <td className="px-4 py-2 text-[#22C55E]">
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                            {row.webcam}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
