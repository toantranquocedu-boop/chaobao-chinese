import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Snail,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { DuHoaKyStation, DuHoaKyTier } from '../data/duHoaKyData';
import {
  DUHOAKY_STATION_LESSONS,
  type StationLessonContent,
  type StationVocabItem,
} from '../data/duHoaKyStationExtras';
import { playDuHoaKySfx, speakChinese } from '../utils/audio';
import type { DuHoaKyMissedItem, DuHoaKyRoundResult } from './DuHoaKySecretGames';
import { ToneText } from './ToneText';

interface ExtraCommonProps {
  station: DuHoaKyStation;
  tier: DuHoaKyTier;
  showPinyin: boolean;
  soundFx: boolean;
  speechRate: number;
}

interface ExtraGameProps extends ExtraCommonProps {
  lessonOverride?: StationLessonContent;
  onFinish: (result: DuHoaKyRoundResult) => void;
  onBackToHub: () => void;
}

function shuffleArr<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function seededPick<T>(arr: T[], seed: string): T[] {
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

function getAllTierVocab(tier: DuHoaKyTier): StationVocabItem[] {
  const out: StationVocabItem[] = [];
  for (const byTier of Object.values(DUHOAKY_STATION_LESSONS)) {
    out.push(...byTier[tier].vocab);
  }
  return out;
}

/* ==================== 1. STATION LESSON STUDIO ==================== */
interface StationLessonViewProps extends ExtraCommonProps {
  lesson: StationLessonContent;
  onBackToHub: () => void;
  onStartListenGame: () => void;
  onStartMainGame: () => void;
}

export function StationLessonView({
  station,
  showPinyin,
  soundFx,
  speechRate,
  lesson,
  onBackToHub,
  onStartListenGame,
  onStartMainGame,
}: StationLessonViewProps) {
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [allShown, setAllShown] = useState(true);
  const [playingLineIdx, setPlayingLineIdx] = useState<number | null>(null);

  const toggleCard = (item: StationVocabItem) => {
    speakChinese(item.hanzi, speechRate);
    playDuHoaKySfx('tick', soundFx);
    setRevealedMap((prev) => ({ ...prev, [item.hanzi]: !(prev[item.hanzi] ?? allShown) }));
  };

  const playDialogueAll = () => {
    setPlayingLineIdx(0);
    speakChinese(lesson.dialogue[0].zh, speechRate);
    if (lesson.dialogue[1]) {
      window.setTimeout(() => {
        setPlayingLineIdx(1);
        speakChinese(lesson.dialogue[1].zh, speechRate);
        window.setTimeout(() => setPlayingLineIdx(null), 2200);
      }, 2400);
    } else {
      window.setTimeout(() => setPlayingLineIdx(null), 2200);
    }
  };

  return (
    <div className="dhk-game-stage dhk-lesson-stage">
      <div className="dhk-hud">
        <button type="button" className="dhk-mini-btn" onClick={onBackToHub}>
          <ArrowLeft size={14} /> Chọn hoạt động
        </button>
        <span className="dhk-lesson-kicker">
          Bài học ga {station.cityVi} · <strong>{lesson.titleVi}</strong>
        </span>
        <button
          type="button"
          className="dhk-mini-btn"
          onClick={() => {
            const next = !allShown;
            setAllShown(next);
            setRevealedMap({});
          }}
        >
          {allShown ? 'Ẩn nghĩa để tự nhớ' : 'Hiện tất cả nghĩa'}
        </button>
      </div>

      {/* Cultural / grammar tip */}
      <div className="dhk-lesson-tip">
        <Lightbulb size={18} aria-hidden="true" />
        <p>{lesson.tipVi}</p>
      </div>

      {/* Interactive vocab flashcards */}
      <div className="dhk-lesson-vocab-grid" role="list" aria-label="Từ vựng trọng tâm tại ga">
        {lesson.vocab.map((item) => {
          const isShown = revealedMap[item.hanzi] ?? allShown;
          return (
            <button
              key={item.hanzi}
              type="button"
              role="listitem"
              className={`dhk-lv-card ${isShown ? 'is-revealed' : 'is-hidden'}`}
              onClick={() => toggleCard(item)}
            >
              <div className="dhk-lv-top">
                <span className="hanzi dhk-lv-zh">{item.hanzi}</span>
                <Volume2 size={15} className="dhk-lv-speaker" aria-hidden="true" />
              </div>
              {showPinyin && <ToneText text={item.pinyin} className="dhk-lv-py" />}
              {isShown ? (
                <>
                  <strong className="dhk-lv-meaning">{item.meaning}</strong>
                  <span className="dhk-lv-note">{item.noteVi}</span>
                </>
              ) : (
                <span className="dhk-lv-tap">Chạm để nghe &amp; xem nghĩa</span>
              )}
            </button>
          );
        })}
      </div>

      {/* 2-line travel mini-dialogue */}
      <section className="dhk-dialogue-box" aria-label="Hội thoại ngắn tại ga">
        <div className="dhk-dialogue-head">
          <h4>Hội thoại thực tế tại {station.cityVi}</h4>
          <button type="button" className="dhk-mini-btn" onClick={playDialogueAll}>
            <Play size={13} fill="currentColor" /> Nghe cả đoạn
          </button>
        </div>
        <div className="dhk-dialogue-lines">
          {lesson.dialogue.map((line, i) => (
            <div
              key={`${line.speaker}-${i}`}
              className={`dhk-dl-row ${i === 1 ? 'is-reply' : ''} ${playingLineIdx === i ? 'is-playing' : ''}`}
            >
              <div className="dhk-dl-body">
                <span className="dhk-dl-speaker">{line.speaker}</span>
                <div className="hanzi dhk-dl-zh">{line.zh}</div>
                {showPinyin && <ToneText text={line.pinyin} className="dhk-dl-py" />}
                <div className="dhk-dl-vi">{line.vi}</div>
              </div>
              <button
                type="button"
                className="dhk-mini-btn"
                aria-label={`Nghe câu của ${line.speaker}`}
                onClick={() => {
                  setPlayingLineIdx(i);
                  speakChinese(line.zh, speechRate);
                  window.setTimeout(() => setPlayingLineIdx(null), 2000);
                }}
              >
                <Volume2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="dhk-intro-actions">
        <button type="button" className="dhk-primary-btn" onClick={onStartListenGame}>
          <Volume2 size={16} /> Chơi ngay: Nghe Bắt Từ
        </button>
        <button type="button" className="dhk-secondary-btn" onClick={onStartMainGame}>
          <Sparkles size={15} /> Vào trò chơi chính của ga
        </button>
      </div>
    </div>
  );
}

/* ==================== 2. STATION LISTEN CATCH GAME ==================== */
export function StationListenCatchGame({
  station,
  tier,
  showPinyin,
  soundFx,
  speechRate,
  lessonOverride,
  onFinish,
  onBackToHub,
}: ExtraGameProps) {
  const lesson = lessonOverride ?? DUHOAKY_STATION_LESSONS[station.id][tier];
  const [deck] = useState(() => shuffleArr(lesson.vocab));
  const [idx, setIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const mistakesRef = useRef<DuHoaKyMissedItem[]>([]);
  const finishedRef = useRef(false);

  const cur = deck[idx];

  const options = useMemo(() => {
    const allPool = getAllTierVocab(tier).filter((v) => v.hanzi !== cur.hanzi);
    const sameStation = lesson.vocab.filter((v) => v.hanzi !== cur.hanzi);
    const merged = [
      ...seededPick(sameStation, `ss-${station.id}-${cur.hanzi}-${idx}`).slice(0, 2),
      ...seededPick(
        allPool.filter((v) => !sameStation.some((s) => s.hanzi === v.hanzi)),
        `al-${station.id}-${cur.hanzi}-${idx}`
      ).slice(0, 1),
    ];
    return seededPick([cur, ...merged], `opt-${station.id}-${cur.hanzi}-${idx}`);
  }, [cur, idx, lesson.vocab, station.id, tier]);

  useEffect(() => {
    const t = window.setTimeout(() => speakChinese(cur.hanzi, speechRate), 240);
    return () => window.clearTimeout(t);
  }, [cur.hanzi, speechRate]);

  const handleChoose = (item: StationVocabItem) => {
    if (picked || finishedRef.current) return;
    setPicked(item.hanzi);
    const ok = item.hanzi === cur.hanzi;
    let nextScore = score;
    let nextPoints = points;
    let nextCombo = combo;
    let nextMax = maxCombo;
    let nextHearts = hearts;

    if (ok) {
      nextScore += 1;
      nextCombo += 1;
      nextMax = Math.max(nextMax, nextCombo);
      const tierMult = tier === 'advanced' ? 1.25 : tier === 'intermediate' ? 1.12 : 1;
      nextPoints += Math.round((130 + nextCombo * 28 + (showHint ? 0 : 25)) * tierMult);
      setScore(nextScore);
      setCombo(nextCombo);
      setMaxCombo(nextMax);
      setPoints(nextPoints);
      playDuHoaKySfx('combo', soundFx, nextCombo);
    } else {
      nextCombo = 0;
      nextHearts = Math.max(0, hearts - 1);
      setCombo(0);
      setHearts(nextHearts);
      mistakesRef.current.push({
        prompt: `Nghe và chọn đúng từ tại ga ${station.cityVi}`,
        hanzi: cur.hanzi,
        pinyin: cur.pinyin,
        answer: `${cur.hanzi} — ${cur.meaning}`,
      });
      playDuHoaKySfx('wrong', soundFx);
    }

    window.setTimeout(() => {
      if (finishedRef.current) return;
      if (nextHearts <= 0 || idx + 1 >= deck.length) {
        finishedRef.current = true;
        onFinish({
          correct: nextScore,
          total: deck.length,
          points: nextPoints,
          maxCombo: Math.max(1, nextMax),
          mistakes: [...mistakesRef.current],
        });
      } else {
        setIdx((v) => v + 1);
        setPicked(null);
        setShowHint(false);
      }
    }, 820);
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <button type="button" className="dhk-mini-btn" onClick={onBackToHub}>
          <ArrowLeft size={14} /> Chọn hoạt động
        </button>
        <span>Câu <strong>{idx + 1}/{deck.length}</strong></span>
        <span className="dhk-hearts" aria-label={`Còn ${hearts} tim`}>
          {[0, 1, 2].map((h) => (
            <Heart
              key={h}
              size={15}
              fill={h < hearts ? '#fb7185' : 'none'}
              color={h < hearts ? '#fb7185' : '#475569'}
            />
          ))}
        </span>
        {combo >= 2 && <span className="dhk-combo-badge">Combo x{combo}</span>}
        <span>Điểm: <strong>{points}</strong></span>
      </div>

      <div className="dhk-listen-hero">
        <div className="dhk-listen-prompt">Nghe âm thanh và chọn đúng từ vựng tại {station.cityVi}</div>
        <div className="dhk-listen-btns">
          <button
            type="button"
            className="dhk-primary-btn"
            onClick={() => speakChinese(cur.hanzi, speechRate)}
          >
            <Volume2 size={18} /> Nghe lại
          </button>
          <button
            type="button"
            className="dhk-secondary-btn"
            onClick={() => speakChinese(cur.hanzi, Math.max(0.6, speechRate * 0.72))}
          >
            <Snail size={16} /> Nghe chậm
          </button>
          <button
            type="button"
            className="dhk-mini-btn"
            onClick={() => setShowHint(true)}
            disabled={showHint}
          >
            <HelpCircle size={14} /> Gợi ý
          </button>
        </div>
        {(showHint || picked) && (
          <div className="dhk-listen-hint">
            {showPinyin ? <ToneText text={cur.pinyin} className="dhk-py-sm" /> : null}
            <span>Gợi ý: {cur.noteVi}</span>
          </div>
        )}
      </div>

      <div className="dhk-options-grid">
        {options.map((opt) => {
          const isPicked = picked === opt.hanzi;
          const isCorrect = opt.hanzi === cur.hanzi;
          let cls = 'dhk-opt-btn dhk-extra-opt';
          if (picked) {
            if (isCorrect) cls += ' is-ok';
            else if (isPicked) cls += ' is-bad';
          }
          return (
            <button key={opt.hanzi} type="button" className={cls} onClick={() => handleChoose(opt)}>
              <span className="hanzi dhk-opt-zh">{opt.hanzi}</span>
              <span className="dhk-opt-vi">{opt.meaning}</span>
              {picked && isCorrect && <CheckCircle2 size={16} />}
              {picked && isPicked && !isCorrect && <XCircle size={16} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== 3. STATION SPEED LINK GAME ==================== */
export function StationSpeedLinkGame({
  station,
  tier,
  showPinyin,
  soundFx,
  speechRate,
  lessonOverride,
  onFinish,
  onBackToHub,
}: ExtraGameProps) {
  const vocab = (lessonOverride ?? DUHOAKY_STATION_LESSONS[station.id][tier]).vocab;
  const [leftOrder] = useState(() => shuffleArr(vocab));
  const [rightOrder] = useState(() => shuffleArr(vocab));
  const [selLeft, setSelLeft] = useState<string | null>(null);
  const [selRight, setSelRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [badPair, setBadPair] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [misses, setMisses] = useState(0);
  const mistakesRef = useRef<DuHoaKyMissedItem[]>([]);
  const finishedRef = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const checkPair = (leftKey: string, rightKey: string) => {
    if (finishedRef.current) return;
    if (leftKey === rightKey) {
      const nextMatched = [...matched, leftKey];
      const nextCombo = combo + 1;
      const nextMax = Math.max(maxCombo, nextCombo);
      const speedBonus = Math.max(0, 40 - elapsed);
      const nextPoints = points + 150 + nextCombo * 24 + speedBonus;
      setMatched(nextMatched);
      setCombo(nextCombo);
      setMaxCombo(nextMax);
      setPoints(nextPoints);
      setSelLeft(null);
      setSelRight(null);
      playDuHoaKySfx('combo', soundFx, nextCombo);

      if (nextMatched.length === vocab.length) {
        finishedRef.current = true;
        const correctEst = Math.max(1, vocab.length - Math.min(vocab.length - 1, Math.floor(misses / 2)));
        window.setTimeout(() => {
          onFinish({
            correct: misses === 0 ? vocab.length : correctEst,
            total: vocab.length,
            points: nextPoints,
            maxCombo: nextMax,
            mistakes: [...mistakesRef.current],
          });
        }, 420);
      }
    } else {
      const leftItem = vocab.find((v) => v.hanzi === leftKey);
      setBadPair(true);
      setCombo(0);
      setMisses((m) => m + 1);
      if (leftItem) {
        mistakesRef.current.push({
          prompt: `Ghép nghĩa của “${leftItem.hanzi}”`,
          hanzi: leftItem.hanzi,
          pinyin: leftItem.pinyin,
          answer: leftItem.meaning,
        });
      }
      playDuHoaKySfx('wrong', soundFx);
      window.setTimeout(() => {
        setBadPair(false);
        setSelLeft(null);
        setSelRight(null);
      }, 420);
    }
  };

  const handleLeft = (item: StationVocabItem) => {
    if (matched.includes(item.hanzi) || badPair) return;
    speakChinese(item.hanzi, speechRate);
    setSelLeft(item.hanzi);
    if (selRight) checkPair(item.hanzi, selRight);
  };

  const handleRight = (item: StationVocabItem) => {
    if (matched.includes(item.hanzi) || badPair) return;
    setSelRight(item.hanzi);
    if (selLeft) checkPair(selLeft, item.hanzi);
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <button type="button" className="dhk-mini-btn" onClick={onBackToHub}>
          <ArrowLeft size={14} /> Chọn hoạt động
        </button>
        <span>Đã nối: <strong>{matched.length}/{vocab.length}</strong></span>
        <span>Thời gian: <strong>{elapsed}s</strong></span>
        {combo >= 2 && <span className="dhk-combo-badge">Combo x{combo}</span>}
        <span>Điểm: <strong>{points}</strong></span>
      </div>

      <p className="dhk-link-guide">
        Nối nhanh chữ Hán bên trái với đúng nghĩa tiếng Việt bên phải tại ga <strong>{station.cityVi}</strong>!
      </p>

      <div className={`dhk-link-board ${badPair ? 'is-shake' : ''}`}>
        <div className="dhk-link-col">
          {leftOrder.map((item) => {
            const isDone = matched.includes(item.hanzi);
            const isSel = selLeft === item.hanzi;
            return (
              <button
                key={`l-${item.hanzi}`}
                type="button"
                disabled={isDone}
                className={`dhk-link-tile is-zh ${isDone ? 'is-done' : ''} ${isSel ? 'is-sel' : ''} ${isSel && badPair ? 'is-bad' : ''}`}
                onClick={() => handleLeft(item)}
              >
                <span className="hanzi">{item.hanzi}</span>
                {showPinyin && <ToneText text={item.pinyin} className="dhk-py-xs" />}
              </button>
            );
          })}
        </div>
        <div className="dhk-link-col">
          {rightOrder.map((item) => {
            const isDone = matched.includes(item.hanzi);
            const isSel = selRight === item.hanzi;
            return (
              <button
                key={`r-${item.hanzi}`}
                type="button"
                disabled={isDone}
                className={`dhk-link-tile is-vi ${isDone ? 'is-done' : ''} ${isSel ? 'is-sel' : ''} ${isSel && badPair ? 'is-bad' : ''}`}
                onClick={() => handleRight(item)}
              >
                <span>{item.meaning}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== 4. STATION TICKET PHRASE BUILDER ==================== */
export function StationTicketBuilderGame({
  station,
  tier,
  showPinyin,
  soundFx,
  speechRate,
  lessonOverride,
  onFinish,
  onBackToHub,
}: ExtraGameProps) {
  const phrases = (lessonOverride ?? DUHOAKY_STATION_LESSONS[station.id][tier]).ticketPhrases;
  const [idx, setIdx] = useState(0);
  const [pickedIds, setPickedIds] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [score, setScore] = useState(0);
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintOn, setHintOn] = useState(false);
  const mistakesRef = useRef<DuHoaKyMissedItem[]>([]);
  const finishedRef = useRef(false);

  const cur = phrases[idx];

  const scrambled = useMemo(() => {
    const items = cur.tokens.map((text, id) => ({ id, text }));
    return seededPick(items, `tkt-${station.id}-${tier}-${idx}-${cur.zh}`);
  }, [cur, idx, station.id, tier]);

  const builtText = pickedIds.map((id) => cur.tokens[id]).join('');

  const handleToggleToken = (id: number) => {
    if (status !== 'idle') return;
    playDuHoaKySfx('tick', soundFx);
    if (pickedIds.includes(id)) {
      setPickedIds((prev) => prev.filter((x) => x !== id));
    } else {
      setPickedIds((prev) => [...prev, id]);
    }
  };

  const handleCheck = () => {
    if (status !== 'idle' || pickedIds.length !== cur.tokens.length || finishedRef.current) return;
    const isRight = builtText === cur.zh;
    speakChinese(cur.zh, speechRate);

    let ns = score;
    let np = points;
    let nc = combo;
    let nm = maxCombo;

    if (isRight) {
      ns += 1;
      nc += 1;
      nm = Math.max(nm, nc);
      np += 190 + nc * 35 + (hintOn ? 0 : 40);
      setScore(ns);
      setCombo(nc);
      setMaxCombo(nm);
      setPoints(np);
      setStatus('ok');
      playDuHoaKySfx('combo', soundFx, nc);
    } else {
      nc = 0;
      setCombo(0);
      setStatus('bad');
      mistakesRef.current.push({
        prompt: `Xếp câu: “${cur.vi}”`,
        hanzi: cur.zh,
        pinyin: cur.pinyin,
        answer: cur.zh,
      });
      playDuHoaKySfx('wrong', soundFx);
    }

    window.setTimeout(() => {
      if (finishedRef.current) return;
      if (idx + 1 >= phrases.length) {
        finishedRef.current = true;
        onFinish({
          correct: ns,
          total: phrases.length,
          points: np,
          maxCombo: Math.max(1, nm),
          mistakes: [...mistakesRef.current],
        });
      } else {
        setIdx((i) => i + 1);
        setPickedIds([]);
        setStatus('idle');
        setHintOn(false);
      }
    }, 1050);
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <button type="button" className="dhk-mini-btn" onClick={onBackToHub}>
          <ArrowLeft size={14} /> Chọn hoạt động
        </button>
        <span>Tấm vé <strong>{idx + 1}/{phrases.length}</strong></span>
        {combo >= 2 && <span className="dhk-combo-badge">Combo x{combo}</span>}
        <span>Điểm: <strong>{points}</strong></span>
      </div>

      {/* Scenic train ticket frame */}
      <div className={`dhk-ticket-card ${status === 'ok' ? 'is-ok' : status === 'bad' ? 'is-bad' : ''}`}>
        <div className="dhk-ticket-head">
          <span>VÉ TÀU {station.cityVi.toUpperCase()} · {station.cityZh}</span>
          <div className="dhk-ticket-tools">
            <button
              type="button"
              className="dhk-mini-btn"
              onClick={() => speakChinese(cur.zh, speechRate)}
            >
              <Volume2 size={13} /> Nghe mẫu
            </button>
            <button
              type="button"
              className="dhk-mini-btn"
              onClick={() => setHintOn((v) => !v)}
            >
              <HelpCircle size={13} /> {hintOn ? 'Ẩn gợi ý' : 'Gợi ý'}
            </button>
          </div>
        </div>

        <div className="dhk-ticket-vi">{cur.vi}</div>
        {(hintOn || status !== 'idle') && showPinyin && (
          <ToneText text={cur.pinyin} className="dhk-py-sm dhk-ticket-py" />
        )}

        <div className="dhk-ticket-drop" aria-label="Câu đang ghép">
          {pickedIds.length === 0 ? (
            <span className="dhk-ticket-placeholder">Chạm vào các thẻ bên dưới để lắp câu lên vé tàu</span>
          ) : (
            pickedIds.map((id) => (
              <button
                key={`sel-${id}`}
                type="button"
                className="dhk-tkt-chip is-placed hanzi"
                onClick={() => handleToggleToken(id)}
              >
                {cur.tokens[id]}
              </button>
            ))
          )}
        </div>

        {status === 'bad' && (
          <div className="dhk-ticket-ans">
            Đáp án đúng: <strong className="hanzi">{cur.zh}</strong>
          </div>
        )}
        {status === 'ok' && (
          <div className="dhk-ticket-ans is-ok">
            <CheckCircle2 size={15} /> Chuẩn xác! Đóng dấu vé thành công!
          </div>
        )}
      </div>

      <div className="dhk-tkt-bank">
        {scrambled.map((tok) => {
          const used = pickedIds.includes(tok.id);
          return (
            <button
              key={`bank-${tok.id}`}
              type="button"
              disabled={used}
              className={`dhk-tkt-chip hanzi ${used ? 'is-used' : ''}`}
              onClick={() => handleToggleToken(tok.id)}
            >
              {tok.text}
            </button>
          );
        })}
      </div>

      <div className="dhk-intro-actions">
        <button
          type="button"
          className="dhk-primary-btn"
          disabled={pickedIds.length !== cur.tokens.length || status !== 'idle'}
          onClick={handleCheck}
        >
          <CheckCircle2 size={16} /> Kiểm tra vé tàu
        </button>
        <button
          type="button"
          className="dhk-secondary-btn"
          disabled={pickedIds.length === 0 || status !== 'idle'}
          onClick={() => setPickedIds([])}
        >
          <RotateCcw size={15} /> Xếp lại
        </button>
      </div>
    </div>
  );
}
