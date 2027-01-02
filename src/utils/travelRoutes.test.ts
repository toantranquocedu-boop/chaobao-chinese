import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTravelHighScore,
  getTravelPostcard,
  getTravelSecretBranchPath,
  getTravelStamp,
  getTravelStationLesson,
  makeTravelProgressKey,
  MASTER_64_STATIONS,
  STATIONS_PER_LEVEL,
  TRAVEL_HSK_LEVELS,
  TRAVEL_ROUTES,
} from '../data/travelRoutes.ts';
import {
  getBoostedDimsumOrders,
  getBoostedFallingWords,
  getBoostedFlowerPairs,
  getBoostedGrandLoop,
  getBoostedIceScramble,
  getBoostedLanternCloze,
  getBoostedMemoryPairs,
  getBoostedPandaDuel,
  getBoostedPinyinRush,
  getBoostedRadicalPuzzles,
  getBoostedSentences,
  getBoostedSilkRoadBoss,
  getBoostedSpeedSort,
  getBoostedToneQuestions,
  getBoostedWordSearchWaves,
} from '../data/travelQuestionBooster.ts';

test('HSK 2, 3, 4, 5 each have 64 unique stations split cleanly across 5 regional maps', () => {
  assert.deepEqual(TRAVEL_HSK_LEVELS, [2, 3, 4, 5]);
  assert.equal(STATIONS_PER_LEVEL, 64);
  assert.equal(MASTER_64_STATIONS.length, 64);

  for (const lv of TRAVEL_HSK_LEVELS) {
    const route = TRAVEL_ROUTES[lv];
    assert.equal(route.allStations.length, 64, `HSK ${lv} must have exactly 64 stations`);
    assert.equal(route.regions.length, 5, `HSK ${lv} must have 5 regional maps`);

    const seenIds = new Set<string>();
    const seenOrders = new Set<number>();
    for (const reg of route.regions) {
      for (const st of reg.allStations) {
        assert.ok(!seenIds.has(st.id), `Duplicate ID ${st.id} inside HSK ${lv}`);
        seenIds.add(st.id);
        assert.ok(!seenOrders.has(st.order), `Duplicate order ${st.order} inside HSK ${lv}`);
        seenOrders.add(st.order);
        if (st.isSecret) {
          assert.ok(getTravelSecretBranchPath(st, reg).length > 0, `Missing branch path for ${st.id}`);
        }
        const card = getTravelPostcard(st);
        assert.ok(card.headlineVi.length > 0 && card.phraseZh.length > 0);
        const lesson = getTravelStationLesson(st, lv);
        assert.equal(lesson.vocab.length, 8, `${st.id} HSK ${lv} should have 8 enriched vocab items`);
        assert.ok(lesson.dialogue.length >= 2);
        assert.ok(lesson.ticketPhrases.length >= 2);
        for (const tp of lesson.ticketPhrases) {
          assert.equal(tp.tokens.join(''), tp.zh, `Token mismatch in ${st.id}: ${tp.zh}`);
        }
      }
    }
    assert.equal(seenIds.size, 64);
  }
});

test('HSK 2 completion NEVER leaks into HSK 3, 4, or 5', () => {
  const legacyStamps = {
    'dhk-dongxing': { bestPct: 95, tiers: ['beginner'], stampedAt: 1000 },
    'dhk-guilin': { bestPct: 100, tiers: ['beginner'], stampedAt: 2000 },
    [makeTravelProgressKey(2, 'dhk-beijing')]: { bestPct: 88, tiers: ['beginner', 'hsk2'], stampedAt: 3000 },
    [makeTravelProgressKey(3, 'dhk-dongxing')]: { bestPct: 75, tiers: ['intermediate', 'hsk3'], stampedAt: 4000 },
  };
  const legacyHs = {
    'dhk-dongxing': { bestPoints: 820, bestPct: 95, bestCombo: 6, bestRank: 'S' as const, runs: [] },
  };

  // HSK 2 preserves all legacy 'beginner' stamps AND new hsk2:: stamps
  assert.equal(getTravelStamp(legacyStamps, 2, 'dhk-dongxing')?.bestPct, 95);
  assert.equal(getTravelStamp(legacyStamps, 2, 'dhk-guilin')?.bestPct, 100);
  assert.equal(getTravelStamp(legacyStamps, 2, 'dhk-beijing')?.bestPct, 88);
  assert.equal(getTravelHighScore(legacyHs, 2, 'dhk-dongxing')?.bestPoints, 820);

  // HSK 3, 4, 5 stay 100% isolated from HSK 2 legacy stamps!
  assert.equal(getTravelStamp(legacyStamps, 3, 'dhk-dongxing')?.bestPct, 75);
  assert.equal(getTravelStamp(legacyStamps, 4, 'dhk-dongxing'), undefined);
  assert.equal(getTravelStamp(legacyStamps, 5, 'dhk-dongxing'), undefined);
  assert.equal(getTravelStamp(legacyStamps, 3, 'dhk-guilin'), undefined);
  assert.equal(getTravelHighScore(legacyHs, 3, 'dhk-dongxing'), undefined);
});

test('Question booster raises question counts across all mini-games for HSK 2..5', () => {
  for (const lv of TRAVEL_HSK_LEVELS) {
    const sid = TRAVEL_ROUTES[lv].mainStations[0].id;
    assert.equal(getBoostedMemoryPairs(lv, sid).length, 8);
    assert.equal(getBoostedFallingWords(lv, sid).length, 12);
    assert.equal(getBoostedToneQuestions(lv, sid).length, 12);
    assert.equal(getBoostedDimsumOrders(lv, sid).length, 6);
    assert.equal(getBoostedRadicalPuzzles(lv, sid).length, 8);
    assert.equal(getBoostedPinyinRush(lv, sid).length, 14);
    assert.equal(getBoostedSentences(lv, sid).length, 8);
    assert.equal(getBoostedWordSearchWaves(lv, sid).length, 2);
    assert.equal(getBoostedPandaDuel(lv, sid).length, 12);
    assert.equal(getBoostedGrandLoop(lv, sid).length, 12);
    assert.equal(getBoostedSilkRoadBoss(lv, sid).length, 15);
    assert.equal(getBoostedFlowerPairs(lv, sid).length, 8);
    assert.equal(getBoostedLanternCloze(lv, sid).length, 10);
    assert.equal(getBoostedSpeedSort(lv, sid).length, 14);
    assert.equal(getBoostedIceScramble(lv, sid).length, 8);
  }
});
