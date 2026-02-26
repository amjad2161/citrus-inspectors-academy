import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, initAudio } from '@/utils/sounds';
import { ProduceImage } from '@/components/ProduceImage';
import { Heart, Zap, Shield, Crown, Sparkles, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import citrusBoss from '@/assets/citrus-boss.png';

interface BossState {
  maxHealth: number;
  currentHealth: number;
  isHit: boolean;
  isDefeated: boolean;
  phase: 1 | 2 | 3;
}

interface Segment {
  id: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
}

const translations = {
  bossTitle: { he: 'מלך ההדרים הרשע!', ar: 'ملك الحمضيات الشرير!', en: 'The Evil Citrus King!' },
  classVsBoss: { he: 'הכיתה נגד הבוס', ar: 'الفصل ضد البوس', en: 'Class vs. Boss' },
  bossHealth: { he: 'בריאות הבוס', ar: 'صحة البوس', en: 'Boss Health' },
  answerToAttack: { he: 'ענו נכון כדי לתקוף!', ar: 'أجب بشكل صحيح للهجوم!', en: 'Answer correctly to attack!' },
  bossDefeated: { he: 'ניצחתם את הבוס!', ar: 'هزمتم البوس!', en: 'You defeated the Boss!' },
  bossWins: { he: 'הבוס ניצח...', ar: 'فاز البوس...', en: 'The Boss wins...' },
  playAgain: { he: 'שחקו שוב', ar: 'العب مرة أخرى', en: 'Play Again' },
  phase: { he: 'שלב', ar: 'مرحلة', en: 'Phase' },
  damage: { he: 'נזק!', ar: 'ضرر!', en: 'Damage!' },
  criticalHit: { he: 'מכה קריטית!', ar: 'ضربة حاسمة!', en: 'Critical Hit!' },
};

export function BossModeGame() {
  const { 
    addScore, 
    incrementStreak, 
    resetStreak, 
    streak,
    shuffleArray,
    soundEnabled,
    defeatBoss,
    discoverProduce,
  } = useGame();
  const { t, language } = useLanguage();

  const [boss, setBoss] = useState<BossState>({
    maxHealth: 100,
    currentHealth: 100,
    isHit: false,
    isDefeated: false,
    phase: 1,
  });

  const [currentFruit, setCurrentFruit] = useState<Fruit | null>(null);
  const [options, setOptions] = useState<Fruit[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [damageText, setDamageText] = useState<{ value: number; critical: boolean } | null>(null);
  const [shakeScreen, setShakeScreen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);

  const generateQuestion = useCallback(() => {
    const correctFruit = fruits[Math.floor(Math.random() * fruits.length)];
    const wrongOptions = shuffleArray(fruits.filter(f => f.id !== correctFruit.id)).slice(0, 3);
    const allOptions = shuffleArray([correctFruit, ...wrongOptions]);
    
    setCurrentFruit(correctFruit);
    setOptions(allOptions);
    setSelectedOption(null);
    setIsAnswered(false);
  }, [shuffleArray]);

  useEffect(() => {
    generateQuestion();
    initAudio();
  }, []);

  const createExplosion = (damage: number) => {
    const colors = ['#FF8C00', '#FFE135', '#32CD32', '#FF6B6B', '#FFB347'];
    const newSegments: Segment[] = [];
    const segmentCount = damage >= 20 ? 12 : 8;
    
    for (let i = 0; i < segmentCount; i++) {
      newSegments.push({
        id: Date.now() + i,
        x: 50 + (Math.random() - 0.5) * 60,
        y: 30 + (Math.random() - 0.5) * 40,
        rotation: Math.random() * 360,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    setSegments(newSegments);
    setTimeout(() => setSegments([]), 1000);
  };

  const handleSelect = (fruitId: string) => {
    if (isAnswered || boss.isDefeated) return;
    
    setSelectedOption(fruitId);
    setIsAnswered(true);
    
    const correct = fruitId === currentFruit?.id;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      if (soundEnabled) playSound('correct');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);
      
      // Calculate damage with streak bonus
      const baseDamage = 10;
      const critical = streak >= 3 && Math.random() > 0.5;
      const streakBonus = Math.floor(streak * 2);
      const damage = critical ? (baseDamage + streakBonus) * 2 : baseDamage + streakBonus;
      
      // Show damage text
      setDamageText({ value: damage, critical });
      setTimeout(() => setDamageText(null), 1500);
      
      // Shake screen
      setShakeScreen(true);
      setTimeout(() => setShakeScreen(false), 300);
      
      // Damage boss
      setBoss(prev => {
        const newHealth = Math.max(0, prev.currentHealth - damage);
        const newPhase = newHealth <= 33 ? 3 : newHealth <= 66 ? 2 : 1;
        return {
          ...prev,
          currentHealth: newHealth,
          isHit: true,
          isDefeated: newHealth <= 0,
          phase: newPhase,
        };
      });
      
      // Create explosion
      createExplosion(damage);
      
      // Reset hit animation
      setTimeout(() => setBoss(prev => ({ ...prev, isHit: false })), 300);
      
      addScore(damage);
      incrementStreak();
      if (currentFruit) discoverProduce(currentFruit.id);
      
      // Check if boss defeated
      if (boss.currentHealth - damage <= 0) {
        if (soundEnabled) playSound('complete');
        setShowConfetti(true);
        defeatBoss();
      }
    } else {
      if (soundEnabled) playSound('incorrect');
      resetStreak();
      setShowWrong(true);
      setTimeout(() => setShowWrong(false), 500);
    }
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    if (!boss.isDefeated) {
      setTimeout(() => generateQuestion(), 300);
    }
  };

  const handlePlayAgain = () => {
    setBoss({
      maxHealth: 100,
      currentHealth: 100,
      isHit: false,
      isDefeated: false,
      phase: 1,
    });
    setShowConfetti(false);
    generateQuestion();
  };

  const getOptionClass = (fruitId: string) => {
    if (!isAnswered) {
      return selectedOption === fruitId ? 'ring-4 ring-primary' : '';
    }
    if (fruitId === currentFruit?.id) {
      return 'ring-4 ring-correct bg-correct/20';
    }
    if (fruitId === selectedOption && fruitId !== currentFruit?.id) {
      return 'ring-4 ring-incorrect bg-incorrect/20';
    }
    return 'opacity-50';
  };

  const healthPercentage = (boss.currentHealth / boss.maxHealth) * 100;
  const healthColor = healthPercentage > 66 ? '#32CD32' : healthPercentage > 33 ? '#FFE135' : '#FF6B6B';

  return (
    <div className={`flex flex-col items-center gap-6 p-4 md:p-8 ${shakeScreen ? 'animate-shake' : ''}`}>
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Crown className="w-8 h-8 text-yellow-500" />
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            {translations.bossTitle[language]}
          </h2>
          <Crown className="w-8 h-8 text-yellow-500" />
        </div>
        <p className="text-muted-foreground flex items-center justify-center gap-2">
          <Shield className="w-5 h-5" />
          {translations.classVsBoss[language]}
          <Shield className="w-5 h-5" />
        </p>
      </div>

      {/* Boss Area */}
      <div className="relative w-full max-w-md">
        {/* Health Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium flex items-center gap-1">
              <Heart className="w-4 h-4 text-red-500" fill="currentColor" />
              {translations.bossHealth[language]}
            </span>
            <span className="text-sm font-bold" style={{ color: healthColor }}>
              {boss.currentHealth}/{boss.maxHealth}
            </span>
          </div>
          <div className="h-6 bg-muted rounded-full overflow-hidden shadow-inner relative">
            <div 
              className="h-full rounded-full transition-all duration-500 relative overflow-hidden"
              style={{ 
                width: `${healthPercentage}%`,
                background: `linear-gradient(90deg, ${healthColor} 0%, ${healthColor}CC 100%)`,
                boxShadow: `0 0 20px ${healthColor}50`,
              }}
            >
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
            </div>
            {/* Phase indicators */}
            <div className="absolute top-0 left-1/3 w-px h-full bg-black/20" />
            <div className="absolute top-0 left-2/3 w-px h-full bg-black/20" />
          </div>
          <div className="flex justify-between mt-1 text-xs text-muted-foreground">
            <span>{translations.phase[language]} 3</span>
            <span>{translations.phase[language]} 2</span>
            <span>{translations.phase[language]} 1</span>
          </div>
        </div>

        {/* Boss Character */}
        <div className="relative flex justify-center">
          <div 
            className={`
              relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center
              transition-all duration-300
              ${boss.isHit ? 'scale-90 brightness-150' : 'scale-100'}
              ${boss.isDefeated ? 'grayscale opacity-50' : ''}
              ${boss.phase === 3 && !boss.isDefeated ? 'animate-pulse' : ''}
            `}
          >
            {/* Boss Image */}
            <img 
              src={citrusBoss} 
              alt="Citrus Boss" 
              className={`
                w-full h-full object-contain drop-shadow-2xl
                ${boss.isHit ? 'animate-shake' : ''}
              `}
              style={{
                filter: boss.phase === 3 
                  ? 'hue-rotate(-20deg) saturate(1.3)' 
                  : boss.phase === 2 
                    ? 'saturate(1.1)'
                    : 'none',
              }}
            />
            
            {/* Damage glow effect */}
            {boss.isHit && (
              <div 
                className="absolute inset-0 rounded-full animate-ping"
                style={{
                  background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%)',
                }}
              />
            )}

            {/* Damage text popup */}
            {damageText && (
              <div 
                className={`
                  absolute -top-8 left-1/2 -translate-x-1/2 
                  text-3xl font-black animate-bounce-in
                  ${damageText.critical ? 'text-red-500 scale-150' : 'text-yellow-500'}
                `}
                style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}
              >
                -{damageText.value}
                {damageText.critical && (
                  <span className="block text-sm">{translations.criticalHit[language]}</span>
                )}
              </div>
            )}
          </div>

          {/* Explosion segments */}
          {segments.map(segment => (
            <div
              key={segment.id}
              className="absolute w-8 h-8 animate-confetti"
              style={{
                left: `${segment.x}%`,
                top: `${segment.y}%`,
                transform: `rotate(${segment.rotation}deg)`,
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <path 
                  d="M50 10 L60 50 L50 90 L40 50 Z" 
                  fill={segment.color}
                  opacity="0.9"
                />
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* Victory/Defeat Screen */}
      {boss.isDefeated ? (
        <div className="text-center animate-bounce-in">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-10 h-10 text-yellow-500" />
            <h3 className="text-3xl font-bold text-correct">
              {translations.bossDefeated[language]}
            </h3>
            <Sparkles className="w-10 h-10 text-yellow-500" />
          </div>
          <div className="flex gap-4 text-5xl mb-6">
            <span>🎉</span>
            <span>🍊</span>
            <span>👑</span>
            <span>🍋</span>
            <span>🎉</span>
          </div>
          <Button onClick={handlePlayAgain} className="btn-citrus text-xl px-8 py-4">
            {translations.playAgain[language]} 🔄
          </Button>
        </div>
      ) : (
        <>
          {/* Question */}
          <div className="text-center">
            <p className="text-muted-foreground mb-2 flex items-center justify-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              {translations.answerToAttack[language]}
              <Zap className="w-5 h-5 text-yellow-500" />
            </p>
            <h3 className="text-xl md:text-2xl font-bold">
              {t('whatFruitIsThis')}
            </h3>
          </div>

          {/* Current Fruit */}
          {currentFruit && (
            <div 
              className="w-28 h-28 rounded-full flex items-center justify-center shadow-xl"
              style={{
                background: `linear-gradient(135deg, ${currentFruit.color}40 0%, ${currentFruit.color}20 100%)`,
                boxShadow: `0 10px 40px -10px ${currentFruit.color}80`,
              }}
            >
              <ProduceImage id={currentFruit.id} emoji={currentFruit.emoji} size="xl" />
            </div>
          )}

          {/* Options */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
            {options.map((option, index) => (
              <button
                key={option.id}
                onClick={() => handleSelect(option.id)}
                disabled={isAnswered}
                className={`
                  relative p-4 rounded-2xl font-semibold text-lg transition-all duration-200
                  bg-white/80 backdrop-blur-sm shadow-lg border-2 border-transparent
                  hover:scale-[1.02] hover:shadow-xl
                  ${getOptionClass(option.id)}
                `}
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                <ProduceImage id={option.id} emoji={option.emoji} size="sm" className="mr-2" />
                {t(option.nameKey)}
              </button>
            ))}
          </div>

          {/* Streak indicator */}
          {streak >= 2 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-yellow-100 rounded-full">
              <Zap className="w-5 h-5 text-yellow-600" />
              <span className="font-bold text-yellow-800">
                {language === 'he' ? `רצף x${streak} - בונוס נזק!` : 
                 language === 'ar' ? `تسلسل x${streak} - مكافأة الضرر!` : 
                 `Streak x${streak} - Damage Bonus!`}
              </span>
            </div>
          )}
        </>
      )}

      <FeedbackMessage 
        isCorrect={isCorrect} 
        isVisible={showFeedback} 
        onHide={handleFeedbackHide}
      />
      <Confetti isActive={showConfetti} pieceCount={100} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
