import type { VocabItem } from '../types/learning';
import { VOCAB_LIST, getVocabHskLevel } from '../data/vocab';

export type BattleHskFilter = 'all' | 2 | 3 | 4 | 5;
export type BattleQuestionKind = 'zh-to-vi' | 'vi-to-zh' | 'listen-to-vi' | 'pinyin-to-vi';
export type SkillId = 'slash' | 'dragon' | 'shield';

export interface MonsterStage {
  id: string;
  name: string;
  hanziName: string;
  title: string;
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
  color: string;
  glow: string;
}

export interface BattleQuestion {
  id: string;
  kind: BattleQuestionKind;
  promptLabel: string;
  promptMain: string;
  promptSub?: string;
  audioText?: string;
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
    title: 'Tiểu Thần Hồ Ngọc',
    element: 'water',
    accent: '#10b981',
    glow: 'rgba(16, 185, 129, 0.52)',
    imagePath: '/battle/monster-jade-slime.webp',
    backdropPath: '/shop/backdrop-bamboo-moon.jpg',
    maxHp: 110,
    attack: 14,
    xpReward: 25,
    coinReward: 15,
    taunt: 'Thử xem bé đọc chuẩn từ vựng không nào!',
    defeatLine: 'Ái cha! Bé giỏi tiếng Trung quá đi!',
  },
  {
    id: 'fire-fox',
    name: 'Xích Viêm Hồ',
    hanziName: '赤炎狐',
    title: 'Hồ Ly Đèn Lồng',
    element: 'fire',
    accent: '#f97316',
    glow: 'rgba(249, 115, 22, 0.56)',
    imagePath: '/battle/monster-fire-fox.webp',
    backdropPath: '/shop/backdrop-lantern-market.jpg',
    maxHp: 150,
    attack: 18,
    xpReward: 35,
    coinReward: 22,
    taunt: 'Đuôi lửa của ta nhanh lắm đó!',
    defeatLine: 'Chịu thua rồi! Tặng bé sao vàng này!',
  },
  {
    id: 'stone-golem',
    name: 'Kim Hạc Thần Sứ',
    hanziName: '金鹤神使',
    title: 'Hộ Vệ Cổ Điện',
    element: 'earth',
    accent: '#06b6d4',
    glow: 'rgba(56, 189, 248, 0.54)',
    imagePath: '/battle/monster-stone-golem.webp',
    backdropPath: '/shop/backdrop-palace-terrace.jpg',
    maxHp: 190,
    attack: 22,
    xpReward: 48,
    coinReward: 30,
    taunt: 'Cánh hạc gió thần không dễ chạm vào đâu!',
    defeatLine: 'Phong ấn cổ đã mở... Bé thật xuất sắc!',
  },
  {
    id: 'shadow-dragon',
    name: 'Ám Diệm Thần Long',
    hanziName: '暗焰神龙',
    title: 'TRÙM CUỐI HOÀNG CUNG',
    element: 'shadow',
    accent: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.6)',
    imagePath: '/battle/monster-shadow-dragon.webp',
    backdropPath: '/shop/backdrop-palace-terrace.jpg',
    maxHp: 250,
    attack: 26,
    xpReward: 80,
    coinReward: 50,
    taunt: 'Dám thách đấu Thần Long hoàng cung sao?',
    defeatLine: 'Khôi Nguyên vô địch! Rồng thần xin bái phục!',
    isBoss: true,
  },
];

