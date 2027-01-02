import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_TRAVEL_STATIONS,
  getTravelHighScore,
  getTravelPostcard,
  getTravelSecretBranchPath,
  getTravelStamp,
  getTravelStationLesson,
  makeTravelProgressKey,
  TOTAL_TRAVEL_STATIONS,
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

test('All 5 HSK travel routes have unique stations and total 64 stops', () => {
  assert.equal(TRAVEL_HSK_LEVELS.length, 5);
  assert.equal(TOTAL_TRAVEL_STATIONS, 64);

  const seenIds = new Set<string>();
  for (const lv of TRAVEL_HSK_LEVELS) {
    const route = TRAVEL_ROUTES[lv];
    assert.ok(route.mainStations.length >= 8, `HSK ${lv} should have >= 8 main stations`);
    assert.ok(route.secretStations.length >= 2, `HSK ${lv} should have >= 2 secret stations`);
    assert.equal(route.allStations.length, route.mainStations.length + route.secretStations.length);

    for (const st of route.allStations) {
      assert.ok(!seenIds.has(st.id), `Duplicate station ID across routes: ${st.id}`);
      seenIds.add(st.id);
      if (st.isSecret) {
        assert.ok(getTravelSecretBranchPath(st, route).length > 0, `Missing branch path for ${st.id}`);
      }
      const card = getTravelPostcard(st);
      assert.ok(card.headlineVi.length > 0 && card.phraseZh.length > 0);
      const lesson = getTravelStationLesson(st, lv);
      assert.equal(lesson.vocab.length, 8, `${st.id} should have 8 enriched vocab items`);
      assert.ok(lesson.dialogue.length >= 2);
      assert.ok(lesson.ticketPhrases.length >= 2);
      for (const tp of lesson.ticketPhrases) {
        assert.equal(tp.tokens.join(''), tp.zh, `Token mismatch in ${st.id}: ${tp.zh}`);
      }
    }
  }
});

test('HSK 2 completion NEVER leaks into HSK 1, 3, 4, or 5', () => {
  // Simulate legacy stamps where the child finished HSK 2 ('beginner')
  const legacyStamps = {
    'dhk-dongxing': { bestPct: 95, tiers: ['beginner'], stampedAt: 1000 },
    'dhk-guilin': { bestPct: 100, tiers: ['beginner'], stampedAt: 2000 },
    [makeTravelProgressKey(2, 'dhk-beijing')]: { bestPct: 88, tiers: ['beginner', 'hsk2'], stampedAt: 3000 },
    [makeTravelProgressKey(3, 't3-shenzhen')]: { bestPct: 75, tiers: ['intermediate', 'hsk3'], stampedAt: 4000 },
  };
  const legacyHs = {
    'dhk-dongxing': { bestPoints: 820, bestPct: 95, bestCombo: 6, bestRank: 'S' as const, runs: [] },
  };

  // HSK 2 preserves all legacy 'beginner' stamps AND new hsk2:: stamps
  assert.equal(getTravelStamp(legacyStamps, 2, 'dhk-dongxing')?.bestPct, 95);
  assert.equal(getTravelStamp(legacyStamps, 2, 'dhk-guilin')?.bestPct, 100);
  assert.equal(getTravelStamp(legacyStamps, 2, 'dhk-beijing')?.bestPct, 88);
  assert.equal(getTravelHighScore(legacyHs, 2, 'dhk-dongxing')?.bestPoints, 820);

  // HSK 1, 3, 4, 5 MUST be completely isolated!
  assert.equal(getTravelStamp(legacyStamps, 1, 'dhk-dongxing'), undefined);
  assert.equal(getTravelStamp(legacyStamps, 3, 'dhk-dongxing'), undefined);
  assert.equal(getTravelStamp(legacyStamps, 4, 'dhk-dongxing'), undefined);
  assert.equal(getTravelStamp(legacyStamps, 5, 'dhk-dongxing'), undefined);
  assert.equal(getTravelHighScore(legacyHs, 3, 'dhk-dongxing'), undefined);

  // Completing HSK 3 station saves ONLY under HSK 3
  assert.equal(getTravelStamp(legacyStamps, 3, 't3-shenzhen')?.bestPct, 75);
  assert.equal(getTravelStamp(legacyStamps, 2, 't3-shenzhen'), undefined);
  assert.equal(getTravelStamp(legacyStamps, 4, 't3-shenzhen'), undefined);
  assert.equal(ALL_TRAVEL_STATIONS.filter((s) => s.id === 't3-shenzhen').length, 1);
});

test('Question booster raises question counts across all mini-games for HSK 1..5', () => {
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
