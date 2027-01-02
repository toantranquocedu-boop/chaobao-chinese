/**
 * Travel Journey Milestone Treasure Chests & Grand 64-Station Map Layout
 * - 8 escalating chests per HSK level (at 8, 16, 24, 32, 40, 48, 56, 64 stations)
 * - Total: 32 unique redeemable chests across HSK 2, 3, 4, and 5!
 * - Real rewards wired to XP, spendableXp, Coins (Xu), Boutique Outfit Pieces & Card Album.
 */

import type { TravelHskLevel } from './travelRoutes';

export interface TravelChestMilestone {
  target: number;
  tierNameVi: string;
  xp: number;
  coins: number;
  pieces: number;
  cards: number;
  badgeColor: string;
  taglineVi: string;
}

export const TRAVEL_CHEST_MILESTONES: TravelChestMilestone[] = [
  {
    target: 8,
    tierNameVi: 'Rương Khởi Hành',
    xp: 80,
    coins: 50,
    pieces: 1,
    cards: 0,
    badgeColor: '#0284c7',
    taglineVi: '+80 XP · +50 Xu · +1 mảnh quà',
  },
  {
    target: 16,
    tierNameVi: 'Rương Đồng Thau',
    xp: 120,
    coins: 80,
    pieces: 1,
    cards: 0,
    badgeColor: '#d97706',
    taglineVi: '+120 XP · +80 Xu · +1 mảnh quà',
  },
  {
    target: 24,
    tierNameVi: 'Rương Thám Hiểm',
    xp: 160,
    coins: 100,
    pieces: 0,
    cards: 1,
    badgeColor: '#0d9488',
    taglineVi: '+160 XP · +100 Xu · +1 thẻ bài',
  },
  {
    target: 32,
    tierNameVi: 'Rương Nửa Chặng',
    xp: 220,
    coins: 150,
    pieces: 1,
    cards: 1,
    badgeColor: '#7c3aed',
    taglineVi: '+220 XP · +150 Xu · +1 mảnh + 1 thẻ',
  },
  {
    target: 40,
    tierNameVi: 'Rương Bạc Sáng',
    xp: 260,
    coins: 180,
    pieces: 1,
    cards: 0,
    badgeColor: '#2563eb',
    taglineVi: '+260 XP · +180 Xu · +1 mảnh quà',
  },
  {
    target: 48,
    tierNameVi: 'Rương Hồng Ngọc',
    xp: 320,
    coins: 220,
    pieces: 0,
    cards: 1,
    badgeColor: '#e11d48',
    taglineVi: '+320 XP · +220 Xu · +1 thẻ bài',
  },
  {
    target: 56,
    tierNameVi: 'Rương Kim Cương',
    xp: 380,
    coins: 260,
    pieces: 2,
    cards: 0,
    badgeColor: '#0891b2',
    taglineVi: '+380 XP · +260 Xu · +2 mảnh quà',
  },
  {
    target: 64,
    tierNameVi: 'Rương Vô Địch 64 Ga',
    xp: 600,
    coins: 400,
    pieces: 2,
    cards: 1,
    badgeColor: '#ca8a04',
    taglineVi: '+600 XP · +400 Xu · +2 mảnh + 1 thẻ SSR!',
  },
];

export function makeTravelChestKey(level: TravelHskLevel, target: number): string {
  return `hsk${level}-m${target}`;
}

export function getTravelChestState(
  milestone: TravelChestMilestone,
  level: TravelHskLevel,
  stampedCount: number,
  claimedChests: string[]
): 'locked' | 'ready' | 'claimed' {
  const key = makeTravelChestKey(level, milestone.target);
  if (claimedChests.includes(key)) return 'claimed';
  if (stampedCount >= milestone.target) return 'ready';
  return 'locked';
}

export function getNextTravelChest(
  level: TravelHskLevel,
  stampedCount: number,
  claimedChests: string[]
): { milestone: TravelChestMilestone; state: 'locked' | 'ready'; remaining: number } | null {
  const ready = TRAVEL_CHEST_MILESTONES.find(
    (m) => getTravelChestState(m, level, stampedCount, claimedChests) === 'ready'
  );
  if (ready) return { milestone: ready, state: 'ready', remaining: 0 };
  const nextLocked = TRAVEL_CHEST_MILESTONES.find(
    (m) => getTravelChestState(m, level, stampedCount, claimedChests) === 'locked'
  );
  if (nextLocked) {
    return {
      milestone: nextLocked,
      state: 'locked',
      remaining: Math.max(0, nextLocked.target - stampedCount),
    };
  }
  return null;
}

/**
 * Clean 8x8 serpentine grand railway coordinates across viewBox="0 0 1000 440".
 * Starts bottom-left (Ga 1), snakes up gracefully to top-left/top-right (Ga 64)
 * with generous spacing so all 64 stations & 8 treasure chests are sharp & clickable!
 */
export function getGrand64Coords(order: number): { x: number; y: number } {
  const idx = Math.max(0, Math.min(63, order - 1));
  const rowFromBottom = Math.floor(idx / 8); // 0..7
  const colInRow = idx % 8; // 0..7
  const col = rowFromBottom % 2 === 0 ? colInRow : 7 - colInRow;
  const x = Math.round(78 + col * 120);
  const baseY = 392 - rowFromBottom * 49;
  // Gentle scenic wave so the track feels like an illustrated railway, not a rigid grid
  const wave = Math.sin((col + rowFromBottom * 1.3) * 0.9) * 6;
  return { x, y: Math.round(baseY + wave) };
}

export interface ClaimedTravelChestSummary {
  level: TravelHskLevel;
  milestone: TravelChestMilestone;
  earnedXp: number;
  earnedCoins: number;
  pieceCount: number;
  cardTitle?: string;
}
