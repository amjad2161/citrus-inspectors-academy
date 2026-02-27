import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { playSound } from "@/utils/sounds";

interface Props {
  combo: number;
  show: boolean;
}

const comboLabels: Record<string, { he: string; ar: string; en: string }> = {
  '2': { he: 'יפה!', ar: 'جميل!', en: 'Nice!' },
  '3': { he: 'מעולה!', ar: 'ممتاز!', en: 'Great!' },
  '4': { he: 'מדהים!', ar: 'مذهل!', en: 'Amazing!' },
  '5': { he: 'בלתי נתפס!', ar: 'لا يُصدّق!', en: 'Incredible!' },
  '6': { he: 'אגדי!', ar: 'أسطوري!', en: 'LEGENDARY!' },
  '7': { he: 'בלתי ניתן לעצירה!', ar: 'لا يمكن إيقافه!', en: 'UNSTOPPABLE!' },
};

// Special milestone emojis
const milestoneEmojis: Record<number, string[]> = {
  3: ['⚡', '🔥', '💪', '✨', '🌟', '⭐'],
  5: ['💥', '🏆', '👑', '🎯', '🌈', '💎', '🦁', '🚀'],
};

const ComboBurst = ({ combo, show }: Props) => {
  const { language } = useLanguage();
  if (combo < 2) return null;

  const key = String(Math.min(combo, 7));
  const label = comboLabels[key]?.[language] || comboLabels['7'][language];
  const isCombo3 = combo === 3;
  const isCombo5 = combo >= 5;
  const isLegendary = combo >= 5;
  const ringCount = Math.min(combo, 6);
  const particleCount = isCombo5 ? 24 : isCombo3 ? 16 : 12;
  const emojis = isCombo5 ? milestoneEmojis[5] : isCombo3 ? milestoneEmojis[3] : [];

  // Color palette per tier
  const tierColors = isCombo5
    ? ['hsl(var(--gold))', 'hsl(var(--warm-orange))', 'hsl(var(--secondary))', '#FF6B6B', '#A855F7']
    : isCombo3
    ? ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))']
    : ['hsl(var(--primary))'];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 2.5 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
          className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] pointer-events-none"
        >
          {/* Full-screen flash on milestone */}
          {(isCombo3 || isCombo5) && (
            <motion.div
              className="fixed inset-0 pointer-events-none"
              style={{
                background: isCombo5
                  ? 'radial-gradient(circle at center, hsl(var(--gold) / 0.25), transparent 70%)'
                  : 'radial-gradient(circle at center, hsl(var(--primary) / 0.2), transparent 70%)',
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.6 }}
            />
          )}

          {/* Expanding shockwave rings */}
          {[...Array(ringCount)].map((_, i) => (
            <motion.div
              key={`ring-${i}`}
              className="absolute rounded-full"
              style={{
                width: 80,
                height: 80,
                marginLeft: -40,
                marginTop: -40,
                border: `${isCombo5 ? 3 : 2}px solid`,
                borderColor: tierColors[i % tierColors.length],
                opacity: 0.6,
              }}
              initial={{ scale: 0, opacity: 0.9 }}
              animate={{ scale: 4 + i * 1.8, opacity: 0 }}
              transition={{ duration: 1.2, delay: i * 0.08, ease: "easeOut" }}
            />
          ))}

          {/* Rotating halo for ×5+ */}
          {isCombo5 && (
            <motion.div
              className="absolute"
              style={{ width: 200, height: 200, marginLeft: -100, marginTop: -100 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={`halo-${i}`}
                  className="absolute w-3 h-3 rounded-full"
                  style={{
                    background: tierColors[i % tierColors.length],
                    top: `${50 + 45 * Math.sin((i * Math.PI * 2) / 8)}%`,
                    left: `${50 + 45 * Math.cos((i * Math.PI * 2) / 8)}%`,
                    boxShadow: `0 0 12px ${tierColors[i % tierColors.length]}`,
                  }}
                  animate={{ scale: [0.8, 1.4, 0.8], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                />
              ))}
            </motion.div>
          )}

          {/* Diamond pattern for ×3 */}
          {isCombo3 && !isCombo5 && (
            <motion.div
              className="absolute"
              style={{ width: 160, height: 160, marginLeft: -80, marginTop: -80 }}
              initial={{ rotate: 0, scale: 0 }}
              animate={{ rotate: 45, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
            >
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={`diamond-${i}`}
                  className="absolute w-4 h-4 bg-primary/40 rounded-sm"
                  style={{
                    top: i < 2 ? '10%' : '80%',
                    left: i % 2 === 0 ? '10%' : '80%',
                    transform: 'rotate(45deg)',
                  }}
                  animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.6, repeat: 3, delay: i * 0.15 }}
                />
              ))}
            </motion.div>
          )}

          {/* Main combo text — 3D entrance */}
          <motion.div
            className="text-center relative"
            initial={{ rotateX: -90, y: 40, opacity: 0 }}
            animate={{ rotateX: 0, y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            style={{ perspective: 600 }}
          >
            {/* Glow backdrop */}
            <motion.div
              className="absolute inset-0 blur-2xl rounded-full -z-10"
              style={{
                background: isCombo5
                  ? 'radial-gradient(circle, hsl(var(--gold) / 0.5), transparent)'
                  : 'radial-gradient(circle, hsl(var(--primary) / 0.4), transparent)',
                width: 200, height: 100, marginLeft: -60, marginTop: -20,
              }}
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 0.8, repeat: 2 }}
            />

            <motion.p
              className={`font-display font-extrabold drop-shadow-lg ${
                isCombo5
                  ? "text-5xl md:text-7xl"
                  : isCombo3
                  ? "text-4xl md:text-6xl"
                  : "text-4xl md:text-5xl"
              }`}
              style={{
                background: isCombo5
                  ? 'linear-gradient(135deg, hsl(var(--gold)), hsl(var(--warm-orange)), #FF6B6B, hsl(var(--gold)))'
                  : isCombo3
                  ? 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)), hsl(var(--accent)))'
                  : 'hsl(var(--primary))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: isCombo3 || isCombo5 ? 'transparent' : undefined,
                backgroundSize: '200% 200%',
                textShadow: isCombo5
                  ? '0 0 30px hsl(var(--gold) / 0.5), 0 4px 8px rgba(0,0,0,0.3)'
                  : '0 4px 8px rgba(0,0,0,0.2)',
              }}
              animate={isCombo5
                ? { scale: [1, 1.2, 0.95, 1.1, 1], backgroundPosition: ['0% 0%', '100% 100%'] }
                : { scale: [1, 1.15, 1] }
              }
              transition={{ duration: isCombo5 ? 0.8 : 0.6, repeat: isCombo5 ? 2 : 1 }}
            >
              {label}
            </motion.p>

            {/* Combo multiplier badge */}
            <motion.div
              className={`inline-flex items-center gap-1.5 mt-2 px-5 py-1.5 rounded-full font-display font-bold ${
                isCombo5
                  ? 'bg-gradient-to-r from-gold/30 to-warm-orange/30 text-gold text-xl'
                  : isCombo3
                  ? 'bg-primary/20 text-primary text-lg'
                  : 'bg-muted text-muted-foreground text-base'
              }`}
              initial={{ y: 20, opacity: 0, scale: 0.5 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 400 }}
            >
              <motion.span
                animate={isCombo5 ? { rotate: [0, 360] } : {}}
                transition={{ duration: 1, repeat: 1 }}
              >
                {isCombo5 ? '👑' : isCombo3 ? '⚡' : '🔥'}
              </motion.span>
              ×{combo}
              <span className="text-sm">
                {language === 'he' ? 'קומבו!' : language === 'ar' ? 'كومبو!' : 'Combo!'}
              </span>
            </motion.div>
          </motion.div>

          {/* Emoji explosion (milestones only) */}
          {emojis.length > 0 && emojis.map((emoji, i) => {
            const angle = (i / emojis.length) * 360;
            const radius = 80 + Math.random() * 60;
            return (
              <motion.div
                key={`emoji-${i}`}
                className="absolute text-2xl md:text-3xl"
                style={{ top: '50%', left: '50%' }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
                animate={{
                  x: Math.cos((angle * Math.PI) / 180) * radius,
                  y: Math.sin((angle * Math.PI) / 180) * radius,
                  opacity: [1, 1, 0],
                  scale: [0, 1.3, 0.5],
                  rotate: [0, Math.random() > 0.5 ? 180 : -180],
                }}
                transition={{ duration: 1, delay: i * 0.05, ease: "easeOut" }}
              >
                {emoji}
              </motion.div>
            );
          })}

          {/* Sparkle particles — more, with trail effect */}
          {[...Array(particleCount)].map((_, i) => {
            const angle = (i / particleCount) * 360;
            const dist = 70 + Math.random() * 70;
            const color = tierColors[i % tierColors.length];
            const size = isCombo5 ? 3 + Math.random() * 3 : 2 + Math.random() * 2;
            return (
              <motion.div
                key={`spark-${i}`}
                className="absolute rounded-full"
                style={{
                  top: "50%", left: "50%",
                  width: size, height: size,
                  background: color,
                  boxShadow: `0 0 ${isCombo5 ? 8 : 4}px ${color}`,
                }}
                initial={{ x: 0, y: 0, opacity: 1 }}
                animate={{
                  x: Math.cos((angle * Math.PI) / 180) * dist,
                  y: Math.sin((angle * Math.PI) / 180) * dist,
                  opacity: [1, 0.8, 0],
                  scale: [1, 1.8, 0],
                }}
                transition={{ duration: 0.9, delay: i * 0.02, ease: "easeOut" }}
              />
            );
          })}

          {/* Star trails for ×5+ */}
          {isCombo5 && [...Array(6)].map((_, i) => (
            <motion.div
              key={`star-${i}`}
              className="absolute text-xl"
              style={{ top: '50%', left: '50%' }}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{
                x: [0, Math.cos((i * 60 * Math.PI) / 180) * 120],
                y: [0, Math.sin((i * 60 * Math.PI) / 180) * 120 - 40],
                opacity: [0, 1, 1, 0],
                scale: [0.5, 1.2, 0.8, 0],
              }}
              transition={{ duration: 1.2, delay: 0.2 + i * 0.08 }}
            >
              ⭐
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ComboBurst;
