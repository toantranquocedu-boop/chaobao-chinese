import { HSK5_MOCK_EXAMS, type Hsk5MockExam } from './hsk5MasteryData';
import { HSK5_REAL_EXAMS_A } from './hsk5RealExamsA';
import { HSK5_REAL_EXAMS_B } from './hsk5RealExamsB';

export const HSK5_REAL_MOCK_EXAMS: Hsk5MockExam[] = [
  ...HSK5_REAL_EXAMS_A,
  ...HSK5_REAL_EXAMS_B,
];

/**
 * All 12 HSK 5 Mock Exams (6 textbook-aligned 5上/5下 + 6 real-exam-grade H51001..H51006 format).
 * Keeps HSK5_MOCK_EXAMS untouched at 6 so legacy unit tests remain valid.
 */
export const ALL_HSK5_MOCK_EXAMS: Hsk5MockExam[] = [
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
