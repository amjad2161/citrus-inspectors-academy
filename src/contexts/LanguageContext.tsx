import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'he' | 'ar' | 'en';

interface Translations {
  [key: string]: {
    he: string;
    ar: string;
    en: string;
  };
}

export const translations: Translations = {
  // App Title & Branding
  appTitle: {
    he: 'מפקחי ההדרים',
    ar: 'مُفَتِّش الحمضيات',
    en: 'Citrus Inspectors',
  },
  inspector: {
    he: 'מפקח',
    ar: 'مُفَتِّش',
    en: 'Inspector',
  },
  welcome: {
    he: 'ברוכים הבאים!',
    ar: 'أهلاً وسهلاً!',
    en: 'Welcome!',
  },
  chooseLanguage: {
    he: 'בחרו שפה',
    ar: 'اختر اللغة',
    en: 'Choose Language',
  },
  startGame: {
    he: 'התחילו לשחק',
    ar: 'ابدأ اللعب',
    en: 'Start Playing',
  },
  selectGame: {
    he: 'בחרו משחק',
    ar: 'اختر لعبة',
    en: 'Select a Game',
  },
  
  // Game Names
  visualId: {
    he: 'זיהוי פרי',
    ar: 'تعرّف على الفاكهة',
    en: 'Fruit ID',
  },
  visualIdDesc: {
    he: 'זהו את פרי ההדר בתמונה',
    ar: 'تعرّف على الحمضيات في الصورة',
    en: 'Identify the citrus fruit',
  },
  matching: {
    he: 'התאמה',
    ar: 'مطابقة',
    en: 'Matching',
  },
  matchingDesc: {
    he: 'התאימו מילים לתמונות',
    ar: 'طابق الكلمات بالصور',
    en: 'Match words to pictures',
  },
  letterBox: {
    he: 'ארגז אותיות',
    ar: 'صندوق الحروف',
    en: 'Letter Box',
  },
  letterBoxDesc: {
    he: 'בנו מילים מאותיות',
    ar: 'ركّب الكلمات من الحروف',
    en: 'Build words from letters',
  },
  sorting: {
    he: 'מיון',
    ar: 'فرز',
    en: 'Sorting',
  },
  sortingDesc: {
    he: 'מיינו פירות לפי תכונות',
    ar: 'رتّب الفواكه حسب الصفات',
    en: 'Sort fruits by properties',
  },
  memory: {
    he: 'זיכרון',
    ar: 'ذاكرة',
    en: 'Memory',
  },
  memoryDesc: {
    he: 'מצאו זוגות תואמים',
    ar: 'ابحث عن الأزواج المتطابقة',
    en: 'Find matching pairs',
  },
  bossMode: {
    he: 'אלוף ההדרים',
    ar: 'تحدي الحمضيات',
    en: 'Citrus Boss',
  },
  bossModeDesc: {
    he: 'הכיתה נגד האלוף!',
    ar: 'الصف ضد الحمضيات!',
    en: 'Class vs. the Boss!',
  },
  trivia: {
    he: 'חידון הדרים',
    ar: 'مسابقة الحمضيات',
    en: 'Citrus Trivia',
  },
  triviaDesc: {
    he: 'שאלות על ויטמינים ותזונה',
    ar: 'أسئلة عن الفيتامينات والتغذية',
    en: 'Questions about vitamins & nutrition',
  },
  puzzle: {
    he: 'פאזל הפרדס',
    ar: 'أحجية البستان',
    en: 'Orchard Puzzle',
  },
  puzzleDesc: {
    he: 'פאזל מרחבי — סדרו מוצרים במיקום הנכון',
    ar: 'أحجية مكانية — رتبوا المنتجات في المكان الصحيح',
    en: 'Spatial puzzle — place produce in the right spot',
  },
  creative: {
    he: 'סטודיו יצירתי',
    ar: 'ستوديو إبداعي',
    en: 'Creative Studio',
  },
  creativeDesc: {
    he: 'בנו מתכון בריא מפירות וירקות',
    ar: 'ابنوا وصفة صحية من الفواكه والخضروات',
    en: 'Build a healthy recipe from fruits and veggies',
  },

  // Fruits
  orange: {
    he: 'תפוז',
    ar: 'برتقال',
    en: 'Orange',
  },
  lemon: {
    he: 'לימון',
    ar: 'ليمون',
    en: 'Lemon',
  },
  lime: {
    he: 'ליים',
    ar: 'ليم أخضر',
    en: 'Lime',
  },
  grapefruit: {
    he: 'אשכולית',
    ar: 'جريب فروت',
    en: 'Grapefruit',
  },
  clementine: {
    he: 'קלמנטינה',
    ar: 'كلمنتينا',
    en: 'Clementine',
  },
  pomelo: {
    he: 'פומלה',
    ar: 'بوملي',
    en: 'Pomelo',
  },
  tangerine: {
    he: 'מנדרינה',
    ar: 'يوسفي',
    en: 'Tangerine',
  },
  kumquat: {
    he: 'קומקווט',
    ar: 'كمكوات',
    en: 'Kumquat',
  },

  // New produce
  mango: { he: 'מנגו', ar: 'مانجو', en: 'Mango' },
  pineapple: { he: 'אננס', ar: 'أناناس', en: 'Pineapple' },
  banana: { he: 'בננה', ar: 'موز', en: 'Banana' },
  passionfruit: { he: 'פסיפלורה', ar: 'ماراكويا', en: 'Passion Fruit' },
  watermelon: { he: 'אבטיח', ar: 'بطيخ', en: 'Watermelon' },
  tomato: { he: 'עגבנייה', ar: 'طماطم', en: 'Tomato' },
  carrot: { he: 'גזר', ar: 'جزر', en: 'Carrot' },
  pepper: { he: 'פלפל', ar: 'فلفل', en: 'Pepper' },
  cucumber: { he: 'מלפפון', ar: 'خيار', en: 'Cucumber' },
  spinach: { he: 'תרד', ar: 'سبانخ', en: 'Spinach' },
  broccoli: { he: 'ברוקולי', ar: 'بروكلي', en: 'Broccoli' },
  avocado: { he: 'אבוקדו', ar: 'أفوكادو', en: 'Avocado' },

  // Orchard zones
  zoneCitrus: { he: 'מטע ההדרים', ar: 'بستان الحمضيات', en: 'Citrus Grove' },
  zoneTropical: { he: 'החממה הטרופית', ar: 'الدفيئة الاستوائية', en: 'Tropical Greenhouse' },
  zoneVegetables: { he: 'גינת הירקות', ar: 'حديقة الخضروات', en: 'Vegetable Garden' },
  zoneGreens: { he: 'פינת הירוקים', ar: 'ركن الخضراوات الورقية', en: 'Greens Corner' },

  // Orchard UI
  orchardTitle: { he: 'הפרדס הקסום', ar: 'البستان السحري', en: 'The Magic Orchard' },
  orchardSubtitle: { he: 'צאו למסע בין הפירות והירקות!', ar: 'انطلقوا في رحلة بين الفواكه والخضروات!', en: 'Explore the world of fruits and vegetables!' },
  farmerWelcome: { he: 'שלום! אני עמוס האיכר. בואו ללמוד על פירות וירקות!', ar: 'مرحباً! أنا عاموس المزارع. تعالوا نتعلم عن الفواكه والخضروات!', en: "Hello! I'm Amos the Farmer. Let's learn about fruits and vegetables!" },
  exploreZone: { he: 'חקרו את האזור', ar: 'استكشفوا المنطقة', en: 'Explore the zone' },
  learnMore: { he: 'למדו עוד', ar: 'تعلم المزيد', en: 'Learn more' },
  enterOrchard: { he: 'כנסו לפרדס', ar: 'ادخلوا البستان', en: 'Enter the Orchard' },

  // Juice Squeeze game
  juiceSqueeze: { he: 'סחיטת מיצים', ar: 'عصر العصير', en: 'Juice Squeeze' },
  juiceSqueezeDesc: { he: 'סחטו פרי וגלו מה בפנים', ar: 'اعصر الفاكهة واكتشف ما بداخلها', en: 'Squeeze fruit and discover what\'s inside' },

  // Colors
  colorOrange: {
    he: 'כתום',
    ar: 'برتقالي',
    en: 'Orange',
  },
  colorYellow: {
    he: 'צהוב',
    ar: 'أصفر',
    en: 'Yellow',
  },
  colorGreen: {
    he: 'ירוק',
    ar: 'أخضر',
    en: 'Green',
  },
  colorPink: {
    he: 'ורוד',
    ar: 'وردي',
    en: 'Pink',
  },

  // Tastes
  sour: {
    he: 'חמוץ',
    ar: 'حامض',
    en: 'Sour',
  },
  sweet: {
    he: 'מתוק',
    ar: 'حلو',
    en: 'Sweet',
  },
  bitter: {
    he: 'מר',
    ar: 'مُرّ',
    en: 'Bitter',
  },
  juicy: {
    he: 'עסיסי',
    ar: 'عصيري',
    en: 'Juicy',
  },

  // Parts of fruit
  peel: {
    he: 'קליפה',
    ar: 'قشرة',
    en: 'Peel',
  },
  segments: {
    he: 'פלחים',
    ar: 'شرائح',
    en: 'Segments',
  },
  seeds: {
    he: 'גרעינים',
    ar: 'بذور',
    en: 'Seeds',
  },
  juice: {
    he: 'מיץ',
    ar: 'عصير',
    en: 'Juice',
  },

  // Feedback
  correct: {
    he: 'נכון!',
    ar: 'صحيح!',
    en: 'Correct!',
  },
  incorrect: {
    he: 'לא נכון',
    ar: 'غير صحيح',
    en: 'Incorrect',
  },
  almostThere: {
    he: 'כמעט!',
    ar: 'تقريباً!',
    en: 'Almost!',
  },
  tryAgain: {
    he: 'נסו שוב',
    ar: 'حاول مرة أخرى',
    en: 'Try Again',
  },
  excellent: {
    he: 'מצוין!',
    ar: 'ممتاز!',
    en: 'Excellent!',
  },
  amazing: {
    he: 'מדהים!',
    ar: 'رائع!',
    en: 'Amazing!',
  },
  fantastic: {
    he: 'פנטסטי!',
    ar: 'خيالي!',
    en: 'Fantastic!',
  },
  superStar: {
    he: 'כוכב על!',
    ar: 'نجم خارق!',
    en: 'Super Star!',
  },
  keepGoing: {
    he: 'המשיכו כך!',
    ar: 'استمروا!',
    en: 'Keep Going!',
  },
  
  // Game UI
  score: {
    he: 'ניקוד',
    ar: 'النقاط',
    en: 'Score',
  },
  level: {
    he: 'שלב',
    ar: 'المستوى',
    en: 'Level',
  },
  round: {
    he: 'סבב',
    ar: 'جولة',
    en: 'Round',
  },
  next: {
    he: 'הבא',
    ar: 'التالي',
    en: 'Next',
  },
  back: {
    he: 'חזרה',
    ar: 'رجوع',
    en: 'Back',
  },
  home: {
    he: 'בית',
    ar: 'الرئيسية',
    en: 'Home',
  },
  settings: {
    he: 'הגדרות',
    ar: 'إعدادات',
    en: 'Settings',
  },
  sound: {
    he: 'צליל',
    ar: 'صوت',
    en: 'Sound',
  },
  music: {
    he: 'מוזיקה',
    ar: 'موسيقى',
    en: 'Music',
  },
  
  // Teacher Controls
  teacherPanel: {
    he: 'לוח מורה',
    ar: 'لوحة المعلم',
    en: 'Teacher Panel',
  },
  competition: {
    he: 'תחרות',
    ar: 'مسابقة',
    en: 'Competition',
  },
  cooperation: {
    he: 'שיתוף פעולה',
    ar: 'تعاون',
    en: 'Cooperation',
  },
  practice: {
    he: 'אימון',
    ar: 'تدريب',
    en: 'Practice',
  },
  projectorMode: {
    he: 'מצב מקרן',
    ar: 'وضع العرض',
    en: 'Projector Mode',
  },
  questionsPerRound: {
    he: 'שאלות בסבב',
    ar: 'أسئلة في الجولة',
    en: 'Questions per Round',
  },

  // Certificate
  certificate: {
    he: 'תעודה',
    ar: 'شهادة',
    en: 'Certificate',
  },
  certificateTitle: {
    he: 'תעודת מפקח הדרים',
    ar: 'شهادة مُفَتِّش الحمضيات',
    en: 'Citrus Inspector Certificate',
  },
  beginner: {
    he: 'מתחיל',
    ar: 'مبتدئ',
    en: 'Beginner',
  },
  advanced: {
    he: 'מתקדם',
    ar: 'متقدم',
    en: 'Advanced',
  },
  expert: {
    he: 'מומחה',
    ar: 'خبير',
    en: 'Expert',
  },
  master: {
    he: 'מאסטר',
    ar: 'ماستر',
    en: 'Master',
  },

  // Questions
  whatFruitIsThis: {
    he: 'מה הפרי הזה?',
    ar: 'ما هذه الفاكهة؟',
    en: 'What fruit is this?',
  },
  buildTheWord: {
    he: 'בנו את המילה',
    ar: 'ركّب الكلمة',
    en: 'Build the word',
  },
  matchTheWord: {
    he: 'התאימו את המילה',
    ar: 'طابق الكلمة',
    en: 'Match the word',
  },
  findThePair: {
    he: 'מצאו את הזוג',
    ar: 'ابحث عن الزوج',
    en: 'Find the pair',
  },

  // Vitamin C facts
  vitaminCFact: {
    he: 'פירות הדר עשירים בוויטמין C!',
    ar: 'الحمضيات غنية بفيتامين سي!',
    en: 'Citrus fruits are rich in Vitamin C!',
  },

  // Achievements
  achievements: {
    he: 'הישגים',
    ar: 'الإنجازات',
    en: 'Achievements',
  },
  achievementUnlocked: {
    he: 'הישג חדש!',
    ar: 'إنجاز جديد!',
    en: 'Achievement Unlocked!',
  },
  totalScore: {
    he: 'ניקוד כולל',
    ar: 'النقاط الكلية',
    en: 'Total Score',
  },
  maxStreak: {
    he: 'רצף מקסימלי',
    ar: 'أطول سلسلة',
    en: 'Max Streak',
  },
  perfectGames: {
    he: 'משחקים מושלמים',
    ar: 'ألعاب مثالية',
    en: 'Perfect Games',
  },
  bossesDefeated: {
    he: 'אלופים שהובסו',
    ar: 'رؤساء مهزومون',
    en: 'Bosses Defeated',
  },
  
  // Achievement names
  achievementFirstPoints: {
    he: 'צעדים ראשונים',
    ar: 'الخطوات الأولى',
    en: 'First Steps',
  },
  achievementFirstPointsDesc: {
    he: 'צברו 10 נקודות',
    ar: 'اجمع 10 نقاط',
    en: 'Earn 10 points',
  },
  achievementScore50: {
    he: 'אספן נקודות',
    ar: 'جامع النقاط',
    en: 'Point Collector',
  },
  achievementScore50Desc: {
    he: 'צברו 50 נקודות',
    ar: 'اجمع 50 نقطة',
    en: 'Earn 50 points',
  },
  achievementScore100: {
    he: 'כוכב עולה',
    ar: 'نجم صاعد',
    en: 'Rising Star',
  },
  achievementScore100Desc: {
    he: 'צברו 100 נקודות',
    ar: 'اجمع 100 نقطة',
    en: 'Earn 100 points',
  },
  achievementScore500: {
    he: 'מאסטר ניקוד',
    ar: 'سيد النقاط',
    en: 'Score Master',
  },
  achievementScore500Desc: {
    he: 'צברו 500 נקודות',
    ar: 'اجمع 500 نقطة',
    en: 'Earn 500 points',
  },
  achievementScore1000: {
    he: 'מלך ההדרים',
    ar: 'ملك الحمضيات',
    en: 'Citrus King',
  },
  achievementScore1000Desc: {
    he: 'צברו 1000 נקודות',
    ar: 'اجمع 1000 نقطة',
    en: 'Earn 1000 points',
  },
  achievementStreak3: {
    he: 'רצף חם',
    ar: 'سلسلة ساخنة',
    en: 'Hot Streak',
  },
  achievementStreak3Desc: {
    he: '3 תשובות נכונות ברצף',
    ar: '3 إجابات صحيحة متتالية',
    en: '3 correct answers in a row',
  },
  achievementStreak5: {
    he: 'על גלגל',
    ar: 'في قمة الأداء',
    en: 'On Fire',
  },
  achievementStreak5Desc: {
    he: '5 תשובות נכונות ברצף',
    ar: '5 إجابات صحيحة متتالية',
    en: '5 correct answers in a row',
  },
  achievementStreak10: {
    he: 'בלתי ניתן לעצירה',
    ar: 'لا يمكن إيقافه',
    en: 'Unstoppable',
  },
  achievementStreak10Desc: {
    he: '10 תשובות נכונות ברצף',
    ar: '10 إجابات صحيحة متتالية',
    en: '10 correct answers in a row',
  },
  achievementPerfect: {
    he: 'סבב מושלם',
    ar: 'جولة مثالية',
    en: 'Perfect Round',
  },
  achievementPerfectDesc: {
    he: 'סיימו סבב ללא טעויות',
    ar: 'أنهِ جولة بدون أخطاء',
    en: 'Complete a round with no mistakes',
  },
  achievementPerfectMaster: {
    he: 'מושלמות מוחלטת',
    ar: 'الكمال المطلق',
    en: 'Absolute Perfection',
  },
  achievementPerfectMasterDesc: {
    he: '5 סבבים מושלמים',
    ar: '5 جولات مثالية',
    en: '5 perfect rounds',
  },
  achievementBossSlayer: {
    he: 'מכריע אלופים',
    ar: 'قاتل الرؤساء',
    en: 'Boss Slayer',
  },
  achievementBossSlayerDesc: {
    he: 'הביסו את אלוף ההדרים',
    ar: 'اهزم رئيس الحمضيات',
    en: 'Defeat the Citrus Boss',
  },
  achievementBossMaster: {
    he: 'שליט האלופים',
    ar: 'سيد الرؤساء',
    en: 'Boss Master',
  },
  achievementBossMasterDesc: {
    he: 'הביסו 5 אלופים',
    ar: 'اهزم 5 رؤساء',
    en: 'Defeat 5 bosses',
  },
  achievementGames5: {
    he: 'שחקן פעיל',
    ar: 'لاعب نشط',
    en: 'Active Player',
  },
  achievementGames5Desc: {
    he: 'שחקו 5 משחקים',
    ar: 'العب 5 ألعاب',
    en: 'Play 5 games',
  },
  achievementGames20: {
    he: 'שחקן מסור',
    ar: 'لاعب مخلص',
    en: 'Dedicated Player',
  },
  achievementGames20Desc: {
    he: 'שחקו 20 משחקים',
    ar: 'العب 20 لعبة',
    en: 'Play 20 games',
  },
  achievementCitrusMaster: {
    he: 'מומחה הדרים',
    ar: 'سيد الحمضيات',
    en: 'Citrus Master',
  },
  achievementCitrusMasterDesc: {
    he: 'שחקו 50 משחקים',
    ar: 'العب 50 لعبة',
    en: 'Play 50 games',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('he');

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }
    return translation[language];
  };

  const dir = language === 'en' ? 'ltr' : 'rtl';
  const isRTL = dir === 'rtl';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir, isRTL }}>
      <div dir={dir} lang={language}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
