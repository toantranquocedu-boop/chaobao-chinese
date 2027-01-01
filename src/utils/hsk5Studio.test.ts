import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HSK5_ESSAY_PROMPTS,
  HSK5_KEY_HANZI,
  HSK5_READINGS,
} from '../data/hsk5WritingData.ts';
import { countHanziChars, gradeHsk5EssayOffline } from './hsk5EssayGrader.ts';
import {
  createInitialProgress,
  recordExamMistake,
  resolveExamMistake,
} from './storage.ts';

test('HSK 5 writing prompts, key Hanzi list, and reading passages are complete', () => {
  assert.equal(HSK5_ESSAY_PROMPTS.length, 18);
  for (const p of HSK5_ESSAY_PROMPTS) {
    assert.equal(p.keywords.length, 5);
    assert.ok(countHanziChars(p.sampleHanzi) >= p.targetMinChars, `${p.id} sample too short`);
    for (const kw of p.keywords) {
      assert.ok(p.sampleHanzi.includes(kw.hanzi), `${p.id} sample missing keyword ${kw.hanzi}`);
    }
  }
  assert.equal(HSK5_KEY_HANZI.length, 24);
  assert.equal(HSK5_READINGS.length, 6);
  for (const r of HSK5_READINGS) {
    assert.equal(r.paragraphs.length, 3);
    assert.ok(r.vocabHints.length >= 8);
    assert.ok(r.quiz.length >= 2);
  }
});

test('gradeHsk5EssayOffline accurately scores keyword coverage, length, and grammar', () => {
  const prompt = HSK5_ESSAY_PROMPTS[0];
  const strong = gradeHsk5EssayOffline(prompt, prompt.sampleHanzi);
  assert.equal(strong.matchedKeywords.length, 5);
  assert.equal(strong.missingKeywords.length, 0);
  assert.ok(strong.score >= 85, `Expected strong essay >= 85, got ${strong.score}`);

  const weak = gradeHsk5EssayOffline(prompt, '我昨天去了公园,天气很比昨天好');
  assert.ok(weak.missingKeywords.length >= 4);
  assert.ok(weak.score < strong.score);
  assert.ok(weak.corrections.length >= 1, 'Expected grammar/punctuation warning');
});

test('recordExamMistake deduplicates, syncs linked vocabId to SRS, and resolveExamMistake clears it', () => {
  let progress = createInitialProgress();
  assert.equal(progress.settings.targetHskLevel, 5);

  progress = recordExamMistake(progress, {
    id: 'h5syn-test-0',
    source: 'hsk5-synonym',
    prompt: 'Phân biệt 持续 / 继续',
    hanzi: '持续三分钟',
    wrongChoice: '继续',
    correctChoice: '持续',
    explainVi: 'Hành động kéo dài không ngắt quãng → 持续.',
    vocabId: 'h5v-chixu',
  });
  assert.equal(progress.examMistakes?.length, 1);
  assert.equal(progress.examMistakes?.[0].count, 1);
  assert.ok(progress.mistakeVocabIds.includes('h5v-chixu'));

  progress = recordExamMistake(progress, {
    id: 'h5syn-test-0',
    source: 'hsk5-synonym',
    prompt: 'Phân biệt 持续 / 继续',
    wrongChoice: '继续',
    correctChoice: '持续',
    explainVi: 'Hành động kéo dài không ngắt quãng → 持续.',
    vocabId: 'h5v-chixu',
  });
  assert.equal(progress.examMistakes?.length, 1);
  assert.equal(progress.examMistakes?.[0].count, 2);

  progress = resolveExamMistake(progress, 'h5syn-test-0');
  assert.equal(progress.examMistakes?.length, 0);
  assert.ok(!progress.mistakeVocabIds.includes('h5v-chixu'));
});
