import type { Hsk5EssayPrompt } from './hsk5WritingData';
import type { Hsk5MockQuestion } from './hsk5MasteryData';
import { HSK5_CBT_EXTRA_LISTENING, HSK5_CBT_EXTRA_READING } from './hsk5CbtExtraBank';
import { HSK5_ESSAY_PROMPTS } from './hsk5WritingData';
import { HSK5_MOCK_EXAMS } from './hsk5MasteryData';
import { HSK5_REAL_EXAMS_A } from './hsk5RealExamsA';
import { HSK5_REAL_EXAMS_B } from './hsk5RealExamsB';
import { HSK5_REAL_EXAM_7 } from './hsk5RealExamsC';
import { HSK5_REAL_EXAM_8 } from './hsk5RealExamsD';
import q100TreeImg from '../assets/images/hsk5_q100_tree.jpg';
import q100StudyImg from '../assets/images/hsk5_q100_study.jpg';

/**
 * Official CTI HSK 5 Computer-Based Test (机考) Exact Blueprint:
 *   - Section 1 (Listening · 听力): Q1–Q45 (45 items: Part 1 Q1–20 + Part 2 Q21–45) — 30 min LOCKED
 *   - Section 2 (Reading · 阅读):   Q46–Q90 (45 items: Part 1 Q46–60 + Part 2 Q61–70 + Part 3 Q71–90) — 45 min LOCKED
 *   - Section 3 (Writing · 书写):   Q91–Q100 (10 items: Part 1 Q91–98 word-order + Q99 5-keyword essay + Q100 picture essay) — 40 min LOCKED
 *   - Total: 100 items · 115 min strictly time-locked · 300 pts (100/100/100, Pass >= 180)
 */
export const HSK5_CBT_TIMING = {
  listeningSec: 30 * 60, // 30 minutes
  readingSec: 45 * 60,   // 45 minutes
  writingSec: 40 * 60,   // 40 minutes
  totalMin: 115,
} as const;

export interface Hsk5PictureEssayPrompt {
  id: string;
  titleVi: string;
  imageSrc: string;
  imageAlt: string;
  targetMinChars: number;
  targetMaxChars: number;
  sceneHintsVi: string[];
  suggestedVocab: string[];
  sampleHanzi: string;
  samplePinyin: string;
  sampleMeaningVi: string;
}

