import React, { useState, useEffect, useCallback } from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage, Language } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { SpeakButton } from '@/components/SpeakButton';
import { playSound, initAudio } from '@/utils/sounds';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Heart, Zap, Apple } from 'lucide-react';

interface TriviaQuestion {
  id: string;
  question: {
    he: string;
    ar: string;
    en: string;
  };
  options: {
    he: string[];
    ar: string[];
    en: string[];
  };
  correctIndex: number;
  category: 'vitamin' | 'nutrition' | 'health' | 'fun';
  icon: React.ReactNode;
}

const triviaQuestions: TriviaQuestion[] = [
  {
    id: 'vitC_orange',
    question: {
      he: 'כמה ויטמין C יש בתפוז אחד?',
      ar: 'كم فيتامين سي في برتقالة واحدة؟',
      en: 'How much Vitamin C is in one orange?',
    },
    options: {
      he: ['30 מ"ג', '70 מ"ג', '100 מ"ג', '150 מ"ג'],
      ar: ['30 ملغ', '70 ملغ', '100 ملغ', '150 ملغ'],
      en: ['30 mg', '70 mg', '100 mg', '150 mg'],
    },
    correctIndex: 1,
    category: 'vitamin',
    icon: <Zap className="w-6 h-6" />,
  },
  {
    id: 'vitC_daily',
    question: {
      he: 'כמה ויטמין C מומלץ לאכול ביום?',
      ar: 'كم فيتامين سي يُنصح بتناوله يومياً؟',
      en: 'How much Vitamin C is recommended daily?',
    },
    options: {
      he: ['30-40 מ"ג', '60-90 מ"ג', '150-200 מ"ג', '300 מ"ג'],
      ar: ['30-40 ملغ', '60-90 ملغ', '150-200 ملغ', '300 ملغ'],
      en: ['30-40 mg', '60-90 mg', '150-200 mg', '300 mg'],
    },
    correctIndex: 1,
    category: 'health',
    icon: <Heart className="w-6 h-6" />,
  },
  {
    id: 'citrus_origin',
    question: {
      he: 'מאיפה מגיעים פירות הדר במקור?',
      ar: 'من أين تأتي الحمضيات أصلاً؟',
      en: 'Where do citrus fruits originally come from?',
    },
    options: {
      he: ['אירופה', 'דרום אמריקה', 'אסיה', 'אפריקה'],
      ar: ['أوروبا', 'أمريكا الجنوبية', 'آسيا', 'أفريقيا'],
      en: ['Europe', 'South America', 'Asia', 'Africa'],
    },
    correctIndex: 2,
    category: 'fun',
    icon: <Lightbulb className="w-6 h-6" />,
  },
  {
    id: 'vitC_benefit',
    question: {
      he: 'מה ויטמין C עוזר לגוף?',
      ar: 'ما الذي يساعد فيه فيتامين سي الجسم؟',
      en: 'What does Vitamin C help the body with?',
    },
    options: {
      he: ['לראות בחושך', 'לחזק את המערכת החיסונית', 'לשמוע טוב יותר', 'לרוץ מהר'],
      ar: ['الرؤية في الظلام', 'تقوية جهاز المناعة', 'السمع بشكل أفضل', 'الجري بسرعة'],
      en: ['See in the dark', 'Strengthen the immune system', 'Hear better', 'Run faster'],
    },
    correctIndex: 1,
    category: 'health',
    icon: <Heart className="w-6 h-6" />,
  },
  {
    id: 'lemon_sour',
    question: {
      he: 'למה הלימון חמוץ?',
      ar: 'لماذا الليمون حامض؟',
      en: 'Why is lemon sour?',
    },
    options: {
      he: ['כי יש בו סוכר', 'כי יש בו חומצת לימון', 'כי הוא צהוב', 'כי הוא קטן'],
      ar: ['لأنه يحتوي على سكر', 'لأنه يحتوي على حمض الليمون', 'لأنه أصفر', 'لأنه صغير'],
      en: ['Because it has sugar', 'Because it has citric acid', 'Because it\'s yellow', 'Because it\'s small'],
    },
    correctIndex: 1,
    category: 'nutrition',
    icon: <Apple className="w-6 h-6" />,
  },
  {
    id: 'grapefruit_name',
    question: {
      he: 'למה קוראים לאשכולית "grapefruit" באנגלית?',
      ar: 'لماذا يُسمى الجريب فروت بهذا الاسم بالإنجليزية؟',
      en: 'Why is grapefruit called "grapefruit"?',
    },
    options: {
      he: ['כי היא בטעם ענבים', 'כי היא גדלה באשכולות כמו ענבים', 'כי היא סגולה', 'כי היא עגולה'],
      ar: ['لأن طعمها مثل العنب', 'لأنها تنمو في عناقيد مثل العنب', 'لأنها بنفسجية', 'لأنها مستديرة'],
      en: ['Because it tastes like grapes', 'Because it grows in clusters like grapes', 'Because it\'s purple', 'Because it\'s round'],
    },
    correctIndex: 1,
    category: 'fun',
    icon: <Lightbulb className="w-6 h-6" />,
  },
  {
    id: 'orange_color',
    question: {
      he: 'באיזה צבע יכול להיות תפוז בשל?',
      ar: 'ما هو لون البرتقال الناضج؟',
      en: 'What color can a ripe orange be?',
    },
    options: {
      he: ['רק כתום', 'כתום או ירוק', 'רק צהוב', 'רק אדום'],
      ar: ['برتقالي فقط', 'برتقالي أو أخضر', 'أصفر فقط', 'أحمر فقط'],
      en: ['Only orange', 'Orange or green', 'Only yellow', 'Only red'],
    },
    correctIndex: 1,
    category: 'fun',
    icon: <Lightbulb className="w-6 h-6" />,
  },
  {
    id: 'fiber_benefit',
    question: {
      he: 'מה יש בפירות הדר שעוזר לעיכול?',
      ar: 'ما الذي في الحمضيات يساعد على الهضم؟',
      en: 'What do citrus fruits have that helps digestion?',
    },
    options: {
      he: ['שומן', 'סיבים תזונתיים', 'מלח', 'שמן'],
      ar: ['دهون', 'ألياف غذائية', 'ملح', 'زيت'],
      en: ['Fat', 'Dietary fiber', 'Salt', 'Oil'],
    },
    correctIndex: 1,
    category: 'nutrition',
    icon: <Apple className="w-6 h-6" />,
  },
  {
    id: 'scurvy',
    question: {
      he: 'מפני איזו מחלה הגנו מלחים עם לימונים?',
      ar: 'من أي مرض حمى البحارة أنفسهم بالليمون؟',
      en: 'What disease did sailors prevent with lemons?',
    },
    options: {
      he: ['שפעת', 'צפדינה', 'כאב ראש', 'עייפות'],
      ar: ['الإنفلونزا', 'الإسقربوط', 'الصداع', 'التعب'],
      en: ['Flu', 'Scurvy', 'Headache', 'Fatigue'],
    },
    correctIndex: 1,
    category: 'health',
    icon: <Heart className="w-6 h-6" />,
  },
  {
    id: 'water_content',
    question: {
      he: 'כמה אחוז מים יש בתפוז?',
      ar: 'كم نسبة الماء في البرتقال؟',
      en: 'What percentage of an orange is water?',
    },
    options: {
      he: ['50%', '65%', '87%', '95%'],
      ar: ['50%', '65%', '87%', '95%'],
      en: ['50%', '65%', '87%', '95%'],
    },
    correctIndex: 2,
    category: 'nutrition',
    icon: <Apple className="w-6 h-6" />,
  },
];

