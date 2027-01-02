import test from 'node:test';
import assert from 'node:assert/strict';
import { SEASON_EVENT_MAP, WEARABLE_MAP } from '../data/seasonalOutfits';
import {
  calculateGiftCartSummary,
  checkoutGiftCart,
  fuseDuplicatesIntoCard,
  getDailyMilestoneTargets,
  getSeasonProgress,
  grantSeasonalPiece,
  purchaseCardWithXp,
  purchaseWearableWithXp,
  toggleEquipWearable,
} from './rewardSystem';
import type { GiftCartItem } from './rewardSystem';
import { createInitialProgress } from './storage';

test('getDailyMilestoneTargets computes Duolingo 3-tile daily cadence from lessonsPerPiece', () => {
  assert.deepEqual(getDailyMilestoneTargets(2), [2, 4, 6]);
  assert.deepEqual(getDailyMilestoneTargets(3), [3, 5, 7]);
  assert.deepEqual(getDailyMilestoneTargets(4), [4, 6, 8]);
  assert.deepEqual(getDailyMilestoneTargets(6), [6, 8, 10]);
});

test('grantSeasonalPiece unlocks wearable item and completes seasonal set with bonus XP', () => {
  let state = createInitialProgress();
  // Initial state starts with p-winter-1; grant the remaining 3 winter pieces
  const winter = SEASON_EVENT_MAP.winter;
  const remaining = winter.pieces.slice(1);

  remaining.forEach((piece, i) => {
    const outcome = grantSeasonalPiece(state, 'winter', piece.id);
    assert.equal(outcome.isDuplicate, false);
    assert.equal(outcome.unlockedWearable?.id, piece.wearableId);
    assert.equal(outcome.completedSeasonNow, i === remaining.length - 1);
    state = outcome.nextProgress;
  });

  const stat = getSeasonProgress('winter', state.ownedPieceIds);
  assert.equal(stat.collected, 4);
  assert.equal(stat.isComplete, true);
  assert.ok(state.claimedSeasonBonusIds.includes('winter'));
  assert.ok(state.spendableXp >= 40 + winter.bonusXp);
});

test('duplicate pieces accumulate and 10 duplicates fuse cleanly into 1 collectible card', () => {
  let state = createInitialProgress();
  // Grant the same starter piece 9 times -> still below threshold (10)
  for (let i = 0; i < 9; i += 1) {
    const outcome = grantSeasonalPiece(state, 'winter', 'p-winter-1');
    assert.equal(outcome.isDuplicate, true);
    assert.equal(outcome.readyToFuseCard, false);
    state = outcome.nextProgress;
  }
  assert.equal(state.duplicatePieceCount, 9);
  const blocked = fuseDuplicatesIntoCard(state, 'card-monkey');
  assert.equal(blocked.ok, false);

  // 10th duplicate reaches threshold -> ready to fuse into collectible card!
  const tenth = grantSeasonalPiece(state, 'winter', 'p-winter-1');
  assert.equal(tenth.readyToFuseCard, true);
  state = tenth.nextProgress;
  assert.equal(state.duplicatePieceCount, 10);

  const fused = fuseDuplicatesIntoCard(state, 'card-monkey');
  assert.equal(fused.ok, true);
  assert.equal(fused.nextProgress.duplicatePieceCount, 0);
  assert.ok(fused.nextProgress.unlockedCardIds.includes('card-monkey'));
});

test('purchaseWearableWithXp deducts XP, auto-equips item, and blocks duplicate/insufficient buys', () => {
  const crown = WEARABLE_MAP['hat-special-crown'];
  assert.ok(crown);
  const state = { ...createInitialProgress(), spendableXp: crown.xpCost + 20 };

  const buy1 = purchaseWearableWithXp(state, crown.id);
  assert.equal(buy1.ok, true);
  assert.equal(buy1.nextProgress.spendableXp, state.spendableXp - crown.xpCost);
  assert.ok(buy1.nextProgress.ownedWearableIds.includes(crown.id));
  assert.equal(buy1.nextProgress.equippedCostume.hat, crown.id);

  // Buying same item twice fails
  const buyAgain = purchaseWearableWithXp(buy1.nextProgress, crown.id);
  assert.equal(buyAgain.ok, false);
  assert.equal(buyAgain.reason, 'already_owned');

  // Buying expensive item with insufficient XP fails
  const brokeState = { ...buy1.nextProgress, spendableXp: 5 };
  const tooExpensive = purchaseWearableWithXp(brokeState, 'outfit-special-hero');
  assert.equal(tooExpensive.ok, false);
  assert.equal(tooExpensive.reason, 'insufficient_xp');
});

