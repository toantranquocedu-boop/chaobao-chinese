import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Heart, RotateCcw, Snowflake, Sparkles, Timer, Volume2 } from 'lucide-react';
import type { DuHoaKyStation, DuHoaKyTier } from '../data/duHoaKyData';
import {
  FLOWER_PAIRS_BY_TIER,
  ICE_SCRAMBLE_BY_TIER,
  LANTERN_CLOZE_BY_TIER,
  SILKROAD_BOSS_BY_TIER,
  SPEED_SORT_BY_TIER,
  type WordPos,
} from '../data/duHoaKyExpansion';
import {
  getBoostedFlowerPairs,
  getBoostedIceScramble,
  getBoostedLanternCloze,
  getBoostedSilkRoadBoss,
  getBoostedSpeedSort,
} from '../data/travelQuestionBooster';
import type { TravelHskLevel } from '../data/travelRoutes';
import { playDuHoaKySfx, speakChinese } from '../utils/audio';
import { ToneText } from './ToneText';

export interface DuHoaKyMissedItem {
  prompt: string;
  hanzi?: string;
  pinyin?: string;
  answer: string;
}

export interface DuHoaKyRoundResult {
  correct: number;
  total: number;
  points: number;
  maxCombo: number;
  mistakes: DuHoaKyMissedItem[];
}

export interface SecretGameProps {
  station: DuHoaKyStation;
  tier: DuHoaKyTier;
  hskLevel?: TravelHskLevel;
  showPinyin: boolean;
  soundFx: boolean;
  speechRate: number;
  onFinish: (result: DuHoaKyRoundResult) => void;
}

