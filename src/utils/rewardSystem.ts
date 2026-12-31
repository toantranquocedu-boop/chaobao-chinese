import { SEASON_EVENT_MAP, WEARABLE_MAP } from '../data/seasonalOutfits';
import type { SeasonPuzzlePiece, WearableItem } from '../data/seasonalOutfits';
import type { EquippedCostume, SeasonId, UserProgress, WearableSlot } from '../types/learning';

export interface PieceGrantOutcome {
  nextProgress: UserProgress;
  piece: SeasonPuzzlePiece;
  isDuplicate: boolean;
  unlockedWearable: WearableItem | null;
  completedSeasonNow: boolean;
  readyToFuseCard: boolean;
}

/**
 * Computes the 3 daily lesson milestone targets matching Duolingo's
 * "2 bài học · 3 bài học · 4 bài học" cadence based on parent settings.
 */
export function getDailyMilestoneTargets(lessonsPerPiece: number): [number, number, number] {
  const base = Math.max(1, Math.min(4, Math.round(lessonsPerPiece)));
  return [base, base + 1, base + 2];
}

/**
 * Returns how many pieces a child has collected for a specific season/festival set.
 */
export function getSeasonProgress(
  seasonId: SeasonId,
  ownedPieceIds: string[]
): { collected: number; total: number; isComplete: boolean } {
  const event = SEASON_EVENT_MAP[seasonId];
  const ownedSet = new Set(ownedPieceIds);
  const collected = event.pieces.filter((p) => ownedSet.has(p.id)).length;
  const total = event.pieces.length;
  return { collected, total, isComplete: collected >= total };
}

/**
 * Picks a deterministic seasonal puzzle piece given a seed.
 * Favors unowned pieces ~65% of the time when incomplete, and naturally produces duplicates
 * so the 5-duplicate-to-card fusion mechanic activates smoothly as the collection grows.
 */
export function pickSeasonalPiece(
  seasonId: SeasonId,
  ownedPieceIds: string[],
  seed: number
): SeasonPuzzlePiece {
  const event = SEASON_EVENT_MAP[seasonId];
  const ownedSet = new Set(ownedPieceIds);
  const missing = event.pieces.filter((p) => !ownedSet.has(p.id));
  const idx = Math.abs(Math.floor(seed));

  if (missing.length === 0) {
    return event.pieces[idx % event.pieces.length];
  }
  // If user already owns at least 1 piece and seed % 3 === 0, grant a duplicate piece
  if (ownedSet.size > 0 && idx % 3 === 0) {
    const ownedInSeason = event.pieces.filter((p) => ownedSet.has(p.id));
    if (ownedInSeason.length > 0) {
      return ownedInSeason[idx % ownedInSeason.length];
    }
  }
  return missing[idx % missing.length];
}

/**
 * Grants a seasonal puzzle piece:
 * - New piece -> unlocks piece + corresponding wearable item for the base character.
 * - Duplicate piece -> increments duplicatePieceCount (every 5 duplicates unlocks a collectible card!).
 */
export function grantSeasonalPiece(
  progress: UserProgress,
  seasonId: SeasonId,
  forcedPieceId?: string,
  seed = 1
): PieceGrantOutcome {
  const event = SEASON_EVENT_MAP[seasonId];
  const piece =
    (forcedPieceId && event.pieces.find((p) => p.id === forcedPieceId)) ||
    pickSeasonalPiece(seasonId, progress.ownedPieceIds, seed);

  const alreadyOwned = progress.ownedPieceIds.includes(piece.id);
  const threshold = progress.settings.duplicateThreshold || 5;

  let ownedPieceIds = progress.ownedPieceIds;
  let ownedWearableIds = progress.ownedWearableIds;
  let duplicatePieceCount = progress.duplicatePieceCount;
  let unlockedWearable: WearableItem | null = null;
  let completedSeasonNow = false;
  let claimedSeasonBonusIds = progress.claimedSeasonBonusIds;
  let bonusXp = 0;

  if (alreadyOwned) {
    duplicatePieceCount += 1;
  } else {
    ownedPieceIds = [...ownedPieceIds, piece.id];
    if (!ownedWearableIds.includes(piece.wearableId)) {
      ownedWearableIds = [...ownedWearableIds, piece.wearableId];
      unlockedWearable = WEARABLE_MAP[piece.wearableId] ?? null;
    }

    const afterProgress = getSeasonProgress(seasonId, ownedPieceIds);
    if (afterProgress.isComplete && !claimedSeasonBonusIds.includes(seasonId)) {
      completedSeasonNow = true;
      claimedSeasonBonusIds = [...claimedSeasonBonusIds, seasonId];
      bonusXp = event.bonusXp;
    }
  }

  const nextProgress: UserProgress = {
    ...progress,
    xp: progress.xp + bonusXp,
    spendableXp: progress.spendableXp + bonusXp,
    ownedPieceIds,
    ownedWearableIds,
    duplicatePieceCount,
    claimedSeasonBonusIds,
  };

  return {
    nextProgress,
    piece,
    isDuplicate: alreadyOwned,
    unlockedWearable,
    completedSeasonNow,
    readyToFuseCard: duplicatePieceCount >= threshold,
  };
}

