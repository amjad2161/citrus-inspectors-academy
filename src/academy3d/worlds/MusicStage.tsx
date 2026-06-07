import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLDS } from './worldRegistry';
import { Ground, Label3D, SparkleRing, hsl } from './shared/primitives';
import { academyStore } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';
import { Owl } from '../characters/Characters';

const HUE = WORLDS.music.hue;
const PADS = [
  { freq: 261.63, hue: 0, emoji: '🍉', pos: [-3.2, 1, 1] as [number, number, number] },
  { freq: 329.63, hue: 48, emoji: '🍋', pos: [0, 1, 1] as [number, number, number] },
  { freq: 392.0, hue: 280, emoji: '🍇', pos: [3.2, 1, 1] as [number, number, number] },
];
const SEQUENCE = [0, 2, 1, 0];

function Drum({
  index,
  lit,
  onTap,
}: {
  index: number;
  lit: boolean;
  onTap: () => void;
}) {
  const pad = PADS[index];
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (ref.current) {
      const target = lit ? 1.18 : 1;
      ref.current.scale.x += (target - ref.current.scale.x) * 0.25;
      ref.current.scale.z += (target - ref.current.scale.z) * 0.25;
    }
  });
  return (
    <group position={pad.pos}>
      <mesh
        ref={ref}
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <cylinderGeometry args={[1.1, 1.1, 0.8, 28]} />
        <meshStandardMaterial color={hsl(pad.hue, 70, 55)} emissive={hsl(pad.hue, 80, 50)} emissiveIntensity={lit ? 1.4 : 0.3} />
      </mesh>
      <Label3D position={[0, 0.7, 0]} size={22}>
        {pad.emoji}
      </Label3D>
    </group>
  );
}

export function MusicStage() {
  const def = WORLDS.music;
  const t = useT();
  const [lit, setLit] = useState<number | null>(null);
  const [input, setInput] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [solved, setSolved] = useState(academyStore.getState().completed.includes('music'));

  const playSequence = () => {
    audio.start();
    if (playing) return;
    setPlaying(true);
    setInput([]);
    SEQUENCE.forEach((idx, i) => {
      setTimeout(() => {
        setLit(idx);
        audio.tone(PADS[idx].freq);
        setTimeout(() => setLit(null), 350);
        if (i === SEQUENCE.length - 1) setTimeout(() => setPlaying(false), 400);
      }, i * 600);
    });
  };

  const tap = (idx: number) => {
    if (playing || solved) return;
    audio.start();
    audio.tone(PADS[idx].freq);
    setLit(idx);
    setTimeout(() => setLit(null), 200);
    const next = [...input, idx];
    // validate against the sequence prefix
    if (SEQUENCE[next.length - 1] !== idx) {
      audio.error();
      setInput([]);
      return;
    }
    if (next.length === SEQUENCE.length) {
      audio.success();
      setSolved(true);
      academyStore.completeInteraction('music', 3);
      academyStore.completeInteraction('world:music', 0);
      setInput([]);
      return;
    }
    setInput(next);
  };

  return (
    <group position={def.position}>
      <Ground hue={HUE} radius={13} />

      {/* pearly shell stage */}
      <mesh position={[0, 3, -3]} rotation={[0.4, 0, 0]}>
        <sphereGeometry args={[6, 24, 16, 0, Math.PI]} />
        <meshStandardMaterial color={hsl(HUE, 50, 70)} metalness={0.4} roughness={0.3} side={THREE.DoubleSide} transparent opacity={0.5} />
      </mesh>

      {PADS.map((_, i) => (
        <Drum key={i} index={i} lit={lit === i} onTap={() => tap(i)} />
      ))}

      {/* Listen button */}
      <group position={[0, 0.7, 4.5]}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            playSequence();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <boxGeometry args={[2.4, 0.8, 1]} />
          <meshStandardMaterial color={hsl(HUE, 75, 55)} emissive={hsl(HUE, 80, 45)} emissiveIntensity={0.6} />
        </mesh>
        <Label3D position={[0, 0.7, 0]} size={13}>
          🔊 {t('fx.listen')}
        </Label3D>
      </group>

      {/* Cosmo conducts the melody */}
      <Owl position={[-6, 0.2, 2]} scale={1} />

      <Label3D position={[0, 8, 0]} color={hsl(HUE, 80, 88)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      <Label3D position={[0, 6.9, 0]} color={hsl(HUE, 60, 92)} size={12}>
        {playing ? t('fx.listen') : t('fx.yourTurn')}
      </Label3D>
      {solved && <SparkleRing hue={HUE} radius={5} />}
    </group>
  );
}
