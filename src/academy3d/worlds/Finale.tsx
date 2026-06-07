import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLDS } from './worldRegistry';
import { Ground, Floaty, Label3D, SparkleRing, hsl } from './shared/primitives';
import { academyStore, useAcademy } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';

const HUE = WORLDS.finale.hue;
// The three master-keys correspond to the three core skill worlds.
const KEYS = [
  { id: 'logic', emoji: '🤖' },
  { id: 'citrus', emoji: '🍊' },
  { id: 'language', emoji: '🔤' },
];

function GateDoor({ side, open }: { side: number; open: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const target = open ? side * 1.2 : 0;
    ref.current.rotation.y += (target - ref.current.rotation.y) * 0.08;
  });
  return (
    <group position={[side * 2, 0, 0]}>
      <group ref={ref}>
        <mesh position={[side * 1.5, 4, 0]} castShadow>
          <boxGeometry args={[3, 8, 0.6]} />
          <meshStandardMaterial color={hsl(HUE, 40, 45)} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

export function Finale() {
  const def = WORLDS.finale;
  const t = useT();
  const completed = useAcademy((s) => s.completed);
  const opened = KEYS.filter((k) => completed.includes(k.id)).length;
  const allOpen = opened >= KEYS.length;
  const [graduated, setGraduated] = useState(completed.includes('finale'));

  const graduate = () => {
    if (!allOpen || graduated) return;
    audio.start();
    audio.fanfare();
    setGraduated(true);
    academyStore.completeInteraction('finale', 5);
    academyStore.completeInteraction('world:finale', 0);
  };

  return (
    <group position={def.position}>
      <Ground hue={HUE} radius={13} />

      {/* gate frame */}
      <mesh position={[0, 8.5, 0]}>
        <boxGeometry args={[9, 1, 1]} />
        <meshStandardMaterial color={hsl(HUE, 50, 50)} metalness={0.6} roughness={0.3} />
      </mesh>
      <GateDoor side={-1} open={allOpen} />
      <GateDoor side={1} open={allOpen} />

      {/* the three locks */}
      {KEYS.map((k, i) => {
        const isOpen = completed.includes(k.id);
        return (
          <group key={k.id} position={[(i - 1) * 2.6, 5.5, 1]}>
            <mesh>
              <torusGeometry args={[0.45, 0.14, 12, 24, isOpen ? Math.PI : Math.PI * 2]} />
              <meshStandardMaterial color={isOpen ? hsl(130, 70, 55) : hsl(HUE, 60, 50)} emissive={isOpen ? hsl(130, 80, 45) : '#000'} emissiveIntensity={isOpen ? 0.8 : 0} />
            </mesh>
            <mesh position={[0, -0.4, 0]}>
              <boxGeometry args={[0.7, 0.7, 0.4]} />
              <meshStandardMaterial color={isOpen ? hsl(130, 70, 50) : hsl(HUE, 50, 45)} metalness={0.5} roughness={0.4} />
            </mesh>
            <Label3D position={[0, -0.4, 0.4]} size={16}>
              {isOpen ? '🔓' : k.emoji}
            </Label3D>
          </group>
        );
      })}

      {/* graduation medal — appears once all locks are open */}
      {allOpen && (
        <Floaty amplitude={0.3} speed={1.5} position={[0, 3, 3]}>
          <group
            onClick={(e) => {
              e.stopPropagation();
              graduate();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => (document.body.style.cursor = 'auto')}
            scale={graduated ? 1.4 : 1.1}
          >
            <mesh>
              <cylinderGeometry args={[1, 1, 0.2, 32]} />
              <meshStandardMaterial color={hsl(48, 90, 55)} metalness={0.7} roughness={0.25} emissive={hsl(48, 90, 45)} emissiveIntensity={graduated ? 1 : 0.4} />
            </mesh>
            <Label3D position={[0, 0, 0.3]} size={26}>
              🎓
            </Label3D>
          </group>
        </Floaty>
      )}

      <Label3D position={[0, 11, 0]} color={hsl(HUE, 80, 88)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      <Label3D position={[0, 9.8, 0]} color={hsl(HUE, 60, 92)} size={13}>
        {graduated ? t('fx.graduated') : `${opened}/3 ${t('fx.locksOpen')}`}
      </Label3D>
      {graduated && <SparkleRing hue={48} radius={6} count={48} />}
    </group>
  );
}
