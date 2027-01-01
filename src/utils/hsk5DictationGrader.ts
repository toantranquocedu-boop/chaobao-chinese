export type DictationDiffStatus = 'correct' | 'wrong' | 'missing' | 'extra';

export interface DictationCharDiff {
  status: DictationDiffStatus;
  expected?: string;
  actual?: string;
}

export interface DictationGradeResult {
  accuracy: number; // 0..100
  correctCount: number;
  totalExpected: number;
  missingCount: number;
  wrongCount: number;
  extraCount: number;
  diffs: DictationCharDiff[];
  passed: boolean;
}

function stripPunctAndSpace(str: string): string {
  return str.replace(/[\s，。！？、；：“”‘’（）,.!?;:'"()\-—…]/g, '');
}

/**
 * Character-by-character LCS diff grader for Chinese listening dictation.
 * Distinguishes exact matches, substitutions (wrong), omissions (missing), and insertions (extra).
 */
export function gradeDictationSentence(
  expectedRaw: string,
  actualRaw: string
): DictationGradeResult {
  const exp = [...stripPunctAndSpace(expectedRaw)];
  const act = [...stripPunctAndSpace(actualRaw)];
  const m = exp.length;
  const n = act.length;

  // Classic LCS DP table
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (exp[i] === act[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rawDiffs: DictationCharDiff[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (exp[i] === act[j]) {
      rawDiffs.push({ status: 'correct', expected: exp[i], actual: act[j] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawDiffs.push({ status: 'missing', expected: exp[i] });
      i += 1;
    } else {
      rawDiffs.push({ status: 'extra', actual: act[j] });
      j += 1;
    }
  }
  while (i < m) {
    rawDiffs.push({ status: 'missing', expected: exp[i] });
    i += 1;
  }
  while (j < n) {
    rawDiffs.push({ status: 'extra', actual: act[j] });
    j += 1;
  }

  // Collapse adjacent missing+extra pairs into intuitive 'wrong' (substitution) chips
  const diffs: DictationCharDiff[] = [];
  let k = 0;
  while (k < rawDiffs.length) {
    const cur = rawDiffs[k];
    const nxt = rawDiffs[k + 1];
    if (
      cur &&
      nxt &&
      ((cur.status === 'missing' && nxt.status === 'extra') ||
        (cur.status === 'extra' && nxt.status === 'missing'))
    ) {
      diffs.push({
        status: 'wrong',
        expected: cur.status === 'missing' ? cur.expected : nxt.expected,
        actual: cur.status === 'extra' ? cur.actual : nxt.actual,
      });
      k += 2;
    } else {
      diffs.push(cur);
      k += 1;
    }
  }

  const correctCount = diffs.filter((d) => d.status === 'correct').length;
  const wrongCount = diffs.filter((d) => d.status === 'wrong').length;
  const missingCount = diffs.filter((d) => d.status === 'missing').length;
  const extraCount = diffs.filter((d) => d.status === 'extra').length;
  const penalty = Math.min(correctCount, extraCount * 0.5);
  const accuracy =
    m === 0 ? 0 : Math.max(0, Math.min(100, Math.round(((correctCount - penalty * 0.25) / m) * 100)));

  return {
    accuracy,
    correctCount,
    totalExpected: m,
    missingCount,
    wrongCount,
    extraCount,
    diffs,
    passed: accuracy >= 85,
  };
}
