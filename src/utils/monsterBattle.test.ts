import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MONSTER_STAGES,
  BATTLE_SKILLS,
  BOSS_RAGE_MAX,
  DAILY_BATTLE_LIMIT,
  MONSTER_MAX_HITS,
  getBattleVocabPool,
  getBossRageGain,
  getBossSkill,
  generateBattleQuestion,
  rollBossVictoryChest,
  calculateSkillDamage,
  calculateMonsterAttackDamage,
  computeBattleRewards,
} from './monsterBattle';
import {
  BOY_NAMES,
  GIRL_NAMES,
  RAID_ALLIES_CATALOG,
  TOTAL_SQUAD_NAMES,
  pickRandomRaidSquad,
} from './raidSquad';

test('Monster battle has 8 escalating mythical beasts (10 hits each), daily limit 2, and 8 player skills', () => {
  assert.equal(MONSTER_STAGES.length, 8);
  assert.equal(new Set(MONSTER_STAGES.map((m) => m.id)).size, 8);
  assert.equal(DAILY_BATTLE_LIMIT, 2);
  assert.equal(MONSTER_MAX_HITS, 10);
  assert.equal(BATTLE_SKILLS.length, 8);
  assert.equal(BOSS_RAGE_MAX, 100);
  for (const st of MONSTER_STAGES) {
    assert.equal(st.maxHp, 10, `${st.name} must require exactly 10 hits to defeat`);
    assert.ok(st.imagePath.startsWith('/battle/monster-') && st.imagePath.endsWith('.webp'));
    assert.ok(getBossRageGain(st) > 0);
    const norm = getBossSkill(st, false);
    const ult = getBossSkill(st, true);
    assert.equal(norm.isUltimate, false);
    assert.equal(ult.isUltimate, true);
    assert.ok(ult.damageMult > norm.damageMult);
  }
  for (let i = 1; i < MONSTER_STAGES.length; i += 1) {
    assert.ok(MONSTER_STAGES[i].attack >= MONSTER_STAGES[i - 1].attack);
    assert.ok(MONSTER_STAGES[i].xpReward > MONSTER_STAGES[i - 1].xpReward);
  }
  assert.equal(MONSTER_STAGES[MONSTER_STAGES.length - 1].isBoss, true);
});

test('Battle vocab pool excludes HSK 1 and supports HSK 2..5 filters', () => {
  for (const lvl of ['all', 2, 3, 4, 5] as const) {
    const pool = getBattleVocabPool(lvl);
    assert.ok(pool.length >= 20, `Pool for ${lvl} should be substantial`);
  }
});

test('generateBattleQuestion returns 4 unique options with varied HSK types & zero spoiler audio', () => {
  for (const lvl of [2, 3, 4, 5] as const) {
    const recent = new Set<string>();
    const seenKinds = new Set<string>();
    for (let turn = 0; turn < 14; turn += 1) {
      const q = generateBattleQuestion(lvl, recent, turn);
      recent.add(q.target.id);
      seenKinds.add(q.kind);
      assert.equal(q.options.length, 4, `HSK ${lvl} turn ${turn} (${q.kind}) must have 4 options`);
      assert.equal(
        q.options.filter((o) => o.isCorrect).length,
        1,
        `HSK ${lvl} turn ${turn} must have exactly 1 correct answer`
      );
      assert.equal(
        new Set(q.options.map((o) => o.id)).size,
        4,
        `HSK ${lvl} turn ${turn} must have unique option ids`
      );
      if (q.kind === 'vi-to-zh' || q.kind === 'cloze' || q.kind === 'hanzi-to-pinyin' || q.kind === 'pinyin-to-vi') {
        assert.equal(q.showPromptAudio, false, `${q.kind} must not spoil audio before answering`);
      }
      if (q.kind === 'cloze') {
        assert.ok(q.promptMain.includes('＿＿＿'), 'cloze prompt must blank out target word');
      }
    }
    assert.ok(seenKinds.size >= 4, `HSK ${lvl} should cover at least 4 distinct question types`);
  }
});

