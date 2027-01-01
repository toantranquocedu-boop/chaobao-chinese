import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  ListOrdered,
  RotateCcw,
  Timer,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  HSK5_CHALLENGE_MCQ,
  HSK5_PARAGRAPH_ORDERS,
  type Hsk5ChallengeKind,
  type Hsk5ChallengeMcq,
} from '../data/hsk5ChallengeData';
import type { ExamMistakeEntry } from '../types/learning';
import { playChime, speakChinese } from '../utils/audio';
import { ToneText } from './ToneText';

interface Hsk5ChallengeStudioProps {
  speechRate: number;
  soundFx: boolean;
  onCompleteExam: (xp: number, coins: number, examTitle: string) => void;
  onRecordMistake?: (entry: Omit<ExamMistakeEntry, 'recordedAt' | 'count'>) => void;
}

type ChallengeMode = 'mcq' | 'order';
const QUESTION_SECONDS = 25;

function shuffleIndices(n: number, seedStr: string): number[] {
  const arr = Array.from({ length: n }, (_, i) => i);
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && arr.every((v, idx) => v === idx)) {
    arr.push(arr.shift()!);
  }
  return arr;
}

const KIND_LABELS: Record<Hsk5ChallengeKind | 'all', string> = {
  all: 'Tất cả (16)',
  error: 'Bắt lỗi câu bệnh (6)',
  idiom: 'Thành ngữ 4 chữ (6)',
  inference: 'Đọc sâu (4)',
};