const categoryColors: Record<string, string> = {
  vitamin: '#FFB347',
  nutrition: '#32CD32',
  health: '#FF6B6B',
  fun: '#9B59B6',
};

const categoryEmojis: Record<string, string> = {
  vitamin: '💊',
  nutrition: '🥗',
  health: '❤️',
  fun: '🎉',
};

export function TriviaGame() {
  const { 
    addScore, 
    incrementStreak, 
    resetStreak, 
    nextQuestion, 
    currentQuestion, 
    questionsPerRound,
    shuffleArray,
    soundEnabled,
  } = useGame();
  const { t, language } = useLanguage();

  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const [currentTrivia, setCurrentTrivia] = useState<TriviaQuestion | null>(null);
  const [shuffledOptions, setShuffledOptions] = useState<{ text: string; originalIndex: number }[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);

  // Initialize shuffled questions
  useEffect(() => {
    const shuffled = shuffleArray([...triviaQuestions]);
    setQuestions(shuffled);
    initAudio();
  }, []);

  // Set current question
  useEffect(() => {
    if (questions.length === 0) return;
    
    const questionIndex = (currentQuestion - 1) % questions.length;
    const trivia = questions[questionIndex];
    setCurrentTrivia(trivia);
    
    // Shuffle options while tracking original indices
    const optionsWithIndices = trivia.options[language].map((text, index) => ({
      text,
      originalIndex: index,
    }));
    setShuffledOptions(shuffleArray(optionsWithIndices));
    setSelectedOption(null);
    setIsAnswered(false);
  }, [currentQuestion, questions, language, shuffleArray]);

  const handleSelect = (originalIndex: number, displayIndex: number) => {
    if (isAnswered) return;
    
    setSelectedOption(displayIndex);
    setIsAnswered(true);
    
    const correct = originalIndex === currentTrivia?.correctIndex;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      if (soundEnabled) playSound('correct');
      addScore(15); // Trivia gives more points
      incrementStreak();
      setShowConfetti(true);
      setShowSuccess(true);
      setTimeout(() => {
        setShowConfetti(false);
        setShowSuccess(false);
      }, 2000);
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
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const getOptionClass = (displayIndex: number, originalIndex: number) => {
    if (!isAnswered) {
      return selectedOption === displayIndex ? 'ring-2 ring-primary' : '';
    }
    if (originalIndex === currentTrivia?.correctIndex) {
      return 'bg-green-500/20 border-green-500 text-green-700 dark:text-green-300';
    }
    if (displayIndex === selectedOption && originalIndex !== currentTrivia?.correctIndex) {
      return 'bg-red-500/20 border-red-500 text-red-700 dark:text-red-300';
    }
    return 'opacity-50';
  };

  if (!currentTrivia) return null;

  const categoryColor = categoryColors[currentTrivia.category];
  const categoryEmoji = categoryEmojis[currentTrivia.category];

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8 animate-slide-up">
      {/* Category Badge */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        className="flex items-center gap-2 px-4 py-2 rounded-full text-white font-bold"
        style={{ backgroundColor: categoryColor }}
      >
        <span className="text-2xl">{categoryEmoji}</span>
        <span>
          {currentTrivia.category === 'vitamin' && (language === 'he' ? 'ויטמינים' : language === 'ar' ? 'فيتامينات' : 'Vitamins')}
          {currentTrivia.category === 'nutrition' && (language === 'he' ? 'תזונה' : language === 'ar' ? 'تغذية' : 'Nutrition')}
          {currentTrivia.category === 'health' && (language === 'he' ? 'בריאות' : language === 'ar' ? 'صحة' : 'Health')}
          {currentTrivia.category === 'fun' && (language === 'he' ? 'עובדות מעניינות' : language === 'ar' ? 'حقائق ممتعة' : 'Fun Facts')}
        </span>
      </motion.div>

      {/* Question */}
      <motion.div
        key={currentTrivia.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-2xl"
      >
        <div 
          className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-xl border-2"
          style={{ borderColor: `${categoryColor}40` }}
        >
          <div className="flex items-start gap-4">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${categoryColor}20`, color: categoryColor }}
            >
              {currentTrivia.icon}
            </div>
            <div className="flex-1">
              <h2 className="text-xl md:text-2xl font-bold text-foreground leading-relaxed">
                {currentTrivia.question[language]}
              </h2>
              <SpeakButton text={currentTrivia.question[language]} className="mt-2" />
            </div>
          </div>
        </div>
        
        {/* Decorative citrus */}
        <motion.span 
          className="absolute -top-4 -right-4 text-4xl"
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          🍊
        </motion.span>
        <motion.span 
          className="absolute -bottom-4 -left-4 text-4xl"
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
        >
          🍋
        </motion.span>
      </motion.div>

      {/* Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
        <AnimatePresence>
          {shuffledOptions.map((option, displayIndex) => (
            <motion.button
              key={`${currentTrivia.id}-${displayIndex}`}
              initial={{ opacity: 0, x: displayIndex % 2 === 0 ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: displayIndex * 0.1 }}
              onClick={() => handleSelect(option.originalIndex, displayIndex)}
              disabled={isAnswered}
              className={`
                relative p-5 rounded-2xl text-lg font-semibold text-start
                bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm
                border-2 border-gray-200 dark:border-gray-600
                transition-all duration-200
                hover:scale-[1.02] hover:shadow-lg
                disabled:cursor-default
                ${getOptionClass(displayIndex, option.originalIndex)}
              `}
            >
              <div className="flex items-center gap-3">
                <span 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                  style={{ backgroundColor: categoryColor }}
                >
                  {String.fromCharCode(65 + displayIndex)}
                </span>
                <span className="flex-1">{option.text}</span>
              </div>
              
              {/* Correct/incorrect indicators */}
              {isAnswered && option.originalIndex === currentTrivia.correctIndex && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 text-2xl"
                >
                  ✅
                </motion.span>
              )}
              {isAnswered && displayIndex === selectedOption && option.originalIndex !== currentTrivia.correctIndex && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 text-2xl"
                >
                  ❌
                </motion.span>
              )}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Fun fact after answer */}
      <AnimatePresence>
        {isAnswered && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-2xl p-4 rounded-2xl bg-gradient-to-r from-orange-100 to-yellow-100 dark:from-orange-900/30 dark:to-yellow-900/30 border border-orange-200 dark:border-orange-700"
          >
            <div className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
              <Lightbulb className="w-5 h-5" />
              <span className="font-bold">
                {language === 'he' ? 'ידעת?' : language === 'ar' ? 'هل تعلم؟' : 'Did you know?'}
              </span>
            </div>
            <p className="mt-2 text-orange-700 dark:text-orange-300">
              {language === 'he' && 'פירות הדר מכילים לא רק ויטמין C, אלא גם סיבים, אשלגן וחומרים נוגדי חמצון!'}
              {language === 'ar' && 'الحمضيات لا تحتوي فقط على فيتامين سي، بل أيضاً على ألياف وبوتاسيوم ومضادات أكسدة!'}
              {language === 'en' && 'Citrus fruits contain not just Vitamin C, but also fiber, potassium and antioxidants!'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <FeedbackMessage 
        isCorrect={isCorrect} 
        isVisible={showFeedback} 
        onHide={handleFeedbackHide}
      />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
