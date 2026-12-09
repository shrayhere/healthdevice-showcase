export type HotspotCategory = 'mcu' | 'sensor' | 'display' | 'io' | 'power' | 'enclosure';

export interface HardwareComponent {
  id: string;
  name: string;
  partNumber: string;
  category: HotspotCategory;
  role: string;
  interfaceBus: string;
  pins: string;
  specs: string[];
  /** Position in assembled 3D model [x, y, z] */
  position: [number, number, number];
  /** Offset added during exploded view [x, y, z] */
  explodeOffset: [number, number, number];
}

export interface GpioPinRow {
  gpio: string;
  signal: string;
  targetComponent: string;
  mode: string;
  electricalNote: string;
}

export interface I2cDeviceRow {
  address: string;
  device: string;
  whoAmI?: string;
  purpose: string;
  powerBehavior: string;
}

export const HARDWARE_COMPONENTS: HardwareComponent[] = [
  {
    id: 'front-shell',
    name: 'Front Pocket Shell',
    partNumber: '3D Printed Matte Capsule',
    category: 'enclosure',
    role: 'Protective front housing with precision cutouts for the 0.96" OLED, MAX30102 finger window, and RGB LED.',
    interfaceBus: 'Snap-fit Mechanical Enclosure',
    pins: 'Cutouts: 0.96" OLED · MAX30102 Window · RGB LED',
    specs: [
      'Compact wearable capsule form factor (~60 x 45 x 22 mm)',
      'Matte dark textured finish matching the hardware build',
      'Open optical apertures align directly with OLED and PPG optics',
    ],
    position: [0, 0, 0.34],
    explodeOffset: [0, 0, 1.35],
  },
  {
    id: 'oled',
    name: '0.96" Monochrome OLED',
    partNumber: 'SSD1306 (128x64)',
    category: 'display',
    role: 'Crisp high-contrast wearable UI rendering 32 firmware screens.',
    interfaceBus: 'I2C Fast-Mode @ 400 kHz',
    pins: 'SDA -> GPIO 8 · SCL -> GPIO 10 · Addr 0x3C',
    specs: [
      '128 x 64 self-emissive pixel matrix, zero backlight bleed',
      'Configurable timeout (5s to 120s / Always On) + 180 deg flip',
      'Powers completely off in 3 s Hold Low-Power mode',
    ],
    position: [0, 0.28, 0.40],
    explodeOffset: [0, 0.14, 0.88],
  },
  {
    id: 'esp32',
    name: 'ESP32-C3 Super Mini',
    partNumber: 'RISC-V 32-bit MCU @ 160 MHz',
    category: 'mcu',
    role: 'Core controller running non-blocking sensor polling, NVS storage, BLE 5.0, and Wi-Fi.',
    interfaceBus: 'Wi-Fi 4 (802.11 b/g/n) + BLE 5.0 GATT',
    pins: 'GPIO 0..4, 6, 8, 10 active (GPIO 5 & 7 free)',
    specs: [
      '160 MHz single-core 32-bit RISC-V CPU with USB-C CDC/JTAG',
      'FreeRTOS background cloudSync task for offline Supabase queue (50 items)',
      'Custom GATT UUID ...9000 with MTU 517 & 180 B chunked sync',
    ],
    position: [0, 0.04, 0.06],
    explodeOffset: [0, 0, 0.12],
  },
  {
    id: 'rgb-led',
    name: 'Common-Cathode RGB LED',
    partNumber: '5mm Diffused RGB PWM',
    category: 'io',
    role: 'Ambient visual indicator for alarms (custom 24-bit color), scans, stopwatch, and posture alerts.',
    interfaceBus: '3-Channel LEDC PWM',
    pins: 'R -> GPIO 0 · G -> GPIO 1 · B -> GPIO 2',
    specs: [
      '200 ms custom RGB blink on wake-up alarms',
      'Steady cyan glow on Live Vitals, solid red on bad posture >= 30 s',
      'Switchable HIGH (255) / LOW (80) brightness in System Settings',
    ],
    position: [0.44, 0.78, 0.41],
    explodeOffset: [0.46, 0.42, 0.76],
  },
  {
    id: 'button',
    name: 'Tactile Side Button',
    partNumber: 'Momentary SPST Switch',
    category: 'io',
    role: 'Single-button finite state machine driving the entire wearable interface.',
    interfaceBus: 'Digital INPUT_PULLUP (Active-LOW)',
    pins: 'Switch -> GPIO 3 (40 ms debounce)',
    specs: [
      'Single (< 500 ms), Double, Triple click, 1 s Long Press, 3 s Sleep Hold',
      'Instant 3rd-release triple click emission for rapid mode toggling',
      'Optional piezo click feedback toggleable in Sound Settings',
    ],
    position: [0.83, -0.18, 0.02],
    explodeOffset: [0.95, -0.08, 0.08],
  },
  {
    id: 'mpu6500',
    name: '6-Axis IMU Motion Sensor',
    partNumber: 'MPU-6500 (SPI/I2C)',
    category: 'sensor',
    role: 'Measures accelerometer + gyroscope data for upright posture deviation and 4-streak step detection.',
    interfaceBus: 'I2C Fast-Mode @ 400 kHz',
    pins: 'SDA -> GPIO 8 · SCL -> GPIO 10 · Addr 0x68 (ID 0x70)',
    specs: [
      'Dual-EMA pitch/roll angle estimation vs 3 s upright baseline',
      'Sensitivity presets: High (6 deg), Med (10 deg), Low (15 deg)',
      '1.38g/0.90g/0.38g step detector requiring 4 consecutive beats',
    ],
    position: [-0.38, -0.42, -0.05],
    explodeOffset: [-0.92, -0.32, -0.22],
  },
  {
    id: 'buzzer',
    name: 'Piezo Acoustic Buzzer',
    partNumber: 'Passive PWM Transducer',
    category: 'io',
    role: 'Audio cues for alarm ringtones, timer completion, 60 s posture nudges, and tactile clicks.',
    interfaceBus: 'LEDC PWM Tone Output',
    pins: 'Signal -> GPIO 6 (Master Volume 0-100%)',
    specs: [
      'Arbitrated by 5-tier AlertPriority engine (Alarm > Timer > Reminder > Posture)',
      '60 s bad posture triggers double beep every 1.5 s (30 s snooze via button)',
      'Do Not Disturb (DND) & Master Mute configurable on device or phone',
    ],
    position: [0.38, -0.42, -0.05],
    explodeOffset: [0.92, -0.3, -0.22],
  },
  {
    id: 'battery',
    name: '3.7V Li-Po Cell + Divider',
    partNumber: 'Li-Po + 100k/100k Voltage Sense',
    category: 'power',
    role: 'Powers the untethered wearable while reporting accurate battery % and cell voltage.',
    interfaceBus: '12-bit SAR ADC (GPIO 4)',
    pins: '100 kOhm / 100 kOhm Divider -> GPIO 4 (x2.0)',
    specs: [
      'Samples ADC every 2000 ms (3.30 V empty -> 4.20 V full)',
      'MAX30102 LED optics shut off automatically when leaving Heart Rate screen',
      'Holds timekeeping, alarms, and posture monitoring in Low-Power mode',
    ],
    position: [0, 0.04, -0.22],
    explodeOffset: [0, 0, -0.78],
  },
  {
    id: 'max30102',
    name: 'MAX30102 PPG Oximeter',
    partNumber: 'Red 660nm + IR 880nm Optical',
    category: 'sensor',
    role: 'Captures photoplethysmography waveforms for BPM heart rate and SpO2 saturation.',
    interfaceBus: 'I2C Fast-Mode @ 400 kHz',
    pins: 'SDA -> GPIO 8 · SCL -> GPIO 10 · Addr 0x57',
    specs: [
      'Finger detect gate: IR > 100,000 sustained for 500 ms',
      '6-beat moving average HR (40-180 BPM) + 100-sample @ 25 Hz Maxim SpO2',
      'Duty-cycled OFF outside SCR_HEART_RATE to extend battery life',
    ],
    position: [0, -0.52, 0.37],
    explodeOffset: [0, -0.38, 0.6],
  },
  {
    id: 'rear-shell',
    name: 'Rear Acoustic Body Shell',
    partNumber: '3D Printed Back Housing',
    category: 'enclosure',
    role: 'Encloses the Li-Po battery and ESP32-C3 stack with a perforated rear buzzer grille and USB-C slot.',
    interfaceBus: 'Acoustic Buzzer Grille + USB-C Slot',
    pins: 'Perforated Sound Grille · USB-C Port · Mounting Bosses',
    specs: [
      'Perforated circular grille aligns directly over the GPIO 6 piezo buzzer',
      'Side USB-C cutout exposes 5 V charging and serial firmware flashing',
      'Four corner bosses mate cleanly to the inner spacer plate and front lid',
    ],
    position: [0, 0, -0.34],
    explodeOffset: [0, 0, -1.45],
  },
];

