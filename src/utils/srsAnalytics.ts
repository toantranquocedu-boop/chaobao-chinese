import { HSK5_EXTRA_VOCAB } from '../data/hsk45ExtraVocab';
import { HSK5_STANDARD_VOCAB } from '../data/hsk5StandardVocab';
import { HSK5_VOL2_STANDARD_VOCAB } from '../data/hsk5Vol2StandardVocab';
import { HSK5_VOLUME2_VOCAB } from '../data/hsk5Volume2Vocab';
import { VOCAB_LIST } from '../data/vocab';
import type { UserProgress, VocabItem } from '../types/learning';
import { gradeDictationSentence, type DictationGradeResult } from './hsk5DictationGrader';

export interface SrsForecastDay {
  dayOffset: number;
  label: string;
  count: number;
}

export interface SrsLevelBucket {
  level: number;
  label: string;
  intervalLabel: string;
  count: number;
  pct: number;
}

export interface SrsDashboardMetrics {
  totalVocab: number;
  learnedCount: number;
  dueNowCount: number;
  masteredCount: number; // level >= 3
  learningCount: number; // level 0..2
  retentionPct: number;
  hsk5Total: number;
  hsk5Learned: number;
  hsk5Mastered: number;
  levelBuckets: SrsLevelBucket[];
  forecast: SrsForecastDay[];
  mistakeBreakdown: {
    vocab: number;
    hsk5: number;
    hsk3: number;
    duhoaky: number;
    total: number;
  };
}

const DAY_MS = 1000 * 60 * 60 * 24;

export const SRS_INTERVAL_LABELS = ['2 phút', '1 ngày', '3 ngày', '7 ngày', '14 ngày'] as const;

export function getNextIntervalLabel(currentLevel: number, quality: 'again' | 'good' | 'easy'): string {
  if (quality === 'again') return '2 phút';
  if (quality === 'easy') {
    const next = Math.min(4, currentLevel + 2);
    return SRS_INTERVAL_LABELS[next];
  }
  const next = Math.min(4, currentLevel + 1);
  return SRS_INTERVAL_LABELS[next];
}

const HSK5_ID_SET = new Set([
  ...HSK5_STANDARD_VOCAB.map((v) => v.id),
  ...HSK5_VOL2_STANDARD_VOCAB.map((v) => v.id),
  ...HSK5_VOLUME2_VOCAB.map((v) => v.id),
  ...HSK5_EXTRA_VOCAB.map((v) => v.id),
]);

export function isHsk5Vocab(item: VocabItem): boolean {
  return HSK5_ID_SET.has(item.id);
}

/**
 * Computes rich learning-dashboard analytics for the SRS Review Center.
 */
export function computeSrsDashboardMetrics(
  progress: UserProgress,
  nowTs: number = Date.now()
): SrsDashboardMetrics {
  const entries = Object.values(progress.srs);
  const learnedCount = entries.length;
  const dueNowCount = entries.filter((e) => e.nextReviewAt <= nowTs).length;
  const masteredCount = entries.filter((e) => e.level >= 3).length;
  const learningCount = Math.max(0, learnedCount - masteredCount);

  const totalSeen = entries.reduce((sum, e) => sum + Math.max(1, e.seenCount), 0);
  const totalMistakes = entries.reduce((sum, e) => sum + e.mistakeCount, 0);
  const retentionPct =
    learnedCount === 0
      ? 0
      : Math.max(0, Math.min(100, Math.round(((totalSeen - totalMistakes * 0.7) / totalSeen) * 100)));

  const levelMeta = [
    { level: 0, label: 'Mới học (L0)', intervalLabel: 'Ôn trong ngày' },
    { level: 1, label: 'Quen mặt (L1)', intervalLabel: '1 ngày' },
    { level: 2, label: 'Đang nhớ (L2)', intervalLabel: '3 ngày' },
    { level: 3, label: 'Nhớ lâu (L3)', intervalLabel: '7 ngày' },
    { level: 4, label: 'Thành thạo (L4)', intervalLabel: '14 ngày' },
  ];

  const levelBuckets: SrsLevelBucket[] = levelMeta.map((meta) => {
    const count = entries.filter((e) => (meta.level === 4 ? e.level >= 4 : e.level === meta.level)).length;
    const pct = learnedCount > 0 ? Math.round((count / learnedCount) * 100) : 0;
    return { ...meta, count, pct };
  });

  // 7-day SRS forecast (bucketed relative to start of today)
  const startOfToday = new Date(nowTs);
  startOfToday.setHours(0, 0, 0, 0);
  const todayStartMs = startOfToday.getTime();

  const forecast: SrsForecastDay[] = Array.from({ length: 7 }, (_, offset) => {
    const winStart = todayStartMs + offset * DAY_MS;
    const winEnd = winStart + DAY_MS;
    const count = entries.filter((e) => {
      if (offset === 0) return e.nextReviewAt < winEnd;
      return e.nextReviewAt >= winStart && e.nextReviewAt < winEnd;
    }).length;
    const label = offset === 0 ? 'Nay' : offset === 1 ? 'Mai' : `+${offset}d`;
    return { dayOffset: offset, label, count };
  });

  // HSK 5 coverage
  const hsk5Total = HSK5_ID_SET.size;
  let hsk5Learned = 0;
  let hsk5Mastered = 0;
  for (const id of HSK5_ID_SET) {
    const entry = progress.srs[id];
    if (entry) {
      hsk5Learned += 1;
      if (entry.level >= 3) hsk5Mastered += 1;
    }
  }

  // Unified mistake breakdown
  const examMistakes = progress.examMistakes ?? [];
  const hsk5MistakeCount = examMistakes.filter((m) => m.source.startsWith('hsk5-')).length;
  const hsk3MistakeCount = examMistakes.filter((m) => m.source === 'hsk3-mock').length;
  const vocabMistakeCount = progress.mistakeVocabIds.length;
  const duhoakyMistakeCount = (progress.duHoaKyMistakes ?? []).length;

  return {
    totalVocab: VOCAB_LIST.length,
    learnedCount,
    dueNowCount,
    masteredCount,
    learningCount,
    retentionPct,
    hsk5Total,
    hsk5Learned,
    hsk5Mastered,
    levelBuckets,
    forecast,
    mistakeBreakdown: {
      vocab: vocabMistakeCount,
      hsk5: hsk5MistakeCount,
      hsk3: hsk3MistakeCount,
      duhoaky: duhoakyMistakeCount,
      total: vocabMistakeCount + hsk5MistakeCount + hsk3MistakeCount + duhoakyMistakeCount,
    },
  };
}

