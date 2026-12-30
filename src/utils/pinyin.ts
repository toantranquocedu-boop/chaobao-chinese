export type ToneNumber = 1 | 2 | 3 | 4 | 5;

export interface ParsedSyllable {
  text: string;
  tone: ToneNumber;
}

const TONE_MAP: Record<string, ToneNumber> = {
  ā: 1, ē: 1, ī: 1, ō: 1, ū: 1, ǖ: 1, Ā: 1, Ē: 1, Ī: 1, Ō: 1, Ū: 1, Ǖ: 1,
  á: 2, é: 2, í: 2, ó: 2, ú: 2, ǘ: 2, Á: 2, É: 2, Í: 2, Ó: 2, Ú: 2, Ǘ: 2,
  ǎ: 3, ě: 3, ǐ: 3, ǒ: 3, ǔ: 3, ǚ: 3, Ǎ: 3, Ě: 3, Ǐ: 3, Ǒ: 3, Ǔ: 3, Ǚ: 3,
  à: 4, è: 4, ì: 4, ò: 4, ù: 4, ǜ: 4, À: 4, È: 4, Ì: 4, Ò: 4, Ù: 4, Ǜ: 4,
};

export const TONE_LABELS: Record<ToneNumber, { name: string; contour: string; short: string }> = {
  1: { name: 'Thanh 1 (ngang cao)', contour: '55', short: 'Thanh 1' },
  2: { name: 'Thanh 2 (đi lên)', contour: '35', short: 'Thanh 2' },
  3: { name: 'Thanh 3 (xuống rồi lên)', contour: '214', short: 'Thanh 3' },
  4: { name: 'Thanh 4 (dứt khoát xuống)', contour: '51', short: 'Thanh 4' },
  5: { name: 'Thanh nhẹ', contour: '·', short: 'Nhẹ' },
};

export function detectTone(syllable: string): ToneNumber {
  for (const ch of syllable) {
    const tone = TONE_MAP[ch];
    if (tone) return tone;
  }
  return 5;
}

export function parsePinyinTokens(pinyin: string): ParsedSyllable[] {
  const parts = pinyin.split(/(\s+|[，。！？、,.!?…—-]+)/);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      if (/^\s+$/.test(part) || /^[，。！？、,.!?…—-]+$/.test(part)) {
        return { text: part, tone: 5 as ToneNumber };
      }
      return { text: part, tone: detectTone(part) };
    });
}
