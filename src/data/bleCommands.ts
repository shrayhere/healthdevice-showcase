export interface BleCommandTemplate {
  id: string;
  name: string;
  category: 'Sync' | 'Alarms & LED' | 'Reminders' | 'Network' | 'Control';
  syntax: string;
  description: string;
  params: {
    key: string;
    label: string;
    type: 'number' | 'text' | 'color' | 'select';
    defaultValue: string;
    min?: number;
    max?: number;
    options?: string[];
  }[];
  buildCommand: (values: Record<string, string>) => string;
}

export const BLE_GATT_SPEC = {
  deviceName: 'HealthDevice',
  mtu: 517,
  chunkPrefixFormat: '@S<idx>/<total>:<payload> (>180 bytes)',
  serviceUuid: '12345678-1234-1234-1234-123456789000',
  characteristics: [
    {
      name: 'Status',
      uuid: '12345678-1234-1234-1234-123456789003',
      properties: 'READ | NOTIFY',
      purpose: 'Pushes 1.5 s fast vitals telemetry (HR, SpO2, steps, posture, battery, mode).',
    },
    {
      name: 'Command',
      uuid: '12345678-1234-1234-1234-123456789004',
      properties: 'WRITE | WRITE_NR',
      purpose: 'Receives UTF-8 colon/comma commands from Android or Windows Flutter app.',
    },
    {
      name: 'Data',
      uuid: '12345678-1234-1234-1234-123456789005',
      properties: 'READ | NOTIFY',
      purpose: 'Streams 15 s state syncs and chunked alarm, reminder, history, and Wi-Fi tables.',
    },
  ],
};

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2) || '22', 16);
  const g = parseInt(clean.slice(2, 4) || 'd3', 16);
  const b = parseInt(clean.slice(4, 6) || 'ee', 16);
  return [Number.isNaN(r) ? 34 : r, Number.isNaN(g) ? 211 : g, Number.isNaN(b) ? 238 : b];
}

export const BLE_COMMANDS: BleCommandTemplate[] = [
  {
    id: 'add_alarm',
    name: 'ADD_ALARM',
    category: 'Alarms & LED',
    syntax: 'ADD_ALARM:H,M,EN,DAYS,R,G,B',
    description: 'Creates or updates one of 5 NVS alarm slots with a 7-bit day mask and 24-bit RGB LED blink color.',
    params: [
      { key: 'hour', label: 'Hour (0-23)', type: 'number', defaultValue: '7', min: 0, max: 23 },
      { key: 'minute', label: 'Minute (0-59)', type: 'number', defaultValue: '30', min: 0, max: 59 },
      { key: 'days', label: 'Repeat Mask', type: 'select', defaultValue: '127', options: ['127 (Everyday)', '62 (Mon-Fri)', '65 (Weekend)'] },
      { key: 'color', label: 'LED Blink Color', type: 'color', defaultValue: '#22D3EE' },
    ],
    buildCommand: (v) => {
      const [r, g, b] = hexToRgbTuple(v.color || '#22D3EE');
      const mask = (v.days || '127').split(' ')[0];
      return `ADD_ALARM:${v.hour || 7},${v.minute || 30},1,${mask},${r},${g},${b}`;
    },
  },
  {
    id: 'add_reminder',
    name: 'ADD_REMINDER',
    category: 'Reminders',
    syntax: 'ADD_REMINDER:H,M,EN,DAILY,NAME',
    description: 'Schedules a recurring hydration, vitamin, or stretch prompt (up to 8 slots, 15-char label).',
    params: [
      { key: 'hour', label: 'Hour (0-23)', type: 'number', defaultValue: '15', min: 0, max: 23 },
      { key: 'minute', label: 'Minute (0-59)', type: 'number', defaultValue: '0', min: 0, max: 59 },
      { key: 'daily', label: 'Daily Repeat', type: 'select', defaultValue: '1', options: ['1 (Daily)', '0 (Once)'] },
      { key: 'label', label: 'Reminder Text (<=15)', type: 'text', defaultValue: 'DRINK WATER' },
    ],
    buildCommand: (v) => {
      const clean = (v.label || 'DRINK WATER').replace(/[:,]/g, ' ').slice(0, 15).toUpperCase();
      const daily = (v.daily || '1').split(' ')[0];
      return `ADD_REMINDER:${v.hour || 15},${v.minute || 0},1,${daily},${clean}`;
    },
  },
  {
    id: 'sync_time',
    name: 'SYNC_TIME',
    category: 'Sync',
    syntax: 'SYNC_TIME:YYYY,MM,DD,HH,MM,SS',
    description: 'Sets internal software clock immediately without waiting for Wi-Fi NTP synchronization.',
    params: [
      { key: 'hour', label: 'Hour', type: 'number', defaultValue: '21', min: 0, max: 23 },
      { key: 'minute', label: 'Minute', type: 'number', defaultValue: '45', min: 0, max: 59 },
      { key: 'second', label: 'Second', type: 'number', defaultValue: '0', min: 0, max: 59 },
    ],
    buildCommand: (v) => `SYNC_TIME:2026,12,08,${v.hour || 21},${v.minute || 45},${v.second || 0}`,
  },
  {
    id: 'set_led',
    name: 'SET_LED',
    category: 'Alarms & LED',
    syntax: 'SET_LED:R,G,B / HIGH|LOW',
    description: 'Drives the GPIO 0/1/2 common-cathode RGB indicator or toggles HIGH (255) / LOW (80) brightness.',
    params: [
      { key: 'mode', label: 'Preset Mode', type: 'select', defaultValue: 'HIGH', options: ['HIGH', 'LOW', 'OFF'] },
    ],
    buildCommand: (v) => `SET_LED:${v.mode || 'HIGH'}`,
  },
  {
    id: 'set_sound',
    name: 'SET_SOUND',
    category: 'Control',
    syntax: 'SET_SOUND:VOL,DND,CLICK',
    description: 'Configures GPIO 6 piezo PWM volume (0-100%), Do Not Disturb flag, and button click sound.',
    params: [
      { key: 'vol', label: 'Volume (%)', type: 'number', defaultValue: '80', min: 0, max: 100 },
      { key: 'dnd', label: 'DND Mode', type: 'select', defaultValue: '0', options: ['0 (OFF)', '1 (ON)'] },
    ],
    buildCommand: (v) => `SET_SOUND:${v.vol || 80},${(v.dnd || '0').split(' ')[0]},1`,
  },
  {
    id: 'add_wifi',
    name: 'ADD_WIFI',
    category: 'Network',
    syntax: 'ADD_WIFI:SSID,PASS,PRIORITY',
    description: 'Saves up to 8 2.4 GHz WPA2 station credentials in ESP32 NVS with connection priority.',
    params: [
      { key: 'ssid', label: '2.4 GHz SSID', type: 'text', defaultValue: 'Home_Network_2.4G' },
      { key: 'priority', label: 'Priority (1-8)', type: 'number', defaultValue: '1', min: 1, max: 8 },
    ],
    buildCommand: (v) => `ADD_WIFI:${(v.ssid || 'Home_Network_2.4G').replace(/,/g, '')},<password>,${v.priority || 1}`,
  },
];