/**
 * Exchanges N duplicate pieces (default 5) for 1 collectible card added to the album.
 */
export function fuseDuplicatesIntoCard(
  progress: UserProgress,
  rewardCardId: string
): { ok: boolean; nextProgress: UserProgress } {
  const threshold = progress.settings.duplicateThreshold || 5;
  if (progress.duplicatePieceCount < threshold) {
    return { ok: false, nextProgress: progress };
  }
  const unlockedCardIds = progress.unlockedCardIds.includes(rewardCardId)
    ? progress.unlockedCardIds
    : [...progress.unlockedCardIds, rewardCardId];

  return {
    ok: true,
    nextProgress: {
      ...progress,
      duplicatePieceCount: progress.duplicatePieceCount - threshold,
      unlockedCardIds,
    },
  };
}

/**
 * Equips or unequips a wearable item onto the child's base character.
 */
export function toggleEquipWearable(
  equipped: EquippedCostume,
  slot: WearableSlot,
  itemId: string
): EquippedCostume {
  if (equipped[slot] === itemId) {
    const next = { ...equipped };
    delete next[slot];
    return next;
  }
  return {
    ...equipped,
    [slot]: itemId,
  };
}

/**
 * Purchases a wearable item from the Virtual Shop using spendable XP.
 */
export function purchaseWearableWithXp(
  progress: UserProgress,
  itemId: string
): { ok: boolean; reason?: 'already_owned' | 'not_found' | 'insufficient_xp'; nextProgress: UserProgress } {
  const item = WEARABLE_MAP[itemId];
  if (!item) return { ok: false, reason: 'not_found', nextProgress: progress };
  if (progress.ownedWearableIds.includes(itemId)) {
    return { ok: false, reason: 'already_owned', nextProgress: progress };
  }
  if (progress.spendableXp < item.xpCost) {
    return { ok: false, reason: 'insufficient_xp', nextProgress: progress };
  }

  return {
    ok: true,
    nextProgress: {
      ...progress,
      spendableXp: progress.spendableXp - item.xpCost,
      ownedWearableIds: [...progress.ownedWearableIds, itemId],
      equippedCostume: {
        ...progress.equippedCostume,
        [item.slot]: itemId,
      },
    },
  };
}

/**
 * Purchases a collectible card directly from the Virtual Shop using spendable XP.
 */
export function purchaseCardWithXp(
  progress: UserProgress,
  cardId: string,
  xpCost: number
): { ok: boolean; reason?: 'already_owned' | 'insufficient_xp'; nextProgress: UserProgress } {
  if (progress.unlockedCardIds.includes(cardId)) {
    return { ok: false, reason: 'already_owned', nextProgress: progress };
  }
  if (progress.spendableXp < xpCost) {
    return { ok: false, reason: 'insufficient_xp', nextProgress: progress };
  }

  return {
    ok: true,
    nextProgress: {
      ...progress,
      spendableXp: progress.spendableXp - xpCost,
      unlockedCardIds: [...progress.unlockedCardIds, cardId],
    },
  };
}
