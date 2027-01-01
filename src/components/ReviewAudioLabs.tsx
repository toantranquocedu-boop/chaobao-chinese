import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Keyboard,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  Waves,
} from 'lucide-react';
import { TRICKY_TONE_QUESTIONS, type TrickyToneTier } from '../data/trickyToneBank';
import { VOCAB_LIST, VOCAB_MAP } from '../data/vocab';
import type { UserProgress, VocabItem } from '../types/learning';
import { playChime, speakChinese } from '../utils/audio';
import { isHsk5Vocab, matchDictationInput, type DualDictationResult } from '../utils/srsAnalytics';
import { ToneText } from './ToneText';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ============================================================================
 * 1. AUDIO DICTATION & TYPING MODE ("Nghe gõ")
 *    Supports typing either Hanzi (LCS char-by-char diff) or Pinyin!
 * ========================================================================== */
type DictationPoolFilter = 'all' | 'hsk13' | 'hsk5' | 'mistakes';

interface AudioDictationPanelProps {
  progress: UserProgress;
  onRateCard: (vocabId: string, quality: 'again' | 'good' | 'easy') => void;
  onEarnXp: (xp: number) => void;
}

const DICTATION_ROUND_SIZE = 8;

export function AudioDictationPanel({
  progress,
  onRateCard,
  onEarnXp,
}: AudioDictationPanelProps) {
  const [poolFilter, setPoolFilter] = useState<DictationPoolFilter>('all');
  const [items, setItems] = useState<VocabItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [showMeaningHint, setShowMeaningHint] = useState(false);
  const [showPinyinHint, setShowPinyinHint] = useState(false);
  const [result, setResult] = useState<DualDictationResult | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  const poolCounts = useMemo(() => {
    const hsk5Count = VOCAB_LIST.filter(isHsk5Vocab).length;
    const mistakeCount = progress.mistakeVocabIds.filter((id) => Boolean(VOCAB_MAP[id])).length;
    return {
      all: VOCAB_LIST.length,
      hsk13: VOCAB_LIST.length - hsk5Count,
      hsk5: hsk5Count,
      mistakes: mistakeCount,
    };
  }, [progress.mistakeVocabIds]);

  const buildDeck = (filter: DictationPoolFilter): VocabItem[] => {
    let source: VocabItem[];
    if (filter === 'hsk5') {
      source = VOCAB_LIST.filter(isHsk5Vocab);
    } else if (filter === 'hsk13') {
      source = VOCAB_LIST.filter((v) => !isHsk5Vocab(v));
    } else if (filter === 'mistakes') {
      const m = progress.mistakeVocabIds
        .map((id) => VOCAB_MAP[id])
        .filter((v): v is VocabItem => Boolean(v));
      source = m.length > 0 ? m : VOCAB_LIST.filter((v) => progress.srs[v.id]);
    } else {
      const learned = VOCAB_LIST.filter((v) => progress.srs[v.id]);
      const hsk5 = VOCAB_LIST.filter(isHsk5Vocab);
      source = learned.length >= 4 ? [...learned.slice(0, 20), ...hsk5.slice(0, 20)] : VOCAB_LIST;
    }
    if (source.length === 0) source = VOCAB_LIST;
    return shuffle(source).slice(0, Math.min(DICTATION_ROUND_SIZE, source.length));
  };

  const startRound = (filter: DictationPoolFilter = poolFilter) => {
    const deck = buildDeck(filter);
    setPoolFilter(filter);
    setItems(deck);
    setIdx(0);
    setInput('');
    setShowMeaningHint(false);
    setShowPinyinHint(false);
    setResult(null);
    setScores([]);
    setDone(false);
    setRunning(true);
    if (deck[0]) {
      speakChinese(deck[0].hanzi, progress.settings.speechRate);
    }
    playChime('tap', progress.settings.soundFx);
  };

  const activeItem = items[idx];

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeItem || result) return;
    if (!input.trim()) return;
    const graded = matchDictationInput(activeItem.hanzi, activeItem.pinyin, input);
    setResult(graded);
    setScores((prev) => [...prev, graded.accuracy]);

    // Sync directly to SRS schedule
    if (graded.accuracy === 100) {
      onRateCard(activeItem.id, 'easy');
      playChime('correct', progress.settings.soundFx);
    } else if (graded.passed) {
      onRateCard(activeItem.id, 'good');
      playChime('correct', progress.settings.soundFx);
    } else {
      onRateCard(activeItem.id, 'again');
      playChime('wrong', progress.settings.soundFx);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= items.length) {
      setRunning(false);
      setDone(true);
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const xp = Math.max(15, Math.round(avg * 0.75));
      onEarnXp(xp);
      playChime('complete', progress.settings.soundFx);
    } else {
      const nextIdx = idx + 1;
      setIdx(nextIdx);
      setInput('');
      setShowMeaningHint(false);
      setShowPinyinHint(false);
      setResult(null);
      speakChinese(items[nextIdx].hanzi, progress.settings.speechRate);
    }
  };

  const avgAccuracy = scores.length
    ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
    : 0;
  const perfectCount = scores.filter((s) => s >= 85).length;

  return (
    <section className="reflex-panel srs-lab-panel" role="tabpanel" aria-label="Chế độ nghe gõ từ vựng">
      {!running && !done && (
        <div className="srs-lab-intro">
          <div className="reflex-icon-halo">
            <Keyboard size={30} />
          </div>
          <h2 className="reflex-heading">Nghe Gõ Song Song · Hán Tự &amp; Pinyin</h2>
          <p className="reflex-desc">
            Nghe giọng đọc chuẩn rồi gõ lại <strong>chữ Hán</strong> (chấm từng nét sai) hoặc{' '}
            <strong>Pinyin</strong> (không bắt buộc dấu). Kết quả tự động cập nhật lịch nhớ SRS!
          </p>

          <div className="srs-pool-selector" role="group" aria-label="Chọn bộ từ nghe gõ">
            {(
              [
                ['all', `Hỗn hợp (${poolCounts.all})`],
                ['hsk13', `HSK 1–3 (${poolCounts.hsk13})`],
                ['hsk5', `Chuyên sâu HSK 5 (${poolCounts.hsk5})`],
                ['mistakes', `Từ hay sai (${poolCounts.mistakes})`],
              ] as [DictationPoolFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`toggle-chip ${poolFilter === key ? 'is-active' : ''}`}
                aria-pressed={poolFilter === key}
                onClick={() => setPoolFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <button type="button" className="lux-gold-cta" onClick={() => startRound(poolFilter)}>
            <Play size={16} fill="currentColor" /> Bắt đầu {DICTATION_ROUND_SIZE} từ nghe gõ
          </button>
        </div>
      )}

      {running && activeItem && (
        <div className="reflex-game-area">
          <div className="reflex-hud">
            <div className="reflex-hud-item">
              <span>Tiến độ</span>
              <strong>
                {idx + 1}/{items.length}
              </strong>
            </div>
            <div className="reflex-hud-item">
              <span>Độ chính xác TB</span>
              <strong className={avgAccuracy >= 85 ? 'is-jade' : 'is-gold'}>
                {scores.length ? `${avgAccuracy}%` : '—'}
              </strong>
            </div>
            <div className="reflex-hud-item">
              <span>Bộ từ</span>
              <strong>{isHsk5Vocab(activeItem) ? 'HSK 5' : 'HSK 1–3'}</strong>
            </div>
          </div>

          <div className="srs-audio-stage">
            <div className="srs-audio-buttons">
              <button
                type="button"
                className="listen-play-orb"
                onClick={() => speakChinese(activeItem.hanzi, progress.settings.speechRate)}
                aria-label="Nghe tốc độ chuẩn"
              >
                <Volume2 size={28} />
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm srs-slow-btn"
                onClick={() => speakChinese(activeItem.hanzi, 0.65)}
              >
                <Headphones size={15} /> Nghe chậm 0.65x
              </button>
            </div>

            <div className="srs-hint-controls">
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setShowMeaningHint((v) => !v)}
              >
                {showMeaningHint ? <EyeOff size={14} /> : <Eye size={14} />}
                {showMeaningHint ? 'Ẩn nghĩa' : 'Gợi ý nghĩa'}
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setShowPinyinHint((v) => !v)}
              >
                {showPinyinHint ? <EyeOff size={14} /> : <Eye size={14} />}
                {showPinyinHint ? 'Ẩn Pinyin' : 'Gợi ý Pinyin'}
              </button>
            </div>

            {(showMeaningHint || showPinyinHint) && (
              <div className="srs-hint-banner">
                {showMeaningHint && <span><strong>Nghĩa:</strong> {activeItem.meaning}</span>}
                {showPinyinHint && (
                  <span>
                    <strong>Pinyin:</strong> <ToneText text={activeItem.pinyin} />
                  </span>
                )}
              </div>
            )}
          </div>

          <form className="srs-dictation-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="srs-dictation-input"
              placeholder="Gõ chữ Hán (vd: 联系) hoặc Pinyin (vd: lianxi)..."
              value={input}
              disabled={Boolean(result)}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
            {!result ? (
              <button
                type="submit"
                className="lux-gold-cta"
                disabled={!input.trim()}
              >
                <CheckCircle2 size={16} /> Chấm ngay
              </button>
            ) : (
              <button type="button" className="btn btn-jade" onClick={handleNext}>
                {idx + 1 === items.length ? 'Xem tổng kết' : 'Từ tiếp theo'}
              </button>
            )}
          </form>

          {result && (
            <div className={`srs-dictation-result ${result.passed ? 'is-pass' : 'is-retry'}`}>
              <div className="srs-result-head">
                <strong className={result.passed ? 'is-jade' : 'is-coral'}>
                  {result.accuracy}% · {result.mode === 'hanzi' ? 'Chấm chữ Hán' : 'Chấm Pinyin'}
                </strong>
                <span>{result.feedbackVi}</span>
              </div>

              <div className="srs-answer-reveal">
                <span className="hanzi srs-reveal-zh">{activeItem.hanzi}</span>
                <ToneText text={activeItem.pinyin} className="srs-reveal-py" />
                <span className="srs-reveal-vi">{activeItem.meaning}</span>
              </div>

              {result.hanziGrade && (
                <div className="srs-diff-row" aria-label="So sánh từng ký tự">
                  {result.hanziGrade.diffs.map((d, i) => (
                    <span key={i} className={`srs-diff-chip is-${d.status}`}>
                      {d.status === 'correct' && d.expected}
                      {d.status === 'wrong' && `${d.actual}→${d.expected}`}
                      {d.status === 'missing' && `(${d.expected})`}
                      {d.status === 'extra' && `+${d.actual}`}
                    </span>
                  ))}
                </div>
              )}

              {activeItem.exampleHanzi && (
                <div className="srs-example-strip">
                  <button
                    type="button"
                    className="hsk5-inline-play"
                    onClick={() => speakChinese(activeItem.exampleHanzi, progress.settings.speechRate)}
                    aria-label="Nghe câu ví dụ"
                  >
                    <Volume2 size={14} />
                  </button>
                  <div>
                    <strong className="hanzi">{activeItem.exampleHanzi}</strong>
                    <div className="srs-example-vi">{activeItem.exampleMeaning}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {done && (
        <div className="reflex-intro">
          <div className="reflex-icon-halo is-gold">
            <Trophy size={34} />
          </div>
          <h2 className="reflex-heading">Hoàn thành phiên Nghe Gõ!</h2>
          <div className="reflex-result-grid">
            <div>
              <strong>{avgAccuracy}%</strong>
              <span>Chính xác TB</span>
            </div>
            <div>
              <strong>
                {perfectCount}/{items.length}
              </strong>
              <span>Đạt chuẩn (&ge;85%)</span>
            </div>
            <div className="is-gold">
              <strong>+{Math.max(15, Math.round(avgAccuracy * 0.75))} XP</strong>
              <span>Đã cộng vào ví</span>
            </div>
          </div>
          <p className="reflex-desc">
            Toàn bộ từ đạt chuẩn đã được đẩy lịch ôn xa hơn trong hệ thống SRS. Từ chưa chắc sẽ tự động xuất hiện trong <strong>Sổ lỗi sai</strong>.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="lux-gold-cta" onClick={() => startRound(poolFilter)}>
              <RotateCcw size={16} /> Luyện vòng mới
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================================================================
 * 2. DIFFICULT TONE & MINIMAL PAIR LAB ("Thanh điệu khó")
 *    Covers HSK 1–3 minimal pairs, HSK 5 confusing pairs, and tone sandhi!
 * ========================================================================== */
type ToneFilter = 'all' | TrickyToneTier;

interface DifficultTonePanelProps {
  progress: UserProgress;
  onEarnXp: (xp: number) => void;
}

export function DifficultTonePanel({ progress, onEarnXp }: DifficultTonePanelProps) {
  const [tier, setTier] = useState<ToneFilter>('all');
  const [questions, setQuestions] = useState<typeof TRICKY_TONE_QUESTIONS>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  const tierCounts = useMemo(
    () => ({
      all: TRICKY_TONE_QUESTIONS.length,
      hsk13: TRICKY_TONE_QUESTIONS.filter((q) => q.tier === 'hsk13').length,
      hsk5: TRICKY_TONE_QUESTIONS.filter((q) => q.tier === 'hsk5').length,
      sandhi: TRICKY_TONE_QUESTIONS.filter((q) => q.tier === 'sandhi').length,
    }),
    []
  );

  const startToneDrill = (filter: ToneFilter = tier) => {
    const filtered =
      filter === 'all'
        ? TRICKY_TONE_QUESTIONS
        : TRICKY_TONE_QUESTIONS.filter((q) => q.tier === filter);
    const round = shuffle(filtered).slice(0, Math.min(10, filtered.length));
    setTier(filter);
    setQuestions(round);
    setIdx(0);
    setPicked(null);
    setCorrectCount(0);
    setDone(false);
    setRunning(true);
    if (round[0]) {
      speakChinese(round[0].audioText, progress.settings.speechRate);
    }
    playChime('tap', progress.settings.soundFx);
  };

  const activeQ = questions[idx];

  const handlePick = (optIdx: number) => {
    if (!activeQ || picked !== null) return;
    setPicked(optIdx);
    if (optIdx === activeQ.correctIndex) {
      setCorrectCount((c) => c + 1);
      playChime('correct', progress.settings.soundFx);
    } else {
      playChime('wrong', progress.settings.soundFx);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setRunning(false);
      setDone(true);
      onEarnXp(Math.max(12, correctCount * 7));
      playChime('complete', progress.settings.soundFx);
    } else {
      const nextIdx = idx + 1;
      setIdx(nextIdx);
      setPicked(null);
      speakChinese(questions[nextIdx].audioText, progress.settings.speechRate);
    }
  };

  return (
    <section className="reflex-panel srs-lab-panel" role="tabpanel" aria-label="Phân biệt thanh điệu khó và biến điệu">
      {!running && !done && (
        <div className="srs-lab-intro">
          <div className="reflex-icon-halo">
            <Waves size={30} />
          </div>
          <h2 className="reflex-heading">Phân Biệt Thanh Điệu Khó &amp; Biến Điệu</h2>
          <p className="reflex-desc">
            Luyện tai nhạy bén với các cặp từ gần âm dễ nhầm nhất (买/卖, 眼睛/眼镜, 联系/练习, 事实/实施) và quy tắc biến điệu <strong>一 · 不 · 3+3</strong>.
          </p>

          <div className="srs-pool-selector" role="group" aria-label="Chọn nhóm thanh điệu khó">
            {(
              [
                ['all', `Tất cả (${tierCounts.all})`],
                ['hsk13', `Cặp âm HSK 1–3 (${tierCounts.hsk13})`],
                ['hsk5', `Chuyên sâu HSK 5 (${tierCounts.hsk5})`],
                ['sandhi', `Biến điệu (${tierCounts.sandhi})`],
              ] as [ToneFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`toggle-chip ${tier === key ? 'is-active' : ''}`}
                aria-pressed={tier === key}
                onClick={() => setTier(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <button type="button" className="lux-gold-cta" onClick={() => startToneDrill(tier)}>
            <Sparkles size={16} /> Bắt đầu luyện thanh điệu
          </button>
        </div>
      )}

      {running && activeQ && (
        <div className="reflex-game-area">
          <div className="reflex-hud">
            <div className="reflex-hud-item">
              <span>Câu hỏi</span>
              <strong>
                {idx + 1}/{questions.length}
              </strong>
            </div>
            <div className="reflex-hud-item">
              <span>Chủ điểm</span>
              <strong className="is-gold">{activeQ.focusTag}</strong>
            </div>
            <div className="reflex-hud-item">
              <span>Đúng</span>
              <strong className="is-jade">{correctCount}</strong>
            </div>
          </div>

          <div className="srs-audio-stage">
            <div className="srs-tone-kicker">{activeQ.categoryLabel}</div>
            <p className="srs-tone-prompt">{activeQ.promptVi}</p>
            <div className="srs-audio-buttons">
              <button
                type="button"
                className="listen-play-orb"
                onClick={() => speakChinese(activeQ.audioText, progress.settings.speechRate)}
                aria-label="Nghe lại âm mẫu"
              >
                <Volume2 size={28} />
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm srs-slow-btn"
                onClick={() => speakChinese(activeQ.audioText, 0.65)}
              >
                <Headphones size={15} /> Nghe chậm 0.65x
              </button>
            </div>
          </div>

          <div className="srs-tone-options">
            {activeQ.options.map((opt, optIdx) => {
              const isCorrect = picked !== null && optIdx === activeQ.correctIndex;
              const isWrong = picked === optIdx && optIdx !== activeQ.correctIndex;
              const hidePinyinBeforeAnswer = activeQ.tier === 'sandhi' && picked === null;
              return (
                <button
                  key={`${activeQ.id}-${optIdx}`}
                  type="button"
                  disabled={picked !== null}
                  className={`srs-tone-card ${isCorrect ? 'is-correct' : isWrong ? 'is-wrong' : ''}`}
                  onClick={() => handlePick(optIdx)}
                >
                  <span className={activeQ.tier === 'sandhi' ? 'srs-tone-py-lg' : 'hanzi srs-tone-zh'}>
                    {opt.hanzi}
                  </span>
                  {picked !== null ? (
                    <>
                      <ToneText text={opt.pinyin} className="srs-tone-py" />
                      <span className="srs-tone-label">{opt.toneLabel}</span>
                      <span className="srs-tone-meaning">{opt.meaningVi}</span>
                    </>
                  ) : (
                    <>
                      {!hidePinyinBeforeAnswer && (
                        <span className="srs-tone-meaning">{opt.meaningVi}</span>
                      )}
                      <span className="srs-tone-label">{opt.toneLabel}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className={`srs-tone-tip ${picked === activeQ.correctIndex ? 'is-pass' : 'is-retry'}`}>
              <div>
                <strong>
                  {picked === activeQ.correctIndex ? 'Chính xác! Tai bạn rất nhạy.' : 'Chưa đúng rồi — nghe so sánh nhé!'}
                </strong>
                <p>{activeQ.tipVi}</p>
              </div>
              <button type="button" className="lux-gold-cta" onClick={handleNext}>
                {idx + 1 === questions.length ? 'Xem tổng kết' : 'Câu tiếp theo'}
              </button>
            </div>
          )}
        </div>
      )}

      {done && (
        <div className="reflex-intro">
          <div className="reflex-icon-halo is-gold">
            <Trophy size={34} />
          </div>
          <h2 className="reflex-heading">
            Xuất sắc: {correctCount}/{questions.length} câu thanh điệu chuẩn!
          </h2>
          <p className="reflex-desc">
            Nhận thưởng <strong>+{Math.max(12, correctCount * 7)} XP</strong>. Luyện nghe cặp gần âm mỗi ngày giúp tăng điểm nghe HSK 5 rõ rệt!
          </p>
          <button type="button" className="lux-gold-cta" onClick={() => startToneDrill(tier)}>
            <RotateCcw size={16} /> Luyện thêm lượt mới
          </button>
        </div>
      )}
    </section>
  );
}
