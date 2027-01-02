import type { UnitData } from '../types/learning';
import { HSK5_VOL2_STANDARD_UNITS_A } from './hsk5Vol2StandardUnitsA';
import { HSK5_VOL2_STANDARD_UNITS_B } from './hsk5Vol2StandardUnitsB';

/**
 * Complete official 《HSK 标准教程 5（下）》 (Giáo trình chuẩn HSK 5 - Tập 2)
 * 6 thematic units (第七单元..第十二单元) · 18 complete lessons (Bài 19–36) · 108 exam-grade exercises.
 */
export const HSK5_VOL2_STANDARD_UNITS: UnitData[] = [
  ...HSK5_VOL2_STANDARD_UNITS_A,
  ...HSK5_VOL2_STANDARD_UNITS_B,
];
