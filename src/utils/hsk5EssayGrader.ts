import type { Hsk5EssayPrompt } from '../data/hsk5WritingData';
import { normalizePinyinText } from './pinyin';

export interface EssayCorrection {
  original: string;
  improved: string;
  reasonVi: string;
}

export interface EssayGradeResult {
  score: number;
  gradeLabel: string;
  hanziCount: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  subScores: {
    content: number;
    grammar: number;
    vocab: number;
    coherence: number;
  };
  summaryVi: string;
  corrections: EssayCorrection[];
  strengthsVi: string[];
  suggestionsVi: string[];
  improvedEssayHanzi: string;
  improvedEssayPinyin: string;
  source: 'gemini' | 'builtin';
}

const HSK5_CONNECTORS = [
  '因为', '所以', '虽然', '但是', '不过', '然而', '反而', '从而', '因此', '不仅', '而且',
  '居然', '原来', '于是', '只要', '无论', '如果', '否则', '即使', '随着', '既', '同时',
];

export function countHanziChars(text: string): number {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

export function gradeHsk5EssayOffline(
  prompt: Hsk5EssayPrompt,
  essay: string
): EssayGradeResult {
  const clean = essay.trim();
  const hanziCount = countHanziChars(clean);
  const keywordHanziList = prompt.keywords.map((k) => k.hanzi);
  const matchedKeywords = keywordHanziList.filter((kw) => clean.includes(kw));
  const missingKeywords = keywordHanziList.filter((kw) => !clean.includes(kw));

  const usedConnectors = HSK5_CONNECTORS.filter((c) => clean.includes(c));
  const sentenceCount = (clean.match(/[。！？；]/g) || []).length;

  // Content score: keyword coverage (55%) + length appropriateness (45%)
  const kwRatio = matchedKeywords.length / Math.max(1, keywordHanziList.length);
  let lengthScore = 40;
  if (hanziCount >= prompt.targetMinChars && hanziCount <= prompt.targetMaxChars + 25) {
    lengthScore = 100;
  } else if (hanziCount >= 55 && hanziCount < prompt.targetMinChars) {
    lengthScore = 76;
  } else if (hanziCount > prompt.targetMaxChars + 25) {
    lengthScore = 88;
  } else if (hanziCount >= 30) {
    lengthScore = 58;
  }
  const content = Math.round(kwRatio * 60 + lengthScore * 0.4);

  // Coherence score: sentence punctuation + connectors
  const coherence = Math.min(
    100,
    Math.max(45, 48 + Math.min(sentenceCount, 4) * 8 + Math.min(usedConnectors.length, 3) * 8)
  );

  // Vocab score: keyword hits + unique Hanzi diversity
  const uniqueChars = new Set(clean.match(/[\u4e00-\u9fff]/g) || []).size;
  const diversityBonus = Math.min(28, Math.round(uniqueChars * 0.45));
  const vocab = Math.min(100, Math.max(45, 36 + Math.round(kwRatio * 36) + diversityBonus));

  // Common HSK grammar checks
  const corrections: EssayCorrection[] = [];
  if (/很比/.test(clean) || /比.+很/.test(clean)) {
    corrections.push({
      original: 'A比B很……',
      improved: 'A比B……得多 / 更……',
      reasonVi: 'Trong câu so sánh 比 không dùng phó từ 很 trực tiếp trước tính từ.',
    });
  }
  if (/,|\./.test(clean) && hanziCount >= 15) {
    corrections.push({
      original: 'Dùng dấu phẩy/chấm tiếng Anh (, .)',
      improved: 'Dùng dấu câu tiếng Trung (， 。)',
      reasonVi: 'Bài thi viết HSK 5 chấm chuẩn cả quy tắc dấu câu toàn giác tiếng Trung.',
    });
  }
  if (sentenceCount === 0 && hanziCount >= 20) {
    corrections.push({
      original: 'Đoạn văn chưa có dấu kết thúc câu',
      improved: 'Ngắt câu rõ ràng bằng dấu 。 ！ ？',
      reasonVi: 'Mỗi ý hoàn chỉnh nên ngắt câu để bài viết mạch lạc, dễ đọc.',
    });
  }
  if (/因为.+所以.+因为/.test(clean)) {
    corrections.push({
      original: 'Lặp từ nối 因为 quá nhiều',
      improved: 'Thay bằng 由于…… hoặc 因此',
      reasonVi: 'Đa dạng hóa từ nối giúp điểm diễn đạt HSK 5 cao hơn.',
    });
  }

  const grammarBase = 62 + (hanziCount >= 50 ? 14 : 6) + (usedConnectors.length >= 1 ? 10 : 0);
  const grammar = Math.min(96, Math.max(45, grammarBase - corrections.length * 7));

  const score = Math.round(content * 0.34 + grammar * 0.24 + vocab * 0.22 + coherence * 0.2);

  const gradeLabel =
    score >= 90
      ? 'Xuất sắc'
      : score >= 78
        ? 'Khá giỏi'
        : score >= 62
          ? 'Đạt yêu cầu'
          : 'Cần luyện thêm';

  const strengthsVi: string[] = [];
  if (matchedKeywords.length === keywordHanziList.length) {
    strengthsVi.push(`Dùng đủ ${matchedKeywords.length}/${keywordHanziList.length} từ khóa bắt buộc.`);
  } else if (matchedKeywords.length >= 3) {
    strengthsVi.push(`Đã đưa được ${matchedKeywords.length}/${keywordHanziList.length} từ khóa vào ngữ cảnh.`);
  }
  if (hanziCount >= prompt.targetMinChars) {
    strengthsVi.push(`Độ dài chuẩn bài thi HSK 5 (${hanziCount} chữ Hán).`);
  }
  if (usedConnectors.length >= 2) {
    strengthsVi.push(`Liên kết câu tự nhiên với từ nối: ${usedConnectors.slice(0, 3).join(', ')}.`);
  }
  if (strengthsVi.length === 0) {
    strengthsVi.push('Đã mạnh dạn bắt đầu luyện viết đoạn văn tiếng Trung HSK 5.');
  }

  const suggestionsVi: string[] = [];
  if (missingKeywords.length > 0) {
    suggestionsVi.push(`Hãy bổ sung các từ khóa còn thiếu: ${missingKeywords.join('、')}.`);
  }
  if (hanziCount < prompt.targetMinChars) {
    suggestionsVi.push(`Nên viết thêm khoảng ${prompt.targetMinChars - hanziCount} chữ Hán để đạt chuẩn 80+ chữ.`);
  }
  if (usedConnectors.length < 2) {
    suggestionsVi.push(`Thử chèn thêm liên từ như ${prompt.recommendedConnectors.slice(0, 2).join(' hoặc ')}.`);
  }
  if (suggestionsVi.length === 0) {
    suggestionsVi.push('So sánh với bài mẫu bên dưới để học thêm cách mở bài và kết bài tinh tế hơn.');
  }

  const summaryVi =
    missingKeywords.length === 0 && hanziCount >= prompt.targetMinChars
      ? `Bài viết hoàn thành rất tốt yêu cầu HSK 5 với ${hanziCount} chữ Hán và đủ cả 5 từ khóa. Hãy xem gợi ý chi tiết bên dưới để câu văn thêm mượt mà như người bản xứ!`
      : `Bài viết hiện đạt ${hanziCount} chữ Hán và dùng ${matchedKeywords.length}/${keywordHanziList.length} từ khóa. Chỉ cần bổ sung phần còn thiếu và thêm từ nối là điểm sẽ tăng vọt!`;

  return {
    score,
    gradeLabel,
    hanziCount,
    matchedKeywords,
    missingKeywords,
    subScores: { content, grammar, vocab, coherence },
    summaryVi,
    corrections,
    strengthsVi,
    suggestionsVi,
    improvedEssayHanzi: prompt.sampleHanzi,
    improvedEssayPinyin: prompt.samplePinyin,
    source: 'builtin',
  };
}

export async function gradeHsk5Essay(params: {
  prompt: Hsk5EssayPrompt;
  essay: string;
  childName: string;
}): Promise<EssayGradeResult> {
  const local = gradeHsk5EssayOffline(params.prompt, params.essay);
  try {
    const res = await fetch('/api/chao', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(16000),
      body: JSON.stringify({
        mode: 'essay',
        childName: params.childName,
        topicTitle: params.prompt.titleVi,
        keywords: params.prompt.keywords.map((k) => k.hanzi),
        essay: params.essay,
      }),
    });
    if (!res.ok) return local;
    const data = await res.json();
    if (!data || typeof data.score !== 'number') return local;
    return {
      score: Math.max(0, Math.min(100, Math.round(data.score))),
      gradeLabel: String(data.gradeLabel || local.gradeLabel),
      hanziCount: local.hanziCount,
      matchedKeywords: local.matchedKeywords,
      missingKeywords: local.missingKeywords,
      subScores: {
        content: Number(data.subScores?.content) || local.subScores.content,
        grammar: Number(data.subScores?.grammar) || local.subScores.grammar,
        vocab: Number(data.subScores?.vocab) || local.subScores.vocab,
        coherence: Number(data.subScores?.coherence) || local.subScores.coherence,
      },
      summaryVi: String(data.summaryVi || local.summaryVi),
      corrections: Array.isArray(data.corrections) ? data.corrections : local.corrections,
      strengthsVi:
        Array.isArray(data.strengthsVi) && data.strengthsVi.length > 0
          ? data.strengthsVi
          : local.strengthsVi,
      suggestionsVi:
        Array.isArray(data.suggestionsVi) && data.suggestionsVi.length > 0
          ? data.suggestionsVi
          : local.suggestionsVi,
      improvedEssayHanzi: String(data.improvedEssayHanzi || params.prompt.sampleHanzi),
      improvedEssayPinyin: data.improvedEssayPinyin
        ? normalizePinyinText(String(data.improvedEssayPinyin))
        : params.prompt.samplePinyin,
      source: 'gemini',
    };
  } catch {
    return local;
  }
}
