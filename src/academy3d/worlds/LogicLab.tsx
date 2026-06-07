import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLDS } from './worldRegistry';
import { Ground, Label3D, SparkleRing, hsl } from './shared/primitives';
import { academyStore } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';

const HUE = WORLDS.logic.hue;
const GRID = 3;
const CELL = 1.6;

function cellToPos(c: { x: number; y: number }): [number, number, number] {
  const off = ((GRID - 1) * CELL) / 2;
  return [c.x * CELL - off, 0.8, c.y * CELL - off];
}

function ArrowButton({
  position,
  rotation,
  onTap,
}: {
  position: [number, number, number];
  rotation: number;
  onTap: () => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <group
      position={position}
      rotation={[-Math.PI / 2, 0, rotation]}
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
      scale={hover ? 1.15 : 1}
    >
      <mesh>
        <coneGeometry args={[0.55, 1, 3]} />
        <meshStandardMaterial color={hsl(HUE, 80, 60)} emissive={hsl(HUE, 85, 50)} emissiveIntensity={hover ? 1.2 : 0.6} />
      </mesh>
    </group>
  );
}

export function LogicLab() {
  const def = WORLDS.logic;
  const t = useT();
  const robot = useRef<THREE.Group>(null);
  const [cell, setCell] = useState({ x: 0, y: 0 });
  const battery = { x: 2, y: 2 };
  const solved = cell.x === battery.x && cell.y === battery.y;

  useFrame(() => {
    if (!robot.current) return;
    const target = cellToPos(cell);
    robot.current.position.x += (target[0] - robot.current.position.x) * 0.15;
    robot.current.position.z += (target[2] - robot.current.position.z) * 0.15;
  });

  const move = (dx: number, dy: number) => {
    if (solved) return;
    audio.start();
    audio.click();
    setCell((c) => {
      const nx = Math.min(GRID - 1, Math.max(0, c.x + dx));
      const ny = Math.min(GRID - 1, Math.max(0, c.y + dy));
      const next = { x: nx, y: ny };
      if (next.x === battery.x && next.y === battery.y) {
        audio.success();
        academyStore.completeInteraction('logic', 3);
        academyStore.completeInteraction('world:logic', 0);
      }
      return next;
    });
  };

  return (
    <group position={def.position}>
      <Ground hue={HUE} radius={13} />

      {/* programming grid */}
      {Array.from({ length: GRID }).map((_, gx) =>
        Array.from({ length: GRID }).map((_, gy) => {
          const pos = cellToPos({ x: gx, y: gy });
          const isBattery = gx === battery.x && gy === battery.y;
          return (
            <mesh key={`${gx}-${gy}`} position={[pos[0], 0.05, pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[CELL * 0.9, CELL * 0.9]} />
              <meshStandardMaterial
                color={isBattery ? hsl(130, 70, 55) : hsl(HUE, 30, 30)}
                emissive={isBattery ? hsl(130, 80, 45) : '#000'}
                emissiveIntensity={isBattery ? 0.6 : 0}
              />
            </mesh>
          );
        }),
      )}

      {/* battery */}
      <mesh position={[...cellToPos(battery)]}>
        <boxGeometry args={[0.7, 1, 0.7]} />
        <meshStandardMaterial color={hsl(130, 70, 50)} emissive={hsl(130, 80, 40)} emissiveIntensity={0.7} />
      </mesh>

      {/* robot Pixel */}
      <group ref={robot} position={[...cellToPos({ x: 0, y: 0 })]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 1, 0.9]} />
          <meshStandardMaterial color="#eef2f7" metalness={0.3} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.2, 0.46]}>
          <planeGeometry args={[0.7, 0.5]} />
          <meshStandardMaterial color={hsl(HUE, 90, 45)} emissive={hsl(HUE, 90, 50)} emissiveIntensity={1} />
        </mesh>
      </group>

      {/* arrow controls */}
      <ArrowButton position={[-5.5, 0.06, -1.2]} rotation={0} onTap={() => move(0, -1)} />
      <ArrowButton position={[-5.5, 0.06, 1.2]} rotation={Math.PI} onTap={() => move(0, 1)} />
      <ArrowButton position={[-6.7, 0.06, 0]} rotation={Math.PI / 2} onTap={() => move(-1, 0)} />
      <ArrowButton position={[-4.3, 0.06, 0]} rotation={-Math.PI / 2} onTap={() => move(1, 0)} />

      <Label3D position={[0, 7.5, 0]} color={hsl(HUE, 80, 85)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      {solved && <SparkleRing hue={130} radius={4.5} />}
    </group>
  );
}
