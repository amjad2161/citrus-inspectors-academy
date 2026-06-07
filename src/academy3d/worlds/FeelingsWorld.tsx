import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLDS } from './worldRegistry';
import { Ground, Label3D, SparkleRing, hsl } from './shared/primitives';
import { academyStore } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';

const HUE = WORLDS.feelings.hue;

function ChoiceButton({
  position,
  color,
  label,
  onTap,
}: {
  position: [number, number, number];
  color: string;
  label: string;
  onTap: () => void;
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
        <boxGeometry args={[3, 1, 1]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
      <Label3D position={[0, 0.75, 0]} size={13}>
        {label}
      </Label3D>
    </group>
  );
}

export function FeelingsWorld() {
  const def = WORLDS.feelings;
  const t = useT();
  const cloudGroup = useRef<THREE.Group>(null);
  const [helped, setHelped] = useState(academyStore.getState().completed.includes('feelings'));
  const warmth = useRef(helped ? 1 : 0);

  useFrame((state) => {
    warmth.current += ((helped ? 1 : 0) - warmth.current) * 0.05;
    if (cloudGroup.current && !academyStore.getState().reducedMotion) {
      cloudGroup.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  const choose = (kind: boolean) => {
    audio.start();
    if (kind) {
      audio.success();
      setHelped(true);
      academyStore.completeInteraction('feelings', 3);
      academyStore.completeInteraction('world:feelings', 0);
    } else {
      audio.error();
    }
  };

  // Cold grey when unhelped → warm pink/gold once kindness is chosen.
  const moodHue = helped ? HUE : 220;
  const moodSat = helped ? 70 : 8;

  return (
    <group position={def.position}>
      <Ground hue={moodHue} radius={13} />

      {/* soft mood clouds */}
      <group ref={cloudGroup} position={[0, 5, 0]}>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 5, Math.sin(a * 2), Math.sin(a) * 5]}>
              <sphereGeometry args={[1.2, 16, 16]} />
              <meshStandardMaterial color={hsl(moodHue, moodSat, helped ? 75 : 55)} transparent opacity={0.55} />
            </mesh>
          );
        })}
      </group>

      {/* Sara — sad until helped */}
      <group position={[0, 2, 0]}>
        <mesh>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color={hsl(moodHue, moodSat + 10, 70)} />
        </mesh>
        <Label3D position={[0, 0, 1.1]} size={30}>
          {helped ? '😊' : '😢'}
        </Label3D>
      </group>

      <ChoiceButton position={[-2.6, 0.6, 5]} color={hsl(HUE, 70, 55)} label={`💛 ${t('fx.kind')}`} onTap={() => choose(true)} />
      <ChoiceButton position={[2.6, 0.6, 5]} color={hsl(220, 10, 45)} label={`🚶 ${t('fx.ignore')}`} onTap={() => choose(false)} />

      <Label3D position={[0, 8, 0]} color={hsl(moodHue, 70, 85)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      {helped && <SparkleRing hue={HUE} radius={5} />}
    </group>
  );
}
