import type { VocabItem } from '../types/learning';
import { VOCAB_LIST, getVocabHskLevel } from '../data/vocab';

export type BattleHskFilter = 'all' | 2 | 3 | 4 | 5;
export type BattleQuestionKind =
  | 'zh-to-vi'
  | 'vi-to-zh'
  | 'cloze'
  | 'listen-to-vi'
  | 'listen-to-zh'
  | 'pinyin-to-vi'
  | 'hanzi-to-pinyin';
export type SkillId =
  | 'slash'
  | 'sakura'
  | 'ice'
  | 'shield'
  | 'thunder'
  | 'dragon'
  | 'starfall'
  | 'phoenix';

export type BossVfxKind =
  | 'boss-water'
  | 'boss-water-ult'
  | 'boss-fire'
  | 'boss-fire-ult'
  | 'boss-thunder'
  | 'boss-thunder-ult'
  | 'boss-shadow'
  | 'boss-shadow-ult';

export interface BossSkillDef {
  id: string;
  name: string;
  hanzi: string;
  isUltimate: boolean;
  damageMult: number;
  vfxKind: BossVfxKind;
  color: string;
}

export const BOSS_RAGE_MAX = 100;

export interface MonsterStage {
  id: string;
  name: string;
  hanziName: string;
  title: string;
  defaultHsk: 2 | 3 | 4 | 5;
  element: 'water' | 'fire' | 'earth' | 'shadow';
  accent: string;
  glow: string;
  imagePath: string;
  backdropPath: string;
  maxHp: number;
  attack: number;
  xpReward: number;
  coinReward: number;
  taunt: string;
  defeatLine: string;
  isBoss?: boolean;
}

export interface BattleSkill {
  id: SkillId;
  name: string;
  hanzi: string;
  description: string;
  energyCost: number;
  baseDamage: number;
  healAmount: number;
  shieldBlock: boolean;
  freezeSlow?: boolean;
  critBonus?: boolean;
  color: string;
  glow: string;
}

export interface BattleQuestion {
  id: string;
  kind: BattleQuestionKind;
  kindBadge: string;
  hskLevel: 1 | 2 | 3 | 4 | 5;
  promptLabel: string;
  promptMain: string;
  promptSub?: string;
  promptHint?: string;
  audioText?: string;
  showPromptAudio: boolean;
  target: VocabItem;
  options: Array<{
    id: string;
    primary: string;
    secondary?: string;
    isCorrect: boolean;
  }>;
}

export const HERO_MAX_HP = 100;
export const MAX_ENERGY = 100;
export const ENERGY_PER_CORRECT = 35;
export const DAILY_BATTLE_LIMIT = 2;
export const MONSTER_MAX_HITS = 10;

export interface DailyBattleState {
  dateKey: string;
  used: number;
  wins: number;
  lastMonsterId?: string;
}

export function getBattleTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyBattleStorageKey(childName: string): string {
  const safe = (childName || 'default').trim().toLowerCase().replace(/\s+/g, '-');
  return `chaobao-battle-daily-v1-${safe}`;
}

export function loadDailyBattleState(childName: string, dateKey = getBattleTodayKey()): DailyBattleState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { dateKey, used: 0, wins: 0 };
  }
  try {
    const raw = window.localStorage.getItem(getDailyBattleStorageKey(childName));
    if (!raw) return { dateKey, used: 0, wins: 0 };
    const parsed = JSON.parse(raw) as DailyBattleState;
    if (parsed.dateKey !== dateKey) return { dateKey, used: 0, wins: 0 };
    return {
      dateKey,
      used: Math.max(0, Math.min(DAILY_BATTLE_LIMIT, Number(parsed.used) || 0)),
      wins: Math.max(0, Number(parsed.wins) || 0),
      lastMonsterId: parsed.lastMonsterId,
    };
  } catch {
    return { dateKey, used: 0, wins: 0 };
  }
}

