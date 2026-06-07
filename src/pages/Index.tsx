import React, { useState, useMemo, useRef, useCallback } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { GameProvider, useGame, GameType, AgeGroup } from '@/contexts/GameContext';
import OrchardAurora from '@/components/OrchardAurora';
import ProduceFall from '@/components/ProduceFall';
import FarmerMascot from '@/components/FarmerMascot';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { GameHeader } from '@/components/GameHeader';
import { VisualIdGame } from '@/components/games/VisualIdGame';
import { MatchingGame } from '@/components/games/MatchingGame';
import { LetterBoxGame } from '@/components/games/LetterBoxGame';
import { SortingGame } from '@/components/games/SortingGame';
import { MemoryGame } from '@/components/games/MemoryGame';
import { BossModeGame } from '@/components/games/BossModeGame';
import { JuiceSqueezeGame } from '@/components/games/JuiceSqueezeGame';
import { TriviaGame } from '@/components/games/TriviaGame';
import { PuzzleGame } from '@/components/games/PuzzleGame';
import { CreativeGame } from '@/components/games/CreativeGame';
import MultiplayerGame from '@/components/games/MultiplayerGame';
import { Certificate } from '@/components/Certificate';
import { AchievementPopup } from '@/components/AchievementPopup';
import { AchievementsPanel } from '@/components/AchievementsPanel';
import { TeamScoreboard } from '@/components/TeamScoreboard';
import { InstallPWA } from '@/components/InstallPWA';
import OrchardGateOpening from '@/components/OrchardGateOpening';
import OrchardChapterCard from '@/components/OrchardChapterCard';
import OrchardParticleBurst from '@/components/OrchardParticleBurst';
import GameNarrator from '@/components/GameNarrator';
import ZoneHeader from '@/components/ZoneHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Leaf, Search, Swords } from 'lucide-react';
import OrchardJourney from '@/components/OrchardJourney';
import ProduceDex from '@/components/ProduceDex';
import DiscoveryPopup from '@/components/DiscoveryPopup';
import CategoryCompletePopup from '@/components/CategoryCompletePopup';
import StatsPanel from '@/components/StatsPanel';
import StylizedHeader from '@/components/StylizedHeader';
import AgeGroupSelector from '@/components/AgeGroupSelector';
import { XPPopup, LevelUpCelebration, getLevel } from '@/components/XPSystem';
import { useAdaptiveAI } from '@/hooks/useAdaptiveAI';
import AdaptiveDifficultyBadge from '@/components/AdaptiveDifficultyBadge';
import ParentDashboard from '@/components/ParentDashboard';
import { getOrchardIntro, getNarrative, getCharacter } from '@/data/narratives';
import { playSound, startAmbientMusic, stopAmbientMusic, AmbientTheme, playCategoryZoneSound, ProduceZone } from '@/utils/sounds';
import CinematicTransition from '@/components/CinematicTransition';
import DailyChallenge from '@/components/DailyChallenge';
import BreakReminder from '@/components/BreakReminder';
import ClassroomLogin from '@/components/ClassroomLogin';
import { getCloudSession, type SyncableStats } from '@/hooks/useCloudSync';
import { useAIFeedback } from '@/hooks/useAIFeedback';
import { AIFeedbackBubble } from '@/components/AIFeedbackBubble';
type Screen = 'welcome' | 'ageSelect' | 'select' | 'journey' | 'playing' | 'certificate' | 'multiplayer';

type ChapterDef = { key: GameType; emoji: string; gradient: string; zone: string; storyKey: { he: string; ar: string; en: string } };

