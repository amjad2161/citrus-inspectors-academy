import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { academyStore } from '../state/store';
import { hsl, Label3D } from '../worlds/shared/primitives';

type Pose = { position?: [number, number, number]; scale?: number; rotation?: [number, number, number] };

function useBob(speed = 1, amp = 0.12) {
  const ref = useRef<THREE.Group>(null);
  const base = useRef(0);
  const seed = useRef(Math.random() * 6);
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    if (academyStore.getState().reducedMotion) return;
    g.position.y = base.current + Math.sin(state.clock.elapsedTime * speed + seed.current) * amp;
  });
  return { ref, base };
}

/** Cosmo — the wise indigo owl teacher with golden specks and round glasses. */
export function Owl({ position = [0, 0, 0], scale = 1 }: Pose) {
  const { ref, base } = useBob(1.1, 0.14);
  const wingL = useRef<THREE.Group>(null);
  const wingR = useRef<THREE.Group>(null);
  base.current = position[1];
  useFrame((state) => {
    if (academyStore.getState().reducedMotion) return;
    const flap = Math.sin(state.clock.elapsedTime * 2.4) * 0.25;
    if (wingL.current) wingL.current.rotation.z = 0.4 + flap;
    if (wingR.current) wingR.current.rotation.z = -0.4 - flap;
  });
  const body = hsl(230, 55, 38);
  return (
    <group ref={ref} position={position} scale={scale}>
      {/* body */}
      <mesh castShadow position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.9, 24, 24]} />
        <meshStandardMaterial color={body} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.8, 0.7]}>
        <sphereGeometry args={[0.55, 20, 20]} />
        <meshStandardMaterial color={hsl(35, 60, 80)} roughness={0.8} />
      </mesh>
      {/* golden star specks */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.7, 1.1 + Math.sin(a) * 0.4, 0.55]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={hsl(48, 90, 65)} emissive={hsl(48, 90, 55)} emissiveIntensity={1} />
          </mesh>
        );
      })}
      {/* head */}
      <mesh castShadow position={[0, 1.95, 0]}>
        <sphereGeometry args={[0.72, 24, 24]} />
        <meshStandardMaterial color={body} roughness={0.7} />
      </mesh>
      {/* ear tufts */}
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} position={[x, 2.6, 0]} rotation={[0, 0, x > 0 ? -0.3 : 0.3]}>
          <coneGeometry args={[0.16, 0.5, 8]} />
          <meshStandardMaterial color={body} />
        </mesh>
      ))}
      {/* eyes + golden glasses */}
      {[-0.3, 0.3].map((x) => (
        <group key={x} position={[x, 2.0, 0.6]}>
          <mesh>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, 0, 0.16]}>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshStandardMaterial color="#1a1a2a" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.03, 8, 20]} />
            <meshStandardMaterial color={hsl(48, 90, 60)} emissive={hsl(48, 90, 50)} emissiveIntensity={0.6} metalness={0.6} />
          </mesh>
        </group>
      ))}
      {/* beak */}
      <mesh position={[0, 1.75, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 0.3, 8]} />
        <meshStandardMaterial color={hsl(32, 90, 55)} />
      </mesh>
      {/* wings */}
      <group ref={wingL} position={[-0.85, 1.0, 0]}>
        <mesh position={[-0.2, -0.2, 0]}>
          <sphereGeometry args={[0.45, 16, 16]} />
          <meshStandardMaterial color={hsl(230, 55, 32)} />
        </mesh>
      </group>
      <group ref={wingR} position={[0.85, 1.0, 0]}>
        <mesh position={[0.2, -0.2, 0]}>
          <sphereGeometry args={[0.45, 16, 16]} />
          <meshStandardMaterial color={hsl(230, 55, 32)} />
        </mesh>
      </group>
    </group>
  );
}

/** Pixel — the friendly robot with an LED face and a glowing crystal heart. */
export function Robot({ position = [0, 0, 0], scale = 1 }: Pose) {
  const { ref, base } = useBob(1.4, 0.1);
  const heart = useRef<THREE.Mesh>(null);
  base.current = position[1];
  useFrame((state) => {
    if (heart.current) {
      const reduced = academyStore.getState().reducedMotion;
      const p = reduced ? 1 : 1 + Math.sin(state.clock.elapsedTime * 4) * 0.18;
      heart.current.scale.setScalar(p);
    }
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh castShadow position={[0, 1, 0]}>
        <boxGeometry args={[1.1, 1.3, 0.9]} />
        <meshStandardMaterial color="#eef2f7" metalness={0.35} roughness={0.3} />
      </mesh>
      {/* head */}
      <mesh position={[0, 1.95, 0]}>
        <boxGeometry args={[0.95, 0.7, 0.8]} />
        <meshStandardMaterial color="#e3e9f2" metalness={0.35} roughness={0.3} />
      </mesh>
      {/* LED face */}
      <mesh position={[0, 1.95, 0.41]}>
        <planeGeometry args={[0.8, 0.5]} />
        <meshStandardMaterial color="#10131c" />
      </mesh>
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, 1.97, 0.42]}>
          <boxGeometry args={[0.16, 0.18, 0.02]} />
          <meshStandardMaterial color={hsl(195, 90, 60)} emissive={hsl(195, 90, 55)} emissiveIntensity={1.4} />
        </mesh>
      ))}
      {/* glass chest + heart */}
      <mesh position={[0, 1.05, 0.46]}>
        <boxGeometry args={[0.55, 0.55, 0.08]} />
        <meshStandardMaterial color="#bfe9ff" transparent opacity={0.35} />
      </mesh>
      <mesh ref={heart} position={[0, 1.05, 0.4]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color={hsl(0, 85, 55)} emissive={hsl(0, 90, 50)} emissiveIntensity={1.5} />
      </mesh>
      {/* wheels */}
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} position={[x, 0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.28, 0.28, 0.2, 16]} />
          <meshStandardMaterial color={hsl(28, 85, 55)} />
        </mesh>
      ))}
    </group>
  );
}

