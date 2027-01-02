import hsk5HeroBanner from '../assets/images/hsk5_hero_banner.webp';
import hsk5ReadShadow from '../assets/images/hsk5_read_shadow.webp';
import hsk5ReadNature from '../assets/images/hsk5_read_nature.webp';
import hsk5ReadSmart from '../assets/images/hsk5_read_smart.webp';
import hsk5SceneBeijing from '../assets/images/hsk5_scene_beijing.webp';
import hsk5SceneGuilin from '../assets/images/hsk5_scene_guilin.webp';
import hsk5SceneShanghai from '../assets/images/hsk5_scene_shanghai.webp';
import hsk5SceneLijiang from '../assets/images/hsk5_scene_lijiang.webp';
import hsk5SceneDunhuang from '../assets/images/hsk5_scene_dunhuang.webp';
import hsk5SceneStudy from '../assets/images/hsk5_scene_study.webp';

export const HSK5_HERO_BANNER = hsk5HeroBanner;

/** 6 DISTINCT 16:9 WebP covers — 1 unique painting per HSK 5 reading passage */
export const HSK5_READING_IMAGES: Record<string, string> = {
  'h5r-1': hsk5SceneLijiang,
  'h5r-2': hsk5ReadShadow,
  'h5r-3': hsk5SceneGuilin,
  'h5r-4': hsk5SceneStudy,
  'h5r-5': hsk5ReadSmart,
  'h5r-6': hsk5ReadNature,
};

/** Scenic 16:9 mini-banner artwork for Trung tâm Tinh thông HSK 5 tabs */
export const HSK5_TAB_BANNERS: Record<string, string> = {
  synonyms: hsk5SceneStudy,
  writing: hsk5SceneLijiang,
  dictation: hsk5SceneGuilin,
  exams: hsk5SceneShanghai,
  challenge: hsk5SceneDunhuang,
  topics: hsk5SceneBeijing,
};

/** Tailored scenic banner art for all 22 HSK 5 units on Lộ trình */
const HSK5_UNIT_ART_MAP: Record<string, string> = {
  'hsk5-u1': hsk5HeroBanner,
  'hsk5-u2': hsk5SceneBeijing,
  'hsk5-u3': hsk5SceneDunhuang,
  'hsk5-u4': hsk5ReadSmart,
  'hsk5-u5': hsk5SceneShanghai,
  'hsk5-u6': hsk5ReadNature,
  'hsk5b-u7': hsk5ReadShadow,
  'hsk5b-u8': hsk5SceneStudy,
  'hsk5b-u9': hsk5SceneLijiang,
  'hsk5b-u10': hsk5SceneShanghai,
  'hsk5b-u11': hsk5SceneBeijing,
  'hsk5b-u12': hsk5SceneGuilin,
  'hsk5-u7': hsk5SceneShanghai,
  'hsk5-u8': hsk5SceneLijiang,
  'hsk5-u9': hsk5ReadNature,
  'hsk5-u10': hsk5SceneStudy,
  'hsk5-u11': hsk5ReadShadow,
  'hsk5-u12': hsk5ReadSmart,
  u17: hsk5ReadSmart,
  u18: hsk5SceneLijiang,
  u19: hsk5SceneDunhuang,
  u20: hsk5SceneGuilin,
};

export function getHsk5UnitImage(unitId: string): string | null {
  return HSK5_UNIT_ART_MAP[unitId] ?? null;
}

export function getHsk5SeriesTag(unitId: string): { label: string; tone: 'vol1' | 'vol2' | 'ext' | 'exp' } {
  if (/^hsk5-u[1-6]$/.test(unitId)) return { label: '5上 Chuẩn', tone: 'vol1' };
  if (/^hsk5b-u/.test(unitId)) return { label: '5下 Chuẩn', tone: 'vol2' };
  if (/^hsk5-u/.test(unitId)) return { label: 'Mở rộng', tone: 'ext' };
  return { label: 'Khám phá', tone: 'exp' };
}
