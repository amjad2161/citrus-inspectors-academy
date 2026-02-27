import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type TransitionVariant = 'fade' | 'iris' | 'sweep' | 'radial' | 'fadeBlack' | 'flip3D' | 'zoom' | 'shutter';

interface CinematicTransitionProps {
  isActive: boolean;
  variant?: TransitionVariant;
  color?: string;
  duration?: number;
  onComplete?: () => void;
}

// Generate deterministic particles with varied sizes/hues
const makeParticles = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i * 2 * Math.PI) / count;
    const dist = 120 + Math.random() * 180;
    return {
      id: i,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      size: 3 + Math.random() * 6,
      hue: 25 + i * (330 / count),
      delay: i * 0.015,
      trailAngle: angle,
    };
  });

const CinematicTransition: React.FC<CinematicTransitionProps> = ({
  isActive,
  variant = 'iris',
  color = 'hsl(var(--background))',
  duration = 0.7,
  onComplete,
}) => {
  const particles = useMemo(() => makeParticles(20), []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[100] pointer-events-none"
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {/* ──── FADE ──── */}
          {variant === 'fade' && (
            <motion.div
              className="absolute inset-0"
              style={{ background: color }}
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { duration: duration * 0.45, ease: [0.22, 1, 0.36, 1] } },
                exit: { opacity: 0, transition: { duration: duration * 0.45, delay: duration * 0.25 } },
              }}
            />
          )}

          {/* ──── FADE THROUGH BLACK ──── */}
          {variant === 'fadeBlack' && (
            <>
              <motion.div
                className="absolute inset-0 bg-black"
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { duration: duration * 0.4, ease: 'easeIn' } },
                  exit: { opacity: 0, transition: { duration: duration * 0.5, ease: 'easeOut', delay: duration * 0.15 } },
                }}
              />
              {/* Vignette ring */}
              <motion.div
                className="absolute inset-0"
                style={{
                  background: 'radial-gradient(ellipse at center, transparent 20%, rgba(0,0,0,0.6) 100%)',
                }}
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { duration: duration * 0.3 } },
                  exit: { opacity: 0, transition: { duration: duration * 0.3, delay: duration * 0.3 } },
                }}
              />
            </>
          )}

          {/* ──── IRIS WIPE ──── */}
          {variant === 'iris' && (
            <motion.div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                className="absolute rounded-full"
                style={{ background: color, width: '300vmax', height: '300vmax' }}
                variants={{
                  hidden: { scale: 0, opacity: 1 },
                  visible: { scale: 1, opacity: 1, transition: { duration: duration * 0.45, ease: [0.22, 1, 0.36, 1] } },
                  exit: { scale: 0, opacity: 1, transition: { duration: duration * 0.45, ease: [0.22, 1, 0.36, 1], delay: duration * 0.15 } },
                }}
              />
              {/* Golden iris ring */}
              <motion.div
                className="absolute rounded-full"
                style={{
                  width: '300vmax', height: '300vmax',
                  border: '4px solid hsl(38 85% 55% / 0.5)',
                  boxShadow: '0 0 40px 10px hsl(38 85% 55% / 0.2), inset 0 0 40px 10px hsl(38 85% 55% / 0.1)',
                }}
                variants={{
                  hidden: { scale: 0, opacity: 0 },
                  visible: { scale: 1, opacity: 1, transition: { duration: duration * 0.5, ease: [0.22, 1, 0.36, 1] } },
                  exit: { scale: 0, opacity: 0, transition: { duration: duration * 0.4, delay: duration * 0.1 } },
                }}
              />
            </motion.div>
          )}

          {/* ──── SWEEP ──── */}
          {variant === 'sweep' && (
            <>
              <motion.div
                className="absolute inset-0"
                style={{ background: color }}
                variants={{
                  hidden: { scaleX: 0, originX: 0 },
                  visible: { scaleX: 1, transition: { duration: duration * 0.35, ease: [0.22, 1, 0.36, 1] } },
                  exit: { scaleX: 0, originX: 1, transition: { duration: duration * 0.35, delay: duration * 0.2 } },
                }}
              />
              {/* Leading edge glow */}
              <motion.div
                className="absolute top-0 bottom-0 w-2"
                style={{
                  background: 'linear-gradient(90deg, transparent, hsl(38 80% 55% / 0.6), transparent)',
                  boxShadow: '0 0 30px 8px hsl(38 80% 55% / 0.3)',
                }}
                variants={{
                  hidden: { left: '0%', opacity: 0 },
                  visible: { left: '100%', opacity: [0, 1, 1, 0], transition: { duration: duration * 0.4 } },
                  exit: { left: '0%', opacity: [0, 1, 1, 0], transition: { duration: duration * 0.4, delay: duration * 0.15 } },
                }}
              />
            </>
          )}

          {/* ──── RADIAL BURST ──── */}
          {variant === 'radial' && (
            <>
              {Array.from({ length: 8 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0"
                  style={{
                    background: color,
                    clipPath: `polygon(50% 50%, ${50 + 60 * Math.cos((i * Math.PI) / 4)}% ${50 + 60 * Math.sin((i * Math.PI) / 4)}%, ${50 + 60 * Math.cos(((i + 1) * Math.PI) / 4)}% ${50 + 60 * Math.sin(((i + 1) * Math.PI) / 4)}%)`,
                  }}
                  variants={{
                    hidden: { opacity: 0, scale: 0 },
                    visible: { opacity: 1, scale: 3, transition: { duration: duration * 0.35, delay: i * 0.025, ease: [0.22, 1, 0.36, 1] } },
                    exit: { opacity: 0, scale: 0, transition: { duration: duration * 0.25, delay: i * 0.02 } },
                  }}
                />
              ))}
            </>
          )}

          {/* ──── 3D FLIP ──── */}
          {variant === 'flip3D' && (
            <motion.div
              className="absolute inset-0"
              style={{
                background: color,
                perspective: '1200px',
                transformStyle: 'preserve-3d',
              }}
              variants={{
                hidden: { rotateY: -90, opacity: 0, scale: 0.8 },
                visible: {
                  rotateY: 0, opacity: 1, scale: 1,
                  transition: { duration: duration * 0.5, ease: [0.22, 1, 0.36, 1] },
                },
                exit: {
                  rotateY: 90, opacity: 0, scale: 0.8,
                  transition: { duration: duration * 0.45, ease: [0.55, 0, 1, 0.45], delay: duration * 0.1 },
                },
              }}
            />
          )}

          {/* ──── ZOOM THROUGH ──── */}
          {variant === 'zoom' && (
            <>
              <motion.div
                className="absolute inset-0"
                style={{ background: color }}
                variants={{
                  hidden: { scale: 5, opacity: 0, borderRadius: '50%' },
                  visible: {
                    scale: 1, opacity: 1, borderRadius: '0%',
                    transition: { duration: duration * 0.5, ease: [0.22, 1, 0.36, 1] },
                  },
                  exit: {
                    scale: 0, opacity: 0, borderRadius: '50%',
                    transition: { duration: duration * 0.45, ease: [0.55, 0, 1, 0.45], delay: duration * 0.1 },
                  },
                }}
              />
              {/* Speed lines */}
              {Array.from({ length: 6 }).map((_, i) => (
                <motion.div
                  key={`line-${i}`}
                  className="absolute"
                  style={{
                    width: '2px',
                    height: '40vh',
                    background: `linear-gradient(to bottom, transparent, hsl(${30 + i * 50} 70% 60% / 0.4), transparent)`,
                    left: `${15 + i * 14}%`,
                    top: '30%',
                    transform: `rotate(${-15 + i * 6}deg)`,
                  }}
                  variants={{
                    hidden: { scaleY: 0, opacity: 0 },
                    visible: { scaleY: 1, opacity: [0, 0.6, 0], transition: { duration: duration * 0.6, delay: i * 0.03 } },
                    exit: { opacity: 0 },
                  }}
                />
              ))}
            </>
          )}

          {/* ──── SHUTTER (camera shutter blades) ──── */}
          {variant === 'shutter' && (
            <>
              {Array.from({ length: 6 }).map((_, i) => (
                <motion.div
                  key={`blade-${i}`}
                  className="absolute"
                  style={{
                    width: '120%',
                    height: '120%',
                    background: i % 2 === 0 ? color : 'hsl(var(--background) / 0.95)',
                    left: '50%',
                    top: '50%',
                    clipPath: `polygon(50% 50%, ${50 + 55 * Math.cos((i * Math.PI) / 3)}% ${50 + 55 * Math.sin((i * Math.PI) / 3)}%, ${50 + 55 * Math.cos(((i + 1) * Math.PI) / 3)}% ${50 + 55 * Math.sin(((i + 1) * Math.PI) / 3)}%)`,
                    transformOrigin: 'center',
                    translate: '-50% -50%',
                  }}
                  variants={{
                    hidden: { rotate: -60 + i * 10, opacity: 0, scale: 0.3 },
                    visible: {
                      rotate: 0, opacity: 1, scale: 1,
                      transition: { duration: duration * 0.35, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] },
                    },
                    exit: {
                      rotate: 60 - i * 10, opacity: 0, scale: 0.3,
                      transition: { duration: duration * 0.3, delay: i * 0.03, ease: 'easeIn' },
                    },
                  }}
                />
              ))}
            </>
          )}

          {/* ──── PARTICLE BURST (shared across all variants) ──── */}
          <motion.div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { duration: 0.15 } },
              exit: { opacity: 0, transition: { duration: 0.25 } },
            }}
          >
            {particles.map((p) => (
              <React.Fragment key={p.id}>
                {/* Trail */}
                <motion.div
                  className="absolute rounded-full"
                  style={{
                    width: p.size * 0.5,
                    height: p.size * 3,
                    background: `linear-gradient(to bottom, hsl(${p.hue} 80% 65% / 0.6), transparent)`,
                    left: '50%',
                    top: '50%',
                    transformOrigin: 'center top',
                    rotate: `${(p.trailAngle * 180) / Math.PI + 90}deg`,
                  }}
                  variants={{
                    hidden: { x: 0, y: 0, scaleY: 0, opacity: 0 },
                    visible: {
                      x: p.x * 0.5,
                      y: p.y * 0.5,
                      scaleY: [0, 1.5, 0],
                      opacity: [0, 0.5, 0],
                      transition: { duration: 0.6, delay: duration * 0.25 + p.delay },
                    },
                    exit: { opacity: 0 },
                  }}
                />
                {/* Particle head */}
                <motion.div
                  className="absolute rounded-full"
                  style={{
                    width: p.size,
                    height: p.size,
                    background: `radial-gradient(circle, hsl(${p.hue} 90% 70%), hsl(${p.hue} 80% 50%))`,
                    boxShadow: `0 0 ${p.size * 2}px ${p.size * 0.5}px hsl(${p.hue} 80% 60% / 0.4)`,
                    left: '50%',
                    top: '50%',
                  }}
                  variants={{
                    hidden: { x: 0, y: 0, scale: 0, opacity: 0 },
                    visible: {
                      x: p.x,
                      y: p.y,
                      scale: [0, 1.8, 0.3, 0],
                      opacity: [0, 1, 0.8, 0],
                      transition: { duration: 0.7, delay: duration * 0.2 + p.delay, ease: [0.22, 1, 0.36, 1] },
                    },
                    exit: { opacity: 0 },
                  }}
                />
              </React.Fragment>
            ))}

            {/* Central flash */}
            <motion.div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                width: 80,
                height: 80,
                background: 'radial-gradient(circle, hsl(45 90% 80% / 0.8), transparent 70%)',
                filter: 'blur(10px)',
              }}
              variants={{
                hidden: { scale: 0, opacity: 0 },
                visible: {
                  scale: [0, 3, 0],
                  opacity: [0, 0.9, 0],
                  transition: { duration: 0.5, delay: duration * 0.2, ease: 'easeOut' },
                },
                exit: { opacity: 0 },
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CinematicTransition;