export const HSK5_Q100_PICTURE_PROMPTS: Hsk5PictureEssayPrompt[] = [
  {
    id: 'h5-q100-tree',
    titleVi: 'Trồng cây cùng ông (Tinh thần kế thừa & bảo vệ môi trường)',
    imageSrc: q100TreeImg,
    imageAlt: 'Hai ông cháu cùng nhau trồng cây xanh trong công viên ngập nắng',
    targetMinChars: 75,
    targetMaxChars: 130,
    sceneHintsVi: [
      'Mở bài: Chiều cuối tuần nắng đẹp, ông nội và cháu trai ra công viên trồng cây non.',
      'Thân bài: Ông ân cần hướng dẫn cách đào hố, đặt rễ và tưới nước; cháu chăm chú làm theo.',
      'Kết bài: Cây non tượng trưng cho hy vọng tương lai và ý thức bảo vệ thiên nhiên được truyền qua hai thế hệ.',
    ],
    suggestedVocab: ['环境', '耐心', '希望', '继承', '保护', '责任', '成长'],
    sampleHanzi: '周日阳光明媚，爷爷带着孙子来到公园里种下了一棵小树苗。爷爷耐心地教他如何扶正树干、填土和浇水，孙子学得格外认真。看着眼前充满生机的小树，爷孙俩都露出了幸福的笑容。这不仅是在绿化环境，更是一种爱护自然的美好责任在两代人之间传递。',
    samplePinyin: 'Zhōurì yángguāng míngmèi, yéye dài zhe sūnzi láidào gōngyuán lǐ zhòngxià le yì kē xiǎo shùmiáo. Yéye nàixīn de jiāo tā rúhé fúzhèng shùgàn, tiántǔ hé jiāoshuǐ, sūnzi xué de géwài rènzhēn. Kàn zhe yǎnqián chōngmǎn shēngjī de xiǎo shù, yésūn liǎ dōu lùchū le xìngfú de xiàoróng. Zhè bùjǐn shì zài lǜhuà huánjìng, gèng shì yì zhǒng àihù zìrán de měihǎo zérèn zài liǎng dài rén zhījiān chuándì.',
    sampleMeaningVi: 'Chủ nhật nắng đẹp, ông nội đưa cháu trai ra công viên trồng một cây non. Ông kiên nhẫn dạy cháu cách giữ thẳng thân cây, lấp đất và tưới nước, cháu học vô cùng chăm chú. Nhìn cây non tràn sức sống, hai ông cháu đều nở nụ cười hạnh phúc. Đây không chỉ là phủ xanh môi trường mà còn là trách nhiệm yêu thiên nhiên truyền giữa hai thế hệ.',
  },
  {
    id: 'h5-q100-study',
    titleVi: 'Cùng nhau học tập (Sức mạnh của hợp tác & chia sẻ)',
    imageSrc: q100StudyImg,
    imageAlt: 'Hai người bạn ngồi cạnh nhau học bài vui vẻ tại bàn thư viện sáng sủa',
    targetMinChars: 75,
    targetMaxChars: 130,
    sceneHintsVi: [
      'Mở bài: Trong thư viện sáng sủa, hai người bạn ngồi cạnh nhau cùng ôn bài chuẩn bị kỳ thi.',
      'Thân bài: Khi gặp bài khó, một bạn nhiệt tình chỉ ra mấu chốt và giải thích cặn kẽ.',
      'Kết bài: Học tập cùng bạn bè không chỉ nâng cao hiệu suất mà còn nhân đôi niềm vui và tình bạn bền chặt.',
    ],
    suggestedVocab: ['合作', '鼓励', '效率', '克服', '进步', '友谊', '珍惜'],
    sampleHanzi: '在安静明亮的图书馆里，两位好朋友正并肩复习功课。面对一道复杂的难题，左边的同学没有独自发愁，而是耐心地指着笔记讲解思路。通过彼此讨论与鼓励，他们很快找到了答案，脸上露出开心的笑容。这幅画面告诉我：学会合作与分享，不仅能提高学习效率，还能收获珍贵的友谊。',
    samplePinyin: 'Zài ānjìng míngliàng de túshūguǎn lǐ, liǎng wèi hǎo péngyou zhèng bìngjiān fùxí gōngkè. Miànduì yí dào fùzá de nántí, zuǒbiān de tóngxué méiyǒu dúzì fāchóu, érshì nàixīn de zhǐ zhe bǐjì jiǎngjiě sīlù. Tōngguò bǐcǐ tǎolùn yǔ gǔlì, tāmen hěn kuài zhǎodào le dá’àn, liǎnshàng lùchū kāixīn de xiàoróng. Zhè fú huàmiàn gàosu wǒ: xuéhuì hézuò yǔ fēnxiǎng, bùjǐn néng tígāo xuéxí xiàolǜ, hái néng shōuhuò zhēnguì de yǒuyì.',
    sampleMeaningVi: 'Trong thư viện yên tĩnh sáng sủa, hai người bạn thân cùng ôn bài. Gặp câu hỏi khó phức tạp, bạn bên trái kiên nhẫn chỉ vào vở giải thích hướng làm. Nhờ thảo luận và động viên nhau, hai bạn nhanh chóng tìm ra đáp án và mỉm cười vui vẻ. Bức tranh nhắc chúng ta: biết hợp tác và sẻ chia vừa tăng hiệu quả học tập vừa gắn kết tình bạn quý giá.',
  },
];

export interface Hsk5CbtPaper {
  id: string;
  title: string;
  subtitle: string;
  listening: Hsk5MockQuestion[]; // EXACTLY 45 (Q1..Q45)
  reading: Hsk5MockQuestion[];   // EXACTLY 45 (Q46..Q90)
  writingOrder: Hsk5MockQuestion[]; // EXACTLY 8 (Q91..Q98)
  q99Prompt: Hsk5EssayPrompt;    // Q99 (5-keyword 80-char essay)
  q100Prompt: Hsk5PictureEssayPrompt; // Q100 (picture 80-char essay)
}

function buildUniquePool(
  extras: Hsk5MockQuestion[],
  exams: Array<{ questions: Hsk5MockQuestion[] }>,
  section: 'listening' | 'reading' | 'writing'
): Hsk5MockQuestion[] {
  const seen = new Set<string>();
  const out: Hsk5MockQuestion[] = [];
  for (const q of extras) {
    if (q.section !== section) continue;
    const sig = `${q.audioHanzi ?? ''}|${q.passageHanzi ?? ''}|${q.targetSentence ?? ''}|${q.promptVi}`;
    if (!seen.has(sig)) {
      seen.add(sig);
      out.push(q);
    }
  }
  for (const exam of exams) {
    for (const q of exam.questions) {
      if (q.section !== section) continue;
      const sig = `${q.audioHanzi ?? ''}|${q.passageHanzi ?? ''}|${q.targetSentence ?? ''}|${q.promptVi}`;
      if (!seen.has(sig)) {
        seen.add(sig);
        out.push(q);
      }
    }
  }
  return out;
}

