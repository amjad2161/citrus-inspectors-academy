import { AgeGroup, GameType } from '@/contexts/GameContext';

export interface NarrativeCharacter {
  name: Record<string, string>;
  emoji: string;
  role: Record<string, string>;
}

export interface GameNarrative {
  intro: Record<string, string>;
  mission: Record<string, string>;
  encouragement: Record<string, string>;
  completion: Record<string, string>;
}

export interface AgeNarrative {
  character: NarrativeCharacter;
  welcomeStory: Record<string, string>;
  orchardIntro: Record<string, string>;
  gameNarratives: Record<GameType, GameNarrative>;
}

export const narrativeCharacters: Record<AgeGroup, NarrativeCharacter> = {
  toddler: {
    name: { he: 'תפוזי', ar: 'برتقالي', en: 'Tangy' },
    emoji: '🧸',
    role: { he: 'הדובי הכתום', ar: 'الدب البرتقالي', en: 'The Orange Teddy' },
  },
  young: {
    name: { he: 'עמוס', ar: 'عاموس', en: 'Amos' },
    emoji: '👨‍🌾',
    role: { he: 'החקלאי החכם', ar: 'المزارع الحكيم', en: 'The Wise Farmer' },
  },
  middle: {
    name: { he: 'פרופסור לימון', ar: 'بروفيسور ليمون', en: 'Professor Lemon' },
    emoji: '🧑‍🔬',
    role: { he: 'מדען הפרדס', ar: 'عالم البستان', en: 'Orchard Scientist' },
  },
  advanced: {
    name: { he: 'קפטן הדר', ar: 'كابتن حمضي', en: 'Captain Citrus' },
    emoji: '🦸',
    role: { he: 'מפקד המשלחת', ar: 'قائد البعثة', en: 'Expedition Commander' },
  },
};

