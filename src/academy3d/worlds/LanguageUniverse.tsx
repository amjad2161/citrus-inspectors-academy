import { useState } from 'react';
import { Line } from '@react-three/drei';
import { WORLDS } from './worldRegistry';
import { Ground, Floaty, Label3D, SparkleRing, hsl } from './shared/primitives';
import { academyStore } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';

const HUE = WORLDS.language.hue;

// Spell S-U-N in order; X is a distractor star.
const STARS: { letter: string; order: number; pos: [number, number, number] }[] = [
  { letter: 'S', order: 0, pos: [-4, 5, 0] },
  { letter: 'U', order: 1, pos: [0, 6.5, 0] },
  { letter: 'N', order: 2, pos: [4, 5, 0] },
  { letter: 'X', order: -1, pos: [0, 3, 1.5] },
];

function Star({
  pos,
  letter,
  lit,
  onTap,
}: {
  pos: [number, number, number];
  letter: string;
  lit: boolean;
  onTap: () => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <Floaty amplitude={0.2} speed={1.4} position={pos}>
      <group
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
          <icosahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial
            color={hsl(HUE, 80, lit ? 75 : 60)}
            emissive={hsl(HUE, 90, lit ? 65 : 45)}
            emissiveIntensity={lit ? 1.6 : 0.6}
          />
        </mesh>
        <Label3D position={[0, 0, 1]} size={20}>
          {letter}
        </Label3D>
      </group>
    </Floaty>
  );
}

export function LanguageUniverse() {
  const def = WORLDS.language;
  const t = useT();
  const [progress, setProgress] = useState(0);
  const solved = progress >= 3;

  const tap = (order: number, pos: [number, number, number]) => {
    audio.start();
    if (order === progress) {
      audio.tone(440 + progress * 80);
      const np = progress + 1;
      setProgress(np);
      if (np >= 3) {
        audio.success();
        academyStore.completeInteraction('language', 3);
        academyStore.completeInteraction('world:language', 0);
      }
    } else {
      audio.error();
      setProgress(0);
    }
    void pos;
  };

  // Draw a constellation line through the stars tapped so far.
  const path = STARS.filter((s) => s.order >= 0 && s.order < progress)
    .sort((a, b) => a.order - b.order)
    .map((s) => s.pos as [number, number, number]);

  return (
    <group position={def.position}>
      <Ground hue={HUE} radius={13} />

      {/* floating books */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <Floaty key={i} amplitude={0.3} speed={0.8} position={[Math.cos(a) * 9, 2 + (i % 3), Math.sin(a) * 9]}>
            <mesh rotation={[0.2, a, 0.1]}>
              <boxGeometry args={[1, 1.3, 0.25]} />
              <meshStandardMaterial color={hsl((HUE + i * 30) % 360, 60, 55)} />
            </mesh>
          </Floaty>
        );
      })}

      {path.length >= 2 && <Line points={path} color={hsl(HUE, 90, 80)} lineWidth={3} />}

      {STARS.map((s) => (
        <Star key={s.letter} pos={s.pos} letter={s.letter} lit={s.order >= 0 && s.order < progress} onTap={() => tap(s.order, s.pos)} />
      ))}

      <Label3D position={[0, 9, 0]} color={hsl(HUE, 80, 88)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      <Label3D position={[0, 8, 0]} color={hsl(HUE, 60, 92)} size={14}>
        {'SUN'.slice(0, progress)}
        <span style={{ opacity: 0.35 }}>{'SUN'.slice(progress)}</span>
      </Label3D>
      {solved && <SparkleRing hue={HUE} radius={5} />}
    </group>
  );
}