test('purchaseCardWithXp unlocks collectible card directly using XP', () => {
  const state = { ...createInitialProgress(), spendableXp: 250 };
  const res = purchaseCardWithXp(state, 'card-dragon', 240);
  assert.equal(res.ok, true);
  assert.equal(res.nextProgress.spendableXp, 10);
  assert.ok(res.nextProgress.unlockedCardIds.includes('card-dragon'));
});

test('toggleEquipWearable equips and unequips clothing slots cleanly on base character', () => {
  const equipped = toggleEquipWearable({}, 'hat', 'hat-winter-beanie');
  assert.equal(equipped.hat, 'hat-winter-beanie');

  const unequipped = toggleEquipWearable(equipped, 'hat', 'hat-winter-beanie');
  assert.equal(unequipped.hat, undefined);
});

test('calculateGiftCartSummary applies 10% combo discount for 2+ gifts and checks affordability', () => {
  const single: GiftCartItem[] = [
    { cartKey: 'w-1', kind: 'wearable', refId: 'hat-summer-straw', name: 'Mũ Cói', subtitle: '草帽', xpCost: 45 },
  ];
  const s1 = calculateGiftCartSummary(single, 120);
  assert.equal(s1.hasComboDiscount, false);
  assert.equal(s1.discountXp, 0);
  assert.equal(s1.totalXp, 45);
  assert.equal(s1.canAfford, true);

  const combo: GiftCartItem[] = [
    ...single,
    { cartKey: 'box-jade-1', kind: 'mystery-box', refId: 'box-jade', name: 'Hộp Ngọc Bích', subtitle: '翡翠礼盒', xpCost: 75 },
  ];
  const s2 = calculateGiftCartSummary(combo, 120);
  assert.equal(s2.subtotalXp, 120);
  assert.equal(s2.hasComboDiscount, true);
  assert.equal(s2.discountXp, 12);
  assert.equal(s2.totalXp, 108);
  assert.equal(s2.canAfford, true);
  assert.equal(s2.remainingXp, 12);
});

test('checkoutGiftCart unlocks outfits, mystery boxes, bonus coins, and cards atomically', () => {
  const state = { ...createInitialProgress(), spendableXp: 200 };
  const cart: GiftCartItem[] = [
    { cartKey: 'w-crown', kind: 'wearable', refId: 'hat-special-crown', name: 'Vương Miện', subtitle: '学霸皇冠', xpCost: 110 },
    { cartKey: 'box-jade', kind: 'mystery-box', refId: 'box-jade', name: 'Hộp Ngọc Bích', subtitle: '翡翠礼盒', xpCost: 75 },
  ];
  // Subtotal = 185, 10% discount = 18 -> Total = 167 XP
  const res = checkoutGiftCart(state, cart, ['card-dragon', 'card-monkey'], 2);
  assert.equal(res.ok, true);
  assert.equal(res.summary.totalXp, 167);
  assert.equal(res.nextProgress.spendableXp, 33);
  assert.ok(res.nextProgress.ownedWearableIds.includes('hat-special-crown'));
  assert.equal(res.nextProgress.equippedCostume.hat, 'hat-special-crown');
  assert.equal(res.bonusCoinsGained, 10);
  assert.equal(res.nextProgress.coins, state.coins + 10);
  assert.equal(res.unlockedCardIds.length, 1);

  // Insufficient XP blocks checkout without mutating state
  const lowXpRes = checkoutGiftCart({ ...state, spendableXp: 50 }, cart, ['card-dragon'], 2);
  assert.equal(lowXpRes.ok, false);
  assert.equal(lowXpRes.reason, 'insufficient_xp');
});

