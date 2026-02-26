import { Language } from '@/contexts/LanguageContext';

export type ProduceCategory = 'citrus' | 'tropical' | 'vegetables' | 'greens';

export interface ProduceItem {
  id: string;
  nameKey: string;
  category: ProduceCategory;
  emoji: string;
  color: string;
  vitamins: string[];
  season: { he: string; ar: string; en: string };
  origin: { he: string; ar: string; en: string };
  funFact: { he: string; ar: string; en: string };
  healthBenefit: { he: string; ar: string; en: string };
  letters: { he: string[]; ar: string[]; en: string[] };
}

export const produceItems: ProduceItem[] = [
  // === CITRUS ===
  {
    id: 'orange', nameKey: 'orange', category: 'citrus', emoji: '🍊', color: '#FF8C00',
    vitamins: ['C', 'B1', 'A'],
    season: { he: 'חורף', ar: 'شتاء', en: 'Winter' },
    origin: { he: 'דרום-מזרח אסיה', ar: 'جنوب شرق آسيا', en: 'Southeast Asia' },
    funFact: { he: 'תפוז אחד מכיל 100% מהמנה היומית של ויטמין C', ar: 'برتقالة واحدة تحتوي على 100% من الحصة اليومية من فيتامين سي', en: 'One orange contains 100% of your daily vitamin C' },
    healthBenefit: { he: 'מחזק את מערכת החיסון ושומר על עור בריא', ar: 'يقوي جهاز المناعة ويحافظ على بشرة صحية', en: 'Boosts immune system and keeps skin healthy' },
    letters: { he: ['ת','פ','ו','ז'], ar: ['ب','ر','ت','ق','ا','ل'], en: ['O','r','a','n','g','e'] },
  },
  {
    id: 'lemon', nameKey: 'lemon', category: 'citrus', emoji: '🍋', color: '#FFE135',
    vitamins: ['C', 'B6'],
    season: { he: 'כל השנה', ar: 'طوال السنة', en: 'Year-round' },
    origin: { he: 'צפון-מזרח הודו', ar: 'شمال شرق الهند', en: 'Northeast India' },
    funFact: { he: 'לימון שימש ימאים להגנה ממחלת הצפדינה', ar: 'استخدم البحارة الليمون للحماية من الأسقربوط', en: 'Sailors used lemons to prevent scurvy' },
    healthBenefit: { he: 'מסייע לעיכול ומנקה רעלים מהגוף', ar: 'يساعد في الهضم وينظف السموم من الجسم', en: 'Aids digestion and detoxifies the body' },
    letters: { he: ['ל','י','מ','ו','ן'], ar: ['ل','ي','م','و','ن'], en: ['L','e','m','o','n'] },
  },
  {
    id: 'lime', nameKey: 'lime', category: 'citrus', emoji: '🍋', color: '#32CD32',
    vitamins: ['C', 'K'],
    season: { he: 'קיץ', ar: 'صيف', en: 'Summer' },
    origin: { he: 'דרום-מזרח אסיה', ar: 'جنوب شرق آسيا', en: 'Southeast Asia' },
    funFact: { he: 'ליים הוא המרכיב העיקרי בגוואקמולה', ar: 'الليم هو المكون الرئيسي في الجواكامولي', en: 'Lime is the key ingredient in guacamole' },
    healthBenefit: { he: 'עשיר בנוגדי חמצון שמגנים על התאים', ar: 'غني بمضادات الأكسدة التي تحمي الخلايا', en: 'Rich in antioxidants that protect cells' },
    letters: { he: ['ל','י','י','ם'], ar: ['ل','ي','م'], en: ['L','i','m','e'] },
  },
  {
    id: 'grapefruit', nameKey: 'grapefruit', category: 'citrus', emoji: '🍊', color: '#FF6B6B',
    vitamins: ['C', 'A', 'B5'],
    season: { he: 'חורף-אביב', ar: 'شتاء-ربيع', en: 'Winter-Spring' },
    origin: { he: 'ברבדוס', ar: 'بربادوس', en: 'Barbados' },
    funFact: { he: 'אשכולית היא הכלאה טבעית בין תפוז לפומלה', ar: 'الجريب فروت هو تهجين طبيعي بين البرتقال والبوملي', en: 'Grapefruit is a natural hybrid of orange and pomelo' },
    healthBenefit: { he: 'עוזרת בשמירה על משקל תקין ולחץ דם', ar: 'يساعد في الحفاظ على الوزن الصحي وضغط الدم', en: 'Helps maintain healthy weight and blood pressure' },
    letters: { he: ['א','ש','כ','ו','ל','י','ת'], ar: ['ج','ر','ي','ب','ف','ر','و','ت'], en: ['G','r','a','p','e','f','r','u','i','t'] },
  },
  {
    id: 'clementine', nameKey: 'clementine', category: 'citrus', emoji: '🍊', color: '#FF7F50',
    vitamins: ['C', 'B1'],
    season: { he: 'חורף', ar: 'شتاء', en: 'Winter' },
    origin: { he: 'אלג׳יריה', ar: 'الجزائر', en: 'Algeria' },
    funFact: { he: 'קלמנטינה נקראת על שם הנזיר מארי קלמנט', ar: 'سميت الكلمنتينا على اسم الراهب ماري كليمان', en: 'Named after Brother Marie-Clément' },
    healthBenefit: { he: 'חטיף בריא מושלם לילדים - קל לקלף ומתוקה', ar: 'وجبة خفيفة صحية مثالية للأطفال - سهلة التقشير وحلوة', en: 'Perfect healthy snack for kids - easy to peel and sweet' },
    letters: { he: ['ק','ל','מ','נ','ט','י','נ','ה'], ar: ['ك','ل','م','ن','ت','ي','ن','ا'], en: ['C','l','e','m','e','n','t','i','n','e'] },
  },
  {
    id: 'pomelo', nameKey: 'pomelo', category: 'citrus', emoji: '🍈', color: '#ADFF2F',
    vitamins: ['C', 'B1', 'B2'],
    season: { he: 'חורף', ar: 'شتاء', en: 'Winter' },
    origin: { he: 'דרום-מזרח אסיה', ar: 'جنوب شرق آسيا', en: 'Southeast Asia' },
    funFact: { he: 'פומלה היא פרי ההדר הגדול ביותר בעולם', ar: 'البوملي هو أكبر فاكهة حمضية في العالم', en: 'Pomelo is the largest citrus fruit in the world' },
    healthBenefit: { he: 'מכיל אנזימים שמפרקים שומנים ומסייעים לעיכול', ar: 'يحتوي على إنزيمات تفكك الدهون وتساعد في الهضم', en: 'Contains enzymes that break down fats and aid digestion' },
    letters: { he: ['פ','ו','מ','ל','ה'], ar: ['ب','و','م','ل','ي'], en: ['P','o','m','e','l','o'] },
  },
  {
    id: 'tangerine', nameKey: 'tangerine', category: 'citrus', emoji: '🍊', color: '#FF9966',
    vitamins: ['C', 'A'],
    season: { he: 'חורף', ar: 'شتاء', en: 'Winter' },
    origin: { he: 'מרוקו', ar: 'المغرب', en: 'Morocco' },
    funFact: { he: 'השם מנדרינה בא מהעיר טנג׳ר במרוקו', ar: 'اسم اليوسفي يأتي من مدينة طنجة في المغرب', en: 'Named after the city of Tangier in Morocco' },
    healthBenefit: { he: 'עשירה בבטא-קרוטן שמגן על העיניים', ar: 'غنية بالبيتا كاروتين الذي يحمي العيون', en: 'Rich in beta-carotene which protects eyes' },
    letters: { he: ['מ','נ','ד','ר','י','נ','ה'], ar: ['ي','و','س','ف','ي'], en: ['T','a','n','g','e','r','i','n','e'] },
  },

  // === TROPICAL ===
  {
    id: 'mango', nameKey: 'mango', category: 'tropical', emoji: '🥭', color: '#FFB347',
    vitamins: ['C', 'A', 'E'],
    season: { he: 'קיץ', ar: 'صيف', en: 'Summer' },
    origin: { he: 'הודו', ar: 'الهند', en: 'India' },
    funFact: { he: 'מנגו הוא הפרי הנאכל ביותר בעולם', ar: 'المانجو هي الفاكهة الأكثر استهلاكاً في العالم', en: 'Mango is the most eaten fruit in the world' },
    healthBenefit: { he: 'מחזק את העיניים והעור בזכות ויטמין A', ar: 'يقوي العيون والبشرة بفضل فيتامين أ', en: 'Strengthens eyes and skin thanks to vitamin A' },
    letters: { he: ['מ','נ','ג','ו'], ar: ['م','ا','ن','ج','و'], en: ['M','a','n','g','o'] },
  },
  {
    id: 'pineapple', nameKey: 'pineapple', category: 'tropical', emoji: '🍍', color: '#FFD700',
    vitamins: ['C', 'B6', 'Mn'],
    season: { he: 'כל השנה', ar: 'طوال السنة', en: 'Year-round' },
    origin: { he: 'דרום אמריקה', ar: 'أمريكا الجنوبية', en: 'South America' },
    funFact: { he: 'אננס לוקח 2-3 שנים לגדול לפרי אחד!', ar: 'يستغرق الأناناس 2-3 سنوات لينمو ثمرة واحدة!', en: 'A pineapple takes 2-3 years to grow just one fruit!' },
    healthBenefit: { he: 'מכיל ברומלין - אנזים שמסייע לעיכול חלבונים', ar: 'يحتوي على البروميلين - إنزيم يساعد في هضم البروتينات', en: 'Contains bromelain - an enzyme that helps digest proteins' },
    letters: { he: ['א','נ','נ','ס'], ar: ['أ','ن','ا','ن','ا','س'], en: ['P','i','n','e','a','p','p','l','e'] },
  },
  {
    id: 'banana', nameKey: 'banana', category: 'tropical', emoji: '🍌', color: '#FFE135',
    vitamins: ['B6', 'C', 'K'],
    season: { he: 'כל השנה', ar: 'طوال السنة', en: 'Year-round' },
    origin: { he: 'פפואה גינאה החדשה', ar: 'بابوا غينيا الجديدة', en: 'Papua New Guinea' },
    funFact: { he: 'בננה היא למעשה עשב ענק, לא עץ!', ar: 'الموز هو في الواقع عشب عملاق، وليس شجرة!', en: 'A banana is actually a giant herb, not a tree!' },
    healthBenefit: { he: 'עשירה באשלגן ששומר על הלב והשרירים', ar: 'غنية بالبوتاسيوم الذي يحافظ على القلب والعضلات', en: 'Rich in potassium that keeps the heart and muscles healthy' },
    letters: { he: ['ב','נ','נ','ה'], ar: ['م','و','ز'], en: ['B','a','n','a','n','a'] },
  },
  {
    id: 'passionfruit', nameKey: 'passionfruit', category: 'tropical', emoji: '🫐', color: '#8B008B',
    vitamins: ['C', 'A', 'B2'],
    season: { he: 'קיץ-סתיו', ar: 'صيف-خريف', en: 'Summer-Fall' },
    origin: { he: 'ברזיל', ar: 'البرازيل', en: 'Brazil' },
    funFact: { he: 'יש מעל 500 סוגים שונים של פסיפלורה!', ar: 'هناك أكثر من 500 نوع مختلف من زهرة الآلام!', en: 'There are over 500 different species of passion fruit!' },
    healthBenefit: { he: 'עשיר בסיבים תזונתיים שמשפרים את העיכול', ar: 'غني بالألياف الغذائية التي تحسن الهضم', en: 'Rich in dietary fiber that improves digestion' },
    letters: { he: ['פ','ס','י','פ','ל','ו','ר','ה'], ar: ['م','ا','ر','ا','ك','و','ي','ا'], en: ['P','a','s','s','i','o','n'] },
  },
  {
    id: 'watermelon', nameKey: 'watermelon', category: 'tropical', emoji: '🍉', color: '#FF6B6B',
    vitamins: ['C', 'A', 'B6'],
    season: { he: 'קיץ', ar: 'صيف', en: 'Summer' },
    origin: { he: 'אפריקה', ar: 'أفريقيا', en: 'Africa' },
    funFact: { he: 'אבטיח מכיל 92% מים - מושלם לקיץ!', ar: 'البطيخ يحتوي على 92% ماء - مثالي للصيف!', en: 'Watermelon is 92% water - perfect for summer!' },
    healthBenefit: { he: 'מעולה לסיפוק נוזלים ומכיל ליקופן שמגן על הלב', ar: 'ممتاز لتعويض السوائل ويحتوي على اللايكوبين الذي يحمي القلب', en: 'Great for hydration and contains lycopene that protects the heart' },
    letters: { he: ['א','ב','ט','י','ח'], ar: ['ب','ط','ي','خ'], en: ['W','a','t','e','r','m','e','l','o','n'] },
  },

  // === VEGETABLES ===
  {
    id: 'tomato', nameKey: 'tomato', category: 'vegetables', emoji: '🍅', color: '#FF4444',
    vitamins: ['C', 'K', 'A'],
    season: { he: 'קיץ', ar: 'صيف', en: 'Summer' },
    origin: { he: 'מקסיקו', ar: 'المكسيك', en: 'Mexico' },
    funFact: { he: 'עגבנייה היא בוטנית פרי אבל נחשבת ירק במטבח!', ar: 'الطماطم هي فاكهة نباتياً ولكنها تعتبر خضار في المطبخ!', en: 'Tomato is botanically a fruit but treated as a vegetable!' },
    healthBenefit: { he: 'ליקופן בעגבנייה מגן מפני מחלות לב ועור', ar: 'اللايكوبين في الطماطم يحمي من أمراض القلب والجلد', en: 'Lycopene in tomatoes protects against heart and skin disease' },
    letters: { he: ['ע','ג','ב','נ','י','ה'], ar: ['ط','م','ا','ط','م'], en: ['T','o','m','a','t','o'] },
  },
  {
    id: 'carrot', nameKey: 'carrot', category: 'vegetables', emoji: '🥕', color: '#FF8C00',
    vitamins: ['A', 'K', 'B6'],
    season: { he: 'כל השנה', ar: 'طوال السنة', en: 'Year-round' },
    origin: { he: 'פרס (איראן)', ar: 'بلاد فارس (إيران)', en: 'Persia (Iran)' },
    funFact: { he: 'גזר היה במקור סגול! הכתום פותח בהולנד', ar: 'كان الجزر بنفسجياً في الأصل! اللون البرتقالي طُوّر في هولندا', en: 'Carrots were originally purple! Orange was bred in Holland' },
    healthBenefit: { he: 'בטא-קרוטן בגזר הופך לוויטמין A ומגן על העיניים', ar: 'البيتا كاروتين في الجزر يتحول إلى فيتامين أ ويحمي العيون', en: 'Beta-carotene in carrots converts to vitamin A and protects eyes' },
    letters: { he: ['ג','ז','ר'], ar: ['ج','ز','ر'], en: ['C','a','r','r','o','t'] },
  },
  {
    id: 'pepper', nameKey: 'pepper', category: 'vegetables', emoji: '🫑', color: '#FF0000',
    vitamins: ['C', 'A', 'B6'],
    season: { he: 'קיץ', ar: 'صيف', en: 'Summer' },
    origin: { he: 'מרכז אמריקה', ar: 'أمريكا الوسطى', en: 'Central America' },
    funFact: { he: 'פלפל אדום מכיל פי 3 יותר ויטמין C מתפוז!', ar: 'الفلفل الأحمر يحتوي على 3 أضعاف فيتامين سي من البرتقال!', en: 'Red pepper has 3x more vitamin C than an orange!' },
    healthBenefit: { he: 'מכיל הכי הרבה ויטמין C מכל הירקות', ar: 'يحتوي على أكثر فيتامين سي من أي خضار آخر', en: 'Contains the most vitamin C of any vegetable' },
    letters: { he: ['פ','ל','פ','ל'], ar: ['ف','ل','ف','ل'], en: ['P','e','p','p','e','r'] },
  },
  {
    id: 'cucumber', nameKey: 'cucumber', category: 'vegetables', emoji: '🥒', color: '#228B22',
    vitamins: ['K', 'C', 'Mg'],
    season: { he: 'קיץ', ar: 'صيف', en: 'Summer' },
    origin: { he: 'הודו', ar: 'الهند', en: 'India' },
    funFact: { he: 'מלפפון מכיל 96% מים - הירק הכי מרווה!', ar: 'الخيار يحتوي على 96% ماء - الخضار الأكثر إرواءً!', en: 'Cucumber is 96% water - the most hydrating vegetable!' },
    healthBenefit: { he: 'מרענן ומלחח את הגוף, מסייע לעור בריא', ar: 'منعش ومرطب للجسم، يساعد في الحفاظ على بشرة صحية', en: 'Refreshing and hydrating, helps maintain healthy skin' },
    letters: { he: ['מ','ל','פ','פ','ו','ן'], ar: ['خ','ي','ا','ر'], en: ['C','u','c','u','m','b','e','r'] },
  },

  // === GREENS ===
  {
    id: 'spinach', nameKey: 'spinach', category: 'greens', emoji: '🥬', color: '#006400',
    vitamins: ['K', 'A', 'C', 'Fe'],
    season: { he: 'חורף-אביב', ar: 'شتاء-ربيع', en: 'Winter-Spring' },
    origin: { he: 'פרס (איראן)', ar: 'بلاد فارس (إيران)', en: 'Persia (Iran)' },
    funFact: { he: 'פופאי הימאי אכל תרד כדי להיות חזק - ויש בזה אמת!', ar: 'كان باباي البحار يأكل السبانخ ليصبح قوياً - وهذا صحيح!', en: 'Popeye ate spinach to be strong - and there\'s truth to it!' },
    healthBenefit: { he: 'עשיר בברזל שמחזק את הדם ובויטמין K לעצמות', ar: 'غني بالحديد الذي يقوي الدم وفيتامين ك للعظام', en: 'Rich in iron for blood and vitamin K for bones' },
    letters: { he: ['ת','ר','ד'], ar: ['س','ب','ا','ن','خ'], en: ['S','p','i','n','a','c','h'] },
  },
  {
    id: 'broccoli', nameKey: 'broccoli', category: 'greens', emoji: '🥦', color: '#228B22',
    vitamins: ['C', 'K', 'A'],
    season: { he: 'חורף', ar: 'شتاء', en: 'Winter' },
    origin: { he: 'איטליה', ar: 'إيطاليا', en: 'Italy' },
    funFact: { he: 'ברוקולי הוא למעשה פרח שלא נפתח!', ar: 'البروكلي هو في الواقع زهرة لم تتفتح!', en: 'Broccoli is actually an unopened flower!' },
    healthBenefit: { he: 'סופר פוד! מכיל חומרים שמגנים מפני מחלות', ar: 'طعام خارق! يحتوي على مواد تحمي من الأمراض', en: 'Superfood! Contains compounds that protect against disease' },
    letters: { he: ['ב','ר','ו','ק','ו','ל','י'], ar: ['ب','ر','و','ك','ل','ي'], en: ['B','r','o','c','c','o','l','i'] },
  },
  {
    id: 'avocado', nameKey: 'avocado', category: 'greens', emoji: '🥑', color: '#568203',
    vitamins: ['K', 'E', 'C', 'B6'],
    season: { he: 'חורף-אביב', ar: 'شتاء-ربيع', en: 'Winter-Spring' },
    origin: { he: 'מקסיקו', ar: 'المكسيك', en: 'Mexico' },
    funFact: { he: 'אבוקדו הוא פרי! ונקרא גם "חמאת היער"', ar: 'الأفوكادو فاكهة! ويسمى أيضاً "زبدة الغابة"', en: 'Avocado is a fruit! Also called "butter of the forest"' },
    healthBenefit: { he: 'מכיל שומנים בריאים שמזינים את המוח והלב', ar: 'يحتوي على دهون صحية تغذي الدماغ والقلب', en: 'Contains healthy fats that nourish the brain and heart' },
    letters: { he: ['א','ב','ו','ק','ד','ו'], ar: ['أ','ف','و','ك','ا','د','و'], en: ['A','v','o','c','a','d','o'] },
  },
];

export const categoryInfo: Record<ProduceCategory, {
  nameKey: string;
  color: string;
  gradient: string;
  emoji: string;
}> = {
  citrus: { nameKey: 'zoneCitrus', color: '#FF8C00', gradient: 'linear-gradient(135deg, #FF8C00, #FFB347)', emoji: '🍊' },
  tropical: { nameKey: 'zoneTropical', color: '#FFD700', gradient: 'linear-gradient(135deg, #FFD700, #FF6B6B)', emoji: '🌴' },
  vegetables: { nameKey: 'zoneVegetables', color: '#FF4444', gradient: 'linear-gradient(135deg, #FF4444, #FF7F50)', emoji: '🥕' },
  greens: { nameKey: 'zoneGreens', color: '#228B22', gradient: 'linear-gradient(135deg, #228B22, #7CFC00)', emoji: '🥬' },
};

export function getProduceByCategory(category: ProduceCategory): ProduceItem[] {
  return produceItems.filter(p => p.category === category);
}

export function getRandomProduce(count: number, exclude?: string): ProduceItem[] {
  const available = exclude ? produceItems.filter(p => p.id !== exclude) : [...produceItems];
  const shuffled = available.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
