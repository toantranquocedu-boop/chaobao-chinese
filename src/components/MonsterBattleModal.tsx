import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
  ENERGY_PER_CORRECT,
  HERO_MAX_HP,
  MAX_ENERGY,
  MONSTER_STAGES,
  calculateMonsterAttackDamage,
  calculateSkillDamage,
  computeBattleRewards,
  generateBattleQuestion,
  type BattleHskFilter,
  type BattleQuestion,
  type BattleSkill,
  type SkillId,
} from '../utils/monsterBattle';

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

type BattlePhase = 'question' | 'skill' | 'animating' | 'wrong' | 'victory' | 'defeat';

interface FloatingText {
  id: number;
  side: 'hero' | 'monster';
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'shield' | 'miss';
}

const HSK_FILTERS: Array<{ value: BattleHskFilter; label: string }> = [
  { value: 'all', label: 'Tổng hợp' },
  { value: 2, label: 'HSK 2' },
  { value: 3, label: 'HSK 3' },
  { value: 4, label: 'HSK 4' },
  { value: 5, label: 'HSK 5' },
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

  const [hskFilter, setHskFilter] = useState<BattleHskFilter>(MONSTER_STAGES[0].defaultHsk);
  const [stageIndex, setStageIndex] = useState(0);
  const [defeatedIds, setDefeatedIds] = useState<string[]>([]);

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

  const [phase, setPhase] = useState<BattlePhase>('question');
  const [pickedOptId, setPickedOptId] = useState<string | null>(null);
  const [savedWordIds, setSavedWordIds] = useState<Set<string>>(() => new Set());
  const [bannerText, setBannerText] = useState<string>(stage.taunt);
  const [activeSkillFx, setActiveSkillFx] = useState<SkillId | 'monster' | null>(null);
  const [heroAnim, setHeroAnim] = useState<'idle' | 'attack' | 'hit' | 'heal' | 'victory'>('idle');
  const [monsterAnim, setMonsterAnim] = useState<'idle' | 'attack' | 'hit' | 'defeat'>('idle');
  const [arenaShake, setArenaShake] = useState(false);
  const [floaters, setFloaters] = useState<FloatingText[]>([]);
  const [lastReward, setLastReward] = useState<{ xp: number; coins: number } | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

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
      clearTimers();
      stopSpeaking();
      const targetStage = MONSTER_STAGES[idx];
      recentIdsRef.current.clear();
      rewardGrantedRef.current = false;
      setStageIndex(idx);
      setHskFilter(filter);
      setHeroHp(HERO_MAX_HP);
      setMonsterHp(targetStage.maxHp);
      setEnergy(35);
      setShieldActive(false);
      setMonsterFrozen(false);
      setCombo(0);
      setMaxCombo(0);
      setCorrectCount(0);
      setTurn(0);
      setPickedOptId(null);
      setActiveSkillFx(null);
      setHeroAnim('idle');
      setMonsterAnim('idle');
      setArenaShake(false);
      setFloaters([]);
      setLastReward(null);
      setBannerText(targetStage.taunt);
      const q = generateBattleQuestion(filter, recentIdsRef.current, 0);
      recentIdsRef.current.add(q.target.id);
      setQuestion(q);
      setPhase('question');
    },
    [clearTimers]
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

  // Auto-pronounce listening questions
  useEffect(() => {
    if (!open || phase !== 'question' || !question.audioText) return;
    if (question.kind === 'listen-to-vi') {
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
      const reward = computeBattleRewards(stage, won, finalCorrect, finalMaxCombo);
      setLastReward(reward);
      if (won) {
        setDefeatedIds((prev) => (prev.includes(stage.id) ? prev : [...prev, stage.id]));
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
    [stage, soundFx, childName, onBattleComplete]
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

    const { damage, isCrit } = calculateSkillDamage(skill, combo);
    setHeroAnim(skill.id === 'shield' ? 'heal' : 'attack');
    setActiveSkillFx(skill.id);
    playBattleSfx(skill.id, soundFx);
    setBannerText(`${childName} tung chiêu ${skill.name}!`);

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
      const nextMonsterHp = Math.max(0, monsterHp - damage);
      setMonsterHp(nextMonsterHp);
      pushFloater(
        'monster',
        isCrit ? `-${damage}! CHÍ MẠNG` : `-${damage}`,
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
      }, 460);
    }, 320);
  };

  const handleSaveWord = () => {
    if (!onSaveWordToReview) return;
    onSaveWordToReview(question.target);
    setSavedWordIds((prev) => new Set(prev).add(question.target.id));
  };

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -6, y: px * 9 });
  };

  if (!open) return null;

  const heroPct = Math.round((heroHp / HERO_MAX_HP) * 100);
  const monsterPct = Math.round((monsterHp / stage.maxHp) * 100);
  const energyPct = Math.round((energy / MAX_ENERGY) * 100);
  const hasNextStage = stageIndex < MONSTER_STAGES.length - 1;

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

        {/* Stage & HSK Selector */}
        <div className="mb-selectors">
          <div className="mb-stage-strip" role="tablist" aria-label="Chọn quái vật">
            {MONSTER_STAGES.map((st, idx) => {
              const cleared = defeatedIds.includes(st.id);
              const active = idx === stageIndex;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`mb-stage-pill ${active ? 'is-active' : ''} ${st.isBoss ? 'is-boss' : ''}`}
                  onClick={() => startStage(idx, st.defaultHsk)}
                >
                  <span>{st.isBoss ? '👑 ' : ''}{st.name} · HSK {st.defaultHsk}</span>
                  {cleared && <strong className="mb-cleared-dot" aria-label="Đã thắng">✓</strong>}
                </button>
              );
            })}
          </div>
          <div className="mb-hsk-strip" aria-label="Chọn cấp độ câu hỏi">
            {HSK_FILTERS.map((f) => (
              <button
                key={String(f.value)}
                type="button"
                aria-pressed={hskFilter === f.value}
                className={`mb-hsk-pill ${hskFilter === f.value ? 'is-active' : ''}`}
                onClick={() => startStage(stageIndex, f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Battle Arena */}
        <div
          className={`mb-arena ${arenaShake ? 'is-shaking' : ''}`}
          style={
            {
              '--mb-accent': stage.accent,
              '--mb-glow': stage.glow,
              backgroundImage: `linear-gradient(180deg, rgba(6, 12, 22, 0.56) 0%, rgba(7, 14, 26, 0.84) 100%), url("${stage.backdropPath}")`,
            } as React.CSSProperties
          }
          onPointerMove={handleArenaPointerMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        >
          {/* Floating particles & ambient stars */}
          <div className="mb-arena-particles" aria-hidden="true">
            <span /><span /><span /><span /><span /><span />
          </div>

          {/* Top Status HUD Bars */}
          <div className="mb-hud">
            <div className="mb-fighter-hud is-hero">
              <div className="mb-fighter-name">
                <strong>{childName}</strong>
                <span className="mb-hp-num">
                  <Heart size={12} fill="#ef4444" color="#ef4444" /> {heroHp}/{HERO_MAX_HP}
                </span>
              </div>
              <div className="mb-bar">
                <div className="mb-bar-fill is-hero" style={{ width: `${heroPct}%` }} />
              </div>
              <div className="mb-bar mb-bar--energy">
                <div className="mb-bar-fill is-energy" style={{ width: `${energyPct}%` }} />
              </div>
              <div className="mb-sub-hud">
                <span><Zap size={11} /> {energy} NL</span>
                {shieldActive && <span className="mb-buff-chip">🛡 Khiên</span>}
                {combo >= 2 && <span className="mb-combo-chip"><Flame size={11} /> x{combo}</span>}
              </div>
            </div>

            <div className="mb-vs-pill" aria-hidden="true">VS</div>

            <div className="mb-fighter-hud is-monster">
              <div className="mb-fighter-name">
                <strong>{stage.name}</strong>
                <span className="mb-hp-num">
                  {monsterHp}/{stage.maxHp} HP
                </span>
              </div>
              <div className="mb-bar">
                <div
                  className="mb-bar-fill is-monster"
                  style={{ width: `${monsterPct}%`, backgroundColor: stage.accent }}
                />
              </div>
              <div className="mb-sub-hud is-right">
                {monsterFrozen && <span className="mb-frozen-chip">❄ Đóng băng</span>}
                <span className="mb-monster-tag">{stage.hanziName} · {stage.title}</span>
              </div>
            </div>
          </div>

          {/* 3D Character Stage */}
          <div
            className="mb-stage-3d"
            style={{
              transform: `perspective(1050px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            }}
          >
            {/* Hero 3D Pedestal + Khôi Nguyên */}
            <div className={`mb-actor mb-actor--hero is-${heroAnim}`}>
              <div className="mb-pedestal mb-pedestal--hero" aria-hidden="true" />
              {shieldActive && <div className="mb-shield-dome" aria-hidden="true" />}
              <div className="mb-actor-model mb-actor-model--hero">
                <img src={heroPortrait.src} alt={heroPortrait.label} />
              </div>
              <div className="mb-floater-anchor">
                {floaters
                  .filter((f) => f.side === 'hero')
                  .map((f) => (
                    <span key={f.id} className={`mb-floater is-${f.tone}`}>
                      {f.text}
                    </span>
                  ))}
              </div>
            </div>

            {/* Active VFX Projectile / Slash Beam */}
            {activeSkillFx && (
              <div className={`mb-fx-layer is-${activeSkillFx}`} aria-hidden="true">
                {activeSkillFx === 'slash' && <div className="mb-fx-slash" />}
                {activeSkillFx === 'ice' && <div className="mb-fx-ice" />}
                {activeSkillFx === 'shield' && <div className="mb-fx-shield" />}
                {activeSkillFx === 'thunder' && <div className="mb-fx-thunder" />}
                {activeSkillFx === 'dragon' && <div className="mb-fx-dragon" />}
                {activeSkillFx === 'phoenix' && <div className="mb-fx-phoenix" />}
                {activeSkillFx === 'monster' && <div className="mb-fx-monster" />}
              </div>
            )}

            {/* Monster 3D Pedestal + Studio Monster */}
            <div className={`mb-actor mb-actor--monster is-${monsterAnim} ${stage.isBoss ? 'is-boss' : ''}`}>
              <div className="mb-pedestal mb-pedestal--monster" aria-hidden="true" />
              <div className="mb-actor-model mb-actor-model--monster">
                <img src={stage.imagePath} alt={`${stage.name} (${stage.hanziName})`} />
              </div>
              <div className="mb-floater-anchor">
                {floaters
                  .filter((f) => f.side === 'monster')
                  .map((f) => (
                    <span key={f.id} className={`mb-floater is-${f.tone}`}>
                      {f.text}
                    </span>
                  ))}
              </div>
            </div>
          </div>

          <div className="mb-banner-line">{bannerText}</div>
        </div>

        {/* Bottom Interactive Console */}
        <div className="mb-console">
          {phase === 'question' && (
            <>
              <div className="mb-q-head">
                <div>
                  <span className="mb-q-label">{question.promptLabel}</span>
                  <div className="mb-q-main">{question.promptMain}</div>
                  {showPinyin && question.promptSub && (
                    <div className="mb-q-sub">{question.promptSub}</div>
                  )}
                </div>
                {question.audioText && (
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
                  const preview = calculateSkillDamage(skill, combo);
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
                        Gây ~{preview.damage} sát thương{preview.isCrit ? ' ⚡' : ''}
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
                  className="mb-audio-btn"
                  onClick={() => startStage(stageIndex, hskFilter)}
                >
                  <RotateCcw size={15} /> Đánh lại
                </button>
                {phase === 'victory' && hasNextStage && (
                  <button
                    type="button"
                    className="mb-next-btn"
                    onClick={() =>
                      startStage(stageIndex + 1, MONSTER_STAGES[stageIndex + 1].defaultHsk)
                    }
                  >
                    Quái tiếp theo (HSK {MONSTER_STAGES[stageIndex + 1].defaultHsk}) →
                  </button>
                )}
                <button type="button" className="mb-close-secondary" onClick={onClose}>
                  Đóng
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
