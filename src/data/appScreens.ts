export interface AppTabScreenSpec {
  id: 'home' | 'history' | 'device' | 'profile' | 'ai' | 'posture';
  title: string;
  subtitle: string;
  platformNote: string;
}

export const FLUTTER_TABS: AppTabScreenSpec[] = [
  { id: 'home', title: 'Modular Dashboard', subtitle: '2x2 vitals grid + Today Feed toggle + AI cards', platformNote: 'Matches home_screen.dart dark navy surface palette' },
  { id: 'device', title: 'Device & Alarms', subtitle: 'BLE scan/connect + 5-slot RGB alarm color wheel', platformNote: 'Dispatches ADD_ALARM:... directly over ...9004 GATT' },
  { id: 'posture', title: 'AI Posture Tracker', subtitle: 'Windows HTTP :8765 bridge + Wearable IMU switch', platformNote: 'Controls Calibrate, Preview, Voice Mode, Ctrl+B snooze' },
  { id: 'ai', title: 'AI Health Assistant', subtitle: 'Groq Cloud LLM + 4s Supabase cross-device sync', platformNote: 'Chat & Previous Questions History tabs' },
  { id: 'history', title: 'History & Charts', subtitle: 'Day/Week/Month HR, SpO2 & step trend graphs', platformNote: 'Interactive Supabase cloud sync + offline logs' },
  { id: 'profile', title: 'Health & Goals Engine', subtitle: 'Mifflin-St Jeor BMR, TDEE, BMI & daily targets', platformNote: 'Computes calorie target & personalized step goals' },
];

export const TECH_STACK_CARDS = [
  {
    layer: 'Firmware',
    badge: 'ESP32-C3 Arduino C++',
    items: ['17 modular .cpp/.h subsystems', 'Arduino-ESP32 Wire @ 400 kHz', 'SparkFun MAX30105 + Maxim SpO2', 'FreeRTOS cloudSync + NVS flash'],
  },
  {
    layer: 'Companion Apps',
    badge: 'Flutter 3 / Dart 3.13',
    items: ['Single codebase -> Android & Windows x64', 'flutter_blue_plus ^2.3.13 (WinRT + BLE)', 'supabase_flutter ^2.18.0 sync & auth', 'Mifflin-St Jeor health engine + Groq chat'],
  },
  {
    layer: 'AI Posture Camera',
    badge: 'Python + MediaPipe',
    items: ['OpenCV 640x480@30 + pose_landmarker_lite', 'Localhost :8765 HTTP + MJPEG telemetry', 'Win32 Ctrl+B global snooze hotkey', 'Personalized sir/maam/neutral MP3 voice'],
  },
  {
    layer: 'Installer & Delivery',
    badge: 'Inno Setup 7 (LZMA2)',
    items: ['Bundles AOT Flutter app + Python AI tracker', 'Auto-provisions Python/OpenCV/MediaPipe', '80 MB raw -> 16.18 MB HealthDevice_Setup_x64.exe', '56.74 MB signed/release Android APK'],
  },
];

export const GITHUB_REPO_URL = 'https://github.com/shrayhere/Health-Device-';

export const DOWNLOAD_PACKAGES = [
  {
    id: 'win-installer',
    title: 'Windows x64 Installer',
    filename: 'HealthDevice_Setup_x64.exe',
    size: '16.18 MB',
    format: 'Inno Setup 7 · LZMA2 Ultra64',
    recommended: true,
    includes: 'Flutter Windows app, MediaPipe Pose model (5.78 MB), OpenCV AI tracker, voice alerts, and Setup_Prerequisites.bat.',
    url: `${GITHUB_REPO_URL}/releases/latest/download/HealthDevice_Setup_x64.exe`,
  },
  {
    id: 'win-portable',
    title: 'Windows Portable ZIP',
    filename: 'Health_Device_Windows_x64.zip',
    size: '18.13 MB',
    format: '32-file portable bundle',
    recommended: false,
    includes: 'Self-contained folder with Health Device.exe, flutter_blue_plus_winrt_plugin.dll, and ai_posture_tracker/.',
    url: `${GITHUB_REPO_URL}/releases/latest/download/Health_Device_Windows_x64.zip`,
  },
  {
    id: 'android-apk',
    title: 'Android Release APK',
    filename: 'Health_Device.apk',
    size: '56.74 MB',
    format: 'Android 5.0+ (BLE + Location)',
    recommended: false,
    includes: 'Mobile companion UI, live BLE vitals, RGB alarm wheel, Wi-Fi provisioning, Supabase sync, and AI assistant.',
    url: `${GITHUB_REPO_URL}/releases/latest/download/Health_Device.apk`,
  },
  {
    id: 'manual-pdf',
    title: 'Software & AI Manual',
    filename: 'HealthDevice_Software_and_AI_Manual.pdf',
    size: '265 KB',
    format: 'PDF Documentation',
    recommended: false,
    includes: 'Step-by-step setup guide covering Windows pairing, AI posture calibration, and BLE workflows.',
    url: `${GITHUB_REPO_URL}/releases/latest/download/HealthDevice_Software_and_AI_Manual.pdf`,
  },
  {
    id: 'notes-pdf',
    title: 'Engineering Study Notes',
    filename: 'HealthDevice_Study_Notes.pdf',
    size: '398 KB',
    format: 'PDF Reference',
    recommended: false,
    includes: 'Architecture notes covering hardware wiring, sensor theory, and companion app design.',
    url: `${GITHUB_REPO_URL}/releases/latest/download/HealthDevice_Study_Notes.pdf`,
  },
];

export const FLUTTER_THEME = {
  background: '#070B12',
  surface: '#0C1322',
  card: '#10192D',
  cardLight: '#15213B',
  border: '#18243C',
  primaryBlue: '#0D6EFD',
  cyan: '#00E5FF',
  heartRed: '#FF453A',
  goodGreen: '#10B981',
  warnOrange: '#FF9100',
  purple: '#A855F7',
  caloriesOrange: '#FF7A00',
  textPrimary: '#FFFFFF',
  textSecondary: '#94A3B8',
};
