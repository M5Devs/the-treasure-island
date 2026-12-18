import { FONT_FAMILY, STORAGE_KEYS } from '../config/game';

export type Lang = 'ar' | 'en';

export type TKey =
  | 'app.title'
  | 'app.subtitle'
  | 'app.tapToStart'
  | 'app.tagline'
  | 'map.hint'
  | 'map.reset'
  | 'map.resetTitle'
  | 'map.resetBody'
  | 'map.cancel'
  | 'map.resetConfirm'
  | 'map.play'
  | 'map.replay'
  | 'map.locked'
  | 'map.lockedHint'
  | 'map.stars'
  | 'map.totalStars'
  | 'map.treasure'
  | 'map.treasureLocked'
  | 'map.treasureReady'
  | 'map.treasureOpen'
  | 'map.treasureHint'
  | 'map.settings'
  | 'map.stages'
  | 'map.comingSoon'
  | 'island.letters.name'
  | 'island.letters.sub'
  | 'island.numbers.name'
  | 'island.numbers.sub'
  | 'island.shapes.name'
  | 'island.shapes.sub'
  | 'island.words.name'
  | 'island.words.sub'
  | 'island.riddles.name'
  | 'island.riddles.sub'
  | 'island.progress'
  | 'stage.title'
  | 'stage.label'
  | 'stage.pick'
  | 'stage.locked'
  | 'stage.lockedHint'
  | 'stage.done'
  | 'stage.letters.s1'
  | 'stage.letters.s2'
  | 'stage.letters.s3'
  | 'stage.numbers.s1'
  | 'stage.numbers.s2'
  | 'stage.numbers.s3'
  | 'stage.shapes.s1'
  | 'stage.shapes.s2'
  | 'stage.shapes.s3'
  | 'stage.words.s1'
  | 'stage.words.s2'
  | 'stage.words.s3'
  | 'stage.riddles.s1'
  | 'stage.riddles.s2'
  | 'stage.riddles.s3'
  | 'settings.title'
  | 'settings.open'
  | 'settings.difficulty'
  | 'settings.easy'
  | 'settings.medium'
  | 'settings.hard'
  | 'settings.easyHint'
  | 'settings.mediumHint'
  | 'settings.hardHint'
  | 'settings.audio'
  | 'settings.sfx'
  | 'settings.ambient'
  | 'settings.language'
  | 'settings.reset'
  | 'settings.close'
  | 'settings.on'
  | 'settings.off'
  | 'game.round'
  | 'game.of'
  | 'game.findLetter'
  | 'game.matchLetter'
  | 'game.pickWord'
  | 'game.example'
  | 'game.countItems'
  | 'game.findShape'
  | 'game.matchShape'
  | 'game.missingNumber'
  | 'game.mathPrompt'
  | 'game.patternPrompt'
  | 'game.whatIsIt'
  | 'game.correct'
  | 'game.wrong'
  | 'game.tryAgain'
  | 'game.wellDone'
  | 'game.islandDone'
  | 'game.stageDone'
  | 'game.starsEarned'
  | 'game.playAgain'
  | 'game.backToMap'
  | 'game.nextStage'
  | 'game.treasureUnlocked'
  | 'game.treasureBody'
  | 'game.treasurePieces'
  | 'game.pieceEarned'
  | 'game.piece'
  | 'game.perfect'
  | 'game.nice'
  | 'game.keepTrying'
  | 'words.build'
  | 'words.chunks'
  | 'words.search'
  | 'words.undo'
  | 'words.clear'
  | 'words.hint'
  | 'words.found'
  | 'words.solved'
  | 'words.theme'
  | 'cat.animals'
  | 'cat.colors'
  | 'cat.fruits'
  | 'cat.jobs'
  | 'cat.nature'
  | 'cat.space'
  | 'words.tapOrder'
  | 'riddles.board'
  | 'riddles.clue'
  | 'riddles.letters'
  | 'riddles.hint'
  | 'riddles.undo'
  | 'riddles.clear'
  | 'riddles.solved'
  | 'riddles.pickClue'
  | 'riddles.allSolved'
  | 'shape.circle'
  | 'shape.triangle'
  | 'shape.square'
  | 'shape.star'
  | 'shape.diamond'
  | 'sound.on'
  | 'sound.off'
  | 'lang.toggle'
  | 'hud.back';

