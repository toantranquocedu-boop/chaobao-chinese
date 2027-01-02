import { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  BookOpenText,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  PenTool,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  GRADED_READINGS_MB,
  HAN_VIET_DICT,
  LINGOHUT_PACKS,
  lookupHanVietPhrase,
  type GradedReadingItem,
  type LingoPack,
  type LingoPhrase,
} from '../data/trifectaHubData';
import {
  GRADED_READINGS_HSK5_EXTRA,
  LINGOHUT_PACKS_HSK5_EXTRA,
} from '../data/trifectaHsk5Extra';
import {
  GRADED_READINGS_PACK,
  LINGOHUT_PACKS_EXTRA,
} from '../data/trifectaReadingPack';

const ALL_GRADED_READINGS = [
  ...GRADED_READINGS_MB,
  ...GRADED_READINGS_PACK,
  ...GRADED_READINGS_HSK5_EXTRA,
].sort((a, b) => a.level - b.level);
const ALL_REFLEX_PACKS = [
  ...LINGOHUT_PACKS,
  ...LINGOHUT_PACKS_EXTRA,
  ...LINGOHUT_PACKS_HSK5_EXTRA,
];
const TRIFECTA_READ_STORAGE_KEY = 'chaobao-trifecta-read-v1';

function loadReadMbIds(): string[] {
  try {
    const raw = window.localStorage.getItem(TRIFECTA_READ_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveReadMbIds(ids: string[]) {
  try {
    window.localStorage.setItem(TRIFECTA_READ_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}
import { VOCAB_LIST, getVocabHskLevel } from '../data/vocab';
import { playChime, speakChinese, stopSpeaking } from '../utils/audio';
import { HanziTracer } from './HanziTracer';
import { ToneText } from './ToneText';
import trifectaScene from '../assets/images/hsk5_scene_lijiang.webp';

interface TrifectaHubProps {
  speechRate: number;
  soundFx: boolean;
  defaultShowPinyin: boolean;
  onSaveWordToReview?: (vocabId: string, hanzi: string) => void;
  onReadingComplete?: (readingId: string, titleVi: string) => void;
}

type HubMode = 'mandarinbean' | 'lingohut' | 'hanzii';
type LingoGame = 'flashcard' | 'match' | 'memory' | 'listen';

function stripAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function detShuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function TrifectaHub({
  speechRate,
  soundFx,
  defaultShowPinyin,
  onSaveWordToReview,
  onReadingComplete,
}: TrifectaHubProps) {
  const [mode, setMode] = useState<HubMode>('mandarinbean');

  // --- Graded Reading state ---
  const [mbLevel, setMbLevel] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [readMbIds, setReadMbIds] = useState<string[]>(() => loadReadMbIds());
  const [selectedReading, setSelectedReading] = useState<GradedReadingItem>(ALL_GRADED_READINGS[0]);
  const [mbPinyin, setMbPinyin] = useState(defaultShowPinyin);
  const [mbSlow, setMbSlow] = useState(false);
  const [mbAnswers, setMbAnswers] = useState<Record<string, number>>({});
  const [mbSubmitted, setMbSubmitted] = useState<Record<string, boolean>>({});
  const [mbActiveWord, setMbActiveWord] = useState<{
    hanzi: string;
    pinyin: string;
    hanViet: string;
    meaning: string;
  } | null>(null);
  const [savedReadingWords, setSavedReadingWords] = useState<Record<string, boolean>>({});

  // --- Reflex Packs state ---
  const [pack, setPack] = useState<LingoPack>(ALL_REFLEX_PACKS[0]);
  const [game, setGame] = useState<LingoGame>('flashcard');
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  // Match game
  const [matchLeft, setMatchLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchWrong, setMatchWrong] = useState<string | null>(null);
  // Memory Flip game
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memSolved, setMemSolved] = useState<string[]>([]);
  // Listen quiz
  const [listenIdx, setListenIdx] = useState(0);
  const [listenChoice, setListenChoice] = useState<number | null>(null);
  const [listenScore, setListenScore] = useState(0);
  const [listenDone, setListenDone] = useState(false);

  // --- Hanzii Dictionary state ---
  const [dictQuery, setDictQuery] = useState('');
  const [dictLevel, setDictLevel] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [dictLimit, setDictLimit] = useState(24);
  const [savedDictIds, setSavedDictIds] = useState<Record<string, boolean>>({});
  const [tracerChar, setTracerChar] = useState<string | null>(null);

  const zhRate = mbSlow ? 0.76 : speechRate;

  const filteredReadings = useMemo(
    () => (mbLevel === 0 ? ALL_GRADED_READINGS : ALL_GRADED_READINGS.filter((r) => r.level === mbLevel)),
    [mbLevel]
  );

  const completedReadingCount = useMemo(
    () => ALL_GRADED_READINGS.filter((r) => readMbIds.includes(r.id)).length,
    [readMbIds]
  );

  const shuffledRight = useMemo(
    () => detShuffle(pack.phrases, pack.id.charCodeAt(3) * 97 + 13),
    [pack]
  );

  const memoryTiles = useMemo(() => {
    const base = pack.phrases.slice(0, 6).flatMap((p) => [
      { key: `${p.id}-zh`, pairId: p.id, kind: 'zh' as const, label: p.zh, sub: p.pinyin },
      { key: `${p.id}-vi`, pairId: p.id, kind: 'vi' as const, label: p.vi, sub: '' },
    ]);
    return detShuffle(base, pack.id.charCodeAt(3) * 131 + 29);
  }, [pack]);

  const listenOptions = useMemo(() => {
    const current = pack.phrases[listenIdx];
    if (!current) return [];
    const others = detShuffle(
      pack.phrases.filter((p) => p.id !== current.id),
      listenIdx * 41 + pack.id.charCodeAt(3)
    ).slice(0, 2);
    return detShuffle([current, ...others], listenIdx * 17 + 7);
  }, [pack, listenIdx]);

  const filteredDict = useMemo(() => {
    const q = stripAccents(dictQuery.trim());
    return VOCAB_LIST.filter((v) => {
      if (dictLevel !== 0 && getVocabHskLevel(v) !== dictLevel) return false;
      if (!q) return true;
      const hv = lookupHanVietPhrase(v.hanzi).hanVietStr;
      return (
        v.hanzi.includes(dictQuery.trim()) ||
        stripAccents(v.pinyin).includes(q) ||
        stripAccents(v.meaning).includes(q) ||
        stripAccents(hv).includes(q)
      );
    });
  }, [dictQuery, dictLevel]);

  const dictResults = useMemo(() => filteredDict.slice(0, dictLimit), [filteredDict, dictLimit]);

  const handleSaveReadingWord = (word: { hanzi: string }) => {
    if (!onSaveWordToReview) return;
    const exact = VOCAB_LIST.find((v) => v.hanzi === word.hanzi);
    const fallback = exact ?? VOCAB_LIST.find((v) => v.hanzi.includes(word.hanzi) || word.hanzi.includes(v.hanzi));
    if (fallback) {
      onSaveWordToReview(fallback.id, exact ? word.hanzi : fallback.hanzi);
    }
    setSavedReadingWords((prev) => ({ ...prev, [word.hanzi]: true }));
    playChime('correct', soundFx);
  };

  const resetPackGames = (nextPack: LingoPack) => {
    stopSpeaking();
    setPack(nextPack);
    setCardIdx(0);
    setCardFlipped(false);
    setMatchLeft(null);
    setMatchedIds([]);
    setMatchWrong(null);
    setMemFlipped([]);
    setMemSolved([]);
    setListenIdx(0);
    setListenChoice(null);
    setListenScore(0);
    setListenDone(false);
  };

  const handleMatchRight = (phrase: LingoPhrase) => {
    if (!matchLeft || matchedIds.includes(phrase.id)) return;
    if (matchLeft === phrase.id) {
      setMatchedIds((prev) => [...prev, phrase.id]);
      setMatchLeft(null);
      setMatchWrong(null);
      playChime('correct', soundFx);
      speakChinese(phrase.zh, speechRate);
    } else {
      setMatchWrong(phrase.id);
      playChime('wrong', soundFx);
      window.setTimeout(() => setMatchWrong(null), 500);
    }
  };

  const handleMemoryFlip = (idx: number) => {
    const tile = memoryTiles[idx];
    if (!tile || memSolved.includes(tile.pairId) || memFlipped.includes(idx) || memFlipped.length >= 2) {
      return;
    }
    const next = [...memFlipped, idx];
    setMemFlipped(next);
    if (tile.kind === 'zh') speakChinese(tile.label, speechRate);

    if (next.length === 2) {
      const a = memoryTiles[next[0]];
      const b = memoryTiles[next[1]];
      if (a.pairId === b.pairId) {
        window.setTimeout(() => {
          setMemSolved((prev) => [...prev, a.pairId]);
          setMemFlipped([]);
          playChime('correct', soundFx);
        }, 350);
      } else {
        window.setTimeout(() => {
          setMemFlipped([]);
          playChime('wrong', soundFx);
        }, 700);
      }
    }
  };

  return (
    <div className="tri-hub">
      <div
        className="tri-hero tri-hero--scenic"
        style={{
          ['--cb-hero-img' as string]: `url(${trifectaScene})`,
        }}
      >
        <div>
          <div className="tri-kicker">CHAO BAO · KHO THỰC CHIẾN TOÀN DIỆN (HSK 1–5)</div>
          <h2>Tinh hoa: Đọc hiểu · Phản xạ · Hán–Việt</h2>
          <p>
            Tổng hợp bài đọc phân cấp <strong>HSK 1–5</strong> có giọng nữ tự nhiên,{' '}
            <strong>4 game phản xạ tốc độ</strong> và <strong>từ điển chiết tự Hán–Việt</strong> kèm bút thuận động.
          </p>
        </div>
        <div className="tri-mode-pills" role="tablist" aria-label="Chọn mô-đun tinh hoa">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'mandarinbean'}
            className={`tri-mode-btn ${mode === 'mandarinbean' ? 'is-active' : ''}`}
            onClick={() => {
              stopSpeaking();
              setMode('mandarinbean');
            }}
          >
            <BookOpenText size={16} /> Đọc hiểu HSK 1–5 ({ALL_GRADED_READINGS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'lingohut'}
            className={`tri-mode-btn ${mode === 'lingohut' ? 'is-active' : ''}`}
            onClick={() => {
              stopSpeaking();
              setMode('lingohut');
            }}
          >
            <Zap size={16} /> Phản xạ 3 phút ({ALL_REFLEX_PACKS.length} gói)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'hanzii'}
            className={`tri-mode-btn ${mode === 'hanzii' ? 'is-active' : ''}`}
            onClick={() => {
              stopSpeaking();
              setMode('hanzii');
            }}
          >
            <Search size={16} /> Từ điển Hán–Việt ({VOCAB_LIST.length})
          </button>
        </div>
      </div>

      {/* ==================== 1. GRADED READING (HSK 1–5) ==================== */}
      {mode === 'mandarinbean' && (
        <section className="tri-panel">
          <div className="tri-read-progress">
            <div className="tri-read-progress-top">
              <strong>Tiến độ đọc hiểu: {completedReadingCount}/{ALL_GRADED_READINGS.length} bài đã đọc</strong>
              <span>{Math.round((completedReadingCount / ALL_GRADED_READINGS.length) * 100)}%</span>
            </div>
            <div className="tri-read-progress-track">
              <div
                className="tri-read-progress-fill"
                style={{ width: `${Math.round((completedReadingCount / ALL_GRADED_READINGS.length) * 100)}%` }}
              />
            </div>
          </div>

          <div className="tri-chip-row" aria-label="Lọc bài đọc theo cấp HSK">
            {([0, 1, 2, 3, 4, 5] as const).map((lvl) => {
              const cnt =
                lvl === 0
                  ? ALL_GRADED_READINGS.length
                  : ALL_GRADED_READINGS.filter((r) => r.level === lvl).length;
              return (
                <button
                  key={lvl}
                  type="button"
                  className={`tri-chip ${mbLevel === lvl ? 'is-active' : ''}`}
                  onClick={() => {
                    setMbLevel(lvl);
                    const nextList =
                      lvl === 0
                        ? ALL_GRADED_READINGS
                        : ALL_GRADED_READINGS.filter((r) => r.level === lvl);
                    if (nextList.length > 0 && !nextList.some((r) => r.id === selectedReading.id)) {
                      setSelectedReading(nextList[0]);
                      setMbActiveWord(null);
                    }
                  }}
                >
                  {lvl === 0 ? `Tất cả (${cnt})` : `HSK ${lvl} (${cnt})`}
                </button>
              );
            })}
          </div>

          <div className="tri-chip-row">
            {filteredReadings.map((r) => {
              const isRead = readMbIds.includes(r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`tri-chip ${selectedReading.id === r.id ? 'is-active' : ''} ${isRead ? 'is-done' : ''}`}
                  onClick={() => {
                    stopSpeaking();
                    setSelectedReading(r);
                    setMbActiveWord(null);
                  }}
                >
                  {isRead && <Check size={13} />}
                  {r.emoji} HSK {r.level} · {r.titleZh}
                </button>
              );
            })}
          </div>

          <div className="tri-reading-card">
            <div className="tri-reading-head">
              <div>
                <span className="tri-badge">HSK {selectedReading.level} · CHAO BAO ĐỌC HIỂU</span>
                <h3>
                  {selectedReading.emoji} {selectedReading.titleVi} —{' '}
                  <span className="hanzi">{selectedReading.titleZh}</span>
                </h3>
                <p>{selectedReading.summaryVi}</p>
              </div>
              <div className="tri-ctrl-row">
                <button
                  type="button"
                  className={`tri-mini-btn ${mbPinyin ? 'is-on' : ''}`}
                  onClick={() => setMbPinyin((v) => !v)}
                >
                  {mbPinyin ? <Eye size={14} /> : <EyeOff size={14} />}
                  {mbPinyin ? 'Ẩn Pinyin' : 'Hiện Pinyin'}
                </button>
                <button
                  type="button"
                  className={`tri-mini-btn ${mbSlow ? 'is-on' : ''}`}
                  onClick={() => setMbSlow((v) => !v)}
                >
                  {mbSlow ? 'Chậm 0.76x' : 'Chuẩn 1x'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    speakChinese(
                      selectedReading.sentences.map((s) => s.zh).join(''),
                      zhRate
                    )
                  }
                >
                  <Volume2 size={15} /> Nghe cả bài (Xiaoxiao)
                </button>
              </div>
            </div>

            <div className="tri-sentences">
              {selectedReading.sentences.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="tri-sent-row"
                  onClick={() => speakChinese(s.zh, zhRate)}
                >
                  <span className="tri-sent-play">
                    <Volume2 size={14} />
                  </span>
                  <div className="tri-sent-body">
                    <div className="tri-sent-zh hanzi">{s.zh}</div>
                    {mbPinyin && <ToneText text={s.pinyin} className="tri-sent-py" />}
                    <div className="tri-sent-vi">{s.vi}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="tri-glossary">
              <div className="tri-sub-label">Chạm từ khóa xem âm Hán–Việt &amp; nghe phát âm:</div>
              <div className="tri-glossary-chips">
                {selectedReading.glossary.map((g) => (
                  <button
                    key={g.hanzi}
                    type="button"
                    className={`tri-gloss-chip ${mbActiveWord?.hanzi === g.hanzi ? 'is-active' : ''}`}
                    onClick={() => {
                      setMbActiveWord(g);
                      speakChinese(g.hanzi, zhRate);
                    }}
                  >
                    <span className="hanzi">{g.hanzi}</span>
                    {mbPinyin && <small>{g.pinyin}</small>}
                  </button>
                ))}
              </div>
              {mbActiveWord && (() => {
                const matchedVocab =
                  VOCAB_LIST.find((v) => v.hanzi === mbActiveWord.hanzi) ??
                  VOCAB_LIST.find(
                    (v) => v.hanzi.includes(mbActiveWord.hanzi) || mbActiveWord.hanzi.includes(v.hanzi)
                  );
                const isWordSaved = Boolean(savedReadingWords[mbActiveWord.hanzi]);
                return (
                  <div className="tri-word-pop">
                    <div>
                      <strong className="hanzi" style={{ fontSize: '1.2rem' }}>{mbActiveWord.hanzi}</strong>{' '}
                      <span className="tri-hv-pill">Hán–Việt: {mbActiveWord.hanViet}</span>
                      <div className="tri-sent-py">{mbActiveWord.pinyin}</div>
                      <div className="tri-sent-vi">{mbActiveWord.meaning}</div>
                    </div>
                    <div className="tri-word-pop-actions">
                      {onSaveWordToReview && matchedVocab && (
                        <button
                          type="button"
                          className={`tri-srs-btn ${isWordSaved ? 'is-saved' : ''}`}
                          disabled={isWordSaved}
                          onClick={() => handleSaveReadingWord(mbActiveWord)}
                        >
                          {isWordSaved ? <Check size={14} /> : <BookmarkPlus size={14} />}
                          {isWordSaved ? 'Đã lưu' : 'Lưu vào Ôn tập (SRS)'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="tri-mini-btn"
                        onClick={() => setMbActiveWord(null)}
                        aria-label="Đóng"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="tri-quiz-box">
              <div className="tri-sub-label">Kiểm tra đọc hiểu nhanh ({selectedReading.quiz.length} câu mới):</div>
              {selectedReading.quiz.map((q, qIdx) => {
                const key = `${selectedReading.id}-${qIdx}`;
                const picked = mbAnswers[key];
                const submitted = mbSubmitted[selectedReading.id];
                return (
                  <div key={key} className="tri-quiz-item">
                    <div className="tri-quiz-q">
                      {qIdx + 1}. {q.questionVi}
                    </div>
                    <div className="tri-quiz-opts">
                      {q.options.map((opt, oIdx) => {
                        let cls = 'tri-quiz-opt';
                        if (picked === oIdx && !submitted) cls += ' is-picked';
                        if (submitted) {
                          if (oIdx === q.correctIndex) cls += ' is-ok';
                          else if (picked === oIdx) cls += ' is-bad';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            className={cls}
                            disabled={Boolean(submitted)}
                            onClick={() => setMbAnswers((p) => ({ ...p, [key]: oIdx }))}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {submitted && (
                      <div className="tri-quiz-exp">
                        <CheckCircle2 size={14} /> {q.explainVi}
                      </div>
                    )}
                  </div>
                );
              })}

              {!mbSubmitted[selectedReading.id] ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={selectedReading.quiz.some(
                    (_, i) => mbAnswers[`${selectedReading.id}-${i}`] === undefined
                  )}
                  onClick={() => {
                    setMbSubmitted((p) => ({ ...p, [selectedReading.id]: true }));
                    if (!readMbIds.includes(selectedReading.id)) {
                      const nextIds = [...readMbIds, selectedReading.id];
                      setReadMbIds(nextIds);
                      saveReadMbIds(nextIds);
                      onReadingComplete?.(selectedReading.id, selectedReading.titleVi);
                    }
                    playChime('complete', soundFx);
                  }}
                >
                  <Sparkles size={15} /> Chấm điểm đọc hiểu
                </button>
              ) : (
                <div className="tri-ctrl-row">
                  <span className="tri-read-done-pill">
                    <CheckCircle2 size={14} /> Đã đọc ({selectedReading.quiz.reduce(
                      (s, q, i) => s + (mbAnswers[`${selectedReading.id}-${i}`] === q.correctIndex ? 1 : 0),
                      0
                    )}/{selectedReading.quiz.length} câu đúng)
                  </span>
                  <button
                    type="button"
                    className="tri-mini-btn"
                    onClick={() => {
                      setMbSubmitted((p) => ({ ...p, [selectedReading.id]: false }));
                      setMbAnswers((p) => {
                        const next = { ...p };
                        selectedReading.quiz.forEach((_, i) => delete next[`${selectedReading.id}-${i}`]);
                        return next;
                      });
                    }}
                  >
                    <RotateCcw size={14} /> Làm lại bài này
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ==================== 2. RAPID REFLEX GAMES (HSK 1–5) ==================== */}
      {mode === 'lingohut' && (
        <section className="tri-panel">
          <div className="tri-chip-row">
            {ALL_REFLEX_PACKS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`tri-chip ${pack.id === p.id ? 'is-active' : ''}`}
                onClick={() => resetPackGames(p)}
              >
                {p.emoji} {p.titleVi}
              </button>
            ))}
          </div>

          <div className="tri-game-tabs">
            {(
              [
                ['flashcard', '🃏 Thẻ lật'],
                ['match', '🔗 Nối cặp'],
                ['memory', '🧠 Lật trí nhớ'],
                ['listen', '🎧 Nghe phản xạ'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`tri-mini-btn ${game === id ? 'is-on' : ''}`}
                onClick={() => {
                  stopSpeaking();
                  setGame(id);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {game === 'flashcard' && (() => {
            const item = pack.phrases[cardIdx];
            return (
              <div className="tri-flash-stage">
                <div className="tri-progress-lbl">
                  Thẻ {cardIdx + 1} / {pack.phrases.length} · Chạm vào thẻ để lật
                </div>
                <button
                  type="button"
                  className={`tri-flashcard ${cardFlipped ? 'is-flipped' : ''}`}
                  onClick={() => {
                    setCardFlipped((f) => !f);
                    speakChinese(item.zh, speechRate);
                  }}
                >
                  <div className="tri-flash-zh hanzi">{item.zh}</div>
                  {cardFlipped ? (
                    <>
                      <ToneText text={item.pinyin} className="tri-sent-py" />
                      <div className="tri-flash-vi">{item.vi}</div>
                    </>
                  ) : (
                    <div className="tri-flash-hint">Nhấn để nghe &amp; xem nghĩa tiếng Việt</div>
                  )}
                </button>
                <div className="tri-ctrl-row" style={{ justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="tri-mini-btn"
                    onClick={() => {
                      const prev = (cardIdx - 1 + pack.phrases.length) % pack.phrases.length;
                      setCardIdx(prev);
                      setCardFlipped(false);
                    }}
                  >
                    ← Trước
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => speakChinese(item.zh, speechRate)}
                  >
                    <Volume2 size={15} /> Nghe lại
                  </button>
                  <button
                    type="button"
                    className="tri-mini-btn"
                    onClick={() => {
                      const next = (cardIdx + 1) % pack.phrases.length;
                      setCardIdx(next);
                      setCardFlipped(false);
                    }}
                  >
                    Tiếp →
                  </button>
                </div>
              </div>
            );
          })()}

          {game === 'match' && (
            <div className="tri-match-wrap">
              <div className="tri-progress-lbl">
                Đã ghép {matchedIds.length} / {pack.phrases.length} cặp
                {matchedIds.length === pack.phrases.length && ' — Tuyệt vời!'}
              </div>
              <div className="tri-match-grid">
                <div className="tri-match-col">
                  {pack.phrases.map((p) => {
                    const done = matchedIds.includes(p.id);
                    const picked = matchLeft === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={done}
                        className={`tri-match-btn ${done ? 'is-done' : picked ? 'is-picked' : ''}`}
                        onClick={() => {
                          setMatchLeft(p.id);
                          speakChinese(p.zh, speechRate);
                        }}
                      >
                        <span className="hanzi">{p.zh}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="tri-match-col">
                  {shuffledRight.map((p) => {
                    const done = matchedIds.includes(p.id);
                    const bad = matchWrong === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={done}
                        className={`tri-match-btn ${done ? 'is-done' : bad ? 'is-bad' : ''}`}
                        onClick={() => handleMatchRight(p)}
                      >
                        {p.vi}
                      </button>
                    );
                  })}
                </div>
              </div>
              {matchedIds.length === pack.phrases.length && (
                <div style={{ textAlign: 'center', marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => resetPackGames(pack)}
                  >
                    <RotateCcw size={14} /> Chơi lại gói này
                  </button>
                </div>
              )}
            </div>
          )}

          {game === 'memory' && (
            <div>
              <div className="tri-progress-lbl">
                Tìm được {memSolved.length} / 6 cặp giống nhau
              </div>
              <div className="tri-mem-grid">
                {memoryTiles.map((tile, idx) => {
                  const open = memFlipped.includes(idx) || memSolved.includes(tile.pairId);
                  const solved = memSolved.includes(tile.pairId);
                  return (
                    <button
                      key={tile.key}
                      type="button"
                      className={`tri-mem-tile ${open ? 'is-open' : ''} ${solved ? 'is-solved' : ''}`}
                      onClick={() => handleMemoryFlip(idx)}
                    >
                      {open ? (
                        <span className={tile.kind === 'zh' ? 'hanzi' : ''}>{tile.label}</span>
                      ) : (
                        <span>?</span>
                      )}
                    </button>
                  );
                })}
              </div>
              {memSolved.length === 6 && (
                <div style={{ textAlign: 'center', marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => resetPackGames(pack)}
                  >
                    <RotateCcw size={14} /> Lật lại ván mới
                  </button>
                </div>
              )}
            </div>
          )}

          {game === 'listen' && (() => {
            if (listenDone) {
              return (
                <div className="tri-flash-stage">
                  <h3>Hoàn thành Nghe phản xạ!</h3>
                  <p>
                    Bé trả lời đúng <strong>{listenScore}/{pack.phrases.length}</strong> câu.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setListenIdx(0);
                      setListenChoice(null);
                      setListenScore(0);
                      setListenDone(false);
                    }}
                  >
                    <RotateCcw size={14} /> Luyện lại
                  </button>
                </div>
              );
            }
            const cur = pack.phrases[listenIdx];
            return (
              <div className="tri-flash-stage">
                <div className="tri-progress-lbl">
                  Câu {listenIdx + 1} / {pack.phrases.length} · Điểm: {listenScore}
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => speakChinese(cur.zh, speechRate)}
                >
                  <Headphones size={18} /> Nghe câu tiếng Trung
                </button>
                <div className="tri-quiz-opts" style={{ marginTop: 14, width: '100%' }}>
                  {listenOptions.map((opt, idx) => {
                    let cls = 'tri-quiz-opt';
                    if (listenChoice !== null) {
                      if (opt.id === cur.id) cls += ' is-ok';
                      else if (idx === listenChoice) cls += ' is-bad';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={listenChoice !== null}
                        className={cls}
                        onClick={() => {
                          setListenChoice(idx);
                          if (opt.id === cur.id) {
                            setListenScore((s) => s + 1);
                            playChime('correct', soundFx);
                          } else {
                            playChime('wrong', soundFx);
                          }
                        }}
                      >
                        {opt.vi}
                      </button>
                    );
                  })}
                </div>
                {listenChoice !== null && (
                  <div className="tri-word-pop" style={{ marginTop: 12, width: '100%' }}>
                    <div>
                      <div className="hanzi" style={{ fontSize: '1.15rem', fontWeight: 700 }}>{cur.zh}</div>
                      <ToneText text={cur.pinyin} className="tri-sent-py" />
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        if (listenIdx + 1 < pack.phrases.length) {
                          setListenIdx((i) => i + 1);
                          setListenChoice(null);
                        } else {
                          setListenDone(true);
                          playChime('complete', soundFx);
                        }
                      }}
                    >
                      {listenIdx + 1 < pack.phrases.length ? 'Câu tiếp →' : 'Xem kết quả'}
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </section>
      )}

      {/* ==================== 3. HAN-VIET DICTIONARY & STROKE ORDER ==================== */}
      {mode === 'hanzii' && (
        <section className="tri-panel">
          <div className="tri-dict-bar">
            <div className="tri-search-wrap">
              <Search size={16} />
              <input
                type="search"
                value={dictQuery}
                onChange={(e) => {
                  setDictQuery(e.target.value);
                  setDictLimit(24);
                }}
                placeholder="Tra Hán tự, Pinyin (vd: xue xi), nghĩa Việt, hoặc âm Hán–Việt (vd: HOAI)..."
                aria-label="Tra từ điển Việt-Trung Hán-Việt"
              />
            </div>
          </div>

          <div className="tri-chip-row">
            {([0, 1, 2, 3, 4, 5] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`tri-chip ${dictLevel === lvl ? 'is-active' : ''}`}
                onClick={() => {
                  setDictLevel(lvl);
                  setDictLimit(24);
                }}
              >
                {lvl === 0 ? `Tất cả (${VOCAB_LIST.length})` : `HSK ${lvl}`}
              </button>
            ))}
            <span className="tri-hv-pill" style={{ marginTop: 0 }}>
              {Object.keys(HAN_VIET_DICT).length} chữ chiết tự Hán–Việt
            </span>
          </div>

          {tracerChar && (
            <div className="tri-tracer-overlay">
              <div className="tri-tracer-head">
                <div>
                  <strong>Tập viết bút thuận:</strong>{' '}
                  <span className="hanzi" style={{ fontSize: '1.3rem' }}>{tracerChar}</span>
                  {HAN_VIET_DICT[tracerChar] && (
                    <span className="tri-hv-pill" style={{ marginLeft: 8 }}>
                      {HAN_VIET_DICT[tracerChar].hanViet} · {HAN_VIET_DICT[tracerChar].radical} ·{' '}
                      {HAN_VIET_DICT[tracerChar].strokes} nét
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="tri-mini-btn"
                  onClick={() => setTracerChar(null)}
                >
                  <X size={14} /> Đóng
                </button>
              </div>
              <HanziTracer
                key={tracerChar}
                char={tracerChar}
                onComplete={() => playChime('complete', soundFx)}
              />
            </div>
          )}

          <div className="tri-dict-grid">
            {dictResults.map((v) => {
              const hv = lookupHanVietPhrase(v.hanzi);
              const saved = savedDictIds[v.id];
              return (
                <article key={v.id} className="tri-dict-card">
                  <div className="tri-dict-top">
                    <div>
                      <div className="tri-dict-zh hanzi">{v.hanzi}</div>
                      <ToneText text={v.pinyin} className="tri-sent-py" />
                      {hv.hanVietStr && (
                        <div className="tri-hv-pill">Hán–Việt: {hv.hanVietStr}</div>
                      )}
                    </div>
                    <div className="tri-dict-actions">
                      <span className="tri-level-tag">HSK {getVocabHskLevel(v)}</span>
                      <button
                        type="button"
                        className="tri-icon-btn"
                        onClick={() => speakChinese(v.hanzi, speechRate)}
                        aria-label={`Nghe ${v.hanzi}`}
                      >
                        <Volume2 size={15} />
                      </button>
                      {onSaveWordToReview && (
                        <button
                          type="button"
                          className={`tri-icon-btn ${saved ? 'is-saved' : ''}`}
                          disabled={saved}
                          onClick={() => {
                            onSaveWordToReview(v.id, v.hanzi);
                            setSavedDictIds((p) => ({ ...p, [v.id]: true }));
                            playChime('correct', soundFx);
                          }}
                          aria-label={`Lưu ${v.hanzi}`}
                        >
                          {saved ? <Check size={15} /> : <BookmarkPlus size={15} />}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="tri-dict-vi">{v.meaning}</div>
                  {hv.chars.some((c) => c.info) && (
                    <div className="tri-char-breakdown">
                      {hv.chars.map((c, idx) =>
                        c.info ? (
                          <div key={idx} className="tri-char-row">
                            <span className="hanzi tri-char-big">{c.ch}</span>
                            <span>
                              <strong>{c.info.hanViet}</strong> · Bộ {c.info.radical} · {c.info.strokes} nét —{' '}
                              {c.info.noteVi}
                            </span>
                          </div>
                        ) : null
                      )}
                    </div>
                  )}
                  <div className="tri-dict-footer">
                    <span className="tri-dict-ex">
                      <strong className="hanzi">{v.exampleHanzi}</strong> — {v.exampleMeaning}
                    </span>
                    <div className="tri-stroke-btns">
                      {[...v.hanzi]
                        .filter((ch) => /[\u4e00-\u9fff]/.test(ch))
                        .slice(0, 4)
                        .map((ch, i) => (
                          <button
                            key={i}
                            type="button"
                            className="tri-stroke-btn"
                            onClick={() => setTracerChar(ch)}
                            title={`Tập viết nét chữ ${ch}`}
                          >
                            <PenTool size={11} /> <span className="hanzi">{ch}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {filteredDict.length > dictLimit && (
            <div className="tri-more-wrap">
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setDictLimit((n) => n + 24)}
              >
                Xem thêm từ vựng ({dictResults.length}/{filteredDict.length})
              </button>
            </div>
          )}
          {dictResults.length === 0 && (
            <div className="tri-empty">Không tìm thấy từ phù hợp — thử gõ không dấu hoặc chuyển cấp HSK nhé!</div>
          )}
        </section>
      )}
    </div>
  );
}
