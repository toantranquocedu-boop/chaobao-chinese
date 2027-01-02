import type { Exercise, LessonData, UnitData, UserProgress, VocabItem } from '../types/learning';
import { HSK23_LESSON_ENHANCEMENTS } from '../data/hsk23Expansion';

export const MIN_HSK23_EXERCISES = 10;
export const MIN_LESSONS_PER_UNIT = 6;
export const MIN_HSK23_LESSONS_PER_UNIT = 10;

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
export function enrichHsk23Unit(
  unit: UnitData,
  vocabMap: Record<string, VocabItem>,
  allVocabList?: VocabItem[],
  getLevel?: (v: VocabItem) => 1 | 2 | 3 | 4 | 5
): UnitData {
  // 1. Collect all vocab already in this unit
  const unitVocabPool = Array.from(
    new Set(unit.lessons.flatMap((l) => l.vocabIds))
  )
    .map((id) => vocabMap[id])
    .filter((v): v is VocabItem => Boolean(v));

  // 2. Deterministically blend in level-matched expansion words so extra locked stages
  //    genuinely teach & drill NEW vocabulary instead of repeating just 4 words!
  const enrichedPool = [...unitVocabPool];
  if (allVocabList && getLevel) {
    const seenIds = new Set(enrichedPool.map((v) => v.id));
    const sameLevel = allVocabList.filter(
      (v) => getLevel(v) === unit.level && !seenIds.has(v.id) && v.exampleHanzi.length >= 4
    );
    const rotated = deterministicRotate(sameLevel, `pool-${unit.id}-${unit.level}`);
    for (const v of rotated) {
      if (enrichedPool.length >= 16) break;
      enrichedPool.push(v);
      seenIds.add(v.id);
    }
  }

  // 3. Upgrade every existing lesson (HSK 2 & 3 raised to >= 10 multi-skill exercises incl. write + word-order;
  //    other levels stay at >= 6 exercises so they remain crisp and fast).
  const isHsk23 = unit.level === 2 || unit.level === 3;
  const lessonExTarget = isHsk23 ? MIN_HSK23_EXERCISES : 6;
  const unitLessonTarget = isHsk23 ? MIN_HSK23_LESSONS_PER_UNIT : MIN_LESSONS_PER_UNIT;

  const upgradedLessons = unit.lessons.map((lesson) =>
    enrichHsk23Lesson(lesson, enrichedPool, vocabMap, lessonExTarget, isHsk23)
  );

  // 4. Add progressive locked mastery stages (HSK 2 & 3 -> 8 stages incl. Write & Exam!)
  const needed = Math.max(0, unitLessonTarget - upgradedLessons.length);
  if (needed > 0 && enrichedPool.length >= 4) {
    const extraStages = buildProgressiveStages(
      unit,
      upgradedLessons.length,
      needed,
      enrichedPool,
      isHsk23
    );
    upgradedLessons.push(...extraStages);
  }

  return {
    ...unit,
    lessons: upgradedLessons,
  };
}

