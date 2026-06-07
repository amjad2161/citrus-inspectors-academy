import React, { useState, useEffect, useCallback } from 'react';
import { useGame, getStreakMultiplier } from '@/contexts/GameContext';
import { useLanguage, Language } from '@/contexts/LanguageContext';
import { produceItems } from '@/data/produceData';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { SpeakButton } from '@/components/SpeakButton';
import { playSound, playCategorySound, playComboSound, initAudio } from '@/utils/sounds';
import { motion, AnimatePresence } from 'framer-motion';
import ComboBurst from '@/components/ComboBurst';
import ScorePopup, { useScorePopups } from '@/components/ScorePopup';
import StreakCounter from '@/components/StreakCounter';
import { Lightbulb, Heart, Zap, Apple, History, Leaf, ChefHat } from 'lucide-react';

interface TriviaQuestion {
  id: string;
  question: { he: string; ar: string; en: string };
  options: { he: string[]; ar: string[]; en: string[] };
  correctIndex: number;
  category: 'vitamin' | 'nutrition' | 'health' | 'fun' | 'history' | 'growing' | 'recipes';
  icon: React.ReactNode;
  funFact?: { he: string; ar: string; en: string };
}

const triviaQuestions: TriviaQuestion[] = [
  // === CITRUS ===
  { id: 'vitC_orange', question: { he: 'כמה ויטמין C יש בתפוז אחד?', ar: 'كم فيتامين سي في برتقالة واحدة؟', en: 'How much Vitamin C is in one orange?' }, options: { he: ['30 מ"ג', '70 מ"ג', '100 מ"ג', '150 מ"ג'], ar: ['30 ملغ', '70 ملغ', '100 ملغ', '150 ملغ'], en: ['30 mg', '70 mg', '100 mg', '150 mg'] }, correctIndex: 1, category: 'vitamin', icon: <Zap className="w-6 h-6" />, funFact: { he: 'תפוז אחד מכיל 100% מהמנה היומית של ויטמין C!', ar: 'برتقالة واحدة تحتوي على 100% من الحصة اليومية من فيتامين سي!', en: 'One orange has 100% of your daily vitamin C!' } },
  { id: 'grapefruit_hybrid', question: { he: 'האשכולית היא הכלאה בין מה למה?', ar: 'الجريب فروت هو تهجين بين ماذا وماذا؟', en: 'Grapefruit is a hybrid of what?' }, options: { he: ['לימון ותפוז', 'תפוז ופומלה', 'ליים ופומלה', 'לימון וליים'], ar: ['ليمون وبرتقال', 'برتقال وبوملي', 'ليم وبوملي', 'ليمون وليم'], en: ['Lemon & orange', 'Orange & pomelo', 'Lime & pomelo', 'Lemon & lime'] }, correctIndex: 1, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'אשכולית היא הכלאה טבעית בין תפוז לפומלה!', ar: 'الجريب فروت هو تهجين طبيعي بين البرتقال والبوملي!', en: 'Grapefruit is a natural hybrid of orange and pomelo!' } },
  { id: 'lemon_sailors', question: { he: 'מפני איזו מחלה הגנו מלחים עם לימונים?', ar: 'من أي مرض حمى البحارة أنفسهم بالليمون؟', en: 'What disease did sailors prevent with lemons?' }, options: { he: ['שפעת', 'צפדינה', 'כאב ראש', 'עייפות'], ar: ['الإنفلونزا', 'الإسقربوط', 'الصداع', 'التعب'], en: ['Flu', 'Scurvy', 'Headache', 'Fatigue'] }, correctIndex: 1, category: 'health', icon: <Heart className="w-6 h-6" />, funFact: { he: 'לימון שימש ימאים להגנה ממחלת הצפדינה!', ar: 'استخدم البحارة الليمون للحماية من الأسقربوط!', en: 'Sailors used lemons to prevent scurvy!' } },
  { id: 'pomelo_biggest', question: { he: 'מה פרי ההדר הגדול ביותר בעולם?', ar: 'ما هي أكبر فاكهة حمضية في العالم؟', en: 'What is the largest citrus fruit?' }, options: { he: ['תפוז', 'אשכולית', 'פומלה', 'לימון'], ar: ['برتقال', 'جريب فروت', 'بوملي', 'ليمون'], en: ['Orange', 'Grapefruit', 'Pomelo', 'Lemon'] }, correctIndex: 2, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'פומלה היא פרי ההדר הגדול ביותר בעולם!', ar: 'البوملي هو أكبر فاكهة حمضية في العالم!', en: 'Pomelo is the largest citrus fruit in the world!' } },

  // === TROPICAL ===
  { id: 'banana_herb', question: { he: 'בננה היא בעצם מה?', ar: 'الموز هو في الواقع ماذا؟', en: 'A banana plant is actually what?' }, options: { he: ['עץ', 'שיח', 'עשב ענק', 'מטפס'], ar: ['شجرة', 'شجيرة', 'عشب عملاق', 'متسلق'], en: ['A tree', 'A bush', 'A giant herb', 'A vine'] }, correctIndex: 2, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'בננה היא למעשה עשב ענק, לא עץ!', ar: 'الموز هو في الواقع عشب عملاق، وليس شجرة!', en: 'A banana is actually a giant herb, not a tree!' } },
  { id: 'mango_popular', question: { he: 'מהו הפרי הנאכל ביותר בעולם?', ar: 'ما هي الفاكهة الأكثر استهلاكاً في العالم؟', en: 'What is the most eaten fruit in the world?' }, options: { he: ['תפוח', 'בננה', 'מנגו', 'תפוז'], ar: ['تفاح', 'موز', 'مانجو', 'برتقال'], en: ['Apple', 'Banana', 'Mango', 'Orange'] }, correctIndex: 2, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'מנגו הוא הפרי הנאכל ביותר בעולם!', ar: 'المانجو هي الفاكهة الأكثر استهلاكاً في العالم!', en: 'Mango is the most eaten fruit in the world!' } },
  { id: 'pineapple_years', question: { he: 'כמה שנים לוקח לאננס לגדול?', ar: 'كم سنة يستغرق الأناناس للنمو؟', en: 'How long does a pineapple take to grow?' }, options: { he: ['3 חודשים', '6 חודשים', '1 שנה', '2-3 שנים'], ar: ['3 أشهر', '6 أشهر', 'سنة', '2-3 سنوات'], en: ['3 months', '6 months', '1 year', '2-3 years'] }, correctIndex: 3, category: 'growing', icon: <Leaf className="w-6 h-6" />, funFact: { he: 'אננס לוקח 2-3 שנים לגדול לפרי אחד!', ar: 'يستغرق الأناناس 2-3 سنوات لينمو ثمرة واحدة!', en: 'A pineapple takes 2-3 years to grow just one fruit!' } },
  { id: 'watermelon_water', question: { he: 'כמה אחוז מים יש באבטיח?', ar: 'كم نسبة الماء في البطيخ؟', en: 'What percentage of watermelon is water?' }, options: { he: ['60%', '75%', '85%', '92%'], ar: ['60%', '75%', '85%', '92%'], en: ['60%', '75%', '85%', '92%'] }, correctIndex: 3, category: 'nutrition', icon: <Apple className="w-6 h-6" />, funFact: { he: 'אבטיח מכיל 92% מים - מושלם לקיץ!', ar: 'البطيخ يحتوي على 92% ماء - مثالي للصيف!', en: 'Watermelon is 92% water - perfect for summer!' } },
  { id: 'passionfruit_species', question: { he: 'כמה סוגים של פסיפלורה קיימים?', ar: 'كم نوعاً من زهرة الآلام يوجد؟', en: 'How many passion fruit species exist?' }, options: { he: ['50', '100', '300', 'מעל 500'], ar: ['50', '100', '300', 'أكثر من 500'], en: ['50', '100', '300', 'Over 500'] }, correctIndex: 3, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'יש מעל 500 סוגים שונים של פסיפלורה!', ar: 'هناك أكثر من 500 نوع مختلف من زهرة الآلام!', en: 'There are over 500 different species of passion fruit!' } },

  // === VEGETABLES ===
  { id: 'carrot_color', question: { he: 'מה היה הצבע המקורי של הגזר?', ar: 'ما كان اللون الأصلي للجزر؟', en: 'What was the original color of carrots?' }, options: { he: ['כתום', 'צהוב', 'סגול', 'לבן'], ar: ['برتقالي', 'أصفر', 'بنفسجي', 'أبيض'], en: ['Orange', 'Yellow', 'Purple', 'White'] }, correctIndex: 2, category: 'history', icon: <History className="w-6 h-6" />, funFact: { he: 'גזר היה במקור סגול! הכתום פותח בהולנד', ar: 'كان الجزر بنفسجياً في الأصل! اللون البرتقالي طُوّر في هولندا', en: 'Carrots were originally purple! Orange was bred in Holland' } },
  { id: 'tomato_fruit', question: { he: 'עגבנייה היא פרי או ירק?', ar: 'هل الطماطم فاكهة أم خضار؟', en: 'Is tomato a fruit or vegetable?' }, options: { he: ['ירק', 'פרי מבחינה בוטנית', 'שניהם', 'אף אחד'], ar: ['خضار', 'فاكهة نباتياً', 'كلاهما', 'لا شيء'], en: ['Vegetable', 'Botanically a fruit', 'Both', 'Neither'] }, correctIndex: 1, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'עגבנייה היא בוטנית פרי אבל נחשבת ירק במטבח!', ar: 'الطماطم هي فاكهة نباتياً ولكنها تعتبر خضار في المطبخ!', en: 'Tomato is botanically a fruit but treated as a vegetable!' } },
  { id: 'pepper_vitc', question: { he: 'מה מכיל יותר ויטמין C - פלפל אדום או תפוז?', ar: 'ما الذي يحتوي على فيتامين سي أكثر - فلفل أحمر أم برتقال؟', en: 'What has more vitamin C - red pepper or orange?' }, options: { he: ['תפוז', 'פלפל אדום', 'שווים', 'תלוי בגודל'], ar: ['برتقال', 'فلفل أحمر', 'متساويان', 'يعتمد على الحجم'], en: ['Orange', 'Red pepper', 'Equal', 'Depends on size'] }, correctIndex: 1, category: 'vitamin', icon: <Zap className="w-6 h-6" />, funFact: { he: 'פלפל אדום מכיל פי 3 יותר ויטמין C מתפוז!', ar: 'الفلفل الأحمر يحتوي على 3 أضعاف فيتامين سي من البرتقال!', en: 'Red pepper has 3x more vitamin C than an orange!' } },
  { id: 'cucumber_water', question: { he: 'כמה אחוז מים יש במלפפון?', ar: 'كم نسبة الماء في الخيار؟', en: 'How much water does a cucumber contain?' }, options: { he: ['80%', '88%', '92%', '96%'], ar: ['80%', '88%', '92%', '96%'], en: ['80%', '88%', '92%', '96%'] }, correctIndex: 3, category: 'nutrition', icon: <Apple className="w-6 h-6" />, funFact: { he: 'מלפפון מכיל 96% מים - הירק הכי מרווה!', ar: 'الخيار يحتوي على 96% ماء - الخضار الأكثر إرواءً!', en: 'Cucumber is 96% water - the most hydrating vegetable!' } },

  // === GREENS ===
  { id: 'broccoli_flower', question: { he: 'ברוקולי הוא בעצם מה?', ar: 'البروكلي هو في الواقع ماذا؟', en: 'Broccoli is actually what?' }, options: { he: ['עלה', 'גבעול', 'פרח שלא נפתח', 'שורש'], ar: ['ورقة', 'ساق', 'زهرة لم تتفتح', 'جذر'], en: ['A leaf', 'A stem', 'An unopened flower', 'A root'] }, correctIndex: 2, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'ברוקולי הוא למעשה פרח שלא נפתח!', ar: 'البروكلي هو في الواقع زهرة لم تتفتح!', en: 'Broccoli is actually an unopened flower!' } },
  { id: 'spinach_popeye', question: { he: 'מי אכל תרד כדי להיות חזק?', ar: 'من كان يأكل السبانخ ليصبح قوياً؟', en: 'Who ate spinach to be strong?' }, options: { he: ['סופרמן', 'ספיידרמן', 'פופאי', 'באטמן'], ar: ['سوبرمان', 'سبايدرمان', 'باباي', 'باتمان'], en: ['Superman', 'Spiderman', 'Popeye', 'Batman'] }, correctIndex: 2, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'פופאי הימאי אכל תרד כדי להיות חזק - ויש בזה אמת!', ar: 'كان باباي البحار يأكل السبانخ ليصبح قوياً - وهذا صحيح!', en: 'Popeye ate spinach to be strong - and there\'s truth to it!' } },
  { id: 'avocado_name', question: { he: 'אבוקדו נקרא גם...', ar: 'الأفوكادو يسمى أيضاً...', en: 'Avocado is also called...' }, options: { he: ['חמאת הגינה', 'חמאת היער', 'חמאת הפרדס', 'זהב ירוק'], ar: ['زبدة الحديقة', 'زبدة الغابة', 'زبدة البستان', 'الذهب الأخضر'], en: ['Garden butter', 'Butter of the forest', 'Orchard butter', 'Green gold'] }, correctIndex: 1, category: 'fun', icon: <Lightbulb className="w-6 h-6" />, funFact: { he: 'אבוקדו נקרא גם "חמאת היער" בזכות המרקם החמאתי שלו', ar: 'الأفوكادو يسمى أيضاً "زبدة الغابة" بفضل قوامه الكريمي', en: 'Avocado is called "butter of the forest" thanks to its creamy texture' } },
  { id: 'spinach_iron', question: { he: 'מה המינרל החשוב ביותר בתרד?', ar: 'ما هو أهم معدن في السبانخ؟', en: 'What is the most important mineral in spinach?' }, options: { he: ['סידן', 'ברזל', 'מגנזיום', 'אבץ'], ar: ['كالسيوم', 'حديد', 'مغنيسيوم', 'زنك'], en: ['Calcium', 'Iron', 'Magnesium', 'Zinc'] }, correctIndex: 1, category: 'nutrition', icon: <Apple className="w-6 h-6" />, funFact: { he: 'תרד עשיר בברזל שמחזק את הדם ובויטמין K לעצמות', ar: 'السبانخ غنية بالحديد الذي يقوي الدم وفيتامين ك للعظام', en: 'Spinach is rich in iron for blood and vitamin K for bones' } },

  // === CROSS-CATEGORY ===
  { id: 'vitc_most', question: { he: 'איזה ירק מכיל הכי הרבה ויטמין C?', ar: 'أي خضار يحتوي على أكثر فيتامين سي؟', en: 'Which vegetable has the most vitamin C?' }, options: { he: ['עגבנייה', 'גזר', 'פלפל', 'מלפפון'], ar: ['طماطم', 'جزر', 'فلفل', 'خيار'], en: ['Tomato', 'Carrot', 'Pepper', 'Cucumber'] }, correctIndex: 2, category: 'vitamin', icon: <Zap className="w-6 h-6" />, funFact: { he: 'פלפל מכיל הכי הרבה ויטמין C מכל הירקות!', ar: 'يحتوي الفلفل على أكثر فيتامين سي من أي خضار آخر!', en: 'Pepper contains the most vitamin C of any vegetable!' } },
  { id: 'healthy_fats', question: { he: 'איזה פרי מכיל שומנים בריאים?', ar: 'أي فاكهة تحتوي على دهون صحية؟', en: 'Which fruit contains healthy fats?' }, options: { he: ['תפוז', 'אבוקדו', 'בננה', 'אננס'], ar: ['برتقال', 'أفوكادو', 'موز', 'أناناس'], en: ['Orange', 'Avocado', 'Banana', 'Pineapple'] }, correctIndex: 1, category: 'health', icon: <Heart className="w-6 h-6" />, funFact: { he: 'אבוקדו מכיל שומנים בריאים שמזינים את המוח והלב', ar: 'الأفوكادو يحتوي على دهون صحية تغذي الدماغ والقلب', en: 'Avocado contains healthy fats that nourish brain and heart' } },
  { id: 'potassium_king', question: { he: 'איזה פרי עשיר באשלגן?', ar: 'أي فاكهة غنية بالبوتاسيوم؟', en: 'Which fruit is rich in potassium?' }, options: { he: ['תפוז', 'לימון', 'בננה', 'ליים'], ar: ['برتقال', 'ليمون', 'موز', 'ليم'], en: ['Orange', 'Lemon', 'Banana', 'Lime'] }, correctIndex: 2, category: 'nutrition', icon: <Apple className="w-6 h-6" />, funFact: { he: 'בננה עשירה באשלגן ששומר על הלב והשרירים', ar: 'الموز غني بالبوتاسيوم الذي يحافظ على القلب والعضلات', en: 'Banana is rich in potassium that keeps heart and muscles healthy' } },
  { id: 'bromelain', question: { he: 'איזה פרי מכיל אנזים שמעכל חלבונים?', ar: 'أي فاكهة تحتوي على إنزيم يهضم البروتينات؟', en: 'Which fruit has an enzyme that digests proteins?' }, options: { he: ['מנגו', 'אננס', 'אבטיח', 'בננה'], ar: ['مانجو', 'أناناس', 'بطيخ', 'موز'], en: ['Mango', 'Pineapple', 'Watermelon', 'Banana'] }, correctIndex: 1, category: 'nutrition', icon: <Apple className="w-6 h-6" />, funFact: { he: 'אננס מכיל ברומלין - אנזים שמסייע לעיכול חלבונים', ar: 'الأناناس يحتوي على البروميلين - إنزيم يساعد في هضم البروتينات', en: 'Pineapple contains bromelain that helps digest proteins' } },
  { id: 'lycopene', question: { he: 'איזה חומר בעגבנייה מגן על הלב?', ar: 'أي مادة في الطماطم تحمي القلب؟', en: 'What compound in tomatoes protects the heart?' }, options: { he: ['ויטמין C', 'ליקופן', 'ברזל', 'סידן'], ar: ['فيتامين سي', 'اللايكوبين', 'حديد', 'كالسيوم'], en: ['Vitamin C', 'Lycopene', 'Iron', 'Calcium'] }, correctIndex: 1, category: 'health', icon: <Heart className="w-6 h-6" />, funFact: { he: 'ליקופן בעגבנייה מגן מפני מחלות לב ועור', ar: 'اللايكوبين في الطماطم يحمي من أمراض القلب والجلد', en: 'Lycopene in tomatoes protects against heart and skin disease' } },
  { id: 'beta_carotene', question: { he: 'מה נותן לגזר את הצבע הכתום?', ar: 'ما الذي يعطي الجزر لونه البرتقالي؟', en: 'What gives carrots their orange color?' }, options: { he: ['ויטמין C', 'בטא-קרוטן', 'ברזל', 'סיבים'], ar: ['فيتامين سي', 'بيتا كاروتين', 'حديد', 'ألياف'], en: ['Vitamin C', 'Beta-carotene', 'Iron', 'Fiber'] }, correctIndex: 1, category: 'vitamin', icon: <Zap className="w-6 h-6" />, funFact: { he: 'בטא-קרוטן בגזר הופך לוויטמין A ומגן על העיניים', ar: 'البيتا كاروتين في الجزر يتحول إلى فيتامين أ ويحمي العيون', en: 'Beta-carotene converts to vitamin A and protects eyes' } },

  // === HISTORY & GROWING ===
  { id: 'citrus_origin', question: { he: 'מאיפה מגיעים פירות הדר במקור?', ar: 'من أين تأتي الحمضيات أصلاً؟', en: 'Where do citrus fruits originally come from?' }, options: { he: ['אירופה', 'דרום אמריקה', 'דרום-מזרח אסיה', 'אפריקה'], ar: ['أوروبا', 'أمريكا الجنوبية', 'جنوب شرق آسيا', 'أفريقيا'], en: ['Europe', 'South America', 'Southeast Asia', 'Africa'] }, correctIndex: 2, category: 'history', icon: <History className="w-6 h-6" />, funFact: { he: 'פירות הדר מגיעים מדרום-מזרח אסיה!', ar: 'الحمضيات تأتي من جنوب شرق آسيا!', en: 'Citrus fruits come from Southeast Asia!' } },
  { id: 'watermelon_origin', question: { he: 'מאיפה מגיע האבטיח במקור?', ar: 'من أين يأتي البطيخ أصلاً؟', en: 'Where does watermelon originally come from?' }, options: { he: ['אסיה', 'אמריקה', 'אפריקה', 'אירופה'], ar: ['آسيا', 'أمريكا', 'أفريقيا', 'أوروبا'], en: ['Asia', 'America', 'Africa', 'Europe'] }, correctIndex: 2, category: 'history', icon: <History className="w-6 h-6" />, funFact: { he: 'אבטיח מגיע מאפריקה - שם גדל בר מזה אלפי שנים!', ar: 'البطيخ يأتي من أفريقيا - ينمو هناك منذ آلاف السنين!', en: 'Watermelon comes from Africa - growing wild for thousands of years!' } },
  { id: 'growing_season_citrus', question: { he: 'באיזו עונה קוטפים תפוזים בישראל?', ar: 'في أي موسم يُقطف البرتقال في إسرائيل؟', en: 'In which season are oranges harvested in Israel?' }, options: { he: ['קיץ', 'אביב', 'חורף', 'סתיו'], ar: ['الصيف', 'الربيع', 'الشتاء', 'الخريف'], en: ['Summer', 'Spring', 'Winter', 'Autumn'] }, correctIndex: 2, category: 'growing', icon: <Leaf className="w-6 h-6" />, funFact: { he: 'תפוזים נקטפים בחורף - העונה המושלמת!', ar: 'يُقطف البرتقال في الشتاء - الموسم المثالي!', en: 'Oranges are harvested in winter - the perfect season!' } },
];

