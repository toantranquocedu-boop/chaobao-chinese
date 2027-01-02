import { REWARD_CARDS } from '../data/rewardCards';
import {
  BACKDROP_MAP,
  CARD_SALVAGE_COINS,
  COMPANION_PETS,
  FIRST_SPIN_COIN_COST,
  FRAME_MAP,
  LUCKY_WHEEL_SEGMENTS,
  MAX_DAILY_SPINS,
  MAX_GIFT_HISTORY,
  PET_MAP,
  PIECE_SALVAGE_COINS,
  PITY_SSR_THRESHOLD,
  REGULAR_SPIN_COIN_COST,
  ROOM_BACKDROPS,
  TITLE_MAP,
} from '../data/boutiqueExtras';
import type { LuckyWheelSegment } from '../data/boutiqueExtras';
import {
  LUXURY_GIFT_BOXES,
  LUXURY_GIFT_BOX_MAP,
  SEASON_EVENT_MAP,
  WEARABLE_ITEMS,
  WEARABLE_MAP,
} from '../data/seasonalOutfits';
import type { SeasonPuzzlePiece, WearableItem } from '../data/seasonalOutfits';
import type { EquippedCostume, GiftHistoryEntry, SeasonId, UserProgress, WearableSlot } from '../types/learning';

export interface GiftCartItem {
  cartKey: string;
  kind: 'wearable' | 'piece' | 'card' | 'mystery-box' | 'backdrop' | 'pet' | 'frame' | 'title';
  refId: string;
  name: string;
  subtitle: string;
  xpCost: number;
}

export interface GiftCartSummary {
  itemCount: number;
  subtotalXp: number;
  hasComboDiscount: boolean;
  discountXp: number;
  totalXp: number;
  canAfford: boolean;
  remainingXp: number;
  shortfallXp: number;
}

export interface MysteryBoxDrop {
  kind: 'wearable' | 'outfit-set' | 'card' | 'piece' | 'coins';
  title: string;
  subtitle: string;
  rarity: 'R' | 'SR' | 'SSR';
  refId?: string;
  slot?: WearableSlot;
  image?: string;
  boxName: string;
  boxImage: string;
  isNew?: boolean;
}

export interface GiftCartCheckoutResult {
  ok: boolean;
  reason?: 'empty_cart' | 'insufficient_xp';
  nextProgress: UserProgress;
  summary: GiftCartSummary;
  unlockedLabels: string[];
  unlockedCardIds: string[];
  bonusCoinsGained: number;
  revealedDrops?: MysteryBoxDrop[];
  openedBoxImage?: string;
  openedBoxName?: string;
  triggeredSsrPity?: boolean;
}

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
  const base = Math.max(2, Math.min(8, Math.round(lessonsPerPiece)));
  return [base, base + 2, base + 4];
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
  if (ownedSet.size > 0 && idx % 3 === 0) {
    const ownedInSeason = event.pieces.filter((p) => ownedSet.has(p.id));
    if (ownedInSeason.length > 0) {
      return ownedInSeason[idx % ownedInSeason.length];
    }
  }
  return missing[idx % missing.length];
}

/**
 * Grants a seasonal puzzle piece.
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
  const threshold = progress.settings.duplicateThreshold || 8;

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
    spendableXp: 0,
    coins: progress.coins + Math.round(bonusXp * 0.5),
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
  const threshold = progress.settings.duplicateThreshold || 8;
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
  if (progress.coins < item.xpCost) {
    return { ok: false, reason: 'insufficient_xp', nextProgress: progress };
  }

  return {
    ok: true,
    nextProgress: {
      ...progress,
      spendableXp: 0,
      coins: progress.coins - item.xpCost,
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
  if (progress.coins < xpCost) {
    return { ok: false, reason: 'insufficient_xp', nextProgress: progress };
  }

  return {
    ok: true,
    nextProgress: {
      ...progress,
      spendableXp: 0,
      coins: progress.coins - xpCost,
      unlockedCardIds: [...progress.unlockedCardIds, cardId],
    },
  };
}

/**
 * Calculates live Gift Cart totals with an automatic 10% Combo Discount when selecting 2+ gifts.
 */
export function calculateGiftCartSummary(
  items: GiftCartItem[],
  spendableXp: number
): GiftCartSummary {
  const subtotalXp = items.reduce((sum, item) => sum + Math.max(0, item.xpCost), 0);
  const hasComboDiscount = items.length >= 2 && subtotalXp > 0;
  const discountXp = hasComboDiscount ? Math.max(5, Math.floor(subtotalXp * 0.1)) : 0;
  const totalXp = Math.max(0, subtotalXp - discountXp);
  const canAfford = spendableXp >= totalXp;

  return {
    itemCount: items.length,
    subtotalXp,
    hasComboDiscount,
    discountXp,
    totalXp,
    canAfford,
    remainingXp: Math.max(0, spendableXp - totalXp),
    shortfallXp: Math.max(0, totalXp - spendableXp),
  };
}

