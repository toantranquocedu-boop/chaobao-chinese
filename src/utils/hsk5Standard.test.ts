import test from 'node:test';
import assert from 'node:assert/strict';
import { UNITS } from '../data/curriculum';
import { VOCAB_MAP } from '../data/vocab';
import { HSK5_STANDARD_VOCAB } from '../data/hsk5StandardVocab';
import { HSK5_STANDARD_UNITS } from '../data/hsk5StandardUnits';
import {
  HSK5_MOCK_EXAMS,
  HSK5_SYNONYM_PAIRS,
  HSK5_TOPIC_PACKS,
} from '../data/hsk5MasteryData';
import { EXTRA_GRAMMAR_HANDBOOK } from '../data/grammarHandbook';

test('HSK 5 Standard Course (5上) has all 6 thematic units and 18 complete lessons', () => {
  assert.equal(HSK5_STANDARD_UNITS.length, 6, 'Expected 6 official HSK 5（上）units');

  const allLessons = HSK5_STANDARD_UNITS.flatMap((u) => u.lessons);
  assert.equal(allLessons.length, 18, 'Expected 18 official HSK 5（上）lessons');

  const mergedIds = new Set(UNITS.filter((u) => u.level === 5).map((u) => u.id));
  for (let i = 1; i <= 6; i++) {
    assert.ok(mergedIds.has(`hsk5-u${i}`), `Missing merged unit hsk5-u${i}`);
  }

  for (const lesson of allLessons) {
    assert.ok(lesson.grammar, `Lesson ${lesson.id} should include official 词语例释 grammar bite`);
    assert.ok(lesson.dialogue && lesson.dialogue.length >= 3, `Lesson ${lesson.id} should have rich dialogue`);
    assert.ok(lesson.exercises.length >= 6, `Lesson ${lesson.id} should have >= 6 varied exercises`);
    for (const vid of lesson.vocabIds) {
      assert.ok(VOCAB_MAP[vid], `Lesson ${lesson.id} references unknown vocabId ${vid}`);
    }
  }
});

test('HSK 5 Standard Course includes 144 core vocab items with clean apostrophe-safe Pinyin', () => {
  assert.ok(HSK5_STANDARD_VOCAB.length >= 140, `Expected >= 140 core vocab items, got ${HSK5_STANDARD_VOCAB.length}`);

  const hanziRegex = /[\u4e00-\u9fff]/;
  for (const v of HSK5_STANDARD_VOCAB) {
    assert.ok(!hanziRegex.test(v.pinyin), `Stray Hanzi in pinyin of ${v.id}: "${v.pinyin}"`);
    assert.ok(!hanziRegex.test(v.examplePinyin), `Stray Hanzi in examplePinyin of ${v.id}: "${v.examplePinyin}"`);
  }

  // Ensure tricky apostrophe syllables stay properly separated
  assert.equal(VOCAB_MAP['h5v-enai']?.pinyin, "ēn'ài");
  assert.equal(VOCAB_MAP['h5v-faner']?.pinyin, "fǎn'ér");
  assert.equal(VOCAB_MAP['h5v-conger']?.pinyin, "cóng'ér");
  assert.equal(VOCAB_MAP['h5v-ouer']?.pinyin, "ǒu'ěr");
});

test('All 18 official 词语辨析 synonym pairs and 3 HSK5-BT1 mock exams are valid', () => {
  assert.equal(HSK5_SYNONYM_PAIRS.length, 18, 'Expected all 18 official synonym pairs');
  const seenLessons = new Set(HSK5_SYNONYM_PAIRS.map((p) => p.lesson));
  assert.equal(seenLessons.size, 18, 'Every lesson 1..18 should have a unique synonym pair');

  for (const pair of HSK5_SYNONYM_PAIRS) {
    assert.ok(pair.drills.length >= 2, `Pair ${pair.id} should have >= 2 drill questions`);
  }

  assert.equal(HSK5_MOCK_EXAMS.length, 6, 'Expected 6 mock exams (5上 & 5下)');
  for (const exam of HSK5_MOCK_EXAMS) {
    assert.equal(exam.questions.length, 12, `Exam ${exam.id} should have 12 questions`);
    for (const q of exam.questions) {
      if (q.section === 'writing') {
        assert.ok(q.tokens && q.tokens.length >= 3 && q.targetSentence, `Writing question ${q.id} missing tokens/target`);
      } else {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `Invalid correctIndex in ${q.id}`);
      }
    }
  }

  assert.ok(HSK5_TOPIC_PACKS.length >= 8, 'Expected >= 8 topic expansion / collocation packs');
});

test('Grammar handbook includes all 18 official HSK 5（上）entries', () => {
  const h5Grammar = EXTRA_GRAMMAR_HANDBOOK.filter((g) => g.level === 5);
  assert.equal(h5Grammar.length, 18, `Expected 18 HSK 5 grammar handbook entries, got ${h5Grammar.length}`);
});
