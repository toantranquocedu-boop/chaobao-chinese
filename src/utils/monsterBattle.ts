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
export type SkillId = 'slash' | 'ice' | 'shield' | 'thunder' | 'dragon' | 'phoenix';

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

export const MONSTER_STAGES: MonsterStage[] = [
  {
    id: 'jade-slime',
    name: 'Ngọc Long Con',
    hanziName: '翠玉幼龙',
    title: 'HSK 2 · Hồ Ngọc',
    defaultHsk: 2,
    element: 'water',
    accent: '#10b981',
    glow: 'rgba(16, 185, 129, 0.52)',
    imagePath: '/battle/monster-jade-slime.webp',
    backdropPath: '/shop/backdrop-bamboo-moon.jpg',
    maxHp: 110,
    attack: 14,
    xpReward: 25,
    coinReward: 15,
    taunt: 'Thử xem bé nắm chắc từ vựng HSK 2 chưa nào!',
    defeatLine: 'Ái cha! Bé giỏi HSK 2 quá đi!',
  },
  {
    id: 'fire-fox',
    name: 'Xích Viêm Hồ',
    hanziName: '赤炎狐',
    title: 'HSK 3 · Đèn Lồng',
    defaultHsk: 3,
    element: 'fire',
    accent: '#f97316',
    glow: 'rgba(249, 115, 22, 0.56)',
    imagePath: '/battle/monster-fire-fox.webp',
    backdropPath: '/shop/backdrop-lantern-market.jpg',
    maxHp: 150,
    attack: 18,
    xpReward: 35,
    coinReward: 22,
    taunt: 'Đuôi lửa HSK 3 của ta nhanh lắm đó!',
    defeatLine: 'Chịu thua rồi! Tặng bé sao vàng HSK 3!',
  },
  {
    id: 'stone-golem',
    name: 'Kim Hạc Thần Sứ',
    hanziName: '金鹤神使',
    title: 'HSK 4 · Cổ Điện',
    defaultHsk: 4,
    element: 'earth',
    accent: '#06b6d4',
    glow: 'rgba(56, 189, 248, 0.54)',
    imagePath: '/battle/monster-stone-golem.webp',
    backdropPath: '/shop/backdrop-palace-terrace.jpg',
    maxHp: 195,
    attack: 22,
    xpReward: 48,
    coinReward: 30,
    taunt: 'Cánh hạc HSK 4 không dễ chạm vào đâu!',
    defeatLine: 'Phong ấn HSK 4 đã mở... Bé thật xuất sắc!',
  },
  {
    id: 'shadow-dragon',
    name: 'Ám Diệm Thần Long',
    hanziName: '暗焰神龙',
    title: 'HSK 5 · TRÙM CUỐI',
    defaultHsk: 5,
    element: 'shadow',
    accent: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.6)',
    imagePath: '/battle/monster-shadow-dragon.webp',
    backdropPath: '/shop/backdrop-palace-terrace.jpg',
    maxHp: 260,
    attack: 26,
    xpReward: 85,
    coinReward: 55,
    taunt: 'Dám thách đấu Thần Long trình độ HSK 5 sao?',
    defeatLine: 'Khôi Nguyên vô địch HSK 5! Rồng thần xin bái phục!',
    isBoss: true,
  },
];

export const BATTLE_SKILLS: BattleSkill[] = [
  {
    id: 'slash',
    name: 'Kiếm Ánh Sáng',
    hanzi: '光剑斩',
    description: 'Đòn nhanh ổn định · Không tốn NL',
    energyCost: 0,
    baseDamage: 42,
    healAmount: 0,
    shieldBlock: false,
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.65)',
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
    glow: 'rgba(6, 182, 212, 0.65)',
  },
  {
    id: 'shield',
    name: 'Khiên Ngọc Bích',
    hanzi: '玉盾术',
    description: 'Hồi 26 HP + chặn 75% đòn quái kế',
    energyCost: 30,
    baseDamage: 24,
    healAmount: 26,
    shieldBlock: true,
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.62)',
  },
  {
    id: 'thunder',
    name: 'Lôi Đình Thiên Phạt',
    hanzi: '天罚雷霆',
    description: 'Sét giáng cực mạnh · Chí mạng cao',
    energyCost: 40,
    baseDamage: 76,
    healAmount: 0,
    shieldBlock: false,
    critBonus: true,
    color: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.68)',
  },
  {
    id: 'dragon',
    name: 'Hỏa Long Trảm',
    hanzi: '火龙破',
    description: 'Tuyệt chiêu lửa rồng · Chí mạng!',
    energyCost: 50,
    baseDamage: 94,
    healAmount: 0,
    shieldBlock: false,
    critBonus: true,
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.72)',
  },
  {
    id: 'phoenix',
    name: 'Phượng Hoàng Tái Sinh',
    hanzi: '凤凰涅槃',
    description: 'Siêu chiêu: Hồi 40 HP + hủy diệt!',
    energyCost: 65,
    baseDamage: 112,
    healAmount: 40,
    shieldBlock: false,
    critBonus: true,
    color: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.72)',
  },
];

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
  isFrozen = false
): { damage: number; blocked: boolean; slowed: boolean } {
  const base = isFrozen ? Math.round(stage.attack * 0.7) : stage.attack;
  if (hasShield) {
    return {
      damage: Math.max(3, Math.round(base * 0.25)),
      blocked: true,
      slowed: isFrozen,
    };
  }
  return { damage: base, blocked: false, slowed: isFrozen };
}

export function computeBattleRewards(
  stage: MonsterStage,
  won: boolean,
  correctCount: number,
  maxCombo: number
): { xp: number; coins: number } {
  if (won) {
    return {
      xp: stage.xpReward + Math.min(20, maxCombo * 3),
      coins: stage.coinReward + Math.min(15, maxCombo * 2),
    };
  }
  return {
    xp: Math.max(5, correctCount * 4),
    coins: Math.max(2, correctCount * 2),
  };
}
