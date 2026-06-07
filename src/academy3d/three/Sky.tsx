import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { academyStore } from '../state/store';

/** A big inward-facing gradient dome + drifting star field. */
export function Sky() {
  const stars = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const N = 1200;
    const positions = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 180 + Math.random() * 120;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * 0.6 + 10;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((state) => {
    if (stars.current && !academyStore.getState().reducedMotion) {
      stars.current.rotation.y = state.clock.elapsedTime * 0.01;
    }
  });

  return (
    <group>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[320, 32, 32]} />
        <meshBasicMaterial color="#1a1740" side={THREE.BackSide} />
      </mesh>
      <points ref={stars} geometry={geometry}>
        <pointsMaterial color="#ffffff" size={1.3} sizeAttenuation transparent opacity={0.85} />
      </points>
    </group>
  );
}
