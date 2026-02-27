import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { playSound } from "@/utils/sounds";

interface Props {
  seconds: number;
  running: boolean;
  onTimeUp: () => void;
  showWarningAt?: number;
  soundEnabled?: boolean;
}

const OrchardGameTimer = ({ seconds, running, onTimeUp, showWarningAt = 5, soundEnabled = true }: Props) => {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const isWarning = timeLeft <= showWarningAt;
  const isCritical = timeLeft <= 3;
  const pct = (timeLeft / seconds) * 100;

  useEffect(() => { setTimeLeft(seconds); }, [seconds]);

  useEffect(() => {
    if (!running || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        const next = prev - 1;
        if (next <= showWarningAt && next > 0 && soundEnabled) playSound('timerTick');
        if (next === 0) {
          if (soundEnabled) playSound('incorrect');
          onTimeUp();
        }
        return Math.max(0, next);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running, timeLeft, onTimeUp, showWarningAt, soundEnabled]);

  return (
    <div className="relative">
      <div className="flex items-center gap-3">
        <motion.div
          animate={
            isCritical ? { scale: [1, 1.3, 1], rotate: [0, -3, 3, 0] } :
            isWarning ? { scale: [1, 1.15, 1] } : {}
          }
          transition={{ duration: 0.5, repeat: Infinity }}
          className={`text-2xl font-display font-bold tabular-nums min-w-[70px] text-center ${
            isCritical ? "text-destructive" : isWarning ? "text-warm-orange" : "text-foreground"
          }`}
        >
          ⏱️ {timeLeft}s
        </motion.div>

        <div className="flex-1 h-3.5 rounded-full overflow-hidden bg-muted relative">
          <motion.div
            className={`h-full rounded-full transition-colors duration-500 relative ${
              isCritical ? "bg-destructive" : isWarning ? "bg-warm-orange" : pct > 50 ? "bg-success" : "bg-primary"
            }`}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
            />
          </motion.div>

          {isWarning && (
            <motion.div
              className={`absolute inset-0 rounded-full border-2 ${
                isCritical ? "border-destructive/40" : "border-warm-orange/30"
              }`}
              animate={{ opacity: [0, 0.6, 0], scale: [1, 1.03, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          )}
        </div>
      </div>

      {isCritical && (
        <motion.div
          className="absolute inset-0 rounded-xl bg-destructive/5 pointer-events-none"
          animate={{ opacity: [0, 0.3, 0] }}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
      )}
    </div>
  );
};

export default OrchardGameTimer;