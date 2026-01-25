import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

interface FloatingFruit {
  id: number;
  emoji: string;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  rotation: number;
}

interface Sparkle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

interface Bubble {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
}

export function FloatingElements() {
  const fruits: FloatingFruit[] = useMemo(() => {
    const emojis = ['🍊', '🍋', '🍈', '🍊', '🍋'];
    return Array.from({ length: 8 }, (_, i) => ({
      id: i,
      emoji: emojis[i % emojis.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 24 + Math.random() * 32,
      duration: 15 + Math.random() * 10,
      delay: Math.random() * 5,
      rotation: Math.random() * 360,
    }));
  }, []);

  const sparkles: Sparkle[] = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 4 + Math.random() * 8,
      duration: 2 + Math.random() * 3,
      delay: Math.random() * 5,
    }));
  }, []);

  const bubbles: Bubble[] = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: 8 + Math.random() * 24,
      duration: 8 + Math.random() * 12,
      delay: Math.random() * 8,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Floating Fruits */}
      {fruits.map((fruit) => (
        <motion.div
          key={`fruit-${fruit.id}`}
          className="absolute select-none"
          style={{
            left: `${fruit.x}%`,
            top: `${fruit.y}%`,
            fontSize: fruit.size,
          }}
          animate={{
            y: [0, -30, 0, 20, 0],
            x: [0, 15, -10, 5, 0],
            rotate: [fruit.rotation, fruit.rotation + 20, fruit.rotation - 10, fruit.rotation],
            scale: [1, 1.1, 0.95, 1.05, 1],
          }}
          transition={{
            duration: fruit.duration,
            repeat: Infinity,
            delay: fruit.delay,
            ease: "easeInOut",
          }}
        >
          <span className="opacity-30 drop-shadow-lg filter blur-[0.5px]">
            {fruit.emoji}
          </span>
        </motion.div>
      ))}

      {/* Sparkles */}
      {sparkles.map((sparkle) => (
        <motion.div
          key={`sparkle-${sparkle.id}`}
          className="absolute rounded-full"
          style={{
            left: `${sparkle.x}%`,
            top: `${sparkle.y}%`,
            width: sparkle.size,
            height: sparkle.size,
            background: 'radial-gradient(circle, rgba(255,215,0,0.8) 0%, rgba(255,165,0,0.4) 50%, transparent 100%)',
          }}
          animate={{
            opacity: [0, 1, 0.5, 1, 0],
            scale: [0.5, 1.2, 0.8, 1.1, 0.5],
          }}
          transition={{
            duration: sparkle.duration,
            repeat: Infinity,
            delay: sparkle.delay,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Rising Bubbles */}
      {bubbles.map((bubble) => (
        <motion.div
          key={`bubble-${bubble.id}`}
          className="absolute rounded-full"
          style={{
            left: `${bubble.x}%`,
            bottom: -50,
            width: bubble.size,
            height: bubble.size,
            background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6) 0%, rgba(255,200,100,0.2) 50%, transparent 100%)',
            border: '1px solid rgba(255,165,0,0.2)',
          }}
          animate={{
            y: [-50, -window.innerHeight - 100],
            x: [0, Math.sin(bubble.id) * 50, 0],
            opacity: [0, 0.6, 0.4, 0],
          }}
          transition={{
            duration: bubble.duration,
            repeat: Infinity,
            delay: bubble.delay,
            ease: "linear",
          }}
        />
      ))}

      {/* Organic Wave Shapes */}
      <svg
        className="absolute bottom-0 left-0 w-full h-40 opacity-20"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <motion.path
          fill="url(#waveGradient1)"
          animate={{
            d: [
              "M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,138.7C672,128,768,160,864,181.3C960,203,1056,213,1152,202.7C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z",
              "M0,192L48,181.3C96,171,192,149,288,160C384,171,480,213,576,224C672,235,768,213,864,192C960,171,1056,149,1152,160C1248,171,1344,213,1392,234.7L1440,256L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z",
            ],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
        />
        <defs>
          <linearGradient id="waveGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(28, 100%, 55%)" />
            <stop offset="50%" stopColor="hsl(48, 100%, 60%)" />
            <stop offset="100%" stopColor="hsl(85, 70%, 45%)" />
          </linearGradient>
        </defs>
      </svg>

      <svg
        className="absolute bottom-0 left-0 w-full h-32 opacity-15"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <motion.path
          fill="url(#waveGradient2)"
          animate={{
            d: [
              "M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,197.3C672,192,768,160,864,165.3C960,171,1056,213,1152,224C1248,235,1344,213,1392,202.7L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z",
              "M0,256L48,240C96,224,192,192,288,186.7C384,181,480,203,576,213.3C672,224,768,224,864,208C960,192,1056,160,1152,165.3C1248,171,1344,213,1392,234.7L1440,256L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z",
            ],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
            delay: 1,
          }}
        />
        <defs>
          <linearGradient id="waveGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(48, 100%, 60%)" />
            <stop offset="100%" stopColor="hsl(28, 100%, 55%)" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
