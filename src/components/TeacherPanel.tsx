import React, { useState } from 'react';
import { useGame, GameMode, teamColors } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Settings, 
  Monitor, 
  Volume2, 
  VolumeX, 
  Users, 
  Trophy,
  Handshake,
  GraduationCap,
  X,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  BarChart3,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TeacherReports } from './TeacherReports';
import { PrintableCertificate } from './PrintableCertificate';

const translations = {
  teacherPanel: { he: 'לוח מורה', ar: 'لوحة المعلم', en: 'Teacher Panel' },
  gameSettings: { he: 'הגדרות משחק', ar: 'إعدادات اللعبة', en: 'Game Settings' },
  displaySettings: { he: 'הגדרות תצוגה', ar: 'إعدادات العرض', en: 'Display Settings' },
  teamSettings: { he: 'הגדרות קבוצות', ar: 'إعدادات الفرق', en: 'Team Settings' },
  soundSettings: { he: 'הגדרות צליל', ar: 'إعدادات الصوت', en: 'Sound Settings' },
  projectorMode: { he: 'מצב מקרן', ar: 'وضع العرض', en: 'Projector Mode' },
  projectorModeDesc: { he: 'תצוגה גדולה לכיתה', ar: 'عرض كبير للفصل', en: 'Large display for classroom' },
  questionsPerRound: { he: 'שאלות בסבב', ar: 'أسئلة في الجولة', en: 'Questions per Round' },
  gameMode: { he: 'מצב משחק', ar: 'وضع اللعبة', en: 'Game Mode' },
  competition: { he: 'תחרות', ar: 'مسابقة', en: 'Competition' },
  cooperation: { he: 'שיתוף פעולה', ar: 'تعاون', en: 'Cooperation' },
  practice: { he: 'אימון', ar: 'تدريب', en: 'Practice' },
  competitionDesc: { he: 'קבוצות מתחרות', ar: 'الفرق تتنافس', en: 'Teams compete' },
  cooperationDesc: { he: 'כולם נגד הבוס', ar: 'الجميع ضد البوس', en: 'Everyone vs Boss' },
  practiceDesc: { he: 'לימוד עצמאי', ar: 'تعلم ذاتي', en: 'Self-paced learning' },
  addTeam: { he: 'הוסף קבוצה', ar: 'إضافة فريق', en: 'Add Team' },
  teamName: { he: 'שם קבוצה', ar: 'اسم الفريق', en: 'Team Name' },
  resetScores: { he: 'אפס ניקוד', ar: 'إعادة تعيين النقاط', en: 'Reset Scores' },
  soundEffects: { he: 'אפקטי צליל', ar: 'المؤثرات الصوتية', en: 'Sound Effects' },
  volume: { he: 'עוצמה', ar: 'مستوى الصوت', en: 'Volume' },
  on: { he: 'פעיל', ar: 'مفعّل', en: 'On' },
  off: { he: 'כבוי', ar: 'معطّل', en: 'Off' },
  close: { he: 'סגור', ar: 'إغلاق', en: 'Close' },
  apply: { he: 'החל', ar: 'تطبيق', en: 'Apply' },
  settings: { he: 'הגדרות', ar: 'إعدادات', en: 'Settings' },
  reports: { he: 'דוחות', ar: 'تقارير', en: 'Reports' },
  certificates: { he: 'תעודות', ar: 'شهادات', en: 'Certificates' },
};

interface TeacherPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TeacherPanel({ isOpen, onClose }: TeacherPanelProps) {
  const { 
    gameMode, 
    setGameMode, 
    questionsPerRound, 
    setQuestionsPerRound,
    soundEnabled,
    toggleSound,
    projectorMode,
    toggleProjectorMode,
    teams,
    addTeam: addTeamToContext,
    removeTeam: removeTeamFromContext,
    updateTeamName: updateTeamNameInContext,
    resetTeamScores,
  } = useGame();
  const { language } = useLanguage();

  const t = (key: keyof typeof translations) => translations[key][language];

