import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { academyStore, useAcademy } from '../state/store';
import { WORLDS } from '../worlds/worldRegistry';

const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();
const curLook = new THREE.Vector3();

/**
 * Guided cinematic camera. There are no loading screens: when the target world
 * changes, the camera smoothly flies through open space to the new anchor and
 * reports arrival back to the store.
 */
export function CameraDirector() {
  const { camera } = useThree();
  const targetWorld = useAcademy((s) => s.targetWorld);
  const reducedMotion = useAcademy((s) => s.reducedMotion);
  const initialized = useRef(false);

  useFrame((state, delta) => {
    const def = WORLDS[targetWorld];
    tmpPos.set(...def.cameraPos);
    tmpLook.set(...def.lookAt);

    if (!initialized.current) {
      camera.position.copy(tmpPos);
      curLook.copy(tmpLook);
      camera.lookAt(curLook);
      initialized.current = true;
      return;
    }

    // Frame-rate independent smoothing.
    const lerp = 1 - Math.pow(0.0009, delta);
    camera.position.lerp(tmpPos, lerp);
    curLook.lerp(tmpLook, lerp);

    // Subtle idle parallax so a resting scene still feels alive.
    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      camera.position.x += Math.sin(t * 0.4) * 0.015;
      camera.position.y += Math.sin(t * 0.6) * 0.01;
    }

    camera.lookAt(curLook);

    const dist = camera.position.distanceTo(tmpPos);
    const store = academyStore.getState();
    if (dist < 0.6 && store.travelling) {
      academyStore.arrive(targetWorld);
    } else if (dist > 1.5 && store.currentWorld === targetWorld && !store.travelling) {
      // External camera drift shouldn't matter, but keep state honest.
    }
  });

  return null;
}
