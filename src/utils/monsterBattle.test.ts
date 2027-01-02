import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MONSTER_STAGES,
  BATTLE_SKILLS,
  DAILY_BATTLE_LIMIT,
  MONSTER_MAX_HITS,
  getBattleVocabPool,
  generateBattleQuestion,
  calculateSkillDamage,
  calculateMonsterAttackDamage,
  computeBattleRewards,
} from './monsterBattle';

test('Monster battle has 8 escalating mythical beasts (10 hits each), daily limit 2, and 6 skills', () => {
  assert.equal(MONSTER_STAGES.length, 8);
  assert.equal(DAILY_BATTLE_LIMIT, 2);
  assert.equal(MONSTER_MAX_HITS, 10);
  assert.equal(BATTLE_SKILLS.length, 6);
  for (const st of MONSTER_STAGES) {
    assert.equal(st.maxHp, 10, `${st.name} must require exactly 10 hits to defeat`);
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
  assert.equal(unshielded.blocked, false);
  assert.equal(frozen.slowed, true);
  assert.ok(frozen.damage < unshielded.damage);
  assert.equal(shielded.blocked, true);
  assert.ok(shielded.damage < unshielded.damage);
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
