export type AllyGender = 'boy' | 'girl';

export interface RaidAllyTemplate {
  id: string;
  src: string;
  gender: AllyGender;
  color: string;
}

export interface RaidHeroMember {
  id: string;
  name: string;
  src: string;
  color: string;
  gender: AllyGender;
  orbitSlot: number;
  isLeader?: boolean;
  delayMs: number;
}

export const RAID_ALLIES_CATALOG: RaidAllyTemplate[] = [
  // Existing 6 sprites (4 boys + 2 girls)
  { id: 'hero-default', src: '/battle/cutouts/hero-default.webp', gender: 'boy', color: '#38bdf8' },
  { id: 'hero-tet', src: '/battle/cutouts/hero-tet.webp', gender: 'boy', color: '#f97316' },
  { id: 'hero-hanfu', src: '/battle/cutouts/hero-hanfu.webp', gender: 'boy', color: '#a78bfa' },
  { id: 'hero-imperial', src: '/battle/cutouts/hero-imperial.webp', gender: 'boy', color: '#f59e0b' },
  { id: 'ally-minh-anh', src: '/battle/cutouts/ally-minh-anh.webp', gender: 'girl', color: '#f472b6' },
  { id: 'ally-gia-han', src: '/battle/cutouts/ally-gia-han.webp', gender: 'girl', color: '#fbbf24' },

  // New 6 boys
  { id: 'ally-b1-sword', src: '/battle/cutouts/ally-b1-sword.webp', gender: 'boy', color: '#34d399' },
  { id: 'ally-b2-drum', src: '/battle/cutouts/ally-b2-drum.webp', gender: 'boy', color: '#60a5fa' },
  { id: 'ally-b3-scroll', src: '/battle/cutouts/ally-b3-scroll.webp', gender: 'boy', color: '#fbbf24' },
  { id: 'ally-b4-shield', src: '/battle/cutouts/ally-b4-shield.webp', gender: 'boy', color: '#10b981' },
  { id: 'ally-b5-bamboo', src: '/battle/cutouts/ally-b5-bamboo.webp', gender: 'boy', color: '#4ade80' },
  { id: 'ally-b6-fire', src: '/battle/cutouts/ally-b6-fire.webp', gender: 'boy', color: '#fb923c' },

  // New 8 girls
  { id: 'ally-g1-lantern', src: '/battle/cutouts/ally-g1-lantern.webp', gender: 'girl', color: '#f87171' },
  { id: 'ally-g2-ice', src: '/battle/cutouts/ally-g2-ice.webp', gender: 'girl', color: '#67e8f9' },
  { id: 'ally-g3-fan', src: '/battle/cutouts/ally-g3-fan.webp', gender: 'girl', color: '#f9a8d4' },
  { id: 'ally-g4-cat', src: '/battle/cutouts/ally-g4-cat.webp', gender: 'girl', color: '#c084fc' },
  { id: 'ally-g5-moon', src: '/battle/cutouts/ally-g5-moon.webp', gender: 'girl', color: '#fde047' },
  { id: 'ally-g6-tea', src: '/battle/cutouts/ally-g6-tea.webp', gender: 'girl', color: '#86efac' },
  { id: 'ally-g7-star', src: '/battle/cutouts/ally-g7-star.webp', gender: 'girl', color: '#818cf8' },
  { id: 'ally-g8-music', src: '/battle/cutouts/ally-g8-music.webp', gender: 'girl', color: '#fdba74' },
];