export const ageNarratives: Record<AgeGroup, AgeNarrative> = {
  toddler: {
    character: narrativeCharacters.toddler,
    welcomeStory: {
      he: 'שלום חברים! 🌈 אני תפוזי הדוב! בואו נשחק ביחד בפרדס הצבעוני! נמצא פירות יפים וירקות מגניבים!',
      ar: 'مرحباً يا أصدقاء! 🌈 أنا برتقالي الدب! هيا نلعب معاً في البستان الملون! سنجد فواكه جميلة وخضروات رائعة!',
      en: 'Hello friends! 🌈 I\'m Tangy the bear! Let\'s play together in the colorful orchard! We\'ll find pretty fruits and cool veggies!',
    },
    orchardIntro: {
      he: 'וואו! 🌟 כמה צבעים יפים! בואו נראה מה מסתתר בפרדס הקסום! לחצו על משחק ותראו!',
      ar: 'واو! 🌟 كم من الألوان الجميلة! هيا نرى ما يختبئ في البستان السحري! اضغطوا على لعبة وانظروا!',
      en: 'Wow! 🌟 So many pretty colors! Let\'s see what\'s hiding in the magic orchard! Tap a game and see!',
    },
    gameNarratives: {
      visualId: {
        intro: { he: '👀 תפוזי רואה פרי! מי זה? בואו נגלה!', ar: '👀 برتقالي يرى فاكهة! من هذا؟ هيا نكتشف!', en: '👀 Tangy sees a fruit! Who is it? Let\'s find out!' },
        mission: { he: '🎯 מצאו את הפרי הנכון מבין הציורים!', ar: '🎯 اعثروا على الفاكهة الصحيحة بين الرسوم!', en: '🎯 Find the right fruit from the pictures!' },
        encouragement: { he: '💪 כל הכבוד! תפוזי שמח! נמשיך?', ar: '💪 أحسنتم! برتقالي سعيد! هيا نكمل?', en: '💪 Great job! Tangy is happy! Shall we continue?' },
        completion: { he: '🎉 יופי! מצאנו את כולם! תפוזי רוקד משמחה!', ar: '🎉 رائع! وجدنا الجميع! برتقالي يرقص من الفرح!', en: '🎉 Yay! We found them all! Tangy is dancing!' },
      },
      matching: {
        intro: { he: '🔗 בואו נמצא חברים! לכל תמונה יש שם!', ar: '🔗 هيا نجد الأصدقاء! لكل صورة اسم!', en: '🔗 Let\'s find friends! Every picture has a name!' },
        mission: { he: '🎯 חברו את השם לתמונה!', ar: '🎯 اربط الاسم بالصورة!', en: '🎯 Connect the name to the picture!' },
        encouragement: { he: '⭐ מצאתם זוג! איזה כיף!', ar: '⭐ وجدتم زوجاً! يا للمتعة!', en: '⭐ You found a pair! How fun!' },
        completion: { he: '🌟 כל החברים ביחד! מושלם!', ar: '🌟 كل الأصدقاء معاً! مثالي!', en: '🌟 All friends together! Perfect!' },
      },
      letterBox: {
        intro: { he: '🔤 אותיות קסומות! בואו נבנה מילה!', ar: '🔤 حروف سحرية! هيا نبني كلمة!', en: '🔤 Magic letters! Let\'s build a word!' },
        mission: { he: '🎯 שימו את האותיות במקום הנכון!', ar: '🎯 ضعوا الحروف في المكان الصحيح!', en: '🎯 Put the letters in the right place!' },
        encouragement: { he: '✨ אות נכונה! ממשיכים!', ar: '✨ حرف صحيح! نكمل!', en: '✨ Right letter! Keep going!' },
        completion: { he: '🎊 בנינו מילה שלמה! איזה חכמים!', ar: '🎊 بنينا كلمة كاملة! يا أذكياء!', en: '🎊 We built a whole word! So smart!' },
      },
      sorting: {
        intro: { he: '📦 בואו נסדר! כל פרי הולך לקופסה שלו!', ar: '📦 هيا نرتب! كل فاكهة تذهب لصندوقها!', en: '📦 Let\'s tidy up! Each fruit goes in its box!' },
        mission: { he: '🎯 שימו כל אחד במקום הנכון!', ar: '🎯 ضعوا كل واحد في المكان الصحيح!', en: '🎯 Put each one in the right place!' },
        encouragement: { he: '👏 נכון! איזה סדר יפה!', ar: '👏 صحيح! يا له من ترتيب جميل!', en: '👏 Correct! What nice order!' },
        completion: { he: '🏆 הכל מסודר! איזה ילדים טובים!', ar: '🏆 كل شيء مرتب! يا لكم من أطفال رائعين!', en: '🏆 Everything is tidy! What good kids!' },
      },
      memory: {
        intro: { he: '🧠 בואו נשחק מחבואים! הפירות מתחבאים!', ar: '🧠 هيا نلعب الغميضة! الفواكه تختبئ!', en: '🧠 Let\'s play hide & seek! The fruits are hiding!' },
        mission: { he: '🎯 מצאו שני כרטיסים דומים!', ar: '🎯 اعثروا على بطاقتين متشابهتين!', en: '🎯 Find two matching cards!' },
        encouragement: { he: '🌈 מצאתם! יש לכם זיכרון מדהים!', ar: '🌈 وجدتم! ذاكرتكم رائعة!', en: '🌈 Found it! Your memory is amazing!' },
        completion: { he: '🎉 גילינו את כולם! חגיגה!', ar: '🎉 اكتشفنا الجميع! احتفال!', en: '🎉 We found them all! Party time!' },
      },
      bossMode: {
        intro: { he: '🐉 אוי לא! מפלצת בפרדס! בואו ננצח!', ar: '🐉 يا لا! وحش في البستان! هيا ننتصر!', en: '🐉 Oh no! A monster in the orchard! Let\'s win!' },
        mission: { he: '🎯 ענו נכון וננצח את המפלצת!', ar: '🎯 أجيبوا بشكل صحيح وسننتصر على الوحش!', en: '🎯 Answer right and we\'ll beat the monster!' },
        encouragement: { he: '💥 פגענו! המפלצת נחלשת!', ar: '💥 أصبناه! الوحش يضعف!', en: '💥 We hit it! The monster is weakening!' },
        completion: { he: '👑 ניצחנו! הפרדס בטוח! תפוזי גיבור!', ar: '👑 انتصرنا! البستان آمن! برتقالي بطل!', en: '👑 We won! The orchard is safe! Tangy is a hero!' },
      },
      juiceSqueeze: {
        intro: { he: '🧃 בואו נעשה מיץ! לחצו חזק!', ar: '🧃 هيا نصنع عصير! اضغطوا بقوة!', en: '🧃 Let\'s make juice! Press hard!' },
        mission: { he: '🎯 סחטו את הפרי ומצאו מה הוא!', ar: '🎯 اعصروا الفاكهة واعرفوا ما هي!', en: '🎯 Squeeze the fruit and find out what it is!' },
        encouragement: { he: '💧 מיץ! ועוד! ממשיכים!', ar: '💧 عصير! والمزيد! نكمل!', en: '💧 Juice! And more! Keep going!' },
        completion: { he: '🥤 כוס מלאה! המיץ שלנו מוכן!', ar: '🥤 كأس ممتلئة! عصيرنا جاهز!', en: '🥤 Full glass! Our juice is ready!' },
      },
      trivia: {
        intro: { he: '❓ מי יודע? בואו נגלה עובדות!', ar: '❓ من يعرف؟ هيا نكتشف حقائق!', en: '❓ Who knows? Let\'s discover fun facts!' },
        mission: { he: '🎯 בחרו את התשובה הנכונה!', ar: '🎯 اختاروا الإجابة الصحيحة!', en: '🎯 Pick the right answer!' },
        encouragement: { he: '🧠 נכון! אתם חכמים!', ar: '🧠 صحيح! أنتم أذكياء!', en: '🧠 Right! You\'re so smart!' },
        completion: { he: '📚 למדנו כל כך הרבה! מדהים!', ar: '📚 تعلمنا الكثير! مذهل!', en: '📚 We learned so much! Amazing!' },
      },
      puzzle: {
        intro: { he: '🧩 בואו נשחק פאזל! שימו כל פרי במקום!', ar: '🧩 هيا نلعب أحجية! ضعوا كل فاكهة في مكانها!', en: '🧩 Let\'s do a puzzle! Put each fruit in its place!' },
        mission: { he: '🎯 בחרו פרי ושימו אותו בתמונה!', ar: '🎯 اختاروا فاكهة وضعوها في الصورة!', en: '🎯 Pick a fruit and place it in the picture!' },
        encouragement: { he: '✨ נכון! החלק במקום!', ar: '✨ صحيح! القطعة في مكانها!', en: '✨ Right! The piece fits!' },
        completion: { he: '🎉 הפאזל שלם! יופי!', ar: '🎉 الأحجية كاملة! رائع!', en: '🎉 Puzzle complete! Beautiful!' },
      },
      creative: {
        intro: { he: '🎨 בואו נבשל! בחרו פירות וירקות!', ar: '🎨 هيا نطبخ! اختاروا فواكه وخضروات!', en: '🎨 Let\'s cook! Choose fruits and veggies!' },
        mission: { he: '🎯 שימו מוצרים בצלחת!', ar: '🎯 ضعوا المنتجات في الطبق!', en: '🎯 Put produce on the plate!' },
        encouragement: { he: '👨‍🍳 טעים! עוד אחד!', ar: '👨‍🍳 لذيذ! واحد آخر!', en: '👨‍🍳 Yummy! One more!' },
        completion: { he: '🍽️ הארוחה מוכנה! בתיאבון!', ar: '🍽️ الوجبة جاهزة! بالعافية!', en: '🍽️ The meal is ready! Enjoy!' },
      },
    },
  },

  young: {
    character: narrativeCharacters.young,
    welcomeStory: {
      he: 'שלום חוקרים צעירים! 🌿 אני עמוס החקלאי. הפרדס הקסום שלנו מלא בפירות וירקות שמחכים שתגלו אותם! מוכנים להרפתקה?',
      ar: 'مرحباً أيها المستكشفون الصغار! 🌿 أنا عاموس المزارع. بستاننا السحري مليء بالفواكه والخضروات التي تنتظر اكتشافكم! مستعدون للمغامرة؟',
      en: 'Hello young explorers! 🌿 I\'m Amos the farmer. Our magical orchard is full of fruits and veggies waiting for you! Ready for an adventure?',
    },
    orchardIntro: {
      he: 'הפרדס מחולק לאזורים מיוחדים — הדרים, טרופיים, ירקות וירוקים. בכל משחק תלמדו משהו חדש ותגלו פירות מדהימים! 🍊🥭🥕🥬',
      ar: 'البستان مقسم إلى مناطق خاصة — حمضيات، استوائية، خضروات وورقيات. في كل لعبة ستتعلمون شيئاً جديداً وتكتشفون فواكه مذهلة! 🍊🥭🥕🥬',
      en: 'The orchard has special zones — citrus, tropical, veggies and greens. Every game teaches something new and reveals amazing fruits! 🍊🥭🥕🥬',
    },
    gameNarratives: {
      visualId: {
        intro: { he: '🔍 שלב הזיהוי! עמוס אסף פירות מהפרדס. תוכלו לזהות אותם?', ar: '🔍 مرحلة التعرف! عاموس جمع فواكه من البستان. هل تستطيعون معرفتها؟', en: '🔍 ID stage! Amos picked fruits from the orchard. Can you name them?' },
        mission: { he: '🎯 בחרו את השם הנכון לכל פרי שעמוס מראה לכם!', ar: '🎯 اختاروا الاسم الصحيح لكل فاكهة يعرضها عاموس!', en: '🎯 Choose the right name for each fruit Amos shows you!' },
        encouragement: { he: '🌟 מצוין! אתם מכירים את הפרדס היטב!', ar: '🌟 ممتاز! أنتم تعرفون البستان جيداً!', en: '🌟 Excellent! You know the orchard well!' },
        completion: { he: '🎉 זיהיתם את כולם! עמוס גאה בכם!', ar: '🎉 تعرفتم عليهم جميعاً! عاموس فخور بكم!', en: '🎉 You identified them all! Amos is proud!' },
      },
      matching: {
        intro: { he: '🔗 הרוח ערבבה את השלטים בפרדס! עזרו לעמוס להחזיר כל שם לפרי שלו.', ar: '🔗 الرياح خلطت اللافتات في البستان! ساعدوا عاموس في إعادة كل اسم لفاكهته.', en: '🔗 The wind mixed up the signs! Help Amos match each name to its fruit.' },
        mission: { he: '🎯 חברו שמות לתמונות — עזרו לעמוס!', ar: '🎯 اربطوا الأسماء بالصور — ساعدوا عاموس!', en: '🎯 Connect names to pictures — help Amos!' },
        encouragement: { he: '✨ זוג מושלם! הפרדס חוזר לסדר!', ar: '✨ زوج مثالي! البستان يعود للنظام!', en: '✨ Perfect match! The orchard is back in order!' },
        completion: { he: '🏅 כל השלטים במקום! הפרדס מסודר!', ar: '🏅 كل اللافتات في مكانها! البستان مرتب!', en: '🏅 All signs in place! The orchard is organized!' },
      },
      letterBox: {
        intro: { he: '🔤 האותיות נפלו מהשלטים! בנו מחדש את שמות הפירות!', ar: '🔤 الحروف سقطت من اللافتات! أعيدوا بناء أسماء الفواكه!', en: '🔤 Letters fell off the signs! Rebuild the fruit names!' },
        mission: { he: '🎯 סדרו את האותיות ובנו את השם הנכון!', ar: '🎯 رتبوا الحروف وابنوا الاسم الصحيح!', en: '🎯 Arrange letters and build the correct name!' },
        encouragement: { he: '📝 אות נכונה! המילה מתגלה!', ar: '📝 حرف صحيح! الكلمة تظهر!', en: '📝 Right letter! The word is appearing!' },
        completion: { he: '✅ בניתם את כל השמות! אלופים!', ar: '✅ بنيتم كل الأسماء! أبطال!', en: '✅ You built all the names! Champions!' },
      },
      sorting: {
        intro: { he: '📦 עמוס צריך עזרה למיין את היבול! כל פרי הולך לסל שלו.', ar: '📦 عاموس يحتاج مساعدة لفرز المحصول! كل فاكهة تذهب لسلّتها.', en: '📦 Amos needs help sorting the harvest! Each fruit goes in its basket.' },
        mission: { he: '🎯 גררו כל פרי לסל הנכון!', ar: '🎯 اسحبوا كل فاكهة إلى السلة الصحيحة!', en: '🎯 Drag each fruit to the right basket!' },
        encouragement: { he: '🧺 נכון! הסל מתמלא!', ar: '🧺 صحيح! السلة تمتلئ!', en: '🧺 Right! The basket is filling up!' },
        completion: { he: '🎊 היבול מסודר! עמוס שמח!', ar: '🎊 المحصول مرتب! عاموس سعيد!', en: '🎊 Harvest sorted! Amos is happy!' },
      },
      memory: {
        intro: { he: '🧠 הפירות שיחקו מחבואים! מצאו את הזוגות שמתחבאים!', ar: '🧠 الفواكه تلعب الغميضة! اعثروا على الأزواج المختبئة!', en: '🧠 Fruits are playing hide & seek! Find the hidden pairs!' },
        mission: { he: '🎯 הפכו קלפים ומצאו זוגות תואמים!', ar: '🎯 اقلبوا البطاقات واعثروا على الأزواج!', en: '🎯 Flip cards and find matching pairs!' },
        encouragement: { he: '🎯 זיכרון מעולה! מצאתם זוג!', ar: '🎯 ذاكرة ممتازة! وجدتم زوجاً!', en: '🎯 Great memory! You found a pair!' },
        completion: { he: '🏆 כל הזוגות נמצאו! זיכרון פנומנלי!', ar: '🏆 كل الأزواج وُجدت! ذاكرة خارقة!', en: '🏆 All pairs found! Phenomenal memory!' },
      },
      bossMode: {
        intro: { he: '👾 מלך ההדרים השתלט על הפרדס! הכיתה צריכה לנצח אותו ביחד!', ar: '👾 ملك الحمضيات سيطر على البستان! الصف يحتاج للانتصار عليه معاً!', en: '👾 The Citrus King took over the orchard! The class needs to defeat him together!' },
        mission: { he: '🎯 ענו נכון כדי לתקוף את הבוס!', ar: '🎯 أجيبوا بشكل صحيح لمهاجمة البوس!', en: '🎯 Answer correctly to attack the boss!' },
        encouragement: { he: '⚔️ פגיעה מושלמת! הבוס נחלש!', ar: '⚔️ ضربة مثالية! البوس يضعف!', en: '⚔️ Perfect hit! The boss is weakening!' },
        completion: { he: '🏆 ניצחתם! הפרדס חופשי!', ar: '🏆 انتصرتم! البستان حر!', en: '🏆 Victory! The orchard is free!' },
      },
      juiceSqueeze: {
        intro: { he: '🧃 עמוס רוצה לעשות מיץ טרי! סחטו את הפרי וגלו מה הוא!', ar: '🧃 عاموس يريد صنع عصير طازج! اعصروا الفاكهة واكتشفوا ما هي!', en: '🧃 Amos wants to make fresh juice! Squeeze the fruit and discover what it is!' },
        mission: { he: '🎯 לחצו והחזיקו לסחוט, ואז ענו!', ar: '🎯 اضغطوا واستمروا للعصر، ثم أجيبوا!', en: '🎯 Press and hold to squeeze, then answer!' },
        encouragement: { he: '💧 המיץ זורם! ממשיכים!', ar: '💧 العصير يتدفق! نكمل!', en: '💧 Juice is flowing! Keep going!' },
        completion: { he: '🥤 מיץ טרי מוכן! טעים!', ar: '🥤 عصير طازج جاهز! لذيذ!', en: '🥤 Fresh juice ready! Delicious!' },
      },
      trivia: {
        intro: { he: '❓ עמוס מכין חידון! כמה אתם באמת יודעים על פירות וירקות?', ar: '❓ عاموس يحضر مسابقة! كم تعرفون حقاً عن الفواكه والخضروات؟', en: '❓ Amos has a quiz! How much do you really know about fruits and veggies?' },
        mission: { he: '🎯 בחרו את התשובה הנכונה מבין האפשרויות!', ar: '🎯 اختاروا الإجابة الصحيحة من بين الخيارات!', en: '🎯 Choose the right answer from the options!' },
        encouragement: { he: '📚 נכון! אתם חוקרים אמיתיים!', ar: '📚 صحيح! أنتم مستكشفون حقيقيون!', en: '📚 Correct! You\'re real explorers!' },
        completion: { he: '🎓 חידון מושלם! מלא ידע!', ar: '🎓 مسابقة مثالية! مليئة بالمعرفة!', en: '🎓 Perfect quiz! Full of knowledge!' },
      },
      puzzle: {
        intro: { he: '🧩 עמוס מצא חלקי פאזל בפרדס! עזרו לו להרכיב!', ar: '🧩 عاموس وجد قطع أحجية في البستان! ساعدوه في تركيبها!', en: '🧩 Amos found puzzle pieces in the orchard! Help him assemble!' },
        mission: { he: '🎯 התאימו כל מוצר למיקום הנכון בפאזל!', ar: '🎯 طابقوا كل منتج للموقع الصحيح في الأحجية!', en: '🎯 Match each produce to the right puzzle spot!' },
        encouragement: { he: '🧩 חלק נכון! ממשיכים!', ar: '🧩 قطعة صحيحة! نكمل!', en: '🧩 Right piece! Keep going!' },
        completion: { he: '🎊 הפאזל הושלם! מדהים!', ar: '🎊 الأحجية اكتملت! مذهل!', en: '🎊 Puzzle complete! Amazing!' },
      },
      creative: {
        intro: { he: '🎨 עמוס פתח סטודיו מתכונים! בנו ארוחה בריאה!', ar: '🎨 عاموس فتح ستوديو وصفات! ابنوا وجبة صحية!', en: '🎨 Amos opened a recipe studio! Build a healthy meal!' },
        mission: { he: '🎯 בחרו מוצרים מהקטגוריות הנכונות!', ar: '🎯 اختاروا منتجات من الفئات الصحيحة!', en: '🎯 Choose produce from the right categories!' },
        encouragement: { he: '👨‍🍳 בחירה מצוינת! ממשיכים!', ar: '👨‍🍳 اختيار ممتاز! نكمل!', en: '👨‍🍳 Excellent choice! Continue!' },
        completion: { he: '🍽️ ארוחה בריאה מוכנה! שף אמיתי!', ar: '🍽️ وجبة صحية جاهزة! شيف حقيقي!', en: '🍽️ Healthy meal ready! A real chef!' },
      },
    },
  },

  middle: {
    character: narrativeCharacters.middle,
    welcomeStory: {
      he: 'ברוכים הבאים למעבדת הפרדס! 🔬 אני פרופסור לימון, ויחד נחקור את סודות הפירות והירקות. כל ניסוי מלמד אותנו משהו חדש על תזונה ובריאות!',
      ar: 'مرحباً بكم في مختبر البستان! 🔬 أنا بروفيسور ليمون، وسنكتشف معاً أسرار الفواكه والخضروات. كل تجربة تعلمنا شيئاً جديداً عن التغذية والصحة!',
      en: 'Welcome to the Orchard Lab! 🔬 I\'m Professor Lemon, and together we\'ll uncover the secrets of fruits and vegetables. Every experiment teaches us about nutrition and health!',
    },
    orchardIntro: {
      he: 'המעבדה שלנו מכילה 8 תחנות מחקר. בכל תחנה תגלו ויטמינים, עובדות תזונה, ועוד. צברו XP והפכו לחוקרים מומחים! 🧪✨',
      ar: 'مختبرنا يحتوي على 8 محطات بحث. في كل محطة ستكتشفون فيتامينات وحقائق غذائية والمزيد. اجمعوا XP وكونوا باحثين خبراء! 🧪✨',
      en: 'Our lab has 8 research stations. At each you\'ll discover vitamins, nutrition facts, and more. Earn XP and become expert researchers! 🧪✨',
    },
    gameNarratives: {
      visualId: {
        intro: { he: '🔬 ניסוי מספר 1: זיהוי מדגמים! כחוקרים, עליכם לזהות כל דגימה.', ar: '🔬 التجربة رقم 1: تحديد العينات! كباحثين، عليكم تحديد كل عينة.', en: '🔬 Experiment #1: Sample identification! As researchers, identify each specimen.' },
        mission: { he: '🎯 סווגו כל דגימה לפי המראה שלה — דיוק הוא המפתח!', ar: '🎯 صنفوا كل عينة حسب مظهرها — الدقة هي المفتاح!', en: '🎯 Classify each sample by appearance — accuracy is key!' },
        encouragement: { he: '🔍 זיהוי מדויק! אתם חוקרים מנוסים!', ar: '🔍 تحديد دقيق! أنتم باحثون ذوو خبرة!', en: '🔍 Precise identification! You\'re experienced researchers!' },
        completion: { he: '📊 כל הדגימות סווגו! מחקר מושלם!', ar: '📊 كل العينات صُنفت! بحث مثالي!', en: '📊 All samples classified! Perfect research!' },
      },
      matching: {
        intro: { he: '🧬 ניסוי 2: התאמת נתונים! חברו את המידע הנכון לכל מוצר.', ar: '🧬 التجربة 2: مطابقة البيانات! اربطوا المعلومات الصحيحة بكل منتج.', en: '🧬 Experiment 2: Data matching! Connect the right info to each product.' },
        mission: { he: '🎯 התאימו שמות לתמונות בדיוק מדעי!', ar: '🎯 طابقوا الأسماء بالصور بدقة علمية!', en: '🎯 Match names to images with scientific precision!' },
        encouragement: { he: '🔬 התאמה מדויקת! הנתונים מתקבלים!', ar: '🔬 مطابقة دقيقة! البيانات تُقبل!', en: '🔬 Precise match! Data accepted!' },
        completion: { he: '✅ כל הנתונים מותאמים! מחקר שלם!', ar: '✅ كل البيانات مطابقة! البحث مكتمل!', en: '✅ All data matched! Research complete!' },
      },
      letterBox: {
        intro: { he: '📝 ניסוי 3: שחזור שמות מדעיים! בנו את השמות מהאותיות.', ar: '📝 التجربة 3: استعادة الأسماء العلمية! ابنوا الأسماء من الحروف.', en: '📝 Experiment 3: Restore scientific names! Build names from letters.' },
        mission: { he: '🎯 סדרו את האותיות ובנו את השם המדעי!', ar: '🎯 رتبوا الحروف وابنوا الاسم العلمي!', en: '🎯 Arrange letters and build the scientific name!' },
        encouragement: { he: '🧪 מצוין! האות מתאימה!', ar: '🧪 ممتاز! الحرف مناسب!', en: '🧪 Excellent! The letter fits!' },
        completion: { he: '📖 כל השמות שוחזרו! תיעוד מושלם!', ar: '📖 كل الأسماء استُعيدت! توثيق مثالي!', en: '📖 All names restored! Perfect documentation!' },
      },
      sorting: {
        intro: { he: '🗂️ ניסוי 4: סיווג מדעי! מיינו את הדגימות לפי קטגוריות.', ar: '🗂️ التجربة 4: التصنيف العلمي! صنفوا العينات حسب الفئات.', en: '🗂️ Experiment 4: Scientific classification! Sort specimens by categories.' },
        mission: { he: '🎯 סווגו כל דגימה לקבוצה המדעית הנכונה!', ar: '🎯 صنفوا كل عينة في المجموعة العلمية الصحيحة!', en: '🎯 Classify each specimen into the correct scientific group!' },
        encouragement: { he: '📊 סיווג מדויק! מחקר מתקדם!', ar: '📊 تصنيف دقيق! بحث متقدم!', en: '📊 Precise classification! Advanced research!' },
        completion: { he: '🏅 סיווג מושלם! פרופסור לימון מרשה!', ar: '🏅 تصنيف مثالي! بروفيسور ليمون معجب!', en: '🏅 Perfect classification! Prof. Lemon is impressed!' },
      },
      memory: {
        intro: { he: '🧠 ניסוי 5: מבחן זיכרון מדעי! זכרו את מיקום הדגימות!', ar: '🧠 التجربة 5: اختبار الذاكرة العلمية! تذكروا مواقع العينات!', en: '🧠 Experiment 5: Scientific memory test! Remember specimen locations!' },
        mission: { he: '🎯 מצאו זוגות תואמים — כמו חוקר אמיתי!', ar: '🎯 اعثروا على الأزواج المتطابقة — كباحث حقيقي!', en: '🎯 Find matching pairs — like a real researcher!' },
        encouragement: { he: '🧬 זיכרון מעבדתי מצוין!', ar: '🧬 ذاكرة مختبرية ممتازة!', en: '🧬 Excellent lab memory!' },
        completion: { he: '🔬 זיכרון מושלם! מוח של חוקר!', ar: '🔬 ذاكرة مثالية! عقل باحث!', en: '🔬 Perfect memory! Researcher\'s brain!' },
      },
      bossMode: {
        intro: { he: '⚗️ ניסוי חירום! וירוס הדרים פלש למעבדה! נטרלו אותו בידע!', ar: '⚗️ تجربة طوارئ! فيروس حمضيات غزا المختبر! أبطلوه بالمعرفة!', en: '⚗️ Emergency experiment! A citrus virus invaded the lab! Neutralize it with knowledge!' },
        mission: { he: '🎯 כל תשובה נכונה מחלישה את הוירוס!', ar: '🎯 كل إجابة صحيحة تضعف الفيروس!', en: '🎯 Each correct answer weakens the virus!' },
        encouragement: { he: '💉 נוגדן מוצלח! הוירוס נחלש!', ar: '💉 مضاد ناجح! الفيروس يضعف!', en: '💉 Successful antibody! Virus weakening!' },
        completion: { he: '🏆 הוירוס הושמד! המעבדה בטוחה!', ar: '🏆 الفيروس دُمر! المختبر آمن!', en: '🏆 Virus destroyed! Lab is safe!' },
      },
      juiceSqueeze: {
        intro: { he: '🧪 ניסוי 7: מיצוי חומרים פעילים! סחטו דגימות ונתחו!', ar: '🧪 التجربة 7: استخلاص المواد الفعالة! اعصروا العينات وحللوها!', en: '🧪 Experiment 7: Extract active compounds! Squeeze samples and analyze!' },
        mission: { he: '🎯 סחטו את הדגימה ואז זהו מה היא!', ar: '🎯 اعصروا العينة ثم حددوا ما هي!', en: '🎯 Squeeze the sample then identify it!' },
        encouragement: { he: '⚗️ מיצוי מוצלח! ממשיכים!', ar: '⚗️ استخلاص ناجح! نكمل!', en: '⚗️ Successful extraction! Continue!' },
        completion: { he: '📋 כל הדגימות נותחו! מחקר שלם!', ar: '📋 كل العينات حُللت! البحث مكتمل!', en: '📋 All samples analyzed! Research complete!' },
      },
      trivia: {
        intro: { he: '📋 ניסוי 8: מבחן ידע מדעי! בחנו את עצמכם!', ar: '📋 التجربة 8: اختبار المعرفة العلمية! اختبروا أنفسكم!', en: '📋 Experiment 8: Scientific knowledge test! Test yourselves!' },
        mission: { he: '🎯 ענו על שאלות מדעיות על תזונה ובריאות!', ar: '🎯 أجيبوا على أسئلة علمية عن التغذية والصحة!', en: '🎯 Answer scientific questions about nutrition and health!' },
        encouragement: { he: '🎓 תשובה מדויקת! ידע מרשים!', ar: '🎓 إجابة دقيقة! معرفة مبهرة!', en: '🎓 Accurate answer! Impressive knowledge!' },
        completion: { he: '🏅 מבחן מושלם! חוקר מוסמך!', ar: '🏅 اختبار مثالي! باحث مؤهل!', en: '🏅 Perfect test! Certified researcher!' },
      },
      puzzle: {
        intro: { he: '🧩 ניסוי 9: פאזל מרחבי! סדרו דגימות במעבדה!', ar: '🧩 التجربة 9: أحجية مكانية! رتبوا العينات في المختبر!', en: '🧩 Experiment 9: Spatial puzzle! Arrange specimens in the lab!' },
        mission: { he: '🎯 התאימו כל דגימה למיקום המדויק!', ar: '🎯 طابقوا كل عينة للموقع الدقيق!', en: '🎯 Match each specimen to the exact location!' },
        encouragement: { he: '🔬 דגימה במקומה! ניתוח מדויק!', ar: '🔬 العينة في مكانها! تحليل دقيق!', en: '🔬 Specimen placed! Precise analysis!' },
        completion: { he: '🧪 כל הדגימות מסודרות! תוצאות מושלמות!', ar: '🧪 كل العينات مرتبة! نتائج مثالية!', en: '🧪 All specimens arranged! Perfect results!' },
      },
      creative: {
        intro: { he: '🎨 ניסוי 10: הרכבת תפריט מדעי! שלבו מוצרים לפי ערכים תזונתיים!', ar: '🎨 التجربة 10: تكوين قائمة طعام علمية! ادمجوا المنتجات حسب القيم الغذائية!', en: '🎨 Experiment 10: Scientific menu! Combine produce by nutritional values!' },
        mission: { he: '🎯 בחרו מוצרים מקטגוריות שונות לבניית ארוחה מאוזנת!', ar: '🎯 اختاروا منتجات من فئات مختلفة لبناء وجبة متوازنة!', en: '🎯 Choose produce from different categories for a balanced meal!' },
        encouragement: { he: '⚗️ שילוב מושלם! תזונה מאוזנת!', ar: '⚗️ مزيج مثالي! تغذية متوازنة!', en: '⚗️ Perfect combo! Balanced nutrition!' },
        completion: { he: '🏆 תפריט מדעי מושלם! פרופסור לימון מתרשם!', ar: '🏆 قائمة طعام علمية مثالية! بروفيسور ليمون معجب!', en: '🏆 Perfect scientific menu! Professor Lemon is impressed!' },
      },
    },
  },

  advanced: {
    character: narrativeCharacters.advanced,
    welcomeStory: {
      he: 'סוכנים, שימו לב! ⚡ אני קפטן הדר, מפקד משלחת הפרדס. גילינו שמלך ההדרים מתכנן לשלוט בכל אזורי הפרדס. המשימה שלכם: להשלים 8 אתגרים, לאסוף מודיעין, ולנצח!',
      ar: 'انتباه أيها العملاء! ⚡ أنا كابتن حمضي، قائد بعثة البستان. اكتشفنا أن ملك الحمضيات يخطط للسيطرة على جميع مناطق البستان. مهمتكم: إكمال 8 تحديات، جمع المعلومات، والانتصار!',
      en: 'Agents, attention! ⚡ I\'m Captain Citrus, Orchard Expedition Commander. We\'ve discovered the Citrus King plans to control all orchard zones. Your mission: complete 8 challenges, gather intel, and win!',
    },
    orchardIntro: {
      he: 'כל אזור מכיל משימות קריטיות. ככל שתתקדמו, האתגרים יתקשו. שלבו ידע בתזונה, מדע, והיסטוריה כדי להתגבר! צברו XP והוכיחו שאתם המומחים! 🎖️',
      ar: 'كل منطقة تحتوي على مهام حرجة. كلما تقدمتم، زادت صعوبة التحديات. ادمجوا المعرفة بالتغذية والعلوم والتاريخ للتغلب! اجمعوا XP وأثبتوا أنكم الخبراء! 🎖️',
      en: 'Each zone contains critical missions. As you advance, challenges get harder. Combine nutrition, science, and history knowledge to prevail! Earn XP and prove you\'re the experts! 🎖️',
    },
    gameNarratives: {
      visualId: {
        intro: { he: '🔎 משימת סיור: זהו מוצרים בשטח. דיוק מרבי נדרש!', ar: '🔎 مهمة استطلاع: حددوا المنتجات في الميدان. الدقة القصوى مطلوبة!', en: '🔎 Recon mission: Identify produce in the field. Maximum accuracy required!' },
        mission: { he: '🎯 זהו כל דגימה — בלי טעויות!', ar: '🎯 حددوا كل عينة — بلا أخطاء!', en: '🎯 Identify every specimen — no mistakes!' },
        encouragement: { he: '🎯 זיהוי מדויק! סוכן מנוסה!', ar: '🎯 تحديد دقيق! عميل خبير!', en: '🎯 Precise ID! Expert agent!' },
        completion: { he: '✅ משימת סיור הושלמה! מעבר למשימה הבאה!', ar: '✅ مهمة الاستطلاع اكتملت! إلى المهمة التالية!', en: '✅ Recon mission complete! On to the next mission!' },
      },
      matching: {
        intro: { he: '📡 משימת מודיעין: חברו נתונים מוצפנים למוצרים!', ar: '📡 مهمة استخبارات: اربطوا البيانات المشفرة بالمنتجات!', en: '📡 Intel mission: Connect encrypted data to products!' },
        mission: { he: '🎯 פענחו את ההצפנה — כל שם לתמונתו!', ar: '🎯 فكوا التشفير — كل اسم لصورته!', en: '🎯 Decrypt the code — each name to its image!' },
        encouragement: { he: '🔐 פיענוח מוצלח! נתון שוחזר!', ar: '🔐 فك تشفير ناجح! بيانات استُعيدت!', en: '🔐 Successful decrypt! Data restored!' },
        completion: { he: '📡 כל הנתונים פוענחו! מודיעין שלם!', ar: '📡 كل البيانات فُكت! استخبارات كاملة!', en: '📡 All data decrypted! Full intelligence!' },
      },
      letterBox: {
        intro: { he: '🔤 משימת קריפטוגרפיה: שחזרו קודים סודיים!', ar: '🔤 مهمة تشفير: استعيدوا الرموز السرية!', en: '🔤 Cryptography mission: Restore secret codes!' },
        mission: { he: '🎯 בנו את הקוד אות-אות — תחת לחץ זמן!', ar: '🎯 ابنوا الرمز حرفاً بحرف — تحت ضغط الوقت!', en: '🎯 Build the code letter by letter — under time pressure!' },
        encouragement: { he: '💻 אות נכונה! הקוד מתגלה!', ar: '💻 حرف صحيح! الرمز يظهر!', en: '💻 Right letter! Code is revealing!' },
        completion: { he: '🔓 כל הקודים שוחזרו! גישה מלאה!', ar: '🔓 كل الرموز استُعيدت! وصول كامل!', en: '🔓 All codes restored! Full access!' },
      },
      sorting: {
        intro: { he: '🗃️ משימת לוגיסטיקה: סווגו אספקה לפי פרוטוקול!', ar: '🗃️ مهمة لوجستية: صنفوا الإمدادات حسب البروتوكول!', en: '🗃️ Logistics mission: Classify supplies by protocol!' },
        mission: { he: '🎯 כל פריט לקטגוריה הנכונה — בדיוק צבאי!', ar: '🎯 كل عنصر في الفئة الصحيحة — بدقة عسكرية!', en: '🎯 Every item to the right category — military precision!' },
        encouragement: { he: '📋 סיווג מדויק! מערכת מעודכנת!', ar: '📋 تصنيف دقيق! النظام محدّث!', en: '📋 Precise sort! System updated!' },
        completion: { he: '🎖️ לוגיסטיקה מושלמת! פרוטוקול הושלם!', ar: '🎖️ لوجستيات مثالية! البروتوكول اكتمل!', en: '🎖️ Perfect logistics! Protocol complete!' },
      },
      memory: {
        intro: { he: '🧠 משימת זיכרון טקטי: שננו מיקומים ומצאו התאמות!', ar: '🧠 مهمة ذاكرة تكتيكية: احفظوا المواقع واعثروا على التطابقات!', en: '🧠 Tactical memory mission: Memorize locations and find matches!' },
        mission: { he: '🎯 זכרו, רכזו, והתאימו — כמו סוכן מיומן!', ar: '🎯 تذكروا، ركزوا، وطابقوا — كعميل ماهر!', en: '🎯 Remember, focus, and match — like a trained agent!' },
        encouragement: { he: '🎯 זיכרון טקטי מעולה!', ar: '🎯 ذاكرة تكتيكية ممتازة!', en: '🎯 Excellent tactical memory!' },
        completion: { he: '🏅 משימת זיכרון הושלמה! סוכן מומחה!', ar: '🏅 مهمة الذاكرة اكتملت! عميل خبير!', en: '🏅 Memory mission complete! Expert agent!' },
      },
      bossMode: {
        intro: { he: '⚔️ משימה סופית: עימות ישיר עם מלך ההדרים! הכל על הכף!', ar: '⚔️ المهمة النهائية: مواجهة مباشرة مع ملك الحمضيات! كل شيء على المحك!', en: '⚔️ Final mission: Direct confrontation with the Citrus King! Everything is at stake!' },
        mission: { he: '🎯 כל תשובה נכונה = מכה קריטית! שלבו רצפים!', ar: '🎯 كل إجابة صحيحة = ضربة حاسمة! ادمجوا التتابعات!', en: '🎯 Every correct answer = critical hit! Chain combos!' },
        encouragement: { he: '💥 מכה קריטית! המלך מתערער!', ar: '💥 ضربة حاسمة! الملك يتزعزع!', en: '💥 Critical hit! The King is shaking!' },
        completion: { he: '👑 מלך ההדרים הובס! הפרדס שוחרר! אתם גיבורים!', ar: '👑 ملك الحمضيات هُزم! البستان تحرر! أنتم أبطال!', en: '👑 Citrus King defeated! Orchard liberated! You are heroes!' },
      },
      juiceSqueeze: {
        intro: { he: '🧪 משימת מעבדה: חלצו מרכיבים מסווגים מדגימות!', ar: '🧪 مهمة مختبرية: استخلصوا مكونات سرية من العينات!', en: '🧪 Lab mission: Extract classified compounds from specimens!' },
        mission: { he: '🎯 סחטו את הדגימה, נתחו, וזהו!', ar: '🎯 اعصروا العينة، حللوها، وحددوها!', en: '🎯 Squeeze the specimen, analyze, and identify!' },
        encouragement: { he: '⚗️ מרכיב חולץ! ניתוח מתקדם!', ar: '⚗️ مكون استُخلص! تحليل متقدم!', en: '⚗️ Compound extracted! Advanced analysis!' },
        completion: { he: '📋 כל הדגימות נותחו! משימה הושלמה!', ar: '📋 كل العينات حُللت! المهمة اكتملت!', en: '📋 All specimens analyzed! Mission complete!' },
      },
      trivia: {
        intro: { he: '📋 מבחן סיווג סופי: הוכיחו שליטה מלאה בידע!', ar: '📋 الاختبار النهائي: أثبتوا إتقانكم الكامل للمعرفة!', en: '📋 Final clearance exam: Prove complete knowledge mastery!' },
        mission: { he: '🎯 ענו על שאלות מתקדמות — מדע, תזונה, היסטוריה!', ar: '🎯 أجيبوا على أسئلة متقدمة — علوم، تغذية، تاريخ!', en: '🎯 Answer advanced questions — science, nutrition, history!' },
        encouragement: { he: '🎓 תשובה מדויקת! סיווג עולה!', ar: '🎓 إجابة دقيقة! التصنيف يرتفع!', en: '🎓 Accurate answer! Clearance rising!' },
        completion: { he: '🎖️ סיווג מלא! קפטן הדר מרשה!', ar: '🎖️ تصنيف كامل! كابتن حمضي معجب!', en: '🎖️ Full clearance! Captain Citrus is impressed!' },
      },
      puzzle: {
        intro: { he: '🧩 משימה 9: פאזל טקטי! סדרו דגימות לפי קואורדינטות!', ar: '🧩 المهمة 9: أحجية تكتيكية! رتبوا العينات حسب الإحداثيات!', en: '🧩 Mission 9: Tactical puzzle! Arrange specimens by coordinates!' },
        mission: { he: '🎯 כל מוצר למיקום המדויק — ללא שגיאות!', ar: '🎯 كل منتج للموقع الدقيق — بلا أخطاء!', en: '🎯 Every produce to exact position — zero errors!' },
        encouragement: { he: '🎯 מיקום מדויק! סוכן מנוסה!', ar: '🎯 موقع دقيق! عميل خبير!', en: '🎯 Precise placement! Expert agent!' },
        completion: { he: '✅ פאזל טקטי הושלם! סיווג עולה!', ar: '✅ الأحجية التكتيكية اكتملت! التصنيف يرتفع!', en: '✅ Tactical puzzle complete! Clearance rising!' },
      },
      creative: {
        intro: { he: '🎨 משימה 10: הרכבת תפריט מבצעי! בנו ארוחה אסטרטגית!', ar: '🎨 المهمة 10: تكوين قائمة عمليات! ابنوا وجبة استراتيجية!', en: '🎨 Mission 10: Operational menu! Build a strategic meal!' },
        mission: { he: '🎯 שלבו מוצרים מכל האזורים — מקסימום ערך תזונתי!', ar: '🎯 ادمجوا منتجات من جميع المناطق — أقصى قيمة غذائية!', en: '🎯 Combine produce from all zones — maximum nutritional value!' },
        encouragement: { he: '⚔️ שילוב אסטרטגי! מודיעין מצוין!', ar: '⚔️ مزيج استراتيجي! معلومات ممتازة!', en: '⚔️ Strategic combo! Excellent intel!' },
        completion: { he: '🎖️ משימה הושלמה! קפטן הדר גאה!', ar: '🎖️ المهمة اكتملت! كابتن حمضي فخور!', en: '🎖️ Mission complete! Captain Citrus is proud!' },
      },
    },
  },
};

// Helper to get narrative for current age group and game
export function getNarrative(ageGroup: AgeGroup | null, gameType: GameType): GameNarrative {
  const group = ageGroup || 'young';
  return ageNarratives[group].gameNarratives[gameType];
}

export function getCharacter(ageGroup: AgeGroup | null): NarrativeCharacter {
  return narrativeCharacters[ageGroup || 'young'];
}

export function getOrchardIntro(ageGroup: AgeGroup | null): Record<string, string> {
  return ageNarratives[ageGroup || 'young'].orchardIntro;
}

export function getWelcomeStory(ageGroup: AgeGroup | null): Record<string, string> {
  return ageNarratives[ageGroup || 'young'].welcomeStory;
}
