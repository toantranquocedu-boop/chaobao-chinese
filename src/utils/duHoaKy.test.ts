import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWordSearchGrid,
  DIMSUM_MENU,
  DIMSUM_ORDERS_BY_TIER,
  DUHOAKY_STATIONS,
  DUHOAKY_TIERS,
  FALLING_WORDS_BY_TIER,
  GRAND_LOOP_BY_TIER,
  isPinyinAnswerCorrect,
  MEMORY_PAIRS_BY_TIER,
  PANDA_DUEL_BY_TIER,
  PINYIN_RUSH_BY_TIER,
  RADICAL_PUZZLES_BY_TIER,
  SENTENCE_EXPRESS_BY_TIER,
  TONE_QUESTIONS_BY_TIER,
  WORD_SEARCH_BY_TIER,
} from '../data/duHoaKyData.ts';
import {
  ALL_DUHOAKY_STATIONS,
  computeRankFromPct,
  createMistakeKey,
  DUHOAKY_POSTCARDS,
  DUHOAKY_SECRET_STATIONS,
  FLOWER_PAIRS_BY_TIER,
  getStationGoldBenchmark,
  ICE_SCRAMBLE_BY_TIER,
  isStationUnlocked,
  LANTERN_CLOZE_BY_TIER,
  SILKROAD_BOSS_BY_TIER,
  SPEED_SORT_BY_TIER,
} from '../data/duHoaKyExpansion.ts';
import {
  DUHOAKY_STATION_LESSONS,
  getStationBonusMode,
} from '../data/duHoaKyStationExtras.ts';
import {
  HSK5_ROLEPLAY_SCENARIOS,
  isTrainSkinUnlocked,
  TRAIN_SKINS,
} from '../data/duHoaKyRoleplay.ts';

test('Du Hoa Ky route has 10 unique stations from Dong Xing to Lao Cai', () => {
  assert.equal(DUHOAKY_STATIONS.length, 10);
  assert.equal(DUHOAKY_STATIONS[0].id, 'dhk-dongxing');
  assert.equal(DUHOAKY_STATIONS[9].id, 'dhk-laocai');
  const uniqueGames = new Set(DUHOAKY_STATIONS.map((s) => s.gameType));
  assert.equal(uniqueGames.size, 10);
});

test('All 3 HSK tiers across all 10 mini-games have valid clean data', () => {
  const dishIds = new Set(DIMSUM_MENU.map((d) => d.id));
  for (const tier of DUHOAKY_TIERS.map((t) => t.id)) {
    assert.ok(MEMORY_PAIRS_BY_TIER[tier].length >= 6);
    assert.ok(FALLING_WORDS_BY_TIER[tier].length >= 6);
    assert.ok(TONE_QUESTIONS_BY_TIER[tier].length >= 6);
    for (const order of DIMSUM_ORDERS_BY_TIER[tier]) {
      for (const id of order.dishIds) {
        assert.ok(dishIds.has(id), `Missing dimsum dish id: ${id}`);
      }
    }
    assert.ok(RADICAL_PUZZLES_BY_TIER[tier].length >= 5);
    assert.ok(PINYIN_RUSH_BY_TIER[tier].length >= 6);
    for (const item of SENTENCE_EXPRESS_BY_TIER[tier]) {
      const stripped = item.target.replace(/[。！？，、.,!?]+$/g, '');
      assert.equal(item.tokens.join(''), stripped, `Token mismatch: ${item.target}`);
    }
    assert.ok(WORD_SEARCH_BY_TIER[tier].length >= 4);
    assert.ok(PANDA_DUEL_BY_TIER[tier].length >= 6);
    assert.ok(GRAND_LOOP_BY_TIER[tier].length >= 6);
  }
});

test('Pinyin rush matcher handles tones, spaces, and ü/v/u equivalence', () => {
  const sample = {
    hanzi: '旅行',
    pinyin: 'lǚxíng',
    plain: 'lv xing',
    meaning: 'du lịch',
  };
  assert.equal(isPinyinAnswerCorrect('lvxing', sample), true);
  assert.equal(isPinyinAnswerCorrect('lü xíng', sample), true);
  assert.equal(isPinyinAnswerCorrect('luxing', sample), true);
  assert.equal(isPinyinAnswerCorrect('ni hao', sample), false);
});

test('Word search 6x6 grid embeds every target word verbatim with no collisions', () => {
  for (const tier of DUHOAKY_TIERS.map((t) => t.id)) {
    const words = WORD_SEARCH_BY_TIER[tier];
    const grid = buildWordSearchGrid(words);
    assert.equal(grid.size, 6);
    assert.equal(grid.cells.length, 36);
    for (const w of words) {
      const idxs = grid.placements[w.hanzi];
      assert.ok(idxs && idxs.length === Array.from(w.hanzi).length);
      const spelled = idxs.map((i) => grid.cells[i]).join('');
      assert.equal(spelled, w.hanzi);
    }
  }
});