export function saveDailyBattleCompletion(
  childName: string,
  stageId: string,
  won: boolean,
  dateKey = getBattleTodayKey()
): DailyBattleState {
  const current = loadDailyBattleState(childName, dateKey);
  const next: DailyBattleState = {
    dateKey,
    used: Math.min(DAILY_BATTLE_LIMIT, current.used + 1),
    wins: current.wins + (won ? 1 : 0),
    lastMonsterId: stageId,
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(getDailyBattleStorageKey(childName), JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
  return next;
}

export const MONSTER_STAGES: MonsterStage[] = [
  {
    id: 'jade-slime',
    name: 'Ngọc Long Con',
    hanziName: '翠玉幼龙',
    title: 'Tiểu Thần Hồ Ngọc',
    defaultHsk: 2,
    element: 'water',
    accent: '#10b981',
    glow: 'rgba(16, 185, 129, 0.56)',
    imagePath: '/battle/monster-jade-slime.webp',
    backdropPath: '/battle/arena-enchanted.webp',
    maxHp: MONSTER_MAX_HITS,
    attack: 16,
    xpReward: 20,
    coinReward: 5,
    taunt: 'Đánh trúng 10 chiêu để hạ Ngọc Long Con!',
    defeatLine: 'Ái cha! Bé giỏi tiếng Trung quá đi!',
  },
  {
    id: 'fire-fox',
    name: 'Xích Viêm Hồ',
    hanziName: '赤炎狐',
    title: 'Hồ Ly Chín Đuôi',
    defaultHsk: 2,
    element: 'fire',
    accent: '#f97316',
    glow: 'rgba(249, 115, 22, 0.58)',
    imagePath: '/battle/monster-fire-fox.webp',
    backdropPath: '/battle/arena-enchanted.webp',
    maxHp: MONSTER_MAX_HITS,
    attack: 18,
    xpReward: 24,
    coinReward: 6,
    taunt: 'Đuôi lửa của ta nhanh lắm đó!',
    defeatLine: 'Chịu thua rồi! Tặng bé sao vàng này!',
  },
  {
    id: 'stone-golem',
    name: 'Kim Hạc Thần Sứ',
    hanziName: '金鹤神使',
    title: 'Hộ Vệ Cổ Điện',
    defaultHsk: 3,
    element: 'earth',
    accent: '#06b6d4',
    glow: 'rgba(56, 189, 248, 0.56)',
    imagePath: '/battle/monster-stone-golem.webp',
    backdropPath: '/battle/arena-enchanted.webp',
    maxHp: MONSTER_MAX_HITS,
    attack: 20,
    xpReward: 28,
    coinReward: 7,
    taunt: 'Cánh hạc gió thần không dễ chạm vào đâu!',
    defeatLine: 'Phong ấn cổ đã mở... Bé thật xuất sắc!',
  },
  {
    id: 'thunder-qilin',
    name: 'Lôi Điện Lân',
    hanziName: '雷电麟',
    title: 'Thần Thú Sấm Sét',
    defaultHsk: 3,
    element: 'earth',
    accent: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.6)',
    imagePath: '/battle/monster-thunder-qilin.webp',
    backdropPath: '/battle/arena-enchanted.webp',
    maxHp: MONSTER_MAX_HITS,
    attack: 22,
    xpReward: 32,
    coinReward: 8,
    taunt: 'Sấm sét Kỳ Lân thử thách phản xạ của bé!',
    defeatLine: 'Ầm vang thán phục! Bé quá siêu đẳng!',
  },
  {
    id: 'frost-tiger',
    name: 'Hàn Băng Hổ',
    hanziName: '寒冰虎',
    title: 'Bạch Hổ Bắc Cực',
    defaultHsk: 4,
    element: 'water',
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.6)',
    imagePath: '/battle/monster-frost-tiger.webp',
    backdropPath: '/battle/arena-enchanted.webp',
    maxHp: MONSTER_MAX_HITS,
    attack: 23,
    xpReward: 36,
    coinReward: 10,
    taunt: 'Gầm vang băng tuyết! Coi chừng trượt chân nhé!',
    defeatLine: 'Bạch Hổ khâm phục bản lĩnh của bé!',
  },
  {
    id: 'fire-phoenix',
    name: 'Hỏa Chu Tước',
    hanziName: '火朱雀',
    title: 'Phượng Hoàng Lửa',
    defaultHsk: 4,
    element: 'fire',
    accent: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.62)',
    imagePath: '/battle/monster-fire-phoenix.webp',
    backdropPath: '/battle/arena-enchanted.webp',
    maxHp: MONSTER_MAX_HITS,
    attack: 24,
    xpReward: 40,
    coinReward: 12,
    taunt: 'Đôi cánh phượng hoàng rực cháy chờ bé chinh phục!',
    defeatLine: 'Ánh sáng tri thức của bé sáng hơn cả lửa thiêng!',
  },
  {
    id: 'black-tortoise',
    name: 'Huyền Vũ Vương',
    hanziName: '玄武王',
    title: 'Cổ Thú Trấn Hải',
    defaultHsk: 5,
    element: 'water',
    accent: '#14b8a6',
    glow: 'rgba(20, 184, 166, 0.6)',
    imagePath: '/battle/monster-black-tortoise.webp',
    backdropPath: '/battle/arena-enchanted.webp',
    maxHp: MONSTER_MAX_HITS,
    attack: 25,
    xpReward: 46,
    coinReward: 14,
    taunt: 'Mai ngọc ngàn năm chỉ mở trước cao thủ thực thụ!',
    defeatLine: 'Huyền Vũ trao tặng bé ấn ký trí tuệ!',
    isBoss: true,
  },
  {
    id: 'shadow-dragon',
    name: 'Ám Diệm Thần Long',
    hanziName: '暗焰神龙',
    title: 'TRÙM CUỐI HOÀNG CUNG',
    defaultHsk: 5,
    element: 'shadow',
    accent: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.65)',
    imagePath: '/battle/monster-shadow-dragon.webp',
    backdropPath: '/battle/arena-enchanted.webp',
    maxHp: MONSTER_MAX_HITS,
    attack: 26,
    xpReward: 55,
    coinReward: 16,
    taunt: 'Dám tung đủ 10 chiêu hạ Thần Long hoàng cung sao?',
    defeatLine: 'Khôi Nguyên vô địch! Rồng thần xin bái phục!',
    isBoss: true,
  },
];

