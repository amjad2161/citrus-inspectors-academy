export interface Achievement {
  id: string;
  nameKey: string;
  descriptionKey: string;
  icon: string;
  color: string;
  gradient: string;
  requirement: {
    type: 'score' | 'streak' | 'perfect' | 'games' | 'boss' | 'speed';
    value: number;
  };
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export const achievements: Achievement[] = [
  // Score achievements
  {
    id: 'first_points',
    nameKey: 'achievementFirstPoints',
    descriptionKey: 'achievementFirstPointsDesc',
    icon: '⭐',
    color: '#FFD700',
    gradient: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
    requirement: { type: 'score', value: 10 },
    rarity: 'common',
  },
  {
    id: 'score_50',
    nameKey: 'achievementScore50',
    descriptionKey: 'achievementScore50Desc',
    icon: '🌟',
    color: '#FF8C00',
    gradient: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)',
    requirement: { type: 'score', value: 50 },
    rarity: 'common',
  },
  {
    id: 'score_100',
    nameKey: 'achievementScore100',
    descriptionKey: 'achievementScore100Desc',
    icon: '💫',
    color: '#FF6B6B',
    gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
    requirement: { type: 'score', value: 100 },
    rarity: 'rare',
  },
  {
    id: 'score_500',
    nameKey: 'achievementScore500',
    descriptionKey: 'achievementScore500Desc',
    icon: '🏆',
    color: '#9B59B6',
    gradient: 'linear-gradient(135deg, #9B59B6 0%, #A569BD 100%)',
    requirement: { type: 'score', value: 500 },
    rarity: 'epic',
  },
  {
    id: 'score_1000',
    nameKey: 'achievementScore1000',
    descriptionKey: 'achievementScore1000Desc',
    icon: '👑',
    color: '#E74C3C',
    gradient: 'linear-gradient(135deg, #E74C3C 0%, #C0392B 100%)',
    requirement: { type: 'score', value: 1000 },
    rarity: 'legendary',
  },
  
  // Streak achievements
  {
    id: 'streak_3',
    nameKey: 'achievementStreak3',
    descriptionKey: 'achievementStreak3Desc',
    icon: '🔥',
    color: '#FF4500',
    gradient: 'linear-gradient(135deg, #FF4500 0%, #FF6B00 100%)',
    requirement: { type: 'streak', value: 3 },
    rarity: 'common',
  },
  {
    id: 'streak_5',
    nameKey: 'achievementStreak5',
    descriptionKey: 'achievementStreak5Desc',
    icon: '💥',
    color: '#FF6B00',
    gradient: 'linear-gradient(135deg, #FF6B00 0%, #FF8C00 100%)',
    requirement: { type: 'streak', value: 5 },
    rarity: 'rare',
  },
  {
    id: 'streak_10',
    nameKey: 'achievementStreak10',
    descriptionKey: 'achievementStreak10Desc',
    icon: '⚡',
    color: '#F1C40F',
    gradient: 'linear-gradient(135deg, #F1C40F 0%, #F39C12 100%)',
    requirement: { type: 'streak', value: 10 },
    rarity: 'epic',
  },
  
  // Perfect game achievements
  {
    id: 'perfect_round',
    nameKey: 'achievementPerfect',
    descriptionKey: 'achievementPerfectDesc',
    icon: '💎',
    color: '#3498DB',
    gradient: 'linear-gradient(135deg, #3498DB 0%, #2980B9 100%)',
    requirement: { type: 'perfect', value: 1 },
    rarity: 'rare',
  },
  {
    id: 'perfect_master',
    nameKey: 'achievementPerfectMaster',
    descriptionKey: 'achievementPerfectMasterDesc',
    icon: '🎯',
    color: '#1ABC9C',
    gradient: 'linear-gradient(135deg, #1ABC9C 0%, #16A085 100%)',
    requirement: { type: 'perfect', value: 5 },
    rarity: 'legendary',
  },
  
  // Boss achievements
  {
    id: 'boss_slayer',
    nameKey: 'achievementBossSlayer',
    descriptionKey: 'achievementBossSlayerDesc',
    icon: '🗡️',
    color: '#8E44AD',
    gradient: 'linear-gradient(135deg, #8E44AD 0%, #9B59B6 100%)',
    requirement: { type: 'boss', value: 1 },
    rarity: 'rare',
  },
  {
    id: 'boss_master',
    nameKey: 'achievementBossMaster',
    descriptionKey: 'achievementBossMasterDesc',
    icon: '⚔️',
    color: '#E74C3C',
    gradient: 'linear-gradient(135deg, #E74C3C 0%, #C0392B 100%)',
    requirement: { type: 'boss', value: 5 },
    rarity: 'legendary',
  },
  
  // Games played
  {
    id: 'games_5',
    nameKey: 'achievementGames5',
    descriptionKey: 'achievementGames5Desc',
    icon: '🎮',
    color: '#2ECC71',
    gradient: 'linear-gradient(135deg, #2ECC71 0%, #27AE60 100%)',
    requirement: { type: 'games', value: 5 },
    rarity: 'common',
  },
  {
    id: 'games_20',
    nameKey: 'achievementGames20',
    descriptionKey: 'achievementGames20Desc',
    icon: '🎲',
    color: '#3498DB',
    gradient: 'linear-gradient(135deg, #3498DB 0%, #2980B9 100%)',
    requirement: { type: 'games', value: 20 },
    rarity: 'rare',
  },
  {
    id: 'citrus_master',
    nameKey: 'achievementCitrusMaster',
    descriptionKey: 'achievementCitrusMasterDesc',
    icon: '🍊',
    color: '#FF8C00',
    gradient: 'linear-gradient(135deg, #FF8C00 0%, #FFD700 100%)',
    requirement: { type: 'games', value: 50 },
    rarity: 'legendary',
  },
];

export const rarityColors = {
  common: { bg: '#95A5A6', text: '#2C3E50', border: '#7F8C8D' },
  rare: { bg: '#3498DB', text: '#FFFFFF', border: '#2980B9' },
  epic: { bg: '#9B59B6', text: '#FFFFFF', border: '#8E44AD' },
  legendary: { bg: 'linear-gradient(135deg, #FFD700 0%, #FF8C00 50%, #FF6B6B 100%)', text: '#FFFFFF', border: '#FF8C00' },
};

export const rarityNames = {
  he: { common: 'נפוץ', rare: 'נדיר', epic: 'אפי', legendary: 'אגדי' },
  ar: { common: 'شائع', rare: 'نادر', epic: 'ملحمي', legendary: 'أسطوري' },
  en: { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' },
};