type Dict = Record<TKey, { ar: string; en: string }>;

const STRINGS: Dict = {
  'app.title': { ar: 'مغامرة الكنز', en: 'The Treasure Island' },
  'app.subtitle': { ar: 'القرصان الصغير', en: 'The Little Pirate' },
  'app.tapToStart': { ar: 'المس للبدء', en: 'Tap to start' },
  'app.tagline': { ar: 'حروف · أرقام · أشكال · كلمات · ألغاز', en: 'Letters · Numbers · Shapes · Words · Riddles' },
  'map.hint': { ar: 'اختر جزيرة لتبدأ المغامرة', en: 'Choose an island to start the adventure' },
  'map.reset': { ar: 'تصفير التقدم', en: 'Reset progress' },
  'map.resetTitle': { ar: 'تصفير التقدم؟', en: 'Reset progress?' },
  'map.resetBody': {
    ar: 'سيتم حذف النجوم والتقدم المحفوظ على هذا الجهاز.',
    en: 'Stars and saved progress on this device will be deleted.',
  },
  'map.cancel': { ar: 'إلغاء', en: 'Cancel' },
  'map.resetConfirm': { ar: 'نعم، ابدأ من جديد', en: 'Yes, start over' },
  'map.play': { ar: 'هيا نلعب!', en: 'Let’s play!' },
  'map.replay': { ar: 'العب مرة أخرى', en: 'Play again' },
  'map.locked': { ar: 'مغلقة', en: 'Locked' },
  'map.lockedHint': {
    ar: 'أكمل الجزيرة السابقة لتفتح هذه الجزيرة',
    en: 'Finish the previous island to unlock this one',
  },
  'map.stars': { ar: 'النجوم', en: 'Stars' },
  'map.totalStars': { ar: 'مجموع النجوم', en: 'Total stars' },
  'map.treasure': { ar: 'صندوق الكنز', en: 'Treasure Chest' },
  'map.treasureLocked': {
    ar: 'أكمل الجزر الخمس لفتح الكنز',
    en: 'Complete all 5 islands to open the chest',
  },
  'map.treasureReady': { ar: 'الكنز جاهز! المس لفتحه', en: 'The treasure is ready! Tap to open' },
  'map.treasureOpen': { ar: 'افتح الكنز', en: 'Open the chest' },
  'map.treasureHint': { ar: 'الكنز مغلق', en: 'The chest is locked' },
  'map.settings': { ar: 'الإعدادات', en: 'Settings' },
  'map.stages': { ar: 'المراحل', en: 'Stages' },
  'map.comingSoon': { ar: 'هذه الجزيرة قادمة قريباً', en: 'This island is coming soon' },
  'island.letters.name': { ar: 'خليج الحروف', en: 'Letters Cove' },
  'island.letters.sub': { ar: 'تعرّف على الحروف', en: 'Meet the letters' },
  'island.numbers.name': { ar: 'شعاب الأرقام', en: 'Numbers Reef' },
  'island.numbers.sub': { ar: 'عدّ الكنوز', en: 'Count the treasure' },
  'island.shapes.name': { ar: 'بحيرة الأشكال', en: 'Shapes Lagoon' },
  'island.shapes.sub': { ar: 'طابق الأشكال', en: 'Match the shapes' },
  'island.words.name': { ar: 'جزيرة الكلمات', en: 'Words Island' },
  'island.words.sub': { ar: 'كوّن الكلمات', en: 'Build the words' },
  'island.riddles.name': { ar: 'جزيرة الألغاز', en: 'Riddles Island' },
  'island.riddles.sub': { ar: 'حلّ الألغاز', en: 'Solve the riddles' },
  'island.progress': { ar: 'التقدم', en: 'Progress' },
  'stage.title': { ar: 'المراحل', en: 'Stages' },
  'stage.label': { ar: 'المرحلة {n}', en: 'Stage {n}' },
  'stage.pick': { ar: 'اختر مرحلة لتلعب', en: 'Pick a stage to play' },
  'stage.locked': { ar: 'مقفلة', en: 'Locked' },
  'stage.lockedHint': {
    ar: 'أكمل المرحلة السابقة أولاً',
    en: 'Finish the previous stage first',
  },
  'stage.done': { ar: 'مكتملة', en: 'Complete' },
  'stage.letters.s1': { ar: 'طابق الحرف نفسه', en: 'Match the same letter' },
  'stage.letters.s2': { ar: 'أول حرف في الكلمة', en: 'First letter of the word' },
  'stage.letters.s3': { ar: 'اعرف الكلمة من التلميح', en: 'Find the word from the clue' },
  'stage.numbers.s1': { ar: 'عدّ العملات', en: 'Count the coins' },
  'stage.numbers.s2': { ar: 'الرقم الناقص', en: 'The missing number' },
  'stage.numbers.s3': { ar: 'جمع وطرح بسيط', en: 'Simple adding and taking away' },
  'stage.shapes.s1': { ar: 'طابق الشكل نفسه', en: 'Match the same shape' },
  'stage.shapes.s2': { ar: 'اعثر على الشكل المطلوب', en: 'Find the requested shape' },
  'stage.shapes.s3': { ar: 'أكمل النمط', en: 'Complete the pattern' },
  'stage.words.s1': { ar: 'خلطة الحروف', en: 'Letter scramble' },
  'stage.words.s2': { ar: 'مقاطع الكلمات', en: 'Word chunks' },
  'stage.words.s3': { ar: 'ابحث عن الكلمات', en: 'Word search' },
  'stage.riddles.s1': { ar: 'لوحة سهلة', en: 'Gentle board' },
  'stage.riddles.s2': { ar: 'لوحة متوسطة', en: 'Medium board' },
  'stage.riddles.s3': { ar: 'لوحة الأبطال', en: 'Champion board' },
  'settings.title': { ar: 'الإعدادات', en: 'Settings' },
  'settings.open': { ar: 'افتح الإعدادات', en: 'Open settings' },
  'settings.difficulty': { ar: 'مستوى الصعوبة', en: 'Difficulty level' },
  'settings.easy': { ar: 'سهل', en: 'Easy' },
  'settings.medium': { ar: 'متوسط', en: 'Medium' },
  'settings.hard': { ar: 'صعب', en: 'Hard' },
  'settings.easyHint': {
    ar: 'من ٤ إلى ٥ سنوات: كلمات قصيرة وأرقام صغيرة و٣ خيارات.',
    en: 'Ages 4–5: short words, small numbers, 3 choices.',
  },
  'settings.mediumHint': {
    ar: 'من ٥ إلى ٧ سنوات: كلمات متوسطة وجمع بسيط و٤ خيارات.',
    en: 'Ages 5–7: medium words, simple adding, 4 choices.',
  },
  'settings.hardHint': {
    ar: 'من ٧ سنوات فأكثر: كلمات أطول وطرح وألغاز أكبر.',
    en: 'Ages 7+: longer words, taking away, bigger puzzles.',
  },
  'settings.audio': { ar: 'الصوت', en: 'Audio' },
  'settings.sfx': { ar: 'المؤثرات', en: 'Sound effects' },
  'settings.ambient': { ar: 'الموسيقى', en: 'Background music' },
  'settings.language': { ar: 'اللغة', en: 'Language' },
  'settings.reset': { ar: 'تصفير التقدم', en: 'Reset progress' },
  'settings.close': { ar: 'تم', en: 'Done' },
  'settings.on': { ar: 'مفعّل', en: 'On' },
  'settings.off': { ar: 'مكتوم', en: 'Off' },
  'game.round': { ar: 'الجولة', en: 'Round' },
  'game.of': { ar: 'من', en: 'of' },
  'game.findLetter': {
    ar: 'أي حرف تبدأ به هذه الكلمة؟',
    en: 'Which letter does this word start with?',
  },
  'game.matchLetter': { ar: 'أي حرف يشبه هذا الحرف؟', en: 'Which letter matches this one?' },
  'game.pickWord': { ar: 'أي كلمة تبدأ بحرف {letter}؟', en: 'Which word starts with {letter}?' },
  'game.example': { ar: 'مثال', en: 'Example' },
  'game.countItems': { ar: 'كم عدد ما تراه؟', en: 'How many do you see?' },
  'game.findShape': { ar: 'أين {shape}؟', en: 'Where is the {shape}?' },
  'game.matchShape': { ar: 'أي شكل يشبه هذا الشكل؟', en: 'Which shape matches this one?' },
  'game.missingNumber': { ar: 'ما الرقم الناقص؟', en: 'Which number is missing?' },
  'game.mathPrompt': { ar: 'كم يساوي؟', en: 'What is the answer?' },
  'game.patternPrompt': { ar: 'أكمل النمط', en: 'Complete the pattern' },
  'game.whatIsIt': { ar: 'ما هذا؟', en: 'What is it?' },
  'game.correct': { ar: 'أحسنت!', en: 'Correct!' },
  'game.wrong': { ar: 'حاول مرة أخرى', en: 'Try again' },
  'game.tryAgain': { ar: 'حاول مرة أخرى', en: 'Try again' },
  'game.wellDone': { ar: 'أحسنت يا قرصان!', en: 'Well done, pirate!' },
  'game.islandDone': { ar: 'أكملت {island}!', en: 'You finished {island}!' },
  'game.stageDone': { ar: 'أكملت المرحلة {n}!', en: 'You finished stage {n}!' },
  'game.starsEarned': { ar: 'نجومك', en: 'Your stars' },
  'game.playAgain': { ar: 'العب مرة أخرى', en: 'Play again' },
  'game.backToMap': { ar: 'خريطة الكنز', en: 'Treasure map' },
  'game.nextStage': { ar: 'المرحلة التالية', en: 'Next stage' },
  'game.treasureUnlocked': { ar: 'وجدت الكنز!', en: 'You found the treasure!' },
  'game.treasureBody': {
    ar: 'أنت الآن قرصان حقيقي! أكملت الجزر الخمس ووصلت إلى الكنز.',
    en: 'You are a real pirate now! You cleared all five islands and reached the treasure.',
  },
  'game.treasurePieces': { ar: 'قطع الكنز', en: 'Treasure pieces' },
  'game.pieceEarned': {
    ar: 'حصلت على قطعة من الكنز!',
    en: 'You earned a treasure piece!',
  },
  'game.piece': { ar: 'قطعة', en: 'Piece' },
  'game.perfect': { ar: 'مثالي!', en: 'Perfect!' },
  'game.nice': { ar: 'رائع!', en: 'Nice!' },
  'game.keepTrying': { ar: 'واصل المحاولة!', en: 'Keep trying!' },
  'words.build': { ar: 'كوّن الكلمة', en: 'Build the word' },
  'words.chunks': { ar: 'اجمع المقاطع', en: 'Join the chunks' },
  'words.search': { ar: 'ابحث عن الكلمات', en: 'Find the words' },
  'words.undo': { ar: 'تراجع', en: 'Undo' },
  'words.clear': { ar: 'مسح', en: 'Clear' },
  'words.hint': { ar: 'تلميح', en: 'Hint' },
  'words.found': { ar: 'وجدتها!', en: 'Found it!' },
  'words.solved': { ar: 'أحسنت! الكلمة صحيحة', en: 'Great! That’s the word' },
  'words.theme': { ar: 'الموضوع', en: 'Theme' },
  'cat.animals': { ar: 'الحيوانات', en: 'Animals' },
  'cat.colors': { ar: 'الألوان', en: 'Colours' },
  'cat.fruits': { ar: 'الفواكه', en: 'Fruits' },
  'cat.jobs': { ar: 'المهن', en: 'Jobs' },
  'cat.nature': { ar: 'الطبيعة', en: 'Nature' },
  'cat.space': { ar: 'الفضاء', en: 'Space' },
  'words.tapOrder': {
    ar: 'المس الحروف بالترتيب لتكوين الكلمة',
    en: 'Tap the letters in order to build the word',
  },
  'riddles.board': { ar: 'لوحة الألغاز', en: 'Riddle board' },
  'riddles.clue': { ar: 'تلميح', en: 'Clue' },
  'riddles.letters': { ar: '{n} حروف', en: '{n} letters' },
  'riddles.hint': { ar: 'تلميح', en: 'Hint' },
  'riddles.undo': { ar: 'تراجع', en: 'Undo' },
  'riddles.clear': { ar: 'مسح', en: 'Clear' },
  'riddles.solved': { ar: 'حلّيتها!', en: 'Solved!' },
  'riddles.pickClue': { ar: 'اختر تلميحاً ثم ركّب الكلمة', en: 'Pick a clue, then build the word' },
  'riddles.allSolved': { ar: 'حلّيت كل الألغاز!', en: 'You solved every riddle!' },
  'shape.circle': { ar: 'الدائرة', en: 'circle' },
  'shape.triangle': { ar: 'المثلث', en: 'triangle' },
  'shape.square': { ar: 'المربع', en: 'square' },
  'shape.star': { ar: 'النجمة', en: 'star' },
  'shape.diamond': { ar: 'المعيّن', en: 'diamond' },
  'sound.on': { ar: 'الصوت مفعّل', en: 'Sound on' },
  'sound.off': { ar: 'الصوت مكتوم', en: 'Sound off' },
  'lang.toggle': { ar: 'اللغة', en: 'Language' },
  'hud.back': { ar: 'رجوع', en: 'Back' },
};

