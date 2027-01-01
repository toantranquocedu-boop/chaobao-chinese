import assert from 'node:assert/strict';
import test from 'node:test';
import { UNITS } from '../data/curriculum.ts';
import { HSK5_DICTATION_ITEMS } from '../data/hsk5DictationData.ts';
import { HSK5_EXTRA_ESSAYS } from '../data/hsk5ExtraEssays.ts';
import { HSK5_EXTRA_EXAMS } from '../data/hsk5ExtraExams.ts';
import { HSK5_MOCK_EXAMS } from '../data/hsk5MasteryData.ts';
import { HSK5_VOLUME2_UNITS } from '../data/hsk5Volume2Units.ts';
import { HSK5_VOLUME2_VOCAB } from '../data/hsk5Volume2Vocab.ts';
import { HSK5_ESSAY_PROMPTS } from '../data/hsk5WritingData.ts';
import { VOCAB_MAP } from '../data/vocab.ts';
import { gradeDictationSentence } from './hsk5DictationGrader.ts';
import { countHanziChars } from './hsk5EssayGrader.ts';

test('HSK 5 Volume 2 (5下) units, lessons, exercises, and vocab merge cleanly', () => {
  assert.equal(HSK5_VOLUME2_UNITS.length, 6, 'Expected 6 Volume 2 units (hsk5-u7..u12)');
  assert.equal(HSK5_VOLUME2_VOCAB.length, 48, 'Expected 48 core Volume 2 vocab items');

  const hanziRegex = /[\u4e00-\u9fff]/;
  for (const v of HSK5_VOLUME2_VOCAB) {
    assert.ok(VOCAB_MAP[v.id], `Vocab ${v.id} missing from VOCAB_MAP`);
    assert.ok(!hanziRegex.test(v.pinyin), `Stray Hanzi in pinyin of ${v.id}: "${v.pinyin}"`);
    assert.ok(!hanziRegex.test(v.examplePinyin), `Stray Hanzi in examplePinyin of ${v.id}: "${v.examplePinyin}"`);
  }

  const vol2Lessons = HSK5_VOLUME2_UNITS.flatMap((u) => u.lessons);
  assert.equal(vol2Lessons.length, 12, 'Expected 12 Volume 2 lessons');

  const totalExercises = vol2Lessons.reduce((acc, l) => acc + l.exercises.length, 0);
  assert.equal(totalExercises, 72, 'Expected 72 exercises across Volume 2 lessons');

  const mergedIds = new Set(UNITS.filter((u) => u.level === 5).map((u) => u.id));
  for (let i = 7; i <= 12; i++) {
    assert.ok(mergedIds.has(`hsk5-u${i}`), `Missing merged unit hsk5-u${i}`);
  }

  for (const lesson of vol2Lessons) {
    for (const vid of lesson.vocabIds) {
      assert.ok(VOCAB_MAP[vid], `Lesson ${lesson.id} references unknown vocabId ${vid}`);
    }
  }
});

test('All 18 HSK 5 essay prompts and 6 mock exams pass structural validation', () => {
  assert.equal(HSK5_EXTRA_ESSAYS.length, 12);
  assert.equal(HSK5_ESSAY_PROMPTS.length, 18);

  const seenEssayIds = new Set<string>();
  for (const p of HSK5_ESSAY_PROMPTS) {
    assert.ok(!seenEssayIds.has(p.id), `Duplicate essay id ${p.id}`);
    seenEssayIds.add(p.id);
    assert.equal(p.keywords.length, 5, `${p.id} should have 5 keywords`);
    const len = countHanziChars(p.sampleHanzi);
    assert.ok(len >= p.targetMinChars, `${p.id} sampleHanzi length ${len} < ${p.targetMinChars}`);
    for (const kw of p.keywords) {
      assert.ok(p.sampleHanzi.includes(kw.hanzi), `${p.id} sampleHanzi missing keyword ${kw.hanzi}`);
    }
  }

  assert.equal(HSK5_EXTRA_EXAMS.length, 3);
  assert.equal(HSK5_MOCK_EXAMS.length, 6);
  const totalQ = HSK5_MOCK_EXAMS.reduce((acc, ex) => acc + ex.questions.length, 0);
  assert.equal(totalQ, 72, 'Expected 72 total questions across 6 HSK 5 mock exams');
});

test('HSK 5 dictation bank and LCS character-by-character grader work accurately', () => {
  assert.equal(HSK5_DICTATION_ITEMS.length, 18);
  const vol5Upper = HSK5_DICTATION_ITEMS.filter((i) => i.volume === '5上');
  const vol5Lower = HSK5_DICTATION_ITEMS.filter((i) => i.volume === '5下');
  assert.ok(vol5Upper.length >= 6 && vol5Lower.length >= 6, 'Dictation should cover both 5上 and 5下');

  const exact = gradeDictationSentence('只要坚持努力，就会成功。', '只要坚持努力就会成功');
  assert.equal(exact.accuracy, 100);
  assert.equal(exact.passed, true);
  assert.equal(exact.wrongCount, 0);
  assert.equal(exact.missingCount, 0);
  assert.equal(exact.extraCount, 0);

  const sub = gradeDictationSentence('保护环境非常重要。', '保护环境非长重要');
  assert.equal(sub.wrongCount, 1);
  assert.equal(sub.missingCount, 0);
  assert.equal(sub.extraCount, 0);
  assert.equal(sub.correctCount, 7);
  assert.equal(sub.passed, true);

  const missAndExtra = gradeDictationSentence('我们一起学习中文。', '我们一起多学中文');
  assert.equal(missAndExtra.missingCount, 1);
  assert.equal(missAndExtra.extraCount, 1);
  assert.ok(missAndExtra.accuracy < 100);
});
