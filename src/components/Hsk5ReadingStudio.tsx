import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  Volume2,
  X,
} from 'lucide-react';
import {
  HSK5_READINGS,
  type Hsk5ReadingPassage,
  type Hsk5ReadingWordHint,
} from '../data/hsk5WritingData';
import { VOCAB_LIST } from '../data/vocab';
import { HSK5_READING_IMAGES } from '../data/hsk5Visuals';
import { playChime, speakChinese, stopSpeaking } from '../utils/audio';
import { ToneText } from './ToneText';

const HANZI_TO_ID = new Map<string, string>(VOCAB_LIST.map((v) => [v.hanzi, v.id]));

interface Hsk5ReadingStudioProps {
  showPinyin: boolean;
  speechRate: number;
  soundFx: boolean;
  readHsk5Ids: string[];
  onSaveWordToReview: (vocabId: string, hanzi: string) => void;
  onCompleteReading: (readingId: string, score: number, total: number, titleVi: string) => void;
  onReadingMistake: (entry: {
    id: string;
    prompt: string;
    wrongChoice: string;
    correctChoice: string;
    explainVi: string;
  }) => void;
}

function tokenizeParagraph(
  text: string,
  hints: Hsk5ReadingWordHint[]
): { text: string; word?: Hsk5ReadingWordHint }[] {
  if (hints.length === 0) return [{ text }];
  const sorted = [...hints].sort((a, b) => b.hanzi.length - a.hanzi.length);
  const out: { text: string; word?: Hsk5ReadingWordHint }[] = [];
  let i = 0;
  let plain = '';

  while (i < text.length) {
    let matched: Hsk5ReadingWordHint | undefined;
    for (const h of sorted) {
      if (h.hanzi.length > 0 && text.startsWith(h.hanzi, i)) {
        matched = h;
        break;
      }
    }
    if (matched) {
      if (plain) {
        out.push({ text: plain });
        plain = '';
      }
      out.push({ text: matched.hanzi, word: matched });
      i += matched.hanzi.length;
    } else {
      plain += text[i];
      i += 1;
    }
  }
  if (plain) out.push({ text: plain });
  return out;
}