export const BATTLE_SKILLS: BattleSkill[] = [
  {
    id: 'slash',
    name: 'Kiếm Ánh Sáng',
    hanzi: '光剑斩',
    description: 'Song kiếm nhanh ổn định · Miễn phí',
    energyCost: 0,
    baseDamage: 42,
    healAmount: 0,
    shieldBlock: false,
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.72)',
  },
  {
    id: 'sakura',
    name: 'Kiếm Vũ Anh Đào',
    hanzi: '樱花剑舞',
    description: 'Cơn lốc hoa đào hồng · Hồi 8 HP',
    energyCost: 20,
    baseDamage: 50,
    healAmount: 8,
    shieldBlock: false,
    critBonus: true,
    color: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.75)',
  },
  {
    id: 'ice',
    name: 'Băng Tiễn Hàn Nguyệt',
    hanzi: '寒月冰箭',
    description: 'Đóng băng: giảm 30% đòn quái kế',
    energyCost: 25,
    baseDamage: 54,
    healAmount: 0,
    shieldBlock: false,
    freezeSlow: true,
    color: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.72)',
  },
  {
    id: 'shield',
    name: 'Khiên Ngọc Bích',
    hanzi: '玉盾术',
    description: 'Hồi 28 HP + chặn 75% đòn/đại chiêu',
    energyCost: 30,
    baseDamage: 24,
    healAmount: 28,
    shieldBlock: true,
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.72)',
  },
  {
    id: 'thunder',
    name: 'Lôi Đình Thiên Phạt',
    hanzi: '天罚雷霆',
    description: 'Sét giáng liên hoàn · Chí mạng cao',
    energyCost: 40,
    baseDamage: 76,
    healAmount: 0,
    shieldBlock: false,
    critBonus: true,
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.78)',
  },
  {
    id: 'dragon',
    name: 'Hỏa Long Trảm',
    hanzi: '火龙破',
    description: 'Cột lửa rồng thiêng · Chí mạng!',
    energyCost: 50,
    baseDamage: 94,
    healAmount: 0,
    shieldBlock: false,
    critBonus: true,
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.8)',
  },
  {
    id: 'starfall',
    name: 'Sao Băng Cửu Thiên',
    hanzi: '九天流星',
    description: 'Mưa sao băng bảy sắc · Hồi 14 HP',
    energyCost: 60,
    baseDamage: 106,
    healAmount: 14,
    shieldBlock: false,
    critBonus: true,
    color: '#6366f1',
    glow: 'rgba(99, 102, 241, 0.82)',
  },
  {
    id: 'phoenix',
    name: 'Phượng Hoàng Tái Sinh',
    hanzi: '凤凰涅槃',
    description: 'Siêu chiêu: Hồi 42 HP + hủy diệt!',
    energyCost: 70,
    baseDamage: 118,
    healAmount: 42,
    shieldBlock: false,
    critBonus: true,
    color: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.85)',
  },
];