/**
 * Atomically checks out the entire Gift Cart, deducting discounted XP, unlocking outfits/cards/pieces,
 * opening luxury mystery boxes, and auto-equipping newly acquired wearables on the child's character.
 */
export function checkoutGiftCart(
  progress: UserProgress,
  items: GiftCartItem[],
  candidateCardIds: string[],
  seed = 1
): GiftCartCheckoutResult {
  const summary = calculateGiftCartSummary(items, progress.coins);
  if (items.length === 0) {
    return {
      ok: false,
      reason: 'empty_cart',
      nextProgress: progress,
      summary,
      unlockedLabels: [],
      unlockedCardIds: [],
      bonusCoinsGained: 0,
    };
  }
  if (!summary.canAfford) {
    return {
      ok: false,
      reason: 'insufficient_xp',
      nextProgress: progress,
      summary,
      unlockedLabels: [],
      unlockedCardIds: [],
      bonusCoinsGained: 0,
    };
  }

  let next: UserProgress = {
    ...progress,
    spendableXp: 0,
    coins: progress.coins - summary.totalXp,
    ownedWearableIds: [...progress.ownedWearableIds],
    unlockedCardIds: [...progress.unlockedCardIds],
    equippedCostume: { ...progress.equippedCostume },
    duplicateCardCounts: { ...(progress.duplicateCardCounts ?? {}) },
    giftHistory: [...(progress.giftHistory ?? [])],
    pityCounter: progress.pityCounter ?? 0,
    ownedBackdropIds: [...(progress.ownedBackdropIds ?? ['backdrop-default'])],
    ownedPetIds: [...(progress.ownedPetIds ?? [])],
    ownedFrameIds: [...(progress.ownedFrameIds ?? ['frame-obsidian'])],
    ownedTitleIds: [...(progress.ownedTitleIds ?? ['title-rookie'])],
  };
  const unlockedLabels: string[] = [];
  const unlockedCardIds: string[] = [];
  const revealedDrops: MysteryBoxDrop[] = [];
  let bonusCoinsGained = 0;
  let openedBoxImage: string | undefined;
  let openedBoxName: string | undefined;
  let triggeredSsrPity = false;
  const nowTs = Date.now();
  let histSeq = 0;
  const pushHistory = (entry: Omit<GiftHistoryEntry, 'id' | 'at'>) => {
    histSeq += 1;
    next.giftHistory = [
      { ...entry, id: `h-${nowTs}-${seed}-${histSeq}`, at: nowTs },
      ...(next.giftHistory ?? []),
    ].slice(0, MAX_GIFT_HISTORY);
  };

  const SEASON_POOL: SeasonId[] = ['winter', 'tet', 'midautumn', 'summer'];
  const cardById = new Map(REWARD_CARDS.map((c) => [c.id, c]));

  const pickRandomCard = (
    preferredRarities: Array<'SSR' | 'SR' | 'R'>,
    rollSeed: number
  ): string | undefined => {
    const lockedAll = candidateCardIds.filter((cid) => !next.unlockedCardIds.includes(cid));
    const pool = lockedAll.length > 0 ? lockedAll : candidateCardIds;
    const highTier = pool.filter((cid) => {
      const c = cardById.get(cid);
      return c && preferredRarities.includes(c.rarity);
    });
    const finalPool = highTier.length > 0 ? highTier : pool;
    if (finalPool.length === 0) return undefined;
    return finalPool[Math.abs(rollSeed) % finalPool.length];
  };

  const pickRandomWearable = (
    preferredRarities: Array<'SSR' | 'SR' | 'R'>,
    rollSeed: number
  ): WearableItem | undefined => {
    const unowned = WEARABLE_ITEMS.filter((w) => !next.ownedWearableIds.includes(w.id));
    const pool = unowned.length > 0 ? unowned : WEARABLE_ITEMS;
    const highTier = pool.filter((w) => preferredRarities.includes(w.rarity));
    const finalPool = highTier.length > 0 ? highTier : pool;
    if (finalPool.length === 0) return undefined;
    return finalPool[Math.abs(rollSeed) % finalPool.length];
  };

  items.forEach((item, index) => {
    const stepSeed = Math.abs(Math.floor(seed + index * 37 + 13));
    if (item.kind === 'wearable') {
      const wearable = WEARABLE_MAP[item.refId];
      if (wearable) {
        if (!next.ownedWearableIds.includes(wearable.id)) {
          next.ownedWearableIds.push(wearable.id);
        }
        next.equippedCostume[wearable.slot] = wearable.id;
        unlockedLabels.push(`${wearable.name} (${wearable.hanzi})`);
        pushHistory({ source: 'Boutique', itemName: wearable.name, detail: wearable.hanzi, rarity: wearable.rarity, kind: 'wearable' });
      }
    } else if (item.kind === 'backdrop') {
      const b = BACKDROP_MAP[item.refId];
      if (b) {
        if (!next.ownedBackdropIds!.includes(b.id)) next.ownedBackdropIds!.push(b.id);
        next.equippedBackdropId = b.id;
        unlockedLabels.push(`Bối cảnh: ${b.name}`);
        pushHistory({ source: 'Boutique', itemName: b.name, detail: b.hanzi, rarity: b.rarity, kind: 'backdrop' });
      }
    } else if (item.kind === 'pet') {
      const p = PET_MAP[item.refId];
      if (p) {
        if (!next.ownedPetIds!.includes(p.id)) next.ownedPetIds!.push(p.id);
        next.equippedPetId = p.id;
        unlockedLabels.push(`Thú cưng: ${p.name}`);
        pushHistory({ source: 'Boutique', itemName: p.name, detail: p.hanzi, rarity: p.rarity, kind: 'pet' });
      }
    } else if (item.kind === 'frame') {
      const f = FRAME_MAP[item.refId];
      if (f) {
        if (!next.ownedFrameIds!.includes(f.id)) next.ownedFrameIds!.push(f.id);
        next.equippedFrameId = f.id;
        unlockedLabels.push(`Khung: ${f.name}`);
        pushHistory({ source: 'Boutique', itemName: f.name, detail: f.hanzi, rarity: f.rarity, kind: 'frame' });
      }
    } else if (item.kind === 'title') {
      const t = TITLE_MAP[item.refId];
      if (t) {
        if (!next.ownedTitleIds!.includes(t.id)) next.ownedTitleIds!.push(t.id);
        next.activeTitleId = t.id;
        unlockedLabels.push(`Danh hiệu: ${t.name}`);
        pushHistory({ source: 'Boutique', itemName: t.name, detail: t.hanzi, rarity: t.rarity, kind: 'title' });
      }
    } else if (item.kind === 'card') {
      if (!next.unlockedCardIds.includes(item.refId)) {
        next.unlockedCardIds.push(item.refId);
        unlockedCardIds.push(item.refId);
      } else {
        next.duplicateCardCounts![item.refId] = (next.duplicateCardCounts![item.refId] ?? 0) + 1;
      }
      const cMeta = cardById.get(item.refId);
      unlockedLabels.push(item.name);
      pushHistory({ source: 'Boutique', itemName: item.name, rarity: cMeta?.rarity ?? 'SR', kind: 'card' });
    } else if (item.kind === 'piece') {
      const seasonId = item.refId as SeasonId;
      const grant = grantSeasonalPiece(next, seasonId, undefined, stepSeed);
      next = {
        ...grant.nextProgress,
        duplicateCardCounts: next.duplicateCardCounts,
        giftHistory: next.giftHistory,
        pityCounter: next.pityCounter,
        ownedBackdropIds: next.ownedBackdropIds,
        ownedPetIds: next.ownedPetIds,
        ownedFrameIds: next.ownedFrameIds,
        ownedTitleIds: next.ownedTitleIds,
      };
      if (grant.unlockedWearable) {
        next.equippedCostume[grant.unlockedWearable.slot] = grant.unlockedWearable.id;
        unlockedLabels.push(`Mảnh mới: ${grant.piece.title} (${grant.piece.hanzi})`);
        pushHistory({ source: 'Gói mảnh lễ hội', itemName: grant.piece.title, detail: grant.piece.hanzi, rarity: grant.unlockedWearable.rarity, kind: 'piece' });
      } else {
        unlockedLabels.push(`Mảnh trùng: ${grant.piece.title} (+1 tích lũy đổi Xu/thẻ)`);
        pushHistory({ source: 'Gói mảnh lễ hội', itemName: `Mảnh trùng: ${grant.piece.title}`, rarity: 'R', kind: 'piece' });
      }
    } else if (item.kind === 'mystery-box') {
      const box = LUXURY_GIFT_BOX_MAP[item.refId];
      if (!box) return;

      openedBoxImage = box.image;
      openedBoxName = box.name;
      const dropCountBeforeBox = revealedDrops.length;
      const targetSeason: SeasonId =
        box.seasonId === 'special'
          ? SEASON_POOL[stepSeed % SEASON_POOL.length]
          : box.seasonId;

      const grantPieceDrop = (season: SeasonId, pSeed: number) => {
        const grant = grantSeasonalPiece(next, season, undefined, pSeed);
        next = grant.nextProgress;
        if (grant.unlockedWearable) {
          next.equippedCostume[grant.unlockedWearable.slot] = grant.unlockedWearable.id;
        }
        revealedDrops.push({
          kind: 'piece',
          title: grant.unlockedWearable
            ? `Mảnh mới: ${grant.piece.title}`
            : `Mảnh trùng: ${grant.piece.title}`,
          subtitle: `${grant.piece.hanzi} · ${grant.piece.pinyin}`,
          rarity: grant.unlockedWearable?.rarity ?? 'R',
          refId: grant.piece.wearableId,
          slot: grant.piece.slot,
          image: `/shop/items/${grant.piece.wearableId}.jpg`,
          boxName: box.name,
          boxImage: box.image,
          isNew: !grant.isDuplicate,
        });
        return grant;
      };

      const grantCardDrop = (rarities: Array<'SSR' | 'SR' | 'R'>, cSeed: number) => {
        const rewardCardId = pickRandomCard(rarities, cSeed);
        if (!rewardCardId) return undefined;
        const isNewCard = !next.unlockedCardIds.includes(rewardCardId);
        if (isNewCard) {
          next.unlockedCardIds.push(rewardCardId);
          unlockedCardIds.push(rewardCardId);
        } else {
          next.duplicateCardCounts![rewardCardId] = (next.duplicateCardCounts![rewardCardId] ?? 0) + 1;
        }
        const meta = cardById.get(rewardCardId);
        revealedDrops.push({
          kind: 'card',
          title: meta ? meta.name : 'Thẻ sưu tập hiếm',
          subtitle: meta ? `${meta.hanzi} · ${meta.pinyin}` : 'Bộ sưu tập văn hóa',
          rarity: meta?.rarity ?? 'SR',
          refId: rewardCardId,
          image: meta?.image,
          boxName: box.name,
          boxImage: box.image,
          isNew: isNewCard,
        });
        return meta;
      };

      const grantWearableDrop = (rarities: Array<'SSR' | 'SR' | 'R'>, wSeed: number) => {
        const wearable = pickRandomWearable(rarities, wSeed);
        if (!wearable) return undefined;
        const isNewW = !next.ownedWearableIds.includes(wearable.id);
        if (isNewW) {
          next.ownedWearableIds.push(wearable.id);
        }
        next.equippedCostume[wearable.slot] = wearable.id;
        revealedDrops.push({
          kind: box.id === 'box-imperial-legend' ? 'outfit-set' : 'wearable',
          title: isNewW ? wearable.name : `${wearable.name} (Đã sở hữu)`,
          subtitle: `${wearable.hanzi} · ${wearable.pinyin}`,
          rarity: wearable.rarity,
          refId: wearable.id,
          slot: wearable.slot,
          image: `/shop/items/${wearable.id}.jpg`,
          boxName: box.name,
          boxImage: box.image,
          isNew: isNewW,
        });
        return wearable;
      };

      const dropSummaryNames: string[] = [];

      if (box.id === 'box-lacquer-silk') {
        const roll = stepSeed % 100;
        if (roll < 45) {
          const g = grantPieceDrop(targetSeason, stepSeed + 3);
          dropSummaryNames.push(g.piece.title);
        } else if (roll < 75) {
          const w = grantWearableDrop(['R', 'SR'], stepSeed + 5);
          if (w) dropSummaryNames.push(w.name);
        } else {
          const c = grantCardDrop(['R', 'SR'], stepSeed + 7);
          dropSummaryNames.push(c ? c.name : 'Thẻ sưu tập');
        }
      } else if (box.id === 'box-summer-amber') {
        const g = grantPieceDrop('summer', stepSeed + 3);
        dropSummaryNames.push(g.piece.title);
        if (stepSeed % 2 === 0) {
          const w = grantWearableDrop(['SR', 'R'], stepSeed + 11);
          if (w) dropSummaryNames.push(w.name);
        } else {
          const c = grantCardDrop(['SR', 'SSR'], stepSeed + 11);
          dropSummaryNames.push(c ? c.name : 'Thẻ SR');
        }
      } else if (box.id === 'box-scholar-ink') {
        const g = grantPieceDrop(targetSeason, stepSeed + 3);
        dropSummaryNames.push(g.piece.title);
        if (stepSeed % 2 === 0) {
          const w = grantWearableDrop(['SR', 'SSR'], stepSeed + 17);
          if (w) dropSummaryNames.push(w.name);
        } else {
          const c = grantCardDrop(['SR', 'SSR'], stepSeed + 17);
          dropSummaryNames.push(c ? c.name : 'Thẻ học giả');
        }
      } else if (box.id === 'box-celestial-gold') {
        const g = grantPieceDrop('midautumn', stepSeed + 3);
        dropSummaryNames.push(g.piece.title);
        if (stepSeed % 2 === 0) {
          const w = grantWearableDrop(['SSR', 'SR'], stepSeed + 19);
          if (w) dropSummaryNames.push(w.name);
        } else {
          const c = grantCardDrop(['SSR', 'SR'], stepSeed + 19);
          dropSummaryNames.push(c ? c.name : 'Thẻ SSR');
        }
      } else if (box.id === 'box-emerald-palace') {
        const g = grantPieceDrop(targetSeason, stepSeed + 3);
        const w = grantWearableDrop(['SSR', 'SR'], stepSeed + 23);
        const c = grantCardDrop(['SSR', 'SR'], stepSeed + 29);
        dropSummaryNames.push(g.piece.title);
        if (w) dropSummaryNames.push(w.name);
        if (c) dropSummaryNames.push(c.name);
      } else if (box.id === 'box-imperial-legend') {
        const g = grantPieceDrop('tet', stepSeed + 3);
        const w = grantWearableDrop(['SSR'], stepSeed + 31);
        const c = grantCardDrop(['SSR'], stepSeed + 41);
        dropSummaryNames.push(g.piece.title);
        if (w) dropSummaryNames.push(w.name);
        if (c) dropSummaryNames.push(c.name);
      } else {
        // Original 3 chests: box-jade, box-dragon, box-lantern
        const g = grantPieceDrop(targetSeason, stepSeed + 3);
        const c = grantCardDrop(
          box.rarity === 'SSR' ? ['SSR', 'SR'] : ['SR', 'R', 'SSR'],
          stepSeed + 7
        );
        dropSummaryNames.push(g.piece.title, c ? c.name : 'Thẻ hiếm');
      }

      // SSR Pity Check: guarantee 1 SSR item when reaching PITY_SSR_THRESHOLD without an SSR pull!
      const boxDrops = revealedDrops.slice(dropCountBeforeBox);
      const gotSsrInBox = boxDrops.some((d) => d.kind !== 'coins' && d.rarity === 'SSR');
      if (gotSsrInBox) {
        next.pityCounter = 0;
      } else if ((next.pityCounter ?? 0) + 1 >= PITY_SSR_THRESHOLD) {
        triggeredSsrPity = true;
        next.pityCounter = 0;
        const pityW = grantWearableDrop(['SSR'], stepSeed + 97);
        if (pityW) {
          dropSummaryNames.push(`Bảo đảm SSR: ${pityW.name}`);
        } else {
          const pityC = grantCardDrop(['SSR'], stepSeed + 101);
          if (pityC) dropSummaryNames.push(`Bảo đảm SSR: ${pityC.name}`);
        }
      } else {
        next.pityCounter = (next.pityCounter ?? 0) + 1;
      }

      // Log non-coin drops into opening history
      revealedDrops.slice(dropCountBeforeBox).forEach((d) => {
        if (d.kind !== 'coins') {
          pushHistory({
            source: box.name,
            itemName: d.title,
            detail: d.subtitle,
            rarity: d.rarity,
            kind: d.kind,
          });
        }
      });

      bonusCoinsGained += box.bonusCoins;
      next.coins += box.bonusCoins;
      revealedDrops.push({
        kind: 'coins',
        title: `+${box.bonusCoins} Xu vàng`,
        subtitle: 'Phần thưởng kho báu kèm theo',
        rarity: box.rarity,
        boxName: box.name,
        boxImage: box.image,
      });
      unlockedLabels.push(`${box.name}: ${dropSummaryNames.join(' + ')} + ${box.bonusCoins} Xu`);
    }
  });

  return {
    ok: true,
    nextProgress: next,
    summary,
    unlockedLabels,
    unlockedCardIds,
    bonusCoinsGained,
    revealedDrops,
    openedBoxImage,
    openedBoxName,
    triggeredSsrPity,
  };
}