test('SSR pity triggers on 5th non-SSR pull and resets counter to 0', async () => {
  const { PITY_SSR_THRESHOLD } = await import('../data/boutiqueExtras');
  let state = { ...createInitialProgress(), spendableXp: 500, pityCounter: PITY_SSR_THRESHOLD - 1 };
  const cart: GiftCartItem[] = [
    { cartKey: 'box-lacquer', kind: 'mystery-box', refId: 'box-lacquer-silk', name: 'Hộp Son Mộc', subtitle: '朱漆锦盒', xpCost: 55 },
  ];
  const res = checkoutGiftCart(state, cart, ['card-dragon', 'card-monkey'], 1);
  assert.equal(res.ok, true);
  assert.equal(res.nextProgress.pityCounter, 0);
  assert.ok((res.nextProgress.giftHistory ?? []).length > 0);
  const hasSsrDrop = res.revealedDrops?.some((d) => d.rarity === 'SSR') || res.triggeredSsrPity;
  assert.equal(Boolean(hasSsrDrop), true);
});

test('recycleDuplicatePieces and recycleDuplicateCard convert extras cleanly into Xu', async () => {
  const { recycleDuplicateCard, recycleDuplicatePieces } = await import('./rewardSystem');
  const start = {
    ...createInitialProgress(),
    coins: 50,
    duplicatePieceCount: 3,
    duplicateCardCounts: { 'card-dragon': 2 },
  };
  const pRes = recycleDuplicatePieces(start, 2);
  assert.equal(pRes.ok, true);
  assert.equal(pRes.coinsGained, 12);
  assert.equal(pRes.nextProgress.duplicatePieceCount, 1);
  assert.equal(pRes.nextProgress.coins, 62);

  const cRes = recycleDuplicateCard(pRes.nextProgress, 'card-dragon', 1);
  assert.equal(cRes.ok, true);
  assert.ok(cRes.coinsGained >= 6);
  assert.equal(cRes.nextProgress.duplicateCardCounts?.['card-dragon'], 1);
  assert.equal(cRes.nextProgress.coins, 62 + cRes.coinsGained);
});

test('getDailyDeals returns 3 deterministic discounted items per date key', async () => {
  const { getDailyDeals } = await import('./rewardSystem');
  const a1 = getDailyDeals('2026-12-31');
  const a2 = getDailyDeals('2026-12-31');
  assert.equal(a1.length, 3);
  assert.deepEqual(a1, a2);
  a1.forEach((d) => {
    assert.ok(d.discountedXp < d.originalXp);
    assert.ok(d.discountPct >= 20);
  });
});

test('spinLuckyWheel charges 150 Xu first daily spin, 260 Xu after, and logs history', async () => {
  const { getDailySpinStatus, spinLuckyWheel } = await import('./rewardSystem');
  const start = { ...createInitialProgress(), coins: 450 };
  const s0 = getDailySpinStatus(start, '2026-12-31');
  assert.equal(s0.nextCost, 150);
  assert.equal(s0.isDiscountedFirst, true);

  const spin1 = spinLuckyWheel(start, '2026-12-31', ['card-dragon'], 7);
  assert.equal(spin1.ok, true);
  assert.equal(spin1.costCoins, 150);
  assert.equal(spin1.nextProgress.dailySpinCount, 1);
  assert.ok((spin1.nextProgress.giftHistory ?? []).length === 1);

  const s1 = getDailySpinStatus(spin1.nextProgress, '2026-12-31');
  assert.equal(s1.nextCost, 260);
  assert.equal(s1.isDiscountedFirst, false);
});

test('purchaseExtraCosmetic unlocks and equips new 3D backdrops, pets, frames, and titles', async () => {
  const { purchaseExtraCosmetic } = await import('./rewardSystem');
  let state = { ...createInitialProgress(), spendableXp: 1500 };

  const bRes = purchaseExtraCosmetic(state, 'backdrop', 'backdrop-bamboo-moon');
  assert.equal(bRes.ok, true);
  assert.equal(bRes.nextProgress.equippedBackdropId, 'backdrop-bamboo-moon');
  state = bRes.nextProgress;

  const pRes = purchaseExtraCosmetic(state, 'pet', 'pet-jade-dragon');
  assert.equal(pRes.ok, true);
  assert.equal(pRes.nextProgress.equippedPetId, 'pet-jade-dragon');
  state = pRes.nextProgress;

  const fRes = purchaseExtraCosmetic(state, 'frame', 'frame-dragon-gold');
  assert.equal(fRes.ok, true);
  assert.equal(fRes.nextProgress.equippedFrameId, 'frame-dragon-gold');
  state = fRes.nextProgress;

  const tRes = purchaseExtraCosmetic(state, 'title', 'title-hsk3');
  assert.equal(tRes.ok, true);
  assert.equal(tRes.nextProgress.activeTitleId, 'title-hsk3');
});
