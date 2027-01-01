import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeKidSentence, generateBuiltInChaoReply } from './chaoAi.ts';

test('AI Chao detects A比B + 很 error and strips 很 cleanly', () => {
  const res = analyzeKidSentence('飞机比火车很快。', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(res.issues && res.issues.length > 0);
  assert.equal(res.betterHanzi, '飞机比火车快。');
  assert.ok(res.score < 85);
});

test('AI Chao detects question word + 吗 redundancy', () => {
  const res = analyzeKidSentence('你周末想去哪里吗？', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(res.issues && res.issues.some((i) => i.wrong.includes('吗')));
  assert.equal(res.betterHanzi, '你周末想去哪里？');
});

test('AI Chao detects missing result complement in 把 sentence', () => {
  const res = analyzeKidSentence('我把作业写', 'Khôi Nguyên', 'HSK 3');
  assert.ok(res.issues && res.issues.length > 0);
  assert.equal(res.betterHanzi, '我把作业写完了。');
});

test('AI Chao detects 的/得 confusion after action verb', () => {
  const res = analyzeKidSentence('她说中文说的很好。', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(res.issues && res.issues.some((i) => i.right.includes('得')));
  assert.equal(res.betterHanzi, '她说中文说得很好。');
});

test('AI Chao detects Vietnamese-style 有 + adjective error', () => {
  const res = analyzeKidSentence('今天我有开心。', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(res.issues && res.issues.some((i) => i.right.includes('很开心')));
  assert.equal(res.betterHanzi, '今天我很开心。');
});

test('AI Chao rewards HSK 5 connectors and suggests upgrades for simple sentences', () => {
  const advanced = analyzeKidSentence(
    '学习中文不仅能了解文化，而且能交到更多朋友。',
    'Khôi Nguyên',
    'Giao tiếp + HSK 5'
  );
  assert.equal(advanced.issues, undefined);
  assert.ok(advanced.score >= 92);
  assert.ok(advanced.grammarPattern?.includes('不仅'));

  const simple = analyzeKidSentence('我喜欢阅读历史故事。', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(simple.hsk5UpgradeHanzi && simple.hsk5UpgradeHanzi.includes('不仅'));
  assert.ok(simple.hsk5NoteVi && simple.hsk5NoteVi.length > 0);

  const because = analyzeKidSentence('因为下雨，所以我没去。', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(because.hsk5UpgradeHanzi?.includes('由于'));
  assert.ok(because.hsk5UpgradeHanzi?.includes('因此'));

  const reply = generateBuiltInChaoReply('飞机比火车很快。', 'Khôi Nguyên', 'grammar', 'Giao tiếp + HSK 5');
  assert.ok(reply.hanzi.includes('飞机比火车快'));
  assert.ok(reply.analysis?.issues && reply.analysis.issues.length > 0);
});

test('AI Chao catches bare 把, separable verb order, 有很热, and ignores 十分钟', () => {
  const bareBa = analyzeKidSentence('我把苹果', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(bareBa.issues && bareBa.issues.length > 0);

  const sepVerb = analyzeKidSentence('我明天想见面他', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(sepVerb.issues && sepVerb.issues.some((i) => i.right.includes('跟他见面')));
  assert.equal(sepVerb.betterHanzi, '我明天想跟他见面');

  const youHenRe = analyzeKidSentence('今天有很热', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(youHenRe.issues && youHenRe.issues.some((i) => i.wrong === '有很热' && i.right === '很热'));
  assert.equal(youHenRe.betterHanzi, '今天很热');

  const tenMin = analyzeKidSentence('他比我早到十分钟', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.equal(tenMin.issues, undefined);

  const interesting = analyzeKidSentence('这本书很有意思', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.equal(interesting.issues, undefined);

  const dupAdv = analyzeKidSentence('今天很非常热', 'Khôi Nguyên', 'Giao tiếp + HSK 5');
  assert.ok(dupAdv.issues && dupAdv.issues.length > 0);
  assert.equal(dupAdv.betterHanzi, '今天非常热');
});

