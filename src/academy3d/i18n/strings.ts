export type Language = 'en' | 'he' | 'ar';

export const LANGUAGES: { id: Language; label: string; dir: 'ltr' | 'rtl' }[] = [
  { id: 'en', label: 'English', dir: 'ltr' },
  { id: 'he', label: 'עברית', dir: 'rtl' },
  { id: 'ar', label: 'العربية', dir: 'rtl' },
];

type Trio = { en: string; he: string; ar: string };

// Single source of truth for every visible string. Every key has all three
// languages so nothing ever renders blank.
export const STRINGS: Record<string, Trio> = {
  'academy.title': { en: 'KidGenius Academy', he: 'אקדמיית הגאונים', ar: 'أكاديمية النوابغ' },
  'academy.loading': { en: 'Warming up the magic…', he: 'מחממים את הקסם…', ar: 'نُجهّز السحر…' },
  'academy.enter': { en: 'Enter the Academy', he: 'כניסה לאקדמיה', ar: 'ادخل الأكاديمية' },
  'academy.stars': { en: 'Stars', he: 'כוכבים', ar: 'نجوم' },
  'academy.mute': { en: 'Mute', he: 'השתק', ar: 'كتم' },
  'academy.unmute': { en: 'Sound on', he: 'הפעל קול', ar: 'تشغيل الصوت' },
  'academy.back': { en: 'Back to Hub', he: 'חזרה למרכז', ar: 'العودة للساحة' },
  'academy.travelling': { en: 'Flying…', he: 'טסים…', ar: 'نُحلّق…' },
  'academy.tapToPlay': { en: 'Tap the glowing things!', he: 'הקישו על הדברים הזוהרים!', ar: 'انقر على الأشياء المتوهجة!' },
  'academy.webglTitle': { en: '3D is not available', he: 'תלת-ממד אינו זמין', ar: 'الوضع ثلاثي الأبعاد غير متاح' },
  'academy.webglBody': {
    en: 'Your device could not start the 3D world. You can still explore the classic games.',
    he: 'המכשיר לא הצליח להפעיל את העולם התלת-ממדי. אפשר עדיין לשחק במשחקים הקלאסיים.',
    ar: 'تعذّر تشغيل العالم ثلاثي الأبعاد على جهازك. لا يزال بإمكانك تجربة الألعاب الكلاسيكية.',
  },
  'academy.classicGames': { en: 'Open classic games', he: 'פתח משחקים קלאסיים', ar: 'افتح الألعاب الكلاسيكية' },
  'academy.start': { en: 'Start the adventure', he: 'מתחילים בהרפתקה', ar: 'لنبدأ المغامرة' },
  'academy.intro': {
    en: 'Welcome to KidGenius Academy! Tap a glowing portal to explore ten magical worlds.',
    he: 'ברוכים הבאים לאקדמיית הגאונים! הקישו על שער זוהר כדי לחקור עשרה עולמות קסומים.',
    ar: 'أهلاً بك في أكاديمية النوابغ! انقر على بوابة متوهجة لاستكشاف عشرة عوالم سحرية.',
  },
  'academy.replay': { en: 'Hear again', he: 'להשמיע שוב', ar: 'استمع مجددًا' },
  'narrate.greeting': {
    en: 'Hello explorer! I am Cosmo. Choose a glowing portal and let the learning begin!',
    he: 'שלום חוקר! אני קוסמו. בחרו שער זוהר ונתחיל ללמוד!',
    ar: 'مرحبًا أيها المستكشف! أنا كوزمو. اختر بوابة متوهجة ولنبدأ التعلّم!',
  },

  // World names
  'world.hub': { en: 'Academy Hub', he: 'מרכז האקדמיה', ar: 'ساحة الأكاديمية' },
  'world.citrus': { en: 'Citrus Market', he: 'שוק ההדרים', ar: 'سوق الحمضيات' },
  'world.logic': { en: 'Logic Lab', he: 'מעבדת ההיגיון', ar: 'مختبر المنطق' },
  'world.anatomy': { en: 'Anatomy World', he: 'עולם הגוף', ar: 'عالم الجسم' },
  'world.garden': { en: 'Science Garden', he: 'גן המדע', ar: 'حديقة العلوم' },
  'world.animals': { en: 'Animal Kingdom', he: 'ממלכת החיות', ar: 'مملكة الحيوان' },
  'world.music': { en: 'Music Stage', he: 'במת המוזיקה', ar: 'منصة الموسيقى' },
  'world.feelings': { en: 'Feelings World', he: 'עולם הרגשות', ar: 'عالم المشاعر' },
  'world.language': { en: 'Language Universe', he: 'יקום השפות', ar: 'كون اللغات' },
  'world.finale': { en: 'Grand Finale', he: 'הטקס הגדול', ar: 'الختام الكبير' },

  // World prompts
  'prompt.hub': { en: 'Pick a glowing portal to begin your adventure!', he: 'בחרו שער זוהר כדי להתחיל בהרפתקה!', ar: 'اختر بوابة متوهجة لتبدأ مغامرتك!' },
  'prompt.citrus': { en: 'Build whole oranges from the halves and quarters.', he: 'הרכיבו תפוזים שלמים מחצאים ורבעים.', ar: 'كوّن برتقالات كاملة من الأنصاف والأرباع.' },
  'prompt.logic': { en: 'Tap arrows to guide Pixel to the battery.', he: 'הקישו על חצים כדי להוביל את פיקסל לסוללה.', ar: 'انقر الأسهم لتوجيه بيكسل إلى البطارية.' },
  'prompt.anatomy': { en: 'Tap RUN to see the heart beat faster!', he: 'הקישו על ריצה כדי לראות את הלב פועם מהר!', ar: 'انقر "اركض" لترى القلب ينبض أسرع!' },
  'prompt.garden': { en: 'Tap the cloud and the sun to grow the flower.', he: 'הקישו על הענן והשמש כדי לגדל את הפרח.', ar: 'انقر الغيمة والشمس لتنمو الزهرة.' },
  'prompt.animals': { en: 'Send each animal to its right home.', he: 'שלחו כל חיה לבית הנכון שלה.', ar: 'أرسل كل حيوان إلى موطنه الصحيح.' },
  'prompt.music': { en: 'Repeat the melody Cosmo plays.', he: 'חזרו על המנגינה של קוסמו.', ar: 'كرّر اللحن الذي يعزفه كوزمو.' },
  'prompt.feelings': { en: 'Choose kindness to fill the world with color.', he: 'בחרו בטוב לב כדי למלא את העולם בצבע.', ar: 'اختر اللطف لتملأ العالم بالألوان.' },
  'prompt.language': { en: 'Connect the letters to spell the word.', he: 'חברו את האותיות כדי לאיית את המילה.', ar: 'اربط الحروف لتكتب الكلمة.' },
  'prompt.finale': { en: 'Open the three locks to graduate!', he: 'פתחו את שלושת המנעולים כדי לסיים!', ar: 'افتح الأقفال الثلاثة لتتخرّج!' },

  // Interaction feedback
  'fx.great': { en: 'Great job!', he: 'כל הכבוד!', ar: 'أحسنت!' },
  'fx.again': { en: 'Try again!', he: 'נסו שוב!', ar: 'حاول مرة أخرى!' },
  'fx.run': { en: 'Run!', he: 'רוצו!', ar: 'اركض!' },
  'fx.rest': { en: 'Rest', he: 'מנוחה', ar: 'استرح' },
  'fx.bpm': { en: 'BPM', he: 'פעימות', ar: 'نبضة' },
  'fx.listen': { en: 'Listen', he: 'הקשבה', ar: 'استمع' },
  'fx.yourTurn': { en: 'Your turn', he: 'תורכם', ar: 'دورك' },
  'fx.kind': { en: 'Help Sara', he: 'לעזור לשרה', ar: 'ساعد سارة' },
  'fx.ignore': { en: 'Walk away', he: 'להתעלם', ar: 'تجاهل' },
  'fx.locksOpen': { en: 'lock(s) open', he: 'מנעולים פתוחים', ar: 'قفل مفتوح' },
  'fx.graduated': { en: 'You graduated! 🎓', he: 'סיימתם! 🎓', ar: 'لقد تخرّجت! 🎓' },
};

export function translate(key: string, language: Language): string {
  const entry = STRINGS[key];
  if (!entry) return key;
  return entry[language] || entry.en;
}