export const ESP32_PINOUT: GpioPinRow[] = [
  { gpio: 'GPIO 0', signal: 'PIN_RGB_RED', targetComponent: 'RGB LED (Red Anode)', mode: 'LEDC PWM', electricalNote: 'Common-cathode active-HIGH (255 high / 80 low)' },
  { gpio: 'GPIO 1', signal: 'PIN_RGB_GREEN', targetComponent: 'RGB LED (Green Anode)', mode: 'LEDC PWM', electricalNote: 'Common-cathode active-HIGH' },
  { gpio: 'GPIO 2', signal: 'PIN_RGB_BLUE', targetComponent: 'RGB LED (Blue Anode)', mode: 'LEDC PWM', electricalNote: 'Common-cathode active-HIGH' },
  { gpio: 'GPIO 3', signal: 'PIN_BUTTON', targetComponent: 'Tactile Side Push Button', mode: 'INPUT_PULLUP', electricalNote: 'Active-LOW with 40 ms software debounce' },
  { gpio: 'GPIO 4', signal: 'PIN_BATTERY_ADC', targetComponent: 'Li-Po Battery Sense', mode: '12-bit ADC', electricalNote: '100 kOhm / 100 kOhm divider (factor 2.0, 3.30-4.20 V)' },
  { gpio: 'GPIO 5', signal: 'RESERVED', targetComponent: 'Unassigned Expansion Pad', mode: 'Free GPIO', electricalNote: 'Available for future haptic motor driver' },
  { gpio: 'GPIO 6', signal: 'PIN_BUZZER', targetComponent: 'Passive Piezo Buzzer', mode: 'LEDC PWM', electricalNote: 'Drives alert patterns & optional button clicks' },
  { gpio: 'GPIO 7', signal: 'RESERVED', targetComponent: 'Unassigned Expansion Pad', mode: 'Free GPIO', electricalNote: 'Available for future expansion' },
  { gpio: 'GPIO 8', signal: 'PIN_I2C_SDA', targetComponent: 'Shared I2C Bus Data', mode: 'I2C 400 kHz', electricalNote: '4.7 kOhm external pull-up to 3.3 V' },
  { gpio: 'GPIO 10', signal: 'PIN_I2C_SCL', targetComponent: 'Shared I2C Bus Clock', mode: 'I2C 400 kHz', electricalNote: '4.7 kOhm external pull-up to 3.3 V' },
];

export const I2C_BUS_DEVICES: I2cDeviceRow[] = [
  { address: '0x3C', device: 'SSD1306 0.96" OLED', purpose: '128x64 UI rendering across 32 screens', powerBehavior: 'Timed screen-off & disabled in Low-Power mode' },
  { address: '0x57', device: 'MAX30102 PPG', purpose: 'Red 660 nm + IR 880 nm Heart Rate & SpO2', powerBehavior: 'Powered ON strictly while on SCR_HEART_RATE' },
  { address: '0x68', device: 'MPU-6500 IMU', whoAmI: '0x70', purpose: '6-axis accel + gyro posture & pedometer', powerBehavior: 'Continuous low-power background monitoring' },
];
