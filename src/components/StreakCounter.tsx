import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { getStreakMultiplier } from "@/contexts/GameContext";

interface Props {
  streak: number;
  bestStreak: number;
}

const streakEmojis = ["", "🔥", "🔥🔥", "🔥🔥🔥", "💥", "⚡", "🌟", "👑", "🏆"];

const StreakCounter = ({ streak, bestStreak }: Props) => {
  const { language } = useLanguage();
  const emoji = streakEmojis[Math.min(streak, streakEmojis.length - 1)] || "🏆";
  const isHot = streak >= 3;
  const isOnFire = streak >= 5;
  const isLegendary = streak >= 7;
  const multiplier = getStreakMultiplier(streak);

  const multiplierLabel = language === 'he' ? 'מכפיל' : language === 'ar' ? 'مضاعف' : 'Multiplier';

  return (
    <div className="flex items-center gap-3">
      <AnimatePresence mode="wait">
        {streak > 0 && (
          <motion.div
            key={streak}
            initial={{ scale: 0, rotate: -30, y: 20 }}
            animate={{ scale: 1, rotate: 0, y: 0 }}
            exit={{ scale: 0, rotate: 30, y: -20 }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-display font-bold text-sm relative overflow-hidden ${
              isLegendary ? "bg-gradient-to-r from-gold/25 to-warm-orange/25 text-gold shadow-lg" :
              isOnFire ? "bg-gradient-to-r from-warm-orange/20 to-destructive/20 text-warm-orange shadow-md" :
              isHot ? "bg-destructive/15 text-destructive" : "bg-primary/15 text-primary"
            }`}
          >
            {isOnFire && (
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: isLegendary
                    ? "radial-gradient(circle, hsl(var(--gold) / 0.15), transparent)"
                    : "radial-gradient(circle, hsl(var(--warm-orange) / 0.1), transparent)",
                }}
                animate={{ opacity: [0.3, 0.7, 0.3], scale: [1, 1.05, 1] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              />
            )}

            <motion.span
              className="relative z-10"
              animate={isHot ? { scale: [1, 1.2, 1], rotate: [0, -5, 5, 0] } : {}}
              transition={{ duration: 0.8, repeat: Infinity }}
            >
              {emoji}
            </motion.span>

            <motion.span
              className="relative z-10 tabular-nums"
              animate={isLegendary ? { color: ["hsl(var(--gold))", "hsl(var(--warm-orange))", "hsl(var(--gold))"] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
            >
              ×{streak}
            </motion.span>

            {isLegendary && (
              <>
                {[...Array(4)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 rounded-full bg-gold"
                    animate={{
                      x: [0, Math.cos(i * Math.PI / 2) * 25],
                      y: [0, Math.sin(i * Math.PI / 2) * 12],
                      opacity: [1, 0], scale: [1, 0],
                    }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                    style={{ top: "50%", left: "50%" }}
                  />
                ))}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active multiplier badge */}
      <AnimatePresence>
        {multiplier > 1 && (
          <motion.div
            key={`mult-${multiplier}`}
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 20 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full font-display font-extrabold text-sm relative overflow-hidden ${
              multiplier >= 4 ? "bg-gradient-to-r from-gold/30 to-warm-orange/30 text-gold shadow-lg shadow-gold/20" :
              multiplier >= 3 ? "bg-gradient-to-r from-warm-orange/25 to-destructive/25 text-warm-orange shadow-md" :
              "bg-primary/20 text-primary"
            }`}
          >
            {/* Pulsing glow */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: multiplier >= 4
                  ? "radial-gradient(circle, hsl(var(--gold) / 0.2), transparent)"
                  : multiplier >= 3
                  ? "radial-gradient(circle, hsl(var(--warm-orange) / 0.15), transparent)"
                  : "radial-gradient(circle, hsl(var(--primary) / 0.1), transparent)",
              }}
              animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.1, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />

            <motion.span
              className="relative z-10"
              animate={multiplier >= 3 ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 0.6, repeat: Infinity }}
            >
              {multiplier >= 4 ? '⚡' : multiplier >= 3 ? '🔥' : '✨'}
            </motion.span>
            <motion.span
              className="relative z-10 tabular-nums text-base"
              animate={multiplier >= 4 ? { 
                scale: [1, 1.15, 1],
              } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              ×{multiplier}
            </motion.span>
            <span className="relative z-10 text-[10px] opacity-70">{multiplierLabel}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {bestStreak > 0 && (
        <motion.div
          className="text-xs text-muted-foreground font-display flex items-center gap-1 bg-muted/40 px-2 py-0.5 rounded-full"
          whileHover={{ scale: 1.1 }}
        >
          🏅 {bestStreak}
        </motion.div>
      )}
    </div>
  );
};

export default StreakCounter;
