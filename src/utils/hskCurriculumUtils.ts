import type { LessonData, UnitData, UserProgress, VocabItem } from '../types/learning';
import { HSK23_LESSON_ENHANCEMENTS } from '../data/hsk23Expansion';

export const MIN_HSK23_EXERCISES = 6;

export interface PathNodePlacement {
  xOffset: number;
  side: 'left' | 'center' | 'right';
}

/**
 * Computes Duolingo-style smooth sinusoidal S-curve horizontal offsets for winding nodes.
 */
export function getPathNodePlacement(index: number): PathNodePlacement {
  const pattern: PathNodePlacement[] = [
    { xOffset: 0, side: 'center' },
    { xOffset: 44, side: 'right' },
    { xOffset: 64, side: 'right' },
    { xOffset: 36, side: 'right' },
    { xOffset: -18, side: 'left' },
    { xOffset: -54, side: 'left' },
    { xOffset: -36, side: 'left' },
    { xOffset: 10, side: 'center' },
  ];
  return pattern[index % pattern.length];
}

/**
 * Computes 0..3 mastery stars for a unit based on completed lessons and average stars.
 */
export function getUnitMasteryStars(
  unit: UnitData,
  completedLessons: UserProgress['completedLessons']
): number {
  if (unit.lessons.length === 0) return 0;
  let totalStars = 0;
  let doneCount = 0;
  for (const lesson of unit.lessons) {
    const rec = completedLessons[lesson.id];
    if (rec) {
      doneCount += 1;
      totalStars += rec.stars;
    }
  }
  if (doneCount === 0) return 0;
  const ratio = totalStars / (unit.lessons.length * 3);
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

/**
 * Evaluates a match-pairs selection cleanly.
 */
export function checkPairMatch(leftId: string, rightId: string): boolean {
  return Boolean(leftId) && leftId === rightId;
}

/**
 * Deterministically rotates an array using a simple string seed so options and pairs
 * are shuffled consistently without non-deterministic layout shifts.
 */
export function deterministicRotate<T>(items: T[], seed: string): T[] {
  if (items.length <= 1) return [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const shift = hash % items.length;
  return [...items.slice(shift), ...items.slice(0, shift)];
}

/**
 * Enriches every HSK 2 & HSK 3 lesson with handcrafted enhancements plus
 * vocab-backed contextual drills (match-pairs, fill-blank, listen-mcq, read-match, speak)
 * so no HSK 2 or HSK 3 lesson is ever too short (< 6 exercises).
 */
export function enrichHsk23Unit(unit: UnitData, vocabMap: Record<string, VocabItem>): UnitData {
  if (unit.level !== 2 && unit.level !== 3) return unit;

  const unitVocabPool = Array.from(
    new Set(unit.lessons.flatMap((l) => l.vocabIds))
  )
    .map((id) => vocabMap[id])
    .filter((v): v is VocabItem => Boolean(v));

  return {
    ...unit,
    lessons: unit.lessons.map((lesson) => enrichHsk23Lesson(lesson, unitVocabPool, vocabMap)),
  };
}

export function enrichHsk23Lesson(
  lesson: LessonData,
  unitVocabPool: VocabItem[],
  vocabMap: Record<string, VocabItem>
): LessonData {
  const enhancement = HSK23_LESSON_ENHANCEMENTS[lesson.id];
  const existingExercises = [...lesson.exercises];
  const existingIds = new Set(existingExercises.map((e) => e.id));

  if (enhancement?.extraExercises) {
    for (const ex of enhancement.extraExercises) {
      if (!existingIds.has(ex.id)) {
        existingExercises.push(ex);
        existingIds.add(ex.id);
      }
    }
  }

  const lessonVocab = lesson.vocabIds
    .map((id) => vocabMap[id])
    .filter((v): v is VocabItem => Boolean(v));

  const combinedPool = [...lessonVocab];
  for (const item of unitVocabPool) {
    if (!combinedPool.some((v) => v.id === item.id)) {
      combinedPool.push(item);
    }
  }

  // 1. Add a match-pairs drill if lesson has >= 3 vocab items and doesn't already have one
  const hasMatchPairs = existingExercises.some((e) => e.type === 'match-pairs');
  if (!hasMatchPairs && combinedPool.length >= 3 && existingExercises.length < MIN_HSK23_EXERCISES + 1) {
    const pairItems = combinedPool.slice(0, Math.min(4, combinedPool.length));
    existingExercises.push({
      id: `${lesson.id}-auto-mp`,
      type: 'match-pairs',
      promptVi: `Ghép ${pairItems.length} cặp từ Hán - Việt trong bài "${lesson.title}":`,
      pairs: pairItems.map((v) => ({
        id: v.id,
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        meaning: v.meaning,
      })),
    });
  }

  // 2. Add fill-blank exercises built directly from vocab example sentences
  const existingFillCount = existingExercises.filter((e) => e.type === 'fill-blank').length;
  if (existingFillCount === 0 && combinedPool.length >= 3) {
    for (const target of lessonVocab) {
      if (existingExercises.length >= MIN_HSK23_EXERCISES + 1) break;
      const idx = target.exampleHanzi.indexOf(target.hanzi);
      if (idx === -1) continue;
      const distractors = combinedPool
        .filter((v) => v.id !== target.id && v.hanzi !== target.hanzi)
        .slice(0, 3);
      if (distractors.length < 2) continue;

      const rawOptions = [
        { hanzi: target.hanzi, pinyin: target.pinyin, meaning: target.meaning },
        ...distractors.map((d) => ({ hanzi: d.hanzi, pinyin: d.pinyin, meaning: d.meaning })),
      ];
      const rotated = deterministicRotate(rawOptions, `${lesson.id}-${target.id}-fb`);
      const correctIndex = rotated.findIndex((o) => o.hanzi === target.hanzi);

      existingExercises.push({
        id: `${lesson.id}-auto-fb-${target.id}`,
        type: 'fill-blank',
        promptVi: 'Điền từ thích hợp vào câu ngữ cảnh sau:',
        sentenceBefore: target.exampleHanzi.slice(0, idx),
        sentenceAfter: target.exampleHanzi.slice(idx + target.hanzi.length),
        sentencePinyin: target.examplePinyin,
        sentenceMeaning: target.exampleMeaning,
        options: rotated,
        correctIndex,
        explanationVi: `"${target.hanzi}" (${target.pinyin}) nghĩa là "${target.meaning}". ${target.tip}`,
      });
      break;
    }
  }

  // 3. Top up with listening, reading-in-context, and speaking drills until >= MIN_HSK23_EXERCISES
  let cursor = 0;
  while (existingExercises.length < MIN_HSK23_EXERCISES && combinedPool.length >= 3 && cursor < combinedPool.length * 2) {
    const target = combinedPool[cursor % combinedPool.length];
    const distractors = combinedPool.filter((v) => v.id !== target.id).slice(0, 2);
    const stepKind = cursor % 3;
    cursor += 1;

    if (stepKind === 0) {
      const id = `${lesson.id}-auto-lm-${target.id}`;
      if (existingIds.has(id)) continue;
      const rawOpts = [target, ...distractors].map((v) => ({
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        meaning: v.meaning,
        emoji: v.emoji,
      }));
      const rotated = deterministicRotate(rawOpts, id);
      const correctIndex = rotated.findIndex((o) => o.hanzi === target.hanzi);
      existingExercises.push({
        id,
        type: 'listen-mcq',
        promptVi: 'Nghe câu ví dụ và chọn từ khóa chính xác:',
        audioHanzi: target.exampleHanzi,
        audioPinyin: target.examplePinyin,
        options: rotated,
        correctIndex,
      });
      existingIds.add(id);
    } else if (stepKind === 1) {
      const id = `${lesson.id}-auto-rm-${target.id}`;
      if (existingIds.has(id)) continue;
      const rawOpts = [target, ...distractors].map((v) => ({
        label: v.exampleMeaning,
        sub: `${v.hanzi} — ${v.meaning}`,
        emoji: v.emoji,
      }));
      const rotated = deterministicRotate(rawOpts, id);
      const correctIndex = rotated.findIndex((o) => o.label === target.exampleMeaning);
      existingExercises.push({
        id,
        type: 'read-match',
        promptVi: 'Đọc câu tiếng Trung sau và chọn nghĩa đúng:',
        hanzi: target.exampleHanzi,
        pinyin: target.examplePinyin,
        options: rotated,
        correctIndex,
      });
      existingIds.add(id);
    } else {
      const id = `${lesson.id}-auto-sp-${target.id}`;
      if (existingIds.has(id)) continue;
      existingExercises.push({
        id,
        type: 'speak',
        promptVi: 'Luyện đọc trọn câu ví dụ thật tự nhiên:',
        hanzi: target.exampleHanzi.replace(/[。！？，,.!?]/g, ''),
        pinyin: target.examplePinyin,
        meaning: target.exampleMeaning,
      });
      existingIds.add(id);
    }
  }

  const enrichedDuration = Math.max(lesson.durationMin, Math.ceil(existingExercises.length * 0.9));
  const enrichedXp = Math.max(lesson.xpReward, existingExercises.length * 6);

  return {
    ...lesson,
    dialogue: lesson.dialogue ?? enhancement?.dialogue,
    grammar: lesson.grammar ?? enhancement?.grammar,
    durationMin: enrichedDuration,
    xpReward: enrichedXp,
    exercises: existingExercises,
  };
}

export interface CurriculumLevelSummary {
  level: 1 | 2 | 3 | 4 | 5;
  unitCount: number;
  lessonCount: number;
  exerciseCount: number;
}

export function getCurriculumSummary(units: UnitData[]): CurriculumLevelSummary[] {
  const levels: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];
  return levels.map((level) => {
    const levelUnits = units.filter((u) => u.level === level);
    const lessons = levelUnits.flatMap((u) => u.lessons);
    const exerciseCount = lessons.reduce((sum, l) => sum + l.exercises.length, 0);
    return {
      level,
      unitCount: levelUnits.length,
      lessonCount: lessons.length,
      exerciseCount,
    };
  });
}
