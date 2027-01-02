import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  Heart,
  HelpCircle,
  Link2,
  PenTool,
  Play,
  RotateCcw,
  Swords,
  Ticket,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  buildWordSearchGrid,
  DIMSUM_MENU,
  DIMSUM_ORDERS_BY_TIER,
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
  type ArenaQuestion,
  type DuHoaKyStation,
  type DuHoaKyTier,
} from '../data/duHoaKyData';
import {
  computeRankFromPct,
  DUHOAKY_POSTCARDS,
  getStationGoldBenchmark,
} from '../data/duHoaKyExpansion';
import {
  DUHOAKY_STATION_LESSONS,
  getStationBonusMode,
} from '../data/duHoaKyStationExtras';
import { playChime, playDuHoaKySfx, speakChinese } from '../utils/audio';
import {
  FlowerMarketGame,
  IceScrambleGame,
  LanternClozeGame,
  SilkRoadBossGame,
  SpeedSortGame,
  type DuHoaKyMissedItem,
  type DuHoaKyRoundResult,
} from './DuHoaKySecretGames';
import {
  StationLessonView,
  StationListenCatchGame,
  StationSpeedLinkGame,
  StationTicketBuilderGame,
} from './DuHoaKyStationExtras';
import { HanziWritePadGame } from './DuHoaKyWorkshop';
import {
  getBoostedDimsumOrders,
  getBoostedFallingWords,
  getBoostedGrandLoop,
  getBoostedMemoryPairs,
  getBoostedPandaDuel,
  getBoostedPinyinRush,
  getBoostedRadicalPuzzles,
  getBoostedSentences,
  getBoostedToneQuestions,
  getBoostedWordSearchWaves,
} from '../data/travelQuestionBooster';
import {
  getTravelBonusMode,
  getTravelPostcard,
  getTravelStationLesson,
  type TravelHskLevel,
} from '../data/travelRoutes';
import { ToneText } from './ToneText';

interface GameHostProps {
  station: DuHoaKyStation;
  tier: DuHoaKyTier;
  hskLevel?: TravelHskLevel;
  showPinyin: boolean;
  soundFx: boolean;
  speechRate: number;
  bestPoints?: number;
  onComplete: (correct: number, total: number) => void;
  onRoundComplete?: (result: DuHoaKyRoundResult) => void;
  onMistake?: (item: DuHoaKyMissedItem) => void;
  onExit: () => void;
}