export function Hsk5ReadingStudio({
  showPinyin,
  speechRate,
  soundFx,
  readHsk5Ids,
  onSaveWordToReview,
  onCompleteReading,
  onReadingMistake,
}: Hsk5ReadingStudioProps) {
  const [active, setActive] = useState<Hsk5ReadingPassage | null>(null);
  const [selectedWord, setSelectedWord] = useState<Hsk5ReadingWordHint | null>(null);
  const [savedWords, setSavedWords] = useState<Record<string, boolean>>({});
  const [slowMode, setSlowMode] = useState(false);
  const [revealedVi, setRevealedVi] = useState<Record<string, boolean>>({});
  const [playingParaId, setPlayingParaId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const openPassage = (p: Hsk5ReadingPassage) => {
    stopSpeaking();
    setActive(p);
    setSelectedWord(null);
    setRevealedVi({});
    setQuizAnswers({});
    setQuizSubmitted(false);
    setPlayingParaId(null);
  };

  const activeTokens = useMemo(() => {
    if (!active) return [];
    return active.paragraphs.map((para) => ({
      ...para,
      tokens: tokenizeParagraph(para.hanzi, active.vocabHints),
    }));
  }, [active]);

  const handlePlayPara = (paraId: string, text: string) => {
    setPlayingParaId(paraId);
    speakChinese(text, slowMode ? 0.72 : speechRate, () => setPlayingParaId(null));
  };

  const handleSubmitQuiz = () => {
    if (!active || quizSubmitted) return;
    setQuizSubmitted(true);
    let correct = 0;
    active.quiz.forEach((q, idx) => {
      const picked = quizAnswers[idx];
      if (picked === q.correctIndex) {
        correct += 1;
      } else if (picked !== undefined) {
        onReadingMistake({
          id: `h5r-q-${active.id}-${idx}`,
          prompt: `[Đọc hiểu: ${active.titleVi}] ${q.promptVi}`,
          wrongChoice: q.options[picked] ?? '',
          correctChoice: q.options[q.correctIndex] ?? '',
          explainVi: q.explainVi,
        });
      }
    });
    if (soundFx) playChime(correct >= active.quiz.length ? 'complete' : 'correct', soundFx);
    onCompleteReading(active.id, correct, active.quiz.length, active.titleVi);
  };

  if (!active) {
    return (
      <div className="hsk5-reading-pane">
        <div className="hsk5-reading-intro">
          <strong>Đọc hiểu từng đoạn HSK 5（上）</strong>
          <span>Bấm trực tiếp vào từng từ gạch chân trong đoạn văn để xem Pinyin, nghĩa, nghe phát âm và lưu vào Ôn tập.</span>
        </div>
        <div className="hsk5-reading-grid">
          {HSK5_READINGS.map((p) => {
            const done = readHsk5Ids.includes(p.id);
            const cover = HSK5_READING_IMAGES[p.id];
            return (
              <button
                key={p.id}
                type="button"
                className={`hsk5-reading-card hsk5-reading-card--art ${done ? 'is-done' : ''}`}
                onClick={() => openPassage(p)}
              >
                {cover && (
                  <div className="hsk5-reading-cover-wrap">
                    <img
                      src={cover}
                      alt={p.titleVi}
                      className="hsk5-reading-cover"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="hsk5-reading-cover-badge">{p.levelLabel}</span>
                    {done && (
                      <span className="hsk5-reading-cover-done" aria-label="Đã đọc">
                        <CheckCircle2 size={15} />
                      </span>
                    )}
                  </div>
                )}
                <div className="hsk5-reading-card-body">
                  <div className="hsk5-reading-card-top">
                    <span className="hsk5-reading-emoji" aria-hidden="true">{p.emoji}</span>
                    <div className="hsk5-reading-zh hanzi">{p.titleZh}</div>
                  </div>
                  {showPinyin && <ToneText text={p.titlePinyin} className="hsk5-pinyin-xs" />}
                  <div className="hsk5-reading-vi">{p.titleVi}</div>
                  <div className="hsk5-reading-meta">
                    {p.paragraphs.length} đoạn · {p.vocabHints.length} từ bấm dịch · {p.quiz.length} câu hỏi
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const allAnswered = active.quiz.every((_, idx) => quizAnswers[idx] !== undefined);
  const score = active.quiz.filter((q, idx) => quizAnswers[idx] === q.correctIndex).length;

  return (
    <div className="hsk5-reading-detail">
      <div className="hsk5-reading-toolbar">
        <button
          type="button"
          className="btn btn-soft btn-sm"
          onClick={() => {
            stopSpeaking();
            setActive(null);
          }}
        >
          <ArrowLeft size={15} /> Danh sách bài đọc
        </button>

        <div className="hsk5-reading-controls">
          <button
            type="button"
            className={`btn btn-sm ${slowMode ? 'btn-sun' : 'btn-soft'}`}
            onClick={() => setSlowMode((v) => !v)}
          >
            {slowMode ? 'Đọc chậm 0.72x' : 'Tốc độ chuẩn'}
          </button>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => {
              const allShown = active.paragraphs.every((p) => revealedVi[p.id]);
              const next: Record<string, boolean> = {};
              active.paragraphs.forEach((p) => {
                next[p.id] = !allShown;
              });
              setRevealedVi(next);
            }}
          >
            {active.paragraphs.every((p) => revealedVi[p.id]) ? (
              <>
                <EyeOff size={15} /> Ẩn dịch
              </>
            ) : (
              <>
                <Eye size={15} /> Hiện dịch cả bài
              </>
            )}
          </button>
        </div>
      </div>

      <header
        className="hsk5-reading-header hsk5-reading-header--art"
        style={
          HSK5_READING_IMAGES[active.id]
            ? {
                backgroundImage: `linear-gradient(96deg, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.68) 60%, rgba(15, 23, 42, 0.32) 100%), url(${HSK5_READING_IMAGES[active.id]})`,
              }
            : undefined
        }
      >
        <div className="hsk5-kicker">{active.levelLabel}</div>
        <h3 className="hanzi hsk5-reading-detail-zh">{active.titleZh}</h3>
        {showPinyin && <ToneText text={active.titlePinyin} className="hsk5-pinyin-sm" />}
        <div className="hsk5-reading-detail-vi">{active.titleVi}</div>
      </header>

      {/* Word tap popup bar */}
      {selectedWord && (
        <div className="hsk5-word-dock" role="region" aria-label="Nghĩa từ vừa chọn">
          <div className="hsk5-word-dock-info">
            <strong className="hanzi">{selectedWord.hanzi}</strong>
            <ToneText text={selectedWord.pinyin} className="hsk5-pinyin-sm" />
            <span>{selectedWord.meaning}</span>
          </div>
          <div className="hsk5-word-dock-actions">
            <button
              type="button"
              className="hsk5-inline-play"
              onClick={() => speakChinese(selectedWord.hanzi, slowMode ? 0.72 : speechRate)}
              aria-label={`Nghe ${selectedWord.hanzi}`}
            >
              <Volume2 size={15} />
            </button>
            {(() => {
              const resolvedId = selectedWord.vocabId ?? HANZI_TO_ID.get(selectedWord.hanzi);
              if (!resolvedId) return null;
              const isSaved = Boolean(savedWords[resolvedId]);
              return (
                <button
                  type="button"
                  className={`hsk5-save-btn ${isSaved ? 'is-saved' : ''}`}
                  disabled={isSaved}
                  onClick={() => {
                    onSaveWordToReview(resolvedId, selectedWord.hanzi);
                    setSavedWords((prev) => ({ ...prev, [resolvedId]: true }));
                  }}
                >
                  {isSaved ? <Check size={14} /> : <BookmarkPlus size={14} />}
                  <span>{isSaved ? 'Đã lưu' : 'Lưu ôn tập'}</span>
                </button>
              );
            })()}
            <button
              type="button"
              className="hsk5-word-dock-close"
              onClick={() => setSelectedWord(null)}
              aria-label="Đóng nghĩa từ"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Paragraphs */}
      <div className="hsk5-para-list">
        {activeTokens.map((para, pIdx) => {
          const isViOpen = Boolean(revealedVi[para.id]);
          const isPlaying = playingParaId === para.id;
          return (
            <article key={para.id} className={`hsk5-para-card ${isPlaying ? 'is-playing' : ''}`}>
              <div className="hsk5-para-head">
                <span className="hsk5-para-num">Đoạn {pIdx + 1}</span>
                <div className="hsk5-para-btns">
                  <button
                    type="button"
                    className="hsk5-para-btn"
                    onClick={() => handlePlayPara(para.id, para.hanzi)}
                  >
                    <Play size={13} /> {isPlaying ? 'Đang đọc...' : 'Nghe đoạn'}
                  </button>
                  <button
                    type="button"
                    className="hsk5-para-btn"
                    onClick={() =>
                      setRevealedVi((prev) => ({ ...prev, [para.id]: !prev[para.id] }))
                    }
                  >
                    {isViOpen ? <EyeOff size={13} /> : <Eye size={13} />}
                    {isViOpen ? 'Ẩn dịch' : 'Dịch đoạn'}
                  </button>
                </div>
              </div>

              <p className="hsk5-para-zh hanzi">
                {para.tokens.map((tok, i) =>
                  tok.word ? (
                    <button
                      key={i}
                      type="button"
                      className={`hsk5-tap-word ${selectedWord?.hanzi === tok.word.hanzi ? 'is-selected' : ''}`}
                      onClick={() => {
                        setSelectedWord(tok.word!);
                        speakChinese(tok.word!.hanzi, slowMode ? 0.72 : speechRate);
                      }}
                    >
                      {tok.text}
                    </button>
                  ) : (
                    <span key={i}>{tok.text}</span>
                  )
                )}
              </p>

              {showPinyin && <ToneText text={para.pinyin} className="hsk5-pinyin-sm" />}
              {isViOpen && <p className="hsk5-para-vi">{para.meaningVi}</p>}
            </article>
          );
        })}
      </div>

      {/* Comprehension Quiz */}
      <section className="hsk5-reading-quiz">
        <h4>Kiểm tra đọc hiểu ({active.quiz.length} câu)</h4>
        {active.quiz.map((q, idx) => {
          const picked = quizAnswers[idx];
          return (
            <div key={idx} className="hsk5-rq-item">
              <div className="hsk5-rq-prompt">
                <strong>Câu {idx + 1}:</strong> {q.promptVi}
              </div>
              <div className="hsk5-rq-opts">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const stateCls = quizSubmitted
                    ? oIdx === q.correctIndex
                      ? 'is-correct'
                      : isPicked
                        ? 'is-wrong'
                        : ''
                    : isPicked
                      ? 'is-picked'
                      : '';
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={quizSubmitted}
                      className={`hsk5-rq-opt ${stateCls}`}
                      onClick={() => setQuizAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                    >
                      {String.fromCharCode(65 + oIdx)}. {opt}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <div
                  className={`hsk5-drill-feedback ${picked === q.correctIndex ? 'is-ok' : 'is-bad'}`}
                >
                  {picked === q.correctIndex ? 'Chính xác! ' : 'Chưa đúng (đã lưu vào Ôn tập lỗi sai). '}
                  {q.explainVi}
                </div>
              )}
            </div>
          );
        })}

        <div className="hsk5-rq-footer">
          {!quizSubmitted ? (
            <button
              type="button"
              className="btn btn-sun btn-sm"
              disabled={!allAnswered}
              onClick={handleSubmitQuiz}
            >
              Nộp bài đọc hiểu
            </button>
          ) : (
            <div className="hsk5-rq-result">
              <strong>
                Kết quả: {score}/{active.quiz.length} câu đúng
              </strong>
              <span>💡 {active.moralVi}</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
