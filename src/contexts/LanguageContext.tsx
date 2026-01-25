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
    he: 'בוס ההדרים',
    ar: 'تحدي الحمضيات',
    en: 'Citrus Boss',
  },
  bossModeDesc: {
    he: 'הכיתה נגד הבוס!',
    ar: 'الصف ضد الحمضيات!',
    en: 'Class vs. the Boss!',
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
    he: 'סופר סטאר!',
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