const categoryColors: Record<string, string> = {
  vitamin: '#FFB347', nutrition: '#32CD32', health: '#FF6B6B', fun: '#9B59B6', history: '#3498DB', growing: '#27AE60', recipes: '#E67E22',
};
const categoryEmojis: Record<string, string> = {
  vitamin: '💊', nutrition: '🥗', health: '❤️', fun: '🎉', history: '📜', growing: '🌱', recipes: '👨‍🍳',
};

export function TriviaGame() {
  const { addScore, incrementStreak, resetStreak, nextQuestion, currentQuestion, questionsPerRound, shuffleArray, soundEnabled, discoverProduce, streak, maxStreak } = useGame();
  const { popups, addPopup } = useScorePopups();
  const [showCombo, setShowCombo] = useState(false);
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

  useEffect(() => { setQuestions(shuffleArray([...triviaQuestions])); initAudio(); }, []);

  useEffect(() => {
    if (questions.length === 0) return;
    const questionIndex = (currentQuestion - 1) % questions.length;
    const trivia = questions[questionIndex];
    setCurrentTrivia(trivia);
    if (soundEnabled) playCategorySound(trivia.category);
    const optionsWithIndices = trivia.options[language].map((text, index) => ({ text, originalIndex: index }));
    setShuffledOptions(shuffleArray(optionsWithIndices));
    setSelectedOption(null);
    setIsAnswered(false);
  }, [currentQuestion, questions, language, shuffleArray, soundEnabled]);

  const handleSelect = (originalIndex: number, displayIndex: number) => {
    if (isAnswered) return;
    setSelectedOption(displayIndex);
    setIsAnswered(true);
    const correct = originalIndex === currentTrivia?.correctIndex;
    setIsCorrect(correct);
    setShowFeedback(true);
    if (correct) {
      if (soundEnabled) { playSound('correct'); setTimeout(() => playSound('xpGain'), 300); }
      const mult = getStreakMultiplier(streak);
      addScore(15); incrementStreak(); addPopup(15 * mult, mult > 1 ? `×${mult} 🎯` : '🎯');
      const newStreak = streak + 1;
      if (newStreak >= 3 && soundEnabled) { playComboSound(newStreak); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }
      setShowConfetti(true); setShowSuccess(true);
      setTimeout(() => { setShowConfetti(false); setShowSuccess(false); }, 2000);
    } else {
      if (soundEnabled) playSound('incorrect');
      resetStreak(); setShowWrong(true);
      setTimeout(() => setShowWrong(false), 500);
    }
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    // Always advance — even on the final question — so currentQuestion exceeds
    // questionsPerRound and the round-completion effect in Index can fire.
    setTimeout(() => nextQuestion(), 300);
  };

  const getOptionClass = (displayIndex: number, originalIndex: number) => {
    if (!isAnswered) return selectedOption === displayIndex ? 'ring-2 ring-primary' : '';
    if (originalIndex === currentTrivia?.correctIndex) return 'bg-correct/20 border-correct text-correct';
    if (displayIndex === selectedOption && originalIndex !== currentTrivia?.correctIndex) return 'bg-incorrect/20 border-incorrect text-incorrect';
    return 'opacity-50';
  };

  if (!currentTrivia) return null;
  const categoryColor = categoryColors[currentTrivia.category];
  const categoryEmoji = categoryEmojis[currentTrivia.category];

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8">
      <ScorePopup popups={popups} />
      <ComboBurst combo={streak} show={showCombo} />
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <StreakCounter streak={streak} bestStreak={maxStreak} />
      </div>

      {/* Category Badge */}
      <motion.div 
        initial={{ scale: 0, rotate: -180 }} 
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200 }}
        className="flex items-center gap-2 px-4 py-2 rounded-full text-white font-bold text-sm" 
        style={{ backgroundColor: categoryColor }}
      >
        <span className="text-xl">{categoryEmoji}</span>
        <span>
          {currentTrivia.category === 'vitamin' && (language === 'he' ? 'ויטמינים' : language === 'ar' ? 'فيتامينات' : 'Vitamins')}
          {currentTrivia.category === 'nutrition' && (language === 'he' ? 'תזונה' : language === 'ar' ? 'تغذية' : 'Nutrition')}
          {currentTrivia.category === 'health' && (language === 'he' ? 'בריאות' : language === 'ar' ? 'صحة' : 'Health')}
          {currentTrivia.category === 'fun' && (language === 'he' ? 'עובדות מעניינות' : language === 'ar' ? 'حقائق ممتعة' : 'Fun Facts')}
          {currentTrivia.category === 'history' && (language === 'he' ? 'היסטוריה' : language === 'ar' ? 'تاريخ' : 'History')}
          {currentTrivia.category === 'growing' && (language === 'he' ? 'גידול' : language === 'ar' ? 'زراعة' : 'Growing')}
          {currentTrivia.category === 'recipes' && (language === 'he' ? 'מתכונים' : language === 'ar' ? 'وصفات' : 'Recipes')}
        </span>
      </motion.div>

      {/* Question card */}
      <motion.div 
        key={currentTrivia.id} 
        initial={{ opacity: 0, y: 30, scale: 0.95 }} 
        animate={{ opacity: 1, y: 0, scale: 1 }} 
        transition={{ type: 'spring', stiffness: 200, damping: 20 }} 
        className="relative w-full max-w-2xl"
      >
        <div 
          className="p-6 md:p-8 rounded-3xl bg-card/80 backdrop-blur-sm border-2"
          style={{ borderColor: `${categoryColor}30`, boxShadow: `0 8px 30px -10px ${categoryColor}25` }}
        >
          <div className="flex items-start gap-4">
            <motion.div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" 
              style={{ backgroundColor: `${categoryColor}18`, color: categoryColor }}
              initial={{ rotateY: -180 }}
              animate={{ rotateY: 0 }}
              transition={{ delay: 0.2, type: 'spring' }}
            >
              {currentTrivia.icon}
            </motion.div>
            <div className="flex-1">
              <h2 className="text-lg md:text-xl font-display font-bold text-foreground leading-relaxed">{currentTrivia.question[language]}</h2>
              <SpeakButton text={currentTrivia.question[language]} className="mt-2" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
        {shuffledOptions.map((option, displayIndex) => {
          const isCorrectOption = option.originalIndex === currentTrivia.correctIndex;
          const isSelectedWrong = isAnswered && displayIndex === selectedOption && !isCorrectOption;
          return (
            <motion.button 
              key={`${currentTrivia.id}-${displayIndex}`}
              initial={{ opacity: 0, x: displayIndex % 2 === 0 ? -30 : 30 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ delay: 0.2 + displayIndex * 0.1, type: 'spring', stiffness: 200 }}
              whileHover={!isAnswered ? { scale: 1.03, y: -3 } : {}}
              whileTap={!isAnswered ? { scale: 0.97 } : {}}
              onClick={() => handleSelect(option.originalIndex, displayIndex)} 
              disabled={isAnswered}
              className={`
                relative p-4 rounded-2xl text-base font-semibold text-start
                bg-card/80 backdrop-blur-sm border-2 transition-all duration-300
                ${!isAnswered ? 'border-border/50 hover:border-primary/30' : ''}
                ${isAnswered && isCorrectOption ? 'border-correct/50 bg-correct/10' : ''}
                ${isSelectedWrong ? 'border-incorrect/50 bg-incorrect/10' : ''}
                ${isAnswered && !isCorrectOption && !isSelectedWrong ? 'opacity-40' : ''}
              `}
            >
              <div className="flex items-center gap-3">
                <motion.span 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0" 
                  style={{ backgroundColor: categoryColor }}
                  animate={isAnswered && isCorrectOption ? { scale: [1, 1.3, 1] } : {}}
                >
                  {String.fromCharCode(65 + displayIndex)}
                </motion.span>
                <span className="flex-1 text-foreground">{option.text}</span>
              </div>
              {isAnswered && isCorrectOption && (
                <motion.span 
                  initial={{ scale: 0 }} 
                  animate={{ scale: 1 }} 
                  transition={{ type: 'spring', stiffness: 400 }}
                  className="absolute top-2 right-2 text-xl"
                >✅</motion.span>
              )}
              {isSelectedWrong && (
                <motion.span 
                  initial={{ scale: 0 }} 
                  animate={{ scale: 1 }} 
                  className="absolute top-2 right-2 text-xl"
                >❌</motion.span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Fun fact */}
      <AnimatePresence>
        {isAnswered && currentTrivia.funFact && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-full max-w-2xl p-4 rounded-2xl bg-primary/5 border border-primary/15"
          >
            <div className="flex items-center gap-2 text-primary">
              <Lightbulb className="w-5 h-5" />
              <span className="font-bold text-sm">{language === 'he' ? 'ידעת?' : language === 'ar' ? 'هل تعلم؟' : 'Did you know?'}</span>
            </div>
            <p className="mt-1.5 text-foreground/80 text-sm">{currentTrivia.funFact[language]}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