// 125+ unique Vietnamese boy names
export const BOY_NAMES: string[] = [
  'Bảo Nam', 'Tuấn Kiệt', 'Minh Khang', 'Gia Huy', 'Hoàng Quân',
  'Đức Anh', 'Nhật Minh', 'Anh Khoa', 'Hải Đăng', 'Quang Vinh',
  'Thiên Phúc', 'Trung Kiên', 'Hữu Nghĩa', 'Phúc Thịnh', 'Trọng Tấn',
  'Khánh Duy', 'Tấn Phát', 'Nam Phong', 'Thái Dương', 'Thanh Tùng',
  'Đình Phong', 'Quốc Bảo', 'Hùng Dũng', 'Việt Hoàng', 'Ngọc Sơn',
  'Xuân Trường', 'Tùng Lâm', 'Minh Trí', 'Gia Bảo', 'An Khang',
  'Tiến Đạt', 'Văn Khánh', 'Sơn Tùng', 'Hoài Nam', 'Chí Thanh',
  'Công Minh', 'Bình Minh', 'Phước Lộc', 'Kiên Cường', 'Mạnh Hùng',
  'Huy Hoàng', 'Đông Quân', 'Vũ Phong', 'Thành Đạt', 'Tuấn Tú',
  'Đăng Khoa', 'Bảo Long', 'Thế Anh', 'Trí Dũng', 'Xuân Bách',
  'Minh Đức', 'Quang Hải', 'Hải Nam', 'Thiện Nhân', 'Minh Triết',
  'Khải Hoàn', 'Nhật Tân', 'Bá Lâm', 'Trường An', 'Khang Huy',
  'Thái Sơn', 'Duy Anh', 'Hoàng Lâm', 'Hạo Nhiên', 'Phúc Nguyên',
  'Quang Minh', 'Tâm Anh', 'Minh Quân', 'Tuệ Minh', 'Nhật Huy',
  'Gia Lộc', 'Tấn Dũng', 'Hải Phong', 'Đức Mạnh', 'Thành Long',
  'Bảo An', 'Kim Long', 'Phát Đạt', 'An Phú', 'Minh Hiếu',
  'Đức Duy', 'Vĩnh Phúc', 'Tuấn Anh', 'Khang Nguyên', 'Hoàng Anh',
  'Lâm Phong', 'Trung Hiếu', 'Nhật Long', 'Hải Sơn', 'Gia Minh',
  'Thiên Ân', 'Đức Huy', 'Vũ Khang', 'Thành Nhân', 'Minh Tân',
  'Bửu Long', 'Quốc Huy', 'Thiên Bảo', 'Bảo Khánh', 'Đình Khôi',
  'Chí Dũng', 'Minh Nhật', 'Nam Khánh', 'Hoàng Nam', 'Phúc Khang',
  'Duy Khánh', 'Anh Quân', 'Gia Kiệt', 'Thanh Bình', 'Đông Hải',
  'Tùng Dương', 'Việt Anh', 'Quang Khải', 'Thái Bảo', 'Hữu Phúc',
  'Bình An', 'Nhật Anh', 'Khang An', 'Lâm Huy', 'Minh Hải',
  'Tiến Minh', 'Hải Bình', 'Phúc Lâm', 'Hoàng Phúc', 'Trọng Nhân',
];

// 125+ unique Vietnamese girl names
export const GIRL_NAMES: string[] = [
  'Minh Anh', 'Gia Hân', 'Bảo Ngọc', 'Khánh Linh', 'Ngọc Diệp',
  'Phương Anh', 'Thảo Nhi', 'Hà My', 'Tường Vy', 'Yến Nhi',
  'Thanh Trúc', 'Quỳnh Anh', 'Lan Anh', 'Bích Ngọc', 'Mỹ Duyên',
  'Tú Uyên', 'Ánh Dương', 'Diệu Linh', 'Cẩm Tú', 'Hồng Nhung',
  'Kim Ngân', 'Thu Hà', 'Hải Yến', 'Ngọc Ánh', 'Mai Chi',
  'Khả Hân', 'An Nhiên', 'Thiên Kim', 'Xuân Mai', 'Ngân Hà',
  'Thùy Dương', 'Bảo Trâm', 'Quỳnh Chi', 'Thục Quyên', 'Hương Giang',
  'Nhã Uyên', 'Trúc Linh', 'Thanh Hà', 'Ái Vy', 'Ngọc Hân',
  'Minh Châu', 'Thảo Vy', 'Hoài An', 'Gia Linh', 'Bảo Vy',
  'Tâm Đoan', 'Hạnh Nhi', 'Khánh Ngọc', 'Phương Linh', 'Diệp Chi',
  'Tú Anh', 'Lan Phương', 'Thu Thủy', 'Mỹ Linh', 'Ngọc Mai',
  'Hải Anh', 'Trà My', 'Kim Oanh', 'Yến Vy', 'Ánh Tuyết',
  'Thanh Mai', 'Bích Phương', 'Khánh Vy', 'Phương Thảo', 'Cát Tường',
  'Thúy An', 'Ngọc Trâm', 'Bảo Châu', 'Gia Nghi', 'Thiên Hương',
  'Mai Anh', 'Hồng Hạnh', 'Tường Lam', 'Diệu My', 'Quỳnh Như',
  'Ngân Khánh', 'Thảo Nguyên', 'Kim Chi', 'An Bình', 'Hạ Vy',
  'Nhật Hạ', 'Trâm Anh', 'Minh Thư', 'Phương Uyên', 'Thanh Vân',
  'Bảo Linh', 'Ngọc Lan', 'Uyên Nhi', 'Hải Linh', 'Ánh Ngọc',
  'Khả Ái', 'Đan Vy', 'Gia Nhu', 'Thủy Tiên', 'Thu Trang',
  'Tuyết Mai', 'Hoài Thương', 'Mỹ Tâm', 'Linh Đan', 'Ngọc Quyên',
  'Bảo Hân', 'Hồng Anh', 'Khánh An', 'Thanh Tâm', 'Diệp Anh',
  'Phương Nghi', 'Kim Anh', 'Nhã Trúc', 'Bích Trâm', 'Quỳnh Lam',
  'Tú Linh', 'Xuân Nhi', 'Ánh Linh', 'Thảo My', 'Ngọc Bích',
  'Hải My', 'Trúc Mai', 'Mai Linh', 'Bảo Quyên', 'Thùy Linh',
  'Khánh Hà', 'Gia Bình', 'Thanh Thảo', 'Mỹ Hạnh', 'An Chi',
];

