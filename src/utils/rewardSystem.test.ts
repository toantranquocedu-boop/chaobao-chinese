import test from 'node:test';
import assert from 'node:assert/strict';
import { SEASON_EVENT_MAP, WEARABLE_MAP } from '../data/seasonalOutfits';
import {
  fuseDuplicatesIntoCard,
  getDailyMilestoneTargets,
  getSeasonProgress,
  grantSeasonalPiece,
  purchaseCardWithXp,
  purchaseWearableWithXp,
  toggleEquipWearable,
} from './rewardSystem';
import { createInitialProgress } from './storage';

test('getDailyMilestoneTargets computes Duolingo 3-tile daily cadence from lessonsPerPiece', () => {
  assert.deepEqual(getDailyMilestoneTargets(1), [1, 2, 3]);
  assert.deepEqual(getDailyMilestoneTargets(2), [2, 3, 4]);
  assert.deepEqual(getDailyMilestoneTargets(3), [3, 4, 5]);
  assert.deepEqual(getDailyMilestoneTargets(4), [4, 5, 6]);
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
  assert.ok(state.spendableXp >= 120 + winter.bonusXp);
});

test('duplicate pieces accumulate and 5 duplicates fuse cleanly into 1 collectible card', () => {
  let state = createInitialProgress();
  // Grant the same starter piece 4 times -> still below threshold (5)
  for (let i = 0; i < 4; i += 1) {
    const outcome = grantSeasonalPiece(state, 'winter', 'p-winter-1');
    assert.equal(outcome.isDuplicate, true);
    assert.equal(outcome.readyToFuseCard, false);
    state = outcome.nextProgress;
  }
  assert.equal(state.duplicatePieceCount, 4);
  const blocked = fuseDuplicatesIntoCard(state, 'card-monkey');
  assert.equal(blocked.ok, false);

  // 5th duplicate reaches threshold -> ready to fuse into collectible card!
  const fifth = grantSeasonalPiece(state, 'winter', 'p-winter-1');
  assert.equal(fifth.readyToFuseCard, true);
  state = fifth.nextProgress;
  assert.equal(state.duplicatePieceCount, 5);

  const fused = fuseDuplicatesIntoCard(state, 'card-monkey');
  assert.equal(fused.ok, true);
  assert.equal(fused.nextProgress.duplicatePieceCount, 0);
  assert.ok(fused.nextProgress.unlockedCardIds.includes('card-monkey'));
});

test('purchaseWearableWithXp deducts XP, auto-equips item, and blocks duplicate/insufficient buys', () => {
  const state = createInitialProgress(); // starts with 120 spendableXp
  const crown = WEARABLE_MAP['hat-special-crown'];
  assert.ok(crown);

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
  const state = createInitialProgress();
  const res = purchaseCardWithXp(state, 'card-dragon', 95);
  assert.equal(res.ok, true);
  assert.equal(res.nextProgress.spendableXp, state.spendableXp - 95);
  assert.ok(res.nextProgress.unlockedCardIds.includes('card-dragon'));
});

test('toggleEquipWearable equips and unequips clothing slots cleanly on base character', () => {
  const equipped = toggleEquipWearable({}, 'hat', 'hat-winter-beanie');
  assert.equal(equipped.hat, 'hat-winter-beanie');

  const unequipped = toggleEquipWearable(equipped, 'hat', 'hat-winter-beanie');
  assert.equal(unequipped.hat, undefined);
});