  const handleAddTeam = () => {
    const defaultName = language === 'he' 
      ? `קבוצה ${String.fromCharCode(1488 + teams.length)}` 
      : language === 'ar'
      ? `فريق ${['أ', 'ب', 'ج', 'د', 'هـ', 'و'][teams.length]}`
      : `Team ${String.fromCharCode(65 + teams.length)}`;
    addTeamToContext(defaultName);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div 
        className={`
          relative bg-card rounded-3xl shadow-2xl overflow-hidden
          ${projectorMode ? 'w-full max-w-5xl' : 'w-full max-w-2xl'}
          max-h-[90vh] overflow-y-auto
        `}
      >
        {/* Header */}
        <div 
          className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-border"
          style={{ background: 'var(--gradient-citrus)' }}
        >
          <div className="flex items-center gap-3 text-white">
            <Settings className="w-8 h-8" />
            <h2 className={`font-bold ${projectorMode ? 'text-3xl' : 'text-2xl'}`}>
              {t('teacherPanel')}
            </h2>
          </div>
          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20 rounded-xl"
          >
            <X className="w-6 h-6" />
          </Button>
        </div>

        <Tabs defaultValue="settings" className="w-full">
          <TabsList className="grid grid-cols-3 mx-6 mt-4">
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="w-4 h-4" />
              {t('settings')}
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              {t('reports')}
            </TabsTrigger>
            <TabsTrigger value="certificates" className="gap-2">
              <Award className="w-4 h-4" />
              {t('certificates')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="settings" className={`p-6 space-y-8 ${projectorMode ? 'text-lg' : ''}`}>
            {/* Display Settings */}
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                <Monitor className="w-5 h-5 text-primary" />
                {t('displaySettings')}
              </h3>
              
              <div 
                className={`
                  flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all
                  ${projectorMode ? 'bg-primary/20 ring-2 ring-primary' : 'bg-muted hover:bg-muted/80'}
                `}
                onClick={toggleProjectorMode}
              >
                <div className="flex items-center gap-4">
                  <div 
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${projectorMode ? 'bg-primary text-white' : 'bg-card'}`}
                  >
                    <Monitor className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold">{t('projectorMode')}</p>
                    <p className="text-sm text-muted-foreground">{t('projectorModeDesc')}</p>
                  </div>
                </div>
                <div 
                  className={`
                    w-14 h-8 rounded-full relative transition-all cursor-pointer
                    ${projectorMode ? 'bg-primary' : 'bg-border'}
                  `}
                >
                  <div 
                    className={`
                      absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all
                      ${projectorMode ? 'left-7' : 'left-1'}
                    `}
                  />
                </div>
              </div>
            </section>

            {/* Game Mode */}
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                <Trophy className="w-5 h-5 text-primary" />
                {t('gameMode')}
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Competition */}
                <button
                  onClick={() => setGameMode('competition')}
                  className={`
                    p-4 rounded-2xl text-start transition-all
                    ${gameMode === 'competition' 
                      ? 'bg-primary/20 ring-2 ring-primary' 
                      : 'bg-muted hover:bg-muted/80'
                    }
                  `}
                >
                  <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center mb-3">
                    <Trophy className="w-6 h-6 text-orange-500" />
                  </div>
                  <p className="font-semibold">{t('competition')}</p>
                  <p className="text-sm text-muted-foreground">{t('competitionDesc')}</p>
                </button>

                {/* Cooperation */}
                <button
                  onClick={() => setGameMode('cooperation')}
                  className={`
                    p-4 rounded-2xl text-start transition-all
                    ${gameMode === 'cooperation' 
                      ? 'bg-primary/20 ring-2 ring-primary' 
                      : 'bg-muted hover:bg-muted/80'
                    }
                  `}
                >
                  <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-3">
                    <Handshake className="w-6 h-6 text-green-500" />
                  </div>
                  <p className="font-semibold">{t('cooperation')}</p>
                  <p className="text-sm text-muted-foreground">{t('cooperationDesc')}</p>
                </button>

                {/* Practice */}
                <button
                  onClick={() => setGameMode('practice')}
                  className={`
                    p-4 rounded-2xl text-start transition-all
                    ${gameMode === 'practice' 
                      ? 'bg-primary/20 ring-2 ring-primary' 
                      : 'bg-muted hover:bg-muted/80'
                    }
                  `}
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-3">
                    <GraduationCap className="w-6 h-6 text-blue-500" />
                  </div>
                  <p className="font-semibold">{t('practice')}</p>
                  <p className="text-sm text-muted-foreground">{t('practiceDesc')}</p>
                </button>
              </div>
            </section>

            {/* Questions per Round */}
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                <Settings className="w-5 h-5 text-primary" />
                {t('gameSettings')}
              </h3>
              
              <div className="p-4 bg-muted rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{t('questionsPerRound')}</p>
                  <span className="text-2xl font-bold text-primary">{questionsPerRound}</span>
                </div>
                <div className="flex gap-2">
                  {[5, 10, 15, 20].map((num) => (
                    <button
                      key={num}
                      onClick={() => setQuestionsPerRound(num)}
                      className={`
                        flex-1 py-3 rounded-xl font-bold transition-all
                        ${questionsPerRound === num 
                          ? 'bg-primary text-primary-foreground' 
                          : 'bg-card hover:bg-card/80'
                        }
                      `}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Team Settings (only in competition mode) */}
            {gameMode === 'competition' && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                    <Users className="w-5 h-5 text-primary" />
                    {t('teamSettings')}
                  </h3>
                  <Button
                    onClick={resetTeamScores}
                    variant="outline"
                    size="sm"
                    className="gap-2 rounded-xl"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t('resetScores')}
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {teams.map((team, index) => (
                    <div 
                      key={team.id}
                      className="flex items-center gap-3 p-3 bg-muted rounded-xl"
                    >
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                        style={{ background: team.color }}
                      >
                        {index + 1}
                      </div>
                      <input
                        type="text"
                        value={team.name}
                        onChange={(e) => updateTeamNameInContext(team.id, e.target.value)}
                        className="flex-1 px-3 py-2 bg-card rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <div className="flex items-center gap-2 px-3 py-2 bg-card rounded-lg">
                        <Trophy className="w-4 h-4 text-primary" />
                        <span className="font-bold">{team.score}</span>
                      </div>
                      {teams.length > 2 && (
                        <Button
                          onClick={() => removeTeamFromContext(team.id)}
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                {teams.length < 6 && (
                  <Button
                    onClick={handleAddTeam}
                    variant="outline"
                    className="w-full gap-2 rounded-xl"
                  >
                    <Plus className="w-4 h-4" />
                    {t('addTeam')}
                  </Button>
                )}
              </section>
            )}

            {/* Sound Settings */}
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                {soundEnabled ? <Volume2 className="w-5 h-5 text-primary" /> : <VolumeX className="w-5 h-5 text-muted-foreground" />}
                {t('soundSettings')}
              </h3>
              
              <div 
                className={`
                  flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all
                  ${soundEnabled ? 'bg-primary/20 ring-2 ring-primary' : 'bg-muted hover:bg-muted/80'}
                `}
                onClick={toggleSound}
              >
                <div className="flex items-center gap-4">
                  <div 
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${soundEnabled ? 'bg-primary text-white' : 'bg-card'}`}
                  >
                    {soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
                  </div>
                  <div>
                    <p className="font-semibold">{t('soundEffects')}</p>
                    <p className="text-sm text-muted-foreground">
                      {soundEnabled ? t('on') : t('off')}
                    </p>
                  </div>
                </div>
                <div 
                  className={`
                    w-14 h-8 rounded-full relative transition-all
                    ${soundEnabled ? 'bg-primary' : 'bg-border'}
                  `}
                >
                  <div 
                    className={`
                      absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all
                      ${soundEnabled ? 'left-7' : 'left-1'}
                    `}
                  />
                </div>
              </div>
            </section>
          </TabsContent>

          <TabsContent value="reports" className="p-6">
            <TeacherReports />
          </TabsContent>

          <TabsContent value="certificates" className="p-6">
            <PrintableCertificate />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="sticky bottom-0 p-6 border-t border-border bg-card">
          <Button
            onClick={onClose}
            className="w-full btn-citrus"
          >
            <Save className="w-5 h-5 mr-2" />
            {t('apply')}
          </Button>
        </div>
      </div>
    </div>
  );
}