export function getBossRageGain(stage: MonsterStage): number {
  return stage.isBoss ? 50 : 35;
}

export function getBossSkill(stage: MonsterStage, isUltimate: boolean): BossSkillDef {
  if (stage.element === 'water') {
    return isUltimate
      ? { id: 'water-ult', name: 'Thủy Triều Băng Phong', hanzi: '冰封海啸', isUltimate: true, damageMult: 1.75, vfxKind: 'boss-water-ult', color: '#38bdf8' }
      : { id: 'water-norm', name: 'Sóng Hàn Lưu', hanzi: '寒流波', isUltimate: false, damageMult: 1.0, vfxKind: 'boss-water', color: '#22d3ee' };
  }
  if (stage.element === 'fire') {
    return isUltimate
      ? { id: 'fire-ult', name: 'Địa Ngục Hỏa Vũ', hanzi: '地狱火雨', isUltimate: true, damageMult: 1.75, vfxKind: 'boss-fire-ult', color: '#f97316' }
      : { id: 'fire-norm', name: 'Hỏa Cầu Phệ Hồn', hanzi: '噬魂火球', isUltimate: false, damageMult: 1.0, vfxKind: 'boss-fire', color: '#fb923c' };
  }
  if (stage.element === 'earth') {
    return isUltimate
      ? { id: 'thunder-ult', name: 'Thiên Lôi Phán Quyết', hanzi: '天雷审判', isUltimate: true, damageMult: 1.8, vfxKind: 'boss-thunder-ult', color: '#c084fc' }
      : { id: 'thunder-norm', name: 'Cương Phong Lôi Kích', hanzi: '狂风雷击', isUltimate: false, damageMult: 1.0, vfxKind: 'boss-thunder', color: '#a855f7' };
  }
  return isUltimate
    ? { id: 'shadow-ult', name: 'Hủy Diệt Hắc Long', hanzi: '黑龙灭世', isUltimate: true, damageMult: 1.85, vfxKind: 'boss-shadow-ult', color: '#ef4444' }
    : { id: 'shadow-norm', name: 'Hắc Trảo Phá Không', hanzi: '暗影裂爪', isUltimate: false, damageMult: 1.0, vfxKind: 'boss-shadow', color: '#dc2626' };
}

export function getBattleVocabPool(level: BattleHskFilter): VocabItem[] {
  const clean = VOCAB_LIST.filter(
    (v) => v.hanzi && v.pinyin && v.meaning && getVocabHskLevel(v) >= 2
  );
  if (level === 'all') return clean;
  const filtered = clean.filter((v) => getVocabHskLevel(v) === level);
  return filtered.length >= 8 ? filtered : clean;
}

function shuffleArray<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const TONE_MAP: Record<string, string[]> = {
  ā: ['á', 'ǎ', 'à'],
  á: ['ā', 'ǎ', 'à'],
  ǎ: ['ā', 'á', 'à'],
  à: ['ā', 'á', 'ǎ'],
  ē: ['é', 'ě', 'è'],
  é: ['ē', 'ě', 'è'],
  ě: ['ē', 'é', 'è'],
  è: ['ē', 'é', 'ě'],
  ī: ['í', 'ǐ', 'ì'],
  í: ['ī', 'ǐ', 'ì'],
  ǐ: ['ī', 'í', 'ì'],
  ì: ['ī', 'í', 'ǐ'],
  ō: ['ó', 'ǒ', 'ò'],
  ó: ['ō', 'ǒ', 'ò'],
  ǒ: ['ō', 'ó', 'ò'],
  ò: ['ō', 'ó', 'ǒ'],
  ū: ['ú', 'ǔ', 'ù'],
  ú: ['ū', 'ǔ', 'ù'],
  ǔ: ['ū', 'ú', 'ù'],
  ù: ['ū', 'ú', 'ǔ'],
  ǖ: ['ǘ', 'ǚ', 'ǜ'],
  ǘ: ['ǖ', 'ǚ', 'ǜ'],
  ǚ: ['ǖ', 'ǘ', 'ǜ'],
  ǜ: ['ǖ', 'ǘ', 'ǚ'],
};