test('Expansion adds 5 unique secret stations (15 total) with unlock gates & postcards', () => {
  assert.equal(DUHOAKY_SECRET_STATIONS.length, 5);
  assert.equal(ALL_DUHOAKY_STATIONS.length, 15);
  const allGameTypes = new Set(ALL_DUHOAKY_STATIONS.map((s) => s.gameType));
  assert.equal(allGameTypes.size, 15);

  for (const st of ALL_DUHOAKY_STATIONS) {
    assert.ok(DUHOAKY_POSTCARDS[st.id], `Missing postcard for ${st.id}`);
    assert.ok(DUHOAKY_POSTCARDS[st.id].phraseZh.length > 0);
    assert.ok(DUHOAKY_POSTCARDS[st.id].phrasePinyin.length > 0);
    assert.ok(getStationGoldBenchmark(st, 'beginner') > 0);
  }

  assert.equal(isStationUnlocked(DUHOAKY_SECRET_STATIONS[0], 2), false);
  assert.equal(isStationUnlocked(DUHOAKY_SECRET_STATIONS[0], 3), true);
  assert.equal(isStationUnlocked(DUHOAKY_SECRET_STATIONS[4], 9), false);
  assert.equal(isStationUnlocked(DUHOAKY_SECRET_STATIONS[4], 10), true);
});

test('All 5 secret mini-games have valid complete data across all 3 HSK tiers', () => {
  for (const tier of DUHOAKY_TIERS.map((t) => t.id)) {
    assert.equal(FLOWER_PAIRS_BY_TIER[tier].length, 6);
    assert.equal(LANTERN_CLOZE_BY_TIER[tier].length, 6);
    assert.equal(SPEED_SORT_BY_TIER[tier].length, 10);
    assert.equal(ICE_SCRAMBLE_BY_TIER[tier].length, 5);
    assert.equal(SILKROAD_BOSS_BY_TIER[tier].length, 10);
    for (const q of SILKROAD_BOSS_BY_TIER[tier]) {
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    }
  }
  assert.equal(computeRankFromPct(100), 'S');
  assert.equal(computeRankFromPct(85), 'A');
  assert.equal(computeRankFromPct(60), 'B');
  assert.equal(computeRankFromPct(40), 'C');
  assert.ok(createMistakeKey('dhk-dunhuang', 'Test Q', 'Answer').length > 0);
});

test('All 15 stations have complete lesson decks, dialogues, and ticket phrases across 3 tiers', () => {
  for (const st of ALL_DUHOAKY_STATIONS) {
    const byTier = DUHOAKY_STATION_LESSONS[st.id];
    assert.ok(byTier, `Missing station lessons for ${st.id}`);
    const mode = getStationBonusMode(st.id);
    assert.ok(mode === 'speed-link' || mode === 'ticket-builder');
    for (const tier of DUHOAKY_TIERS.map((t) => t.id)) {
      const lesson = byTier[tier];
      assert.ok(lesson.titleVi.length > 0);
      assert.ok(lesson.tipVi.length > 0);
      assert.equal(lesson.vocab.length, 5, `${st.id} ${tier} vocab should have 5 items`);
      assert.ok(lesson.dialogue.length >= 2, `${st.id} ${tier} dialogue should have 2 lines`);
      assert.ok(lesson.ticketPhrases.length >= 2, `${st.id} ${tier} ticket phrases >= 2`);
      for (const v of lesson.vocab) {
        assert.ok(v.hanzi.length > 0 && v.pinyin.length > 0 && v.meaning.length > 0);
      }
      for (const tp of lesson.ticketPhrases) {
        assert.equal(tp.tokens.join(''), tp.zh, `Token mismatch in ${st.id} ${tier}: ${tp.zh}`);
      }
    }
  }
});

test('Unlockable 3D train skins and HSK 5 roleplay scenarios are valid and complete', () => {
  assert.equal(TRAIN_SKINS.length, 4);
  const emerald = TRAIN_SKINS[0];
  const silk = TRAIN_SKINS[3];
  assert.equal(emerald.id, 'emerald');
  assert.equal(isTrainSkinUnlocked(emerald, 0, false), true);
  assert.equal(isTrainSkinUnlocked(silk, 2, false), false);
  assert.equal(isTrainSkinUnlocked(silk, 6, false), true);
  assert.equal(isTrainSkinUnlocked(silk, 1, true), true);

  assert.equal(HSK5_ROLEPLAY_SCENARIOS.length, 8);
  const validStationIds = new Set(ALL_DUHOAKY_STATIONS.map((s) => s.id));
  for (const sc of HSK5_ROLEPLAY_SCENARIOS) {
    assert.ok(validStationIds.has(sc.stationId), `Unknown stationId: ${sc.stationId}`);
    assert.ok(sc.turns.length >= 1);
    for (const turn of sc.turns) {
      assert.equal(turn.options.length, 3);
      assert.ok(turn.options.some((o) => o.score === 100));
      for (const opt of turn.options) {
        assert.ok(opt.zh.length > 0 && opt.pinyin.length > 0 && opt.vi.length > 0);
      }
    }
  }
});

