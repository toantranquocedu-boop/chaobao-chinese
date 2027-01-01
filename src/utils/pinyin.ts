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

const STRIP_MAP: Record<string, string> = {
  ā: 'a', á: 'a', ǎ: 'a', à: 'a', Ā: 'A', Á: 'A', Ǎ: 'A', À: 'A',
  ē: 'e', é: 'e', ě: 'e', è: 'e', Ē: 'E', É: 'E', Ě: 'E', È: 'E',
  ī: 'i', í: 'i', ǐ: 'i', ì: 'i', Ī: 'I', Í: 'I', Ǐ: 'I', Ì: 'I',
  ō: 'o', ó: 'o', ǒ: 'o', ò: 'o', Ō: 'O', Ó: 'O', Ǒ: 'O', Ò: 'O',
  ū: 'u', ú: 'u', ǔ: 'u', ù: 'u', Ū: 'U', Ú: 'U', Ǔ: 'U', Ù: 'U',
  ǖ: 'ü', ǘ: 'ü', ǚ: 'ü', ǜ: 'ü', Ǖ: 'Ü', Ǘ: 'Ü', Ǚ: 'Ü', Ǜ: 'Ü',
};

function stripToneChar(ch: string): string {
  return STRIP_MAP[ch] ?? ch;
}

function stripTones(s: string): string {
  let out = '';
  for (const ch of s) {
    out += stripToneChar(ch);
  }
  return out.toLowerCase();
}

export function detectTone(syllable: string): ToneNumber {
  for (const ch of syllable) {
    const tone = TONE_MAP[ch];
    if (tone) return tone;
  }
  return 5;
}

