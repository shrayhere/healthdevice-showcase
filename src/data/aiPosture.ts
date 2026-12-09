export interface PostureApiEndpoint {
  method: 'GET' | 'POST';
  path: string;
  description: string;
  sampleResponse: string;
}

export const AI_POSTURE_ENDPOINTS: PostureApiEndpoint[] = [
  {
    method: 'GET',
    path: '/status',
    description: 'Returns live posture score, status band, tilt, head forward %, slouch/good counters, and calibration feedback.',
    sampleResponse: '{"running":true,"postureScore":92,"status":"Good Posture","shoulderTiltDeg":1.4,"calibrated":true}',
  },
  {
    method: 'GET',
    path: '/video_feed',
    description: 'Streams live annotated MJPEG frames rendered with corner skeleton overlay.',
    sampleResponse: 'multipart/x-mixed-replace; boundary=frame',
  },
  {
    method: 'POST',
    path: '/calibrate',
    description: 'Validates upright posture (tilt <= 8 deg, neck ratio >= 0.28) and stores personal baseline.',
    sampleResponse: '{"ok":true,"calibrationFeedback":"Baseline calibrated!"}',
  },
  {
    method: 'POST',
    path: '/dismiss_alert',
    description: 'Dismisses active popup and snoozes voice escalation (same action as global Ctrl+B hotkey).',
    sampleResponse: '{"ok":true,"snoozed":true}',
  },
  {
    method: 'POST',
    path: '/toggle_window',
    description: 'Shows or hides the local preview window without interrupting background inference.',
    sampleResponse: '{"windowVisible":false}',
  },
  {
    method: 'POST',
    path: '/toggle_beep',
    description: 'Toggles sound cues between voice prompts / winsound beeps and visual-only alerts.',
    sampleResponse: '{"beepEnabled":true}',
  },
  {
    method: 'POST',
    path: '/set_voice_mode',
    description: 'Sets personalized alert voice (sir, maam, neutral, beep) synced with profile settings.',
    sampleResponse: '{"voiceMode":"sir"}',
  },
  {
    method: 'POST',
    path: '/stop',
    description: 'Cleanly terminates camera capture, Win32 hotkey hook, and localhost telemetry server.',
    sampleResponse: '{"stopped":true}',
  },
];

export const VOICE_CLIPS = [
  { id: 'sir', label: 'Sir Prompt', file: '/audio/voice_sir.mp3', note: 'Friendly male-profile reminder cue' },
  { id: 'maam', label: "Ma'am Prompt", file: '/audio/voice_maam.mp3', note: 'Friendly female-profile reminder cue' },
  { id: 'neutral', label: 'Neutral Prompt', file: '/audio/voice_neutral.mp3', note: 'Default gender-neutral reminder cue' },
  { id: 'reminder', label: 'Escalated Follow-Up', file: '/audio/voice_reminder.mp3', note: 'Plays if slouch continues 10 s past snooze' },
];

export const WEARABLE_VS_WEBCAM = [
  { metric: 'Primary Sensor', wearable: 'MPU-6500 6-axis IMU (chest/pocket)', webcam: 'MediaPipe PoseLandmarker Lite (33 pts)' },
  { metric: 'Where It Works', wearable: 'Everywhere — walking, standing, desk', webcam: 'Desktop workstation sessions (Windows)' },
  { metric: 'Tracked Geometry', wearable: 'Dual-EMA Euler pitch & roll delta', webcam: 'Nose, Ears (7,8), Shoulders (11,12)' },
  { metric: 'Scoring & Thresholds', wearable: '6 deg / 10 deg / 15 deg presets', webcam: '10-100 score (>=82 Good / <68 Slouch)' },
  { metric: 'Adaptive Calibration', wearable: '3000 ms static upright baseline', webcam: 'Anti-cheat check + 0.2%/frame slow drift' },
  { metric: 'Escalation & Snooze', wearable: '30s Red LED -> 60s Beep (Btn snooze)', webcam: '4s Voice/Beep -> Ctrl+B -> 10s Popup' },
  { metric: 'Privacy Footprint', wearable: '100% on-chip I2C sampling', webcam: '100% local localhost:8765 — zero upload' },
];

export interface PostureSimInput {
  shoulderDrop: number; // 0..0.12 normalized frame units
  headForward: number;  // 0..0.15 normalized neck compression
  chinDroop: number;    // 0..0.14 nose-ear delta
  shoulderTiltDeg: number; // 0..14 deg
}

/** Exact 5-factor formula from ai_posture_tracker/posture_tracker.py */
export function computeAiPostureScore(input: PostureSimInput) {
  const pShoulder = Math.min(50, Math.max(0, input.shoulderDrop * 450));
  const pHead = Math.min(50, Math.max(0, input.headForward * 360));
  const pNeck = Math.min(40, Math.max(0, input.headForward * 200));
  const pChin = Math.min(30, Math.max(0, input.chinDroop * 250));
  const pTilt = Math.min(30, Math.max(0, Math.max(0, input.shoulderTiltDeg - 1.5) * 3.0));
  const totalPenalty = pShoulder + pHead * 0.45 + pNeck * 0.65 + pChin + pTilt;
  const score = Math.round(Math.min(100, Math.max(10, 100 - totalPenalty)));
  const status =
    score >= 82 ? 'Good Posture' : score >= 68 ? 'Mild Slouch' : 'Slouch Detected!';
  const bandColor = score >= 82 ? '#22C55E' : score >= 68 ? '#F59E0B' : '#EF4444';
  return {
    score,
    status,
    bandColor,
    penalties: {
      shoulderDrop: Math.round(pShoulder),
      neckCompression: Math.round(pNeck * 0.65),
      headDrop: Math.round(pHead * 0.45),
      chinDroop: Math.round(pChin),
      shoulderTilt: Math.round(pTilt),
    },
  };
}
