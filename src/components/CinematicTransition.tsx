import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CinematicTransitionProps {
  isActive: boolean;
  variant?: 'fade' | 'iris' | 'sweep' | 'radial';
  color?: string;
  duration?: number;
  onComplete?: () => void;
}

/**
 * Full-screen cinematic transition overlay.
 * Variants:
 *  - fade: classic fade-through-black
 *  - iris: circular iris wipe (Disney classic)
 *  - sweep: horizontal curtain sweep
 *  - radial: radial burst from center
 */
const CinematicTransition: React.FC<CinematicTransitionProps> = ({
  isActive,
  variant = 'iris',
  color = 'hsl(var(--background))',
  duration = 0.6,
  onComplete,
}) => {
  return (
    <AnimatePresence onExitComplete={onComplete}>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[100] pointer-events-none"
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {variant === 'fade' && (
            <motion.div
              className="absolute inset-0"
              style={{ background: color }}
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { duration: duration * 0.5 } },
                exit: { opacity: 0, transition: { duration: duration * 0.5, delay: duration * 0.3 } },
              }}
            />
          )}

          {variant === 'iris' && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'transparent' }}
            >
              <motion.div
                className="absolute rounded-full"
                style={{
                  background: color,
                  width: '300vmax',
                  height: '300vmax',
                }}
                variants={{
                  hidden: { scale: 0, opacity: 1 },
                  visible: { 
                    scale: 1, 
                    opacity: 1,
                    transition: { duration: duration * 0.5, ease: [0.4, 0, 0.2, 1] } 
                  },
                  exit: { 
                    scale: 0, 
                    opacity: 1,
                    transition: { duration: duration * 0.5, ease: [0.4, 0, 0.2, 1], delay: duration * 0.2 } 
                  },
                }}
              />
            </motion.div>
          )}

          {variant === 'sweep' && (
            <motion.div
              className="absolute inset-0"
              style={{ background: color }}
              variants={{
                hidden: { scaleX: 0, originX: 0 },
                visible: { scaleX: 1, transition: { duration: duration * 0.4, ease: 'easeInOut' } },
                exit: { scaleX: 0, originX: 1, transition: { duration: duration * 0.4, delay: duration * 0.2 } },
              }}
            />
          )}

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
                    visible: { 
                      opacity: 1, 
                      scale: 3,
                      transition: { duration: duration * 0.4, delay: i * 0.03, ease: 'easeOut' } 
                    },
                    exit: { 
                      opacity: 0, 
                      scale: 0,
                      transition: { duration: duration * 0.3, delay: i * 0.02 } 
                    },
                  }}
                />
              ))}
            </>
          )}

          {/* Particle burst overlay */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { duration: 0.2 } },
              exit: { opacity: 0, transition: { duration: 0.3 } },
            }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={`particle-${i}`}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  background: `hsl(${30 + i * 20}, 80%, 60%)`,
                  left: '50%',
                  top: '50%',
                }}
                variants={{
                  hidden: { x: 0, y: 0, scale: 0, opacity: 0 },
                  visible: {
                    x: Math.cos((i * 2 * Math.PI) / 12) * 200,
                    y: Math.sin((i * 2 * Math.PI) / 12) * 200,
                    scale: [0, 1.5, 0],
                    opacity: [0, 1, 0],
                    transition: { duration: 0.8, delay: duration * 0.3 + i * 0.02 },
                  },
                  exit: { opacity: 0 },
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CinematicTransition;