export interface DualDictationResult {
  mode: 'hanzi' | 'pinyin';
  accuracy: number;
  passed: boolean;
  hanziGrade?: DictationGradeResult;
  normalizedExpected?: string;
  normalizedActual?: string;
  feedbackVi: string;
}

function normalizeLoosePinyin(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/u:/g, 'v')
    .replace(/ü/g, 'v')
    .replace(/ǖ|ǘ|ǚ|ǜ/g, 'v')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’\-\s.,!?。，！？、]/g, '');
}

/**
 * Grades user audio-dictation input whether they typed Chinese characters (Hanzi)
 * or Pinyin (accepts missing spaces/tones and v/u: for ü).
 */
export function matchDictationInput(
  expectedHanzi: string,
  expectedPinyin: string,
  rawInput: string
): DualDictationResult {
  const input = rawInput.trim();
  if (!input) {
    return {
      mode: 'hanzi',
      accuracy: 0,
      passed: false,
      feedbackVi: 'Hãy gõ chữ Hán hoặc Pinyin bạn vừa nghe được nhé!',
    };
  }

  const hasHanzi = /[\u4e00-\u9fff]/.test(input);
  if (hasHanzi) {
    const hanziGrade = gradeDictationSentence(expectedHanzi, input);
    const feedbackVi = hanziGrade.accuracy === 100
      ? `Chính xác tuyệt đối! ${expectedHanzi} (${expectedPinyin})`
      : hanziGrade.passed
        ? `Rất tốt (${hanziGrade.accuracy}%)! Xem lại chữ màu vàng/đỏ để nhớ chắc mặt chữ.`
        : `Đúng ${hanziGrade.accuracy}%. Nghe chậm lại và đối chiếu từng chữ Hán bên dưới nhé.`;
    return {
      mode: 'hanzi',
      accuracy: hanziGrade.accuracy,
      passed: hanziGrade.passed,
      hanziGrade,
      feedbackVi,
    };
  }

  // Pinyin mode
  const expNorm = normalizeLoosePinyin(expectedPinyin);
  const actNorm = normalizeLoosePinyin(input);
  if (expNorm === actNorm) {
    return {
      mode: 'pinyin',
      accuracy: 100,
      passed: true,
      normalizedExpected: expNorm,
      normalizedActual: actNorm,
      feedbackVi: `Chuẩn Pinyin 100%! Mặt chữ Hán là: ${expectedHanzi} (${expectedPinyin})`,
    };
  }

  // Use LCS character accuracy on normalized pinyin
  const pyGrade = gradeDictationSentence(expNorm, actNorm);
  return {
    mode: 'pinyin',
    accuracy: pyGrade.accuracy,
    passed: pyGrade.passed,
    normalizedExpected: expNorm,
    normalizedActual: actNorm,
    feedbackVi: pyGrade.passed
      ? `Gần chuẩn rồi (${pyGrade.accuracy}%)! Pinyin đúng là ${expectedPinyin} · ${expectedHanzi}`
      : `Pinyin chưa khớp (${pyGrade.accuracy}%). Đáp án đúng: ${expectedPinyin} · ${expectedHanzi}`,
  };
}