const listeners = new Set<(lang: Lang) => void>();

function readLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEYS.lang) === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

let current: Lang = readLang();

export function getLang(): Lang {
  return current;
}

export function isRtl(lang: Lang = current): boolean {
  return lang === 'ar';
}

export function setLang(lang: Lang): void {
  current = lang;
  try {
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  } catch {
    /* private mode */
  }
  document.documentElement.lang = lang;
  document.documentElement.dir = isRtl(lang) ? 'rtl' : 'ltr';
  listeners.forEach((fn) => fn(lang));
}

export function toggleLang(): Lang {
  setLang(current === 'ar' ? 'en' : 'ar');
  return current;
}

export function onLangChange(fn: (lang: Lang) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key: TKey, vars?: Record<string, string | number>): string {
  let value = STRINGS[key][current];
  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
  }
  return value;
}

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** Localised digits: Eastern-Arabic in AR mode, Western in EN mode. */
const CATEGORY_KEYS: Record<string, TKey> = {
  animals: 'cat.animals',
  colors: 'cat.colors',
  fruits: 'cat.fruits',
  jobs: 'cat.jobs',
  nature: 'cat.nature',
  space: 'cat.space',
};

export function categoryLabel(category: string): string {
  const key = CATEGORY_KEYS[category];
  return key ? t(key) : category;
}

export function digits(value: number | string, lang: Lang = current): string {
  const text = String(value);
  if (lang === 'en') return text;
  return text.replace(/[0-9]/g, (d) => EASTERN_DIGITS[Number(d)]);
}

export function textStyle(
  size: number,
  color = '#ffffff',
  extra: Partial<Phaser.Types.GameObjects.Text.TextStyle> = {},
): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: FONT_FAMILY,
    fontSize: `${size}px`,
    fontStyle: '700',
    color,
    align: 'center',
    rtl: isRtl(),
    ...extra,
  };
}
