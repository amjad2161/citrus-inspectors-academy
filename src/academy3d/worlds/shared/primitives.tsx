import React, { useRef, ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { academyStore } from '../../state/store';

export function hsl(h: number, s: number, l: number): string {
  return `hsl(${h}, ${s}%, ${l}%)`;
}

/** Gentle vertical bob + optional spin. Respects the reduced-motion setting. */
export function Floaty({
  children,
  amplitude = 0.25,
  speed = 1,
  spin = 0,
  position,
}: {
  children: ReactNode;
  amplitude?: number;
  speed?: number;
  spin?: number;
  position?: [number, number, number];
}) {
  const ref = useRef<THREE.Group>(null);
  const seed = useRef(Math.random() * 10);
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    if (academyStore.getState().reducedMotion) return;
    const t = state.clock.elapsedTime * speed + seed.current;
    g.position.y = (position?.[1] ?? 0) + Math.sin(t) * amplitude;
    if (spin) g.rotation.y += spin * 0.01;
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/** A soft rounded platform every world stands on. */
export function Ground({
  hue,
  radius = 13,
  position = [0, 0, 0],
}: {
  hue: number;
  radius?: number;
  position?: [number, number, number];
}) {
  return (
    <group position={position}>
      <mesh receiveShadow position={[0, -0.5, 0]}>
        <cylinderGeometry args={[radius, radius * 0.92, 1, 48]} />
        <meshStandardMaterial color={hsl(hue, 45, 62)} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius - 0.4, 48]} />
        <meshStandardMaterial color={hsl(hue, 55, 72)} roughness={0.7} />
      </mesh>
    </group>
  );
}

/** A floating DOM label anchored in 3D space (no external font needed). */
export function Label3D({
  children,
  position = [0, 0, 0],
  color = '#ffffff',
  size = 16,
}: {
  children: ReactNode;
  position?: [number, number, number];
  color?: string;
  size?: number;
}) {
  return (
    <Html position={position} center distanceFactor={18} zIndexRange={[20, 0]} pointerEvents="none">
      <div
        style={{
          fontFamily: 'Fredoka, system-ui, sans-serif',
          fontWeight: 700,
          fontSize: size,
          color,
          textShadow: '0 2px 8px rgba(0,0,0,0.45)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {children}
      </div>
    </Html>
  );
}

/** A glowing sphere of points used as celebratory sparkle clouds. */
export function SparkleRing({ hue, radius = 4, count = 30 }: { hue: number; radius?: number; count?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current && !academyStore.getState().reducedMotion) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });
  const dots = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    dots.push(
      <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a * 3) * 0.6 + 1.5, Math.sin(a) * radius]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial
          color={hsl(hue, 90, 70)}
          emissive={hsl(hue, 90, 60)}
          emissiveIntensity={1.4}
        />
      </mesh>,
    );
  }
  return <group ref={ref}>{dots}</group>;
}