function makeToneTrapPinyin(pinyin: string, variantIdx: number): string | null {
  for (let i = 0; i < pinyin.length; i += 1) {
    const ch = pinyin[i];
    const alts = TONE_MAP[ch];
    if (alts && alts[variantIdx]) {
      return `${pinyin.slice(0, i)}${alts[variantIdx]}${pinyin.slice(i + 1)}`;
    }
  }
  return null;
}

function pickSmartDistractors(target: VocabItem, pool: VocabItem[]): VocabItem[] {
  const sameMeaning = new Set([target.meaning.trim().toLowerCase()]);
  const sameHanzi = new Set([target.hanzi.trim()]);
  const targetLen = target.hanzi.trim().length;
  const targetCat = (target.category ?? '').trim();

  // Score candidates: same category & same length first -> same length -> same category -> rest
  const ranked = shuffleArray(pool).sort((a, b) => {
    const score = (x: VocabItem) =>
      ((x.category ?? '').trim() === targetCat && targetCat ? 2 : 0) +
      (x.hanzi.trim().length === targetLen ? 2 : 0);
    return score(b) - score(a);
  });

  const out: VocabItem[] = [];
  for (const item of ranked) {
    if (out.length >= 3) break;
    if (
      item.id === target.id ||
      sameHanzi.has(item.hanzi.trim()) ||
      sameMeaning.has(item.meaning.trim().toLowerCase())
    ) {
      continue;
    }
    sameHanzi.add(item.hanzi.trim());
    sameMeaning.add(item.meaning.trim().toLowerCase());
    out.push(item);
  }
  return out;
}

