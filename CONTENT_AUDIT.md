# HealthDevice — Full Source Code Content Audit (`CONTENT_AUDIT.md`)

> Audited directly from the extracted `SG/` workspace (`main files/` and `SG/`).  
> **Single Source of Truth:** Firmware C++ (`Health device2.0/HealthDevice/`), Flutter Dart (`healthdeviceapp/lib/`), and Python AI tracker (`healthdeviceapp/ai_posture_tracker/posture_tracker.py`).  
> Earlier documentation (`HEALTHDEVICE_TECHNICAL_HANDOFF.md`, `HealthDevice_Study_Notes.md`, `HealthDevice_Software_and_AI_Manual.html`) has multiple outdated claims; discrepancies are logged in Section 6 below.

---

## 1. Hardware & Electrical Architecture (`config.h`)

- **Microcontroller:** ESP32-C3 Super Mini (32-bit RISC-V single-core @ 160 MHz, 2.4 GHz Wi-Fi 4 `802.11 b/g/n`, BLE 5.0)
- **I2C Bus (`400 kHz` Fast-Mode, 4.7 kΩ pull-ups):**
  - `PIN_I2C_SDA`: **GPIO 8**
  - `PIN_I2C_SCL`: **GPIO 10**
  - `OLED_I2C_ADDR`: `0x3C` (0.96" SSD1306 Monochrome OLED, `128 × 64` px)
  - `MAX30102_I2C_ADDR`: `0x57` (MAX30102 PPG Heart Rate & SpO2 sensor, Red 660 nm + IR 880 nm)
  - `MPU6500_I2C_ADDR`: `0x68`, `MPU6500_WHO_AM_I = 0x70` (MPU-6500 6-axis Accel + Gyro IMU)
- **Actuators & Inputs:**
  - Common-cathode RGB status LED (PWM): `PIN_RGB_RED = GPIO 0`, `PIN_RGB_GREEN = GPIO 1`, `PIN_RGB_BLUE = GPIO 2` (255 high brightness / 80 low brightness)
  - Tactile push button: `PIN_BUTTON = GPIO 3` (`INPUT_PULLUP`, active-LOW)
  - Battery voltage ADC: `PIN_BATTERY_ADC = GPIO 4` (`100 kΩ / 100 kΩ` divider factor `2.0`, `ADC_MAX = 4095`, `ADC_REF_V = 3.3 V`, `BATT_V_EMPTY = 3.30 V`, `BATT_V_FULL = 4.20 V`)
  - Piezo buzzer (PWM): `PIN_BUZZER = GPIO 6`
  - Reserved free GPIOs: **GPIO 5** and **GPIO 7**

---

## 2. Firmware Audit (`Health device2.0/HealthDevice/`)

### 2.1 Non-Blocking `loop()` Order (`HealthDevice.ino`)
1. `bleUpdate()` (1.5 s fast live telemetry stream, 15 s full state sync)
2. `button::update()` → `handleButtonEvent(ev)` + `display::noteActivity()`
3. `display::updateTimeout()`
4. `timeManager::update()` & `wifiManager::update()` (with auto `flushOfflineQueue()` on Wi-Fi reconnect)
5. `updateHRSensorPower()` (MAX30102 powered ON **only** while on `SCR_HEART_RATE` and not in `lowPowerMode`)
6. `hrSensor::update()` (if powered) → `motionSensor::update()` → `posture::update()`
7. `updatePostureAlert()` → `activity::update()`
8. HR/SpO2 history logging & Wi-Fi cloud push (`hr`, `spo2`, `steps`)
9. `wellness::update()` (day rollover, daily steps, exercise reminder, water reminder, achievements)
10. Fall detection check (currently disabled — `fallDetected()` returns `false`)
11. `healthTimer::update()`, `reminders::update()`, `alarms::update()`
12. `battery::update()` (every `2000 ms`)
13. `alerts::update()` → `updateAlertArbitration()` → `updateStatusLed()` → `display::render()` → `delay(1)`

### 2.2 Complete `DeviceScreen` Enum (`display.h` — 32 Screens)
1. `SCR_STARTUP` — 3-stage boot sequence ("HEALTH / DEVICE" → animated fireworks + 80×40 castle + loading bar → "HEALTH / DEVICE / Shaurya Gupta")
2. `SCR_HOME` — "SMART HEALTH" header, Wi-Fi + battery icons, 12/24h time, short date, last BPM, steps, posture status + seated stick figure
3. `SCR_MENU` — 2×2 paged 20×20 icon grid of 7 items: Wellness, Breathing, Goals, Reminders, Clock, HR History, Settings
4. `SCR_HEART_RATE` — 5 internal views: Idle (`-- BPM`), 8s Scan (animated pulse wave), Live Vitals (live BPM + SpO2 + pulse wave), Scan Result (`NORMAL`/`HIGH`), Failed (`NO RESULT`)
5. `SCR_POSTURE` — Live GOOD / BAD status, `TILT X deg`, threshold marker bar (or `NOT CALIBRATED`)
6. `SCR_POSTURE_SETUP` — "SIT UPRIGHT / HOLD STILL / PRESS TO START"
7. `SCR_POSTURE_CALIBRATING` — 3s progress bar + "CALIBRATED / BASELINE SAVED"
8. `SCR_ACTIVITY` — Steps, Distance (`km`), Calories (`kcal`) with footprint/pin/flame icons
9. `SCR_WELLNESS` — Water cups (`0 / 8 CUPS`), Move active minutes (`0/30m`), Daily Steps, `WATER DUE` / `MOVE BREAK` / `DBL = +1 CUP`
10. `SCR_BREATHING` — Guided 4-2-6-2 breathing box (`READY` / `INHALE` / `HOLD` / `EXHALE`) + progress bar
11. `SCR_GOALS` — Daily targets (`STP /6000`, `ACT /30m`, `WTR /8`), `SCORE`, `STREAK`, `ACH /6`
12. `SCR_CLOCK` — 4 tabbed modes (triple-click cycles): Clock (`0`), Timer + Timer Edit (`1`), Stopwatch `MM:SS` (`2`), Alarm summary (`3`)
13. `SCR_HR_HISTORY` — Scrollable list of up to 20 saved HR records (`DD/MM HH:MM`, BPM, `LOW`/`N`/`H`)
14. `SCR_SPO2_HISTORY` — Scrollable list of up to 20 saved SpO2 records (`DD/MM HH:MM`, `%`, `L`/`N`) — *reachable via `DeviceScreen` enum / API, not currently linked from `SCR_MENU`*
15. `SCR_BATTERY` — Battery `%`, fill bar, and voltage (`V`) — *exists in `display.h`/`display.cpp`; battery icon is also shown in shared header*
16. `SCR_REMINDERS` — List of up to 8 reminders + triple-click ON/OFF toggle menu
17. `SCR_SETTINGS` — 7 items: Posture Setup, Alarms, Reminders, Display, Sound, Wi-Fi, System
18. `SCR_ALARM_LIST` — Scrollable 5-slot alarm list (`A1..A5`)
19. `SCR_ALARM_SETUP` — In-place editor for Time (12h + AM/PM), Repeat (Everyday/Weekdays/Weekend/Custom), Enabled, Delete
20. `SCR_SETTINGS_WIFI` — Wi-Fi ON/OFF toggle, connection status, active SSID
21. `SCR_SETTINGS_POSTURE` — Posture Settings view (`Recalibrate`, `Monitoring`, `Sensitivity`)
22. `SCR_SETTINGS_DISPLAY` — Timeout (`NEVER`, `5s`, `10s`, `15s`, `30s`, `60s`, `120s`), Always On, Orientation (`0deg` / `180deg`)
23. `SCR_SETTINGS_SOUND` — Sound ON/OFF, Volume (`0–100%` in 10% steps), DND ON/OFF, Click Sound ON/OFF
24. `SCR_SETTINGS_SYSTEM` — Time / Date, Reset Data, Diagnostics, LED Brightness (`HIGH` / `LOW`), About System
25. `SCR_DIAGNOSTICS` — Hardware status check: `ESP32-C3 OK`, `MPU-6500 OK`, `MAX30102 OK`, `OLED OK`
26. `SCR_ABOUT_SYSTEM` — Device specs (`MCU: ESP32-C3`, `OLED: SSD1306 128x64`, `HR: MAX30102`, `IMU: MPU-6500`)
27. `SCR_ALERT_ALARM` — Priority 1 wake-up alarm overlay with alarm time, continuous buzzer, and custom 24-bit RGB 200 ms LED blink
28. `SCR_ALERT_REMINDER` — Priority 4 reminder alert overlay with reminder name + 2-beep pattern
29. `SCR_ALERT_TIMER_DONE` — Priority 3 timer finished (`00:00`) + blinking red LED (400 ms) + 4-beep pattern
30. `SCR_ALERT_FALL` — Fall alert overlay *(retained in `display.h`/`display.cpp`, but fall detector disabled in `wellness.cpp` / `HealthDevice.ino`)*
31. `SCR_ALERT_POSTURE` — Priority 5 posture alert ("POSTURE / PLEASE SIT UPRIGHT / PRESS BTN TO SNOOZE") + red LED
32. `SCR_LOW_POWER` — Standby state (OLED & MAX30102 off; clocks, alarms, IMU, button stay active)

### 2.3 Firmware Thresholds, Algorithms & Button FSM
- **Button FSM (`config.h`, `button.cpp`):**
  - `BTN_DEBOUNCE_MS = 40 ms`
  - `BTN_DOUBLE_GAP_MS = 500 ms`
  - `BTN_LONGPRESS_MS = 1000 ms`
  - `BTN_LOWPOWER_HOLD_MS = 3000 ms`
  - Triple-click emits immediately on 3rd release (`clickCount >= 3`).
- **Alert Priority (`AlertPriority` enum in `alerts.h`):**
  `ALERT_NONE (0)` · `ALERT_ALARM (1)` > `ALERT_CRITICAL (2)` > `ALERT_TIMER (3)` > `ALERT_REMINDER (4)` > `ALERT_POSTURE (5)`.
- **Heart Rate (`config.h`, `sensors.cpp`, `wellness.cpp`):**
  - Finger confirm: `IR > 100000` for `500 ms` (`FINGER_LOSS_GRACE_MS = 1000 ms`).
  - Pulse detector: baseline EMA `alpha = 0.015f`, AC filter `alpha = 0.35f`, envelope decay `0.995f`, `PEAK_THRESHOLD_RATIO = 0.28f`, `MIN_PULSE_AMPLITUDE = 80.0f`.
  - Valid beat window: `400–2000 ms` (`40–180 BPM` clamp), **6-sample moving average** (`RATE_SIZE = 6`).
  - 8-second scan: `SCAN_MIN_DURATION_MS = 8000`, `SCAN_MIN_BEATS = 3`.
  - Wellness zones: Low `< 50 BPM`, Normal `50–119 BPM`, High `>= 120 BPM`.
  - Scan LED: Blue blink (`300 ms`), optional double beep (`1200 ms`); Live Vitals LED: Steady Cyan glow while finger present.
- **SpO2 (`sensors.cpp`):**
  - SparkFun/Maxim `maxim_heart_rate_and_oxygen_saturation()`, `SPO2_BUFFER_SIZE = 100` samples at `25 Hz` (`40 ms` interval), 50-sample sliding overlap, valid `70–100%`.
- **Pedometer & Activity (`sensors.cpp`, `activity.cpp`):**
  - Low-pass accel magnitude: `0.8 * prev + 0.2 * mag`
  - `STEP_THRESHOLD_HIGH = 1.38f g`, `STEP_THRESHOLD_LOW = 0.90f g`, `STEP_MIN_SWING = 0.38f g`
  - `STEP_MIN_INTERVAL_MS = 280 ms`, `STEP_MAX_INTERVAL_MS = 2000 ms`, `MIN_WALKING_STREAK = 4` (4 consecutive rhythmic steps required before crediting).
  - `STRIDE_METERS = 0.70f`, `KCAL_PER_STEP = 0.04f`.
  - Goals (`config.h`): `ACTIVITY_STEP_GOAL = 6000`, `ACTIVITY_ACTIVE_MIN_GOAL = 30`, `WATER_GOAL_DEFAULT_CUPS = 8`, `WATER_REMINDER_MINUTES = 60`, `INACTIVITY_TIMEOUT_MINUTES = 45`.
- **Posture (`posture.cpp`, `HealthDevice.ino`):**
  - Calibration: `3000 ms` average (`200 ms` initial settle delay).
  - Euler Pitch/Roll low-pass (`alpha = 0.10f`), Euclidean angle delta `sqrt(dPitch^2 + dRoll^2)` smoothed with `alpha = 0.12f`, default tolerance `15.0°`.
  - Bad `>= 30s`: red LED + `SCR_ALERT_POSTURE`; Bad `>= 60s`: double beep every `1500 ms`; button snoozes `30s`.
- **Alarms & Reminders (`alarms.h`, `reminders.h`):**
  - `MAX_ALARMS = 5`, `ALARM_SNOOZE_MINUTES = 5`, per-alarm 7-day mask + `(r, g, b)` LED color (fallback `(255, 0, 0)` if `0,0,0`).
  - `MAX_REMINDERS = 8`, 15-char name, hour/minute, daily toggle.
- **Breathing (`config.h`, `wellness.cpp`):**
  - `4000 ms` Inhale → `2000 ms` Hold → `6000 ms` Exhale → `2000 ms` Hold.
- **Wi-Fi & Cloud (`wifi_manager.h/cpp`):**
  - `MAX_SAVED_NETWORKS = 8` in NVS, NTP IST `+5:30` (`19800s`), offline Supabase queue `Q_MAX = 50` flushed via FreeRTOS `cloudSync` background task.
- **BLE GATT (`ble_manager.cpp`):**
  - Device Name: `HealthDevice`, MTU `517`, multi-device advertising enabled.
  - Service UUID: `12345678-1234-1234-1234-123456789000`
  - Status UUID: `12345678-1234-1234-1234-123456789003` (`READ | NOTIFY`)
  - Command UUID: `12345678-1234-1234-1234-123456789004` (`WRITE | WRITE_NR`)
  - Data UUID: `12345678-1234-1234-1234-123456789005` (`READ | NOTIFY`, chunked `@S<idx>/<total>:` when >180 bytes).

---

## 3. Flutter Companion App Audit (`healthdeviceapp/`)

- **Version & SDK (`pubspec.yaml`):** `1.0.0+1`, Dart `^3.13.4`
- **Dependencies:** `flutter`, `cupertino_icons: ^1.0.8`, `flutter_blue_plus: ^2.3.13`, `supabase_flutter: ^2.18.0`
- **Dev Dependencies:** `flutter_test`, `flutter_lints: ^6.0.0`
- **Top-Level Navigation (`app_scaffold.dart`):**
  - 4 tabs (`Home`, `History`, `Device`, `Profile`): `NavigationRail` (`width >= 800`, 220px) on desktop, `NavigationBar` on mobile.
  - Auth gating (`main.dart`): `WelcomeScreen` → `LoginScreen` / `SignupScreen` → `HealthProfileSetupScreen` → `AppScaffold`.
- **All 26 Screens (`lib/screens/`):**
  1. `welcome_screen.dart` — Unauthenticated landing screen
  2. `login_screen.dart` — Email/password login
  3. `signup_screen.dart` — Account creation
  4. `health_profile_setup_screen.dart` — Biometric onboarding (DOB, height, weight, sex, primary goal)
  5. `home_screen.dart` — Modular 2×2 dashboard / Today Feed toggle, AI Assistant card, Windows-only AI Posture Tracker card
  6. `history_screen.dart` — All / Heart Rate / SpO2 / Footsteps tabs, Day/Week/Month selector, charts/feed toggle, Supabase sync button
  7. `device_screen.dart` — Real BLE scan/connect card, device capsule visual, Alarms, Reminders, Device Settings, Start Measurement button
  8. `profile_screen.dart` — Avatar selector, biometrics editor, Health & Goals Engine (BMI, BMR via Mifflin-St Jeor, TDEE, Calorie Target, Recommended Step Goal)
  9. `heart_rate_detail_screen.dart` — Live/Day/Week/Month HR line chart + Min/Avg/Max boxes
  10. `spo2_detail_screen.dart` — Live/Day/Week/Month SpO2 line chart + Min/Avg/Max boxes
  11. `activity_detail_screen.dart` — Hourly/weekly/monthly step bar chart + Steps, Active time, Calories
  12. `posture_detail_screen.dart` — Dual-source switcher on desktop (`Wearable Device` ESP32 IMU vs `Laptop Webcam` MediaPipe AI)
  13. `alarms_screen.dart` — 5-slot alarm CRUD, repeat days, interactive RGB color wheel picker, BLE sync
  14. `reminders_screen.dart` — Wellness/hydration reminder CRUD, schedule, RGB color, BLE sync
  15. `device_settings_screen.dart` — Hardware settings hub
  16. `device_info_screen.dart` — Capsule status, firmware version, MAC/ID, battery
  17. `sound_settings_screen.dart` — Master sound, volume slider (`0–100%`), DND, button click sound, measurement tone
  18. `display_settings_screen.dart` — Screen timeout (`10s`, `15s`, `30s`, `60s`, `Never`), Rotate 180°, 24-hour clock
  19. `led_settings_screen.dart` — Hardware 4-pin RGB LED master enable/disable toggle
  20. `notifications_screen.dart` — Alert notification toggles
  21. `wifi_settings_screen.dart` — 2.4 GHz WPA2 scanner + saved network priority + BLE provisioning
  22. `button_guide_screen.dart` — Hardware button gesture reference
  23. `about_screen.dart` — Hardware disclosure + Open Source Licenses + Privacy + Medical Disclaimer
  24. `settings_screen.dart` — Account session, privacy, dark navy theme indicator, log out, 2-step delete account
  25. `ai_assistant_screen.dart` — Chat + Previous Questions History tabs, Groq Cloud LLM (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`, `qwen/qwen3.8-27b`), cross-device Supabase chat sync (4 s poll), grounded offline fallback
  26. `webcam_posture_screen.dart` — Windows-only AI Posture Tracker live score card, Master ON/OFF, Calibrate Upright, Show/Hide Preview, Gender Voice Mode chips (`sir`/`maam`/`neutral`/`beep`), `Start with Windows` toggle, `Ctrl+B` snooze
- **Services (`lib/services/`):**
  - `ble_device_manager.dart`, `ble_command_service.dart`, `ble_service.dart`
  - `supabase_service.dart`, `cloud_sync_service.dart`, `ai_chat_cloud_sync_service.dart`
  - `ai_service.dart`, `owner_query_logger_service.dart`
  - `webcam_posture_service.dart`, `health_calculation_engine.dart`, `settings_storage_service.dart`, `wifi_scanner_service.dart`
- **Windows Packaging (`windows_installer_script.iss`):**
  - Inno Setup 7 (`ISCC.exe`), `lzma2/ultra64` solid compression, installs to `{autopf}\Health Device`, bundles `Health Device.exe`, `flutter_windows.dll`, `flutter_blue_plus_winrt_plugin.dll`, `app_links_plugin.dll`, `url_launcher_windows_plugin.dll`, `data/`, `ai_posture_tracker/`, `Setup_Prerequisites.bat` (auto-runs in `/auto` task), `Start_AI_Posture_Tracker.bat`, `README_TESTING_GUIDE.txt`.
  - Release Artifacts: `Health Device.apk` (`56.74 MB`), `Health_Device_Windows_x64.zip` (`18.13 MB`), `HealthDevice_Setup_x64.exe` (`16.18 MB`).

---

## 4. AI Posture Camera Audit (`ai_posture_tracker/posture_tracker.py`)

- **Model:** MediaPipe `pose_landmarker_lite.task` (`5.78 MB` / `5,777,746` bytes), `RunningMode.IMAGE`, `num_poses=1`, `min_*_confidence = 0.5`.
- **Camera:** OpenCV (`640×480 @ 30 fps`, mirrored horizontally, `CAP_DSHOW` on Windows).
- **Tracked Landmarks:** `0` (Nose), `7` & `8` (Left/Right Ear), `11` & `12` (Left/Right Shoulder).
- **Anti-Cheat Calibration Validation (`validate_upright_posture`):**
  - Rejects if `shoulder_tilt > 8.0°`, `head_dist_ratio < 0.28`, `|nose_x_offset| > 0.09`, or `nose_y > shoulder_y - 0.08`.
- **5-Factor Penalty Scoring (`10–100`, `0.65 * old + 0.35 * raw`):**
  - `shoulder_drop_penalty = min(50, max(0, curr_shoulder_y - base_shoulder_y) * 450)`
  - `head_drop_penalty = min(50, max(0, curr_nose_y - base_nose_y) * 400)`
  - `neck_penalty = min(40, max(0, base_neck_ratio - head_dist_ratio) * 200)`
  - `chin_penalty = min(30, max(0, (curr_nose_y - curr_mid_ear_y) - base_ear_nose_drop) * 250)`
  - `tilt_penalty = min(30, max(0, shoulder_tilt - base_shoulder_tilt) * 3.0)`
- **Bands:** `>= 82` Good Posture (Green) · `68–81` Mild Slouch (Orange) · `< 68` Slouch Detected! (Red); slouch threshold `< 75.0`.
- **Adaptive Baseline:** Refines `0.998 * base + 0.002 * curr` when `score >= 88.0`, `shoulder_tilt <= 4.0°`, `shoulder_drop < 0.01`; saves to `posture_baseline.json` every `120 s`.
- **Escalation & Hotkey:** `4.0 s` slouch -> voice alert (`voice_sir.mp3` / `voice_maam.mp3` / `voice_neutral.mp3` / `winsound.Beep`); `Ctrl+B` global Win32 hotkey (`RegisterHotKey`) snoozes; `10.0 s` post-mute triggers visual popup + `voice_reminder.mp3` every `10.0 s`.
- **HTTP Telemetry Server:** Fixed `http://127.0.0.1:8765`
  - `GET /status`, `GET /video_feed` (MJPEG), `POST /calibrate`, `POST /dismiss_alert`, `POST /toggle_window`, `POST /toggle_beep`, `POST /set_voice_mode`, `POST /stop`.

---

## 5. Secrets & Sensitive Data Found (EXCLUDED FROM WEBSITE)

The following sensitive values exist in source files and **MUST NEVER** appear in the showcase repository or build output:
1. Embedded Groq API Key (`lib/services/ai_service.dart`)
2. Supabase Project URL & Publishable/Anon Key (`lib/services/supabase_service.dart`, `wifi_manager.cpp`)
3. Google Apps Script Webhook URL (`lib/services/owner_query_logger_service.dart`)
4. Default fallback Wi-Fi SSID & password (`wifi_manager.cpp`)
5. Hardcoded owner personal email address (`cloud_sync_service.dart`, `ai_assistant_screen.dart`)

---

## 6. Documentation vs. Source Code Discrepancies Log

| Area | Earlier Documentation Claim | Actual Current Source Code |
|---|---|---|
| **BLE UUIDs** | Nordic UART `6E400001-…` / `…0002` / `…0003` | Custom GATT `12345678-1234-1234-1234-123456789000` (Status `…9003`, Command `…9004`, Data `…9005`) |
| **Flashlight Mode** | Listed as triple-click OLED flashlight | Removed from `display.h`, `display.cpp`, and `HealthDevice.ino` |
| **Fall Detection** | Active 3-stage emergency fall alert | Explicitly disabled in `wellness.cpp` (`return;`, `fallDetected() => false`) and `HealthDevice.ino`; `SCR_ALERT_FALL` enum retained as legacy overlay |
| **Heart Rate Window & Filter** | 30–200 BPM (300–2000 ms), 4-sample average | 40–180 BPM (400–2000 ms), **6-sample** moving average (`RATE_SIZE = 6`) |
| **SpO2 Calculation** | Manual `110 - 25R` clamped `[80, 100]` | SparkFun/Maxim `maxim_heart_rate_and_oxygen_saturation()`, 100-sample 25 Hz sliding buffer, `[70, 100]` |
| **Step Counter** | `>1.35g` / `<0.85g`, 250 ms refractory | `1.38g` / `0.90g`, `0.38g` swing, `280 ms` min interval, `4`-step rhythmic streak filter (`MIN_WALKING_STREAK = 4`) |
| **Calories** | MET-based formula | `0.04 kcal/step` estimate (`activity.cpp`) |
| **Posture Math** | `arccos(A · A0)` 3D vector dot product | Dual-filtered Euler pitch & roll Euclidean delta `sqrt(dPitch^2 + dRoll^2)` (`posture.cpp`) |
| **History Slots** | 10-slot flash log | 20 slots (`healthHistory::MAX_RECORDS = 20`) in `history.h` (legacy 10-slot in `storage.cpp`) |
| **Stopwatch & Breathing** | `0.1 s` stopwatch; `button_guide_screen` mentions `4-7-8` | Stopwatch displays `MM:SS` (`display.cpp`); breathing is `4-2-6-2` (`config.h`) |
| **Handoff Report (`2026-09-30`)** | Said `ESP32-WROOM-32E`, no BLE, no cloud, no BMR/TDEE | Current app uses `ESP32-C3`, `flutter_blue_plus` WinRT/Android BLE, Supabase sync, BMR/TDEE, Groq Cloud AI, and AI Posture Tracker |
| **AI Chat Model** | Docs mention "Groq / Llama" | `ai_service.dart` queries Groq Cloud models `openai/gpt-oss-120b`, `openai/gpt-oss-20b`, `qwen/qwen3.8-27b` |
| **AI Tracker Port** | Manual mentions ephemeral port | Fixed `http://127.0.0.1:8765` in `posture_tracker.py` & `webcam_posture_service.dart` |
