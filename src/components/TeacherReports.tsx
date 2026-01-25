import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { BarChart3, Users, Trophy, Target, TrendingUp, Flame } from 'lucide-react';
import { motion } from 'framer-motion';

const translations = {
  classProgress: { he: 'התקדמות הכיתה', ar: 'تقدم الصف', en: 'Class Progress' },
  totalScore: { he: 'ניקוד כולל', ar: 'النقاط الكلية', en: 'Total Score' },
  bestStreak: { he: 'רצף הכי טוב', ar: 'أفضل سلسلة', en: 'Best Streak' },
  questionsAnswered: { he: 'שאלות שנענו', ar: 'الأسئلة المجابة', en: 'Questions Answered' },
  accuracy: { he: 'דיוק', ar: 'الدقة', en: 'Accuracy' },
  teamPerformance: { he: 'ביצועי קבוצות', ar: 'أداء الفرق', en: 'Team Performance' },
  noDataYet: { he: 'אין נתונים עדיין', ar: 'لا توجد بيانات بعد', en: 'No data yet' },
  startPlaying: { he: 'התחילו לשחק לראות סטטיסטיקות', ar: 'ابدأ اللعب لرؤية الإحصائيات', en: 'Start playing to see statistics' },
};

interface SessionStats {
  totalScore: number;
  questionsAnswered: number;
  correctAnswers: number;
  bestStreak: number;
}

export function TeacherReports() {
  const { teams, score, streak, maxStreak } = useGame();
  const { language } = useLanguage();

  // Calculate session stats from localStorage or context
  const [sessionStats, setSessionStats] = React.useState<SessionStats>({
    totalScore: score,
    questionsAnswered: 0,
    correctAnswers: 0,
    bestStreak: maxStreak,
  });

  React.useEffect(() => {
    // Update stats when score changes
    setSessionStats(prev => ({
      ...prev,
      totalScore: score,
      bestStreak: Math.max(prev.bestStreak, maxStreak),
    }));
  }, [score, maxStreak]);

  const accuracy = sessionStats.questionsAnswered > 0 
    ? Math.round((sessionStats.correctAnswers / sessionStats.questionsAnswered) * 100)
    : 0;

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const maxTeamScore = Math.max(...teams.map(t => t.score), 1);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <Card className="bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900/20 dark:to-orange-800/10 border-orange-200 dark:border-orange-700">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-500 rounded-xl text-white">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{translations.totalScore[language]}</p>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{score}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-br from-red-100 to-red-50 dark:from-red-900/20 dark:to-red-800/10 border-red-200 dark:border-red-700">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500 rounded-xl text-white">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{translations.bestStreak[language]}</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{sessionStats.bestStreak}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/20 dark:to-blue-800/10 border-blue-200 dark:border-blue-700">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500 rounded-xl text-white">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{translations.questionsAnswered[language]}</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{sessionStats.questionsAnswered}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-gradient-to-br from-green-100 to-green-50 dark:from-green-900/20 dark:to-green-800/10 border-green-200 dark:border-green-700">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500 rounded-xl text-white">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{translations.accuracy[language]}</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{accuracy}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Team Performance */}
      {teams.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                {translations.teamPerformance[language]}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sortedTeams.map((team, index) => (
                  <motion.div
                    key={team.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="flex items-center gap-4"
                  >
                    <div className="flex items-center gap-2 w-32">
                      <span 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: team.color }}
                      />
                      <span className="font-medium truncate">{team.name}</span>
                    </div>
                    <div className="flex-1">
                      <div className="relative h-6 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: team.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${(team.score / maxTeamScore) * 100}%` }}
                          transition={{ duration: 0.8, delay: 0.6 + index * 0.1 }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">
                          {team.score}
                        </span>
                      </div>
                    </div>
                    {index === 0 && team.score > 0 && (
                      <span className="text-2xl">🥇</span>
                    )}
                    {index === 1 && team.score > 0 && (
                      <span className="text-2xl">🥈</span>
                    )}
                    {index === 2 && team.score > 0 && (
                      <span className="text-2xl">🥉</span>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {teams.length === 0 && score === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <BarChart3 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-muted-foreground">
              {translations.noDataYet[language]}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {translations.startPlaying[language]}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