/* ============================================================================
   DAILY DEALS · RECYCLE DUPLICATES · EXTRA COSMETICS · LUCKY SPIN WHEEL
   ============================================================================ */

export interface DailyDeal {
  id: string;
  kind: 'mystery-box' | 'wearable' | 'backdrop' | 'pet';
  refId: string;
  name: string;
  subtitle: string;
  image: string;
  rarity: 'R' | 'SR' | 'SSR';
  originalXp: number;
  discountPct: number;
  discountedXp: number;
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i += 1) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Generates 3 deterministic daily flash deals based on YYYY-MM-DD so prices stay stable all day.
 */
export function getDailyDeals(dateKey: string): DailyDeal[] {
  const seed = hashDateKey(dateKey);
  const box = LUXURY_GIFT_BOXES[seed % LUXURY_GIFT_BOXES.length];
  const srWearables = WEARABLE_ITEMS.filter((w) => w.rarity === 'SR' || w.rarity === 'SSR');
  const wearable = srWearables[(seed >> 3) % srWearables.length] ?? WEARABLE_ITEMS[0];
  const stagePool = [
    ...ROOM_BACKDROPS.filter((b) => b.xpCost > 0).map((b) => ({ kind: 'backdrop' as const, ...b })),
    ...COMPANION_PETS.map((p) => ({ kind: 'pet' as const, ...p })),
  ];
  const stageItem = stagePool[(seed >> 6) % stagePool.length];

  return [
    {
      id: `deal-box-${dateKey}`,
      kind: 'mystery-box',
      refId: box.id,
      name: box.name,
      subtitle: `${box.hanzi} · ${box.perks}`,
      image: box.image,
      rarity: box.rarity,
      originalXp: box.xpCost,
      discountPct: 20,
      discountedXp: Math.max(20, Math.round(box.xpCost * 0.8)),
    },
    {
      id: `deal-wearable-${dateKey}`,
      kind: 'wearable',
      refId: wearable.id,
      name: wearable.name,
      subtitle: `${wearable.hanzi} · ${wearable.pinyin}`,
      image: `/shop/items/${wearable.id}.jpg`,
      rarity: wearable.rarity,
      originalXp: wearable.xpCost,
      discountPct: 25,
      discountedXp: Math.max(20, Math.round(wearable.xpCost * 0.75)),
    },
    {
      id: `deal-stage-${dateKey}`,
      kind: stageItem.kind,
      refId: stageItem.id,
      name: stageItem.name,
      subtitle: `${stageItem.hanzi} · ${stageItem.kind === 'backdrop' ? 'Bối cảnh 3D' : 'Thú cưng 3D'}`,
      image: stageItem.image,
      rarity: stageItem.rarity,
      originalXp: stageItem.xpCost,
      discountPct: 20,
      discountedXp: Math.max(30, Math.round(stageItem.xpCost * 0.8)),
    },
  ];
}