const VALID_PINYIN_SYLLABLES = new Set<string>([
  'a', 'ai', 'an', 'ang', 'ao',
  'ba', 'bai', 'ban', 'bang', 'bao', 'bei', 'ben', 'beng', 'bi', 'bian', 'biao', 'bie', 'bin', 'bing', 'bo', 'bu',
  'ca', 'cai', 'can', 'cang', 'cao', 'ce', 'cen', 'ceng', 'cha', 'chai', 'chan', 'chang', 'chao', 'che', 'chen', 'cheng', 'chi', 'chong', 'chou', 'chu', 'chua', 'chuai', 'chuan', 'chuang', 'chui', 'chun', 'chuo', 'ci', 'cong', 'cou', 'cu', 'cuan', 'cui', 'cun', 'cuo',
  'da', 'dai', 'dan', 'dang', 'dao', 'de', 'dei', 'den', 'deng', 'di', 'dia', 'dian', 'diao', 'die', 'ding', 'diu', 'dong', 'dou', 'du', 'duan', 'dui', 'dun', 'duo',
  'e', 'ei', 'en', 'eng', 'er',
  'fa', 'fan', 'fang', 'fei', 'fen', 'feng', 'fo', 'fou', 'fu',
  'ga', 'gai', 'gan', 'gang', 'gao', 'ge', 'gei', 'gen', 'geng', 'gong', 'gou', 'gu', 'gua', 'guai', 'guan', 'guang', 'gui', 'gun', 'guo',
  'ha', 'hai', 'han', 'hang', 'hao', 'he', 'hei', 'hen', 'heng', 'hm', 'hong', 'hou', 'hu', 'hua', 'huai', 'huan', 'huang', 'hui', 'hun', 'huo',
  'ji', 'jia', 'jian', 'jiang', 'jiao', 'jie', 'jin', 'jing', 'jiong', 'jiu', 'ju', 'juan', 'jue', 'jun',
  'ka', 'kai', 'kan', 'kang', 'kao', 'ke', 'kei', 'ken', 'keng', 'kong', 'kou', 'ku', 'kua', 'kuai', 'kuan', 'kuang', 'kui', 'kun', 'kuo',
  'la', 'lai', 'lan', 'lang', 'lao', 'le', 'lei', 'leng', 'li', 'lia', 'lian', 'liang', 'liao', 'lie', 'lin', 'ling', 'liu', 'lo', 'long', 'lou', 'lu', 'luan', 'lue', 'lun', 'luo', 'lü', 'lüe',
  'ma', 'mai', 'man', 'mang', 'mao', 'me', 'mei', 'men', 'meng', 'mi', 'mian', 'miao', 'mie', 'min', 'ming', 'miu', 'mo', 'mou', 'mu',
  'na', 'nai', 'nan', 'nang', 'nao', 'ne', 'nei', 'nen', 'neng', 'ng', 'ni', 'nian', 'niang', 'niao', 'nie', 'nin', 'ning', 'niu', 'nong', 'nou', 'nu', 'nuan', 'nue', 'nuo', 'nü', 'nüe',
  'o', 'ou',
  'pa', 'pai', 'pan', 'pang', 'pao', 'pei', 'pen', 'peng', 'pi', 'pian', 'piao', 'pie', 'pin', 'ping', 'po', 'pou', 'pu',
  'qi', 'qia', 'qian', 'qiang', 'qiao', 'qie', 'qin', 'qing', 'qiong', 'qiu', 'qu', 'quan', 'que', 'qun',
  'ran', 'rang', 'rao', 're', 'ren', 'reng', 'ri', 'rong', 'rou', 'ru', 'rua', 'ruan', 'rui', 'run', 'ruo',
  'sa', 'sai', 'san', 'sang', 'sao', 'se', 'sen', 'seng', 'sha', 'shai', 'shan', 'shang', 'shao', 'she', 'shei', 'shen', 'sheng', 'shi', 'shou', 'shu', 'shua', 'shuai', 'shuan', 'shuang', 'shui', 'shun', 'shuo', 'si', 'song', 'sou', 'su', 'suan', 'sui', 'sun', 'suo',
  'ta', 'tai', 'tan', 'tang', 'tao', 'te', 'tei', 'teng', 'ti', 'tian', 'tiao', 'tie', 'ting', 'tong', 'tou', 'tu', 'tuan', 'tui', 'tun', 'tuo',
  'wa', 'wai', 'wan', 'wang', 'wei', 'wen', 'weng', 'wo', 'wu',
  'xi', 'xia', 'xian', 'xiang', 'xiao', 'xie', 'xin', 'xing', 'xiong', 'xiu', 'xu', 'xuan', 'xue', 'xun',
  'ya', 'yan', 'yang', 'yao', 'ye', 'yi', 'yin', 'ying', 'yo', 'yong', 'you', 'yu', 'yuan', 'yue', 'yun',
  'za', 'zai', 'zan', 'zang', 'zao', 'ze', 'zei', 'zen', 'zeng', 'zha', 'zhai', 'zhan', 'zhang', 'zhao', 'zhe', 'zhei', 'zhen', 'zheng', 'zhi', 'zhong', 'zhou', 'zhu', 'zhua', 'zhuai', 'zhuan', 'zhuang', 'zhui', 'zhun', 'zhuo', 'zi', 'zong', 'zou', 'zu', 'zuan', 'zui', 'zun', 'zuo',
]);

/**
 * Cleans common Pinyin formatting errors (missing apostrophes, accidental Hanzi,
 * extra spaces, ASCII umlauts) in AI-generated or dynamic Pinyin strings.
 */
export function normalizePinyinText(raw: string): string {
  if (!raw) return '';
  let text = raw
    .replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g, ' ')
    .replace(/u:/gi, 'ü')
    .replace(/\s+/g, ' ')
    .trim();

  // Apply safe exact fixes preserving capitalization
  text = text
    .replace(/\bkěài\b/g, "kě'ài")
    .replace(/\bKěài\b/g, "Kě'ài")
    .replace(/\bshíèr\b/g, "shí'èr")
    .replace(/\bShíèr\b/g, "Shí'èr")
    .replace(/\bwǎnān\b/g, "wǎn'ān")
    .replace(/\bWǎnān\b/g, "Wǎn'ān")
    .replace(/\bxīān\b/gi, "Xī'ān")
    .replace(/\bpíngān\b/g, "píng'ān")
    .replace(/\bPíngān\b/g, "Píng'ān")
    .replace(/\bfāngàn\b/g, "fāng'àn")
    .replace(/\btiānānmén\b/gi, "Tiān'ānmén");

  return text.trim();
}

