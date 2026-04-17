import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame } from '@/contexts/GameContext';
import { Award, Star, Trophy, Medal, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Confetti } from './Confetti';
import citrusCharacters from '@/assets/citrus-characters.png';
import { playSound } from '@/utils/sounds';

interface CertificateProps {
  playerName?: string;
  onClose: () => void;
}

export function Certificate({ playerName = '', onClose }: CertificateProps) {
  const { t, language } = useLanguage();
  const { score, correctAnswers, questionsPerRound } = useGame();
  const [showConfetti, setShowConfetti] = useState(false);
  const [starsRevealed, setStarsRevealed] = useState(0);

  const getLevel = () => {
    const percentage = (correctAnswers / questionsPerRound) * 100;
    if (percentage >= 90) return 'master';
    if (percentage >= 70) return 'expert';
    if (percentage >= 50) return 'advanced';
    return 'beginner';
  };

  const level = getLevel();
  const levelConfig = {
    beginner: { 
      color: '#32CD32', 
      gradient: 'linear-gradient(135deg, #32CD32 0%, #7CFC00 100%)',
      icon: <Medal className="w-10 h-10" />,
      stars: 1,
    },
    advanced: { 
      color: '#FF8C00', 
      gradient: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)',
      icon: <Trophy className="w-10 h-10" />,
      stars: 2,
    },
    expert: { 
      color: '#FF6B6B', 
      gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
      icon: <Award className="w-10 h-10" />,
      stars: 3,
    },
    master: { 
      color: '#9B59B6', 
      gradient: 'linear-gradient(135deg, #9B59B6 0%, #A569BD 100%)',
      icon: <Sparkles className="w-10 h-10" />,
      stars: 4,
    },
  };

  const config = levelConfig[level];

  useEffect(() => {
    // Trigger celebration sequence
    const t1 = setTimeout(() => setShowConfetti(true), 400);
    const starTimers = Array.from({ length: config.stars }, (_, i) =>
      setTimeout(() => {
        setStarsRevealed(i + 1);
        try { playSound('xpGain'); } catch { /* expected to fail silently */ }
      }, 800 + i * 350)
    );
    try { playSound('complete'); } catch { /* expected to fail silently */ }
    return () => { clearTimeout(t1); starTimers.forEach(clearTimeout); };
  }, [config.stars]);

  return (
    <>
      {/* Fireworks + Confetti */}
      <Confetti isActive={showConfetti} pieceCount={100} showFireworks={true} duration={6000} />

      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {/* Backdrop with radial glow */}
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.75) 100%)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          onClick={onClose}
        />

        {/* Certificate card */}
        <motion.div 
          className="relative bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 rounded-3xl p-8 md:p-12 max-w-lg w-full shadow-2xl"
          initial={{ scale: 0.3, y: 100, rotateX: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, rotateX: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
        >
          {/* Animated glow ring */}
          <motion.div
            className="absolute inset-0 rounded-3xl pointer-events-none"
            style={{
              boxShadow: `0 0 60px ${config.color}40, inset 0 0 30px ${config.color}10`,
            }}
            animate={{
              boxShadow: [
                `0 0 30px ${config.color}20, inset 0 0 15px ${config.color}08`,
                `0 0 80px ${config.color}50, inset 0 0 40px ${config.color}15`,
                `0 0 30px ${config.color}20, inset 0 0 15px ${config.color}08`,
              ],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Decorative golden border */}
          <div 
            className="absolute inset-3 rounded-2xl border-4"
            style={{ 
              borderColor: config.color,
              boxShadow: `inset 0 0 20px ${config.color}20`,
            }}
          />

          {/* Corner citrus decorations with bounce */}
          {[
            { emoji: '🍊', pos: '-top-6 -left-6', rotate: -12 },
            { emoji: '🍋', pos: '-top-6 -right-6', rotate: 12 },
            { emoji: '🍈', pos: '-bottom-6 -left-6', rotate: 12 },
            { emoji: '🍊', pos: '-bottom-6 -right-6', rotate: -12 },
          ].map((dec, i) => (
            <motion.div
              key={i}
              className={`absolute ${dec.pos} text-5xl`}
              initial={{ scale: 0, rotate: dec.rotate * 3 }}
              animate={{ scale: 1, rotate: dec.rotate }}
              transition={{ type: 'spring', stiffness: 400, damping: 10, delay: 0.5 + i * 0.1 }}
            >
              {dec.emoji}
            </motion.div>
          ))}

          {/* Content */}
          <div className="relative text-center">
            {/* Citrus characters with entrance */}
            <motion.img 
              src={citrusCharacters} 
              alt="Citrus Friends" 
              className="w-40 mx-auto mb-4 drop-shadow-lg"
              style={{ mixBlendMode: 'multiply' }}
              initial={{ y: -30, opacity: 0, scale: 0.6 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 180, delay: 0.4 }}
            />

            {/* Award Icon with pulse */}
            <motion.div 
              className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center text-white shadow-2xl"
              style={{
                background: config.gradient,
                boxShadow: `0 10px 40px -10px ${config.color}80`,
              }}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 250, damping: 12, delay: 0.6 }}
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
              >
                {config.icon}
              </motion.div>
            </motion.div>

            {/* Stars with sequential reveal */}
            <div className="flex justify-center gap-2 mb-4">
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, rotate: -90, opacity: 0 }}
                  animate={i < starsRevealed ? {
                    scale: [0, 1.4, 1],
                    rotate: [180, 0],
                    opacity: 1,
                  } : { scale: 0.75, opacity: 0.3 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                >
                  <Star 
                    className={`w-8 h-8 ${
                      i < config.stars 
                        ? 'text-yellow-400 fill-yellow-400' 
                        : 'text-gray-300'
                    }`}
                    style={{ 
                      filter: i < starsRevealed ? 'drop-shadow(0 2px 8px rgba(251, 191, 36, 0.6))' : 'none',
                    }}
                  />
                </motion.div>
              ))}
            </div>

            {/* Title with typewriter feel */}
            <motion.h2
              className="text-2xl md:text-3xl font-bold mb-2 text-foreground"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              {t('certificateTitle')}
            </motion.h2>

            <motion.p
              className="text-xl text-muted-foreground mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              {playerName || t('inspector')}
            </motion.p>

            {/* Level Badge */}
            <motion.div 
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full text-xl font-bold text-white mb-6 shadow-lg"
              style={{ background: config.gradient }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 1.2 }}
              whileHover={{ scale: 1.05 }}
            >
              {config.icon}
              {t(level)}
            </motion.div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 gap-4 mb-8"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4 }}
            >
              <div 
                className="rounded-2xl p-4 shadow-inner"
                style={{ background: 'linear-gradient(135deg, #FF8C0015 0%, #FFB34715 100%)' }}
              >
                <motion.div
                  className="text-3xl font-bold text-primary"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.6 }}
                >
                  {score}
                </motion.div>
                <div className="text-sm text-muted-foreground font-medium">{t('score')}</div>
              </div>
              <div 
                className="rounded-2xl p-4 shadow-inner"
                style={{ background: 'linear-gradient(135deg, #32CD3215 0%, #7CFC0015 100%)' }}
              >
                <motion.div
                  className="text-3xl font-bold text-accent"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.6 }}
                >
                  {correctAnswers}/{questionsPerRound}
                </motion.div>
                <div className="text-sm text-muted-foreground font-medium">{t('correct')}</div>
              </div>
            </motion.div>

            {/* Action Button */}
            <motion.button
              onClick={onClose}
              className="w-full py-4 rounded-2xl font-bold text-lg text-white shadow-lg transition-all"
              style={{
                background: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)',
                boxShadow: '0 8px 30px -8px rgba(255, 140, 0, 0.5)',
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8 }}
              whileHover={{ scale: 1.03, boxShadow: '0 12px 40px -8px rgba(255, 140, 0, 0.7)' }}
              whileTap={{ scale: 0.97 }}
            >
              {t('home')} 🏠
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}