export function getTotalDuplicateCards(progress: UserProgress): number {
  return Object.values(progress.duplicateCardCounts ?? {}).reduce((sum, n) => sum + Math.max(0, n), 0);
}

/**
 * Recycles duplicate seasonal puzzle pieces directly into Xu vàng.
 */
export function recycleDuplicatePieces(
  progress: UserProgress,
  count: number
): { ok: boolean; coinsGained: number; nextProgress: UserProgress } {
  const safeCount = Math.floor(count);
  if (safeCount <= 0 || progress.duplicatePieceCount < safeCount) {
    return { ok: false, coinsGained: 0, nextProgress: progress };
  }
  const coinsGained = safeCount * PIECE_SALVAGE_COINS;
  const entry: GiftHistoryEntry = {
    id: `rec-p-${Date.now()}`,
    at: Date.now(),
    source: 'Đổi đồ trùng',
    itemName: `+${coinsGained} Xu vàng`,
    detail: `Từ ${safeCount} mảnh ghép trùng`,
    rarity: 'R',
    kind: 'recycle',
  };
  return {
    ok: true,
    coinsGained,
    nextProgress: {
      ...progress,
      duplicatePieceCount: progress.duplicatePieceCount - safeCount,
      coins: progress.coins + coinsGained,
      giftHistory: [entry, ...(progress.giftHistory ?? [])].slice(0, MAX_GIFT_HISTORY),
    },
  };
}

