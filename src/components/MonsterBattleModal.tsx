import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  Flame,
  Heart,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  Sword,
  Swords,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import type { EquippedCostume, VocabItem } from '../types/learning';
import { getCharacter3DPortrait } from './CustomizableCharacter';
import { speakChinese, stopSpeaking } from '../utils/audio';
import { playBattleSfx } from '../utils/monsterBattleSfx';
import {
  BATTLE_SKILLS,
  DAILY_BATTLE_LIMIT,
  ENERGY_PER_CORRECT,
  HERO_MAX_HP,
  MAX_ENERGY,
  MONSTER_MAX_HITS,
  MONSTER_STAGES,
  calculateMonsterAttackDamage,
  computeBattleRewards,
  generateBattleQuestion,
  getBattleVocabPool,
  loadDailyBattleState,
  saveDailyBattleCompletion,
  type BattleHskFilter,
  type BattleQuestion,
  type BattleSkill,
  type DailyBattleState,
  type SkillId,
} from '../utils/monsterBattle';
import { pickRandomRaidSquad } from '../utils/raidSquad';

const MONSTER_CUTOUT_MAP: Record<string, string> = {
  'jade-slime': '/battle/cutouts/jade-dragon.webp',
  'fire-fox': '/battle/cutouts/fire-fox.webp',
  'stone-golem': '/battle/cutouts/golden-crane.webp',
  'thunder-qilin': '/battle/cutouts/thunder-qilin.webp',
  'frost-tiger': '/battle/cutouts/frost-tiger.webp',
  'fire-phoenix': '/battle/cutouts/fire-phoenix.webp',
  'black-tortoise': '/battle/cutouts/black-tortoise.webp',
  'shadow-dragon': '/battle/cutouts/shadow-dragon.webp',
  'witch-cat': '/battle/cutouts/witch-cat.webp',
  'cute-bee': '/battle/cutouts/cute-bee.webp',
  'lantern-pumpkin': '/battle/cutouts/lantern-pumpkin.webp',
  'tea-ghost': '/battle/cutouts/tea-ghost.webp',
  'bone-archer': '/battle/cutouts/bone-archer.webp',
  'horn-imp': '/battle/cutouts/horn-imp.webp',
  'purple-reaper': '/battle/cutouts/purple-reaper.webp',
  'mushroom-knight': '/battle/cutouts/mushroom-knight.webp',
  'moss-mech': '/battle/cutouts/moss-mech.webp',
  'dark-hatchling': '/battle/cutouts/dark-hatchling.webp',
};

const SPARK_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

function getHeroAvatarCutout(portraitSrc: string): string {
  if (portraitSrc.includes('imperial')) return '/battle/cutouts/hero-imperial.webp';
  if (portraitSrc.includes('tet')) return '/battle/cutouts/hero-tet.webp';
  if (portraitSrc.includes('hanfu')) return '/battle/cutouts/hero-hanfu.webp';
  return '/battle/cutouts/hero-default.webp';
}

export interface MonsterBattleModalProps {
  open: boolean;
  childName: string;
  equippedCostume: EquippedCostume;
  showPinyin: boolean;
  speechRate: number;
  soundFx: boolean;
  onClose: () => void;
  onBattleComplete: (xp: number, coins: number, stageName: string, won: boolean) => void;
  onSaveWordToReview?: (item: VocabItem) => void;
}

type BattlePhase = 'lobby' | 'question' | 'skill' | 'animating' | 'wrong' | 'victory' | 'defeat';

interface FloatingText {
  id: number;
  side: 'hero' | 'monster';
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'shield' | 'miss';
}

const HSK_LOBBY_CARDS: Array<{
  level: 2 | 3 | 4 | 5;
  title: string;
  tag: string;
  desc: string;
  color: string;
  accentBg: string;
}> = [
  {
    level: 2,
    title: 'HSK 2 · Cơ bản',
    tag: 'Khởi động',
    desc: 'Từ vựng gần gũi, 7 dạng câu hỏi có gợi ý nghĩa & Pinyin.',
    color: '#059669',
    accentBg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
  },
  {
    level: 3,
    title: 'HSK 3 · Trung cấp',
    tag: 'Tăng tốc',
    desc: 'Điền câu thực tế, luyện thanh điệu Pinyin & nghe chọn chữ.',
    color: '#d97706',
    accentBg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
  },
  {
    level: 4,
    title: 'HSK 4 · Nâng cao',
    tag: 'Thử thách',
    desc: 'Ẩn gợi ý tiếng Việt ở câu điền từ, rèn phản xạ đọc nhanh.',
    color: '#0284c7',
    accentBg: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
  },
  {
    level: 5,
    title: 'HSK 5 · Tinh thông',
    tag: 'Cao thủ',
    desc: 'Ngữ cảnh thi thật, ẩn Pinyin ở câu chọn chữ & câu điền từ khó.',
    color: '#dc2626',
    accentBg: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
  },
];

