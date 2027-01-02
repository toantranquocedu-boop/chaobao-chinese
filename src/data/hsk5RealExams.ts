import { HSK5_MOCK_EXAMS, type Hsk5MockExam, type Hsk5MockQuestion } from './hsk5MasteryData';
import { HSK5_REAL_EXAMS_A } from './hsk5RealExamsA';
import { HSK5_REAL_EXAMS_B } from './hsk5RealExamsB';
import { HSK5_REAL_EXAM_7 } from './hsk5RealExamsC';
import { HSK5_REAL_EXAM_8 } from './hsk5RealExamsD';

export const HSK5_REAL_MOCK_EXAMS: Hsk5MockExam[] = [
  HSK5_REAL_EXAM_7,
  HSK5_REAL_EXAM_8,
  ...HSK5_REAL_EXAMS_A,
  ...HSK5_REAL_EXAMS_B,
];

function collectBySection(exams: Hsk5MockExam[], prefix: string): Hsk5MockQuestion[] {
  const listening: Hsk5MockQuestion[] = [];
  const reading: Hsk5MockQuestion[] = [];
  const writing: Hsk5MockQuestion[] = [];
  for (const exam of exams) {
    for (const q of exam.questions) {
      const cloned: Hsk5MockQuestion = { ...q, id: `${prefix}-${q.id}` };
      if (q.section === 'listening') listening.push(cloned);
      else if (q.section === 'reading') reading.push(cloned);
      else writing.push(cloned);
    }
  }
  return [...listening, ...reading, ...writing];
}

function buildExact100Exam(
  primary: Hsk5MockExam[],
  secondary: Hsk5MockExam[],
  prefix: string,
  targetListening: number,
  targetReading: number,
  targetWriting: number
): Hsk5MockQuestion[] {
  const pick = (pool: Hsk5MockExam[], sec: 'listening' | 'reading' | 'writing', seenText: Set<string>) => {
    const out: Hsk5MockQuestion[] = [];
    for (const e of pool) {
      for (const q of e.questions) {
        if (q.section !== sec) continue;
        const sig = `${q.audioHanzi ?? ''}|${q.passageHanzi ?? ''}|${q.targetSentence ?? ''}|${q.promptVi}`;
        if (seenText.has(sig)) continue;
        seenText.add(sig);
        out.push({ ...q, id: `${prefix}-${q.id}` });
      }
    }
    return out;
  };
  const seenL = new Set<string>();
  const seenR = new Set<string>();
  const seenW = new Set<string>();
  const allL = [...pick(primary, 'listening', seenL), ...pick(secondary, 'listening', seenL)];
  const allR = [...pick(primary, 'reading', seenR), ...pick(secondary, 'reading', seenR)];
  const allW = [...pick(primary, 'writing', seenW), ...pick(secondary, 'writing', seenW)];
  return [
    ...allL.slice(0, targetListening),
    ...allR.slice(0, targetReading),
    ...allW.slice(0, targetWriting),
  ];
}

/**
 * 5 Full-Length Marathon HSK 5 Mock Exams matching realistic CTI exam pacing:
 *  - Full #1 (60 min / 45 Qs)
 *  - Full #2 (60 min / 45 Qs)
 *  - Full #3 (80 min / 60 brand-new H51111 + H51220 Qs)
 *  - Full #4 CTI 100 Qs / 120 min (38 Listening + 42 Reading + 20 Writing)
 *  - Full #5 CTI 100 Qs / 120 min (38 Listening + 42 Reading + 20 Writing — H51111/H51220 lead)
 */
export const HSK5_FULL_LENGTH_EXAMS: Hsk5MockExam[] = [
  {
    id: 'h5-full-100a',
    title: '🏆 Đề Full Chuẩn Thi Thật HSK 5 #1 (100 câu · 120p)',
    subtitle: 'Đúng chuẩn thời lượng CTI (120 phút): 38 Nghe · 42 Đọc · 20 Viết · Thang 300đ',
    durationMin: 120,
    xpReward: 1000,
    questions: buildExact100Exam(
      [...HSK5_REAL_EXAMS_A, ...HSK5_REAL_EXAMS_B],
      [HSK5_REAL_EXAM_7, HSK5_REAL_EXAM_8, ...HSK5_MOCK_EXAMS],
      'f100a',
      38,
      42,
      20
    ),
  },
  {
    id: 'h5-full-100b',
    title: '🔥 Đề Full Chuẩn Thi Thật HSK 5 #2 (100 câu · 120p)',
    subtitle: 'Ưu tiên bộ câu mới H51111 & H51220 (120 phút): 38 Nghe · 42 Đọc · 20 Viết',
    durationMin: 120,
    xpReward: 1000,
    questions: buildExact100Exam(
      [HSK5_REAL_EXAM_7, HSK5_REAL_EXAM_8, ...HSK5_MOCK_EXAMS],
      [...HSK5_REAL_EXAMS_B, ...HSK5_REAL_EXAMS_A],
      'f100b',
      38,
      42,
      20
    ),
  },
  {
    id: 'h5-full-3',
    title: 'Đề Full HSK 5 · H51111 + H51220 (60 câu · 80p)',
    subtitle: 'Toàn bộ 60 câu mới: 24 Nghe · 24 Đọc · 12 Viết · Chấm thang 300đ',
    durationMin: 80,
    xpReward: 620,
    questions: collectBySection([HSK5_REAL_EXAM_7, HSK5_REAL_EXAM_8], 'f3'),
  },
  {
    id: 'h5-full-1',
    title: 'Đề Full HSK 5 · Tổng hợp #1 (45 câu · 60p)',
    subtitle: '45 câu đầy đủ 3 phần: 15 Nghe · 18 Đọc · 12 Viết · Chấm thang 300đ',
    durationMin: 60,
    xpReward: 420,
    questions: collectBySection(HSK5_REAL_EXAMS_A, 'f1'),
  },
  {
    id: 'h5-full-2',
    title: 'Đề Full HSK 5 · Tổng hợp #2 (45 câu · 60p)',
    subtitle: '45 câu đầy đủ 3 phần: 15 Nghe · 18 Đọc · 12 Viết · Chấm thang 300đ',
    durationMin: 60,
    xpReward: 420,
    questions: collectBySection(HSK5_REAL_EXAMS_B, 'f2'),
  },
];