/**
 * Recycles a duplicate collectible card directly into Xu vàng scaled by rarity.
 */
export function recycleDuplicateCard(
  progress: UserProgress,
  cardId: string,
  count = 1
): { ok: boolean; coinsGained: number; nextProgress: UserProgress } {
  const dupCounts = { ...(progress.duplicateCardCounts ?? {}) };
  const available = dupCounts[cardId] ?? 0;
  const safeCount = Math.floor(count);
  if (safeCount <= 0 || available < safeCount) {
    return { ok: false, coinsGained: 0, nextProgress: progress };
  }
  const card = REWARD_CARDS.find((c) => c.id === cardId);
  const rarity: 'R' | 'SR' | 'SSR' = card?.rarity ?? 'R';
  const coinsGained = safeCount * CARD_SALVAGE_COINS[rarity];
  if (available - safeCount <= 0) {
    delete dupCounts[cardId];
  } else {
    dupCounts[cardId] = available - safeCount;
  }
  const entry: GiftHistoryEntry = {
    id: `rec-c-${Date.now()}-${cardId}`,
    at: Date.now(),
    source: 'Đổi thẻ trùng',
    itemName: `+${coinsGained} Xu vàng`,
    detail: `${safeCount}× ${card?.name ?? cardId}`,
    rarity,
    kind: 'recycle',
  };
  return {
    ok: true,
    coinsGained,
    nextProgress: {
      ...progress,
      duplicateCardCounts: dupCounts,
      coins: progress.coins + coinsGained,
      giftHistory: [entry, ...(progress.giftHistory ?? [])].slice(0, MAX_GIFT_HISTORY),
    },
  };
}