function deterministicShuffle<T>(arr: T[], seed: string): T[] {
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

function shuffleRuntime<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ==================== GAME 1: MEMORY MATCH ==================== */
function MemoryMatchGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onComplete }: GameHostProps) {
  const pairs = useMemo(
    () => (hskLevel ? getBoostedMemoryPairs(hskLevel, station.id) : MEMORY_PAIRS_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [cards, setCards] = useState(() =>
    shuffleRuntime(
      pairs.flatMap((p) => [
        { uid: `${p.id}-zh`, pairId: p.id, side: 'zh' as const, label: p.hanzi, sub: p.pinyin },
        { uid: `${p.id}-vi`, pairId: p.id, side: 'vi' as const, label: p.meaning, sub: '' },
      ])
    )
  );
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const lockRef = useRef(false);

  const reset = () => {
    lockRef.current = false;
    setMatched([]);
    setFlipped([]);
    setMoves(0);
    setCards(
      shuffleRuntime(
        pairs.flatMap((p) => [
          { uid: `${p.id}-zh`, pairId: p.id, side: 'zh' as const, label: p.hanzi, sub: p.pinyin },
          { uid: `${p.id}-vi`, pairId: p.id, side: 'vi' as const, label: p.meaning, sub: '' },
        ])
      )
    );
  };

  const handleFlip = (uid: string) => {
    if (lockRef.current || flipped.includes(uid)) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || matched.includes(card.pairId)) return;
    if (card.side === 'zh') speakChinese(card.label, speechRate);

    const next = [...flipped, uid];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.uid === next[0])!;
      const second = cards.find((c) => c.uid === next[1])!;
      if (first.pairId === second.pairId && first.side !== second.side) {
        if (soundFx) playChime('correct', soundFx);
        const nextMatched = [...matched, first.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === pairs.length) {
          const score = Math.max(4, Math.min(pairs.length, pairs.length * 2 - Math.floor(moves / 2)));
          window.setTimeout(() => onComplete(score, pairs.length), 360);
        }
      } else {
        if (soundFx) playChime('wrong', soundFx);
        lockRef.current = true;
        window.setTimeout(() => {
          setFlipped([]);
          lockRef.current = false;
        }, 620);
      }
    }
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <span>Đã ghép: <strong>{matched.length}/{pairs.length}</strong></span>
        <span>Lượt lật: <strong>{moves}</strong></span>
        <button type="button" className="dhk-mini-btn" onClick={reset}>
          <RotateCcw size={14} /> Chơi lại
        </button>
      </div>
      <div className="dhk-memory-grid">
        {cards.map((c) => {
          const isOpen = flipped.includes(c.uid) || matched.includes(c.pairId);
          const isDone = matched.includes(c.pairId);
          return (
            <button
              key={c.uid}
              type="button"
              className={`dhk-mem-card ${isOpen ? 'is-open' : ''} ${isDone ? 'is-done' : ''}`}
              onClick={() => handleFlip(c.uid)}
              aria-label={isOpen ? c.label : 'Thẻ úp'}
            >
              {isOpen ? (
                <>
                  <span className={c.side === 'zh' ? 'hanzi dhk-mem-zh' : 'dhk-mem-vi'}>
                    {c.label}
                  </span>
                  {showPinyin && c.side === 'zh' && <ToneText text={c.sub} className="dhk-py-xs" />}
                </>
              ) : (
                <span className="dhk-mem-back" aria-hidden="true">游</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== GAME 2: FALLING WORDS ==================== */
function FallingWordsGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onComplete, onMistake }: GameHostProps) {
  const pool = useMemo(
    () => (hskLevel ? getBoostedFallingWords(hskLevel, station.id) : FALLING_WORDS_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [dropPct, setDropPct] = useState(0);
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);
  const finishedRef = useRef(false);

  const cur = pool[idx];
  const options = useMemo(() => {
    const distractors = deterministicShuffle(
      pool.filter((w) => w.hanzi !== cur.hanzi),
      `${cur.hanzi}-${idx}`
    ).slice(0, 3);
    return deterministicShuffle([cur, ...distractors], `opt-${cur.hanzi}-${idx}`);
  }, [pool, cur, idx]);

  const advance = useCallback(
    (nextScore: number, nextLives: number) => {
      if (finishedRef.current) return;
      if (nextLives <= 0 || idx + 1 >= pool.length) {
        finishedRef.current = true;
        onComplete(nextScore, pool.length);
        return;
      }
      setIdx((i) => i + 1);
      setDropPct(0);
      setFeedback(null);
    },
    [idx, pool.length, onComplete]
  );

  useEffect(() => {
    if (feedback) return;
    const speed = tier === 'beginner' ? 1.4 : tier === 'intermediate' ? 1.85 : 2.2;
    const timer = window.setInterval(() => {
      setDropPct((prev) => {
        if (prev >= 100) {
          const nextLives = lives - 1;
          setLives(nextLives);
          setCombo(0);
          setFeedback('bad');
          if (soundFx) playChime('wrong', soundFx);
          window.setTimeout(() => advance(score, nextLives), 420);
          return 100;
        }
        return prev + speed;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [feedback, lives, score, tier, soundFx, advance]);

  const handlePick = (meaning: string) => {
    if (feedback) return;
    speakChinese(cur.hanzi, speechRate);
    if (meaning === cur.meaning) {
      const ns = score + 1;
      const nc = combo + 1;
      setScore(ns);
      setCombo(nc);
      setFeedback('ok');
      if (soundFx) playDuHoaKySfx('combo', soundFx, nc);
      window.setTimeout(() => advance(ns, lives), 320);
    } else {
      const nl = lives - 1;
      setLives(nl);
      setCombo(0);
      setFeedback('bad');
      onMistake?.({ prompt: `Nghĩa của “${cur.hanzi}”`, hanzi: cur.hanzi, pinyin: cur.pinyin, answer: cur.meaning });
      if (soundFx) playDuHoaKySfx('wrong', soundFx);
      window.setTimeout(() => advance(score, nl), 420);
    }
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <span>Câu: <strong>{idx + 1}/{pool.length}</strong></span>
        <span>Điểm: <strong>{score}</strong> {combo >= 2 && <em className="dhk-combo">x{combo}</em>}</span>
        <span className="dhk-lives" aria-label={`Còn ${lives} tim`}>
          <Heart size={15} fill="#ef4444" color="#ef4444" /> {lives}
        </span>
      </div>

      <div className="dhk-sky">
        <div
          className={`dhk-falling-tile ${feedback === 'ok' ? 'is-ok' : feedback === 'bad' ? 'is-bad' : ''}`}
          style={{ transform: `translate(-50%, ${Math.round(dropPct * 1.45)}px)` }}
        >
          <span className="hanzi dhk-fall-zh">{cur.hanzi}</span>
          {showPinyin && <ToneText text={cur.pinyin} className="dhk-py-xs" />}
        </div>
        <div className="dhk-platform-line">Sân ga {station.cityVi}</div>
      </div>

      <div className="dhk-opt-grid">
        {options.map((o) => (
          <button
            key={o.hanzi}
            type="button"
            disabled={feedback !== null}
            className="dhk-choice-btn"
            onClick={() => handlePick(o.meaning)}
          >
            {o.meaning}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ==================== GAME 3: TONE DETECTIVE ==================== */
const TONE_META: { tone: 1 | 2 | 3 | 4; mark: string; label: string; path: string }[] = [
  { tone: 1, mark: 'ā', label: 'Thanh 1 (ngang cao)', path: 'M 8 12 L 52 12' },
  { tone: 2, mark: 'á', label: 'Thanh 2 (đi lên)', path: 'M 8 30 L 52 10' },
  { tone: 3, mark: 'ǎ', label: 'Thanh 3 (xuống rồi lên)', path: 'M 8 18 L 28 34 L 52 14' },
  { tone: 4, mark: 'à', label: 'Thanh 4 (rơi mạnh)', path: 'M 8 10 L 52 32' },
];

function ToneDetectiveGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onComplete, onMistake }: GameHostProps) {
  const pool = useMemo(
    () => (hskLevel ? getBoostedToneQuestions(hskLevel, station.id) : TONE_QUESTIONS_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const cur = pool[idx];

  const handleTone = (t: 1 | 2 | 3 | 4) => {
    if (picked !== null) return;
    setPicked(t);
    const ok = t === cur.tone;
    const ns = ok ? score + 1 : score;
    if (ok) {
      setScore(ns);
      playDuHoaKySfx('combo', soundFx, ns);
    } else {
      onMistake?.({
        prompt: `Thanh điệu của “${cur.hanzi}” (${cur.meaning})`,
        hanzi: cur.hanzi,
        pinyin: cur.pinyin,
        answer: `Thanh ${cur.tone} (${cur.pinyin})`,
      });
      playDuHoaKySfx('wrong', soundFx);
    }
    window.setTimeout(() => {
      if (idx + 1 >= pool.length) {
        onComplete(ns, pool.length);
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
    }, 680);
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <span>Câu: <strong>{idx + 1}/{pool.length}</strong></span>
        <span>Đúng: <strong>{score}</strong></span>
      </div>

      <div className="dhk-tone-card">
        <div className="hanzi dhk-tone-zh">{cur.hanzi}</div>
        <div className="dhk-tone-plain">
          {picked !== null && showPinyin ? <ToneText text={cur.pinyin} /> : cur.syllablePlain}
        </div>
        <div className="dhk-tone-meaning">{cur.meaning}</div>
        <button
          type="button"
          className="dhk-primary-btn"
          onClick={() => speakChinese(cur.hanzi, Math.min(0.9, speechRate))}
        >
          <Volume2 size={17} /> Nghe âm thanh
        </button>
      </div>

      <div className="dhk-tone-grid">
        {TONE_META.map((tm) => {
          const isRight = picked !== null && tm.tone === cur.tone;
          const isWrong = picked === tm.tone && tm.tone !== cur.tone;
          return (
            <button
              key={tm.tone}
              type="button"
              disabled={picked !== null}
              className={`dhk-tone-btn ${isRight ? 'is-ok' : isWrong ? 'is-bad' : ''}`}
              onClick={() => handleTone(tm.tone)}
            >
              <svg viewBox="0 0 60 40" className="dhk-tone-svg" aria-hidden="true">
                <path d={tm.path} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <strong>{tm.mark}</strong>
              <span>{tm.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== GAME 4: DIMSUM ORDER SPRINT ==================== */
function DimsumOrderGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onComplete }: GameHostProps) {
  const orders = useMemo(
    () => (hskLevel ? getBoostedDimsumOrders(hskLevel, station.id) : DIMSUM_ORDERS_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [tray, setTray] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [checked, setChecked] = useState<'ok' | 'bad' | null>(null);
  const cur = orders[idx];

  const toggleDish = (id: string) => {
    if (checked) return;
    setTray((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleServe = () => {
    if (checked) return;
    const targetSorted = [...cur.dishIds].sort().join(',');
    const traySorted = [...tray].sort().join(',');
    const ok = targetSorted === traySorted;
    const ns = ok ? score + 1 : score;
    if (ok) setScore(ns);
    setChecked(ok ? 'ok' : 'bad');
    if (soundFx) playChime(ok ? 'correct' : 'wrong', soundFx);

    window.setTimeout(() => {
      if (idx + 1 >= orders.length) {
        onComplete(ns, orders.length);
      } else {
        setIdx((i) => i + 1);
        setTray([]);
        setChecked(null);
      }
    }, 900);
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <span>Khách: <strong>{idx + 1}/{orders.length}</strong></span>
        <span>Chuẩn món: <strong>{score}</strong></span>
      </div>

      <div className="dhk-order-bubble">
        <div className="dhk-order-head">
          <button type="button" className="dhk-mini-btn" onClick={() => speakChinese(cur.orderHanzi, speechRate)}>
            <Volume2 size={15} /> Nghe khách gọi
          </button>
          <span className="dhk-order-count">Đã chọn: {tray.length}/{cur.dishIds.length} món</span>
        </div>
        <div className="hanzi dhk-order-zh">{cur.orderHanzi}</div>
        {showPinyin && <ToneText text={cur.orderPinyin} className="dhk-py-xs" />}
      </div>

      <div className="dhk-dimsum-grid">
        {DIMSUM_MENU.map((dish) => {
          const picked = tray.includes(dish.id);
          return (
            <button
              key={dish.id}
              type="button"
              className={`dhk-dish-btn ${picked ? 'is-picked' : ''}`}
              onClick={() => toggleDish(dish.id)}
            >
              <span className="dhk-dish-emoji" aria-hidden="true">{dish.emoji}</span>
              <span className="hanzi dhk-dish-zh">{dish.hanzi}</span>
              {showPinyin && <span className="dhk-dish-py">{dish.pinyin}</span>}
              <span className="dhk-dish-vi">{dish.meaning}</span>
            </button>
          );
        })}
      </div>

      <div className="dhk-action-row">
        <button type="button" className="dhk-primary-btn" disabled={tray.length === 0 || checked !== null} onClick={handleServe}>
          Bưng món ra bàn
        </button>
        {checked && (
          <span className={`dhk-inline-feedback ${checked === 'ok' ? 'is-ok' : 'is-bad'}`}>
            {checked === 'ok' ? (
              <>
                <CheckCircle2 size={16} /> Chuẩn rồi! Thực khách rất hài lòng.
              </>
            ) : (
              <>
                <XCircle size={16} /> Chưa đúng món: {cur.hintVi}
              </>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

/* ==================== GAME 5: RADICAL BUILDER ==================== */
function RadicalBuilderGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onComplete, onMistake }: GameHostProps) {
  const puzzles = useMemo(
    () => (hskLevel ? getBoostedRadicalPuzzles(hskLevel, station.id) : RADICAL_PUZZLES_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [leftPick, setLeftPick] = useState<string | null>(null);
  const [rightPick, setRightPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'ok' | 'bad' | null>(null);
  const cur = puzzles[idx];

  const leftBank = useMemo(() => {
    const extras = ['氵', '女', '日', '口', '亻', '讠', '木', '王', '忄'].filter((c) => c !== cur.leftPart);
    return deterministicShuffle([cur.leftPart, ...extras.slice(0, 3)], `l-${cur.resultChar}`);
  }, [cur]);

  const rightBank = useMemo(() => {
    const extras = ['子', '月', '马', '每', '吾', '可', '青', '免', '羊', '专', '只'].filter((c) => c !== cur.rightPart);
    return deterministicShuffle([cur.rightPart, ...extras.slice(0, 3)], `r-${cur.resultChar}`);
  }, [cur]);

  const handleCheck = () => {
    if (!leftPick || !rightPick || status) return;
    const ok = leftPick === cur.leftPart && rightPick === cur.rightPart;
    const ns = ok ? score + 1 : score;
    if (ok) {
      setScore(ns);
      speakChinese(cur.resultChar, speechRate);
      playDuHoaKySfx('combo', soundFx, ns);
    } else {
      onMistake?.({
        prompt: `Ghép chữ nghĩa là “${cur.meaning}”`,
        hanzi: cur.resultChar,
        pinyin: cur.pinyin,
        answer: `${cur.leftPart} + ${cur.rightPart} = ${cur.resultChar}`,
      });
      playDuHoaKySfx('wrong', soundFx);
    }
    setStatus(ok ? 'ok' : 'bad');

    window.setTimeout(() => {
      if (idx + 1 >= puzzles.length) {
        onComplete(ns, puzzles.length);
      } else {
        setIdx((i) => i + 1);
        setLeftPick(null);
        setRightPick(null);
        setStatus(null);
      }
    }, 900);
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <span>Chữ: <strong>{idx + 1}/{puzzles.length}</strong></span>
        <span>Ghép đúng: <strong>{score}</strong></span>
      </div>

      <div className="dhk-rad-target">
        <div className="dhk-rad-meaning">{cur.meaning}</div>
        {showPinyin && <ToneText text={cur.pinyin} className="dhk-py-md" />}
        <div className="dhk-rad-slots">
          <span className="dhk-rad-slot hanzi">{leftPick ?? '?'}</span>
          <span aria-hidden="true">+</span>
          <span className="dhk-rad-slot hanzi">{rightPick ?? '?'}</span>
          <span aria-hidden="true">=</span>
          <span className={`dhk-rad-result hanzi ${status ? 'is-revealed' : ''}`}>
            {status ? cur.resultChar : '？'}
          </span>
        </div>
        <div className="dhk-rad-hint">{cur.hintVi}</div>
      </div>

      <div className="dhk-rad-banks">
        <div>
          <div className="dhk-bank-label">Bộ bên trái</div>
          <div className="dhk-bank-row">
            {leftBank.map((p) => (
              <button
                key={p}
                type="button"
                className={`dhk-rad-btn hanzi ${leftPick === p ? 'is-picked' : ''}`}
                onClick={() => setLeftPick(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="dhk-bank-label">Phần bên phải</div>
          <div className="dhk-bank-row">
            {rightBank.map((p) => (
              <button
                key={p}
                type="button"
                className={`dhk-rad-btn hanzi ${rightPick === p ? 'is-picked' : ''}`}
                onClick={() => setRightPick(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="dhk-action-row">
        <button type="button" className="dhk-primary-btn" disabled={!leftPick || !rightPick || status !== null} onClick={handleCheck}>
          Ghép chữ Hán
        </button>
        {status && (
          <span className={`dhk-inline-feedback ${status === 'ok' ? 'is-ok' : 'is-bad'}`}>
            {status === 'ok' ? `Chính xác: ${cur.resultChar}` : `Đáp án chuẩn: ${cur.leftPart} + ${cur.rightPart} = ${cur.resultChar}`}
          </span>
        )}
      </div>
    </div>
  );
}

/* ==================== GAME 6: PINYIN SPEED RUSH ==================== */
function PinyinRushGame({ station, tier, hskLevel, soundFx, speechRate, onComplete, onMistake }: GameHostProps) {
  const pool = useMemo(
    () => (hskLevel ? getBoostedPinyinRush(hskLevel, station.id) : PINYIN_RUSH_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(hskLevel ? 65 : 45);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const finishedRef = useRef(false);

  const cur = pool[idx];

  useEffect(() => {
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (!finishedRef.current) {
            finishedRef.current = true;
            onComplete(score, pool.length);
          }
          return 0;
        }
        if (prev <= 6) playDuHoaKySfx('tick', soundFx);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [score, pool.length, soundFx, onComplete]);

  const handleSubmit = () => {
    if (!input.trim() || finishedRef.current) return;
    const ok = isPinyinAnswerCorrect(input, cur);
    const ns = ok ? score + 1 : score;
    if (ok) {
      setScore(ns);
      speakChinese(cur.hanzi, speechRate);
      playDuHoaKySfx('combo', soundFx, ns);
      setFlash('ok');
      window.setTimeout(() => {
        setFlash(null);
        setInput('');
        if (idx + 1 >= pool.length) {
          finishedRef.current = true;
          onComplete(ns, pool.length);
        } else {
          setIdx((i) => i + 1);
        }
      }, 280);
    } else {
      onMistake?.({
        prompt: `Gõ Pinyin của “${cur.hanzi}” (${cur.meaning})`,
        hanzi: cur.hanzi,
        pinyin: cur.pinyin,
        answer: cur.pinyin,
      });
      playDuHoaKySfx('wrong', soundFx);
      setFlash('bad');
      window.setTimeout(() => setFlash(null), 320);
    }
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <span><Clock size={14} /> <strong>{timeLeft}s</strong></span>
        <span>Từ: <strong>{idx + 1}/{pool.length}</strong></span>
        <span>Gõ chuẩn: <strong>{score}</strong></span>
      </div>

      <div className={`dhk-rush-card ${flash === 'ok' ? 'is-ok' : flash === 'bad' ? 'is-bad' : ''}`}>
        <div className="hanzi dhk-rush-zh">{cur.hanzi}</div>
        <div className="dhk-rush-vi">{cur.meaning}</div>
        <button type="button" className="dhk-mini-btn" onClick={() => speakChinese(cur.hanzi, speechRate)}>
          <Volume2 size={14} /> Nghe phát âm
        </button>
      </div>

      <div className="dhk-rush-input-row">
        <input
          type="text"
          className="dhk-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit();
          }}
          placeholder="Gõ Pinyin không dấu (vd: ni hao)"
          autoComplete="off"
        />
        <button type="button" className="dhk-primary-btn" onClick={handleSubmit}>
          Gửi
        </button>
      </div>
      <div className="dhk-hint-line">
        Gợi ý gõ nhanh: dùng chữ <code>v</code> hoặc <code>u</code> cho âm <code>ü</code>. Bấm Enter để qua từ kế tiếp.
      </div>
    </div>
  );
}

/* ==================== GAME 7: SENTENCE EXPRESS ==================== */
function SentenceExpressGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onComplete }: GameHostProps) {
  const items = useMemo(
    () => (hskLevel ? getBoostedSentences(hskLevel, station.id) : SENTENCE_EXPRESS_BY_TIER[tier]),
    [hskLevel, station.id, tier]
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [checked, setChecked] = useState<'ok' | 'bad' | null>(null);
  const cur = items[idx];

  const shuffled = useMemo(() => {
    const arr = deterministicShuffle(cur.tokens, `sx-${tier}-${idx}`);
    if (arr.length > 1 && arr.every((t, i) => t === cur.tokens[i])) {
      arr.push(arr.shift()!);
    }
    return arr;
  }, [cur, tier, idx]);

  const handleCheck = () => {
    if (checked) return;
    const built = picked.map((i) => shuffled[i]).join('');
    const targetClean = cur.target.replace(/[。，！？、]/g, '');
    const ok = built === targetClean;
    const ns = ok ? score + 1 : score;
    if (ok) {
      setScore(ns);
      speakChinese(cur.target, speechRate);
    }
    setChecked(ok ? 'ok' : 'bad');
    if (soundFx) playChime(ok ? 'correct' : 'wrong', soundFx);

    window.setTimeout(() => {
      if (idx + 1 >= items.length) {
        onComplete(ns, items.length);
      } else {
        setIdx((i) => i + 1);
        setPicked([]);
        setChecked(null);
      }
    }, 950);
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <span>Chuyến tàu: <strong>{idx + 1}/{items.length}</strong></span>
        <span>Chuẩn câu: <strong>{score}</strong></span>
      </div>

      <div className="dhk-express-prompt">
        <div className="dhk-express-vi">{cur.meaningVi}</div>
        {checked && showPinyin && <ToneText text={cur.pinyin} className="dhk-py-xs" />}
      </div>

      <div className="dhk-track-tray" aria-label="Đoàn tàu đang ghép">
        <span className="dhk-loco" aria-hidden="true">🚂</span>
        {picked.length === 0 ? (
          <span className="dhk-track-placeholder">Bấm vào từng toa từ bên dưới để nối thành câu</span>
        ) : (
          picked.map((tokIdx, pos) => (
            <button
              key={`${tokIdx}-${pos}`}
              type="button"
              className="dhk-carriage is-on hanzi"
              onClick={() => !checked && setPicked((prev) => prev.filter((_, p) => p !== pos))}
            >
              {shuffled[tokIdx]}
            </button>
          ))
        )}
      </div>

      <div className="dhk-carriage-bank">
        {shuffled.map((tok, i) => {
          const used = picked.includes(i);
          return (
            <button
              key={`${tok}-${i}`}
              type="button"
              disabled={used || checked !== null}
              className={`dhk-carriage hanzi ${used ? 'is-used' : ''}`}
              onClick={() => setPicked((prev) => [...prev, i])}
            >
              {tok}
            </button>
          );
        })}
      </div>

      <div className="dhk-action-row">
        <button type="button" className="dhk-primary-btn" disabled={picked.length !== shuffled.length || checked !== null} onClick={handleCheck}>
          Khởi hành tàu
        </button>
        {checked && (
          <span className={`dhk-inline-feedback ${checked === 'ok' ? 'is-ok' : 'is-bad'}`}>
            {checked === 'ok' ? 'Tàu chạy chuẩn xác!' : `Câu đúng: ${cur.target}`}
          </span>
        )}
      </div>
    </div>
  );
}

/* ==================== GAME 8: WORD SEARCH (6x6) ==================== */
function WordSearchGame({ station, tier, hskLevel, showPinyin, soundFx, speechRate, onComplete }: GameHostProps) {
  const waves = useMemo(
    () =>
      hskLevel
        ? getBoostedWordSearchWaves(hskLevel, station.id)
        : [WORD_SEARCH_BY_TIER[tier]],
    [hskLevel, station.id, tier]
  );
  const [waveIdx, setWaveIdx] = useState(0);
  const words = waves[waveIdx];
  const grid = useMemo(() => buildWordSearchGrid(words), [words]);
  const [selected, setSelected] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [hintLevel, setHintLevel] = useState(0);
  const totalWordsCount = useMemo(() => waves.reduce((s, w) => s + w.length, 0), [waves]);

  const foundCells = useMemo(() => {
    const s = new Set<number>();
    found.forEach((w) => grid.placements[w]?.forEach((i) => s.add(i)));
    return s;
  }, [found, grid]);

  const hintCell = useMemo(() => {
    if (hintLevel === 0) return null;
    const nextWord = words.find((w) => !found.includes(w.hanzi));
    if (!nextWord) return null;
    return grid.placements[nextWord.hanzi]?.[0] ?? null;
  }, [hintLevel, words, found, grid]);

  const handleCell = (pos: number) => {
    const next = selected.includes(pos) ? selected.filter((p) => p !== pos) : [...selected, pos];
    setSelected(next);

    const chosenStr = next.map((i) => grid.cells[i]).join('');
    const hit = words.find((w) => !found.includes(w.hanzi) && w.hanzi === chosenStr);
    if (hit) {
      speakChinese(hit.hanzi, speechRate);
      if (soundFx) playChime('correct', soundFx);
      const nf = [...found, hit.hanzi];
      setFound(nf);
      setSelected([]);
      setHintLevel(0);
      if (nf.length === words.length) {
        if (waveIdx + 1 < waves.length) {
          window.setTimeout(() => {
            setWaveIdx((w) => w + 1);
            setFound([]);
            setSelected([]);
            setHintLevel(0);
          }, 520);
        } else {
          window.setTimeout(() => onComplete(totalWordsCount, totalWordsCount), 450);
        }
      }
    } else if (next.length >= 3) {
      if (soundFx) playChime('wrong', soundFx);
      setSelected([]);
    }
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <span>Đợt <strong>{waveIdx + 1}/{waves.length}</strong> · Tìm thấy: <strong>{found.length}/{words.length}</strong> từ</span>
        <button type="button" className="dhk-mini-btn" onClick={() => setHintLevel((v) => v + 1)}>
          <HelpCircle size={14} /> Gợi ý chữ đầu
        </button>
      </div>

      <div className="dhk-ws-targets">
        {words.map((w) => {
          const ok = found.includes(w.hanzi);
          return (
            <div key={w.hanzi} className={`dhk-ws-item ${ok ? 'is-found' : ''}`}>
              <strong className="hanzi">{ok ? w.hanzi : `${w.hanzi[0]}○`}</strong>
              {showPinyin && <span className="dhk-ws-py">{w.pinyin}</span>}
              <span>{w.meaning}</span>
            </div>
          );
        })}
      </div>

      <div className="dhk-ws-grid" style={{ gridTemplateColumns: `repeat(${grid.size}, minmax(44px, 1fr))` }}>
        {grid.cells.map((ch, i) => {
          const isSel = selected.includes(i);
          const isFound = foundCells.has(i);
          const isHint = hintCell === i && !isFound;
          return (
            <button
              key={i}
              type="button"
              className={`dhk-ws-cell hanzi ${isFound ? 'is-found' : isSel ? 'is-sel' : isHint ? 'is-hint' : ''}`}
              onClick={() => handleCell(i)}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== GAME 9 & 10: ARENA DUEL / GRAND LOOP ==================== */
function ArenaQuizGame({
  questions,
  duelMode,
  showPinyin,
  soundFx,
  speechRate,
  onComplete,
  onMistake,
}: {
  questions: ArenaQuestion[];
  duelMode: boolean;
  showPinyin: boolean;
  soundFx: boolean;
  speechRate: number;
  onComplete: (correct: number, total: number) => void;
  onMistake?: (item: DuHoaKyMissedItem) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [botPickedLabel, setBotPickedLabel] = useState<string | null>(null);

  const cur = questions[idx];
  const shuffledIndices = useMemo(
    () =>
      deterministicShuffle(
        cur.options.map((_, i) => i),
        `aq-${duelMode}-${idx}-${cur.promptVi}`
      ),
    [cur, duelMode, idx]
  );

  const handlePick = (origIdx: number) => {
    if (picked !== null) return;
    setPicked(origIdx);
    const ok = origIdx === cur.correctIndex;
    const ns = ok ? playerScore + 1 : playerScore;
    if (ok) {
      const nc = combo + 1;
      setPlayerScore(ns);
      setCombo(nc);
      playDuHoaKySfx('combo', soundFx, nc);
    } else {
      setCombo(0);
      onMistake?.({
        prompt: cur.promptVi,
        hanzi: cur.hanzi,
        pinyin: cur.pinyin,
        answer: cur.options[cur.correctIndex],
      });
      playDuHoaKySfx('wrong', soundFx);
    }

    // Bot answers with realistic delay in 1v1 Panda Duel mode
    let nb = botScore;
    if (duelMode) {
      const botRight = Math.random() < 0.65;
      if (botRight) nb = botScore + 1;
      setBotScore(nb);
      setBotPickedLabel(botRight ? 'ChaoBao trả lời đúng!' : 'ChaoBao chọn nhầm!');
    }

    window.setTimeout(() => {
      if (idx + 1 >= questions.length) {
        onComplete(ns, questions.length);
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
        setBotPickedLabel(null);
      }
    }, 950);
  };

  return (
    <div className="dhk-game-stage">
      {duelMode ? (
        <div className="dhk-duel-bar">
          <div className="dhk-fighter">
            <span>Bạn</span>
            <strong>{playerScore} điểm</strong>
          </div>
          <span className="dhk-vs" aria-hidden="true"><Swords size={18} /></span>
          <div className="dhk-fighter is-bot">
            <span>Trưởng tàu ChaoBao</span>
            <strong>{botScore} điểm</strong>
          </div>
        </div>
      ) : (
        <div className="dhk-hud">
          <span>Câu: <strong>{idx + 1}/{questions.length}</strong></span>
          <span>Điểm: <strong>{playerScore}</strong></span>
        </div>
      )}

      <div className="dhk-arena-card">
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
        {shuffledIndices.map((origIdx) => {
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
          <strong>{picked === cur.correctIndex ? 'Chính xác!' : 'Giải thích:'}</strong> {cur.explainVi}
          {botPickedLabel && <span className="dhk-bot-note"> · {botPickedLabel}</span>}
        </div>
      )}
    </div>
  );
}

/* ==================== MAIN GAME RUNNER WRAPPER ==================== */
export function DuHoaKyGameRunner(props: GameHostProps) {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY'>('TITLE_MENU');
  const [activityMode, setActivityMode] = useState<'lesson' | 'main' | 'listen' | 'bonus' | 'write'>('main');
  const [result, setResult] = useState<{
    correct: number;
    total: number;
    pct: number;
    points: number;
    maxCombo: number;
    rank: 'S' | 'A' | 'B' | 'C';
    isNewRecord: boolean;
    mistakeCount: number;
  } | null>(null);
  const [runSeed, setRunSeed] = useState(0);
  const mistakesBufferRef = useRef<DuHoaKyMissedItem[]>([]);

  const goldBenchmark = getStationGoldBenchmark(props.station, props.tier);
  const postcard = props.hskLevel
    ? getTravelPostcard(props.station)
    : DUHOAKY_POSTCARDS[props.station.id];
  const lesson = props.hskLevel
    ? getTravelStationLesson(props.station, props.hskLevel)
    : DUHOAKY_STATION_LESSONS[props.station.id]?.[props.tier];
  const bonusMode = props.hskLevel
    ? getTravelBonusMode(props.station)
    : getStationBonusMode(props.station.id);

  const handleMistake = useCallback((item: DuHoaKyMissedItem) => {
    mistakesBufferRef.current.push(item);
    props.onMistake?.(item);
  }, [props]);

  const finishWithTelemetry = useCallback(
    (res: DuHoaKyRoundResult) => {
      const pct = Math.round((res.correct / Math.max(1, res.total)) * 100);
      const rank = computeRankFromPct(pct);
      const isNewRecord = res.points > (props.bestPoints ?? 0) && pct >= 60;
      setResult({
        correct: res.correct,
        total: res.total,
        pct,
        points: res.points,
        maxCombo: res.maxCombo,
        rank,
        isNewRecord,
        mistakeCount: res.mistakes.length,
      });
      setPhase('ROUND_SUMMARY');
      if (isNewRecord) playDuHoaKySfx('record', props.soundFx);
      else if (pct >= 60) playDuHoaKySfx('unlock', props.soundFx);
      else playChime('complete', props.soundFx);

      if (props.onRoundComplete) {
        props.onRoundComplete(res);
      } else {
        props.onComplete(res.correct, res.total);
      }
    },
    [props]
  );

  const handleComplete = useCallback(
    (correct: number, total: number) => {
      const pct = Math.round((correct / Math.max(1, total)) * 100);
      const tierBonus = props.tier === 'advanced' ? 240 : props.tier === 'intermediate' ? 120 : 0;
      const estimatedPoints = Math.round(pct * 8.5 + (pct === 100 ? 220 : pct >= 80 ? 100 : 0) + tierBonus);
      const estCombo = Math.max(1, Math.min(total, correct));
      finishWithTelemetry({
        correct,
        total,
        points: estimatedPoints,
        maxCombo: estCombo,
        mistakes: [...mistakesBufferRef.current],
      });
    },
    [finishWithTelemetry, props.tier]
  );

  const launchMode = (mode: 'lesson' | 'main' | 'listen' | 'bonus' | 'write') => {
    mistakesBufferRef.current = [];
    setResult(null);
    setActivityMode(mode);
    setRunSeed((s) => s + 1);
    setPhase('PLAYING');
    playDuHoaKySfx(mode === 'lesson' || mode === 'write' ? 'tick' : 'whistle', props.soundFx);
  };

  const backToHub = () => {
    setResult(null);
    setPhase('TITLE_MENU');
  };

  if (phase === 'TITLE_MENU') {
    const bonusTitle = bonusMode === 'ticket-builder' ? 'Lắp Vé Tàu' : 'Nối Cặp Siêu Tốc';
    const bonusDesc =
      bonusMode === 'ticket-builder'
        ? 'Ghép mảnh chữ Hán thành câu giao tiếp du lịch đúng trật tự ngay trên tấm vé tàu.'
        : 'Đua tốc độ nối cặp chữ Hán – nghĩa Việt của ga để giữ chuỗi combo liên hoàn.';
    const bonusCount =
      bonusMode === 'ticket-builder'
        ? `${lesson?.ticketPhrases.length ?? 2} câu vé`
        : `${lesson?.vocab.length ?? 5} cặp từ`;

    return (
      <div className={`dhk-intro-card dhk-hub-wrap ${props.station.isSecret ? 'is-secret-intro' : ''}`}>
        <div className="dhk-stamp-seal" style={{ borderColor: props.station.accent, color: props.station.accent }}>
          {props.station.stampChar}
        </div>
        <div className="dhk-intro-meta">
          {props.station.isSecret ? 'Ga Bí Mật · ' : ''}Ga {props.station.order} · {props.station.provinceVi}
        </div>
        <h3 className="dhk-intro-title">
          {props.station.cityVi} ({props.station.cityZh}) — Bài Học · Viết Hán Tự &amp; 3 Trò Chơi
        </h3>
        <p className="dhk-intro-desc">{props.station.highlightVi}</p>
        <div className="dhk-benchmark-row">
          <span>Mốc Vàng ChaoBao: <strong>{goldBenchmark} điểm</strong></span>
          {(props.bestPoints ?? 0) > 0 && (
            <span>Kỷ lục của em: <strong>{props.bestPoints} điểm</strong></span>
          )}
        </div>

        {/* 2x2 Station Activity Hub */}
        <div className="dhk-hub-grid" role="list" aria-label="Hoạt động tại ga">
          <button
            type="button"
            role="listitem"
            className="dhk-hub-card is-primary"
            onClick={() => launchMode('main')}
          >
            <div className="dhk-hub-card-top">
              <span className="dhk-hub-icon"><Play size={18} fill="currentColor" /></span>
              <span className="dhk-hub-tag">Trò chơi chính · {props.hskLevel ? '8–15 câu' : 'Đầy đủ'}</span>
            </div>
            <strong>{props.station.gameTitleVi}</strong>
            <p>{props.station.gameDescVi}</p>
          </button>

          {lesson && (
            <button
              type="button"
              role="listitem"
              className="dhk-hub-card is-lesson"
              onClick={() => launchMode('lesson')}
            >
              <div className="dhk-hub-card-top">
                <span className="dhk-hub-icon"><BookOpen size={18} /></span>
                <span className="dhk-hub-tag">{lesson.vocab.length} từ · Hội thoại</span>
              </div>
              <strong>Bài học: {lesson.titleVi}</strong>
              <p>Học từ vựng trọng tâm có phát âm, hội thoại 2 câu thực tế và mẹo văn hóa tại ga.</p>
            </button>
          )}

          {lesson && (
            <button
              type="button"
              role="listitem"
              className="dhk-hub-card is-listen"
              onClick={() => launchMode('listen')}
            >
              <div className="dhk-hub-card-top">
                <span className="dhk-hub-icon"><Headphones size={18} /></span>
                <span className="dhk-hub-tag">Trò chơi phụ · {lesson.vocab.length} câu</span>
              </div>
              <strong>Nghe Bắt Từ Tại Ga</strong>
              <p>Nghe giọng đọc chuẩn (có chế độ đọc chậm) và chọn nhanh đúng chữ Hán – nghĩa Việt.</p>
            </button>
          )}

          {lesson && (
            <button
              type="button"
              role="listitem"
              className="dhk-hub-card is-bonus"
              onClick={() => launchMode('bonus')}
            >
              <div className="dhk-hub-card-top">
                <span className="dhk-hub-icon">
                  {bonusMode === 'ticket-builder' ? <Ticket size={18} /> : <Link2 size={18} />}
                </span>
                <span className="dhk-hub-tag">Trò chơi phụ · {bonusCount}</span>
              </div>
              <strong>{bonusTitle}</strong>
              <p>{bonusDesc}</p>
            </button>
          )}

          {lesson && (
            <button
              type="button"
              role="listitem"
              className="dhk-hub-card is-write"
              onClick={() => launchMode('write')}
            >
              <div className="dhk-hub-card-top">
                <span className="dhk-hub-icon"><PenTool size={18} /></span>
                <span className="dhk-hub-tag">Ô chữ điền 田字格 · {lesson.vocab.length} từ</span>
              </div>
              <strong>Luyện Viết Hán Tự Tại Ga</strong>
              <p>Tô bút lông trực tiếp lên khung 田字格 (mẫu mờ, hoàn tác, 3 màu mực) và chấm độ khớp khuôn chữ tức thì.</p>
            </button>
          )}
        </div>

        <div className="dhk-intro-actions">
          <button type="button" className="dhk-primary-btn" onClick={() => launchMode('main')}>
            <Play size={16} fill="currentColor" /> Bắt đầu ngay (tu tu!)
          </button>
          <button type="button" className="dhk-secondary-btn" onClick={props.onExit}>
            Quay lại bản đồ
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'ROUND_SUMMARY' && result) {
    const passed = result.pct >= 60;
    const modeLabel =
      activityMode === 'listen'
        ? 'Nghe Bắt Từ'
        : activityMode === 'bonus'
          ? bonusMode === 'ticket-builder'
            ? 'Lắp Vé Tàu'
            : 'Nối Cặp Siêu Tốc'
          : props.station.gameTitleVi;

    return (
      <div className="dhk-intro-card is-summary">
        {passed && (
          <div className="dhk-confetti" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => (
              <span key={i} className={`dhk-conf-piece p-${i % 4}`} />
            ))}
          </div>
        )}
        <div className={`dhk-rank-medal rank-${result.rank}`}>{result.rank}</div>
        <div className="dhk-intro-meta">
          {modeLabel} · {result.isNewRecord ? 'KỶ LỤC MỚI CỦA EM!' : passed ? 'Hoàn thành xuất sắc!' : 'Cần đạt 60% để đóng dấu ga'}
        </div>
        <h3 className="dhk-intro-title">
          {result.points} điểm · {result.correct}/{result.total} ({result.pct}%)
        </h3>
        <div className="dhk-benchmark-row">
          <span>Combo cao nhất: <strong>x{result.maxCombo}</strong></span>
          <span>Mốc Vàng: <strong>{goldBenchmark} điểm</strong></span>
          {result.mistakeCount > 0 && (
            <span>Lưu ôn tập: <strong>{result.mistakeCount} câu sai</strong></span>
          )}
        </div>
        {passed && postcard && (
          <div className="dhk-summary-postcard">
            <div className="dhk-sp-kicker">Bưu thiếp văn hóa đã mở khóa</div>
            <strong>{postcard.headlineVi}</strong>
            <div className="dhk-sp-phrase">
              <span className="hanzi">{postcard.phraseZh}</span> — {postcard.phraseVi}
            </div>
          </div>
        )}
        <div className="dhk-intro-actions">
          <button type="button" className="dhk-primary-btn" onClick={() => launchMode(activityMode)}>
            <RotateCcw size={15} /> Chơi lại màn này
          </button>
          <button type="button" className="dhk-secondary-btn" onClick={backToHub}>
            Chọn bài / trò chơi khác
          </button>
          <button type="button" className="dhk-secondary-btn" onClick={props.onExit}>
            Chọn ga khác
          </button>
        </div>
      </div>
    );
  }

  const secretShared = {
    station: props.station,
    tier: props.tier,
    hskLevel: props.hskLevel,
    showPinyin: props.showPinyin,
    soundFx: props.soundFx,
    speechRate: props.speechRate,
    onFinish: (res: DuHoaKyRoundResult) => {
      res.mistakes.forEach((m) => props.onMistake?.(m));
      finishWithTelemetry(res);
    },
  };

  if (activityMode === 'lesson' && lesson) {
    return (
      <StationLessonView
        key={`lesson-${runSeed}`}
        station={props.station}
        tier={props.tier}
        showPinyin={props.showPinyin}
        soundFx={props.soundFx}
        speechRate={props.speechRate}
        lesson={lesson}
        onBackToHub={backToHub}
        onStartListenGame={() => launchMode('listen')}
        onStartMainGame={() => launchMode('main')}
      />
    );
  }

  if (activityMode === 'listen' && lesson) {
    return (
      <StationListenCatchGame
        key={`listen-${runSeed}`}
        {...secretShared}
        lessonOverride={lesson}
        onBackToHub={backToHub}
      />
    );
  }

  if (activityMode === 'bonus' && lesson) {
    return bonusMode === 'ticket-builder' ? (
      <StationTicketBuilderGame
        key={`tkt-${runSeed}`}
        {...secretShared}
        lessonOverride={lesson}
        onBackToHub={backToHub}
      />
    ) : (
      <StationSpeedLinkGame
        key={`lnk-${runSeed}`}
        {...secretShared}
        lessonOverride={lesson}
        onBackToHub={backToHub}
      />
    );
  }

  if (activityMode === 'write' && lesson) {
    return (
      <HanziWritePadGame
        key={`write-${runSeed}`}
        station={props.station}
        tier={props.tier}
        showPinyin={props.showPinyin}
        soundFx={props.soundFx}
        speechRate={props.speechRate}
        vocabOverride={lesson.vocab}
        onBackToHub={backToHub}
      />
    );
  }

  const shared = { ...props, onComplete: handleComplete, onMistake: handleMistake };
  const mainGameHeader = (
    <div className="dhk-activity-backbar">
      <button type="button" className="dhk-mini-btn" onClick={backToHub}>
        <ArrowLeft size={14} /> Đổi bài học / trò chơi trong ga {props.station.cityVi}
      </button>
    </div>
  );

  let mainEl = null;
  switch (props.station.gameType) {
    case 'memory-match':
      mainEl = <MemoryMatchGame key={runSeed} {...shared} />;
      break;
    case 'falling-words':
      mainEl = <FallingWordsGame key={runSeed} {...shared} />;
      break;
    case 'tone-detective':
      mainEl = <ToneDetectiveGame key={runSeed} {...shared} />;
      break;
    case 'dimsum-order':
      mainEl = <DimsumOrderGame key={runSeed} {...shared} />;
      break;
    case 'radical-builder':
      mainEl = <RadicalBuilderGame key={runSeed} {...shared} />;
      break;
    case 'pinyin-rush':
      mainEl = <PinyinRushGame key={runSeed} {...shared} />;
      break;
    case 'sentence-express':
      mainEl = <SentenceExpressGame key={runSeed} {...shared} />;
      break;
    case 'word-search':
      mainEl = <WordSearchGame key={runSeed} {...shared} />;
      break;
    case 'panda-duel':
      mainEl = (
        <ArenaQuizGame
          key={runSeed}
          questions={
            props.hskLevel
              ? getBoostedPandaDuel(props.hskLevel, props.station.id)
              : PANDA_DUEL_BY_TIER[props.tier]
          }
          duelMode
          showPinyin={props.showPinyin}
          soundFx={props.soundFx}
          speechRate={props.speechRate}
          onComplete={handleComplete}
          onMistake={handleMistake}
        />
      );
      break;
    case 'grand-loop':
      mainEl = (
        <ArenaQuizGame
          key={runSeed}
          questions={
            props.hskLevel
              ? getBoostedGrandLoop(props.hskLevel, props.station.id)
              : GRAND_LOOP_BY_TIER[props.tier]
          }
          duelMode={false}
          showPinyin={props.showPinyin}
          soundFx={props.soundFx}
          speechRate={props.speechRate}
          onComplete={handleComplete}
          onMistake={handleMistake}
        />
      );
      break;
    case 'flower-market':
      mainEl = <FlowerMarketGame key={runSeed} {...secretShared} />;
      break;
    case 'cloze-lantern':
      mainEl = <LanternClozeGame key={runSeed} {...secretShared} />;
      break;
    case 'speed-sort':
      mainEl = <SpeedSortGame key={runSeed} {...secretShared} />;
      break;
    case 'ice-scramble':
      mainEl = <IceScrambleGame key={runSeed} {...secretShared} />;
      break;
    case 'boss-silkroad':
      mainEl = <SilkRoadBossGame key={runSeed} {...secretShared} />;
      break;
  }

  return (
    <div className="dhk-main-game-wrap">
      {mainGameHeader}
      {mainEl}
    </div>
  );
}
