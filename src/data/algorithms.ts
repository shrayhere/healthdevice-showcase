export interface AlgorithmSpec {
  id: string;
  title: string;
  module: string;
  latex: string;
  constants: { name: string; value: string }[];
  explanation: string;
  codeSnippet: string;
}

export const ALGORITHMS: AlgorithmSpec[] = [
  {
    id: 'heart_rate',
    title: 'Heart Rate PPG Beat Detector',
    module: 'sensors.cpp',
    latex: 'ac_t = 0.65\\,ac_{t-1} + 0.35\\,(IR_t - baseline_t), \\quad \\overline{BPM} = \\frac{1}{6}\\sum_{i=1}^{6} BPM_i',
    constants: [
      { name: 'Finger Confirm', value: 'IR > 100,000 for 500 ms' },
      { name: 'Beat Bounds', value: '400-2000 ms (40-180 BPM)' },
      { name: 'Averaging Window', value: 'RATE_SIZE = 6 beats' },
      { name: '8s Scan Gate', value: 'Min 8000 ms & >= 3 beats' },
    ],
    explanation: 'Subtracts a slow baseline EMA (alpha=0.015), smooths the AC pulse wave (0.35), tracks adaptive envelope peaks (ratio 0.28, min amplitude 80), and averages 6 validated inter-beat intervals.',
    codeSnippet: `// sensors.cpp - PPG peak & BPM averaging
float dcDelta = (float)irValue - hrBaseline;
hrBaseline += 0.015f * dcDelta;
float acSample = (float)irValue - hrBaseline;
filteredAC = 0.65f * filteredAC + 0.35f * acSample;
envelope = fmaxf(envelope * 0.995f, fabsf(filteredAC));
if (deltaMs >= 400 && deltaMs <= 2000) {
  float bpm = constrain(60000.0f / deltaMs, 40.0f, 180.0f);
  rateBuffer[rateSpot++ % 6] = (byte)bpm;
}`,
  },
  {
    id: 'spo2',
    title: 'Blood Oxygen (SpO2) Windowing',
    module: 'sensors.cpp',
    latex: 'SpO_2 = \\text{Maxim}\\big(\\text{Red}_{[0..99]},\\; \\text{IR}_{[0..99]}\\big) \\in [70\\%,\\; 100\\%]',
    constants: [
      { name: 'Window Size', value: '100 samples @ 25 Hz (4.0 s)' },
      { name: 'Sliding Refresh', value: '50-sample shift every 2.0 s' },
      { name: 'Valid Clamp', value: '70% - 100%' },
    ],
    explanation: 'Streams synchronized Red (660 nm) and IR (880 nm) samples every 40 ms into the SparkFun/Maxim ratio-of-ratios regression algorithm, updating smoothly on 50-sample sliding overlap.',
    codeSnippet: `// sensors.cpp - 25 Hz Maxim SpO2 sliding window
if (millis() - lastSpo2SampleMs >= 40) {
  redBuffer[spo2WriteIdx] = redValue;
  irBuffer[spo2WriteIdx] = irValue;
  spo2WriteIdx++;
  if (spo2WriteIdx == 100) {
    maxim_heart_rate_and_oxygen_saturation(
      irBuffer, 100, redBuffer, &spo2Val, &validSpo2, &spo2Hr, &vHr
    );
  }
}`,
  },
  {
    id: 'steps',
    title: '4-Streak Pedometer & Calories',
    module: 'sensors.cpp · activity.cpp',
    latex: '|\\mathbf{a}|_{f} = 0.8|\\mathbf{a}|_{f-1} + 0.2\\sqrt{a_x^2 + a_y^2 + a_z^2}, \\quad kcal = 0.04 \\cdot Steps',
    constants: [
      { name: 'Peak High / Valley Low', value: '> 1.38g -> < 0.90g' },
      { name: 'Min Swing', value: '>= 0.38g peak-to-valley' },
      { name: 'Streak Gate', value: '4 consecutive strides (280-2000 ms)' },
    ],
    explanation: 'Tracks smoothed total acceleration magnitude for high peaks above 1.38g followed by valleys under 0.90g, buffering beats until 4 rhythmic strides confirm real walking.',
    codeSnippet: `// sensors.cpp - Rhythmic 4-step streak filter
magFilt = 0.8f * magFilt + 0.2f * rawMag;
if (!stepPeak && magFilt > 1.38f) {
  stepPeak = true; peakMag = magFilt;
} else if (stepPeak && magFilt < 0.90f) {
  float swing = peakMag - valleyMag;
  if (swing >= 0.38f && dt >= 280 && dt <= 2000) {
    streak++; if (streak >= 4) creditSteps(streak == 4 ? 4 : 1);
  }
}`,
  },
  {
    id: 'posture_imu',
    title: 'Euler Pitch/Roll Posture Tilt',
    module: 'posture.cpp · HealthDevice.ino',
    latex: '\\theta_{err} = \\sqrt{(\\text{pitch}_f - \\text{pitch}_0)^2 + (\\text{roll}_f - \\text{roll}_0)^2}',
    constants: [
      { name: 'Calibration', value: '200 ms settle + 3000 ms avg' },
      { name: 'Sensitivity Presets', value: '6 deg (High) / 10 deg (Med) / 15 deg (Low)' },
      { name: 'Alert Escalation', value: '30s Red LED -> 60s Beep (30s snooze)' },
    ],
    explanation: 'Computes accelerometer pitch/roll relative to your upright calibration baseline using dual low-pass filters (0.10 orientation, 0.12 deviation) so transient shifts do not false-alarm.',
    codeSnippet: `// posture.cpp - Dual-EMA orientation deviation
float dPitch = filtPitch - basePitch;
float dRoll  = filtRoll  - baseRoll;
float rawDev = sqrtf(dPitch * dPitch + dRoll * dRoll);
smoothedDev = 0.88f * smoothedDev + 0.12f * rawDev;
isBadPosture = (smoothedDev > toleranceDeg);`,
  },
  {
    id: 'arbitration',
    title: '5-Tier Alert Priority Arbiter',
    module: 'alerts.h · HealthDevice.ino',
    latex: '\\text{Priority}:\\; \\text{ALARM}(1) > \\text{CRITICAL}(2) > \\text{TIMER}(3) > \\text{REMINDER}(4) > \\text{POSTURE}(5)',
    constants: [
      { name: 'P1 Alarm', value: 'Custom RGB 200ms blink + continuous buzz' },
      { name: 'P3 Timer', value: 'Red 400ms blink + 4-beep pattern' },
      { name: 'P4 Reminder', value: 'Custom 15-char label + 2-beep chime' },
      { name: 'P5 Posture', value: 'Red LED (30s) -> 1.5s double beep (60s)' },
    ],
    explanation: 'Arbitrates simultaneous LED, piezo buzzer, and OLED overlay ownership every loop pass so critical wake alarms can never be masked by a mild slouch nudge.',
    codeSnippet: `// alerts.h - Hierarchical alert arbitration
enum AlertPriority {
  ALERT_NONE = 0, ALERT_ALARM = 1, ALERT_CRITICAL = 2,
  ALERT_TIMER = 3, ALERT_REMINDER = 4, ALERT_POSTURE = 5
};`,
  },
];