test('Skill damage scales with combo, ice freezes, and shield mitigates monster attack', () => {
  const slash = BATTLE_SKILLS.find((s) => s.id === 'slash')!;
  const dragon = BATTLE_SKILLS.find((s) => s.id === 'dragon')!;
  const phoenix = BATTLE_SKILLS.find((s) => s.id === 'phoenix')!;
  const low = calculateSkillDamage(slash, 1);
  const high = calculateSkillDamage(slash, 4);
  assert.ok(high.damage > low.damage);
  assert.equal(high.isCrit, true);
  assert.equal(calculateSkillDamage(dragon, 1).isCrit, true);
  assert.ok(calculateSkillDamage(phoenix, 1).damage > calculateSkillDamage(dragon, 1).damage);

  const stage = MONSTER_STAGES[1];
  const unshielded = calculateMonsterAttackDamage(stage, false, false);
  const frozen = calculateMonsterAttackDamage(stage, false, true);
  const shielded = calculateMonsterAttackDamage(stage, true, false);
  const ultimate = calculateMonsterAttackDamage(stage, false, false, true);
  const shieldedUlt = calculateMonsterAttackDamage(stage, true, false, true);
  assert.equal(unshielded.blocked, false);
  assert.equal(frozen.slowed, true);
  assert.ok(frozen.damage < unshielded.damage);
  assert.equal(shielded.blocked, true);
  assert.ok(shielded.damage < unshielded.damage);
  assert.equal(ultimate.isUltimate, true);
  assert.ok(ultimate.damage > unshielded.damage);
  assert.ok(shieldedUlt.damage < ultimate.damage);
});

test('computeBattleRewards awards bonus on victory and consolation XP on defeat', () => {
  const stage = MONSTER_STAGES[0];
  const win = computeBattleRewards(stage, true, 4, 3);
  const lose = computeBattleRewards(stage, false, 2, 1);
  assert.ok(win.xp > stage.xpReward);
  assert.ok(win.coins > stage.coinReward);
  assert.ok(lose.xp > 0 && lose.xp < win.xp);
  assert.ok(lose.coins > 0 && lose.coins < win.coins);
});

test('rollBossVictoryChest returns balanced SSR/SR/R cards, rare 3D train skin, puzzle pieces, or coin bags', () => {
  const ssr = rollBossVictoryChest(0.02);
  const train = rollBossVictoryChest(0.10);
  const sr = rollBossVictoryChest(0.25);
  const r = rollBossVictoryChest(0.45);
  const piece = rollBossVictoryChest(0.70);
  const coins = rollBossVictoryChest(0.90);
  const jackpot = rollBossVictoryChest(0.98);
  assert.equal(ssr.kind, 'card');
  if (ssr.kind === 'card') assert.equal(ssr.rarity, 'SSR');
  assert.equal(train.kind, 'train');
  assert.equal(sr.kind, 'card');
  if (sr.kind === 'card') assert.equal(sr.rarity, 'SR');
  assert.equal(r.kind, 'card');
  if (r.kind === 'card') assert.equal(r.rarity, 'R');
  assert.equal(piece.kind, 'piece');
  assert.equal(coins.kind, 'coins');
  assert.ok(coins.bonusCoins >= 18);
  assert.equal(jackpot.kind, 'coins');
  assert.ok(jackpot.bonusCoins > coins.bonusCoins);
});

test('Raid squad has 20 unique sprites, 250 unique Vietnamese names, and picks 7-8 rotating heroes', () => {
  assert.equal(RAID_ALLIES_CATALOG.length, 20);
  assert.equal(new Set(RAID_ALLIES_CATALOG.map((a) => a.src)).size, 20);
  assert.equal(RAID_ALLIES_CATALOG.filter((a) => a.gender === 'boy').length, 10);
  assert.equal(RAID_ALLIES_CATALOG.filter((a) => a.gender === 'girl').length, 10);

  const uniqueBoys = new Set(BOY_NAMES.map((n) => n.toLowerCase()));
  const uniqueGirls = new Set(GIRL_NAMES.map((n) => n.toLowerCase()));
  assert.equal(uniqueBoys.size, BOY_NAMES.length, 'Boy names must be unique');
  assert.equal(uniqueGirls.size, GIRL_NAMES.length, 'Girl names must be unique');
  assert.ok(TOTAL_SQUAD_NAMES >= 200, `Expected >=200 names, got ${TOTAL_SQUAD_NAMES}`);

  const sizes = new Set<number>();
  const nameSets: string[] = [];
  for (let seed = 1; seed <= 20; seed += 1) {
    const squad = pickRandomRaidSquad('Khôi Nguyên', '/battle/cutouts/hero-default.webp', seed);
    assert.ok(squad.length === 7 || squad.length === 8, `Unexpected squad size ${squad.length}`);
    sizes.add(squad.length);
    assert.equal(new Set(squad.map((m) => m.src)).size, squad.length, 'No duplicate sprites per battle');
    assert.equal(new Set(squad.map((m) => m.name.toLowerCase())).size, squad.length, 'No duplicate names per battle');
    const leader = squad.find((m) => m.isLeader);
    assert.ok(leader && leader.name === 'Khôi Nguyên' && leader.orbitSlot === 3);
    nameSets.push(squad.map((m) => m.name).sort().join('|'));
  }
  assert.equal(sizes.size, 2, 'Should vary between 7 and 8 heroes');
  assert.ok(new Set(nameSets).size >= 15, 'Squad names should rotate widely across battles');
});
