import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLDS } from './worldRegistry';
import { Ground, Label3D, SparkleRing, hsl } from './shared/primitives';
import { academyStore } from '../state/store';
import { audio } from '../audio/AudioManager';
import { useT } from '../i18n/useT';
import { LionCub } from '../characters/Characters';

const HUE = WORLDS.animals.hue;

interface Animal {
  id: string;
  emoji: string;
  color: number;
  habitat: string;
  home: [number, number, number];
}

const ANIMALS: Animal[] = [
  { id: 'monkey', emoji: '🐒', color: 30, habitat: 'jungle', home: [-5, 1.2, -3] },
  { id: 'penguin', emoji: '🐧', color: 210, habitat: 'ice', home: [0, 1.2, -4] },
  { id: 'dolphin', emoji: '🐬', color: 195, habitat: 'ocean', home: [5, 1.2, -3] },
];

const HABITATS: { id: string; emoji: string; color: number; pos: [number, number, number] }[] = [
  { id: 'jungle', emoji: '🌴', color: 120, pos: [-5, 0.1, -3] },
  { id: 'ice', emoji: '🧊', color: 200, pos: [0, 0.1, -4] },
  { id: 'ocean', emoji: '🌊', color: 220, pos: [5, 0.1, -3] },
];

const START: Record<string, [number, number, number]> = {
  monkey: [-4, 1.2, 4],
  penguin: [0, 1.2, 4.5],
  dolphin: [4, 1.2, 4],
};

function AnimalMesh({
  animal,
  selected,
  placed,
  target,
  onTap,
}: {
  animal: Animal;
  selected: boolean;
  placed: boolean;
  target: [number, number, number];
  onTap: () => void;
}) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    g.current.position.x += (target[0] - g.current.position.x) * 0.12;
    g.current.position.y += (target[1] - g.current.position.y) * 0.12;
    g.current.position.z += (target[2] - g.current.position.z) * 0.12;
    if (selected && !academyStore.getState().reducedMotion) {
      g.current.position.y += Math.sin(state.clock.elapsedTime * 6) * 0.06;
    }
  });
  return (
    <group ref={g} position={START[animal.id]}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          if (!placed) onTap();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!placed) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
        scale={selected ? 1.2 : 1}
      >
        <sphereGeometry args={[0.8, 20, 20]} />
        <meshStandardMaterial
          color={hsl(animal.color, 70, 60)}
          emissive={selected ? hsl(animal.color, 80, 50) : '#000'}
          emissiveIntensity={selected ? 0.6 : 0}
        />
      </mesh>
      <Label3D position={[0, 0, 0.9]} size={24}>
        {animal.emoji}
      </Label3D>
    </group>
  );
}

export function AnimalsKingdom() {
  const def = WORLDS.animals;
  const t = useT();
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Record<string, boolean>>({});
  const solved = ANIMALS.every((a) => placed[a.id]);

  const tapAnimal = (id: string) => {
    if (placed[id]) return;
    audio.start();
    audio.click();
    setSelected(id);
  };

  const tapHabitat = (habitatId: string) => {
    if (!selected) return;
    const animal = ANIMALS.find((a) => a.id === selected)!;
    if (animal.habitat === habitatId) {
      audio.success();
      setPlaced((p) => {
        const np = { ...p, [animal.id]: true };
        if (ANIMALS.every((a) => np[a.id])) {
          academyStore.completeInteraction('animals', 3);
          academyStore.completeInteraction('world:animals', 0);
        }
        return np;
      });
      setSelected(null);
    } else {
      audio.error();
      setSelected(null);
    }
  };

  return (
    <group position={def.position}>
      <Ground hue={HUE} radius={13} />

      {HABITATS.map((h) => (
        <group key={h.id} position={h.pos}>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              tapHabitat(h.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              if (selected) document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => (document.body.style.cursor = 'auto')}
          >
            <circleGeometry args={[1.8, 32]} />
            <meshStandardMaterial
              color={hsl(h.color, 55, 55)}
              emissive={selected ? hsl(h.color, 70, 45) : '#000'}
              emissiveIntensity={selected ? 0.5 : 0}
            />
          </mesh>
          <Label3D position={[0, 0.1, 0]} size={26}>
            {h.emoji}
          </Label3D>
        </group>
      ))}

      {ANIMALS.map((a) => (
        <AnimalMesh
          key={a.id}
          animal={a}
          selected={selected === a.id}
          placed={!!placed[a.id]}
          target={placed[a.id] ? a.home : START[a.id]}
          onTap={() => tapAnimal(a.id)}
        />
      ))}

      {/* Leo the cub cheers the explorers on */}
      <LionCub position={[7, 0.2, 4]} scale={1} />

      <Label3D position={[0, 8, 0]} color={hsl(HUE, 80, 85)} size={18}>
        {def.emoji} {t(def.nameKey)}
      </Label3D>
      {solved && <SparkleRing hue={HUE} radius={5} />}
    </group>
  );
}
