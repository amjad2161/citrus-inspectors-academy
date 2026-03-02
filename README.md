# Citrus Inspectors Academy 🍊

A Pixar-like 3D animated educational game for learning about fruits and vegetables.
Built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui, and Framer Motion.

## Design System

### Visual Identity
The app uses a "Pixar-like 3D cartoon" aesthetic with:
- Soft radial gradients on all character shapes
- Depth via drop-shadows and layered lighting
- Rounded shapes (`--radius: 1rem`) everywhere
- Playful typography: **Fredoka** (body), **Lilita One** (display/headings)
- Consistent easing curves (`[0.22, 1, 0.36, 1]` for entrances, spring physics for interactive elements)

### Design Tokens (`src/index.css` + `tailwind.config.ts`)
All colors, gradients, shadows, radii, and motion timings are defined as CSS variables:

| Token | Purpose |
|-------|---------|
| `--primary` | Orange – main citrus brand color |
| `--secondary` | Lemon yellow – accent highlights |
| `--accent` | Lime green – positive actions |
| `--grapefruit` | Pink – special states |
| `--gradient-citrus` | Primary gradient (orange→yellow) |
| `--gradient-orchard` | Background sky gradient |
| `--shadow-card` | Standard card elevation |
| `--shadow-elevated` | Floating elements |
| `--shadow-glow` | Animated glow rings |
| `--radius` | Border radius base (1rem) |

### Character Assets (`src/components/characters/`)
Characters are **integrated SVG React components** — not PNG overlays.

| File | Character |
|------|-----------|
| `OrangeCharacter.tsx` | Orange – expressive round orange with arms |
| `LemonCharacter.tsx` | Lemon – oval yellow character |
| `WatermelonCharacter.tsx` | Watermelon – green/red sphere with seeds |
| `GrapeCharacter.tsx` | Grape – purple cluster with a friendly face |
| `CharacterSprite.tsx` | **Wrapper** — adds idle bob animation + reduced-motion support |

#### Using `CharacterSprite`
```tsx
import CharacterSprite from '@/components/characters/CharacterSprite';

// Basic usage
<CharacterSprite character="orange" size={80} mood="happy" />

// Disable animation (e.g. in static screenshots / tests)
<CharacterSprite character="lemon" size={60} animate={false} />
```

**Supported `mood` values:** `idle` | `happy` | `excited` | `sad`

#### Adding a new character
1. Create `src/components/characters/MyFruitCharacter.tsx` as an SVG component with `size` and `mood` props.
2. Add the new type to `CharacterType` in `CharacterSprite.tsx`.
3. Add it to `CHARACTER_MAP` in `CharacterSprite.tsx`.
4. Export it from `src/components/characters/index.ts`.

### Accessibility
- All animations respect `prefers-reduced-motion` via:
  - CSS media query in `src/index.css`
  - Framer Motion's `useReducedMotion()` hook in animated components
- Focus states use `outline-primary` with `2px` offset
- Character SVGs use `aria-hidden="true"` (decorative)

### Page Transitions
Route-level animations are handled by `<AnimatePresence mode="wait">` in `src/pages/Index.tsx`.
The `<CinematicTransition>` component provides 8 distinct Pixar-style transition variants:
`iris`, `fade`, `sweep`, `radial`, `fadeBlack`, `flip3D`, `zoom`, `shutter`

---

## Development

```sh
npm install
npm run dev     # development server
npm run build   # production build
npm run test    # run tests
npm run lint    # lint check
```

## Technologies
- Vite + React + TypeScript
- Tailwind CSS + shadcn/ui
- Framer Motion (animations + reduced motion)
- Supabase (cloud sync)
- PWA (offline support)
