import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Sky } from './Sky';
import { CameraDirector } from './CameraDirector';
import { Worlds } from '../worlds/Worlds';
import { WORLDS } from '../worlds/worldRegistry';

function Lights() {
  return (
    <>
      <hemisphereLight args={['#bcd8ff', '#3a2f55', 0.9]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[18, 30, 16]}
        intensity={1.1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={120}
        shadow-camera-left={-90}
        shadow-camera-right={90}
        shadow-camera-top={90}
        shadow-camera-bottom={-90}
      />
      {/* warm fill toward the hub centre */}
      <pointLight position={[0, 18, 0]} intensity={0.6} color="#ffd9a0" distance={120} />
    </>
  );
}

export function KidGeniusCanvas() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.8]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: WORLDS.hub.cameraPos, fov: 55, near: 0.1, far: 600 }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.Fog('#1a1740', 80, 320);
      }}
    >
      <Lights />
      <Suspense fallback={null}>
        <Sky />
        <Worlds />
      </Suspense>
      <CameraDirector />
    </Canvas>
  );
}