export function generateBattleQuestion(
  level: BattleHskFilter,
  recentIds: Set<string>,
  turnNumber: number
): BattleQuestion {
  const pool = getBattleVocabPool(level);
  const candidates = pool.filter((v) => !recentIds.has(v.id));
  const usable = candidates.length > 0 ? candidates : pool;
  const target = usable[Math.floor(Math.random() * usable.length)];
  const distractors = pickSmartDistractors(target, pool);
  const hskLevel = getVocabHskLevel(target);

  const canCloze = Boolean(target.exampleHanzi && target.exampleHanzi.includes(target.hanzi));
  const rawKinds: BattleQuestionKind[] =
    hskLevel >= 5
      ? ['cloze', 'zh-to-vi', 'listen-to-zh', 'vi-to-zh', 'listen-to-vi', 'cloze']
      : hskLevel === 4
        ? ['zh-to-vi', 'cloze', 'hanzi-to-pinyin', 'listen-to-zh', 'vi-to-zh', 'listen-to-vi']
        : ['zh-to-vi', 'vi-to-zh', 'cloze', 'listen-to-vi', 'hanzi-to-pinyin', 'pinyin-to-vi', 'listen-to-zh'];

  let kind = rawKinds[turnNumber % rawKinds.length];
  if (kind === 'cloze' && !canCloze) kind = 'zh-to-vi';

  const allItems = shuffleArray([target, ...distractors]);

  if (kind === 'cloze' && target.exampleHanzi) {
    const blanked = target.exampleHanzi.replace(target.hanzi, '＿＿＿');
    return {
      id: `${target.id}-${turnNumber}-cloze`,
      kind,
      kindBadge: 'Điền câu',
      hskLevel,
      promptLabel: `HSK ${hskLevel} · Chọn từ điền đúng vào chỗ trống`,
      promptMain: blanked,
      promptSub: hskLevel <= 3 && target.exampleMeaning ? `Gợi ý: ${target.exampleMeaning}` : undefined,
      promptHint: hskLevel >= 4 ? `Chủ đề: ${target.category ?? `HSK ${hskLevel}`}` : undefined,
      audioText: undefined,
      showPromptAudio: false,
      target,
      options: allItems.map((it) => ({
        id: it.id,
        primary: it.hanzi,
        secondary: hskLevel <= 2 ? it.pinyin : undefined,
        isCorrect: it.id === target.id,
      })),
    };
  }

  if (kind === 'hanzi-to-pinyin') {
    const toneOptions: Array<{ id: string; primary: string; secondary?: string; isCorrect: boolean }> = [
      { id: `${target.id}-ok`, primary: target.pinyin, secondary: target.meaning, isCorrect: true },
    ];
    const usedPy = new Set([target.pinyin.trim().toLowerCase()]);
    for (let v = 0; v < 3; v += 1) {
      const trap = makeToneTrapPinyin(target.pinyin, v);
      if (trap && !usedPy.has(trap.trim().toLowerCase())) {
        usedPy.add(trap.trim().toLowerCase());
        toneOptions.push({ id: `${target.id}-trap-${v}`, primary: trap, isCorrect: false });
      }
    }
    for (const d of distractors) {
      if (toneOptions.length >= 4) break;
      if (!usedPy.has(d.pinyin.trim().toLowerCase())) {
        usedPy.add(d.pinyin.trim().toLowerCase());
        toneOptions.push({ id: d.id, primary: d.pinyin, isCorrect: false });
      }
    }
    return {
      id: `${target.id}-${turnNumber}-h2p`,
      kind,
      kindBadge: 'Thanh điệu',
      hskLevel,
      promptLabel: `HSK ${hskLevel} · Chọn Pinyin & thanh điệu chuẩn`,
      promptMain: target.hanzi,
      promptSub: target.category ? `Chủ đề: ${target.category}` : undefined,
      audioText: undefined,
      showPromptAudio: false,
      target,
      options: shuffleArray(toneOptions.slice(0, 4)).map((opt) => ({
        id: opt.id,
        primary: opt.primary,
        isCorrect: opt.isCorrect,
      })),
    };
  }

  if (kind === 'vi-to-zh') {
    return {
      id: `${target.id}-${turnNumber}-v2z`,
      kind,
      kindBadge: 'Chọn Hán tự',
      hskLevel,
      promptLabel: `HSK ${hskLevel} · Chọn chữ Hán đúng để tung chiêu`,
      promptMain: target.meaning,
      promptSub: target.category ? `Chủ đề: ${target.category}` : undefined,
      audioText: undefined,
      showPromptAudio: false,
      target,
      options: allItems.map((it) => ({
        id: it.id,
        primary: it.hanzi,
        secondary: hskLevel <= 3 ? it.pinyin : undefined,
        isCorrect: it.id === target.id,
      })),
    };
  }

  if (kind === 'listen-to-zh') {
    return {
      id: `${target.id}-${turnNumber}-l2z`,
      kind,
      kindBadge: 'Nghe chọn chữ',
      hskLevel,
      promptLabel: `HSK ${hskLevel} · Nghe phát âm rồi chọn chữ Hán đúng`,
      promptMain: '🎧 Nghe âm & bắt đúng chữ Hán',
      promptSub: 'Rèn tai nghe + nhận diện mặt chữ!',
      audioText: target.hanzi,
      showPromptAudio: true,
      target,
      options: allItems.map((it) => ({
        id: it.id,
        primary: it.hanzi,
        secondary: undefined,
        isCorrect: it.id === target.id,
      })),
    };
  }

  if (kind === 'listen-to-vi') {
    return {
      id: `${target.id}-${turnNumber}-l2v`,
      kind,
      kindBadge: 'Nghe hiểu',
      hskLevel,
      promptLabel: `HSK ${hskLevel} · Nghe phát âm rồi chọn nghĩa đúng`,
      promptMain: '🎧 Bấm loa để nghe lại',
      promptSub: 'Nhận diện âm chuẩn để nạp chiêu!',
      audioText: target.hanzi,
      showPromptAudio: true,
      target,
      options: allItems.map((it) => ({
        id: it.id,
        primary: it.meaning,
        secondary: undefined,
        isCorrect: it.id === target.id,
      })),
    };
  }

  if (kind === 'pinyin-to-vi') {
    return {
      id: `${target.id}-${turnNumber}-p2v`,
      kind,
      kindBadge: 'Đọc Pinyin',
      hskLevel,
      promptLabel: `HSK ${hskLevel} · Đọc Pinyin chọn nghĩa tiếng Việt`,
      promptMain: target.pinyin,
      promptSub: target.category ? `Chủ đề: ${target.category}` : undefined,
      audioText: undefined,
      showPromptAudio: false,
      target,
      options: allItems.map((it) => ({
        id: it.id,
        primary: it.meaning,
        secondary: undefined,
        isCorrect: it.id === target.id,
      })),
    };
  }

  return {
    id: `${target.id}-${turnNumber}-z2v`,
    kind,
    kindBadge: 'Đọc hiểu',
    hskLevel,
    promptLabel: `HSK ${hskLevel} · Nghĩa đúng của từ này là gì?`,
    promptMain: target.hanzi,
    promptSub: hskLevel >= 4 ? target.category : target.pinyin,
    promptHint: hskLevel >= 4 && target.exampleHanzi ? target.exampleHanzi : undefined,
    audioText: target.hanzi,
    showPromptAudio: hskLevel <= 3,
    target,
    options: allItems.map((it) => ({
      id: it.id,
      primary: it.meaning,
      secondary: undefined,
      isCorrect: it.id === target.id,
    })),
  };
}

