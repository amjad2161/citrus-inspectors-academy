import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLDS } from './worldRegistry';
import { Ground, Label3D, hsl } from './shared/primitives';
import { academyStore } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';

const HUE = WORLDS.anatomy.hue;

function Button3D({
  position,
  color,
  active,
  onTap,
  children,
}: {
  position: [number, number, number];
  color: string;
  active: boolean;
  onTap: () => void;
  children: React.ReactNode;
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
        scale={hover ? 1.1 : 1}
      >
        <cylinderGeometry args={[1, 1, 0.4, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 1 : 0.3} />
      </mesh>
      <Label3D position={[0, 0.6, 0]} size={13}>
        {children}
      </Label3D>
    </group>
  );
}

export function AnatomyWorld() {
  const def = WORLDS.anatomy;
  const t = useT();
  const heart = useRef<THREE.Group>(null);
  const cells = useRef<THREE.Group>(null);
  const [running, setRunning] = useState(false);
  const bpm = running ? 120 : 80;

  useFrame((state) => {
    const reduced = academyStore.getState().reducedMotion;
    const t0 = state.clock.elapsedTime;
    if (heart.current) {
      const beat = reduced ? 1 : 1 + Math.max(0, Math.sin(t0 * (bpm / 60) * Math.PI * 2)) * 0.12;
      heart.current.scale.setScalar(beat);
    }
    if (cells.current && !reduced) {
      cells.current.rotation.y = t0 * (running ? 1.6 : 0.6);
    }
  });

  const toggle = () => {
    audio.start();
    audio.click();
    setRunning((r) => {
      const nr = !r;
      if (nr) {
        academyStore.completeInteraction('anatomy', 3);
        academyStore.completeInteraction('world:anatomy', 0);
      }
      return nr;
    });
  };

  return (
    <group position={def.position}>
      <Ground hue={HUE} radius={13} />

      {/* translucent body silhouette */}
      <mesh position={[0, 4, -1]}>
        <capsuleGeometry args={[2.4, 4, 8, 16]} />
        <meshStandardMaterial color={hsl(HUE, 60, 70)} transparent opacity={0.18} />
      </mesh>

      {/* beating heart (two lobes + tip) */}
      <group ref={heart} position={[0, 4.5, 0.4]}>
        <mesh position={[-0.5, 0.3, 0]}>
          <sphereGeometry args={[0.7, 24, 24]} />
          <meshStandardMaterial color={hsl(HUE, 80, 55)} emissive={hsl(HUE, 80, 40)} emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.5, 0.3, 0]}>
          <sphereGeometry args={[0.7, 24, 24]} />
          <meshStandardMaterial color={hsl(HUE, 80, 55)} emissive={hsl(HUE, 80, 40)} emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, -0.4, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[1.0, 1.0, 1.0]} />
          <meshStandardMaterial color={hsl(HUE, 80, 55)} emissive={hsl(HUE, 80, 40)} emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* orbiting red blood cells */}
      <group ref={cells} position={[0, 4.5, 0.4]}>
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const r = 2.2;
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 2) * 0.5, Math.sin(a) * r]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshStandardMaterial color={hsl(0, 80, 55)} emissive={hsl(0, 70, 40)} emissiveIntensity={0.5} />
            </mesh>
          );
        })}
      </group>

      <Button3D position={[0, 0.6, 6]} color={hsl(running ? 0 : 200, 80, 55)} active={running} onTap={toggle}>
        {running ? `🏃 ${t('fx.run')}` : `▶ ${t('fx.run')}`}
      </Button3D>

      <Label3D position={[0, 8.2, 0]} color={hsl(HUE, 80, 85)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      <Label3D position={[0, 7, 0]} color={hsl(HUE, 60, 92)} size={13}>
        {bpm} {t('fx.bpm')} {running ? '🔥' : '😌'}
      </Label3D>
    </group>
  );
}
