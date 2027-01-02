/**
 * Station-seeded question pool booster for ChaoBao Du Lịch.
 * Ensures every station serves LARGER, VARIED rounds (8–15 questions) strictly aligned
 * to the selected HSK level (1..5), combining handcrafted game items with verified
 * entries from VOCAB_LIST.
 */

import type { VocabItem } from '../types/learning';
import {
  DIMSUM_ORDERS_BY_TIER,
  FALLING_WORDS_BY_TIER,
  GRAND_LOOP_BY_TIER,
  MEMORY_PAIRS_BY_TIER,
  PANDA_DUEL_BY_TIER,
  PINYIN_RUSH_BY_TIER,
  RADICAL_PUZZLES_BY_TIER,
  SENTENCE_EXPRESS_BY_TIER,
  TONE_QUESTIONS_BY_TIER,
  WORD_SEARCH_BY_TIER,
  type ArenaQuestion,
  type DimsumOrder,
  type DuHoaKyTier,
  type FallingWordItem,
  type MemoryPair,
  type PinyinRushItem,
  type RadicalPuzzle,
  type SentenceExpressItem,
  type ToneQuestion,
  type WordSearchWord,
} from './duHoaKyData';
import {
  FLOWER_PAIRS_BY_TIER,
  ICE_SCRAMBLE_BY_TIER,
  LANTERN_CLOZE_BY_TIER,
  SILKROAD_BOSS_BY_TIER,
  SPEED_SORT_BY_TIER,
  type FlowerPair,
  type IceScrambleItem,
  type LanternClozeItem,
  type SpeedSortItem,
} from './duHoaKyExpansion';
import {
  getVocabPoolForHsk,
  hskLevelToTier,
  type TravelHskLevel,
} from './travelRoutes';