export function calculateSkillDamage(
  skill: BattleSkill,
  combo: number
): { damage: number; isCrit: boolean } {
  if (skill.baseDamage <= 0) return { damage: 0, isCrit: false };
  const comboMult = 1 + Math.min(combo, 5) * 0.14;
  const isCrit = Boolean(skill.critBonus) || combo >= 3;
  const critMult =
    skill.id === 'phoenix'
      ? 1.25
      : skill.id === 'dragon'
        ? 1.2
        : skill.id === 'thunder'
          ? 1.18
          : isCrit
            ? 1.25
            : 1;
  return {
    damage: Math.round(skill.baseDamage * comboMult * critMult),
    isCrit,
  };
}

export function calculateMonsterAttackDamage(
  stage: MonsterStage,
  hasShield: boolean,
  isFrozen = false,
  isUltimate = false
): { damage: number; blocked: boolean; slowed: boolean; isUltimate: boolean } {
  const ultMult = isUltimate ? getBossSkill(stage, true).damageMult : 1;
  const raw = stage.attack * ultMult;
  const base = isFrozen ? Math.round(raw * 0.7) : Math.round(raw);
  if (hasShield) {
    return {
      damage: Math.max(4, Math.round(base * 0.25)),
      blocked: true,
      slowed: isFrozen,
      isUltimate,
    };
  }
  return { damage: base, blocked: false, slowed: isFrozen, isUltimate };
}

export function computeBattleRewards(
  stage: MonsterStage,
  won: boolean,
  correctCount: number,
  maxCombo: number
): { xp: number; coins: number } {
  if (won) {
    return {
      xp: stage.xpReward + Math.min(10, maxCombo * 2),
      coins: stage.coinReward + Math.min(3, Math.floor(maxCombo / 2)),
    };
  }
  return {
    xp: Math.max(3, Math.min(8, correctCount * 2)),
    coins: Math.max(1, Math.min(2, Math.floor(correctCount / 2))),
  };
}

export type BossChestRollResult =
  | { kind: 'card'; rarity: 'SSR' | 'SR' | 'R'; bonusCoins: number }
  | { kind: 'train'; bonusCoins: number }
  | { kind: 'piece'; bonusCoins: number }
  | { kind: 'coins'; bonusCoins: number };

/**
 * Balanced random treasure chest rolled whenever the player defeats a boss.
 * 5% SSR card · 10% Rare 3D Train Skin · 18% SR card · 27% R card · 20% piece · 15% +22 Xu · 5% +48 Xu jackpot
 */
export function rollBossVictoryChest(rng: number = Math.random()): BossChestRollResult {
  const r = Math.max(0, Math.min(0.9999, rng));
  if (r < 0.05) return { kind: 'card', rarity: 'SSR', bonusCoins: 10 };
  if (r < 0.15) return { kind: 'train', bonusCoins: 8 };
  if (r < 0.33) return { kind: 'card', rarity: 'SR', bonusCoins: 6 };
  if (r < 0.60) return { kind: 'card', rarity: 'R', bonusCoins: 4 };
  if (r < 0.80) return { kind: 'piece', bonusCoins: 4 };
  if (r < 0.95) return { kind: 'coins', bonusCoins: 22 };
  return { kind: 'coins', bonusCoins: 48 };
}
