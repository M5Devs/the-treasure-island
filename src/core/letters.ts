export interface LetterItem {
  /** Arabic glyph, e.g. «ش». */
  ar: string;
  /** English letter, e.g. «S». */
  en: string;
  /** Arabic example word. */
  arWord: string;
  /** English example word. */
  enWord: string;
}

export const LETTER_ITEMS: LetterItem[] = [
  { ar: 'أ', en: 'A', arWord: 'أسد', enWord: 'Apple' },
  { ar: 'ب', en: 'B', arWord: 'بطة', enWord: 'Boat' },
  { ar: 'ت', en: 'T', arWord: 'تفاحة', enWord: 'Tree' },
  { ar: 'ج', en: 'J', arWord: 'جمل', enWord: 'Jam' },
  { ar: 'د', en: 'D', arWord: 'دلفين', enWord: 'Dolphin' },
  { ar: 'س', en: 'S', arWord: 'سمكة', enWord: 'Sun' },
  { ar: 'ش', en: 'Sh', arWord: 'شمس', enWord: 'Ship' },
  { ar: 'ق', en: 'Q', arWord: 'قمر', enWord: 'Queen' },
];
