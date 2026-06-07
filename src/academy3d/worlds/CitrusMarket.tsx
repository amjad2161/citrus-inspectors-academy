import { useMemo, useState } from 'react';
import { Physics, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { WORLDS } from './worldRegistry';
import { Ground, Floaty, Label3D, SparkleRing, hsl } from './shared/primitives';
import { academyStore } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';
import { Clementine } from '../characters/Characters';

const HUE = WORLDS.citrus.hue;

/** A half-orange wedge the child taps to place onto a plate. */
function HalfOrange({
  position,
  placed,
  onTap,
}: {
  position: [number, number, number];
  placed: boolean;
  onTap: () => void;
}) {
  return (
    <Floaty amplitude={placed ? 0 : 0.18} speed={1.3} position={position}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (!placed) onTap();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!placed) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
        scale={placed ? 0.85 : 1}
      >
        <mesh rotation={[0, 0, 0]}>
          <sphereGeometry args={[0.55, 24, 16, 0, Math.PI]} />
          <meshStandardMaterial color={hsl(HUE, 90, 55)} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <circleGeometry args={[0.5, 24]} />
          <meshStandardMaterial color={hsl(HUE, 85, 80)} />
        </mesh>
      </group>
    </Floaty>
  );
}

function Coins() {
  // Three dynamic coins drop onto the table — real Rapier physics.
  return (
    <Physics gravity={[0, -9.8, 0]}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 0.4, 2.4]} receiveShadow>
          <boxGeometry args={[6, 0.4, 3]} />
          <meshStandardMaterial color={hsl(30, 40, 45)} />
        </mesh>
      </RigidBody>
      {[-0.8, 0, 0.8].map((x, i) => (
        <RigidBody key={i} position={[x, 4 + i * 0.6, 2.4]} colliders="hull" restitution={0.4}>
          <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.12, 20]} />
            <meshStandardMaterial color={hsl(48, 90, 55)} metalness={0.6} roughness={0.3} />
          </mesh>
        </RigidBody>
      ))}
    </Physics>
  );
}

export function CitrusMarket() {
  const def = WORLDS.citrus;
  const t = useT();
  const [placed, setPlaced] = useState<boolean[]>([false, false, false, false]);
  const solved = placed.every(Boolean);

  const halves = useMemo<[number, number, number][]>(
    () => [
      [-3.2, 2.5, 2],
      [-1.6, 2.6, 2],
      [1.6, 2.6, 2],
      [3.2, 2.5, 2],
    ],
    [],
  );

  // Plate slots the wholes assemble into.
  const plateX = [-2.2, 2.2];

  const handleTap = (i: number) => {
    audio.start();
    audio.click();
    setPlaced((prev) => {
      const next = [...prev];
      next[i] = true;
      if (next.every(Boolean)) {
        audio.success();
        academyStore.completeInteraction('citrus', 3);
        academyStore.completeInteraction('world:citrus', 0);
      }
      return next;
    });
  };

  const wholeCount = placed.filter(Boolean).length / 2;

  return (
    <group position={def.position}>
      <Ground hue={HUE} radius={13} />

      {/* market awnings */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 5, 4.2, -2]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[5, 0.2, 3]} />
          <meshStandardMaterial color={hsl(s > 0 ? 32 : 50, 85, 60)} />
        </mesh>
      ))}

      {/* market table */}
      <mesh position={[0, 1, 2.4]} castShadow receiveShadow>
        <boxGeometry args={[8, 0.4, 3.2]} />
        <meshStandardMaterial color={hsl(30, 45, 42)} roughness={0.8} />
      </mesh>

      {/* fraction half pieces */}
      {halves.map((pos, i) => (
        <HalfOrange key={i} position={pos} placed={placed[i]} onTap={() => handleTap(i)} />
      ))}

      {/* assembled whole oranges on plates */}
      {plateX.map((x, p) => {
        const filled = placed[p * 2] && placed[p * 2 + 1];
        return (
          <group key={p} position={[x, 1.6, 2.4]}>
            <mesh>
              <cylinderGeometry args={[0.9, 0.9, 0.12, 24]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
            {filled && (
              <Floaty amplitude={0.1} speed={2} position={[0, 0.7, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.6, 24, 24]} />
                  <meshStandardMaterial color={hsl(HUE, 90, 55)} emissive={hsl(HUE, 90, 45)} emissiveIntensity={0.4} />
                </mesh>
              </Floaty>
            )}
          </group>
        );
      })}

      {/* Hadar the clementine maths helper minds the stall */}
      <Clementine position={[-5, 0.2, 4]} scale={1} />

      <Label3D position={[0, 8, 0]} color={hsl(HUE, 80, 85)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      <Label3D position={[0, 6.8, 0]} color={hsl(HUE, 60, 92)} size={12}>
        🍊 × {wholeCount} / 2
      </Label3D>

      {solved && <Coins />}
      {solved && <SparkleRing hue={HUE} radius={5} />}
    </group>
  );
}
