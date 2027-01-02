import { HSK5_MOCK_EXAMS, type Hsk5MockExam, type Hsk5MockQuestion } from './hsk5MasteryData';
import { HSK5_REAL_EXAMS_A } from './hsk5RealExamsA';
import { HSK5_REAL_EXAMS_B } from './hsk5RealExamsB';

export const HSK5_REAL_MOCK_EXAMS: Hsk5MockExam[] = [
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

/**
 * 3 Full-Length Marathon HSK 5 Mock Exams matching realistic exam pacing:
 *  - Full #1: 45 Qs · 60 min (15 Listening + 18 Reading + 12 Writing)
 *  - Full #2: 45 Qs · 60 min (15 Listening + 18 Reading + 12 Writing)
 *  - Full VIP: 90 Qs · 100 min (30 Listening + 36 Reading + 24 Writing — closest to real 100 Q / 120 min HSK 5)
 */
export const HSK5_FULL_LENGTH_EXAMS: Hsk5MockExam[] = [
  {
    id: 'h5-full-1',
    title: 'Đề Full HSK 5 · Tổng hợp #1 (60 phút)',
    subtitle: '45 câu đầy đủ 3 phần: 15 Nghe · 18 Đọc · 12 Viết · Chấm thang 300đ',
    durationMin: 60,
    xpReward: 420,
    questions: collectBySection(HSK5_REAL_EXAMS_A, 'f1'),
  },
  {
    id: 'h5-full-2',
    title: 'Đề Full HSK 5 · Tổng hợp #2 (60 phút)',
    subtitle: '45 câu đầy đủ 3 phần: 15 Nghe · 18 Đọc · 12 Viết · Chấm thang 300đ',
    durationMin: 60,
    xpReward: 420,
    questions: collectBySection(HSK5_REAL_EXAMS_B, 'f2'),
  },
  {
    id: 'h5-full-vip',
    title: '🏆 Đề Thi Thử Siêu Chuẩn Full (100 phút)',
    subtitle: '90 câu sát thi thật CTI (100 câu / 120p): 30 Nghe · 36 Đọc · 24 Viết',
    durationMin: 100,
    xpReward: 850,
    questions: collectBySection(HSK5_REAL_MOCK_EXAMS, 'fvip'),
  },
];

/**
 * All 15 HSK 5 Mock Exams (3 Full-Length 60–100 min + 6 real-exam style + 6 textbook 5上/5下).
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
