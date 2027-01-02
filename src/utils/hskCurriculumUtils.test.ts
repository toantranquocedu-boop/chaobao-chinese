import test from 'node:test';
import assert from 'node:assert/strict';
import { UNITS } from '../data/curriculum';
import { VOCAB_MAP } from '../data/vocab';
import {
  MIN_HSK23_EXERCISES,
  checkPairMatch,
  deterministicRotate,
  getCurriculumSummary,
  getPathNodePlacement,
  getUnitMasteryStars,
} from './hskCurriculumUtils';

test('all HSK 2 and HSK 3 lessons have at least MIN_HSK23_EXERCISES exercises', () => {
  assert.ok(UNITS.every((u) => u.level >= 2), 'HSK 1 should be excluded from active roadmap');
  const hsk23Units = UNITS.filter((u) => u.level === 2 || u.level === 3);
  assert.ok(hsk23Units.length >= 10, `Expected at least 10 HSK 2-3 units, got ${hsk23Units.length}`);

  for (const unit of hsk23Units) {
    for (const lesson of unit.lessons) {
      assert.ok(
        lesson.exercises.length >= MIN_HSK23_EXERCISES,
        `Lesson ${lesson.id} ("${lesson.title}") only has ${lesson.exercises.length} exercises (expected >= ${MIN_HSK23_EXERCISES})`
      );
    }
  }
});

test('all new HSK 2-3 expansion units (u27-u38) are merged and contain varied exercise types', () => {
  const unitIds = new Set(UNITS.map((u) => u.id));
  for (const id of ['u27', 'u28', 'u29', 'u30', 'u31', 'u32', 'u33', 'u34', 'u35', 'u36', 'u37', 'u38', 'u45', 'u46', 'u47', 'u48', 'u49', 'u50', 'u51', 'u52', 'u53', 'u54']) {
    assert.ok(unitIds.has(id), `Missing expansion unit ${id}`);
  }
  for (const unit of UNITS.filter((u) => u.level === 2 || u.level === 3)) {
    assert.ok(unit.lessons.length >= 10, `Expected HSK 2-3 unit ${unit.id} to have >= 10 lessons, got ${unit.lessons.length}`);
  }

  const hsk23Exercises = UNITS.filter((u) => u.level === 2 || u.level === 3).flatMap((u) =>
    u.lessons.flatMap((l) => l.exercises)
  );
  const types = new Set(hsk23Exercises.map((e) => e.type));
  assert.ok(types.has('fill-blank'), 'Expected fill-blank exercises in HSK 2-3');
  assert.ok(types.has('match-pairs'), 'Expected match-pairs exercises in HSK 2-3');
  assert.ok(types.has('word-order'), 'Expected word-order exercises in HSK 2-3');
  assert.ok(types.has('listen-mcq'), 'Expected listen-mcq exercises in HSK 2-3');
  assert.ok(types.has('read-match'), 'Expected read-match exercises in HSK 2-3');
});

test('exercise data integrity: unique IDs, valid option indices, and valid vocab IDs', () => {
  for (const unit of UNITS) {
    for (const lesson of unit.lessons) {
      const seenExIds = new Set<string>();
      for (const vocabId of lesson.vocabIds) {
        assert.ok(VOCAB_MAP[vocabId], `Lesson ${lesson.id} references unknown vocabId "${vocabId}"`);
      }

      for (const ex of lesson.exercises) {
        assert.ok(!seenExIds.has(ex.id), `Duplicate exercise id "${ex.id}" in lesson ${lesson.id}`);
        seenExIds.add(ex.id);

        if (ex.type === 'listen-mcq' || ex.type === 'read-match' || ex.type === 'fill-blank') {
          assert.ok(
            ex.correctIndex >= 0 && ex.correctIndex < ex.options.length,
            `Invalid correctIndex ${ex.correctIndex} in exercise ${ex.id}`
          );
        }
        if (ex.type === 'match-pairs') {
          assert.ok(ex.pairs.length >= 2, `match-pairs ${ex.id} must have >= 2 pairs`);
        }
      }
    }
  }
});

test('getPathNodePlacement cycles smoothly across sinusoidal S-curve offsets', () => {
  assert.equal(getPathNodePlacement(0).xOffset, 0);
  assert.ok(getPathNodePlacement(2).xOffset > 0);
  assert.ok(getPathNodePlacement(5).xOffset < 0);
  assert.deepEqual(getPathNodePlacement(8), getPathNodePlacement(0));
});

test('getUnitMasteryStars calculates 0..3 stars accurately', () => {
  const sampleUnit = UNITS.find((u) => u.id === 'u27');
  assert.ok(sampleUnit, 'u27 should exist');
  assert.equal(getUnitMasteryStars(sampleUnit, {}), 0);

  const partial: Record<string, { score: number; stars: number; completedAt: number }> = {
    [sampleUnit.lessons[0].id]: { score: 100, stars: 3, completedAt: 1 },
  };
  assert.equal(getUnitMasteryStars(sampleUnit, partial), 1);

  const full: Record<string, { score: number; stars: number; completedAt: number }> = {};
  for (const l of sampleUnit.lessons) {
    full[l.id] = { score: 100, stars: 3, completedAt: 1 };
  }
  assert.equal(getUnitMasteryStars(sampleUnit, full), 3);
});

test('checkPairMatch and deterministicRotate behave deterministically', () => {
  assert.equal(checkPairMatch('mai', 'mai'), true);
  assert.equal(checkPairMatch('mai', 'gui'), false);
  assert.equal(checkPairMatch('', ''), false);

  const items = ['a', 'b', 'c', 'd'];
  const r1 = deterministicRotate(items, 'seed-1');
  const r2 = deterministicRotate(items, 'seed-1');
  assert.deepEqual(r1, r2);
  assert.equal(r1.length, items.length);
  assert.deepEqual([...r1].sort(), items);
});

test('getCurriculumSummary reports rich HSK 2 and HSK 3 exercise counts', () => {
  const summary = getCurriculumSummary(UNITS);
  const hsk2 = summary.find((s) => s.level === 2);
  const hsk3 = summary.find((s) => s.level === 3);
  assert.ok(hsk2 && hsk2.exerciseCount >= 120, `Expected >= 120 HSK 2 exercises, got ${hsk2?.exerciseCount}`);
  assert.ok(hsk3 && hsk3.exerciseCount >= 120, `Expected >= 120 HSK 3 exercises, got ${hsk3?.exerciseCount}`);
});
