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
  | 'island.letters.name'
  | 'island.letters.sub'
  | 'island.numbers.name'
  | 'island.numbers.sub'
  | 'island.shapes.name'
  | 'island.shapes.sub'
  | 'island.progress'
  | 'game.round'
  | 'game.of'
  | 'game.findLetter'
  | 'game.example'
  | 'game.countItems'
  | 'game.findShape'
  | 'game.correct'
  | 'game.wrong'
  | 'game.tryAgain'
  | 'game.wellDone'
  | 'game.islandDone'
  | 'game.starsEarned'
  | 'game.playAgain'
  | 'game.backToMap'
  | 'game.treasureUnlocked'
  | 'game.treasureBody'
  | 'game.treasurePieces'
  | 'game.pieceEarned'
  | 'game.piece'
  | 'game.perfect'
  | 'game.nice'
  | 'game.keepTrying'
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
  'app.tagline': { ar: 'حروف و أرقام و أشكال', en: 'Letters · Numbers · Shapes' },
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
    ar: 'أكمل الجزر الثلاث لفتح الكنز',
    en: 'Complete all 3 islands to open the chest',
  },
  'map.treasureReady': { ar: 'الكنز جاهز! المس لفتحه', en: 'The treasure is ready! Tap to open' },
  'map.treasureOpen': { ar: 'افتح الكنز', en: 'Open the chest' },
  'map.treasureHint': { ar: 'الكنز مغلق', en: 'The chest is locked' },
  'island.letters.name': { ar: 'خليج الحروف', en: 'Letters Cove' },
  'island.letters.sub': { ar: 'تعرّف على الحروف', en: 'Meet the letters' },
  'island.numbers.name': { ar: 'شعاب الأرقام', en: 'Numbers Reef' },
  'island.numbers.sub': { ar: 'عدّ الكنوز', en: 'Count the treasure' },
  'island.shapes.name': { ar: 'بحيرة الأشكال', en: 'Shapes Lagoon' },
  'island.shapes.sub': { ar: 'طابق الأشكال', en: 'Match the shapes' },
  'island.progress': { ar: 'التقدم', en: 'Progress' },
  'game.round': { ar: 'الجولة', en: 'Round' },
  'game.of': { ar: 'من', en: 'of' },
  'game.findLetter': {
    ar: 'أي حرف تبدأ به هذه الكلمة؟',
    en: 'Which letter does this word start with?',
  },
  'game.example': { ar: 'مثال', en: 'Example' },
  'game.countItems': { ar: 'كم عدد ما تراه؟', en: 'How many do you see?' },
  'game.findShape': { ar: 'أين {shape}؟', en: 'Where is the {shape}?' },
  'game.correct': { ar: 'أحسنت!', en: 'Correct!' },
  'game.wrong': { ar: 'حاول مرة أخرى', en: 'Try again' },
  'game.tryAgain': { ar: 'حاول مرة أخرى', en: 'Try again' },
  'game.wellDone': { ar: 'أحسنت يا قرصان!', en: 'Well done, pirate!' },
  'game.islandDone': { ar: 'أكملت {island}!', en: 'You finished {island}!' },
  'game.starsEarned': { ar: 'نجومك', en: 'Your stars' },
  'game.playAgain': { ar: 'العب مرة أخرى', en: 'Play again' },
  'game.backToMap': { ar: 'خريطة الكنز', en: 'Treasure map' },
  'game.treasureUnlocked': { ar: 'وجدت الكنز!', en: 'You found the treasure!' },
  'game.treasureBody': {
    ar: 'أنت الآن قرصان حقيقي! جمعت كل النجوم ووصلت إلى الكنز.',
    en: 'You are a real pirate now! You collected every star and reached the treasure.',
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