export const TOTAL_SQUAD_NAMES = BOY_NAMES.length + GIRL_NAMES.length;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks 7 or 8 total heroes per battle:
 * - Always includes childName (center leader on orbitSlot 3)
 * - Fills the remaining 6 or 7 slots with unique sprites & unique gender-matched Vietnamese names
 */
export function pickRandomRaidSquad(
  childName: string,
  heroSrc: string,
  seed?: number
): RaidHeroMember[] {
  const rng = seed !== undefined ? mulberry32(seed) : Math.random;
  // Total 7 or 8 friends per battle (6 or 7 allies + leader)
  const allyCount = rng() < 0.5 ? 6 : 7;

  const candidates = RAID_ALLIES_CATALOG.filter((a) => a.src !== heroSrc);
  const pickedAllies = shuffleWithRng(candidates, rng).slice(0, allyCount);

  const boyPool = shuffleWithRng(BOY_NAMES, rng);
  const girlPool = shuffleWithRng(GIRL_NAMES, rng);
  const usedNames = new Set<string>([childName.trim().toLowerCase()]);
  let bIdx = 0;
  let gIdx = 0;

  const nextName = (gender: AllyGender): string => {
    const pool = gender === 'boy' ? boyPool : girlPool;
    while (true) {
      const idx = gender === 'boy' ? bIdx++ : gIdx++;
      const candidate = pool[idx % pool.length];
      const key = candidate.toLowerCase();
      if (!usedNames.has(key) || idx >= pool.length * 2) {
        usedNames.add(key);
        return candidate;
      }
    }
  };

  // Orbit slots: slot 3 is leader center foreground.
  // Outer/flanking slots: 0,1,2 (left/back-left) and 4,5,6,7 (right/back-right)
  const flankSlots = allyCount === 6 ? [0, 1, 2, 4, 5, 6] : [0, 1, 2, 4, 5, 6, 7];

  const allies: RaidHeroMember[] = pickedAllies.map((ally, i) => ({
    id: `${ally.id}-${i}`,
    name: nextName(ally.gender),
    src: ally.src,
    color: ally.color,
    gender: ally.gender,
    orbitSlot: flankSlots[i],
    delayMs: 30 + ((i * 27) % 120),
  }));

  const leader: RaidHeroMember = {
    id: 'leader',
    name: childName,
    src: heroSrc,
    color: '#38bdf8',
    gender: 'boy',
    orbitSlot: 3,
    isLeader: true,
    delayMs: 0,
  };

  return [...allies, leader].sort((a, b) => a.orbitSlot - b.orbitSlot);
}