/**
 * Splits a fused Hanyu Pinyin word (e.g., "xióngmāo", "lǎoshī", "túshūguǎn")
 * into accurate individual syllables using DP over the official syllable table,
 * so ToneText colors every syllable with its true individual tone!
 */
export function splitPinyinWord(word: string): string[] {
  if (word.length <= 2) return [word];
  const plain = stripTones(word);
  // Skip non-pinyin words (e.g. "HSK3", "AI", "ChaoBao")
  if (!/^[a-zü]+$/i.test(plain)) return [word];
  if (VALID_PINYIN_SYLLABLES.has(plain)) return [word];

  const n = plain.length;
  // dp[i] = minimum syllable pieces to cover plain[0..i), with erhua bonus and vowel-mark preference
  const dp: { count: number; prev: number }[] = Array.from({ length: n + 1 }, () => ({
    count: Infinity,
    prev: -1,
  }));
  dp[0] = { count: 0, prev: -1 };

  for (let i = 0; i < n; i += 1) {
    if (dp[i].count === Infinity) continue;
    const maxLen = Math.min(7, n - i);
    for (let len = 1; len <= maxLen; len += 1) {
      let chunk = plain.slice(i, i + len);
      let isValid = VALID_PINYIN_SYLLABLES.has(chunk);
      // Handle erhua trailing 'r' (e.g., "diǎnr", "nǎr", "wánr", "yǒudiǎnr")
      if (!isValid && len >= 2 && chunk.endsWith('r') && i + len === n) {
        const base = chunk.slice(0, -1);
        isValid = VALID_PINYIN_SYLLABLES.has(base);
      }
      if (!isValid) continue;

      const origChunk = word.slice(i, i + len);
      const toneMarksInChunk = [...origChunk].filter((c) => TONE_MAP[c] !== undefined).length;
      // Reject gluing two tone-marked vowels from different syllables (e.g. "kěài" as one chunk)
      if (toneMarksInChunk > 1) continue;

      // Prefer longer valid syllables (e.g. "zhōng" over "zho"+"ng") and fewer splits
      const penalty = chunk.length === 1 && n > 2 && i > 0 ? 1.15 : 1;
      // Slight bonus for syllables carrying a tone mark when breaking ties (e.g. "mēng" vs "mē"+"ng")
      const nextScore = dp[i].count + penalty - (toneMarksInChunk === 1 ? 0.05 : 0);
      if (nextScore < dp[i + len].count) {
        dp[i + len] = { count: nextScore, prev: i };
      }
    }
  }

  if (dp[n].count === Infinity) {
    return [word];
  }

  const chunks: string[] = [];
  let cur = n;
  while (cur > 0) {
    const p = dp[cur].prev;
    if (p < 0) return [word];
    chunks.push(word.slice(p, cur));
    cur = p;
  }
  chunks.reverse();
  return chunks;
}

const pinyinTokenCache = new Map<string, ParsedSyllable[]>();

export function parsePinyinTokens(pinyin: string): ParsedSyllable[] {
  if (!pinyin) return [];
  const cached = pinyinTokenCache.get(pinyin);
  if (cached) return cached;
  const parts = pinyin.split(/(\s+|[，。！？、,.!?…—\-'"’“”():;]+)/);
  const out: ParsedSyllable[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part) || /^[，。！？、,.!?…—\-'"’“”():;]+$/.test(part)) {
      out.push({ text: part, tone: 5 });
      continue;
    }
    const syls = splitPinyinWord(part);
    for (const s of syls) {
      out.push({ text: s, tone: detectTone(s) });
    }
  }
  if (pinyinTokenCache.size > 800) {
    const firstKey = pinyinTokenCache.keys().next().value;
    if (firstKey !== undefined) pinyinTokenCache.delete(firstKey);
  }
  pinyinTokenCache.set(pinyin, out);
  return out;
}