function detShuffle<T>(arr: T[], seed: string): T[] {
  const out = [...arr];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  for (let i = out.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function comboMultiplier(combo: number): number {
  if (combo >= 6) return 3;
  if (combo >= 3) return 2;
  return 1;
}

function ComboBadge({ combo, points, burst }: { combo: number; points: number; burst: string | null }) {
  const mult = comboMultiplier(combo);
  return (
    <div className="dhk-score-cluster">
      <span className="dhk-points-pill">{points} điểm</span>
      {combo >= 2 && (
        <span className={`dhk-combo-pill ${mult >= 3 ? 'is-fire' : ''}`}>
          <Flame size={13} /> x{combo} ({mult}x)
        </span>
      )}
      {burst && <span className="dhk-burst-pop">{burst}</span>}
    </div>
  );
}

/* ==================== GAME 11: FLOWER MARKET (SYNONYM / ANTONYM) ==================== */
export function FlowerMarketGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onFinish }: SecretGameProps) {
  const pairs = useMemo(
    () => (hskLevel ? getBoostedFlowerPairs(hskLevel, station.id) : FLOWER_PAIRS_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const leftList = useMemo(() => detShuffle(pairs, `fl-${tier}`), [pairs, tier]);
  const rightList = useMemo(() => detShuffle(pairs, `fr-${tier}`), [pairs, tier]);

  const [pickedLeft, setPickedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [burst, setBurst] = useState<string | null>(null);
  const mistakesRef = useRef<DuHoaKyMissedItem[]>([]);
  const errorCountRef = useRef(0);

  const flashBurst = (msg: string) => {
    setBurst(msg);
    window.setTimeout(() => setBurst((b) => (b === msg ? null : b)), 650);
  };

  const handleRightPick = (pairId: string) => {
    if (!pickedLeft || matched.includes(pairId)) return;
    const leftItem = pairs.find((p) => p.id === pickedLeft)!;
    const rightItem = pairs.find((p) => p.id === pairId)!;
    speakChinese(rightItem.rightZh, speechRate);

    if (pickedLeft === pairId) {
      const nextCombo = combo + 1;
      const mult = comboMultiplier(nextCombo);
      const gained = 120 * mult;
      const nextPoints = points + gained;
      const nextMax = Math.max(maxCombo, nextCombo);
      const nextMatched = [...matched, pairId];
      setCombo(nextCombo);
      setMaxCombo(nextMax);
      setPoints(nextPoints);
      setMatched(nextMatched);
      setPickedLeft(null);
      flashBurst(`+${gained}`);
      playDuHoaKySfx('combo', soundFx, nextCombo);

      if (nextMatched.length === pairs.length) {
        const scoreCount = Math.max(3, pairs.length - Math.floor(errorCountRef.current / 2));
        window.setTimeout(() => {
          onFinish({
            correct: Math.min(pairs.length, scoreCount),
            total: pairs.length,
            points: nextPoints + (errorCountRef.current === 0 ? 200 : 0),
            maxCombo: nextMax,
            mistakes: mistakesRef.current,
          });
        }, 420);
      }
    } else {
      errorCountRef.current += 1;
      mistakesRef.current.push({
        prompt: `${leftItem.mode === 'antonym' ? 'Trái nghĩa' : 'Đồng nghĩa'} của “${leftItem.leftZh}” (${leftItem.leftVi})`,
        hanzi: leftItem.leftZh,
        pinyin: leftItem.leftPy,
        answer: `${leftItem.rightZh} (${leftItem.rightVi})`,
      });
      setCombo(0);
      setWrongFlash(pairId);
      playDuHoaKySfx('wrong', soundFx);
      window.setTimeout(() => {
        setWrongFlash(null);
        setPickedLeft(null);
      }, 480);
    }
  };

  return (
    <div className={`dhk-game-stage ${wrongFlash ? 'is-shake' : ''}`}>
      <div className="dhk-hud">
        <span>Cặp hoa: <strong>{matched.length}/{pairs.length}</strong></span>
        <ComboBadge combo={combo} points={points} burst={burst} />
      </div>
      <div className="dhk-hint-line">Chọn 1 từ cột trái rồi nối với từ đồng nghĩa / trái nghĩa đúng ở cột phải.</div>
      <div className="dhk-flower-cols">
        <div className="dhk-flower-col">
          {leftList.map((p) => {
            const done = matched.includes(p.id);
            const active = pickedLeft === p.id;
            return (
              <button
                key={`l-${p.id}`}
                type="button"
                disabled={done}
                className={`dhk-flower-tile ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                onClick={() => {
                  speakChinese(p.leftZh, speechRate);
                  setPickedLeft(p.id);
                }}
              >
                <span className="dhk-flower-tag">{p.mode === 'antonym' ? 'Trái nghĩa' : 'Đồng nghĩa'}</span>
                <strong className="hanzi">{p.leftZh}</strong>
                {showPinyin && <ToneText text={p.leftPy} className="dhk-py-xs" />}
                <small>{p.leftVi}</small>
              </button>
            );
          })}
        </div>
        <div className="dhk-flower-col">
          {rightList.map((p) => {
            const done = matched.includes(p.id);
            const isBad = wrongFlash === p.id;
            return (
              <button
                key={`r-${p.id}`}
                type="button"
                disabled={done || !pickedLeft}
                className={`dhk-flower-tile is-right ${done ? 'is-done' : ''} ${isBad ? 'is-bad' : ''}`}
                onClick={() => handleRightPick(p.id)}
              >
                <strong className="hanzi">{p.rightZh}</strong>
                {showPinyin && <ToneText text={p.rightPy} className="dhk-py-xs" />}
                <small>{p.rightVi}</small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== GAME 12: LANTERN CLOZE ==================== */
export function LanternClozeGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onFinish }: SecretGameProps) {
  const items = useMemo(
    () => (hskLevel ? getBoostedLanternCloze(hskLevel, station.id) : LANTERN_CLOZE_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [burst, setBurst] = useState<string | null>(null);
  const mistakesRef = useRef<DuHoaKyMissedItem[]>([]);

  const cur = items[idx];
  const optionOrder = useMemo(
    () => detShuffle([0, 1, 2, 3], `${cur.id}-${idx}`),
    [cur.id, idx]
  );

  const handlePick = (origIdx: number) => {
    if (picked !== null) return;
    setPicked(origIdx);
    const fullSentence = `${cur.before}${cur.options[cur.correctIndex]}${cur.after}`;
    speakChinese(fullSentence, speechRate);

    const isOk = origIdx === cur.correctIndex;
    const nextCorrect = isOk ? correct + 1 : correct;
    const nextCombo = isOk ? combo + 1 : 0;
    const mult = comboMultiplier(nextCombo);
    const gained = isOk ? 130 * mult : 0;
    const nextPoints = points + gained;
    const nextMax = Math.max(maxCombo, nextCombo);

    if (isOk) {
      setCorrect(nextCorrect);
      setCombo(nextCombo);
      setMaxCombo(nextMax);
      setPoints(nextPoints);
      setBurst(`+${gained}`);
      window.setTimeout(() => setBurst(null), 650);
      playDuHoaKySfx('combo', soundFx, nextCombo);
    } else {
      setCombo(0);
      mistakesRef.current.push({
        prompt: `${cur.before} ___ ${cur.after} (${cur.meaningVi})`,
        hanzi: fullSentence,
        pinyin: cur.pinyin,
        answer: cur.options[cur.correctIndex],
      });
      playDuHoaKySfx('wrong', soundFx);
    }

    window.setTimeout(() => {
      if (idx + 1 >= items.length) {
        onFinish({
          correct: nextCorrect,
          total: items.length,
          points: nextPoints,
          maxCombo: nextMax,
          mistakes: mistakesRef.current,
        });
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
    }, 1050);
  };

  return (
    <div className={`dhk-game-stage ${picked !== null && picked !== cur.correctIndex ? 'is-shake' : ''}`}>
      <div className="dhk-hud">
        <span>Đèn lồng: <strong>{idx + 1}/{items.length}</strong></span>
        <ComboBadge combo={combo} points={points} burst={burst} />
      </div>

      <div className="dhk-lantern-card">
        <div className="dhk-lantern-row" aria-hidden="true">
          {items.map((it, i) => (
            <span key={it.id} className={`dhk-lantern-dot ${i < idx ? 'is-lit' : i === idx ? 'is-cur' : ''}`} />
          ))}
        </div>
        <div className="hanzi dhk-lantern-sentence">
          {cur.before}
          <span className={`dhk-blank-slot ${picked !== null ? (picked === cur.correctIndex ? 'is-ok' : 'is-bad') : ''}`}>
            {picked !== null ? cur.options[cur.correctIndex] : '＿＿'}
          </span>
          {cur.after}
        </div>
        {showPinyin && <ToneText text={cur.pinyin} className="dhk-py-xs" />}
        <div className="dhk-lantern-vi">{cur.meaningVi}</div>
        <button
          type="button"
          className="dhk-mini-btn"
          onClick={() => speakChinese(`${cur.before}${cur.options[cur.correctIndex]}${cur.after}`, speechRate)}
        >
          <Volume2 size={14} /> Nghe cả câu
        </button>
      </div>

      <div className="dhk-opt-grid">
        {optionOrder.map((origIdx) => {
          const isRight = picked !== null && origIdx === cur.correctIndex;
          const isWrong = picked === origIdx && origIdx !== cur.correctIndex;
          return (
            <button
              key={origIdx}
              type="button"
              disabled={picked !== null}
              className={`dhk-choice-btn hanzi ${isRight ? 'is-ok' : isWrong ? 'is-bad' : ''}`}
              onClick={() => handlePick(origIdx)}
            >
              {cur.options[origIdx]}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="dhk-explain-bar">
          <strong>{picked === cur.correctIndex ? 'Sáng đèn!' : 'Đáp án đúng:'}</strong> {cur.explainVi}
        </div>
      )}
    </div>
  );
}

/* ==================== GAME 13: SPEED SORT (NOUN / VERB / ADJ) ==================== */
export function SpeedSortGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onFinish }: SecretGameProps) {
  const pool = useMemo(
    () =>
      detShuffle(
        hskLevel ? getBoostedSpeedSort(hskLevel, station.id) : SPEED_SORT_BY_TIER[tier],
        `ss-${tier}-${station.id}`
      ),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(tier === 'beginner' ? 50 : tier === 'intermediate' ? 45 : 40);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [burst, setBurst] = useState<string | null>(null);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const mistakesRef = useRef<DuHoaKyMissedItem[]>([]);
  const finishedRef = useRef(false);

  const cur = pool[idx];

  const finishNow = useCallback(
    (finalCorrect: number, finalPoints: number, finalMax: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish({
        correct: finalCorrect,
        total: pool.length,
        points: finalPoints,
        maxCombo: finalMax,
        mistakes: mistakesRef.current,
      });
    },
    [onFinish, pool.length]
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          finishNow(correct, points, maxCombo);
          return 0;
        }
        if (t <= 6) playDuHoaKySfx('tick', soundFx);
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [correct, points, maxCombo, soundFx, finishNow]);

  const posLabel: Record<WordPos, string> = {
    noun: 'Danh từ',
    verb: 'Động từ',
    adj: 'Tính từ',
  };

  const handleSort = (choice: WordPos) => {
    if (flash || finishedRef.current) return;
    speakChinese(cur.hanzi, speechRate);
    const isOk = choice === cur.pos;
    const nextCorrect = isOk ? correct + 1 : correct;
    const nextCombo = isOk ? combo + 1 : 0;
    const mult = comboMultiplier(nextCombo);
    const gained = isOk ? 100 * mult : 0;
    const nextPoints = points + gained;
    const nextMax = Math.max(maxCombo, nextCombo);

    if (isOk) {
      setCorrect(nextCorrect);
      setCombo(nextCombo);
      setMaxCombo(nextMax);
      setPoints(nextPoints);
      setBurst(`+${gained}`);
      setFlash('ok');
      playDuHoaKySfx('combo', soundFx, nextCombo);
    } else {
      setCombo(0);
      setFlash('bad');
      mistakesRef.current.push({
        prompt: `Loại từ của “${cur.hanzi}” (${cur.meaning})`,
        hanzi: cur.hanzi,
        pinyin: cur.pinyin,
        answer: posLabel[cur.pos],
      });
      playDuHoaKySfx('wrong', soundFx);
    }

    window.setTimeout(() => {
      setBurst(null);
      setFlash(null);
      if (idx + 1 >= pool.length) {
        finishNow(nextCorrect, nextPoints + timeLeft * 5, nextMax);
      } else {
        setIdx((i) => i + 1);
      }
    }, 340);
  };

  return (
    <div className={`dhk-game-stage ${flash === 'bad' ? 'is-shake' : ''}`}>
      <div className="dhk-hud">
        <span>Toa: <strong>{idx + 1}/{pool.length}</strong></span>
        <span className={`dhk-timer ${timeLeft <= 6 ? 'is-urgent' : ''}`}>
          <Timer size={15} /> {timeLeft}s
        </span>
        <ComboBadge combo={combo} points={points} burst={burst} />
      </div>

      <div className={`dhk-sort-card ${flash === 'ok' ? 'is-ok' : flash === 'bad' ? 'is-bad' : ''}`}>
        <div className="dhk-sort-kicker">Phân làn nhanh vào đúng toa tàu 8D</div>
        <div className="hanzi dhk-sort-zh">{cur.hanzi}</div>
        {showPinyin && <ToneText text={cur.pinyin} className="dhk-py-xs" />}
        <div className="dhk-sort-vi">{cur.meaning}</div>
      </div>

      <div className="dhk-sort-lanes">
        <button type="button" className="dhk-lane-btn is-noun" onClick={() => handleSort('noun')}>
          <strong>Danh từ</strong>
          <small>Người / vật / nơi chốn</small>
        </button>
        <button type="button" className="dhk-lane-btn is-verb" onClick={() => handleSort('verb')}>
          <strong>Động từ</strong>
          <small>Hành động / trạng thái</small>
        </button>
        <button type="button" className="dhk-lane-btn is-adj" onClick={() => handleSort('adj')}>
          <strong>Tính từ</strong>
          <small>Tính chất / cảm xúc</small>
        </button>
      </div>
    </div>
  );
}

/* ==================== GAME 14: ICE SCRAMBLE (4-CHAR PHRASE BUILDER) ==================== */
export function IceScrambleGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onFinish }: SecretGameProps) {
  const items = useMemo(
    () => (hskLevel ? getBoostedIceScramble(hskLevel, station.id) : ICE_SCRAMBLE_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number[]>([]);
  const [status, setStatus] = useState<'ok' | 'bad' | null>(null);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [burst, setBurst] = useState<string | null>(null);
  const mistakesRef = useRef<DuHoaKyMissedItem[]>([]);

  const cur = items[idx];
  const scrambled = useMemo(
    () => detShuffle([0, 1, 2, 3].map((origIdx) => ({ origIdx, ch: cur.chars[origIdx] })), `ice-${cur.id}`),
    [cur]
  );

  const handleTap = (slotIdx: number) => {
    if (status || chosen.includes(slotIdx)) return;
    const ch = scrambled[slotIdx].ch;
    speakChinese(ch, speechRate);
    const next = [...chosen, slotIdx];
    setChosen(next);

    if (next.length === 4) {
      const built = next.map((s) => scrambled[s].ch).join('');
      const target = cur.chars.join('');
      const isOk = built === target;
      const nextCorrect = isOk ? correct + 1 : correct;
      const nextCombo = isOk ? combo + 1 : 0;
      const mult = comboMultiplier(nextCombo);
      const gained = isOk ? 160 * mult : 0;
      const nextPoints = points + gained;
      const nextMax = Math.max(maxCombo, nextCombo);

      speakChinese(target, speechRate);
      if (isOk) {
        setStatus('ok');
        setCorrect(nextCorrect);
        setCombo(nextCombo);
        setMaxCombo(nextMax);
        setPoints(nextPoints);
        setBurst(`+${gained}`);
        playDuHoaKySfx('combo', soundFx, nextCombo);
      } else {
        setStatus('bad');
        setCombo(0);
        mistakesRef.current.push({
          prompt: `Cụm 4 chữ: ${cur.meaningVi}`,
          hanzi: target,
          pinyin: cur.pinyin,
          answer: target,
        });
        playDuHoaKySfx('wrong', soundFx);
      }

      window.setTimeout(() => {
        setBurst(null);
        if (idx + 1 >= items.length) {
          onFinish({
            correct: nextCorrect,
            total: items.length,
            points: nextPoints,
            maxCombo: nextMax,
            mistakes: mistakesRef.current,
          });
        } else {
          setIdx((i) => i + 1);
          setChosen([]);
          setStatus(null);
        }
      }, 950);
    }
  };

  return (
    <div className={`dhk-game-stage ${status === 'bad' ? 'is-shake' : ''}`}>
      <div className="dhk-hud">
        <span>Khối băng: <strong>{idx + 1}/{items.length}</strong></span>
        <ComboBadge combo={combo} points={points} burst={burst} />
      </div>

      <div className="dhk-ice-prompt">
        <Snowflake size={18} />
        <div>
          <strong>{cur.meaningVi}</strong>
          <small>{cur.hintVi}</small>
          {showPinyin && <ToneText text={cur.pinyin} className="dhk-py-xs" />}
        </div>
      </div>

      <div className="dhk-ice-slots">
        {[0, 1, 2, 3].map((slot) => {
          const pickedIdx = chosen[slot];
          const ch = pickedIdx !== undefined ? scrambled[pickedIdx].ch : '';
          return (
            <button
              key={slot}
              type="button"
              disabled={status !== null || pickedIdx === undefined}
              className={`dhk-ice-slot hanzi ${status === 'ok' ? 'is-ok' : status === 'bad' ? 'is-bad' : ''}`}
              onClick={() => setChosen((c) => c.slice(0, slot))}
            >
              {ch || '？'}
            </button>
          );
        })}
      </div>

      <div className="dhk-ice-bank">
        {scrambled.map((tile, i) => (
          <button
            key={i}
            type="button"
            disabled={chosen.includes(i) || status !== null}
            className={`dhk-ice-cube hanzi ${chosen.includes(i) ? 'is-used' : ''}`}
            onClick={() => handleTap(i)}
          >
            {tile.ch}
          </button>
        ))}
      </div>

      {status === 'bad' && (
        <div className="dhk-explain-bar">
          Đáp án đúng: <strong className="hanzi">{cur.chars.join('')}</strong> ({cur.pinyin})
        </div>
      )}
    </div>
  );
}

/* ==================== GAME 15: SILK ROAD BOSS (10-QUESTION GAUNTLET) ==================== */
export function SilkRoadBossGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onFinish }: SecretGameProps) {
  const questions = useMemo(
    () => (hskLevel ? getBoostedSilkRoadBoss(hskLevel, station.id) : SILKROAD_BOSS_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [burst, setBurst] = useState<string | null>(null);
  const mistakesRef = useRef<DuHoaKyMissedItem[]>([]);

  const cur = questions[idx];
  const optionOrder = useMemo(
    () => detShuffle(cur.options.map((_, i) => i), `boss-${tier}-${idx}`),
    [cur.options, tier, idx]
  );

  const handlePick = (origIdx: number) => {
    if (picked !== null) return;
    setPicked(origIdx);
    const isOk = origIdx === cur.correctIndex;
    const nextCorrect = isOk ? correct + 1 : correct;
    const nextLives = isOk ? lives : Math.max(0, lives - 1);
    const nextCombo = isOk ? combo + 1 : 0;
    const mult = comboMultiplier(nextCombo);
    const gained = isOk ? 150 * mult : 0;
    const nextPoints = points + gained;
    const nextMax = Math.max(maxCombo, nextCombo);

    if (cur.audioText) speakChinese(cur.audioText, speechRate);

    if (isOk) {
      setCorrect(nextCorrect);
      setCombo(nextCombo);
      setMaxCombo(nextMax);
      setPoints(nextPoints);
      setBurst(`+${gained}`);
      playDuHoaKySfx('combo', soundFx, nextCombo);
    } else {
      setLives(nextLives);
      setCombo(0);
      mistakesRef.current.push({
        prompt: cur.promptVi,
        hanzi: cur.hanzi,
        pinyin: cur.pinyin,
        answer: cur.options[cur.correctIndex],
      });
      playDuHoaKySfx('wrong', soundFx);
    }

    window.setTimeout(() => {
      setBurst(null);
      if (nextLives <= 0 || idx + 1 >= questions.length) {
        onFinish({
          correct: nextCorrect,
          total: questions.length,
          points: nextPoints + nextLives * 120,
          maxCombo: nextMax,
          mistakes: mistakesRef.current,
        });
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
    }, 1000);
  };

  const bossHpPct = Math.round(((questions.length - idx) / questions.length) * 100);

  return (
    <div className={`dhk-game-stage ${picked !== null && picked !== cur.correctIndex ? 'is-shake' : ''}`}>
      <div className="dhk-hud">
        <span className="dhk-lives" aria-label={`Còn ${lives} tim`}>
          <Heart size={15} fill="#ef4444" color="#ef4444" /> {lives}/3
        </span>
        <ComboBadge combo={combo} points={points} burst={burst} />
        <span><Sparkles size={14} /> Ải {idx + 1}/{questions.length}</span>
      </div>

      <div className="dhk-boss-hp-wrap">
        <div className="dhk-boss-hp-meta">
          <span>Trùm Con Đường Tơ Lụa</span>
          <strong>{bossHpPct}%</strong>
        </div>
        <div className="dhk-boss-hp-bar">
          <div className="dhk-boss-hp-fill" style={{ width: `${bossHpPct}%` }} />
        </div>
      </div>

      <div className="dhk-arena-card is-boss">
        <div className="dhk-arena-prompt">{cur.promptVi}</div>
        {cur.hanzi && <div className="hanzi dhk-arena-zh">{cur.hanzi}</div>}
        {showPinyin && cur.pinyin && <ToneText text={cur.pinyin} className="dhk-py-xs" />}
        {cur.audioText && (
          <button type="button" className="dhk-mini-btn" onClick={() => speakChinese(cur.audioText!, speechRate)}>
            <Volume2 size={15} /> Nghe gợi ý
          </button>
        )}
      </div>

      <div className="dhk-opt-grid">
        {optionOrder.map((origIdx) => {
          const isRight = picked !== null && origIdx === cur.correctIndex;
          const isWrong = picked === origIdx && origIdx !== cur.correctIndex;
          return (
            <button
              key={origIdx}
              type="button"
              disabled={picked !== null}
              className={`dhk-choice-btn hanzi ${isRight ? 'is-ok' : isWrong ? 'is-bad' : ''}`}
              onClick={() => handlePick(origIdx)}
            >
              {cur.options[origIdx]}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="dhk-explain-bar">
          <strong>{picked === cur.correctIndex ? 'Đòn chí mạng!' : 'Mất 1 tim:'}</strong> {cur.explainVi}
        </div>
      )}
    </div>
  );
}

/* ==================== DU HOA KY MISTAKE REVIEW DRILL ==================== */
export interface MistakeReviewItem {
  id: string;
  stationId: string;
  stationName: string;
  prompt: string;
  hanzi?: string;
  pinyin?: string;
  answer: string;
  wrongCount: number;
}

export function MistakeReviewModal({
  mistakes,
  allMistakesPool,
  showPinyin,
  soundFx,
  speechRate,
  onMaster,
  onDone,
}: {
  mistakes: MistakeReviewItem[];
  allMistakesPool: string[];
  showPinyin: boolean;
  soundFx: boolean;
  speechRate: number;
  onMaster: (id: string) => void;
  onDone: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [cleared, setCleared] = useState(0);

  const cur = mistakes[idx];
  const options = useMemo(() => {
    if (!cur) return [];
    const distractors = detShuffle(
      Array.from(new Set(allMistakesPool.filter((a) => a !== cur.answer))),
      `mk-${cur.id}`
    ).slice(0, 3);
    const fallbacks = ['Đi tàu hỏa', 'Cảm ơn bạn', 'Rất thuận tiện', 'Một bát mì'];
    while (distractors.length < 3) {
      const f = fallbacks[distractors.length];
      if (f !== cur.answer && !distractors.includes(f)) distractors.push(f);
      else distractors.push(`Đáp án khác ${distractors.length + 1}`);
    }
    return detShuffle([cur.answer, ...distractors], `opt-${cur.id}-${idx}`);
  }, [cur, allMistakesPool, idx]);

  if (!cur) {
    return (
      <div className="dhk-intro-card">
        <Sparkles size={40} color="#34d399" />
        <h3 className="dhk-intro-title">Đã ôn xong {cleared}/{mistakes.length} từ sai!</h3>
        <p className="dhk-intro-desc">Những từ trả lời đúng đã được đánh dấu vững và xóa khỏi danh sách cần ôn.</p>
        <button type="button" className="dhk-primary-btn" onClick={onDone}>
          <RotateCcw size={15} /> Quay lại góc ôn tập
        </button>
      </div>
    );
  }

  const handlePick = (ans: string) => {
    if (picked !== null) return;
    setPicked(ans);
    if (cur.hanzi) speakChinese(cur.hanzi, speechRate);
    if (ans === cur.answer) {
      playDuHoaKySfx('combo', soundFx, 2);
      setCleared((c) => c + 1);
      onMaster(cur.id);
    } else {
      playDuHoaKySfx('wrong', soundFx);
    }
    window.setTimeout(() => {
      setPicked(null);
      setIdx((i) => i + 1);
    }, 900);
  };

  return (
    <div className={`dhk-game-stage ${picked !== null && picked !== cur.answer ? 'is-shake' : ''}`}>
      <div className="dhk-hud">
        <span>Ôn lại: <strong>{idx + 1}/{mistakes.length}</strong></span>
        <span>Ga: <strong>{cur.stationName}</strong></span>
      </div>
      <div className="dhk-arena-card">
        <div className="dhk-arena-prompt">{cur.prompt}</div>
        {cur.hanzi && <div className="hanzi dhk-arena-zh">{cur.hanzi}</div>}
        {showPinyin && cur.pinyin && <ToneText text={cur.pinyin} className="dhk-py-xs" />}
      </div>
      <div className="dhk-opt-grid">
        {options.map((opt) => {
          const isOk = picked !== null && opt === cur.answer;
          const isBad = picked === opt && opt !== cur.answer;
          return (
            <button
              key={opt}
              type="button"
              disabled={picked !== null}
              className={`dhk-choice-btn ${isOk ? 'is-ok' : isBad ? 'is-bad' : ''}`}
              onClick={() => handlePick(opt)}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