const ALL_REAL_AND_TEXTBOOK = [
  ...HSK5_REAL_EXAMS_A,
  ...HSK5_REAL_EXAMS_B,
  HSK5_REAL_EXAM_7,
  HSK5_REAL_EXAM_8,
  ...HSK5_MOCK_EXAMS,
];

const UNIQUE_LISTENING_POOL = buildUniquePool(HSK5_CBT_EXTRA_LISTENING, ALL_REAL_AND_TEXTBOOK, 'listening');
const UNIQUE_READING_POOL = buildUniquePool(HSK5_CBT_EXTRA_READING, ALL_REAL_AND_TEXTBOOK, 'reading');
const UNIQUE_WRITING_POOL = buildUniquePool([], ALL_REAL_AND_TEXTBOOK, 'writing');

function tagSlice(items: Hsk5MockQuestion[], start: number, count: number, prefix: string): Hsk5MockQuestion[] {
  return items.slice(start, start + count).map((q, i) => ({
    ...q,
    id: `${prefix}-${i + 1}`,
  }));
}

/**
 * 2 COMPLETELY INDEPENDENT, 0%-OVERLAP 100-question CTI HSK 5 CBT papers:
 *  - CBT #1: Listening [0..44] + Reading [0..44] + Writing [0..7] + Q99 #1 + Q100 Tree
 *  - CBT #2: Listening [45..89] + Reading [45..89] + Writing [8..15] + Q99 #2 + Q100 Study
 */
export const HSK5_CBT_PAPERS: Hsk5CbtPaper[] = [
  {
    id: 'cbt-official-1',
    title: 'Đề Thi Máy Chuẩn CTI #1 (100 câu · 115 phút · 0 trùng lặp)',
    subtitle: '45 Nghe (30p) · 45 Đọc (45p) · 8 Xếp câu + Q99 Từ khóa + Q100 Nhìn tranh (40p)',
    listening: tagSlice(UNIQUE_LISTENING_POOL, 0, 45, 'cbt1-l'),
    reading: tagSlice(UNIQUE_READING_POOL, 0, 45, 'cbt1-r'),
    writingOrder: tagSlice(UNIQUE_WRITING_POOL, 0, 8, 'cbt1-w'),
    q99Prompt: HSK5_ESSAY_PROMPTS[0],
    q100Prompt: HSK5_Q100_PICTURE_PROMPTS[0],
  },
  {
    id: 'cbt-official-2',
    title: 'Đề Thi Máy Chuẩn CTI #2 (100 câu · 115 phút · 0 trùng lặp)',
    subtitle: 'Bộ 100 câu hoàn toàn riêng biệt với Đề #1 · Khóa giờ 30p / 45p / 40p · Đủ Q99 & Q100',
    listening: tagSlice(UNIQUE_LISTENING_POOL, 45, 45, 'cbt2-l'),
    reading: tagSlice(UNIQUE_READING_POOL, 45, 45, 'cbt2-r'),
    writingOrder: tagSlice(UNIQUE_WRITING_POOL, 8, 8, 'cbt2-w'),
    q99Prompt: HSK5_ESSAY_PROMPTS[1] ?? HSK5_ESSAY_PROMPTS[0],
    q100Prompt: HSK5_Q100_PICTURE_PROMPTS[1],
  },
];

/**
 * Simple offline rubric grader for Q100 picture-based 80-char essay (0..100).
 */
export function gradePictureEssay(prompt: Hsk5PictureEssayPrompt, essay: string): {
  score: number;
  hanziCount: number;
  matchedVocab: string[];
  feedbackVi: string;
} {
  const clean = essay.trim();
  const hanziCount = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
  const matchedVocab = prompt.suggestedVocab.filter((w) => clean.includes(w));
  const punct = (clean.match(/[。！？；，]/g) || []).length;

  let score = 0;
  if (hanziCount >= prompt.targetMinChars) score += 55;
  else if (hanziCount >= 50) score += 38;
  else if (hanziCount >= 25) score += 22;
  else if (hanziCount >= 8) score += 10;

  score += Math.min(25, matchedVocab.length * 6);
  score += Math.min(20, punct * 4);
  score = Math.min(100, score);

  const feedbackVi =
    hanziCount < 40
      ? `Bài viết hơi ngắn (${hanziCount} chữ Hán). Đề thi thật Q100 cần khoảng 80 chữ để đạt điểm cao!`
      : score >= 80
        ? `Rất tốt (${hanziCount} chữ · dùng ${matchedVocab.length} từ gợi ý)! Mạch văn tự nhiên, chuẩn yêu cầu Q100.`
        : `Khá ổn (${hanziCount} chữ · dùng ${matchedVocab.length} từ gợi ý). Thử bổ sung liên từ và cảm xúc kết bài để lên 85+/100 nhé.`;

  return { score, hanziCount, matchedVocab, feedbackVi };
}
