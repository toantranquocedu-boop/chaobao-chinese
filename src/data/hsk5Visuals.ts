import hsk5HeroBanner from '../assets/images/hsk5_hero_banner.webp';
import hsk5ReadShadow from '../assets/images/hsk5_read_shadow.webp';
import hsk5ReadNature from '../assets/images/hsk5_read_nature.webp';
import hsk5ReadSmart from '../assets/images/hsk5_read_smart.webp';
import hsk5StudyDesk from '../assets/images/hsk5_q100_study.jpg';
import lanternMarket from '../assets/images/backdrop_lantern_market_1798712682106.jpg';
import bambooMoon from '../assets/images/backdrop_bamboo_moon_1798712679778.jpg';

export const HSK5_HERO_BANNER = hsk5HeroBanner;

export const HSK5_READING_IMAGES: Record<string, string> = {
  'h5r-1': lanternMarket,
  'h5r-2': hsk5ReadShadow,
  'h5r-3': bambooMoon,
  'h5r-4': hsk5StudyDesk,
  'h5r-5': hsk5ReadSmart,
  'h5r-6': hsk5ReadNature,
};

const HSK5_UNIT_ART_MAP: Record<string, string> = {
  'hsk5-u1': hsk5HeroBanner,
  'hsk5-u2': hsk5ReadShadow,
  'hsk5-u3': lanternMarket,
  'hsk5-u4': hsk5ReadSmart,
  'hsk5-u5': bambooMoon,
  'hsk5-u6': hsk5ReadNature,
  'hsk5b-u7': hsk5ReadShadow,
  'hsk5b-u8': hsk5StudyDesk,
  'hsk5b-u9': bambooMoon,
  'hsk5b-u10': hsk5ReadSmart,
  'hsk5b-u11': lanternMarket,
  'hsk5b-u12': hsk5ReadNature,
  'hsk5-u7': hsk5StudyDesk,
  'hsk5-u8': bambooMoon,
  'hsk5-u9': hsk5ReadNature,
  'hsk5-u10': hsk5ReadSmart,
  'hsk5-u11': hsk5ReadShadow,
  'hsk5-u12': hsk5ReadSmart,
  u17: hsk5ReadSmart,
  u18: lanternMarket,
  u19: hsk5ReadShadow,
  u20: hsk5HeroBanner,
};

export function getHsk5UnitImage(unitId: string): string | null {
  return HSK5_UNIT_ART_MAP[unitId] ?? null;
}
