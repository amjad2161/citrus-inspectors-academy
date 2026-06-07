import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { academyStore, useAcademy, WorldId } from '../state/store';
import { WORLDS, WORLD_LIST } from './worldRegistry';
import { Ground, Floaty, Label3D, hsl } from './shared/primitives';
import { useT } from '../i18n/useT';
import { audio } from '../audio/AudioManager';
import { Owl, Kid } from '../characters/Characters';

function Portal({ worldId }: { worldId: WorldId }) {
  const def = WORLDS[worldId];
  const t = useT();
  const [hover, setHover] = useState(false);
  const ring = useRef<THREE.Mesh>(null);
  const done = useAcademy((s) => s.completed.includes(`world:${worldId}`));

  useFrame((state) => {
    if (ring.current && !academyStore.getState().reducedMotion) {
      ring.current.rotation.z = state.clock.elapsedTime * 0.6;
    }
  });

  // Lay the portals out in a small inner ring inside the hub, pointing outward
  // toward the world each one leads to.
  const angle = Math.atan2(def.position[2], def.position[0]);
  const px = Math.cos(angle) * 8.5;
  const pz = Math.sin(angle) * 8.5;

  return (
    <group position={[px, 2.4, pz]} rotation={[0, -angle + Math.PI / 2, 0]}>
      <Floaty amplitude={0.2} speed={1.1}>
        <group
          scale={hover ? 1.12 : 1}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHover(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHover(false);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => {
            e.stopPropagation();
            audio.start();
            audio.click();
            academyStore.navigateTo(worldId);
          }}
        >
          {/* keyhole portal */}
          <mesh ref={ring}>
            <torusGeometry args={[1.5, 0.22, 16, 40]} />
            <meshStandardMaterial
              color={hsl(def.hue, 80, 60)}
              emissive={hsl(def.hue, 85, 55)}
              emissiveIntensity={hover ? 1.6 : 0.9}
            />
          </mesh>
          <mesh position={[0, -1.2, 0]}>
            <boxGeometry args={[0.7, 1.1, 0.2]} />
            <meshStandardMaterial
              color={hsl(def.hue, 80, 60)}
              emissive={hsl(def.hue, 85, 55)}
              emissiveIntensity={hover ? 1.6 : 0.9}
            />
          </mesh>
          <mesh>
            <circleGeometry args={[1.32, 32]} />
            <meshBasicMaterial color={hsl(def.hue, 70, 88)} transparent opacity={0.35} />
          </mesh>
          <Label3D position={[0, 2.4, 0]} color={hsl(def.hue, 75, 85)} size={15}>
            {def.emoji} {t(def.nameKey)} {done ? '✓' : ''}
          </Label3D>
        </group>
      </Floaty>
    </group>
  );
}

export function AcademyHub() {
  const def = WORLDS.hub;
  const beacon = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (beacon.current && !academyStore.getState().reducedMotion) {
      beacon.current.rotation.y = state.clock.elapsedTime * 0.4;
    }
  });

  return (
    <group position={def.position}>
      <Ground hue={def.hue} radius={13} />

      {/* central crystal dome / world map hologram */}
      <Floaty amplitude={0.3} speed={0.8} position={[0, 5.5, 0]}>
        <mesh ref={beacon}>
          <icosahedronGeometry args={[2, 1]} />
          <meshStandardMaterial
            color={hsl(def.hue, 70, 60)}
            emissive={hsl(def.hue, 80, 55)}
            emissiveIntensity={0.8}
            metalness={0.3}
            roughness={0.2}
            transparent
            opacity={0.85}
          />
        </mesh>
      </Floaty>

      {/* white colonnade ring */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 11.5, 1.6, Math.sin(a) * 11.5]} castShadow>
            <cylinderGeometry args={[0.4, 0.45, 3.2, 12]} />
            <meshStandardMaterial color="#f7f3e8" roughness={0.6} />
          </mesh>
        );
      })}

      {WORLD_LIST.filter((w) => w.id !== 'hub').map((w) => (
        <Portal key={w.id} worldId={w.id} />
      ))}

      {/* greeters: Cosmo the owl, plus Adam and Sara */}
      <Owl position={[0, 0.2, 6]} scale={1.1} />
      <Kid
        position={[-2.6, 0.2, 6.5]}
        scale={0.9}
        skin={hsl(28, 45, 66)}
        hair={hsl(25, 55, 22)}
        jacket={hsl(220, 65, 42)}
        face="😃"
      />
      <Kid
        position={[2.6, 0.2, 6.5]}
        scale={0.9}
        skin={hsl(28, 45, 72)}
        hair={hsl(20, 30, 12)}
        jacket={hsl(280, 45, 55)}
        braids
        face="😊"
      />
    </group>
  );
}
