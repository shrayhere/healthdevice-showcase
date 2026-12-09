import * as THREE from 'three';

export type DeviceHardwareMode = 'idle' | 'hr' | 'posture' | 'alarm' | 'lowpower';

export function createOledCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, texture };
}

export function drawOledFrame(
  ctx: CanvasRenderingContext2D,
  texture: THREE.CanvasTexture,
  mode: DeviceHardwareMode,
  phase: number,
  alarmColorHex: string
) {
  const w = 256;
  const h = 128;
  ctx.fillStyle = '#030710';
  ctx.fillRect(0, 0, w, h);

  if (mode === 'lowpower') {
    ctx.strokeStyle = '#1E293B';
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('LOW POWER STANDBY', 48, 54);
    ctx.fillStyle = '#22D3EE';
    ctx.font = '11px monospace';
    ctx.fillText('OLED + MAX30102 OFF', 60, 78);
    texture.needsUpdate = true;
    return;
  }

  // Top Status Header Bar
  ctx.fillStyle = '#22D3EE';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('SMART HEALTH', 8, 16);
  ctx.strokeStyle = '#0F4C5C';
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.lineTo(w, 22);
  ctx.stroke();

  // Battery icon
  ctx.strokeStyle = '#22D3EE';
  ctx.strokeRect(216, 6, 30, 12);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(219, 8, 22, 8);
  ctx.fillRect(246, 9, 3, 6);

  if (mode === 'idle') {
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('09:42', 12, 58);
    ctx.fillStyle = '#22D3EE';
    ctx.font = '12px monospace';
    ctx.fillText('PM  THU 08 DEC', 110, 56);
    ctx.fillStyle = '#EF4444';
    ctx.fillText('HR 74 BPM', 12, 88);
    ctx.fillStyle = '#22D3EE';
    ctx.fillText('STEPS 4,180', 12, 110);
    ctx.fillStyle = '#22C55E';
    ctx.fillText('POSTURE GOOD', 132, 98);
  } else if (mode === 'hr') {
    const bpm = Math.round(74 + Math.sin(phase * 1.5) * 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px monospace';
    ctx.fillText(String(bpm), 14, 58);
    ctx.fillStyle = '#EF4444';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('BPM', 60, 56);
    ctx.fillStyle = '#22D3EE';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('98%', 148, 58);
    ctx.font = '11px monospace';
    ctx.fillText('SpO2', 208, 56);

    // Animated PPG pulse waveform
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 8; x < 248; x += 4) {
      const t = (x * 0.08 + phase * 3.5) % (Math.PI * 2);
      const peak = t < 0.7 ? -Math.sin((t / 0.7) * Math.PI) * 26 : t < 1.3 ? Math.sin(((t - 0.7) / 0.6) * Math.PI) * 9 : 0;
      const y = 104 + peak;
      if (x === 8) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (mode === 'posture') {
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 26, w - 8, h - 30);
    ctx.fillStyle = '#EF4444';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('!! POSTURE !!', 54, 56);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('PLEASE SIT UPRIGHT', 48, 82);
    ctx.fillStyle = '#F59E0B';
    ctx.font = '11px monospace';
    ctx.fillText('TILT 22 deg (> 15 deg)', 46, 106);
  } else if (mode === 'alarm') {
    const flash = Math.sin(phase * 10) > 0;
    ctx.strokeStyle = flash ? alarmColorHex : '#EF4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 26, w - 8, h - 30);
    ctx.fillStyle = alarmColorHex;
    ctx.font = 'bold 20px monospace';
    ctx.fillText('ALARM A1  06:30', 30, 58);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('WAKE UP · CUSTOM LED', 40, 86);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px monospace';
    ctx.fillText('1x DISMISS · HOLD SNOOZE', 38, 108);
  }

  texture.needsUpdate = true;
}
