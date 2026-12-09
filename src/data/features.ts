export interface FeatureTab {
  id: string;
  label: string;
  headline: string;
  subheadline: string;
  metrics: { label: string; value: string }[];
  bullets: string[];
  widgetType: 'hr' | 'activity' | 'posture' | 'alarms' | 'wellness' | 'power';
}

export const FEATURE_TABS: FeatureTab[] = [
  {
    id: 'heart',
    label: 'Heart & Oxygen',
    headline: 'Optical MAX30102 PPG on demand.',
    subheadline: 'Powers ON exclusively on SCR_HEART_RATE to conserve battery while streaming clean BPM and SpO2.',
    metrics: [
      { label: 'Wavelengths', value: '660 nm Red / 880 nm IR' },
      { label: 'BPM Filter', value: '6-sample moving avg' },
      { label: 'SpO2 Buffer', value: '100 samples @ 25 Hz' },
    ],
    bullets: [
      'Automatic finger presence confirmation once IR exceeds 100,000 for 500 ms.',
      'Structured 8-second scan mode plus continuous Live Vitals steady cyan LED.',
      'Stores up to 20 HR and 20 SpO2 logs locally in flash and pushes updates via Wi-Fi / BLE.',
    ],
    widgetType: 'hr',
  },
  {
    id: 'activity',
    label: 'Activity',
    headline: '4-streak gated pedometer & goals.',
    subheadline: 'Filters table knocks and fidgeting before crediting distance, active minutes, and calorie burn.',
    metrics: [
      { label: 'Step Goal', value: '6,000 steps / day' },
      { label: 'Active Target', value: '30 min / day' },
      { label: 'Streak Gate', value: '4 continuous beats' },
    ],
    bullets: [
      'Dual-threshold swing detector (1.38g high / 0.90g low / 0.38g min swing).',
      'Estimates distance (0.70 m stride) and active kcal (0.04 kcal/step) continuously.',
      'Alerts every 45 inactive minutes while counting active bouts above 40 SPM.',
    ],
    widgetType: 'activity',
  },
  {
    id: 'posture',
    label: 'Posture',
    headline: '3-second upright baseline, zero guesswork.',
    subheadline: 'Compares dual-filtered Euler pitch and roll against your personal upright posture calibration.',
    metrics: [
      { label: 'Sensitivity', value: '6 deg / 10 deg / 15 deg' },
      { label: 'Visual Warning', value: '>= 30 s slouch -> Red LED' },
      { label: 'Audio Escalation', value: '>= 60 s -> Double beep' },
    ],
    bullets: [
      'Settles 200 ms then averages 3000 ms of MPU-6500 orientation vectors.',
      'Single button click snoozes active slouch notifications for 30 seconds.',
      'Desktop Flutter users can switch cleanly between wearable IMU and AI Webcam telemetry.',
    ],
    widgetType: 'posture',
  },
  {
    id: 'alarms',
    label: 'Time & Alarms',
    headline: '5 RGB-coded alarms, stopwatch & clock.',
    subheadline: 'Pick any 24-bit color on your phone or laptop — the wearable blinks that exact color when it rings.',
    metrics: [
      { label: 'NVS Slots', value: '5 Alarms + 8 Reminders' },
      { label: 'Time Sync', value: 'NTP (IST +5:30) / BLE' },
      { label: 'LED Pattern', value: '200 ms custom RGB blink' },
    ],
    bullets: [
      '7-day repeat masks supporting Everyday, Weekdays, Weekends, or Custom days.',
      '4-in-1 Clock screen combines time, countdown timer, MM:SS stopwatch, and alarm list.',
      'Try choosing an alarm LED color below to preview it live on the 3D capsule.',
    ],
    widgetType: 'alarms',
  },
  {
    id: 'wellness',
    label: 'Wellness',
    headline: 'Guided 4-2-6-2 breathing & hydration score.',
    subheadline: 'Built-in paced breath trainer, 8-cup water tracker, and weighted 0-100 daily wellness score.',
    metrics: [
      { label: 'Breathing Cadence', value: '4s - 2s - 6s - 2s' },
      { label: 'Hydration Goal', value: '8 cups / day' },
      { label: 'Achievements', value: '6 milestones + streak' },
    ],
    bullets: [
      'Daily Score weighs 50% steps, 30% active minutes, and 20% water intake.',
      'Double-click on SCR_WELLNESS logs +1 cup immediately without opening an app.',
      'Hourly hydration reminders trigger gentle alerts unless Do Not Disturb is active.',
    ],
    widgetType: 'wellness',
  },
  {
    id: 'power',
    label: 'Power & Settings',
    headline: 'Duty-cycled optics & instant 3 s sleep.',
    subheadline: 'Hold the tactile side button for 3 seconds to blank the screen and PPG optics while keeping alarms alive.',
    metrics: [
      { label: 'ADC Divider', value: '100k / 100k (GPIO 4)' },
      { label: 'Cell Window', value: '3.30 V - 4.20 V Li-Po' },
      { label: 'Timeouts', value: '5s .. 120s / Always On' },
    ],
    bullets: [
      'Zero parasitic red-LED drain outside SCR_HEART_RATE and Low-Power mode.',
      'Controls on-device or via BLE: sound volume (0-100%), DND, Wi-Fi (8 networks), 180 deg flip.',
      'Note: Legacy fall-detection and flashlight prototypes were removed in the current firmware build.',
    ],
    widgetType: 'power',
  },
];
