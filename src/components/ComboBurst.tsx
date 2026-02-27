import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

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

const ComboBurst = ({ combo, show }: Props) => {
  const { language } = useLanguage();
  if (combo < 2) return null;

  const key = String(Math.min(combo, 7));
  const label = comboLabels[key]?.[language] || comboLabels['7'][language];
  const ringCount = Math.min(combo, 4);
  const isLegendary = combo >= 5;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
          className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
        >
          {/* Expanding rings */}
          {[...Array(ringCount)].map((_, i) => (
            <motion.div
              key={i}
              className={`absolute inset-0 rounded-full border-2 ${
                isLegendary ? "border-gold/30" : "border-primary/25"
              }`}
              initial={{ scale: 0, opacity: 0.8 }}
              animate={{ scale: 3 + i * 1.5, opacity: 0 }}
              transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
              style={{ width: 60, height: 60, marginLeft: -30, marginTop: -30 }}
            />
          ))}

          {/* Main text */}
          <motion.div
            className="text-center relative"
            initial={{ rotateZ: -10, y: 20 }}
            animate={{ rotateZ: [10, -5, 0], y: 0 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <motion.p
              className={`font-display font-extrabold text-4xl md:text-5xl drop-shadow-lg ${
                isLegendary ? "text-gold" : combo >= 3 ? "text-primary" : "text-accent"
              }`}
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 0.6, repeat: 2 }}
            >
              {label}
            </motion.p>
            <motion.p
              className="font-display font-bold text-lg text-muted-foreground mt-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              ×{combo} {language === 'he' ? 'קומבו!' : language === 'ar' ? 'كومبو!' : 'Combo!'}
            </motion.p>
          </motion.div>

          {/* Sparkle particles */}
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={`spark-${i}`}
              className="absolute w-1.5 h-1.5 rounded-full"
              style={{
                top: "50%", left: "50%",
                background: isLegendary ? "hsl(var(--gold))" : "hsl(var(--primary))",
              }}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{
                x: Math.cos(i * 30 * Math.PI / 180) * (60 + Math.random() * 40),
                y: Math.sin(i * 30 * Math.PI / 180) * (60 + Math.random() * 40),
                opacity: 0,
                scale: [1, 1.5, 0],
              }}
              transition={{ duration: 0.8, delay: i * 0.03, ease: "easeOut" }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ComboBurst;