/**
 * All 19 HSK 5 Mock Exams (5 Full-Length 60–120 min + 8 real-exam style + 6 textbook 5上/5下).
 * Keeps HSK5_MOCK_EXAMS untouched at 6 so legacy unit tests remain valid.
 */
export const ALL_HSK5_MOCK_EXAMS: Hsk5MockExam[] = [
  ...HSK5_FULL_LENGTH_EXAMS,
  ...HSK5_REAL_MOCK_EXAMS,
  ...HSK5_MOCK_EXAMS,
];

export interface Hsk5OfficialSource {
  name: string;
  descVi: string;
  url: string;
}

export const HSK5_OFFICIAL_SOURCES: Hsk5OfficialSource[] = [
  {
    name: 'ChineseTest.cn (CTI Chính thức)',
    descVi: 'Đề mẫu gốc & file MP3 từ đơn vị tổ chức thi HSK toàn cầu (Trung tâm 资源中心).',
    url: 'https://www.chinesetest.cn',
  },
  {
    name: 'HSK Mock (hskmock.com)',
    descVi: 'Môi trường thi thử HSK 5 mô phỏng giao diện thi máy chính thức.',
    url: 'https://www.hskmock.com',
  },
  {
    name: 'Panda Chinese',
    descVi: 'Kho tải trọn bộ PDF & MP3 đề thi thật H51111, H51220, H51328 miễn phí.',
    url: 'https://pandachinese.online',
  },
  {
    name: 'Cchatty Archive',
    descVi: 'Thư viện PDF + MP3 các đề HSK 5 cũ (H51004, H51006, H51219).',
    url: 'https://www.cchatty.com',
  },
  {
    name: 'Faust Academy',
    descVi: 'Đề thi thử HSK 5 bản in PDF chia đúng thời gian chuẩn từng phần.',
    url: 'https://faustacademy.com',
  },
  {
    name: 'Mandarin Bean',
    descVi: 'Kho đề luyện tập HSK & bài đọc phân cấp trực tuyến miễn phí.',
    url: 'https://mandarinbean.com',
  },
];

export interface Hsk5ScaledScore {
  listeningRaw: number;
  listeningTotal: number;
  listeningPts: number; // 0..100
  readingRaw: number;
  readingTotal: number;
  readingPts: number; // 0..100
  writingRaw: number;
  writingTotal: number;
  writingPts: number; // 0..100
  totalPts: number; // 0..300
  passed: boolean; // >= 180
  rankVi: string;
}

export function computeHsk5OfficialScore(
  exam: Hsk5MockExam,
  isCorrectFn: (q: Hsk5MockExam['questions'][number]) => boolean
): Hsk5ScaledScore {
  let lRaw = 0, lTot = 0;
  let rRaw = 0, rTot = 0;
  let wRaw = 0, wTot = 0;
  for (const q of exam.questions) {
    const ok = isCorrectFn(q);
    if (q.section === 'listening') { lTot += 1; if (ok) lRaw += 1; }
    else if (q.section === 'reading') { rTot += 1; if (ok) rRaw += 1; }
    else { wTot += 1; if (ok) wRaw += 1; }
  }
  const listeningPts = lTot > 0 ? Math.round((lRaw / lTot) * 100) : 0;
  const readingPts = rTot > 0 ? Math.round((rRaw / rTot) * 100) : 0;
  const writingPts = wTot > 0 ? Math.round((wRaw / wTot) * 100) : 0;
  const totalPts = listeningPts + readingPts + writingPts;
  const passed = totalPts >= 180;
  const rankVi =
    totalPts >= 270
      ? 'Xuất sắc (Top 5%)'
      : totalPts >= 240
        ? 'Giỏi (Vững HSK 5)'
        : totalPts >= 210
          ? 'Khá (An toàn thi thật)'
          : passed
            ? 'Đạt chuẩn HSK 5'
            : 'Chưa đạt · Cần ôn thêm';
  return {
    listeningRaw: lRaw,
    listeningTotal: lTot,
    listeningPts,
    readingRaw: rRaw,
    readingTotal: rTot,
    readingPts,
    writingRaw: wRaw,
    writingTotal: wTot,
    writingPts,
    totalPts,
    passed,
    rankVi,
  };
}