const zones: { id: string; label: Record<string, string>; emoji: string; hue: number; chapters: ChapterDef[] }[] = [
  {
    id: 'citrus', label: { he: '🍊 אזור ההדרים', ar: '🍊 منطقة الحمضيات', en: '🍊 Citrus Zone' }, emoji: '🍊', hue: 28,
    chapters: [
      { key: 'visualId', emoji: '🔍', gradient: 'from-orange-500 to-amber-400', zone: 'citrus', storyKey: { he: 'זהו את הפרי או הירק לפי התמונה!', ar: 'تعرّف على الفاكهة أو الخضار من الصورة!', en: 'Identify the fruit or veggie by its picture!' } },
      { key: 'juiceSqueeze', emoji: '🧃', gradient: 'from-yellow-500 to-amber-400', zone: 'citrus', storyKey: { he: 'סחטו מיץ וגלו עובדות מפתיעות', ar: 'اعصر العصير واكتشف حقائق مدهشة', en: 'Squeeze juice and discover fun facts' } },
      { key: 'bossMode', emoji: '👾', gradient: 'from-red-500 to-orange-500', zone: 'citrus', storyKey: { he: 'כל הכיתה נגד הבוס! עבודת צוות!', ar: 'كل الصف ضد الوحش! عمل جماعي!', en: 'The whole class vs the Boss! Teamwork!' } },
    ],
  },
  {
    id: 'tropical', label: { he: '🌴 אזור הטרופי', ar: '🌴 المنطقة الاستوائية', en: '🌴 Tropical Zone' }, emoji: '🌴', hue: 170,
    chapters: [
      { key: 'letterBox', emoji: '🔤', gradient: 'from-blue-500 to-cyan-400', zone: 'tropical', storyKey: { he: 'בנו את שם הפרי אות אחרי אות', ar: 'ابنِ اسم الفاكهة حرفاً بحرف', en: 'Build the fruit name letter by letter' } },
      { key: 'memory', emoji: '🧠', gradient: 'from-pink-500 to-rose-400', zone: 'tropical', storyKey: { he: 'מצאו את הזוגות התואמים בזיכרון', ar: 'اعثر على الأزواج المتطابقة من الذاكرة', en: 'Find matching pairs from memory' } },
      { key: 'creative', emoji: '🎨', gradient: 'from-fuchsia-500 to-pink-400', zone: 'tropical', storyKey: { he: 'בנו מתכון בריא מפירות וירקות', ar: 'ابنوا وصفة صحية من الفواكه والخضروات', en: 'Build a healthy recipe from fruits and veggies' } },
    ],
  },
  {
    id: 'vegetables', label: { he: '🥕 אזור הירקות', ar: '🥕 منطقة الخضروات', en: '🥕 Veggie Zone' }, emoji: '🥕', hue: 25,
    chapters: [
      { key: 'sorting', emoji: '📦', gradient: 'from-purple-500 to-violet-400', zone: 'vegetables', storyKey: { he: 'מיינו פירות וירקות לקטגוריות', ar: 'صنّف الفواكه والخضروات حسب الفئات', en: 'Sort fruits and veggies into categories' } },
      { key: 'puzzle', emoji: '🧩', gradient: 'from-indigo-500 to-blue-400', zone: 'vegetables', storyKey: { he: 'פאזל מרחבי — סדרו מוצרים במיקום הנכון', ar: 'أحجية مكانية — رتبوا المنتجات في المكان الصحيح', en: 'Spatial puzzle — place produce in the right spot' } },
    ],
  },
  {
    id: 'greens', label: { he: '🥬 אזור הירוקים', ar: '🥬 منطقة الخضراوات', en: '🥬 Greens Zone' }, emoji: '🥬', hue: 140,
    chapters: [
      { key: 'matching', emoji: '🔗', gradient: 'from-green-500 to-emerald-400', zone: 'greens', storyKey: { he: 'חברו בין השמות לתמונות הנכונות', ar: 'اربط بين الأسماء والصور الصحيحة', en: 'Match the names to the correct pictures' } },
      { key: 'trivia', emoji: '❓', gradient: 'from-teal-500 to-green-400', zone: 'greens', storyKey: { he: 'חידון ידע על פירות וירקות', ar: 'مسابقة معرفية عن الفواكه والخضروات', en: 'Trivia quiz about fruits and vegetables' } },
    ],
  },
];

// Flat chapters list for backward compatibility
const chapters = zones.flatMap(z => z.chapters);