export function MonsterBattleModal({
  open,
  childName,
  equippedCostume,
  showPinyin,
  speechRate,
  soundFx,
  onClose,
  onBattleComplete,
  onSaveWordToReview,
}: MonsterBattleModalProps) {
  const heroPortrait = useMemo(() => getCharacter3DPortrait(equippedCostume), [equippedCostume]);
  const heroCutoutUrl = useMemo(() => getHeroAvatarCutout(heroPortrait.src), [heroPortrait.src]);
  const [squadSeed, setSquadSeed] = useState<number>(() => Date.now());
  const raidSquad = useMemo(
    () => pickRandomRaidSquad(childName, heroCutoutUrl, squadSeed),
    [childName, heroCutoutUrl, squadSeed]
  );
  const monsterCutoutUrl = MONSTER_CUTOUT_MAP[MONSTER_STAGES[0].id];

  const [hskFilter, setHskFilter] = useState<BattleHskFilter>(2);
  const [selectedMonsterIdx, setSelectedMonsterIdx] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [dailyState, setDailyState] = useState<DailyBattleState>(() => loadDailyBattleState(childName));
  const [defeatedByHsk, setDefeatedByHsk] = useState<Record<string, string[]>>({});
  const defeatedIds = defeatedByHsk[String(hskFilter)] ?? [];
  const remainingRuns = Math.max(0, DAILY_BATTLE_LIMIT - dailyState.used);

  const hskPoolStats = useMemo(
    () =>
      Object.fromEntries(
        ([2, 3, 4, 5, 'all'] as BattleHskFilter[]).map((lvl) => {
          const pool = getBattleVocabPool(lvl);
          const cloze = pool.filter((v) => v.exampleHanzi && v.exampleHanzi.includes(v.hanzi)).length;
          return [String(lvl), { total: pool.length, cloze }];
        })
      ),
    []
  );

  const stage = MONSTER_STAGES[stageIndex];

  const [heroHp, setHeroHp] = useState(HERO_MAX_HP);
  const [monsterHp, setMonsterHp] = useState(stage.maxHp);
  const [energy, setEnergy] = useState(35);
  const [shieldActive, setShieldActive] = useState(false);
  const [monsterFrozen, setMonsterFrozen] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [turn, setTurn] = useState(0);
  const [turnResults, setTurnResults] = useState<Array<'ok' | 'bad'>>([]);

  const [phase, setPhase] = useState<BattlePhase>('lobby');
  const [pickedOptId, setPickedOptId] = useState<string | null>(null);
  const [savedWordIds, setSavedWordIds] = useState<Set<string>>(() => new Set());
  const [bannerText, setBannerText] = useState<string>(stage.taunt);
  const [activeSkillFx, setActiveSkillFx] = useState<SkillId | 'monster' | null>(null);
  const [heroAnim, setHeroAnim] = useState<'idle' | 'attack' | 'hit' | 'heal' | 'victory'>('idle');
  const [monsterAnim, setMonsterAnim] = useState<'idle' | 'attack' | 'hit' | 'defeat'>('idle');
  const [arenaShake, setArenaShake] = useState(false);
  const [floaters, setFloaters] = useState<FloatingText[]>([]);
  const [lastReward, setLastReward] = useState<{ xp: number; coins: number } | null>(null);
  const [lastHitSummary, setLastHitSummary] = useState<string>('Sẵn sàng ra chiêu!');
  const [lastActionTag, setLastActionTag] = useState<{ actor: string; skill?: string; dmg?: string }>({
    actor: '',
  });

  const recentIdsRef = useRef<Set<string>>(new Set());
  const rewardGrantedRef = useRef(false);
  const floaterSeqRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const [question, setQuestion] = useState<BattleQuestion>(() =>
    generateBattleQuestion(MONSTER_STAGES[0].defaultHsk, recentIdsRef.current, 0)
  );

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) {
      window.clearTimeout(t);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
  }, []);

  const pushFloater = useCallback(
    (side: 'hero' | 'monster', text: string, tone: FloatingText['tone']) => {
      floaterSeqRef.current += 1;
      const id = floaterSeqRef.current;
      setFloaters((prev) => [...prev, { id, side, text, tone }]);
      schedule(() => {
        setFloaters((prev) => prev.filter((f) => f.id !== id));
      }, 1150);
    },
    [schedule]
  );

  const startStage = useCallback(
    (idx: number, filter: BattleHskFilter) => {
      const latestDaily = loadDailyBattleState(childName);
      setDailyState(latestDaily);
      if (latestDaily.used >= DAILY_BATTLE_LIMIT) {
        return;
      }
      clearTimers();
      stopSpeaking();
      const targetStage = MONSTER_STAGES[idx];
      recentIdsRef.current.clear();
      rewardGrantedRef.current = false;
      setSquadSeed((Date.now() ^ Math.floor(Math.random() * 1_000_000_000)) >>> 0);
      setStageIndex(idx);
      setHskFilter(filter);
      setHeroHp(HERO_MAX_HP);
      setMonsterHp(MONSTER_MAX_HITS);
      setEnergy(35);
      setShieldActive(false);
      setMonsterFrozen(false);
      setCombo(0);
      setMaxCombo(0);
      setCorrectCount(0);
      setTurn(0);
      setTurnResults([]);
      setPickedOptId(null);
      setActiveSkillFx(null);
      setHeroAnim('idle');
      setMonsterAnim('idle');
      setArenaShake(false);
      setFloaters([]);
      setLastReward(null);
      setLastHitSummary('Sẵn sàng ra chiêu!');
      setLastActionTag({ actor: '' });
      const lvlLabel = filter === 'all' ? 'HSK 2–5' : `HSK ${filter}`;
      setBannerText(`Thử thách ${targetStage.name} (${lvlLabel}) — Đánh trúng 10 chiêu là thắng!`);
      const q = generateBattleQuestion(filter, recentIdsRef.current, 0);
      recentIdsRef.current.add(q.target.id);
      setQuestion(q);
      setPhase('question');
    },
    [clearTimers, childName]
  );

  useEffect(() => {
    if (!open) {
      clearTimers();
      stopSpeaking();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimers();
      stopSpeaking();
    };
  }, [open, onClose, clearTimers]);

  // Auto-pronounce listening questions (both listen-to-vi and listen-to-zh)
  useEffect(() => {
    if (!open || phase !== 'question' || !question.audioText) return;
    if (question.kind === 'listen-to-vi' || question.kind === 'listen-to-zh') {
      const t = window.setTimeout(() => {
        speakChinese(question.audioText!, Math.min(0.92, speechRate));
      }, 220);
      return () => window.clearTimeout(t);
    }
  }, [open, phase, question, speechRate]);

  const advanceQuestion = useCallback(
    (nextTurn: number) => {
      const q = generateBattleQuestion(hskFilter, recentIdsRef.current, nextTurn);
      recentIdsRef.current.add(q.target.id);
      if (recentIdsRef.current.size > 40) recentIdsRef.current.clear();
      setQuestion(q);
      setTurn(nextTurn);
      setPickedOptId(null);
      setHeroAnim('idle');
      setMonsterAnim('idle');
      setActiveSkillFx(null);
      setPhase('question');
    },
    [hskFilter]
  );

  const finishBattle = useCallback(
    (won: boolean, finalCorrect: number, finalMaxCombo: number) => {
      if (rewardGrantedRef.current) return;
      rewardGrantedRef.current = true;
      const updatedDaily = saveDailyBattleCompletion(childName, stage.id, won);
      setDailyState(updatedDaily);
      const reward = computeBattleRewards(stage, won, finalCorrect, finalMaxCombo);
      setLastReward(reward);
      if (won) {
        const key = String(hskFilter);
        setDefeatedByHsk((prev) => {
          const cur = prev[key] ?? [];
          if (cur.includes(stage.id)) return prev;
          return { ...prev, [key]: [...cur, stage.id] };
        });
        setMonsterAnim('defeat');
        setHeroAnim('victory');
        setBannerText(stage.defeatLine);
        setPhase('victory');
        playBattleSfx('victory', soundFx);
      } else {
        setHeroAnim('hit');
        setBannerText(`${stage.name} tạm thắng hiệp này! Thử lại nhé ${childName}!`);
        setPhase('defeat');
        playBattleSfx('defeat', soundFx);
      }
      onBattleComplete(reward.xp, reward.coins, stage.name, won);
    },
    [stage, soundFx, childName, onBattleComplete, hskFilter]
  );

  const handleAnswer = (optId: string) => {
    if (phase !== 'question') return;
    const chosen = question.options.find((o) => o.id === optId);
    if (!chosen) return;
    setPickedOptId(optId);

    if (chosen.isCorrect) {
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      const nextCorrect = correctCount + 1;
      const nextEnergy = Math.min(MAX_ENERGY, energy + ENERGY_PER_CORRECT);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setCorrectCount(nextCorrect);
      setEnergy(nextEnergy);
      setTurnResults((prev) => [...prev.slice(-9), 'ok']);
      playBattleSfx('charge', soundFx);
      setBannerText(
        nextCombo >= 3
          ? `Combo x${nextCombo}! Chọn tuyệt chiêu tung đòn CHÍ MẠNG!`
          : 'Chính xác! Chọn kỹ năng để tấn công quái!'
      );
      pushFloater('hero', `+${ENERGY_PER_CORRECT} Năng lượng`, 'heal');
      setPhase('skill');
      return;
    }

    // Wrong answer -> Monster attacks immediately!
    setCombo(0);
    setTurnResults((prev) => [...prev.slice(-9), 'bad']);
    setPhase('animating');
    const atk = calculateMonsterAttackDamage(stage, shieldActive, monsterFrozen);
    setMonsterAnim('attack');
    setActiveSkillFx('monster');
    setBannerText(
      atk.blocked
        ? `Khiên Ngọc Bích chặn đòn từ ${stage.name}!`
        : atk.slowed
          ? `${stage.name} bị đóng băng nên phản công yếu hơn!`
          : `${stage.name} phản công!`
    );

    schedule(() => {
      setArenaShake(true);
      setHeroAnim('hit');
      if (monsterFrozen) setMonsterFrozen(false);
      if (atk.blocked) {
        setShieldActive(false);
        playBattleSfx('blocked', soundFx);
        pushFloater('hero', `CHẶN! -${atk.damage}`, 'shield');
      } else {
        playBattleSfx('monsterHit', soundFx);
        pushFloater('hero', atk.slowed ? `BĂNG -${atk.damage} HP` : `-${atk.damage} HP`, 'damage');
      }
      const nextHeroHp = Math.max(0, heroHp - atk.damage);
      setHeroHp(nextHeroHp);

      schedule(() => {
        setArenaShake(false);
        setActiveSkillFx(null);
        setMonsterAnim('idle');
        if (nextHeroHp <= 0) {
          finishBattle(false, correctCount, maxCombo);
        } else {
          setHeroAnim('idle');
          setPhase('wrong');
        }
      }, 420);
    }, 300);
  };

  const handleCastSkill = (skill: BattleSkill) => {
    if (phase !== 'skill' || energy < skill.energyCost) return;
    setPhase('animating');
    const nextEnergy = Math.max(0, energy - skill.energyCost);
    setEnergy(nextEnergy);

    const isCrit = Boolean(skill.critBonus) || combo >= 3;
    setHeroAnim(skill.id === 'shield' ? 'heal' : 'attack');
    setActiveSkillFx(skill.id);
    playBattleSfx(skill.id, soundFx);
    setBannerText(
      combo >= 3
        ? `Cả đội ${raidSquad.length} bạn cùng ${childName} tung ${skill.name} (-1 đòn)!`
        : `${childName} cùng đồng đội tung ${skill.name} (-1 đòn)!`
    );
    setLastHitSummary(`-1/10 HP · ${isCrit ? 'Chí mạng!' : 'Chuẩn xác!'}`);
    setLastActionTag({
      actor: combo >= 3 ? `Đội ${raidSquad.length} bạn & ${childName}` : `${childName} & đồng đội`,
      skill: skill.name,
      dmg: '-1 đòn',
    });

    if (skill.healAmount > 0) {
      setHeroHp((hp) => Math.min(HERO_MAX_HP, hp + skill.healAmount));
      pushFloater('hero', `+${skill.healAmount} HP`, 'heal');
    }
    if (skill.shieldBlock) {
      setShieldActive(true);
    }
    if (skill.freezeSlow) {
      setMonsterFrozen(true);
      pushFloater('monster', 'ĐÓNG BĂNG -30%', 'shield');
    }

    schedule(() => {
      setArenaShake(true);
      setMonsterAnim('hit');
      const nextMonsterHp = Math.max(0, monsterHp - 1);
      setMonsterHp(nextMonsterHp);
      pushFloater(
        'monster',
        isCrit ? `-1! CHÍ MẠNG` : `-1 ĐÒN`,
        isCrit ? 'crit' : 'damage'
      );

      schedule(() => {
        setArenaShake(false);
        setActiveSkillFx(null);
        setHeroAnim('idle');
        if (nextMonsterHp <= 0) {
          finishBattle(true, correctCount, maxCombo);
        } else {
          setMonsterAnim('idle');
          advanceQuestion(turn + 1);
        }
      }, 860);
    }, 260);
  };

  const handleSaveWord = () => {
    if (!onSaveWordToReview) return;
    onSaveWordToReview(question.target);
    setSavedWordIds((prev) => new Set(prev).add(question.target.id));
  };

  // Keyboard shortcuts: 1-4 / A-D to answer quickly, Enter to continue after wrong
  useEffect(() => {
    if (!open) return;
    const onShortcut = (e: KeyboardEvent) => {
      if (phase === 'question') {
        const key = e.key.toLowerCase();
        const idx =
          key === '1' || key === 'a'
            ? 0
            : key === '2' || key === 'b'
              ? 1
              : key === '3' || key === 'c'
                ? 2
                : key === '4' || key === 'd'
                  ? 3
                  : -1;
        if (idx >= 0 && question.options[idx]) {
          handleAnswer(question.options[idx].id);
        }
      } else if (phase === 'wrong' && e.key === 'Enter') {
        advanceQuestion(turn + 1);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  });

  if (!open) return null;

  const monsterPct = Math.round((monsterHp / MONSTER_MAX_HITS) * 100);
  const stageMonsterCutout = MONSTER_CUTOUT_MAP[stage.id] ?? monsterCutoutUrl;
  const bestSkillPreview = [...BATTLE_SKILLS]
    .reverse()
    .find((s) => energy + ENERGY_PER_CORRECT >= s.energyCost) ?? BATTLE_SKILLS[0];
  const trackTotal = MONSTER_MAX_HITS;
  const activeStep = Math.min(trackTotal, turnResults.length + 1);

  return (
    <div className="mb-backdrop" role="dialog" aria-modal="true" aria-label="Đấu trường đánh quái 3D">
      <div className="mb-modal">
        {/* Header */}
        <div className="mb-header">
          <div className="mb-header-title">
            <span className="mb-header-badge">
              <Swords size={16} />
            </span>
            <div>
              <h2>Đánh Quái 3D · Tiếng Trung RPG</h2>
              <p>Trả lời đúng để nạp kỹ năng hạ quái · Sai bị quái phản đòn!</p>
            </div>
          </div>
          <button
            type="button"
            className="mb-close-btn"
            onClick={onClose}
            aria-label="Đóng đấu trường đánh quái"
          >
            <X size={18} />
          </button>
        </div>

        {phase === 'lobby' ? (
          <div className="mb-lobby">
            <div className="mb-lobby-hero">
              <img src={heroCutoutUrl} alt={heroPortrait.label} className="mb-lobby-avatar" />
              <div className="mb-lobby-copy">
                <div className="mb-lobby-kicker-row">
                  <span className="mb-lobby-kicker">⚔️ Chọn 1 quái + 1 cấp HSK</span>
                  <span className={`mb-daily-quota ${remainingRuns === 0 ? 'is-empty' : ''}`}>
                    Lượt hôm nay: {remainingRuns}/{DAILY_BATTLE_LIMIT}
                  </span>
                </div>
                <h3>Chào {childName}! Mỗi ngày đánh 2 trận · mỗi trận 1 quái!</h3>
                <p>
                  Đánh trúng đúng <strong>10 chiêu</strong> là quái hết máu chiến thắng và nhận thưởng XP + Xu lớn!
                </p>
              </div>
            </div>

            {remainingRuns === 0 && (
              <div className="mb-daily-lock-banner">
                <strong>🎉 Hôm nay bé đã hoàn thành đủ {DAILY_BATTLE_LIMIT}/{DAILY_BATTLE_LIMIT} trận đánh quái!</strong>
                <span>Quay lại ngày mai để chiến tiếp nhé — giờ mình học thêm Lộ trình & Ôn tập nào!</span>
              </div>
            )}

            {/* Step 1: Pick 1 of 18 Diverse Mythical & 3D Fantasy Bosses */}
            <div className="mb-monster-picker-head">
              <strong>1. Chọn 1 Thần Thú / Yêu Quái ({MONSTER_STAGES.length} quái):</strong>
              <span>Đang chọn: <b>{MONSTER_STAGES[selectedMonsterIdx].name}</b></span>
            </div>
            <div className="mb-monster-grid">
              {MONSTER_STAGES.map((st, idx) => {
                const selected = idx === selectedMonsterIdx;
                const cleared = defeatedIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    className={`mb-monster-tile ${selected ? 'is-selected' : ''} ${st.isBoss ? 'is-boss' : ''}`}
                    style={{ '--tile-accent': st.accent } as React.CSSProperties}
                    onClick={() => setSelectedMonsterIdx(idx)}
                  >
                    <img src={st.imagePath} alt={st.name} />
                    <strong>{st.isBoss ? '👑 ' : ''}{st.name}</strong>
                    <small>{st.hanziName}{cleared ? ' ✓' : ''}</small>
                  </button>
                );
              })}
            </div>

            {/* Step 2: Pick HSK Level to Launch */}
            <div className="mb-monster-picker-head">
              <strong>2. Chọn cấp độ câu hỏi để vào trận:</strong>
            </div>
            <div className="mb-lobby-grid">
              {HSK_LOBBY_CARDS.map((card) => {
                const stats = hskPoolStats[String(card.level)] ?? { total: 0, cloze: 0 };
                const clearedCount = (defeatedByHsk[String(card.level)] ?? []).length;
                return (
                  <button
                    key={card.level}
                    type="button"
                    disabled={remainingRuns === 0}
                    className="mb-lobby-card"
                    style={
                      {
                        '--mb-card-color': card.color,
                        background: card.accentBg,
                      } as React.CSSProperties
                    }
                    onClick={() => startStage(selectedMonsterIdx, card.level)}
                  >
                    <div className="mb-lobby-card-top">
                      <span className="mb-lobby-tag">{card.tag}</span>
                      <span className="mb-lobby-progress">{clearedCount}/{MONSTER_STAGES.length} quái</span>
                    </div>
                    <h4>{card.title}</h4>
                    <p>{card.desc}</p>
                    <div className="mb-lobby-card-foot">
                      <span>{stats.total} từ · {stats.cloze} câu điền</span>
                      <strong>{remainingRuns === 0 ? 'Hết lượt' : 'Vào đấu →'}</strong>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mb-lobby-footer">
              <button
                type="button"
                disabled={remainingRuns === 0}
                className="mb-lobby-mix-btn"
                onClick={() => startStage(selectedMonsterIdx, 'all')}
              >
                <Sparkles size={16} />
                {remainingRuns === 0
                  ? 'Hôm nay đã hết lượt đánh quái — Hẹn bé ngày mai!'
                  : `Đấu ${MONSTER_STAGES[selectedMonsterIdx].name} · Tổng hợp (HSK 2–5) →`}
              </button>
            </div>
          </div>
        ) : (
        <>
        {/* Locked 1-Monster & 1-HSK Battle Bar */}
        <div className="mb-selectors">
          <button
            type="button"
            className="mb-back-hsk-btn"
            onClick={() => {
              clearTimers();
              stopSpeaking();
              setPhase('lobby');
            }}
          >
            <ArrowLeft size={14} />
            <span>Sảnh chọn</span>
          </button>
          <div className="mb-locked-match-info">
            <span className="mb-locked-chip">
              {stage.isBoss ? '👑 ' : ''}{stage.name}
            </span>
            <span className="mb-locked-chip is-hsk">
              {hskFilter === 'all' ? 'HSK 2–5' : `HSK ${hskFilter}`}
            </span>
            <span className="mb-locked-chip is-quota">
              Còn {remainingRuns}/{DAILY_BATTLE_LIMIT} lượt hôm nay
            </span>
          </div>
        </div>

        {/* Mộng Liên-Style SOLO GIANT BOSS ARENA (NO Hero Character on Stage) */}
        <div
          className={`ml-arena ${arenaShake ? 'is-shaking' : ''}`}
          style={
            {
              '--mb-accent': stage.accent,
              '--mb-glow': stage.glow,
              backgroundImage: 'url("/battle/arena-enchanted.webp")',
            } as React.CSSProperties
          }
        >
          <div className="ml-arena-vignette" aria-hidden="true" />
          <div className="ml-spark-layer" aria-hidden="true">
            <span /><span /><span /><span /><span /><span /><span /><span />
          </div>

          {/* Full-Width Cinematic Boss HP Bar */}
          <div className="mb-boss-bar ml-boss-bar">
            <div className="mb-boss-bar-top">
              <div className="mb-boss-id">
                <img src={stage.imagePath} alt="" className="mb-boss-avatar" />
                <strong>{stage.name}</strong>
                <span className="mb-monster-tag">
                  {stage.hanziName} · {hskFilter === 'all' ? 'HSK 2–5' : `HSK ${hskFilter}`}
                </span>
                {monsterFrozen && <span className="mb-frozen-chip">❄ Băng</span>}
              </div>
              <span className="mb-boss-hp-text">
                Còn {monsterHp} / {MONSTER_MAX_HITS} đòn
              </span>
            </div>
            <div className="mb-boss-track">
              <div className="mb-boss-fill" style={{ width: `${monsterPct}%` }} />
            </div>
          </div>

          {/* Epic Multi-Layer Counter-Rotating Boss Rune Formation & Rising Aura */}
          <div className="ml-rune-stage" aria-hidden="true">
            {/* Layer 1: Outer ancient hexagram rune ring (clockwise) */}
            <svg viewBox="0 0 360 360" className="ml-rune-svg ml-rune-outer">
              <circle cx="180" cy="180" r="168" fill="none" stroke="var(--mb-accent)" strokeWidth="4" strokeOpacity="0.9" />
              <circle cx="180" cy="180" r="158" fill="none" stroke="rgba(253,224,71,0.85)" strokeWidth="2" strokeDasharray="10 6" />
              <circle cx="180" cy="180" r="144" fill="none" stroke="var(--mb-accent)" strokeWidth="2" strokeOpacity="0.65" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const x = 180 + Math.cos(rad) * 158;
                const y = 180 + Math.sin(rad) * 158;
                return <circle key={deg} cx={x} cy={y} r="6.5" fill="#fef08a" />;
              })}
              <text x="180" y="34" textAnchor="middle" fill="#fef08a" fontSize="14" fontWeight="900">封</text>
              <text x="326" y="185" textAnchor="middle" fill="#fef08a" fontSize="14" fontWeight="900">印</text>
              <text x="180" y="338" textAnchor="middle" fill="#fef08a" fontSize="14" fontWeight="900">镇</text>
              <text x="34" y="185" textAnchor="middle" fill="#fef08a" fontSize="14" fontWeight="900">魂</text>
            </svg>
            {/* Layer 2: Inner 8-point sacred star array (counter-clockwise) */}
            <svg viewBox="0 0 320 320" className="ml-rune-svg ml-rune-inner">
              <circle cx="160" cy="160" r="126" fill="none" stroke="rgba(52,211,153,0.9)" strokeWidth="2.5" strokeDasharray="16 8" />
              <circle cx="160" cy="160" r="102" fill="none" stroke="rgba(103,232,249,0.92)" strokeWidth="3" />
              <polygon points="160,28 278,160 160,292 42,160" fill="none" stroke="rgba(253,224,71,0.9)" strokeWidth="3" />
              <polygon points="66,66 254,66 254,254 66,254" fill="none" stroke="var(--mb-accent)" strokeWidth="2.5" strokeOpacity="0.92" />
              <circle cx="160" cy="160" r="66" fill="rgba(250,204,21,0.2)" stroke="rgba(253,224,71,0.9)" strokeWidth="2.5" />
            </svg>
            {/* Layer 3: Expanding shockwave pulses & energy rim */}
            <div className="ml-outer-ring" />
            <div className="ml-shock-ring" />
            <div className="ml-shock-ring is-delayed" />
            <div className="ml-swirl-arc" />
          </div>

          {/* Dramatic Vertical Boss Energy Pillars Rising Around Center */}
          <div className="ml-aura-back" aria-hidden="true" />
          <div className="ml-rising-flames" aria-hidden="true">
            <span /><span /><span /><span /><span /><span />
          </div>

          {/* Giant Center-Stage Boss Monster (with elemental hit-flash & knockback) */}
          <div className={`ml-boss-wrap is-${monsterAnim} ${activeSkillFx && activeSkillFx !== 'monster' ? `is-hit-${activeSkillFx}` : ''} ${monsterFrozen ? 'is-frozen' : ''} ${stage.isBoss ? 'is-boss-size' : ''}`}>
            <img
              src={stageMonsterCutout}
              alt={`${stage.name} (${stage.hanziName})`}
              className="ml-boss-img"
            />
            <div className="ml-boss-shadow" aria-hidden="true" />
          </div>

          {/* 7–8 Hero Co-Op Raid Squad (from 20-Hero Pool & 250 Names) Orbiting Around Boss */}
          <div className={`ml-squad-orbit is-${heroAnim}`} aria-hidden="true">
            {raidSquad.map((member) => {
              const firing =
                Boolean(activeSkillFx && activeSkillFx !== 'monster') &&
                (combo >= 3 || member.isLeader || member.orbitSlot === 2 || member.orbitSlot === 4 || member.orbitSlot === 5);
              return (
                <div
                  key={member.id}
                  className={`ml-orbiter orbiter-${member.orbitSlot} ${member.isLeader ? 'is-leader' : ''}`}
                  style={
                    {
                      '--member-color': member.color,
                      '--member-delay': `${member.delayMs}ms`,
                    } as React.CSSProperties
                  }
                >
                  {firing && <div className="ml-ally-beam" />}
                  <img src={member.src} alt="" className="ml-squad-img" />
                  <div className="ml-squad-ring" />
                  <span className="ml-squad-name">{member.name}</span>
                </div>
              );
            })}
          </div>

          {/* Fluid Multi-Layer Elemental Spell VFX (60 FPS GPU, zero stiff scales) */}
          {activeSkillFx && (
            <div className={`ml-fx is-${activeSkillFx}`} aria-hidden="true">
              {/* Universal 12-direction impact sparks matching skill element */}
              {activeSkillFx !== 'monster' && (
                <div className={`ml-burst-sparks is-${activeSkillFx}`}>
                  {SPARK_ANGLES.map((deg, idx) => (
                    <span
                      key={deg}
                      style={{ '--ang': `${deg}deg`, '--sd': `${(idx % 3) * 0.04}s` } as React.CSSProperties}
                    />
                  ))}
                </div>
              )}

              {activeSkillFx === 'thunder' && (
                <div className="ml-vfx-thunder">
                  <div className="ml-storm-clouds" />
                  <div className="ml-sky-flash" />
                  <svg viewBox="0 0 420 340" className="ml-bolt-svg">
                    <path pathLength="1" className="ml-bolt-draw d0" d="M210 0 L182 86 L228 98 L168 202 L212 212 L152 332" fill="none" stroke="#c084fc" strokeWidth="22" strokeLinejoin="round" opacity="0.5" />
                    <path pathLength="1" className="ml-bolt-draw d0" d="M210 0 L182 86 L228 98 L168 202 L212 212 L152 332" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinejoin="round" />
                    <path pathLength="1" className="ml-bolt-draw d1" d="M104 6 L136 88 L100 108 L164 206 L142 260" fill="none" stroke="#fde047" strokeWidth="5.5" strokeLinejoin="round" />
                    <path pathLength="1" className="ml-bolt-draw d2" d="M316 10 L278 96 L312 118 L250 218 L268 272" fill="none" stroke="#7dd3fc" strokeWidth="5.5" strokeLinejoin="round" />
                    <path pathLength="1" className="ml-bolt-draw d1" d="M228 98 L274 152 L254 176 L306 238" fill="none" stroke="#f5d0fe" strokeWidth="4" strokeLinejoin="round" />
                    <path pathLength="1" className="ml-bolt-draw d2" d="M182 86 L130 144 L148 168 L96 226" fill="none" stroke="#fef08a" strokeWidth="3.5" strokeLinejoin="round" />
                  </svg>
                  <div className="ml-thunder-pillar" />
                  <div className="ml-thunder-ring" />
                  <div className="ml-thunder-ring is-second" />
                </div>
              )}

              {activeSkillFx === 'slash' && (
                <div className="ml-vfx-slash">
                  <div className="ml-slash-core-flash" />
                  <svg viewBox="0 0 400 300" className="ml-slash-svg">
                    <path pathLength="1" d="M28 248 Q195 112 372 32" fill="none" stroke="#38bdf8" strokeWidth="26" strokeLinecap="round" opacity="0.46" className="ml-draw-arc a0" />
                    <path pathLength="1" d="M28 248 Q195 112 372 32" fill="none" stroke="#f0f9ff" strokeWidth="10" strokeLinecap="round" className="ml-draw-arc a0" />
                    <path pathLength="1" d="M40 42 Q202 150 364 256" fill="none" stroke="#7dd3fc" strokeWidth="22" strokeLinecap="round" opacity="0.44" className="ml-draw-arc a1" />
                    <path pathLength="1" d="M40 42 Q202 150 364 256" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" className="ml-draw-arc a1" />
                    <path pathLength="1" d="M18 158 Q200 104 384 150" fill="none" stroke="#e0f2fe" strokeWidth="8" strokeLinecap="round" className="ml-draw-arc a2" />
                  </svg>
                  <div className="ml-shock-ripple is-sky" />
                </div>
              )}

              {activeSkillFx === 'ice' && (
                <div className="ml-vfx-ice">
                  <div className="ml-ice-mist" />
                  <svg viewBox="0 0 360 320" className="ml-ice-lances">
                    <polygon className="ml-lance l0" points="16,94 134,142 122,158" fill="url(#iceGrad)" stroke="#ecfeff" strokeWidth="2" />
                    <polygon className="ml-lance l1" points="344,94 226,142 238,158" fill="url(#iceGrad)" stroke="#ecfeff" strokeWidth="2" />
                    <polygon className="ml-lance l2" points="30,226 140,174 130,158" fill="url(#iceGrad)" stroke="#ecfeff" strokeWidth="2" />
                    <polygon className="ml-lance l3" points="330,226 220,174 230,158" fill="url(#iceGrad)" stroke="#ecfeff" strokeWidth="2" />
                    <defs>
                      <linearGradient id="iceGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#0891b2" stopOpacity="0.2" />
                        <stop offset="70%" stopColor="#67e8f9" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <svg viewBox="0 0 320 320" className="ml-ice-svg">
                    <g stroke="#cffafe" strokeWidth="5.5" strokeLinecap="round">
                      <line x1="160" y1="22" x2="160" y2="298" />
                      <line x1="40" y1="92" x2="280" y2="228" />
                      <line x1="280" y1="92" x2="40" y2="228" />
                    </g>
                    <polygon points="160,48 258,104 258,216 160,272 62,216 62,104" fill="rgba(34,211,238,0.22)" stroke="#67e8f9" strokeWidth="4.5" />
                    <polygon points="160,86 224,123 224,197 160,234 96,197 96,123" fill="rgba(255,255,255,0.2)" stroke="#ecfeff" strokeWidth="3" />
                  </svg>
                  <div className="ml-shock-ripple is-ice" />
                </div>
              )}

              {activeSkillFx === 'dragon' && (
                <div className="ml-vfx-dragon">
                  <div className="ml-fire-core-orb" />
                  <div className="ml-fire-pillar" />
                  <div className="ml-fire-pillar is-inner" />
                  <div className="ml-fire-ring" />
                  <div className="ml-fire-ring is-outer" />
                  <div className="ml-fire-ring is-top" />
                  <div className="ml-embers">
                    <span /><span /><span /><span /><span /><span /><span /><span />
                  </div>
                </div>
              )}

              {activeSkillFx === 'phoenix' && (
                <div className="ml-vfx-phoenix">
                  <div className="ml-phoenix-sun" />
                  <svg viewBox="0 0 460 280" className="ml-phoenix-svg">
                    <path className="ml-wing-left" d="M230 182 Q154 90 12 34 Q72 114 118 138 Q62 146 28 188 Q128 184 230 206 Z" fill="url(#phxGradL)" stroke="#fef08a" strokeWidth="3.5" />
                    <path className="ml-wing-right" d="M230 182 Q306 90 448 34 Q388 114 342 138 Q398 146 432 188 Q332 184 230 206 Z" fill="url(#phxGradR)" stroke="#fef08a" strokeWidth="3.5" />
                    <circle cx="230" cy="176" r="24" fill="#fffbeb" opacity="0.92" />
                    <defs>
                      <linearGradient id="phxGradL" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#ec4899" stopOpacity="0.95" />
                        <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.96" />
                        <stop offset="100%" stopColor="#f97316" stopOpacity="0.92" />
                      </linearGradient>
                      <linearGradient id="phxGradR" x1="1" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ec4899" stopOpacity="0.95" />
                        <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.96" />
                        <stop offset="100%" stopColor="#f97316" stopOpacity="0.92" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="ml-fire-ring is-pink" />
                  <div className="ml-shock-ripple is-gold" />
                  <div className="ml-feathers">
                    <span /><span /><span /><span /><span /><span />
                  </div>
                </div>
              )}

              {activeSkillFx === 'shield' && (
                <div className="ml-vfx-shield">
                  <div className="ml-shield-scan" />
                  <svg viewBox="0 0 320 320" className="ml-shield-svg">
                    <polygon points="160,18 282,89 282,231 160,302 38,231 38,89" fill="rgba(16,185,129,0.20)" stroke="#6ee7b7" strokeWidth="6" />
                    <polygon points="160,52 254,106 254,214 160,268 66,214 66,106" fill="none" stroke="#fef08a" strokeWidth="3.5" strokeDasharray="14 8" />
                    <circle cx="160" cy="160" r="102" fill="none" stroke="#a7f3d0" strokeWidth="4" strokeDasharray="18 10" />
                  </svg>
                  <div className="ml-shock-ripple is-jade" />
                </div>
              )}

              {activeSkillFx === 'monster' && (
                <div className="ml-vfx-claw">
                  <div className="ml-danger-vignette" />
                  <svg viewBox="0 0 400 300" className="ml-claw-svg">
                    <path pathLength="1" className="ml-claw-draw c0" d="M74 28 Q154 138 232 264" fill="none" stroke="#ef4444" strokeWidth="18" strokeLinecap="round" />
                    <path pathLength="1" className="ml-claw-draw c0" d="M74 28 Q154 138 232 264" fill="none" stroke="#fef2f2" strokeWidth="6" strokeLinecap="round" />
                    <path pathLength="1" className="ml-claw-draw c1" d="M138 18 Q210 130 282 254" fill="none" stroke="#dc2626" strokeWidth="16" strokeLinecap="round" />
                    <path pathLength="1" className="ml-claw-draw c1" d="M138 18 Q210 130 282 254" fill="none" stroke="#fee2e2" strokeWidth="5.5" strokeLinecap="round" />
                    <path pathLength="1" className="ml-claw-draw c2" d="M204 26 Q268 128 326 240" fill="none" stroke="#991b1b" strokeWidth="14" strokeLinecap="round" />
                    <path pathLength="1" className="ml-claw-draw c2" d="M204 26 Q268 128 326 240" fill="none" stroke="#fecaca" strokeWidth="4.5" strokeLinecap="round" />
                  </svg>
                  <div className="ml-fx-monster" />
                </div>
              )}
            </div>
          )}

          {/* Mộng Liên-Style Floating Warm-Gold Player Action Pill on LEFT */}
          <div className={`ml-player-pill ${heroAnim === 'hit' ? 'is-hurt' : ''}`}>
            <div className="ml-player-avatar-dot">
              <img src={heroCutoutUrl} alt="" />
            </div>
            <div className="ml-player-copy">
              <strong>{childName}</strong>
              <span>{lastHitSummary}</span>
              <div className="ml-player-mini-stats">
                <em><Heart size={10} fill="#ef4444" color="#ef4444" /> {heroHp}</em>
                <em><Zap size={10} fill="#f59e0b" color="#f59e0b" /> {energy} NL</em>
                {shieldActive && <em>🛡</em>}
                {combo >= 2 && <em>🔥x{combo}</em>}
              </div>
            </div>
          </div>

          {/* Floating Crit / Damage / Heal Numbers */}
          <div className="ml-floater-center" aria-hidden="true">
            {floaters.map((f) => (
              <span key={f.id} className={`mb-floater ml-floater is-${f.tone}`}>
                {f.text}
              </span>
            ))}
          </div>

          {/* Bottom Centered Glowing Action Line (Exact Mộng Liên Style) */}
          <div className="ml-action-banner">
            {lastActionTag.skill ? (
              <>
                <b className="ml-hl-cyan">{lastActionTag.actor}</b> vừa tung{' '}
                <b className="ml-hl-gold">{lastActionTag.skill}</b> ({lastActionTag.dmg})!
              </>
            ) : (
              bannerText
            )}
          </div>
        </div>

        {/* Mộng Liên-inspired 10-Step Battle Progress Track */}
        <div className="mb-progress-track" aria-label="Tiến độ lượt đánh">
          {Array.from({ length: trackTotal }, (_, idx) => {
            const num = idx + 1;
            const res = turnResults[idx];
            const isCurrent = !res && num === activeStep;
            return (
              <span
                key={num}
                className={`mb-track-step ${isCurrent ? 'is-current' : ''} ${res === 'ok' ? 'is-done' : ''} ${res === 'bad' ? 'is-bad' : ''}`}
              >
                {res === 'ok' ? <Zap size={12} fill="currentColor" /> : res === 'bad' ? '✕' : num}
              </span>
            );
          })}
        </div>

        {/* Bottom Interactive Console */}
        <div className="mb-console">
          {phase === 'question' && (
            <>
              <div className="mb-q-head">
                <div className="mb-q-head-left">
                  <div className="mb-q-meta-row">
                    <span className="mb-kind-badge">{question.kindBadge}</span>
                    <span className="mb-q-label">Lượt {turn + 1} · {question.promptLabel}</span>
                    <span className="mb-reward-preview">
                      ⚡ Chiêu mở: {bestSkillPreview.name} (-1/10 HP)
                    </span>
                  </div>
                  <div className="mb-q-main">{question.promptMain}</div>
                  {showPinyin && question.promptSub && (
                    <div className="mb-q-sub">{question.promptSub}</div>
                  )}
                  {question.promptHint && (
                    <div className="mb-q-hint">{question.promptHint}</div>
                  )}
                </div>
                {question.showPromptAudio && question.audioText && (
                  <div className="mb-audio-btns">
                    <button
                      type="button"
                      className="mb-audio-btn"
                      onClick={() => speakChinese(question.audioText!, speechRate)}
                      aria-label="Nghe phát âm"
                    >
                      <Volume2 size={16} /> Nghe
                    </button>
                    <button
                      type="button"
                      className="mb-audio-btn is-slow"
                      onClick={() => speakChinese(question.audioText!, 0.72)}
                      aria-label="Nghe chậm"
                    >
                      Chậm
                    </button>
                  </div>
                )}
              </div>

              <div className="mb-options-grid">
                {question.options.map((opt, idx) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`mb-opt-btn ${pickedOptId === opt.id ? 'is-picked' : ''}`}
                    onClick={() => handleAnswer(opt.id)}
                  >
                    <span className="mb-opt-key">{String.fromCharCode(65 + idx)}</span>
                    <span className="mb-opt-text">
                      <strong>{opt.primary}</strong>
                      {showPinyin && opt.secondary && <small>{opt.secondary}</small>}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {phase === 'skill' && (
            <div className="mb-skill-panel">
              <div className="mb-skill-head">
                <Sparkles size={16} />
                <strong>Chọn kỹ năng tung đòn vào {stage.name}!</strong>
                <span className="mb-energy-pill"><Zap size={12} /> {energy} NL</span>
              </div>
              <div className="mb-skill-grid">
                {BATTLE_SKILLS.map((skill) => {
                  const locked = energy < skill.energyCost;
                  const Icon =
                    skill.id === 'dragon'
                      ? Flame
                      : skill.id === 'shield'
                        ? Shield
                        : skill.id === 'ice'
                          ? Snowflake
                          : skill.id === 'thunder'
                            ? Zap
                            : skill.id === 'phoenix'
                              ? Sparkles
                              : Sword;
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      disabled={locked}
                      className={`mb-skill-btn is-${skill.id}`}
                      style={
                        {
                          '--skill-color': skill.color,
                          '--skill-glow': skill.glow,
                        } as React.CSSProperties
                      }
                      onClick={() => handleCastSkill(skill)}
                    >
                      <div className="mb-skill-top">
                        <span className="mb-skill-icon"><Icon size={18} /></span>
                        <span className="mb-skill-cost">
                          {skill.energyCost === 0 ? 'Miễn phí' : `${skill.energyCost} NL`}
                        </span>
                      </div>
                      <strong>{skill.name}</strong>
                      <span className="mb-skill-hanzi">{skill.hanzi}</span>
                      <small>{skill.description}</small>
                      <div className="mb-skill-dmg">
                        Gây 1 đòn (1/10 HP quái){skill.healAmount > 0 ? ` · Hồi +${skill.healAmount} HP` : ''}{skill.freezeSlow ? ' · ❄' : ''}{skill.shieldBlock ? ' · 🛡' : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {phase === 'animating' && (
            <div className="mb-animating-bar">
              <Sparkles size={18} />
              <span>Đang tung tuyệt chiêu...</span>
            </div>
          )}

          {phase === 'wrong' && (
            <div className="mb-wrong-card">
              <div className="mb-wrong-info">
                <span className="mb-wrong-badge">Ghi nhớ từ đúng nhé!</span>
                <div className="mb-wrong-word">
                  <strong>{question.target.hanzi}</strong>
                  <span>{question.target.pinyin}</span>
                  <em>{question.target.meaning}</em>
                </div>
                {question.target.exampleHanzi && (
                  <div className="mb-wrong-example">
                    <b>Ví dụ:</b> {question.target.exampleHanzi}
                    {question.target.exampleMeaning && <> — <i>{question.target.exampleMeaning}</i></>}
                  </div>
                )}
                {question.target.tip && (
                  <div className="mb-wrong-tip">💡 {question.target.tip}</div>
                )}
              </div>
              <div className="mb-wrong-actions">
                <button
                  type="button"
                  className="mb-audio-btn"
                  onClick={() => speakChinese(question.target.hanzi, 0.85)}
                >
                  <Volume2 size={15} /> Nghe lại
                </button>
                {onSaveWordToReview && (
                  <button
                    type="button"
                    className="mb-save-btn"
                    disabled={savedWordIds.has(question.target.id)}
                    onClick={handleSaveWord}
                  >
                    <BookmarkPlus size={15} />
                    {savedWordIds.has(question.target.id) ? 'Đã lưu SRS' : 'Lưu vào Ôn tập'}
                  </button>
                )}
                <button
                  type="button"
                  className="mb-next-btn"
                  onClick={() => advanceQuestion(turn + 1)}
                >
                  Tiếp tục đánh →
                </button>
              </div>
            </div>
          )}

          {(phase === 'victory' || phase === 'defeat') && (
            <div className={`mb-result-card ${phase === 'victory' ? 'is-win' : 'is-lose'}`}>
              <div className="mb-result-icon">
                {phase === 'victory' ? <Trophy size={28} /> : <RotateCcw size={26} />}
              </div>
              <div className="mb-result-body">
                <h3>
                  {phase === 'victory'
                    ? `Chiến thắng ${stage.name}!`
                    : `${stage.name} quá mạnh — thử lại nhé!`}
                </h3>
                <p>
                  Trả lời đúng <strong>{correctCount}</strong> câu · Combo cao nhất{' '}
                  <strong>x{maxCombo}</strong>
                  {lastReward && (
                    <>
                      {' '}
                      · Thưởng <strong>+{lastReward.xp} XP</strong> &amp;{' '}
                      <strong>+{lastReward.coins} Xu</strong>
                    </>
                  )}
                </p>
              </div>
              <div className="mb-result-actions">
                <button
                  type="button"
                  className="mb-next-btn"
                  onClick={() => setPhase('lobby')}
                >
                  {remainingRuns > 0
                    ? `Về sảnh (Còn ${remainingRuns}/${DAILY_BATTLE_LIMIT} lượt)`
                    : 'Về sảnh (Đã đủ 2/2 lượt hôm nay)'}
                </button>
                <button
                  type="button"
                  className="mb-close-secondary"
                  onClick={onClose}
                >
                  Đóng
                </button>
              </div>
            </div>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
}