function cleanSentence(raw: string): string {
  return raw.replace(/[\s，。！？、,.!?“”"《》：:；;（）()]/g, '');
}

function buildWordOrderTokens(target: VocabItem, pool: VocabItem[], seed: string): {
  targetClean: string;
  tokens: string[];
  distractors: string[];
} | null {
  const targetClean = cleanSentence(target.exampleHanzi);
  if (targetClean.length < 4 || targetClean.length > 14) return null;

  // Split around target.hanzi first so the key vocab stays intact, then chunk remaining chars (1-2 chars)
  const parts: string[] = [];
  const keyIdx = targetClean.indexOf(target.hanzi);
  const pushChunks = (str: string) => {
    let i = 0;
    while (i < str.length) {
      const step = str.length - i >= 3 ? 2 : 1;
      parts.push(str.slice(i, i + step));
      i += step;
    }
  };

  if (keyIdx !== -1 && target.hanzi.length >= 1 && target.hanzi.length <= 4) {
    pushChunks(targetClean.slice(0, keyIdx));
    parts.push(target.hanzi);
    pushChunks(targetClean.slice(keyIdx + target.hanzi.length));
  } else {
    pushChunks(targetClean);
  }

  const tokens = parts.filter((p) => p.length > 0);
  if (tokens.length < 3 || tokens.length > 7) return null;

  // Pick 1-2 distractors from pool that aren't already in tokens
  const distractors: string[] = [];
  const tokenSet = new Set(tokens);
  const rotatedPool = deterministicRotate(pool, `dist-${seed}`);
  for (const cand of rotatedPool) {
    if (distractors.length >= 2) break;
    if (cand.id !== target.id && cand.hanzi.length <= 3 && !tokenSet.has(cand.hanzi) && !targetClean.includes(cand.hanzi)) {
      distractors.push(cand.hanzi);
      tokenSet.add(cand.hanzi);
    }
  }

  return { targetClean, tokens, distractors };
}

function makeFillBlank(id: string, target: VocabItem, pool: VocabItem[], promptVi: string): Exercise | null {
  const idx = target.exampleHanzi.indexOf(target.hanzi);
  if (idx === -1) return null;
  const distractors = deterministicRotate(
    pool.filter((v) => v.id !== target.id && v.hanzi !== target.hanzi),
    id
  ).slice(0, 3);
  if (distractors.length < 2) return null;
  const rawOptions = [
    { hanzi: target.hanzi, pinyin: target.pinyin, meaning: target.meaning },
    ...distractors.map((d) => ({ hanzi: d.hanzi, pinyin: d.pinyin, meaning: d.meaning })),
  ];
  const rotated = deterministicRotate(rawOptions, `${id}-opt`);
  return {
    id,
    type: 'fill-blank',
    promptVi,
    sentenceBefore: target.exampleHanzi.slice(0, idx),
    sentenceAfter: target.exampleHanzi.slice(idx + target.hanzi.length),
    sentencePinyin: target.examplePinyin,
    sentenceMeaning: target.exampleMeaning,
    options: rotated,
    correctIndex: rotated.findIndex((o) => o.hanzi === target.hanzi),
    explanationVi: `"${target.hanzi}" (${target.pinyin}) nghĩa là "${target.meaning}". ${target.tip}`,
  };
}

function makeListenMcq(id: string, target: VocabItem, pool: VocabItem[], promptVi: string): Exercise | null {
  const distractors = deterministicRotate(
    pool.filter((v) => v.id !== target.id && v.hanzi !== target.hanzi),
    id
  ).slice(0, 3);
  if (distractors.length < 2) return null;
  const raw = [target, ...distractors].map((v) => ({
    hanzi: v.hanzi,
    pinyin: v.pinyin,
    meaning: v.meaning,
    emoji: v.emoji,
  }));
  const rotated = deterministicRotate(raw, `${id}-opt`);
  return {
    id,
    type: 'listen-mcq',
    promptVi,
    audioHanzi: target.exampleHanzi,
    audioPinyin: target.examplePinyin,
    options: rotated,
    correctIndex: rotated.findIndex((o) => o.hanzi === target.hanzi),
  };
}

function makeReadMatch(id: string, target: VocabItem, pool: VocabItem[], promptVi: string): Exercise | null {
  const distractors = deterministicRotate(
    pool.filter((v) => v.id !== target.id && v.exampleMeaning !== target.exampleMeaning),
    id
  ).slice(0, 3);
  if (distractors.length < 2) return null;
  const raw = [target, ...distractors].map((v) => ({
    label: v.exampleMeaning,
    sub: `${v.hanzi} — ${v.meaning}`,
    emoji: v.emoji,
  }));
  const rotated = deterministicRotate(raw, `${id}-opt`);
  return {
    id,
    type: 'read-match',
    promptVi,
    hanzi: target.exampleHanzi,
    pinyin: target.examplePinyin,
    options: rotated,
    correctIndex: rotated.findIndex((o) => o.label === target.exampleMeaning),
  };
}

function makeMatchPairs(id: string, items: VocabItem[], promptVi: string): Exercise {
  return {
    id,
    type: 'match-pairs',
    promptVi,
    pairs: items.map((v) => ({
      id: v.id,
      hanzi: v.hanzi,
      pinyin: v.pinyin,
      meaning: v.meaning,
    })),
  };
}

function buildProgressiveStages(
  unit: UnitData,
  startCount: number,
  needed: number,
  pool: VocabItem[],
  isHsk23 = false
): LessonData[] {
  const stages: LessonData[] = [];
  const totalCount = startCount + needed;
  const boost = isHsk23 ? 3 : 0;

  // Ordered template blueprints ramping from Medium -> Hard -> Writing -> Exam -> Boss
  const templates: Array<{
    key: string;
    title: string;
    subtitle: string;
    kind: LessonData['kind'];
    exerciseTarget: number;
    xp: number;
    sliceStart: number;
  }> = [
    {
      key: 'listen',
      title: `Khóa Nghe & Phản xạ nhanh`,
      subtitle: `Độ khó 2/5 · Nghe câu ngữ cảnh HSK ${unit.level}`,
      kind: 'practice',
      exerciseTarget: 7 + boost,
      xp: 45 + unit.level * 5,
      sliceStart: 0,
    },
    {
      key: 'read',
      title: `Khóa Đọc hiểu & Ngữ cảnh`,
      subtitle: `Độ khó 3/5 · Từ mở rộng & điền khuyết`,
      kind: 'vocab',
      exerciseTarget: 7 + boost,
      xp: 50 + unit.level * 5,
      sliceStart: 4,
    },
    {
      key: 'write',
      title: `Khóa Tập Viết Chữ Hán & Ngữ pháp`,
      subtitle: `Độ khó 4/5 · Luyện nét chữ, xếp câu & điền từ`,
      kind: 'vocab',
      exerciseTarget: 10,
      xp: 60 + unit.level * 5,
      sliceStart: 3,
    },
    {
      key: 'exam',
      title: `Khóa Kiểm tra Nghe–Đọc–Viết–Nói`,
      subtitle: `Độ khó 4/5 · Mô phỏng đề học thật HSK ${unit.level}`,
      kind: 'practice',
      exerciseTarget: 12,
      xp: 70 + unit.level * 5,
      sliceStart: 7,
    },
    {
      key: 'syntax',
      title: `Khóa Xếp câu & Nói tự tin`,
      subtitle: `Độ khó 4/5 · Cấu trúc câu chuẩn HSK ${unit.level}`,
      kind: 'practice',
      exerciseTarget: 7 + boost,
      xp: 55 + unit.level * 5,
      sliceStart: 6,
    },
    {
      key: 'review',
      title: `Khóa Ôn tập tổng lực & Mở rộng`,
      subtitle: `Độ khó 5/5 · Tổng rà soát từ vựng & ngữ pháp`,
      kind: 'practice',
      exerciseTarget: 11,
      xp: 65 + unit.level * 5,
      sliceStart: 5,
    },
    {
      key: 'boss',
      title: `Boss Cửa · Tổng kiểm tra HSK ${unit.level}`,
      subtitle: `Thử thách cao nhất · Đủ 4 kỹ năng + Viết`,
      kind: 'boss',
      exerciseTarget: 9 + boost,
      xp: 75 + unit.level * 8,
      sliceStart: 2,
    },
  ];

  // Always end the unit with the Boss stage! For HSK 2 & 3 (needed=7), include all 7 progressive locks!
  const bossTpl = templates[6];
  const chosenTemplates =
    needed === 1
      ? [bossTpl]
      : needed === 5
        ? [templates[0], templates[1], templates[2], templates[3], bossTpl]
        : needed === 7
          ? [templates[0], templates[1], templates[2], templates[3], templates[4], templates[5], bossTpl]
          : [...templates.slice(0, Math.min(needed - 1, 6)), bossTpl];

  chosenTemplates.forEach((tpl, idx) => {
    const order = startCount + idx + 1;
    const rotated = deterministicRotate(pool, `${unit.id}-${tpl.key}-${idx}`);
    const stageVocab = rotated.slice(0, Math.min(6, rotated.length));
    const exercises: Exercise[] = [];
    const seenEx = new Set<string>();
    const addEx = (ex: Exercise | null) => {
      if (ex && !seenEx.has(ex.id)) {
        exercises.push(ex);
        seenEx.add(ex.id);
      }
    };

    const baseId = `${unit.id}-stg-${tpl.key}`;

    // Always start Boss/read with matching pairs to lock in vocabulary
    if (tpl.key === 'boss' || tpl.key === 'listen' || tpl.key === 'read') {
      const mpCount = tpl.key === 'boss' ? Math.min(5, stageVocab.length) : Math.min(4, stageVocab.length);
      if (mpCount >= 2) {
        addEx(
          makeMatchPairs(
            `${baseId}-mp`,
            stageVocab.slice(0, mpCount),
            tpl.key === 'boss'
              ? `Tổng kiểm tra: Ghép chuẩn ${mpCount} cặp từ cốt lõi HSK ${unit.level}:`
              : `Khởi động: Ghép ${mpCount} cặp từ Hán - Việt:`
          )
        );
      }
    }

    // Skill-focused drills tailored to each progressive lock
    if (tpl.key === 'listen') {
      stageVocab.slice(0, 3).forEach((v, i) => {
        addEx(makeListenMcq(`${baseId}-lm-${i}`, v, pool, 'Nghe kỹ câu sau và chọn từ khóa đúng:'));
      });
      stageVocab.slice(0, 2).forEach((v, i) => {
        addEx(makeFillBlank(`${baseId}-fb-${i}`, v, pool, 'Điền từ đúng để hoàn thành câu ngữ cảnh:'));
      });
    } else if (tpl.key === 'read') {
      stageVocab.slice(0, 3).forEach((v, i) => {
        addEx(makeReadMatch(`${baseId}-rm-${i}`, v, pool, 'Đọc hiểu câu HSK sau và chọn nghĩa chính xác:'));
      });
      stageVocab.slice(1, 3).forEach((v, i) => {
        addEx(makeFillBlank(`${baseId}-fb-${i}`, v, pool, 'Chọn từ điền khuyết hợp ngữ cảnh nhất:'));
      });
    } else if (tpl.key === 'write') {
      // Dedicated Hanzi writing + syntax stage (learning-first!)
      const seenChars = new Set<string>();
      for (const v of stageVocab) {
        if (seenChars.size >= 3) break;
        const ch = [...v.hanzi].find((c) => /[\u4e00-\u9fff]/.test(c) && !seenChars.has(c));
        if (ch) {
          seenChars.add(ch);
          addEx({
            id: `${baseId}-wr-${seenChars.size}`,
            type: 'write',
            promptVi: `[Viết chuẩn] Tập viết nét chữ "${ch}" trong từ "${v.hanzi}":`,
            char: ch,
            pinyin: v.pinyin,
            meaning: v.meaning,
            hint: v.tip || 'Viết từ trái sang phải, từ trên xuống dưới nhé!',
          });
        }
      }
      stageVocab.slice(0, 3).forEach((v, i) => {
        const wo = buildWordOrderTokens(v, pool, `${baseId}-wo-${i}`);
        if (wo) {
          addEx({
            id: `${baseId}-wo-${i}`,
            type: 'word-order',
            promptVi: '[Ngữ pháp] Xếp câu tiếng Trung hoàn chỉnh:',
            meaningVi: v.exampleMeaning,
            targetHanzi: wo.targetClean,
            targetPinyin: v.examplePinyin,
            tokens: wo.tokens,
            distractors: wo.distractors,
          });
        }
      });
      stageVocab.slice(0, 2).forEach((v, i) => {
        addEx(makeFillBlank(`${baseId}-fb-${i}`, v, pool, '[Từ vựng] Chọn từ đúng điền vào chỗ trống:'));
      });
    } else if (tpl.key === 'exam') {
      // Mini academic exam covering Listen + Read + Fill-blank + Word-order + Write + Speak
      if (stageVocab.length >= 4) {
        addEx(makeMatchPairs(`${baseId}-mp`, stageVocab.slice(0, 4), '[Kiểm tra] Ghép chuẩn 4 cặp từ trọng tâm:'));
      }
      stageVocab.slice(0, 2).forEach((v, i) => {
        addEx(makeListenMcq(`${baseId}-lm-${i}`, v, pool, '[Nghe hiểu] Nghe câu mẫu và chọn từ khóa đúng:'));
      });
      stageVocab.slice(1, 3).forEach((v, i) => {
        addEx(makeReadMatch(`${baseId}-rm-${i}`, v, pool, '[Đọc hiểu] Chọn nghĩa chính xác của câu sau:'));
      });
      stageVocab.slice(2, 4).forEach((v, i) => {
        addEx(makeFillBlank(`${baseId}-fb-${i}`, v, pool, '[Ngữ cảnh] Điền từ chuẩn xác nhất:'));
      });
      if (stageVocab[0]) {
        const wo = buildWordOrderTokens(stageVocab[0], pool, `${baseId}-wo-0`);
        if (wo) {
          addEx({
            id: `${baseId}-wo-0`,
            type: 'word-order',
            promptVi: '[Xếp câu] Hoàn thiện trật tự câu chuẩn HSK:',
            meaningVi: stageVocab[0].exampleMeaning,
            targetHanzi: wo.targetClean,
            targetPinyin: stageVocab[0].examplePinyin,
            tokens: wo.tokens,
            distractors: wo.distractors,
          });
        }
      }
      const exWrite = stageVocab.find((v) => /[\u4e00-\u9fff]/.test(v.hanzi));
      if (exWrite) {
        const ch = [...exWrite.hanzi].find((c) => /[\u4e00-\u9fff]/.test(c)) ?? exWrite.hanzi[0];
        addEx({
          id: `${baseId}-wr-0`,
          type: 'write',
          promptVi: `[Viết chữ] Luyện bút thuận chữ "${ch}" (${exWrite.hanzi}):`,
          char: ch,
          pinyin: exWrite.pinyin,
          meaning: exWrite.meaning,
          hint: exWrite.tip || 'Viết đúng thứ tự nét nhé!',
        });
      }
      if (stageVocab[1]) {
        addEx({
          id: `${baseId}-sp-0`,
          type: 'speak',
          promptVi: '[Nói chuẩn] Đọc to câu sau rõ từng thanh điệu:',
          hanzi: cleanSentence(stageVocab[1].exampleHanzi),
          pinyin: stageVocab[1].examplePinyin,
          meaning: stageVocab[1].exampleMeaning,
        });
      }
    } else if (tpl.key === 'review') {
      // High-rigor mixed recap stage right before Boss
      if (stageVocab.length >= 4) {
        addEx(makeMatchPairs(`${baseId}-mp`, stageVocab.slice(0, 4), '[Ôn tập] Ghép nhanh 4 cặp từ trọng tâm:'));
      }
      stageVocab.slice(0, 2).forEach((v, i) => {
        addEx(makeListenMcq(`${baseId}-lm-${i}`, v, pool, '[Ôn nghe] Nghe kỹ câu mẫu và chọn từ khóa:'));
      });
      stageVocab.slice(1, 3).forEach((v, i) => {
        addEx(makeFillBlank(`${baseId}-fb-${i}`, v, pool, '[Ôn ngữ pháp] Điền từ đúng vào chỗ trống:'));
      });
      stageVocab.slice(2, 4).forEach((v, i) => {
        addEx(makeReadMatch(`${baseId}-rm-${i}`, v, pool, '[Ôn đọc] Hiểu đúng nghĩa câu sau:'));
      });
      if (stageVocab[0]) {
        const wo = buildWordOrderTokens(stageVocab[0], pool, `${baseId}-wo-0`);
        if (wo) {
          addEx({
            id: `${baseId}-wo-0`,
            type: 'word-order',
            promptVi: '[Ôn xếp câu] Sắp xếp đúng trật tự từ HSK:',
            meaningVi: stageVocab[0].exampleMeaning,
            targetHanzi: wo.targetClean,
            targetPinyin: stageVocab[0].examplePinyin,
            tokens: wo.tokens,
            distractors: wo.distractors,
          });
        }
      }
      const rw = stageVocab.find((v) => /[\u4e00-\u9fff]/.test(v.hanzi));
      if (rw) {
        const ch = [...rw.hanzi].find((c) => /[\u4e00-\u9fff]/.test(c)) ?? rw.hanzi[0];
        addEx({
          id: `${baseId}-wr-0`,
          type: 'write',
          promptVi: `[Ôn viết] Viết lại nét chuẩn chữ "${ch}" (${rw.hanzi}):`,
          char: ch,
          pinyin: rw.pinyin,
          meaning: rw.meaning,
          hint: rw.tip || 'Viết đúng thứ tự nét nhé!',
        });
      }
    } else if (tpl.key === 'syntax') {
      stageVocab.slice(0, 3).forEach((v, i) => {
        const wo = buildWordOrderTokens(v, pool, `${baseId}-wo-${i}`);
        if (wo) {
          addEx({
            id: `${baseId}-wo-${i}`,
            type: 'word-order',
            promptVi: 'Sắp xếp thành câu tiếng Trung chuẩn ngữ pháp:',
            meaningVi: v.exampleMeaning,
            targetHanzi: wo.targetClean,
            targetPinyin: v.examplePinyin,
            tokens: wo.tokens,
            distractors: wo.distractors,
          });
        }
      });
      stageVocab.slice(0, 2).forEach((v, i) => {
        addEx({
          id: `${baseId}-sp-${i}`,
          type: 'speak',
          promptVi: 'Luyện đọc to trọn câu thật rõ thanh điệu:',
          hanzi: cleanSentence(v.exampleHanzi),
          pinyin: v.examplePinyin,
          meaning: v.exampleMeaning,
        });
      });
    } else if (tpl.key === 'boss') {
      // Multi-skill Boss Gauntlet
      if (stageVocab[0]) {
        addEx(makeListenMcq(`${baseId}-lm-0`, stageVocab[0], pool, '[Boss · Nghe] Chọn đúng từ khóa trong câu:'));
      }
      if (stageVocab[1]) {
        addEx(makeFillBlank(`${baseId}-fb-0`, stageVocab[1], pool, '[Boss · Điền khuyết] Chọn từ chuẩn ngữ cảnh:'));
      }
      if (stageVocab[2]) {
        addEx(makeReadMatch(`${baseId}-rm-0`, stageVocab[2], pool, '[Boss · Đọc hiểu] Nghĩa đúng của câu này là gì?'));
      }
      if (stageVocab[3]) {
        const wo = buildWordOrderTokens(stageVocab[3], pool, `${baseId}-wo-0`);
        if (wo) {
          addEx({
            id: `${baseId}-wo-0`,
            type: 'word-order',
            promptVi: '[Boss · Xếp câu] Ghép hoàn chỉnh câu tiếng Trung:',
            meaningVi: stageVocab[3].exampleMeaning,
            targetHanzi: wo.targetClean,
            targetPinyin: stageVocab[3].examplePinyin,
            tokens: wo.tokens,
            distractors: wo.distractors,
          });
        }
      }
      if (stageVocab[4]) {
        addEx({
          id: `${baseId}-sp-0`,
          type: 'speak',
          promptVi: '[Boss · Nói] Đọc trôi chảy câu sau để mở rương:',
          hanzi: cleanSentence(stageVocab[4].exampleHanzi),
          pinyin: stageVocab[4].examplePinyin,
          meaning: stageVocab[4].exampleMeaning,
        });
      }
      // Hanzi writing drill for first non-trivial char in boss stage
      const writeWord = stageVocab.find((v) => /[\u4e00-\u9fff]/.test(v.hanzi));
      if (writeWord) {
        const char = [...writeWord.hanzi].find((ch) => /[\u4e00-\u9fff]/.test(ch)) ?? writeWord.hanzi[0];
        addEx({
          id: `${baseId}-wr-0`,
          type: 'write',
          promptVi: `[Boss · Viết] Viết chuẩn nét chữ "${char}" trong "${writeWord.hanzi}":`,
          char,
          pinyin: writeWord.pinyin,
          meaning: writeWord.meaning,
          hint: writeWord.tip || 'Viết từ trái sang phải, từ trên xuống dưới nhé!',
        });
      }
    }

    // Top up any stage until it hits its exact target count
    let c = 0;
    while (exercises.length < tpl.exerciseTarget && c < pool.length * 3) {
      const v = pool[(tpl.sliceStart + c) % pool.length];
      const mod = c % 4;
      c += 1;
      if (mod === 0) addEx(makeFillBlank(`${baseId}-x-fb-${v.id}`, v, pool, 'Điền từ thích hợp vào chỗ trống:'));
      else if (mod === 1) addEx(makeListenMcq(`${baseId}-x-lm-${v.id}`, v, pool, 'Nghe và chọn đáp án chính xác:'));
      else if (mod === 2) addEx(makeReadMatch(`${baseId}-x-rm-${v.id}`, v, pool, 'Đọc câu sau và chọn nghĩa đúng:'));
      else {
        addEx({
          id: `${baseId}-x-sp-${v.id}`,
          type: 'speak',
          promptVi: 'Đọc lại câu mẫu thật tự nhiên:',
          hanzi: cleanSentence(v.exampleHanzi),
          pinyin: v.examplePinyin,
          meaning: v.exampleMeaning,
        });
      }
    }

    stages.push({
      id: baseId,
      unitId: unit.id,
      order,
      title: `Khóa ${order}/${totalCount} · ${tpl.title}`,
      subtitle: tpl.subtitle,
      kind: tpl.kind,
      durationMin: Math.max(4, Math.ceil(exercises.length * 0.9)),
      xpReward: tpl.xp,
      vocabIds: stageVocab.map((v) => v.id),
      exercises,
    });
  });

  return stages;
}

export function enrichHsk23Lesson(
  lesson: LessonData,
  unitVocabPool: VocabItem[],
  vocabMap: Record<string, VocabItem>,
  targetExercises = MIN_HSK23_EXERCISES,
  requireDeepSkills = false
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
  if (!hasMatchPairs && combinedPool.length >= 3 && existingExercises.length < targetExercises + 1) {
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

  // 1b. For HSK 2 & 3 (study-first mode), ensure EVERY lesson includes at least 1 Hanzi write
  //     AND 1 word-order syntax drill (not just multiple-choice clicking!).
  if (requireDeepSkills && combinedPool.length >= 3) {
    if (!existingExercises.some((e) => e.type === 'write')) {
      const target = lessonVocab.find((v) => /[\u4e00-\u9fff]/.test(v.hanzi)) ?? combinedPool[0];
      const ch = [...target.hanzi].find((c) => /[\u4e00-\u9fff]/.test(c));
      const id = `${lesson.id}-auto-wr-${target.id}`;
      if (ch && !existingIds.has(id)) {
        existingExercises.push({
          id,
          type: 'write',
          promptVi: `Luyện viết chữ "${ch}" trong từ "${target.hanzi}":`,
          char: ch,
          pinyin: target.pinyin,
          meaning: target.meaning,
          hint: target.tip || 'Viết từ trái sang phải, từ trên xuống dưới nhé!',
        });
        existingIds.add(id);
      }
    }
    if (!existingExercises.some((e) => e.type === 'word-order')) {
      for (const cand of combinedPool) {
        const id = `${lesson.id}-auto-wo-${cand.id}`;
        if (existingIds.has(id)) continue;
        const wo = buildWordOrderTokens(cand, combinedPool, id);
        if (wo) {
          existingExercises.push({
            id,
            type: 'word-order',
            promptVi: 'Sắp xếp thành câu tiếng Trung đúng ngữ pháp:',
            meaningVi: cand.exampleMeaning,
            targetHanzi: wo.targetClean,
            targetPinyin: cand.examplePinyin,
            tokens: wo.tokens,
            distractors: wo.distractors,
          });
          existingIds.add(id);
          break;
        }
      }
    }
  }

  // 2. Add fill-blank exercises built directly from vocab example sentences
  const existingFillCount = existingExercises.filter((e) => e.type === 'fill-blank').length;
  if (existingFillCount === 0 && combinedPool.length >= 3) {
    for (const target of lessonVocab) {
      if (existingExercises.length >= targetExercises + 1) break;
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
      existingIds.add(`${lesson.id}-auto-fb-${target.id}`);
      break;
    }
  }

  // 3. Top up with listening, reading, fill-blank, word-order, speaking & writing until >= targetExercises
  let cursor = 0;
  while (existingExercises.length < targetExercises && combinedPool.length >= 3 && cursor < combinedPool.length * 4) {
    const target = combinedPool[cursor % combinedPool.length];
    const distractors = combinedPool.filter((v) => v.id !== target.id).slice(0, 2);
    const stepKind = requireDeepSkills ? cursor % 5 : cursor % 3;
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
    } else if (stepKind === 2) {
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
    } else if (stepKind === 3) {
      const id = `${lesson.id}-auto-fb2-${target.id}`;
      if (existingIds.has(id)) continue;
      const fb = makeFillBlank(id, target, combinedPool, 'Điền từ đúng ngữ cảnh vào chỗ trống:');
      if (fb) {
        existingExercises.push(fb);
        existingIds.add(id);
      }
    } else {
      const id = `${lesson.id}-auto-wo2-${target.id}`;
      if (existingIds.has(id)) continue;
      const wo = buildWordOrderTokens(target, combinedPool, id);
      if (wo) {
        existingExercises.push({
          id,
          type: 'word-order',
          promptVi: 'Xếp từ thành câu tiếng Trung chuẩn xác:',
          meaningVi: target.exampleMeaning,
          targetHanzi: wo.targetClean,
          targetPinyin: target.examplePinyin,
          tokens: wo.tokens,
          distractors: wo.distractors,
        });
        existingIds.add(id);
      }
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