/** A round-headed kid. variant tunes hair/jacket/skin and braids for Sara. */
export function Kid({
  position = [0, 0, 0],
  scale = 1,
  skin = hsl(28, 45, 70),
  hair = hsl(25, 50, 25),
  jacket = hsl(220, 60, 45),
  braids = false,
  face = '🙂',
}: Pose & { skin?: string; hair?: string; jacket?: string; braids?: boolean; face?: string }) {
  const { ref, base } = useBob(1.2, 0.08);
  base.current = position[1];
  return (
    <group ref={ref} position={position} scale={scale}>
      {/* legs */}
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 0.4, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.8, 10]} />
          <meshStandardMaterial color={hsl(220, 20, 30)} />
        </mesh>
      ))}
      {/* body / jacket */}
      <mesh castShadow position={[0, 1.05, 0]}>
        <capsuleGeometry args={[0.34, 0.5, 6, 14]} />
        <meshStandardMaterial color={jacket} roughness={0.7} />
      </mesh>
      {/* arms */}
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, 1.1, 0]} rotation={[0, 0, x > 0 ? -0.3 : 0.3]}>
          <capsuleGeometry args={[0.1, 0.45, 4, 8]} />
          <meshStandardMaterial color={jacket} />
        </mesh>
      ))}
      {/* head */}
      <mesh castShadow position={[0, 1.95, 0]}>
        <sphereGeometry args={[0.5, 24, 24]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      {/* hair cap */}
      <mesh position={[0, 2.12, -0.05]}>
        <sphereGeometry args={[0.53, 20, 20, 0, Math.PI * 2, 0, Math.PI / 1.7]} />
        <meshStandardMaterial color={hair} roughness={0.8} />
      </mesh>
      {braids &&
        [-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, 1.7, -0.05]}>
            <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
            <meshStandardMaterial color={hair} />
          </mesh>
        ))}
      <Label3D position={[0, 1.98, 0.5]} size={18}>
        {face}
      </Label3D>
    </group>
  );
}

/** Leo — the brave little lion cub with a red adventure vest. */
export function LionCub({ position = [0, 0, 0], scale = 1 }: Pose) {
  const { ref, base } = useBob(1.3, 0.1);
  base.current = position[1];
  const fur = hsl(38, 70, 60);
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh castShadow position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.7, 20, 20]} />
        <meshStandardMaterial color={fur} roughness={0.8} />
      </mesh>
      {/* red vest */}
      <mesh position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.6, 0.16, 10, 24]} />
        <meshStandardMaterial color={hsl(0, 75, 50)} />
      </mesh>
      {/* mane */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.7, 1.6 + Math.sin(a) * 0.7, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial color={hsl(28, 75, 45)} />
          </mesh>
        );
      })}
      <mesh castShadow position={[0, 1.6, 0.05]}>
        <sphereGeometry args={[0.6, 20, 20]} />
        <meshStandardMaterial color={fur} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.5, 0.55]}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color={hsl(40, 50, 88)} />
      </mesh>
      <Label3D position={[0, 1.65, 0.6]} size={16}>
        🦁
      </Label3D>
    </group>
  );
}

/** Hadar — the cheerful clementine maths helper with a fractions apron. */
export function Clementine({ position = [0, 0, 0], scale = 1 }: Pose) {
  const { ref, base } = useBob(1.6, 0.12);
  base.current = position[1];
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh castShadow position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.7, 24, 24]} />
        <meshStandardMaterial color={hsl(30, 90, 55)} roughness={0.5} />
      </mesh>
      {/* leaf */}
      <mesh position={[0.15, 1.5, 0]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.12, 0.4, 6]} />
        <meshStandardMaterial color={hsl(120, 60, 40)} />
      </mesh>
      {/* face */}
      <Label3D position={[0, 0.85, 0.7]} size={20}>
        😄
      </Label3D>
      {/* fractions apron */}
      <Label3D position={[0, 0.45, 0.7]} size={12} color="#ffffff">
        ½ ¼
      </Label3D>
    </group>
  );
}
