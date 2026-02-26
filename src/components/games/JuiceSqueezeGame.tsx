import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, initAudio } from '@/utils/sounds';
import { Droplets, Sparkles } from 'lucide-react';
import { ProduceImage } from '@/components/ProduceImage';

interface JuiceDrop {
  id: number;
  x: number;
  delay: number;
  color: string;
}

const translations = {
  squeezeFruit: { he: 'סחטו את הפרי!', ar: 'اعصر الفاكهة!', en: 'Squeeze the fruit!' },
  holdToSqueeze: { he: 'לחצו והחזיקו לסחוט', ar: 'اضغط مع الاستمرار للعصر', en: 'Press and hold to squeeze' },
  keepSqueezing: { he: 'המשיכו לסחוט...', ar: 'استمر في العصر...', en: 'Keep squeezing...' },
  questionRevealed: { he: 'השאלה נחשפה!', ar: 'تم الكشف عن السؤال!', en: 'Question revealed!' },
  juiceCollected: { he: 'מיץ נאסף', ar: 'تم جمع العصير', en: 'Juice collected' },
};

export function JuiceSqueezeGame() {
  const { 
    addScore, 
    incrementStreak, 
    resetStreak, 
    nextQuestion,
    currentQuestion,
    questionsPerRound,
    shuffleArray,
    soundEnabled,
    discoverProduce,
  } = useGame();
  const { t, language } = useLanguage();

  const [currentFruit, setCurrentFruit] = useState<Fruit | null>(null);
  const [options, setOptions] = useState<Fruit[]>([]);
  const [squeezeProgress, setSqueezeProgress] = useState(0);
  const [isSqueezing, setIsSqueezing] = useState(false);
  const [questionRevealed, setQuestionRevealed] = useState(false);
  const [juiceDrops, setJuiceDrops] = useState<JuiceDrop[]>([]);
  const [juiceLevel, setJuiceLevel] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [fruitScale, setFruitScale] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [fruitRotation, setFruitRotation] = useState(0);

  const generateQuestion = useCallback(() => {
    const correctFruit = fruits[Math.floor(Math.random() * fruits.length)];
    const wrongOptions = shuffleArray(fruits.filter(f => f.id !== correctFruit.id)).slice(0, 3);
    const allOptions = shuffleArray([correctFruit, ...wrongOptions]);
    
    setCurrentFruit(correctFruit);
    setOptions(allOptions);
    setSqueezeProgress(0);
    setQuestionRevealed(false);
    setJuiceLevel(0);
    setJuiceDrops([]);
    setSelectedOption(null);
    setIsAnswered(false);
    setFruitScale(1);
    setFruitRotation(0);
  }, [shuffleArray]);

  useEffect(() => {
    generateQuestion();
    initAudio();
  }, []);

  // Handle squeezing animation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isSqueezing && !questionRevealed) {
      interval = setInterval(() => {
        setSqueezeProgress(prev => {
          const newProgress = Math.min(prev + 2, 100);
          
          // Update fruit animation
          setFruitScale(1 - (newProgress / 500));
          setFruitRotation((newProgress / 100) * 10 * (Math.random() > 0.5 ? 1 : -1));
          
          // Add juice drops
          if (newProgress % 10 === 0 && currentFruit) {
            const newDrop: JuiceDrop = {
              id: Date.now() + Math.random(),
              x: 30 + Math.random() * 40,
              delay: Math.random() * 0.3,
              color: currentFruit.color,
            };
            setJuiceDrops(prev => [...prev.slice(-15), newDrop]);
            setJuiceLevel(prev => Math.min(prev + 5, 100));
          }
          
          // Question revealed at 100%
          if (newProgress >= 100) {
            setQuestionRevealed(true);
            if (soundEnabled) playSound('squeeze');
          }
          
          return newProgress;
        });
      }, 50);
    }
    
    return () => clearInterval(interval);
  }, [isSqueezing, questionRevealed, currentFruit, soundEnabled]);

  const handleSelect = (fruitId: string) => {
    if (isAnswered || !questionRevealed) return;
    
    setSelectedOption(fruitId);
    setIsAnswered(true);
    
    const correct = fruitId === currentFruit?.id;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      if (soundEnabled) playSound('correct');
      addScore(10 + Math.floor(juiceLevel / 10));
      incrementStreak();
      if (currentFruit) discoverProduce(currentFruit.id);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);
      if (currentQuestion >= questionsPerRound) {
        setShowConfetti(true);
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
    if (currentQuestion < questionsPerRound) {
      nextQuestion();
      setTimeout(() => generateQuestion(), 300);
    }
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

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Droplets className="w-8 h-8 text-primary" />
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            {t('juiceSqueeze')}
          </h2>
          <Droplets className="w-8 h-8 text-primary" />
        </div>
        <p className="text-muted-foreground">
          {!questionRevealed 
            ? (isSqueezing ? translations.keepSqueezing[language] : translations.holdToSqueeze[language])
            : translations.questionRevealed[language]
          }
        </p>
      </div>

      {/* Squeeze Area */}
      <div className="relative w-full max-w-md">
        {/* Juice Glass */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-40 z-0">
          {/* Glass */}
          <div 
            className="absolute bottom-0 w-full h-36 rounded-b-3xl border-4 border-white/50 overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.2) 100%)',
              backdropFilter: 'blur(10px)',
            }}
          >
            {/* Juice fill */}
            <div 
              className="absolute bottom-0 w-full transition-all duration-300 rounded-b-2xl"
              style={{
                height: `${juiceLevel}%`,
                background: currentFruit 
                  ? `linear-gradient(180deg, ${currentFruit.color}CC 0%, ${currentFruit.color} 100%)`
                  : 'linear-gradient(180deg, #FF8C00CC 0%, #FF8C00 100%)',
                boxShadow: `inset 0 10px 20px rgba(255,255,255,0.3)`,
              }}
            >
              {/* Bubbles */}
              {juiceLevel > 10 && (
                <>
                  <div className="absolute top-2 left-3 w-2 h-2 rounded-full bg-white/40 animate-pulse" />
                  <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-white/30 animate-pulse" style={{ animationDelay: '0.5s' }} />
                  <div className="absolute top-6 left-6 w-2 h-2 rounded-full bg-white/40 animate-pulse" style={{ animationDelay: '0.3s' }} />
                </>
              )}
            </div>
          </div>
          
          {/* Glass shine */}
          <div className="absolute bottom-0 left-2 w-3 h-32 bg-white/20 rounded-full blur-sm" />
        </div>

        {/* Juice drops falling */}
        {juiceDrops.map(drop => (
          <div
            key={drop.id}
            className="absolute w-3 h-4 rounded-full animate-juice-drop"
            style={{
              left: `${drop.x}%`,
              top: '45%',
              background: `linear-gradient(180deg, ${drop.color} 0%, ${drop.color}80 100%)`,
              animationDelay: `${drop.delay}s`,
              boxShadow: `0 2px 4px ${drop.color}50`,
            }}
          />
        ))}

        {/* Fruit to squeeze */}
        <div 
          className={`
            relative z-10 flex justify-center pt-4 pb-32
            ${!questionRevealed ? 'cursor-pointer' : ''}
          `}
          onMouseDown={() => !questionRevealed && setIsSqueezing(true)}
          onMouseUp={() => setIsSqueezing(false)}
          onMouseLeave={() => setIsSqueezing(false)}
          onTouchStart={() => !questionRevealed && setIsSqueezing(true)}
          onTouchEnd={() => setIsSqueezing(false)}
        >
          <div 
            className={`
              relative w-40 h-40 md:w-52 md:h-52 rounded-full flex items-center justify-center
              transition-transform duration-100 select-none
              ${isSqueezing ? 'cursor-grabbing' : 'cursor-grab'}
              ${questionRevealed ? 'opacity-30 scale-50' : ''}
            `}
            style={{
              background: currentFruit 
                ? `radial-gradient(circle at 30% 30%, ${currentFruit.color}80 0%, ${currentFruit.color} 70%)`
                : 'radial-gradient(circle at 30% 30%, #FF8C0080 0%, #FF8C00 70%)',
              boxShadow: currentFruit 
                ? `0 20px 60px -20px ${currentFruit.color}, inset -10px -10px 20px rgba(0,0,0,0.1), inset 10px 10px 20px rgba(255,255,255,0.3)`
                : 'none',
              transform: `scale(${fruitScale}) rotate(${fruitRotation}deg)`,
            }}
          >
            {currentFruit && <ProduceImage id={currentFruit.id} emoji={currentFruit.emoji} size="2xl" className="drop-shadow-lg" />}
            
            {/* Squeeze effect rings */}
            {isSqueezing && (
              <>
                <div 
                  className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping"
                  style={{ animationDuration: '0.5s' }}
                />
                <div 
                  className="absolute inset-2 rounded-full border-2 border-white/20 animate-ping"
                  style={{ animationDuration: '0.7s', animationDelay: '0.1s' }}
                />
              </>
            )}
          </div>

          {/* Progress ring */}
          {!questionRevealed && (
            <svg 
              className="absolute top-4 left-1/2 -translate-x-1/2 w-44 h-44 md:w-56 md:h-56 -rotate-90"
              viewBox="0 0 100 100"
            >
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="4"
              />
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke={currentFruit?.color || '#FF8C00'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${squeezeProgress * 2.89} 289`}
                className="transition-all duration-100"
                style={{
                  filter: `drop-shadow(0 0 10px ${currentFruit?.color || '#FF8C00'})`,
                }}
              />
            </svg>
          )}
        </div>

        {/* Juice collected indicator */}
        <div className="flex items-center justify-center gap-2 mt-4">
          <Droplets className="w-5 h-5 text-primary" />
          <span className="font-medium text-foreground">
            {translations.juiceCollected[language]}: {juiceLevel}%
          </span>
        </div>
      </div>

      {/* Question (revealed after squeezing) */}
      {questionRevealed && (
        <div className="w-full max-w-lg animate-bounce-in">
          <div className="text-center mb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              <h3 className="text-xl md:text-2xl font-bold text-foreground">
                {t('whatFruitIsThis')}
              </h3>
              <Sparkles className="w-6 h-6 text-yellow-500" />
            </div>
            <p className="text-muted-foreground">
              {language === 'he' ? 'איזה פרי סחטתם?' : language === 'ar' ? 'أي فاكهة عصرت؟' : 'Which fruit did you squeeze?'}
            </p>
          </div>

          {/* Options */}
          <div className="grid grid-cols-2 gap-4">
            {options.map((option, index) => (
              <button
                key={option.id}
                onClick={() => handleSelect(option.id)}
                disabled={isAnswered}
                className={`
                  relative p-4 rounded-2xl font-semibold text-lg transition-all duration-200
                  bg-white/90 backdrop-blur-sm shadow-lg border-2 border-transparent
                  hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]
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
        </div>
      )}

      <FeedbackMessage 
        isCorrect={isCorrect} 
        isVisible={showFeedback} 
        onHide={handleFeedbackHide}
      />
      <Confetti isActive={showConfetti} pieceCount={80} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