export const BATTLE_SKILLS: BattleSkill[] = [
  {
    id: 'slash',
    name: 'Kiếm Ánh Sáng',
    hanzi: '光剑斩',
    description: 'Sát thương ổn định + tích năng lượng',
    energyCost: 0,
    baseDamage: 42,
    healAmount: 0,
    shieldBlock: false,
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.65)',
  },
  {
    id: 'dragon',
    name: 'Hỏa Long Trảm',
    hanzi: '火龙破',
    description: 'Tuyệt chiêu cực mạnh · Đòn chí mạng!',
    energyCost: 50,
    baseDamage: 92,
    healAmount: 0,
    shieldBlock: false,
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.72)',
  },
  {
    id: 'shield',
    name: 'Khiên Ngọc Bích',
    hanzi: '玉盾术',
    description: 'Hồi 26 HP + chưởng nhẹ + chặn đòn kế',
    energyCost: 30,
    baseDamage: 24,
    healAmount: 26,
    shieldBlock: true,
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.62)',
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

export function generateBattleQuestion(
  level: BattleHskFilter,
  recentIds: Set<string>,
  turnNumber: number
): BattleQuestion {
  const pool = getBattleVocabPool(level);
  const candidates = pool.filter((v) => !recentIds.has(v.id));
  const usable = candidates.length > 0 ? candidates : pool;
  const target = usable[Math.floor(Math.random() * usable.length)];

  const sameMeaningGuard = new Set([target.meaning.trim().toLowerCase()]);
  const sameHanziGuard = new Set([target.hanzi.trim()]);
  const distractors: VocabItem[] = [];
  for (const item of shuffleArray(pool)) {
    if (distractors.length >= 3) break;
    if (
      item.id === target.id ||
      sameHanziGuard.has(item.hanzi.trim()) ||
      sameMeaningGuard.has(item.meaning.trim().toLowerCase())
    ) {
      continue;
    }
    sameHanziGuard.add(item.hanzi.trim());
    sameMeaningGuard.add(item.meaning.trim().toLowerCase());
    distractors.push(item);
  }

  const kinds: BattleQuestionKind[] = ['zh-to-vi', 'vi-to-zh', 'listen-to-vi', 'pinyin-to-vi'];
  const kind = kinds[turnNumber % kinds.length];
  const allItems = shuffleArray([target, ...distractors]);

  if (kind === 'vi-to-zh') {
    return {
      id: `${target.id}-${turnNumber}-v2z`,
      kind,
      promptLabel: 'Chọn chữ Hán đúng để tung chiêu',
      promptMain: target.meaning,
      promptSub: target.category ? `Chủ đề: ${target.category}` : undefined,
      audioText: target.hanzi,
      target,
      options: allItems.map((it) => ({
        id: it.id,
        primary: it.hanzi,
        secondary: it.pinyin,
        isCorrect: it.id === target.id,
      })),
    };
  }

  if (kind === 'listen-to-vi') {
    return {
      id: `${target.id}-${turnNumber}-l2v`,
      kind,
      promptLabel: 'Nghe phát âm rồi chọn nghĩa đúng',
      promptMain: '🔊 Bấm loa để nghe lại',
      promptSub: 'Nhận diện âm chuẩn để nạp chiêu!',
      audioText: target.hanzi,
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
      promptLabel: 'Đọc Pinyin chọn nghĩa tiếng Việt',
      promptMain: target.pinyin,
      promptSub: target.category ? `HSK ${getVocabHskLevel(target)} · ${target.category}` : undefined,
      audioText: target.hanzi,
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
    promptLabel: 'Nghĩa đúng của từ này là gì?',
    promptMain: target.hanzi,
    promptSub: target.pinyin,
    audioText: target.hanzi,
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
  const isCrit = skill.id === 'dragon' || combo >= 3;
  const critMult = skill.id === 'dragon' ? 1.2 : isCrit ? 1.25 : 1;
  return {
    damage: Math.round(skill.baseDamage * comboMult * critMult),
    isCrit,
  };
}

export function calculateMonsterAttackDamage(
  stage: MonsterStage,
  hasShield: boolean
): { damage: number; blocked: boolean } {
  if (hasShield) {
    return { damage: Math.max(3, Math.round(stage.attack * 0.25)), blocked: true };
  }
  return { damage: stage.attack, blocked: false };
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