export function purchaseExtraCosmetic(
  progress: UserProgress,
  kind: 'backdrop' | 'pet' | 'frame' | 'title',
  itemId: string
): { ok: boolean; reason?: 'already_owned' | 'not_found' | 'insufficient_xp'; nextProgress: UserProgress } {
  const meta =
    kind === 'backdrop'
      ? BACKDROP_MAP[itemId]
      : kind === 'pet'
        ? PET_MAP[itemId]
        : kind === 'frame'
          ? FRAME_MAP[itemId]
          : TITLE_MAP[itemId];
  if (!meta) return { ok: false, reason: 'not_found', nextProgress: progress };

  const ownedKey =
    kind === 'backdrop'
      ? 'ownedBackdropIds'
      : kind === 'pet'
        ? 'ownedPetIds'
        : kind === 'frame'
          ? 'ownedFrameIds'
          : 'ownedTitleIds';
  const equipKey =
    kind === 'backdrop'
      ? 'equippedBackdropId'
      : kind === 'pet'
        ? 'equippedPetId'
        : kind === 'frame'
          ? 'equippedFrameId'
          : 'activeTitleId';

  const owned = [...(progress[ownedKey] ?? [])];
  if (owned.includes(itemId)) return { ok: false, reason: 'already_owned', nextProgress: progress };
  if (progress.coins < meta.xpCost) {
    return { ok: false, reason: 'insufficient_xp', nextProgress: progress };
  }

  owned.push(itemId);
  const entry: GiftHistoryEntry = {
    id: `buy-${kind}-${Date.now()}-${itemId}`,
    at: Date.now(),
    source: 'Boutique',
    itemName: meta.name,
    detail: meta.hanzi,
    rarity: meta.rarity,
    kind,
  };
  return {
    ok: true,
    nextProgress: {
      ...progress,
      spendableXp: 0,
      coins: progress.coins - meta.xpCost,
      [ownedKey]: owned,
      [equipKey]: itemId,
      giftHistory: [entry, ...(progress.giftHistory ?? [])].slice(0, MAX_GIFT_HISTORY),
    },
  };
}