function GameContent() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [gateOpen, setGateOpen] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showDex, setShowDex] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showCloudLogin, setShowCloudLogin] = useState(false);
  const [showParentDashboard, setShowParentDashboard] = useState(false);
  const [journeyGame, setJourneyGame] = useState<GameType | null>(null);
  const [xpPopups, setXpPopups] = useState<{ id: number; points: number; x: number; y: number }[]>([]);
  const [levelUpLevel, setLevelUpLevel] = useState<number | null>(null);
  const [aiFeedbackVariant, setAiFeedbackVariant] = useState<'celebration' | 'tip' | 'greeting' | 'discovery'>('celebration');
  const [cinematicActive, setCinematicActive] = useState(false);
  const [pendingScreen, setPendingScreen] = useState<Screen | null>(null);
  const cinematicVariants: ('iris' | 'fade' | 'sweep' | 'radial' | 'fadeBlack' | 'flip3D' | 'zoom' | 'shutter')[] = ['iris', 'sweep', 'radial', 'fadeBlack', 'flip3D', 'zoom', 'shutter'];
  const [cinematicVariant, setCinematicVariant] = useState<'iris' | 'fade' | 'sweep' | 'radial' | 'fadeBlack' | 'flip3D' | 'zoom' | 'shutter'>('iris');

  const transitionTo = useCallback((target: Screen, variant?: typeof cinematicVariant) => {
    setCinematicVariant(variant || cinematicVariants[Math.floor(Math.random() * cinematicVariants.length)]);
    setCinematicActive(true);
    setPendingScreen(target);
    setTimeout(() => {
      setScreen(target);
      setCinematicActive(false);
      setPendingScreen(null);
    }, 700);
  }, []);
  const prevLevelRef = useRef(getLevel(0).level);
  const sessionGreetingSent = useRef(false);
  const { language, t } = useLanguage();
  const { 
    currentGame, setCurrentGame, currentQuestion, questionsPerRound, correctAnswers,
    resetGame, newAchievement, clearNewAchievement, completeGame,
    newlyDiscoveredProduce, clearNewlyDiscovered, totalScore, soundEnabled,
    loadCloudStats, isCloudConnected, cloudStudentName, ageGroup, setAgeGroup,
    streak, score, gamesPlayed, completedGameTypes,
    completedCategory, clearCompletedCategory,
  } = useGame();
  const { feedback, isLoading: aiFeedbackLoading, requestFeedback, clearFeedback } = useAIFeedback();

  const handleStart = () => {
    if (getCloudSession()) {
      if (ageGroup) {
        transitionTo('select', 'iris');
      } else {
        transitionTo('ageSelect', 'iris');
      }
    } else {
      setShowCloudLogin(true);
    }
  };

  const handleCloudComplete = (stats: SyncableStats | null) => {
    if (stats) loadCloudStats(stats);
    setShowCloudLogin(false);
    if (ageGroup) {
      transitionTo('select', 'sweep');
    } else {
      transitionTo('ageSelect', 'sweep');
    }
  };

  const handleCloudSkip = () => {
    setShowCloudLogin(false);
    if (ageGroup) {
      transitionTo('select', 'sweep');
    } else {
      transitionTo('ageSelect', 'sweep');
    }
  };

  const handleAgeSelect = (group: AgeGroup) => {
    setAgeGroup(group);
    playSound('cardSelect');
    transitionTo('select', 'zoom');
  };
  const handleSelectGame = (game: GameType) => { 
    // Find which zone this game belongs to and play its unique sound
    const gameZone = zones.find(z => z.chapters.some(ch => ch.key === game));
    if (gameZone) playCategoryZoneSound(gameZone.id as ProduceZone);
    setJourneyGame(game); setCurrentGame(game); setScreen('journey');
    startAmbientMusic(game as AmbientTheme);
  };
  const handleJourneyComplete = React.useCallback(() => { setScreen('playing'); setJourneyGame(null); }, []);
  const handleHome = () => { resetGame(); transitionTo('select', 'shutter'); startAmbientMusic('orchard'); };
  const handleBackToWelcome = () => { resetGame(); transitionTo('welcome', 'fadeBlack'); setGateOpen(false); startAmbientMusic('welcome'); };

  // Ambient music per screen
  React.useEffect(() => {
    if (screen === 'welcome') startAmbientMusic('welcome');
    else if (screen === 'select') startAmbientMusic('orchard');
    else if (screen === 'certificate') startAmbientMusic('certificate');
  }, [screen]);

  // Session greeting - fire once when entering select screen
  React.useEffect(() => {
    if (screen === 'select' && !sessionGreetingSent.current) {
      sessionGreetingSent.current = true;
      setAiFeedbackVariant('greeting');
      requestFeedback({ type: 'session_greeting', stats: { totalScore, gamesPlayed, discoveredCount: 0, totalProduce: 20 } });
    }
  }, [screen]);

  // Streak milestone trigger
  React.useEffect(() => {
    if (streak > 0 && streak % 5 === 0 && screen === 'playing' && currentGame) {
      setAiFeedbackVariant('celebration');
      requestFeedback({ type: 'streak_milestone', gameName: t(currentGame), stats: { streak } });
    }
  }, [streak]);

  // XP level-up detection
  React.useEffect(() => {
    const info = getLevel(totalScore);
    if (info.level > prevLevelRef.current && prevLevelRef.current > 0) {
      setLevelUpLevel(info.level);
      if (soundEnabled) playSound('levelUp');
    }
    prevLevelRef.current = info.level;
  }, [totalScore, soundEnabled]);

  // Game completion → AI feedback
  React.useEffect(() => {
    if (screen === 'playing' && currentQuestion > questionsPerRound) {
      const isPerfect = correctAnswers === questionsPerRound;
      completeGame(isPerfect);
      setAiFeedbackVariant('celebration');
      requestFeedback({
        type: 'game_complete',
        gameName: currentGame ? t(currentGame) : '',
        stats: { score, correctAnswers, totalQuestions: questionsPerRound, streak, gamesPlayed },
      });
      setScreen('certificate');
    }
  }, [currentQuestion, questionsPerRound, screen, correctAnswers, completeGame]);

  const renderGame = () => {
    switch (currentGame) {
      case 'visualId': return <VisualIdGame />;
      case 'matching': return <MatchingGame />;
      case 'letterBox': return <LetterBoxGame />;
      case 'sorting': return <SortingGame />;
      case 'memory': return <MemoryGame />;
      case 'bossMode': return <BossModeGame />;
      case 'juiceSqueeze': return <JuiceSqueezeGame />;
      case 'trivia': return <TriviaGame />;
      case 'puzzle': return <PuzzleGame />;
      case 'creative': return <CreativeGame />;
      default: return null;
    }
  };

  const orchardIntro = getOrchardIntro(ageGroup);
  const introText = orchardIntro[language] || orchardIntro.en;
  const narratorCharacter = getCharacter(ageGroup);

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      <OrchardAurora />
      {screen !== 'welcome' && <ProduceFall />}

      <AnimatePresence mode="wait">
        {screen === 'welcome' && (
          <motion.div key="welcome"
            initial={{ opacity: 0, y: 18, scale: 0.98, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, scale: 0.98, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 25, mass: 0.8 }}
          >
            <WelcomeScreen onStart={handleStart} />
          </motion.div>
        )}

        {screen === 'ageSelect' && (
          <motion.div key="ageSelect"
            initial={{ opacity: 0, y: 18, scale: 0.98, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, scale: 0.98, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 25, mass: 0.8 }}
            className="relative z-10"
          >
            <AgeGroupSelector onSelect={handleAgeSelect} onBack={handleBackToWelcome} />
          </motion.div>
        )}

        {screen === 'select' && (
          <motion.div key="select"
            initial={{ opacity: 0, y: 18, scale: 0.98, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, scale: 0.98, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 25, mass: 0.8 }}
            className="relative z-10"
          >
            <GameHeader 
              onHomeClick={handleBackToWelcome} 
              showSettings={false} 
              onAchievementsClick={() => setShowAchievements(true)}
              onStatsClick={() => setShowStats(true)}
            />

            <OrchardGateOpening isOpen={gateOpen} onOpen={() => setGateOpen(true)}>
              <div className="max-w-6xl mx-auto px-4 pb-10">
                {/* Narrator with age-appropriate character */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
                  <GameNarrator 
                    text={introText} 
                    autoPlay 
                    delay={600} 
                    characterName={narratorCharacter.name[language] || narratorCharacter.name.en}
                    characterEmoji={narratorCharacter.emoji}
                    characterRole={narratorCharacter.role[language] || narratorCharacter.role.en}
                  />
                </motion.div>

                {/* Daily Challenge */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-6">
                  <DailyChallenge onSelectGame={handleSelectGame} />
                </motion.div>

                {/* Multiplayer button */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-6">
                  <motion.button
                    onClick={() => transitionTo('multiplayer', 'zoom')}
                    className="w-full max-w-md mx-auto flex items-center justify-center gap-3 py-4 px-6 rounded-2xl font-display font-bold text-base"
                    style={{
                      background: 'linear-gradient(135deg, hsl(210 80% 50%), hsl(340 80% 50%))',
                      color: 'white',
                      boxShadow: '0 8px 25px -5px hsl(270 70% 40% / 0.4)',
                    }}
                    whileHover={{ scale: 1.03, boxShadow: '0 12px 35px -5px hsl(270 70% 40% / 0.5)' }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Swords className="w-5 h-5" />
                    {language === 'he' ? '⚔️ מולטיפלייר מקומי — 2 שחקנים' : language === 'ar' ? '⚔️ متعدد اللاعبين المحلي — لاعبان' : '⚔️ Local Multiplayer — 2 Players'}
                  </motion.button>
                </motion.div>

                {/* Zone-grouped game chapters */}
                <OrchardParticleBurst>
                  {(triggerBurst) => (
                    <div className="space-y-8" role="navigation" aria-label="Game chapters">
                      {zones.map((zone, zoneIdx) => {
                        const globalOffset = zones.slice(0, zoneIdx).reduce((acc, z) => acc + z.chapters.length, 0);
                        return (
                          <motion.div
                            key={zone.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + zoneIdx * 0.15 }}
                          >
                            {/* Zone header with produce images */}
                            <ZoneHeader zone={zone} language={language} zoneIdx={zoneIdx} completedGameTypes={completedGameTypes} />

                            {/* Zone games grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                              {zone.chapters.map((ch, i) => (
                                <OrchardChapterCard
                                  key={ch.key}
                                  index={globalOffset + i}
                                  emoji={ch.emoji}
                                  title={t(ch.key)}
                                  storySnippet={ch.storyKey[language]}
                                  gameType={ch.key}
                                  gradient={ch.gradient}
                                  onSelect={handleSelectGame}
                                  onParticleBurst={triggerBurst}
                                />
                              ))}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </OrchardParticleBurst>
              </div>
            </OrchardGateOpening>
          </motion.div>
        )}

        {screen === 'journey' && journeyGame && (
          <OrchardJourney key="journey" game={journeyGame} onComplete={handleJourneyComplete} ageGroup={ageGroup} />
        )}

        {screen === 'playing' && (
          <motion.div key="playing"
            initial={{ opacity: 0, y: 18, scale: 0.98, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, scale: 0.98, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 25, mass: 0.8 }}
            className="relative z-10"
          >
            <GameHeader 
              onHomeClick={handleHome}
              onAchievementsClick={() => setShowAchievements(true)}
              onStatsClick={() => setShowStats(true)}
            />
            <main className="max-w-5xl mx-auto">
              {/* Game mission narrator */}
              {currentGame && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  className="max-w-3xl mx-auto px-4 mb-4"
                >
                  <GameNarrator 
                    text={getNarrative(ageGroup, currentGame).mission[language] || getNarrative(ageGroup, currentGame).mission.en}
                    autoPlay={false}
                    compact
                    characterName={narratorCharacter.name[language] || narratorCharacter.name.en}
                    characterEmoji={narratorCharacter.emoji}
                    narratorKey={`mission-${currentGame}`}
                  />
                </motion.div>
              )}
              {renderGame()}
            </main>
            <TeamScoreboard />
          </motion.div>
        )}

        {screen === 'multiplayer' && (
          <motion.div key="multiplayer"
            initial={{ opacity: 0, scale: 0.95, filter: 'blur(6px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 25, mass: 0.8 }}
            className="relative z-10"
          >
            <GameHeader 
              onHomeClick={handleHome}
              onAchievementsClick={() => setShowAchievements(true)}
              onStatsClick={() => setShowStats(true)}
            />
            <MultiplayerGame onEnd={handleHome} />
          </motion.div>
        )}

        {screen === 'certificate' && (
          <motion.div key="certificate"
            initial={{ opacity: 0, y: 18, scale: 0.98, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, scale: 0.98, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 25, mass: 0.8 }}
          >
            <Certificate onClose={handleHome} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Farmer Mascot — always visible except welcome */}
      {screen !== 'welcome' && <FarmerMascot visible />}

      {newAchievement && (
        <AchievementPopup achievement={newAchievement} onClose={clearNewAchievement} />
      )}
      {showAchievements && (
        <AchievementsPanel onClose={() => setShowAchievements(false)} />
      )}
      <DiscoveryPopup item={newlyDiscoveredProduce} onClose={clearNewlyDiscovered} />
      <CategoryCompletePopup category={completedCategory} onClose={clearCompletedCategory} />
      <AnimatePresence>
        {showDex && <ProduceDex onClose={() => setShowDex(false)} />}
        {showStats && <StatsPanel onClose={() => setShowStats(false)} />}
        {showParentDashboard && <ParentDashboard onClose={() => setShowParentDashboard(false)} />}
        {levelUpLevel !== null && (
          <LevelUpCelebration level={levelUpLevel} language={language} onClose={() => setLevelUpLevel(null)} />
        )}
        {showCloudLogin && (
          <ClassroomLogin onComplete={handleCloudComplete} onSkip={handleCloudSkip} />
        )}
      </AnimatePresence>
      <CinematicTransition isActive={cinematicActive} variant={cinematicVariant} duration={0.6} />
      <BreakReminder />
      <InstallPWA />
      <AIFeedbackBubble
        message={feedback}
        isLoading={aiFeedbackLoading}
        onDismiss={clearFeedback}
        variant={aiFeedbackVariant}
        autoHideMs={10000}
      />

      {/* Cloud status indicator */}
      {isCloudConnected && screen !== 'welcome' && (
        <motion.div
          className="fixed top-3 start-3 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-medium"
          style={{ background: 'hsl(var(--card) / 0.9)', backdropFilter: 'blur(12px)', border: '1px solid hsl(var(--correct) / 0.3)' }}
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1 }}
        >
          <div className="w-2 h-2 rounded-full bg-correct animate-pulse" />
          <span className="text-correct">☁️ {cloudStudentName}</span>
        </motion.div>
      )}

      {/* Floating buttons */}
      {screen !== 'welcome' && (
        <div className="fixed bottom-4 start-4 z-40 flex flex-col gap-2">
          <motion.button
            onClick={() => setShowDex(true)}
            className="w-12 h-12 rounded-full flex items-center justify-center border border-primary/20 shadow-lg"
            style={{ background: 'hsl(var(--card) / 0.9)', backdropFilter: 'blur(12px)' }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1, type: 'spring' }}
            aria-label={language === 'he' ? 'מדריך הפקח' : language === 'ar' ? 'دليل المفتش' : 'Inspector Guide'}
          >
            <Search className="w-5 h-5 text-primary" />
          </motion.button>
          <motion.button
            onClick={() => setShowParentDashboard(true)}
            className="w-12 h-12 rounded-full flex items-center justify-center border border-accent/20 shadow-lg"
            style={{ background: 'hsl(var(--card) / 0.9)', backdropFilter: 'blur(12px)' }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.2, type: 'spring' }}
            aria-label="Parent Dashboard"
          >
            <span className="text-lg">👨‍👩‍👧</span>
          </motion.button>
        </div>
      )}

      {/* Footer */}
      {screen === 'select' && (
        <footer className="relative z-20 text-center py-8 px-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="flex flex-col items-center gap-3">
            <div className="h-px w-32 mx-auto mb-2" style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--primary) / 0.3), transparent)' }} />
            <p className="text-muted-foreground text-xs font-display">
              🌳 {language === 'he' ? 'הפרדס הקסום' : language === 'ar' ? 'البستان السحري' : 'The Magic Orchard'} • עברית • العربية • English
            </p>
            <p className="text-muted-foreground/50 text-[10px] font-display">
              © {new Date().getFullYear()} {language === 'he' ? 'כל הזכויות שמורות' : language === 'ar' ? 'جميع الحقوق محفوظة' : 'All Rights Reserved'}
            </p>
          </motion.div>
        </footer>
      )}
    </div>
  );
}

function GameContentWrapper() {
  return (
    <LanguageProvider>
      <GameProvider>
        <GameContent />
      </GameProvider>
    </LanguageProvider>
  );
}

const Index = () => <GameContentWrapper />;

export default Index;
