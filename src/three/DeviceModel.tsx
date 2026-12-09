import { Html, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { HARDWARE_COMPONENTS } from '../data/components';
import { createOledCanvas, type DeviceHardwareMode, drawOledFrame } from './oledTexture';

interface DeviceModelProps {
  exploded: boolean;
  explodeAmount: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  showLabels: boolean;
  gentleSway: boolean;
  mode: DeviceHardwareMode;
  alarmColor: string;
  onPhysicalButtonPress: () => void;
}

const COMP_MAP = Object.fromEntries(HARDWARE_COMPONENTS.map((c) => [c.id, c]));

/** Builds a rounded rectangle THREE.Shape centered at (0, 0) */
function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/** Builds a rectangular THREE.Path hole centered at (cx, cy) */
function createRectHole(cx: number, cy: number, w: number, h: number): THREE.Path {
  const hw = w / 2;
  const hh = h / 2;
  const p = new THREE.Path();
  p.moveTo(cx - hw, cy - hh);
  p.lineTo(cx - hw, cy + hh);
  p.lineTo(cx + hw, cy + hh);
  p.lineTo(cx + hw, cy - hh);
  p.closePath();
  return p;
}

export function DeviceModel({
  exploded,
  explodeAmount,
  selectedId,
  onSelect,
  showLabels,
  gentleSway,
  mode,
  alarmColor,
  onPhysicalButtonPress,
}: DeviceModelProps) {
  const factor = exploded ? explodeAmount : 0;

  const assemblyRef = useRef<THREE.Group>(null);
  const frontShellRef = useRef<THREE.Group>(null);
  const oledRef = useRef<THREE.Group>(null);
  const esp32Ref = useRef<THREE.Group>(null);
  const ledRef = useRef<THREE.Group>(null);
  const ledMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const btnRef = useRef<THREE.Group>(null);
  const imuRef = useRef<THREE.Group>(null);
  const buzzerRef = useRef<THREE.Group>(null);
  const batteryRef = useRef<THREE.Group>(null);
  const maxRef = useRef<THREE.Group>(null);
  const rearShellRef = useRef<THREE.Group>(null);

  const [btnDepth, setBtnDepth] = useState(0);
  const phaseRef = useRef(0);
  const lastDrawRef = useRef(-1);

  const { ctx, texture } = useMemo(() => createOledCanvas(), []);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  // Front faceplate geometry with physical cutouts for 0.96" OLED, MAX30102 finger aperture, and RGB LED
  const frontShellGeo = useMemo(() => {
    const shape = createRoundedRectShape(1.62, 2.34, 0.14);
    shape.holes.push(createRectHole(0, 0.28, 0.94, 0.52));

    const maxHole = new THREE.Path();
    maxHole.absarc(0, -0.52, 0.22, 0, Math.PI * 2, true);
    shape.holes.push(maxHole);

    const ledHole = new THREE.Path();
    ledHole.absarc(0.44, 0.78, 0.11, 0, Math.PI * 2, true);
    shape.holes.push(ledHole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 24,
    });
    geo.translate(0, 0, -0.08);
    return geo;
  }, []);

  useEffect(() => {
    return () => frontShellGeo.dispose();
  }, [frontShellGeo]);

  // Neutral matte charcoal enclosure + FR4 + brushed aluminum materials
  const mats = useMemo(
    () => ({
      shell: new THREE.MeshStandardMaterial({ color: '#1A1C23', roughness: 0.54, metalness: 0.18 }),
      shellInner: new THREE.MeshStandardMaterial({ color: '#090B0F', roughness: 0.8, metalness: 0.12 }),
      pcbDark: new THREE.MeshStandardMaterial({ color: '#0E3A2C', roughness: 0.5, metalness: 0.24 }),
      pcbPurple: new THREE.MeshStandardMaterial({ color: '#4C1D95', roughness: 0.45, metalness: 0.28 }),
      pcbBlue: new THREE.MeshStandardMaterial({ color: '#1E3A8A', roughness: 0.48, metalness: 0.28 }),
      shieldMetal: new THREE.MeshStandardMaterial({ color: '#D4D4D8', roughness: 0.26, metalness: 0.88 }),
      goldPad: new THREE.MeshStandardMaterial({ color: '#F59E0B', roughness: 0.35, metalness: 0.9 }),
      buttonRed: new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.4, metalness: 0.1 }),
      batteryBlue: new THREE.MeshStandardMaterial({ color: '#0284C7', roughness: 0.4, metalness: 0.24 }),
      glassBezel: new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.15, metalness: 0.5 }),
      buzzerBlack: new THREE.MeshStandardMaterial({ color: '#14161B', roughness: 0.55, metalness: 0.22 }),
    }),
    []
  );

  const wireCurves = useMemo(() => {
    const mk = (pts: [number, number, number][]) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 20, 0.014, 6, false);
    return {
      i2c: mk([[0, 0.04, 0.16], [0.24, 0.18, 0.52], [0, 0.34, 1.0]]),
      max: mk([[0, -0.25, 0.14], [-0.18, -0.45, 0.48], [0, -0.78, 0.88]]),
      pwr: mk([[0.22, 0.04, 0.05], [0.38, 0.04, -0.32], [0, 0.04, -0.76]]),
      led: mk([[0.26, 0.44, 0.16], [0.58, 0.72, 0.54], [0.8, 1.05, 0.96]]),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(wireCurves).forEach((g) => g.dispose());
    };
  }, [wireCurves]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    phaseRef.current += dt;

    // Gentle front-facing studio sway (never rotates backwards to blank rear shell)
    if (assemblyRef.current) {
      const targetYaw = gentleSway && !exploded ? Math.sin(phaseRef.current * 0.55) * 0.22 : 0;
      assemblyRef.current.rotation.y = THREE.MathUtils.lerp(assemblyRef.current.rotation.y, targetYaw, dt * 4);
    }

    // Draw OLED texture at ~18 Hz
    if (phaseRef.current - lastDrawRef.current > 0.055) {
      lastDrawRef.current = phaseRef.current;
      drawOledFrame(ctx, texture, mode, phaseRef.current, alarmColor);
    }

    // Drive RGB LED emission color according to real firmware mode
    if (ledMatRef.current) {
      let c = '#22D3EE';
      let intensity = 1.4;
      if (mode === 'lowpower') {
        c = '#111827';
        intensity = 0;
      } else if (mode === 'hr') {
        const blink = Math.sin(phaseRef.current * 8) > 0;
        c = '#00E5FF';
        intensity = blink ? 3.5 : 1.3;
      } else if (mode === 'posture') {
        c = '#EF4444';
        intensity = 3.8;
      } else if (mode === 'alarm') {
        const blink = Math.sin(phaseRef.current * 14) > 0;
        c = alarmColor || '#22D3EE';
        intensity = blink ? 4.4 : 0.3;
      }
      ledMatRef.current.color.set(c);
      ledMatRef.current.emissive.set(c);
      ledMatRef.current.emissiveIntensity = intensity;
    }

    const lerpPart = (ref: React.RefObject<THREE.Group | null>, id: string, extraX = 0) => {
      const comp = COMP_MAP[id];
      if (!ref.current || !comp) return;
      const [bx, by, bz] = comp.position;
      const [ox, oy, oz] = comp.explodeOffset;
      ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, bx + extraX + ox * factor, dt * 7);
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, by + oy * factor, dt * 7);
      ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, bz + oz * factor, dt * 7);
    };

    lerpPart(frontShellRef, 'front-shell');
    lerpPart(oledRef, 'oled');
    lerpPart(ledRef, 'rgb-led');
    lerpPart(esp32Ref, 'esp32');
    lerpPart(btnRef, 'button', -btnDepth);
    lerpPart(imuRef, 'mpu6500');
    lerpPart(buzzerRef, 'buzzer');
    lerpPart(batteryRef, 'battery');
    lerpPart(maxRef, 'max30102');
    lerpPart(rearShellRef, 'rear-shell');

    if (btnDepth > 0) {
      setBtnDepth((d) => Math.max(0, d - dt * 0.4));
    }
  });

  const makeHandlers = (id: string) => ({
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect(id);
    },
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      document.body.style.cursor = 'auto';
    },
  });

  return (
    <group ref={assemblyRef}>
      {/* Front Enclosure Faceplate with real OLED, MAX30102 & RGB LED cutouts */}
      <group ref={frontShellRef} {...makeHandlers('front-shell')}>
        <mesh geometry={frontShellGeo} material={mats.shell} />
      </group>

      {/* 0.96" OLED Glass & Live Canvas Screen */}
      <group ref={oledRef} {...makeHandlers('oled')}>
        <RoundedBox args={[0.92, 0.5, 0.08]} radius={0.025} smoothness={3} material={mats.glassBezel} />
        <mesh position={[0, 0, 0.044]}>
          <planeGeometry args={[0.84, 0.42]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>

      {/* Diffused RGB LED Dome */}
      <group ref={ledRef} {...makeHandlers('rgb-led')}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.088, 0.098, 0.09, 24]} />
          <meshStandardMaterial ref={ledMatRef} color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.5} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <sphereGeometry args={[0.088, 24, 16]} />
          <meshStandardMaterial
            color={mode === 'alarm' ? alarmColor : mode === 'posture' ? '#EF4444' : '#22D3EE'}
            emissive={mode === 'lowpower' ? '#000000' : mode === 'alarm' ? alarmColor : mode === 'posture' ? '#EF4444' : '#22D3EE'}
            emissiveIntensity={mode === 'lowpower' ? 0 : 1.3}
            roughness={0.18}
            transparent
            opacity={0.9}
          />
        </mesh>
      </group>

      {/* MAX30102 PPG Sensor */}
      <group ref={maxRef} {...makeHandlers('max30102')}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.shellInner}>
          <cylinderGeometry args={[0.2, 0.2, 0.08, 28]} />
        </mesh>
        <RoundedBox args={[0.42, 0.36, 0.04]} radius={0.03} smoothness={2} position={[0, 0, -0.02]} material={mats.pcbPurple} />
        <mesh position={[-0.04, 0, 0.046]}>
          <boxGeometry args={[0.08, 0.14, 0.02]} />
          <meshStandardMaterial
            color="#EF4444"
            emissive="#EF4444"
            emissiveIntensity={mode === 'hr' ? 4.2 : 0.35}
          />
        </mesh>
        <mesh position={[0.05, 0, 0.046]}>
          <boxGeometry args={[0.05, 0.11, 0.02]} />
          <meshStandardMaterial color="#3F3F46" metalness={0.5} roughness={0.2} />
        </mesh>
      </group>

      {/* ESP32-C3 Super Mini Main PCB */}
      <group ref={esp32Ref} {...makeHandlers('esp32')}>
        <RoundedBox args={[0.88, 1.38, 0.07]} radius={0.04} smoothness={2} material={mats.pcbDark} />
        <RoundedBox args={[0.48, 0.56, 0.09]} radius={0.02} smoothness={2} position={[0, 0.2, 0.06]} material={mats.shieldMetal} />
        <mesh position={[0, 0.58, 0.055]}>
          <boxGeometry args={[0.28, 0.12, 0.05]} />
          <meshStandardMaterial color="#DC2626" roughness={0.4} />
        </mesh>
        <RoundedBox args={[0.32, 0.22, 0.12]} radius={0.03} smoothness={2} position={[0, -0.58, 0.06]} material={mats.shieldMetal} />
      </group>

      {/* Tactile Red Side Button (GPIO 3) */}
      <group
        ref={btnRef}
        onClick={(e) => {
          e.stopPropagation();
          setBtnDepth(0.06);
          onSelect('button');
          onPhysicalButtonPress();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[-0.08, 0, 0]} material={mats.shellInner}>
          <boxGeometry args={[0.14, 0.24, 0.2]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.04, 0, 0]} material={mats.buttonRed}>
          <cylinderGeometry args={[0.085, 0.09, 0.16, 20]} />
        </mesh>
      </group>

      {/* MPU-6500 6-Axis IMU Module */}
      <group ref={imuRef} {...makeHandlers('mpu6500')}>
        <RoundedBox args={[0.52, 0.42, 0.06]} radius={0.03} smoothness={2} material={mats.pcbBlue} />
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.16, 0.16, 0.04]} />
          <meshStandardMaterial color="#090B0F" roughness={0.35} />
        </mesh>
        <mesh position={[0.18, 0.12, 0.04]} material={mats.goldPad}>
          <boxGeometry args={[0.06, 0.16, 0.03]} />
        </mesh>
      </group>

      {/* Piezo Passive Buzzer (GPIO 6) */}
      <group ref={buzzerRef} {...makeHandlers('buzzer')}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.buzzerBlack}>
          <cylinderGeometry args={[0.24, 0.24, 0.16, 28]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.082]}>
          <ringGeometry args={[0.03, 0.07, 20]} />
          <meshStandardMaterial color="#A1A1AA" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* 3.7V Li-Po Cell + 100k/100k Divider Sense */}
      <group ref={batteryRef} {...makeHandlers('battery')}>
        <RoundedBox args={[1.05, 1.48, 0.22]} radius={0.06} smoothness={3} material={mats.batteryBlue} />
        <mesh position={[0, 0.78, 0]} material={mats.goldPad}>
          <boxGeometry args={[0.62, 0.08, 0.18]} />
        </mesh>
        <mesh position={[0.32, 0.65, 0.12]}>
          <boxGeometry args={[0.14, 0.06, 0.03]} />
          <meshStandardMaterial color="#18181B" />
        </mesh>
        <mesh position={[0.12, 0.65, 0.12]}>
          <boxGeometry args={[0.14, 0.06, 0.03]} />
          <meshStandardMaterial color="#18181B" />
        </mesh>
      </group>

      {/* Rear Acoustic Body Shell */}
      <group ref={rearShellRef} {...makeHandlers('rear-shell')}>
        <RoundedBox args={[1.62, 2.34, 0.28]} radius={0.14} smoothness={4} material={mats.shell} />
        <mesh position={[0.8, 0.32, 0.02]}>
          <boxGeometry args={[0.06, 0.28, 0.14]} />
          <meshStandardMaterial color="#050608" metalness={0.6} roughness={0.3} />
        </mesh>
        {[-0.22, -0.1, 0.02].map((yOff) => (
          <mesh key={yOff} position={[0, yOff + 0.72, -0.145]}>
            <boxGeometry args={[0.34, 0.04, 0.02]} />
            <meshStandardMaterial color="#050608" />
          </mesh>
        ))}
      </group>

      {/* Internal Bus Wire Visuals in Exploded View */}
      {factor > 0.25 && (
        <group>
          <mesh geometry={wireCurves.i2c}>
            <meshStandardMaterial color="#22D3EE" transparent opacity={Math.min(0.75, factor)} />
          </mesh>
          <mesh geometry={wireCurves.max}>
            <meshStandardMaterial color="#A855F7" transparent opacity={Math.min(0.75, factor)} />
          </mesh>
          <mesh geometry={wireCurves.pwr}>
            <meshStandardMaterial color="#EF4444" transparent opacity={Math.min(0.75, factor)} />
          </mesh>
          <mesh geometry={wireCurves.led}>
            <meshStandardMaterial color="#22C55E" transparent opacity={Math.min(0.75, factor)} />
          </mesh>
        </group>
      )}

      {/* Compact fixed-scale callout pills shown ONLY when Labels toggle is ON */}
      {showLabels &&
        HARDWARE_COMPONENTS.map((comp) => {
          const pos: [number, number, number] = [
            comp.position[0] + comp.explodeOffset[0] * factor,
            comp.position[1] + comp.explodeOffset[1] * factor,
            comp.position[2] + comp.explodeOffset[2] * factor,
          ];
          const isSel = selectedId === comp.id;
          return (
            <Html key={comp.id} position={pos} center zIndexRange={[10, 0]}>
              <button
                type="button"
                onClick={() => onSelect(comp.id)}
                className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] leading-tight shadow-md transition-colors cursor-pointer ${
                  isSel
                    ? 'border-[#22D3EE] bg-[#22D3EE] font-semibold text-[#09090B]'
                    : 'border-white/15 bg-[#09090B]/90 text-[#E4E4E7] hover:border-white/35'
                }`}
              >
                {comp.name}
              </button>
            </Html>
          );
        })}
    </group>
  );
}