function seedShuffle<T>(arr: T[], seed: string): T[] {
  const out = [...arr];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  for (let i = out.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function stripToneMarks(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ü/g, 'v')
    .trim();
}

function inferFirstTone(pinyin: string): 1 | 2 | 3 | 4 | null {
  const norm = pinyin.toLowerCase().normalize('NFD');
  if (/\u0304/.test(norm)) return 1;
  if (/\u0301/.test(norm)) return 2;
  if (/\u030C/.test(norm)) return 3;
  if (/\u0300/.test(norm)) return 4;
  return null;
}

function buildVocabQuizQuestion(
  target: VocabItem,
  pool: VocabItem[],
  seed: string
): ArenaQuestion {
  const distractors = seedShuffle(
    pool.filter((v) => v.hanzi !== target.hanzi && v.meaning !== target.meaning),
    `dq-${seed}-${target.id}`
  ).slice(0, 3);
  const options = [target.meaning, ...distractors.map((d) => d.meaning)];
  return {
    promptVi: `Từ “${target.hanzi}” có nghĩa là gì?`,
    hanzi: target.hanzi,
    pinyin: target.pinyin,
    audioText: target.hanzi,
    options,
    correctIndex: 0,
    explainVi: target.tip || target.exampleMeaning || `${target.hanzi} (${target.pinyin}) = ${target.meaning}.`,
  };
}

function buildReverseQuizQuestion(
  target: VocabItem,
  pool: VocabItem[],
  seed: string
): ArenaQuestion {
  const distractors = seedShuffle(
    pool.filter((v) => v.hanzi !== target.hanzi && v.meaning !== target.meaning),
    `rq-${seed}-${target.id}`
  ).slice(0, 3);
  const options = [target.hanzi, ...distractors.map((d) => d.hanzi)];
  return {
    promptVi: `Chọn chữ Hán đúng với nghĩa “${target.meaning}”:`,
    audioText: target.hanzi,
    options,
    correctIndex: 0,
    explainVi: `${target.hanzi} (${target.pinyin}) nghĩa là ${target.meaning}.`,
  };
}

/** 8 unique memory pairs (16 cards) per round. */
export function getBoostedMemoryPairs(level: TravelHskLevel, stationId: string): MemoryPair[] {
  const tier = hskLevelToTier(level);
  const base = MEMORY_PAIRS_BY_TIER[tier];
  const seen = new Set(base.map((p) => p.hanzi));
  const pool = seedShuffle(getVocabPoolForHsk(level), `mem-${level}-${stationId}`);
  const out: MemoryPair[] = [];
  // Mix 4 vocab-specific words from the exact HSK level + 4 handcrafted pairs
  for (const v of pool) {
    if (out.length >= 4) break;
    if (v.hanzi.length <= 3 && !seen.has(v.hanzi)) {
      seen.add(v.hanzi);
      out.push({ id: `v-${v.id}`, hanzi: v.hanzi, pinyin: v.pinyin, meaning: v.meaning });
    }
  }
  for (const p of seedShuffle(base, `mb-${stationId}`)) {
    if (out.length >= 8) break;
    out.push(p);
  }
  return out.slice(0, 8);
}

/** 12 falling words per round (up from 8). */
export function getBoostedFallingWords(level: TravelHskLevel, stationId: string): FallingWordItem[] {
  const tier = hskLevelToTier(level);
  const base = FALLING_WORDS_BY_TIER[tier];
  const seen = new Set<string>();
  const out: FallingWordItem[] = [];
  for (const v of seedShuffle(getVocabPoolForHsk(level), `fw-${level}-${stationId}`)) {
    if (out.length >= 6) break;
    if (v.hanzi.length <= 3 && !seen.has(v.hanzi)) {
      seen.add(v.hanzi);
      out.push({ hanzi: v.hanzi, pinyin: v.pinyin, meaning: v.meaning });
    }
  }
  for (const b of seedShuffle(base, `fwb-${stationId}`)) {
    if (out.length >= 12) break;
    if (!seen.has(b.hanzi)) {
      seen.add(b.hanzi);
      out.push(b);
    }
  }
  return out.slice(0, 12);
}

/** 12 tone detective items per round (up from 8). */
export function getBoostedToneQuestions(level: TravelHskLevel, stationId: string): ToneQuestion[] {
  const tier = hskLevelToTier(level);
  const base = TONE_QUESTIONS_BY_TIER[tier];
  const seen = new Set(base.map((q) => q.hanzi));
  const out: ToneQuestion[] = [...seedShuffle(base, `td-${stationId}`)];
  const singles = seedShuffle(
    getVocabPoolForHsk(level).filter((v) => Array.from(v.hanzi).length === 1),
    `tdv-${level}-${stationId}`
  );
  for (const v of singles) {
    if (out.length >= 12) break;
    const tone = inferFirstTone(v.pinyin);
    if (tone && !seen.has(v.hanzi)) {
      seen.add(v.hanzi);
      out.push({
        hanzi: v.hanzi,
        syllablePlain: stripToneMarks(v.pinyin),
        pinyin: v.pinyin,
        meaning: v.meaning,
        tone,
      });
    }
  }
  // If level has fewer single-char vocab, top up from other tiers cleanly
  if (out.length < 12) {
    const allTones = [
      ...TONE_QUESTIONS_BY_TIER.beginner,
      ...TONE_QUESTIONS_BY_TIER.intermediate,
      ...TONE_QUESTIONS_BY_TIER.advanced,
    ];
    for (const q of seedShuffle(allTones, `tdx-${stationId}`)) {
      if (out.length >= 12) break;
      if (!seen.has(q.hanzi)) {
        seen.add(q.hanzi);
        out.push(q);
      }
    }
  }
  return out.slice(0, 12);
}

/** 6 dimsum orders per round (up from 4). */
export function getBoostedDimsumOrders(level: TravelHskLevel, stationId: string): DimsumOrder[] {
  const tier = hskLevelToTier(level);
  const primary = DIMSUM_ORDERS_BY_TIER[tier];
  const altTier: DuHoaKyTier =
    tier === 'beginner' ? 'intermediate' : tier === 'intermediate' ? 'advanced' : 'intermediate';
  const extras = seedShuffle(DIMSUM_ORDERS_BY_TIER[altTier], `dm-${stationId}`).slice(0, 2);
  return [...primary, ...extras].slice(0, 6);
}

/** 8 radical puzzles per round (up from 6). */
export function getBoostedRadicalPuzzles(level: TravelHskLevel, stationId: string): RadicalPuzzle[] {
  const tier = hskLevelToTier(level);
  const primary = RADICAL_PUZZLES_BY_TIER[tier];
  const seen = new Set(primary.map((p) => p.resultChar));
  const otherTiers = (['beginner', 'intermediate', 'advanced'] as DuHoaKyTier[]).filter((t) => t !== tier);
  const out = [...seedShuffle(primary, `rd-${stationId}`)];
  for (const t of otherTiers) {
    for (const p of seedShuffle(RADICAL_PUZZLES_BY_TIER[t], `rdx-${t}-${stationId}`)) {
      if (out.length >= 8) break;
      if (!seen.has(p.resultChar)) {
        seen.add(p.resultChar);
        out.push(p);
      }
    }
  }
  return out.slice(0, 8);
}

/** 14 pinyin rush words per round (up from 8). */
export function getBoostedPinyinRush(level: TravelHskLevel, stationId: string): PinyinRushItem[] {
  const tier = hskLevelToTier(level);
  const seen = new Set<string>();
  const out: PinyinRushItem[] = [];
  for (const v of seedShuffle(getVocabPoolForHsk(level), `pr-${level}-${stationId}`)) {
    if (out.length >= 8) break;
    if (v.hanzi.length <= 3 && !seen.has(v.hanzi)) {
      seen.add(v.hanzi);
      out.push({
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        plain: stripToneMarks(v.pinyin),
        meaning: v.meaning,
      });
    }
  }
  for (const b of seedShuffle(PINYIN_RUSH_BY_TIER[tier], `prb-${stationId}`)) {
    if (out.length >= 14) break;
    if (!seen.has(b.hanzi)) {
      seen.add(b.hanzi);
      out.push(b);
    }
  }
  return out.slice(0, 14);
}

/** 8 sentence express items per round (up from 5). */
export function getBoostedSentences(level: TravelHskLevel, stationId: string): SentenceExpressItem[] {
  const tier = hskLevelToTier(level);
  const primary = SENTENCE_EXPRESS_BY_TIER[tier];
  const seen = new Set(primary.map((s) => s.target));
  const out: SentenceExpressItem[] = [...seedShuffle(primary, `sx-${stationId}`)];
  // Add up to 3 clean example sentences directly from this HSK level's VOCAB_LIST!
  const candidates = seedShuffle(
    getVocabPoolForHsk(level).filter((v) => v.exampleHanzi && v.examplePinyin && v.exampleMeaning),
    `sxv-${level}-${stationId}`
  );
  for (const v of candidates) {
    if (out.length >= 8) break;
    const raw = (v.exampleHanzi ?? '').trim();
    const cleaned = raw.replace(/[。！？，、.,!?\s]+/g, '');
    if (cleaned.length >= 5 && cleaned.length <= 12 && !seen.has(raw)) {
      seen.add(raw);
      const a = cleaned.slice(0, Math.floor(cleaned.length / 3));
      const b = cleaned.slice(Math.floor(cleaned.length / 3), Math.floor((cleaned.length * 2) / 3));
      const c = cleaned.slice(Math.floor((cleaned.length * 2) / 3));
      if (a && b && c) {
        out.push({
          tokens: [a, b, c],
          target: `${cleaned}。`,
          pinyin: v.examplePinyin!,
          meaningVi: v.exampleMeaning!,
        });
      }
    }
  }
  return out.slice(0, 8);
}

/** 2 waves × 4 words = 8 hidden words per round (up from 4). */
export function getBoostedWordSearchWaves(
  level: TravelHskLevel,
  stationId: string
): WordSearchWord[][] {
  const tier = hskLevelToTier(level);
  const base = WORD_SEARCH_BY_TIER[tier];
  const seen = new Set(base.map((w) => w.hanzi));
  const wave2: WordSearchWord[] = [];
  for (const v of seedShuffle(getVocabPoolForHsk(level), `ws-${level}-${stationId}`)) {
    if (wave2.length >= 4) break;
    if (Array.from(v.hanzi).length === 2 && !seen.has(v.hanzi)) {
      seen.add(v.hanzi);
      wave2.push({ hanzi: v.hanzi, pinyin: v.pinyin, meaning: v.meaning });
    }
  }
  if (wave2.length < 4) return [base];
  return [base, wave2];
}

/** 12 questions for Panda Duel 1v1 (up from 7). */
export function getBoostedPandaDuel(level: TravelHskLevel, stationId: string): ArenaQuestion[] {
  const tier = hskLevelToTier(level);
  const base = seedShuffle(PANDA_DUEL_BY_TIER[tier], `pd-${stationId}`);
  const pool = seedShuffle(getVocabPoolForHsk(level), `pdv-${level}-${stationId}`);
  const extras: ArenaQuestion[] = pool
    .slice(0, 5)
    .map((v, i) => (i % 2 === 0 ? buildVocabQuizQuestion(v, pool, stationId) : buildReverseQuizQuestion(v, pool, stationId)));
  return [...base, ...extras].slice(0, 12);
}

/** 12 questions for Grand Loop Quiz (up from 6). */
export function getBoostedGrandLoop(level: TravelHskLevel, stationId: string): ArenaQuestion[] {
  const tier = hskLevelToTier(level);
  const base = seedShuffle(GRAND_LOOP_BY_TIER[tier], `gl-${stationId}`);
  const pool = seedShuffle(getVocabPoolForHsk(level), `glv-${level}-${stationId}`);
  const extras: ArenaQuestion[] = pool
    .slice(0, 6)
    .map((v, i) => (i % 2 === 0 ? buildVocabQuizQuestion(v, pool, stationId) : buildReverseQuizQuestion(v, pool, stationId)));
  return [...base, ...extras].slice(0, 12);
}

/** 15 questions for Silk Road Boss Gauntlet (up from 10). */
export function getBoostedSilkRoadBoss(level: TravelHskLevel, stationId: string): ArenaQuestion[] {
  const tier = hskLevelToTier(level);
  const base = seedShuffle(SILKROAD_BOSS_BY_TIER[tier], `sb-${stationId}`);
  const pool = seedShuffle(getVocabPoolForHsk(level), `sbv-${level}-${stationId}`);
  const extras: ArenaQuestion[] = pool
    .slice(0, 5)
    .map((v, i) => (i % 2 === 0 ? buildVocabQuizQuestion(v, pool, stationId) : buildReverseQuizQuestion(v, pool, stationId)));
  return [...base, ...extras].slice(0, 15);
}

/** 8 flower market pairs (up from 6). */
export function getBoostedFlowerPairs(level: TravelHskLevel, stationId: string): FlowerPair[] {
  const tier = hskLevelToTier(level);
  const primary = FLOWER_PAIRS_BY_TIER[tier];
  const seen = new Set(primary.map((p) => p.leftZh));
  const otherTiers = (['beginner', 'intermediate', 'advanced'] as DuHoaKyTier[]).filter((t) => t !== tier);
  const out = [...primary];
  for (const t of otherTiers) {
    for (const p of seedShuffle(FLOWER_PAIRS_BY_TIER[t], `flx-${t}-${stationId}`)) {
      if (out.length >= 8) break;
      if (!seen.has(p.leftZh)) {
        seen.add(p.leftZh);
        out.push(p);
      }
    }
  }
  return out.slice(0, 8);
}

/** 10 lantern cloze questions (up from 6). */
export function getBoostedLanternCloze(level: TravelHskLevel, stationId: string): LanternClozeItem[] {
  const tier = hskLevelToTier(level);
  const primary = LANTERN_CLOZE_BY_TIER[tier];
  const seen = new Set(primary.map((q) => q.id));
  const out = [...seedShuffle(primary, `lc-${stationId}`)];
  const altTier: DuHoaKyTier =
    tier === 'beginner' ? 'intermediate' : tier === 'intermediate' ? 'advanced' : 'intermediate';
  for (const q of seedShuffle(LANTERN_CLOZE_BY_TIER[altTier], `lcx-${stationId}`)) {
    if (out.length >= 10) break;
    if (!seen.has(q.id)) {
      seen.add(q.id);
      out.push(q);
    }
  }
  return out.slice(0, 10);
}

/** 14 speed sort items (up from 10). */
export function getBoostedSpeedSort(level: TravelHskLevel, stationId: string): SpeedSortItem[] {
  const tier = hskLevelToTier(level);
  const primary = SPEED_SORT_BY_TIER[tier];
  const seen = new Set(primary.map((p) => p.hanzi));
  const out = [...seedShuffle(primary, `ss-${stationId}`)];
  const altTier: DuHoaKyTier =
    tier === 'beginner' ? 'intermediate' : tier === 'intermediate' ? 'advanced' : 'intermediate';
  for (const p of seedShuffle(SPEED_SORT_BY_TIER[altTier], `ssx-${stationId}`)) {
    if (out.length >= 14) break;
    if (!seen.has(p.hanzi)) {
      seen.add(p.hanzi);
      out.push(p);
    }
  }
  return out.slice(0, 14);
}

/** 8 ice scramble 4-char phrases (up from 5). */
export function getBoostedIceScramble(level: TravelHskLevel, stationId: string): IceScrambleItem[] {
  const tier = hskLevelToTier(level);
  const primary = ICE_SCRAMBLE_BY_TIER[tier];
  const seen = new Set(primary.map((p) => p.id));
  const out = [...seedShuffle(primary, `ic-${stationId}`)];
  const altTier: DuHoaKyTier =
    tier === 'beginner' ? 'intermediate' : tier === 'intermediate' ? 'advanced' : 'intermediate';
  for (const p of seedShuffle(ICE_SCRAMBLE_BY_TIER[altTier], `icx-${stationId}`)) {
    if (out.length >= 8) break;
    if (!seen.has(p.id)) {
      seen.add(p.id);
      out.push(p);
    }
  }
  return out.slice(0, 8);
}