export function equipExtraCosmetic(
  progress: UserProgress,
  kind: 'backdrop' | 'pet' | 'frame' | 'title',
  itemId: string | undefined
): UserProgress {
  if (kind === 'backdrop') return { ...progress, equippedBackdropId: itemId ?? 'backdrop-default' };
  if (kind === 'pet') return { ...progress, equippedPetId: progress.equippedPetId === itemId ? undefined : itemId };
  if (kind === 'frame') return { ...progress, equippedFrameId: itemId ?? 'frame-obsidian' };
  return { ...progress, activeTitleId: itemId ?? 'title-rookie' };
}

export interface DailySpinStatus {
  spinsUsed: number;
  maxSpins: number;
  remainingSpins: number;
  nextCost: number;
  isDiscountedFirst: boolean;
  canSpin: boolean;
  canAfford: boolean;
}

export function getDailySpinStatus(progress: UserProgress, todayKey: string): DailySpinStatus {
  const spinsUsed = progress.dailySpinDate === todayKey ? (progress.dailySpinCount ?? 0) : 0;
  const remainingSpins = Math.max(0, MAX_DAILY_SPINS - spinsUsed);
  const isDiscountedFirst = spinsUsed === 0;
  const nextCost = isDiscountedFirst ? FIRST_SPIN_COIN_COST : REGULAR_SPIN_COIN_COST;
  const canAfford = progress.coins >= nextCost;
  return {
    spinsUsed,
    maxSpins: MAX_DAILY_SPINS,
    remainingSpins,
    nextCost,
    isDiscountedFirst,
    canSpin: remainingSpins > 0 && canAfford,
    canAfford,
  };
}

export interface WheelSpinResult {
  ok: boolean;
  reason?: 'limit_reached' | 'insufficient_coins';
  segmentIndex: number;
  segment: LuckyWheelSegment;
  resultText: string;
  costCoins: number;
  nextProgress: UserProgress;
}