export function Hsk5ChallengeStudio({
  speechRate,
  soundFx,
  onCompleteExam,
  onRecordMistake,
}: Hsk5ChallengeStudioProps) {
  const [mode, setMode] = useState<ChallengeMode>('mcq');
  const [hidePinyin, setHidePinyin] = useState(true); // Hardcore default ON
  const [timedMode, setTimedMode] = useState(true);
  const [kindFilter, setKindFilter] = useState<Hsk5ChallengeKind | 'all'>('all');

  // MCQ state
  const [mcqIdx, setMcqIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqScore, setMcqScore] = useState(0);
  const [mcqStreak, setMcqStreak] = useState(0);
  const [mcqDone, setMcqDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);

  // Paragraph ordering state
  const [orderIdx, setOrderIdx] = useState(0);
  const [pickedOrder, setPickedOrder] = useState<number[]>([]);
  const [orderChecked, setOrderChecked] = useState(false);
  const [orderScore, setOrderScore] = useState(0);
  const [orderShowHint, setOrderShowHint] = useState(false);

  const deck = useMemo<Hsk5ChallengeMcq[]>(() => {
    if (kindFilter === 'all') return HSK5_CHALLENGE_MCQ;
    return HSK5_CHALLENGE_MCQ.filter((q) => q.kind === kindFilter);
  }, [kindFilter]);

  const currentMcq = deck[mcqIdx] ?? null;
  const currentAnswered = currentMcq ? mcqAnswers[currentMcq.id] !== undefined : false;

  // Countdown timer for MCQ Hardcore mode
  useEffect(() => {
    if (mode !== 'mcq' || !timedMode || mcqDone || currentAnswered || !currentMcq) return;
    if (timeLeft <= 0) return;
    const timer = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0);
        setMcqAnswers((prev) => ({ ...prev, [currentMcq.id]: -1 }));
        setMcqStreak(0);
        if (soundFx) playChime('wrong');
        onRecordMistake?.({
          id: `h5ch-${currentMcq.id}`,
          source: 'hsk5-mock',
          prompt: `[HSK 5+ Hết giờ] ${currentMcq.promptVi}`,
          hanzi: currentMcq.passageHanzi,
          pinyin: currentMcq.passagePinyin,
          wrongChoice: '(Hết thời gian 25s)',
          correctChoice: currentMcq.options[currentMcq.correctIndex],
          explainVi: currentMcq.explainVi,
        });
      } else {
        setTimeLeft((t) => t - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [mode, timedMode, mcqDone, currentAnswered, currentMcq, timeLeft, soundFx, onRecordMistake]);

  const handleSelectMcq = (optIdx: number) => {
    if (!currentMcq || currentAnswered) return;
    const isOk = optIdx === currentMcq.correctIndex;
    setMcqAnswers((prev) => ({ ...prev, [currentMcq.id]: optIdx }));
    if (isOk) {
      setMcqScore((s) => s + 1);
      setMcqStreak((st) => st + 1);
      if (soundFx) playChime('correct');
    } else {
      setMcqStreak(0);
      if (soundFx) playChime('wrong');
      onRecordMistake?.({
        id: `h5ch-${currentMcq.id}`,
        source: 'hsk5-mock',
        prompt: `[HSK 5+ Chuyên sâu] ${currentMcq.promptVi}`,
        hanzi: currentMcq.passageHanzi,
        pinyin: currentMcq.passagePinyin,
        wrongChoice: currentMcq.options[optIdx],
        correctChoice: currentMcq.options[currentMcq.correctIndex],
        explainVi: currentMcq.explainVi,
      });
    }
  };

  const handleNextMcq = () => {
    if (mcqIdx + 1 >= deck.length) {
      setMcqDone(true);
      const ratio = mcqScore / Math.max(1, deck.length);
      const xp = Math.max(60, Math.round(180 * ratio));
      const coins = ratio >= 0.85 ? 60 : ratio >= 0.65 ? 35 : 20;
      onCompleteExam(xp, coins, `HSK 5+ Chuyên sâu (${mcqScore}/${deck.length})`);
      if (soundFx) playChime('complete');
    } else {
      setMcqIdx((i) => i + 1);
      setTimeLeft(QUESTION_SECONDS);
    }
  };

  const resetMcq = (nextKind: Hsk5ChallengeKind | 'all' = kindFilter) => {
    setKindFilter(nextKind);
    setMcqIdx(0);
    setMcqAnswers({});
    setMcqScore(0);
    setMcqStreak(0);
    setMcqDone(false);
    setTimeLeft(QUESTION_SECONDS);
  };

  // Ordering puzzle helpers
  const curPara = HSK5_PARAGRAPH_ORDERS[orderIdx];
  const shuffledOrder = useMemo(
    () => shuffleIndices(curPara.sentences.length, curPara.id),
    [curPara.id, curPara.sentences.length]
  );

  const isOrderCorrect =
    pickedOrder.length === curPara.sentences.length &&
    pickedOrder.every((origIdx, pos) => origIdx === pos);

  const handleCheckOrder = () => {
    if (pickedOrder.length !== curPara.sentences.length || orderChecked) return;
    setOrderChecked(true);
    if (isOrderCorrect) {
      setOrderScore((s) => s + 1);
      if (soundFx) playChime('correct');
      onCompleteExam(45, 18, `HSK 5+ Xếp đoạn: ${curPara.titleVi}`);
    } else {
      if (soundFx) playChime('wrong');
      onRecordMistake?.({
        id: `h5ord-${curPara.id}`,
        source: 'hsk5-mock',
        prompt: `[HSK 5+ Xếp đoạn văn] ${curPara.titleVi}`,
        hanzi: curPara.sentences.join(' '),
        wrongChoice: pickedOrder.map((i) => String(i + 1)).join(' → '),
        correctChoice: curPara.sentences.map((_, i) => String(i + 1)).join(' → '),
        explainVi: curPara.explainVi,
      });
    }
  };

  const goOrder = (nextIdx: number) => {
    const safe = (nextIdx + HSK5_PARAGRAPH_ORDERS.length) % HSK5_PARAGRAPH_ORDERS.length;
    setOrderIdx(safe);
    setPickedOrder([]);
    setOrderChecked(false);
    setOrderShowHint(false);
  };

  return (
    <div className="hsk5-ch-pane">
      {/* Top mode & hardcore controls */}
      <div className="hsk5-ch-topbar">
        <div className="hsk5-ch-modes">
          <button
            type="button"
            className={`hsk5-filter-btn ${mode === 'mcq' ? 'is-active' : ''}`}
            onClick={() => setMode('mcq')}
          >
            <Flame size={14} /> Trắc nghiệm nâng cao (16)
          </button>
          <button
            type="button"
            className={`hsk5-filter-btn ${mode === 'order' ? 'is-active' : ''}`}
            onClick={() => setMode('order')}
          >
            <ListOrdered size={14} /> Sắp xếp đoạn văn (6)
          </button>
        </div>

        <div className="hsk5-ch-toggles">
          <button
            type="button"
            className={`hsk5-ch-chip ${hidePinyin ? 'is-hard' : ''}`}
            onClick={() => setHidePinyin((v) => !v)}
          >
            {hidePinyin ? <EyeOff size={13} /> : <Eye size={13} />}
            {hidePinyin ? 'Ẩn Pinyin (Khó)' : 'Hiện Pinyin'}
          </button>
          {mode === 'mcq' && (
            <button
              type="button"
              className={`hsk5-ch-chip ${timedMode ? 'is-hard' : ''}`}
              onClick={() => {
                setTimedMode((v) => !v);
                setTimeLeft(QUESTION_SECONDS);
              }}
            >
              <Timer size={13} />
              {timedMode ? 'Đếm ngược 25s' : 'Không giới hạn giờ'}
            </button>
          )}
        </div>
      </div>

      {/* ================= MODE 1: HARDCORE MCQ ================= */}
      {mode === 'mcq' && (
        <div className="hsk5-ch-body">
          <div className="hsk5-topic-filter">
            {(Object.keys(KIND_LABELS) as Array<Hsk5ChallengeKind | 'all'>).map((k) => (
              <button
                key={k}
                type="button"
                className={`hsk5-filter-btn ${kindFilter === k ? 'is-active' : ''}`}
                onClick={() => resetMcq(k)}
              >
                {KIND_LABELS[k]}
              </button>
            ))}
          </div>

          {mcqDone ? (
            <div className="hsk5-ch-summary">
              <div className="hsk5-ch-score-big">
                {mcqScore}/{deck.length}
              </div>
              <h3>Hoàn thành thử thách HSK 5+ Chuyên sâu!</h3>
              <p>
                {mcqScore / Math.max(1, deck.length) >= 0.85
                  ? 'Xuất sắc! Đạt ngưỡng vượt trội chuẩn HSK 5–6 rồi ạ.'
                  : mcqScore / Math.max(1, deck.length) >= 0.65
                    ? 'Rất vững! Xem lại các câu sai trong Sổ lỗi sai để nâng lên 90%+ nhé.'
                    : 'Đề này khá khoai — làm lại khi ẩn Pinyin thêm 1 lượt là quen tay ngay!'}
              </p>
              <button type="button" className="hsk5-primary-btn" onClick={() => resetMcq()}>
                <RotateCcw size={15} /> Thử thách lại
              </button>
            </div>
          ) : currentMcq ? (
            <div className="hsk5-q-card hsk5-ch-card">
              <div className="hsk5-ch-meta">
                <span className="hsk5-lesson-tag">{currentMcq.levelTag}</span>
                <span>
                  Câu <strong>{mcqIdx + 1}/{deck.length}</strong>
                </span>
                <span>
                  Đúng: <strong>{mcqScore}</strong>
                </span>
                {mcqStreak >= 2 && (
                  <span className="hsk5-ch-streak">🔥 Chuỗi {mcqStreak}</span>
                )}
                {timedMode && !currentAnswered && (
                  <span className={`hsk5-ch-timer ${timeLeft <= 6 ? 'is-urgent' : ''}`}>
                    <Timer size={13} /> {timeLeft}s
                  </span>
                )}
              </div>

              <h3 className="hsk5-q-prompt">{currentMcq.promptVi}</h3>

              {currentMcq.passageHanzi && (
                <div className="hsk5-passage hsk5-ch-passage">
                  <div className="hsk5-ch-passage-row">
                    <span className="hanzi">{currentMcq.passageHanzi}</span>
                    <button
                      type="button"
                      className="hsk5-inline-play"
                      onClick={() => speakChinese(currentMcq.passageHanzi!, speechRate)}
                      aria-label="Nghe đoạn văn"
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                  {(!hidePinyin || currentAnswered) && currentMcq.passagePinyin && (
                    <ToneText text={currentMcq.passagePinyin} className="hsk5-pinyin-sm" />
                  )}
                </div>
              )}

              <div className="hsk5-ch-opts">
                {currentMcq.options.map((opt, idx) => {
                  const pickedIdx = mcqAnswers[currentMcq.id];
                  const isCorrect = idx === currentMcq.correctIndex;
                  const isPicked = pickedIdx === idx;
                  let cls = 'hsk5-drill-opt hsk5-ch-opt';
                  if (currentAnswered) {
                    if (isCorrect) cls += ' is-correct';
                    else if (isPicked) cls += ' is-wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      disabled={currentAnswered}
                      onClick={() => handleSelectMcq(idx)}
                    >
                      <span className="hsk5-ch-letter">{String.fromCharCode(65 + idx)}</span>
                      <span className="hanzi hsk5-ch-opt-text">{opt}</span>
                      {currentAnswered && isCorrect && <CheckCircle2 size={16} />}
                      {currentAnswered && isPicked && !isCorrect && <XCircle size={16} />}
                    </button>
                  );
                })}
              </div>

              {currentAnswered && (
                <div
                  className={`hsk5-drill-feedback ${
                    mcqAnswers[currentMcq.id] === currentMcq.correctIndex ? 'is-ok' : 'is-bad'
                  }`}
                >
                  <strong>
                    {mcqAnswers[currentMcq.id] === currentMcq.correctIndex
                      ? 'Chính xác! '
                      : mcqAnswers[currentMcq.id] === -1
                        ? 'Hết giờ! '
                        : 'Chưa đúng! '}
                  </strong>
                  {currentMcq.explainVi}
                </div>
              )}

              {currentAnswered && (
                <div className="hsk5-ch-actions">
                  <button type="button" className="hsk5-primary-btn" onClick={handleNextMcq}>
                    {mcqIdx + 1 >= deck.length ? 'Xem tổng kết' : 'Câu tiếp theo →'}
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* ================= MODE 2: PARAGRAPH ORDERING (排列顺序) ================= */}
      {mode === 'order' && (
        <div className="hsk5-ch-body">
          <div className="hsk5-q-card hsk5-ch-card">
            <div className="hsk5-ch-meta">
              <span className="hsk5-lesson-tag">{curPara.levelTag}</span>
              <span>
                Đoạn <strong>{orderIdx + 1}/{HSK5_PARAGRAPH_ORDERS.length}</strong>
              </span>
              <span>
                Đạt: <strong>{orderScore}</strong>
              </span>
            </div>

            <h3 className="hsk5-q-prompt">
              Sắp xếp 4 câu thành đoạn văn mạch lạc: <em>{curPara.titleVi}</em>
            </h3>

            {/* Selected sequence tray */}
            <div className="hsk5-ch-tray">
              {pickedOrder.length === 0 ? (
                <span className="hsk5-ch-placeholder">
                  Bấm chọn lần lượt các câu bên dưới theo thứ tự mở đầu → kết luận…
                </span>
              ) : (
                pickedOrder.map((origIdx, pos) => (
                  <button
                    key={origIdx}
                    type="button"
                    className="hsk5-ch-sent is-placed"
                    disabled={orderChecked}
                    onClick={() => setPickedOrder((p) => p.filter((x) => x !== origIdx))}
                  >
                    <span className="hsk5-ch-letter">{pos + 1}</span>
                    <span className="hanzi">{curPara.sentences[origIdx]}</span>
                  </button>
                ))
              )}
            </div>

            {/* Source shuffled sentences */}
            <div className="hsk5-ch-bank">
              {shuffledOrder.map((origIdx) => {
                const used = pickedOrder.includes(origIdx);
                return (
                  <button
                    key={origIdx}
                    type="button"
                    className={`hsk5-ch-sent ${used ? 'is-used' : ''}`}
                    disabled={used || orderChecked}
                    onClick={() => setPickedOrder((p) => [...p, origIdx])}
                  >
                    <span className="hanzi">{curPara.sentences[origIdx]}</span>
                    {!hidePinyin && (
                      <ToneText text={curPara.pinyinList[origIdx]} className="hsk5-pinyin-xs" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hsk5-ch-actions">
              <button
                type="button"
                className="hsk5-secondary-btn hsk5-secondary-btn--sm"
                onClick={() => setOrderShowHint((h) => !h)}
              >
                {orderShowHint ? 'Ẩn gợi ý liên từ' : 'Gợi ý liên từ'}
              </button>
              <button
                type="button"
                className="hsk5-secondary-btn hsk5-secondary-btn--sm"
                onClick={() => {
                  setPickedOrder([]);
                  setOrderChecked(false);
                }}
              >
                <RotateCcw size={13} /> Xếp lại
              </button>
              {!orderChecked ? (
                <button
                  type="button"
                  className="hsk5-primary-btn"
                  disabled={pickedOrder.length !== curPara.sentences.length}
                  onClick={handleCheckOrder}
                >
                  Chấm thứ tự
                </button>
              ) : (
                <button
                  type="button"
                  className="hsk5-primary-btn"
                  onClick={() => goOrder(orderIdx + 1)}
                >
                  Đoạn tiếp theo →
                </button>
              )}
            </div>

            {orderShowHint && (
              <div className="hsk5-ch-hint">{curPara.hintVi}</div>
            )}

            {orderChecked && (
              <div className={`hsk5-drill-feedback ${isOrderCorrect ? 'is-ok' : 'is-bad'}`}>
                <strong>{isOrderCorrect ? 'Hoàn hảo! ' : 'Chưa đúng mạch văn! '}</strong>
                {curPara.explainVi}
                {!isOrderCorrect && (
                  <div className="hsk5-ch-correct-seq hanzi">
                    {curPara.sentences.map((s, i) => (
                      <div key={i}>
                        <strong>{i + 1}.</strong> {s}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
