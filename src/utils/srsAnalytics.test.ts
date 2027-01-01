import test from 'node:test';
import assert from 'node:assert/strict';
import { TRICKY_TONE_QUESTIONS } from '../data/trickyToneBank.ts';
import { createInitialProgress } from './storage.ts';
import {
  computeSrsDashboardMetrics,
  getNextIntervalLabel,
  matchDictationInput,
} from './srsAnalytics.ts';

test('computeSrsDashboardMetrics accurately computes buckets, forecast, retention, and mistake breakdown', () => {
  const now = new Date('2027-01-01T10:00:00Z').getTime();
  const DAY = 1000 * 60 * 60 * 24;
  const progress = {
    ...createInitialProgress(),
    mistakeVocabIds: ['nihao', 'xiexie'],
    examMistakes: [
      {
        id: 'e1',
        source: 'hsk5-synonym' as const,
        prompt: 'Chọn từ đúng',
        wrongChoice: 'A',
        correctChoice: 'B',
        explainVi: 'Giải thích',
        recordedAt: now,
        count: 1,
      },
      {
        id: 'e2',
        source: 'hsk3-mock' as const,
        prompt: 'Chọn câu đúng',
        wrongChoice: 'C',
        correctChoice: 'D',
        explainVi: 'Giải thích',
        recordedAt: now,
        count: 2,
      },
    ],
    duHoaKyMistakes: [
      {
        id: 'd1',
        stationId: 'bj',
        stationName: 'Bắc Kinh',
        prompt: 'Điền từ',
        answer: '长城',
        wrongCount: 1,
        lastMissedAt: now,
      },
    ],
    srs: {
      nihao: { vocabId: 'nihao', level: 0, nextReviewAt: now - 1000, seenCount: 2, mistakeCount: 1, lastReviewedAt: now - 5000 },
      xiexie: { vocabId: 'xiexie', level: 2, nextReviewAt: now + DAY * 1, seenCount: 4, mistakeCount: 0, lastReviewedAt: now - 5000 },
      hsk5_test_1: { vocabId: 'hsk5_test_1', level: 3, nextReviewAt: now + DAY * 3, seenCount: 5, mistakeCount: 0, lastReviewedAt: now - 5000 },
      hsk5_test_2: { vocabId: 'hsk5_test_2', level: 4, nextReviewAt: now + DAY * 5, seenCount: 6, mistakeCount: 1, lastReviewedAt: now - 5000 },
    },
  };

  const m = computeSrsDashboardMetrics(progress, now);
  assert.equal(m.learnedCount, 4);
  assert.equal(m.dueNowCount, 1);
  assert.equal(m.masteredCount, 2);
  assert.equal(m.learningCount, 2);
  assert.equal(m.forecast.length, 7);
  assert.equal(m.forecast[0].count, 1);
  assert.equal(m.forecast[1].count, 1);
  assert.equal(m.forecast[3].count, 1);
  assert.equal(m.forecast[5].count, 1);
  assert.equal(m.mistakeBreakdown.vocab, 2);
  assert.equal(m.mistakeBreakdown.hsk5, 1);
  assert.equal(m.mistakeBreakdown.hsk3, 1);
  assert.equal(m.mistakeBreakdown.duhoaky, 1);
  assert.equal(m.mistakeBreakdown.total, 5);
  assert.ok(m.retentionPct >= 80 && m.retentionPct <= 100);
});

test('getNextIntervalLabel returns expected Vietnamese interval strings', () => {
  assert.equal(getNextIntervalLabel(3, 'again'), '2 phút');
  assert.equal(getNextIntervalLabel(0, 'good'), '1 ngày');
  assert.equal(getNextIntervalLabel(2, 'good'), '7 ngày');
  assert.equal(getNextIntervalLabel(2, 'easy'), '14 ngày');
  assert.equal(getNextIntervalLabel(4, 'easy'), '14 ngày');
});

test('matchDictationInput handles Hanzi LCS diff and loose Pinyin matching', () => {
  const exactZh = matchDictationInput('联系', 'liánxì', '联系');
  assert.equal(exactZh.mode, 'hanzi');
  assert.equal(exactZh.accuracy, 100);
  assert.equal(exactZh.passed, true);

  const subZh = matchDictationInput('联系', 'liánxì', '练习');
  assert.equal(subZh.mode, 'hanzi');
  assert.equal(subZh.accuracy, 0);
  assert.equal(subZh.passed, false);
  assert.ok(subZh.hanziGrade?.diffs.some((d) => d.status === 'wrong'));

  const exactPy = matchDictationInput('联系', 'liánxì', 'lian xi');
  assert.equal(exactPy.mode, 'pinyin');
  assert.equal(exactPy.accuracy, 100);
  assert.equal(exactPy.passed, true);

  const umlautPy = matchDictationInput('旅游', 'lǚyóu', 'lvyou');
  assert.equal(umlautPy.mode, 'pinyin');
  assert.equal(umlautPy.accuracy, 100);

  const empty = matchDictationInput('你好', 'nǐ hǎo', '   ');
  assert.equal(empty.accuracy, 0);
  assert.equal(empty.passed, false);
});

test('TRICKY_TONE_QUESTIONS bank has clean Pinyin, unique IDs, and valid correctIndex', () => {
  const seen = new Set<string>();
  const VN_ONLY = /[ăâđêôơưĂÂĐÊÔƠƯắằẳẵặấầẩẫậếềểễệốồổỗộớờởỡợứừửữựảẻỉỏủỷãẽĩõũỹạẹịọụỵỳ]/;
  const BAD_IU_UI = /[īíǐì]u|[ūúǔù]i/i;

  assert.ok(TRICKY_TONE_QUESTIONS.length >= 16);
  for (const q of TRICKY_TONE_QUESTIONS) {
    assert.ok(!seen.has(q.id), `Duplicate id ${q.id}`);
    seen.add(q.id);
    assert.ok(q.options.length >= 2, `${q.id}: fewer than 2 options`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `${q.id}: bad correctIndex`);
    assert.ok(q.tipVi.trim().length > 10, `${q.id}: tip too short`);
    for (const opt of q.options) {
      assert.ok(!/[\u4e00-\u9fff]/.test(opt.pinyin), `${q.id}: Hanzi in pinyin "${opt.pinyin}"`);
      assert.ok(!VN_ONLY.test(opt.pinyin), `${q.id}: VN char in pinyin "${opt.pinyin}"`);
      assert.ok(!/u:/i.test(opt.pinyin), `${q.id}: ASCII u: in pinyin "${opt.pinyin}"`);
      assert.ok(!BAD_IU_UI.test(opt.pinyin), `${q.id}: Wrong iu/ui tone "${opt.pinyin}"`);
    }
  }
});