export function spinLuckyWheel(
  progress: UserProgress,
  todayKey: string,
  candidateCardIds: string[],
  seed = Date.now()
): WheelSpinResult {
  const status = getDailySpinStatus(progress, todayKey);
  if (status.remainingSpins <= 0) {
    return {
      ok: false,
      reason: 'limit_reached',
      segmentIndex: 0,
      segment: LUCKY_WHEEL_SEGMENTS[0],
      resultText: 'Bé đã quay hết lượt hôm nay rồi. Mai quay tiếp nhé!',
      costCoins: status.nextCost,
      nextProgress: progress,
    };
  }
  if (!status.canAfford) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      segmentIndex: 0,
      segment: LUCKY_WHEEL_SEGMENTS[0],
      resultText: `Cần ${status.nextCost} Xu vàng để quay.`,
      costCoins: status.nextCost,
      nextProgress: progress,
    };
  }

  const totalWeight = LUCKY_WHEEL_SEGMENTS.reduce((sum, s) => sum + s.weight, 0);
  const roll = Math.abs(Math.floor(seed)) % totalWeight;
  let acc = 0;
  let segmentIndex = 0;
  for (let i = 0; i < LUCKY_WHEEL_SEGMENTS.length; i += 1) {
    acc += LUCKY_WHEEL_SEGMENTS[i].weight;
    if (roll < acc) {
      segmentIndex = i;
      break;
    }
  }
  const seg = LUCKY_WHEEL_SEGMENTS[segmentIndex];

  let next: UserProgress = {
    ...progress,
    coins: progress.coins - status.nextCost,
    dailySpinDate: todayKey,
    dailySpinCount: status.spinsUsed + 1,
    unlockedCardIds: [...progress.unlockedCardIds],
    duplicateCardCounts: { ...(progress.duplicateCardCounts ?? {}) },
    giftHistory: [...(progress.giftHistory ?? [])],
  };

  let resultText = seg.label;
  let historyKind: GiftHistoryEntry['kind'] = 'xp';

  if (seg.kind === 'xp' || seg.kind === 'jackpot') {
    next.coins += seg.amount;
    historyKind = 'coins';
  } else if (seg.kind === 'coins') {
    next.coins += seg.amount;
    historyKind = 'coins';
  } else if (seg.kind === 'pity') {
    next.pityCounter = Math.min(PITY_SSR_THRESHOLD - 1, (next.pityCounter ?? 0) + 1);
    resultText = `Tăng +1 mốc Bảo đảm SSR (${next.pityCounter}/${PITY_SSR_THRESHOLD})`;
    historyKind = 'pity';
  } else if (seg.kind === 'piece') {
    const seasons: SeasonId[] = ['winter', 'tet', 'midautumn', 'summer'];
    const g = grantSeasonalPiece(next, seasons[Math.abs(seed) % seasons.length], undefined, seed + 5);
    next = {
      ...g.nextProgress,
      dailySpinDate: todayKey,
      dailySpinCount: status.spinsUsed + 1,
      duplicateCardCounts: next.duplicateCardCounts,
      giftHistory: next.giftHistory,
    };
    resultText = g.unlockedWearable
      ? `Mảnh mới: ${g.piece.title}`
      : `Mảnh trùng: ${g.piece.title} (có thể đổi ${PIECE_SALVAGE_COINS} Xu!)`;
    historyKind = 'piece';
  } else if (seg.kind === 'card') {
    const cardById = new Map(REWARD_CARDS.map((c) => [c.id, c]));
    const locked = candidateCardIds.filter((id) => !next.unlockedCardIds.includes(id));
    const pool = locked.length > 0 ? locked : candidateCardIds;
    const rarityPool = pool.filter((id) => {
      const c = cardById.get(id);
      return c && c.rarity === seg.rarity;
    });
    const finalPool = rarityPool.length > 0 ? rarityPool : pool;
    const chosenId = finalPool[Math.abs(seed) % Math.max(1, finalPool.length)];
    if (chosenId) {
      const meta = cardById.get(chosenId);
      if (!next.unlockedCardIds.includes(chosenId)) {
        next.unlockedCardIds.push(chosenId);
        resultText = `Thẻ mới: ${meta?.name ?? chosenId}`;
      } else {
        next.duplicateCardCounts![chosenId] = (next.duplicateCardCounts![chosenId] ?? 0) + 1;
        resultText = `Thẻ trùng: ${meta?.name ?? chosenId} (đổi Xu ngay!)`;
      }
    }
    historyKind = 'card';
  }

  next.giftHistory = [
    {
      id: `spin-${Date.now()}-${seed}`,
      at: Date.now(),
      source: 'Vòng quay Xu',
      itemName: resultText,
      rarity: seg.rarity,
      kind: historyKind,
    },
    ...(next.giftHistory ?? []),
  ].slice(0, MAX_GIFT_HISTORY);

  return {
    ok: true,
    segmentIndex,
    segment: seg,
    resultText,
    costCoins: status.nextCost,
    nextProgress: next,
  };
}

