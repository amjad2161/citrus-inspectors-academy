import type { WorldId } from '../state/store';

export type Vec3 = [number, number, number];

export interface WorldDef {
  id: WorldId;
  nameKey: string;
  promptKey: string;
  /** World content is rendered centered on this point in the shared canvas. */
  position: Vec3;
  /** Where the guided camera rests when visiting this world. */
  cameraPos: Vec3;
  /** Point the camera looks at when visiting. */
  lookAt: Vec3;
  /** Theme hue (0-360) used for lights, fog tints and accents. */
  hue: number;
  emoji: string;
}

// The hub sits at the origin; the nine learning worlds orbit it in a ring so the
// camera can fly between them through open space — one continuous canvas.
const ORBIT: WorldId[] = [
  'citrus',
  'logic',
  'anatomy',
  'garden',
  'animals',
  'music',
  'feelings',
  'language',
  'finale',
];

const RADIUS = 70;

const HUES: Record<WorldId, number> = {
  hub: 210,
  citrus: 32,
  logic: 190,
  anatomy: 340,
  garden: 130,
  animals: 95,
  music: 280,
  feelings: 310,
  language: 250,
  finale: 45,
};

const EMOJI: Record<WorldId, string> = {
  hub: '🏛️',
  citrus: '🍊',
  logic: '🤖',
  anatomy: '❤️',
  garden: '🌱',
  animals: '🦁',
  music: '🎵',
  feelings: '💗',
  language: '🔤',
  finale: '🎓',
};

function build(): Record<WorldId, WorldDef> {
  const out = {} as Record<WorldId, WorldDef>;

  out.hub = {
    id: 'hub',
    nameKey: 'world.hub',
    promptKey: 'prompt.hub',
    position: [0, 0, 0],
    cameraPos: [0, 16, 30],
    lookAt: [0, 3, 0],
    hue: HUES.hub,
    emoji: EMOJI.hub,
  };

  ORBIT.forEach((id, i) => {
    const a = (i / ORBIT.length) * Math.PI * 2;
    const cx = Math.cos(a) * RADIUS;
    const cz = Math.sin(a) * RADIUS;
    // Camera sits outside the ring looking inward toward the world centre.
    const dir = [Math.cos(a), 0, Math.sin(a)] as Vec3;
    out[id] = {
      id,
      nameKey: `world.${id}`,
      promptKey: `prompt.${id}`,
      position: [cx, 0, cz],
      cameraPos: [cx + dir[0] * 17, 12, cz + dir[2] * 17],
      lookAt: [cx, 3, cz],
      hue: HUES[id],
      emoji: EMOJI[id],
    };
  });

  return out;
}

export const WORLDS = build();
export const WORLD_LIST: WorldDef[] = [
  WORLDS.hub,
  ...ORBIT.map((id) => WORLDS[id]),
];
