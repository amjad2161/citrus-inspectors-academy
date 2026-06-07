import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLDS } from './worldRegistry';
import { Ground, Label3D, SparkleRing, hsl } from './shared/primitives';
import { academyStore } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';

const HUE = WORLDS.garden.hue;
const GOAL = 3;

function TapOrb({
  position,
  color,
  emoji,
  onTap,
}: {
  position: [number, number, number];
  color: string;
  emoji: string;
  onTap: () => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <group position={position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = 'auto';
        }}
        scale={hover ? 1.12 : 1}
      >
        <sphereGeometry args={[1.1, 24, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      <Label3D position={[0, 0, 1.2]} size={22}>
        {emoji}
      </Label3D>
    </group>
  );
}

export function ScienceGarden() {
  const def = WORLDS.garden;
  const t = useT();
  const flower = useRef<THREE.Group>(null);
  const [water, setWater] = useState(0);
  const [sun, setSun] = useState(0);
  const growth = Math.min(1, Math.min(water, sun) / GOAL);
  const solved = growth >= 1;

  useFrame((state) => {
    if (flower.current) {
      const target = 0.2 + growth * 1.1;
      flower.current.scale.x += (target - flower.current.scale.x) * 0.12;
      flower.current.scale.y += (target - flower.current.scale.y) * 0.12;
      flower.current.scale.z += (target - flower.current.scale.z) * 0.12;
      if (!academyStore.getState().reducedMotion) {
        flower.current.rotation.y = state.clock.elapsedTime * 0.5;
      }
    }
  });

  const bump = (which: 'water' | 'sun') => {
    audio.start();
    audio.click();
    const setter = which === 'water' ? setWater : setSun;
    setter((v) => {
      const nv = v + 1;
      const w = which === 'water' ? nv : water;
      const s = which === 'sun' ? nv : sun;
      if (Math.min(w, s) >= GOAL) {
        audio.success();
        academyStore.completeInteraction('garden', 3);
        academyStore.completeInteraction('world:garden', 0);
      }
      return nv;
    });
  };

  return (
    <group position={def.position}>
      <Ground hue={HUE} radius={13} />

      {/* glass greenhouse hint */}
      <mesh position={[0, 5, 0]}>
        <sphereGeometry args={[8, 16, 16]} />
        <meshStandardMaterial color={hsl(HUE, 40, 80)} transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>

      {/* the flower */}
      <group position={[0, 0.5, 0]}>
        <mesh position={[0, 1.3, 0]}>
          <cylinderGeometry args={[0.12, 0.16, 2.6, 8]} />
          <meshStandardMaterial color={hsl(130, 60, 40)} />
        </mesh>
        <group ref={flower} position={[0, 2.8, 0]} scale={0.2}>
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8]}>
                <sphereGeometry args={[0.55, 16, 16]} />
                <meshStandardMaterial
                  color={hsl((HUE + i * 12) % 360, 85, 65)}
                  emissive={hsl((HUE + i * 12) % 360, 80, 50)}
                  emissiveIntensity={0.4}
                />
              </mesh>
            );
          })}
          <mesh>
            <sphereGeometry args={[0.6, 16, 16]} />
            <meshStandardMaterial color={hsl(48, 90, 60)} emissive={hsl(48, 90, 50)} emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>

      <TapOrb position={[-5, 4, 3]} color={hsl(205, 70, 60)} emoji="☁️" onTap={() => bump('water')} />
      <TapOrb position={[5, 5, 3]} color={hsl(48, 90, 60)} emoji="☀️" onTap={() => bump('sun')} />

      <Label3D position={[0, 8.4, 0]} color={hsl(HUE, 80, 85)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      <Label3D position={[0, 7.2, 0]} color={hsl(HUE, 60, 92)} size={13}>
        ☁️{water} ☀️{sun}
      </Label3D>
      {solved && <SparkleRing hue={HUE} radius={4.5} />}
    </group>
  );
}
