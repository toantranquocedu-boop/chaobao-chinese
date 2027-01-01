import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  BookOpenText,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Flame,
  Headphones,
  Layers,
  PenTool,
  RotateCcw,
  Search,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import {
  HSK5_MOCK_EXAMS,
  HSK5_SYNONYM_PAIRS,
  HSK5_TOPIC_PACKS,
  type Hsk5MockExam,
  type Hsk5MockQuestion,
} from '../data/hsk5MasteryData';
import { VOCAB_LIST } from '../data/vocab';
import type { ExamMistakeEntry } from '../types/learning';
import { playChime, speakChinese, stopSpeaking } from '../utils/audio';
import { Hsk5ChallengeStudio } from './Hsk5ChallengeStudio';
import { Hsk5DictationStudio } from './Hsk5DictationStudio';
import { Hsk5ReadingStudio } from './Hsk5ReadingStudio';
import { Hsk5WritingStudio } from './Hsk5WritingStudio';
import { ToneText } from './ToneText';

const HANZI_TO_VOCAB_ID = new Map<string, string>(
  VOCAB_LIST.map((v) => [v.hanzi, v.id])
);

export type Hsk5MasteryTab = 'synonyms' | 'writing' | 'reading' | 'dictation' | 'exams' | 'challenge' | 'topics';

interface Hsk5MasteryModalProps {
  open: boolean;
  initialTab?: Hsk5MasteryTab;
  childName?: string;
  readHsk5Ids?: string[];
  showPinyin: boolean;
  speechRate: number;
  soundFx: boolean;
  onClose: () => void;
  onCompleteExam: (xp: number, coins: number, examTitle: string) => void;
  onSaveWordToReview: (vocabId: string, hanzi: string) => void;
  onRecordMistake?: (entry: Omit<ExamMistakeEntry, 'recordedAt' | 'count'>) => void;
  onEssayGraded?: (xp: number, coins: number, score: number, topicTitle: string) => void;
  onCompleteReading?: (readingId: string, score: number, total: number, titleVi: string) => void;
  onDictationCompleted?: (xp: number, coins: number, accuracy: number, itemId: string) => void;
  onSynonymAnswered?: (correct: boolean) => void;
  onHanziDone?: (char: string) => void;
}

function deterministicShuffle(tokens: string[], seed: string): string[] {
  const arr = [...tokens];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure order differs from original if length > 1
  if (arr.length > 1 && arr.every((t, idx) => t === tokens[idx])) {
    arr.push(arr.shift()!);
  }
  return arr;
}

export function Hsk5MasteryModal({
  open,
  initialTab = 'synonyms',
  childName = 'Khôi Nguyên',
  readHsk5Ids = [],
  showPinyin,
  speechRate,
  soundFx,
  onClose,
  onCompleteExam,
  onSaveWordToReview,
  onRecordMistake,
  onEssayGraded,
  onCompleteReading,
  onDictationCompleted,
  onSynonymAnswered,
  onHanziDone,
}: Hsk5MasteryModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Hsk5MasteryTab>(initialTab);
  const [synQuery, setSynQuery] = useState('');
  const [synAnswers, setSynAnswers] = useState<Record<string, 'A' | 'B'>>({});
  const [savedTerms, setSavedTerms] = useState<Record<string, boolean>>({});
  const [topicFilter, setTopicFilter] = useState<'all' | 'expansion' | 'collocation'>('all');

  // Exam runner state
  const [activeExam, setActiveExam] = useState<Hsk5MockExam | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [examMcqAnswers, setExamMcqAnswers] = useState<Record<string, number>>({});
  const [examOrderAnswers, setExamOrderAnswers] = useState<Record<string, number[]>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      stopSpeaking();
      dlg.close();
    }
  }, [open]);

  const filteredSynonyms = useMemo(() => {
    const q = synQuery.trim().toLowerCase();
    if (!q) return HSK5_SYNONYM_PAIRS;
    return HSK5_SYNONYM_PAIRS.filter((p) => {
      const hay = `${p.wordA} ${p.wordB} ${p.pinyinA} ${p.pinyinB} ${p.commonVi} ${p.diffAVi} ${p.diffBVi} bài ${p.lesson}`.toLowerCase();
      return hay.includes(q);
    });
  }, [synQuery]);

  const filteredTopics = useMemo(() => {
    if (topicFilter === 'all') return HSK5_TOPIC_PACKS;
    return HSK5_TOPIC_PACKS.filter((p) => p.kind === topicFilter);
  }, [topicFilter]);

  const synStats = useMemo(() => {
    let total = 0;
    let answered = 0;
    let correct = 0;
    for (const pair of HSK5_SYNONYM_PAIRS) {
      pair.drills.forEach((d, idx) => {
        total += 1;
        const key = `${pair.id}-${idx}`;
        if (synAnswers[key]) {
          answered += 1;
          if (synAnswers[key] === d.answer) correct += 1;
        }
      });
    }
    return { total, answered, correct };
  }, [synAnswers]);

  const startExam = (exam: Hsk5MockExam) => {
    setActiveExam(exam);
    setQIdx(0);
    setExamMcqAnswers({});
    setExamOrderAnswers({});
    setExamSubmitted(false);
  };

  const isQuestionCorrect = useCallback(
    (q: Hsk5MockQuestion): boolean => {
      if (q.section === 'writing' && q.tokens && q.targetSentence) {
        const picked = examOrderAnswers[q.id] ?? [];
        const shuffled = deterministicShuffle(q.tokens, q.id);
        const built = picked.map((i) => shuffled[i]).join('');
        const cleanTarget = q.targetSentence.replace(/[。，！？、]/g, '');
        return built === cleanTarget;
      }
      return examMcqAnswers[q.id] === q.correctIndex;
    },
    [examMcqAnswers, examOrderAnswers]
  );

  const examScore = useMemo(() => {
    if (!activeExam) return { correct: 0, total: 0, pct: 0 };
    const total = activeExam.questions.length;
    const correct = activeExam.questions.filter((q) => isQuestionCorrect(q)).length;
    return { correct, total, pct: Math.round((correct / total) * 100) };
  }, [activeExam, isQuestionCorrect]);

  const handleSubmitExam = () => {
    if (!activeExam || examSubmitted) return;
    setExamSubmitted(true);
    if (soundFx) playChime('complete');
    // Auto-record every wrong exam question into smart mistake review
    if (onRecordMistake) {
      for (const q of activeExam.questions) {
        if (!isQuestionCorrect(q)) {
          const wrongLabel =
            q.section === 'writing' && q.tokens
              ? (examOrderAnswers[q.id] ?? [])
                  .map((i) => deterministicShuffle(q.tokens!, q.id)[i])
                  .join('') || '(Chưa sắp xếp)'
              : q.options[examMcqAnswers[q.id] ?? -1] ?? '(Chưa chọn)';
          const correctLabel =
            q.section === 'writing'
              ? q.targetSentence ?? ''
              : q.options[q.correctIndex] ?? '';
          onRecordMistake({
            id: `h5m-${activeExam.id}-${q.id}`,
            source: 'hsk5-mock',
            prompt: `[${activeExam.title}] ${q.promptVi}`,
            hanzi: q.audioHanzi ?? q.passageHanzi ?? q.targetSentence,
            pinyin: q.passagePinyin ?? q.targetPinyin,
            wrongChoice: wrongLabel,
            correctChoice: correctLabel,
            explainVi: q.explainVi,
          });
        }
      }
    }
    const ratio = examScore.correct / Math.max(1, examScore.total);
    const earnedXp = Math.max(40, Math.round(activeExam.xpReward * ratio));
    const earnedCoins = ratio >= 0.8 ? 45 : ratio >= 0.6 ? 25 : 15;
    onCompleteExam(earnedXp, earnedCoins, activeExam.title);
  };

  const currentQuestion = activeExam?.questions[qIdx] ?? null;

  const handleClose = () => {
    stopSpeaking();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="cb-dialog hsk5-dialog"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
      aria-label="Trung tâm chinh phục HSK 5 chuẩn"
    >
      <div className="hsk5-shell">
        {/* Header */}
        <header className="hsk5-head">
          <div>
            <div className="hsk5-kicker">HSK 标准教程 5（上 &amp; 下） · 12 ĐƠN VỊ · 30 BÀI</div>
            <h2 className="hsk5-title">Trung tâm Tinh thông HSK 5</h2>
          </div>
          <button
            type="button"
            className="hsk5-close-btn"
            onClick={handleClose}
            aria-label="Đóng trung tâm HSK 5"
          >
            <X size={20} />
          </button>
        </header>

        {/* Primary Tabs */}
        <nav className="hsk5-tabs" role="tablist" aria-label="Chọn chuyên mục HSK 5">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'synonyms'}
            className={`hsk5-tab ${tab === 'synonyms' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('synonyms');
              stopSpeaking();
            }}
          >
            <BookOpen size={15} />
            <span>Phân biệt từ (18)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'writing'}
            className={`hsk5-tab ${tab === 'writing' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('writing');
              stopSpeaking();
            }}
          >
            <PenTool size={15} />
            <span>Viết &amp; Bài văn</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reading'}
            className={`hsk5-tab ${tab === 'reading' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('reading');
              stopSpeaking();
            }}
          >
            <BookOpenText size={15} />
            <span>Đọc hiểu (6)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'dictation'}
            className={`hsk5-tab ${tab === 'dictation' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('dictation');
              stopSpeaking();
            }}
          >
            <Headphones size={15} />
            <span>Chép chính tả (18)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'exams'}
            className={`hsk5-tab ${tab === 'exams' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('exams');
              stopSpeaking();
            }}
          >
            <Trophy size={15} />
            <span>Thi thử ({HSK5_MOCK_EXAMS.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'challenge'}
            className={`hsk5-tab hsk5-tab--hard ${tab === 'challenge' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('challenge');
              stopSpeaking();
            }}
          >
            <Flame size={15} />
            <span>Chuyên sâu (Khó)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'topics'}
            className={`hsk5-tab ${tab === 'topics' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('topics');
              stopSpeaking();
            }}
          >
            <Layers size={15} />
            <span>Mở rộng</span>
          </button>
        </nav>

        {/* Body */}
        <div className="hsk5-body">
          {/* ============ TAB 1: 18 OFFICIAL 词语辨析 ============ */}
          {tab === 'synonyms' && (
            <div className="hsk5-syn-pane">
              <div className="hsk5-toolbar">
                <div className="hsk5-search-wrap">
                  <Search size={16} className="hsk5-search-icon" />
                  <input
                    type="search"
                    className="hsk5-search-input"
                    value={synQuery}
                    onChange={(e) => setSynQuery(e.target.value)}
                    placeholder="Tìm cặp từ (vd: 如何, 悄悄, 忽视, Bài 7...)"
                    aria-label="Tìm cặp từ gần nghĩa HSK 5"
                  />
                </div>
                <div className="hsk5-stat-box">
                  Đúng <strong>{synStats.correct}</strong>/{synStats.answered} câu
                </div>
              </div>

              <div className="hsk5-syn-list">
                {filteredSynonyms.map((pair) => (
                  <article key={pair.id} className="hsk5-syn-card">
                    <div className="hsk5-syn-head">
                      <span className="hsk5-lesson-tag">BÀI {pair.lesson}</span>
                      <div className="hsk5-pair-title">
                        <span className="hanzi">{pair.wordA}</span>
                        <span className="hsk5-pair-dash">—</span>
                        <span className="hanzi">{pair.wordB}</span>
                      </div>
                      <div className="hsk5-pair-audio">
                        <button
                          type="button"
                          className="hsk5-audio-btn"
                          onClick={() => speakChinese(pair.wordA, speechRate)}
                          aria-label={`Nghe ${pair.wordA}`}
                        >
                          <Volume2 size={14} /> {pair.wordA}
                        </button>
                        <button
                          type="button"
                          className="hsk5-audio-btn"
                          onClick={() => speakChinese(pair.wordB, speechRate)}
                          aria-label={`Nghe ${pair.wordB}`}
                        >
                          <Volume2 size={14} /> {pair.wordB}
                        </button>
                      </div>
                    </div>

                    <p className="hsk5-common-vi">
                      <strong>Điểm chung:</strong> {pair.commonVi}
                    </p>

                    <div className="hsk5-compare-grid">
                      <div className="hsk5-compare-col">
                        <div className="hsk5-col-head">
                          <span className="hanzi hsk5-word-badge">{pair.wordA}</span>
                          {showPinyin && <ToneText text={pair.pinyinA} className="hsk5-pinyin-sm" />}
                        </div>
                        <p className="hsk5-col-desc">{pair.diffAVi}</p>
                        <div className="hsk5-example-line">
                          <button
                            type="button"
                            className="hsk5-inline-play"
                            onClick={() => speakChinese(pair.exampleA.hanzi, speechRate)}
                            aria-label="Nghe câu ví dụ A"
                          >
                            <Volume2 size={13} />
                          </button>
                          <div>
                            <div className="hanzi">{pair.exampleA.hanzi}</div>
                            {showPinyin && <ToneText text={pair.exampleA.pinyin} className="hsk5-pinyin-xs" />}
                            <div className="hsk5-ex-vi">{pair.exampleA.meaning}</div>
                          </div>
                        </div>
                      </div>

                      <div className="hsk5-compare-col">
                        <div className="hsk5-col-head">
                          <span className="hanzi hsk5-word-badge hsk5-word-badge--b">{pair.wordB}</span>
                          {showPinyin && <ToneText text={pair.pinyinB} className="hsk5-pinyin-sm" />}
                        </div>
                        <p className="hsk5-col-desc">{pair.diffBVi}</p>
                        <div className="hsk5-example-line">
                          <button
                            type="button"
                            className="hsk5-inline-play"
                            onClick={() => speakChinese(pair.exampleB.hanzi, speechRate)}
                            aria-label="Nghe câu ví dụ B"
                          >
                            <Volume2 size={13} />
                          </button>
                          <div>
                            <div className="hanzi">{pair.exampleB.hanzi}</div>
                            {showPinyin && <ToneText text={pair.exampleB.pinyin} className="hsk5-pinyin-xs" />}
                            <div className="hsk5-ex-vi">{pair.exampleB.meaning}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive quick drills */}
                    <div className="hsk5-drills">
                      {pair.drills.map((d, dIdx) => {
                        const key = `${pair.id}-${dIdx}`;
                        const picked = synAnswers[key];
                        const isRight = picked === d.answer;
                        return (
                          <div key={key} className="hsk5-drill-row">
                            <div className="hsk5-drill-sent hanzi">
                              {d.before}{' '}
                              <span className="hsk5-blank">
                                {picked ? (picked === 'A' ? pair.wordA : pair.wordB) : '____'}
                              </span>{' '}
                              {d.after}
                            </div>
                            {showPinyin && <ToneText text={d.pinyin} className="hsk5-pinyin-xs" />}
                            <div className="hsk5-drill-meaning">{d.meaning}</div>
                            <div className="hsk5-drill-btns">
                              {(['A', 'B'] as const).map((choice) => {
                                const label = choice === 'A' ? pair.wordA : pair.wordB;
                                const stateCls =
                                  picked === choice
                                    ? choice === d.answer
                                      ? 'is-correct'
                                      : 'is-wrong'
                                    : picked && choice === d.answer
                                      ? 'is-correct-hint'
                                      : '';
                                return (
                                  <button
                                    key={choice}
                                    type="button"
                                    className={`hsk5-drill-opt hanzi ${stateCls}`}
                                      onClick={() => {
                                        const isCorrect = choice === d.answer;
                                        const firstAttempt = !synAnswers[key];
                                        setSynAnswers((prev) => ({ ...prev, [key]: choice }));
                                        if (soundFx) playChime(isCorrect ? 'correct' : 'wrong');
                                        if (firstAttempt) onSynonymAnswered?.(isCorrect);
                                        if (!isCorrect && onRecordMistake) {
                                          const correctWord = d.answer === 'A' ? pair.wordA : pair.wordB;
                                          const wrongWord = choice === 'A' ? pair.wordA : pair.wordB;
                                          onRecordMistake({
                                            id: `h5syn-${pair.id}-${dIdx}`,
                                            source: 'hsk5-synonym',
                                            prompt: `Phân biệt ${pair.wordA} / ${pair.wordB}: ${d.before} ___ ${d.after}`,
                                            hanzi: `${d.before}${correctWord}${d.after}`,
                                            pinyin: d.pinyin,
                                            wrongChoice: wrongWord,
                                            correctChoice: correctWord,
                                            explainVi: d.explainVi,
                                            vocabId: HANZI_TO_VOCAB_ID.get(correctWord),
                                          });
                                        }
                                      }}
                                  >
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                            {picked && (
                              <div className={`hsk5-drill-feedback ${isRight ? 'is-ok' : 'is-bad'}`}>
                                {isRight ? 'Chính xác! ' : 'Chưa đúng. '}
                                {d.explainVi}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* ============ TAB 2: WRITING & ESSAY STUDIO ============ */}
          {tab === 'writing' && (
            <Hsk5WritingStudio
              childName={childName}
              showPinyin={showPinyin}
              speechRate={speechRate}
              soundFx={soundFx}
              onEssayGraded={(xp, coins, score, topicTitle) =>
                onEssayGraded?.(xp, coins, score, topicTitle)
              }
              onHanziDone={(char) => onHanziDone?.(char)}
            />
          )}

          {/* ============ TAB 3: READING COMPREHENSION STUDIO ============ */}
          {tab === 'reading' && (
            <Hsk5ReadingStudio
              showPinyin={showPinyin}
              speechRate={speechRate}
              soundFx={soundFx}
              readHsk5Ids={readHsk5Ids}
              onSaveWordToReview={onSaveWordToReview}
              onCompleteReading={(readingId, score, total, titleVi) =>
                onCompleteReading?.(readingId, score, total, titleVi)
              }
              onReadingMistake={(entry) =>
                onRecordMistake?.({
                  ...entry,
                  source: 'hsk5-reading',
                })
              }
            />
          )}

          {/* ============ TAB 4: LISTENING DICTATION STUDIO ============ */}
          {tab === 'dictation' && (
            <Hsk5DictationStudio
              showPinyin={showPinyin}
              soundFx={soundFx}
              onDictationCompleted={(xp, coins, accuracy, itemId) =>
                onDictationCompleted?.(xp, coins, accuracy, itemId)
              }
              onDictationMistake={(entry) =>
                onRecordMistake?.({
                  ...entry,
                  source: 'hsk5-dictation',
                })
              }
            />
          )}

          {/* ============ TAB 5: OFFICIAL HSK5 MOCK EXAMS ============ */}
          {tab === 'exams' && (
            <div className="hsk5-exams-pane">
              {!activeExam ? (
                <div className="hsk5-exam-grid">
                  {HSK5_MOCK_EXAMS.map((exam) => (
                    <article key={exam.id} className="hsk5-exam-card">
                      <div className="hsk5-exam-meta">
                        <span className="hsk5-lesson-tag">HSK 5 CHUẨN · 12 CÂU</span>
                        <span className="hsk5-exam-xp">+{exam.xpReward} XP</span>
                      </div>
                      <h3 className="hsk5-exam-title">{exam.title}</h3>
                      <p className="hsk5-exam-sub">{exam.subtitle}</p>
                      <div className="hsk5-exam-breakdown">
                        <span>Nghe hiểu: 4 câu</span>
                        <span>Đọc hiểu &amp; Phân biệt từ: 4 câu</span>
                        <span>Sắp xếp câu viết: 4 câu</span>
                      </div>
                      <button
                        type="button"
                        className="hsk5-primary-btn"
                        onClick={() => startExam(exam)}
                      >
                        <Trophy size={16} /> Bắt đầu làm đề ({exam.durationMin} phút)
                      </button>
                    </article>
                  ))}
                </div>
              ) : examSubmitted ? (
                <div className="hsk5-result-panel">
                  <div className="hsk5-result-hero">
                    <Award size={44} color="#E8C468" />
                    <h3>
                      {examScore.pct >= 80
                        ? 'Xuất sắc! Chuẩn năng lực HSK 5'
                        : examScore.pct >= 60
                          ? 'Khá vững! Ôn thêm vài câu nữa'
                          : 'Khởi động tốt! Xem lại giải thích nhé'}
                    </h3>
                    <div className="hsk5-result-score">
                      <strong>{examScore.correct}</strong> / {examScore.total} câu đúng ({examScore.pct}%)
                    </div>
                    <div className="hsk5-result-actions">
                      <button type="button" className="hsk5-secondary-btn" onClick={() => startExam(activeExam)}>
                        <RotateCcw size={15} /> Làm lại đề này
                      </button>
                      <button type="button" className="hsk5-primary-btn" onClick={() => setActiveExam(null)}>
                        Chọn đề khác
                      </button>
                    </div>
                  </div>

                  <div className="hsk5-review-list">
                    {activeExam.questions.map((q, idx) => {
                      const ok = isQuestionCorrect(q);
                      return (
                        <div key={q.id} className={`hsk5-review-item ${ok ? 'is-ok' : 'is-bad'}`}>
                          <div className="hsk5-review-head">
                            <span>
                              Câu {idx + 1} · {q.section === 'listening' ? 'Nghe' : q.section === 'reading' ? 'Đọc' : 'Viết'}
                            </span>
                            <strong>{ok ? 'Đúng' : 'Chưa đúng'}</strong>
                          </div>
                          <div className="hsk5-review-prompt">{q.promptVi}</div>
                          <div className="hsk5-review-ans">
                            Đáp án chuẩn:{' '}
                            <span className="hanzi">
                              {q.section === 'writing' ? q.targetSentence : q.options[q.correctIndex]}
                            </span>
                          </div>
                          <div className="hsk5-review-explain">{q.explainVi}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : currentQuestion ? (
                <div className="hsk5-runner">
                  <div className="hsk5-runner-top">
                    <button
                      type="button"
                      className="hsk5-secondary-btn hsk5-secondary-btn--sm"
                      onClick={() => {
                        stopSpeaking();
                        setActiveExam(null);
                      }}
                    >
                      Thoát đề
                    </button>
                    <div className="hsk5-runner-prog">
                      Câu <strong>{qIdx + 1}</strong> / {activeExam.questions.length} ·{' '}
                      <span>{currentQuestion.sourceRef}</span>
                    </div>
                  </div>

                  <div className="hsk5-q-card">
                    <div className="hsk5-q-section">
                      {currentQuestion.section === 'listening'
                        ? 'PHẦN 1 · NGHE HIỂU (HSK5-BT1)'
                        : currentQuestion.section === 'reading'
                          ? 'PHẦN 2 · ĐỌC HIỂU & TỪ VỰNG'
                          : 'PHẦN 3 · VIẾT & SẮP XẾP CÂU'}
                    </div>
                    <h3 className="hsk5-q-prompt">{currentQuestion.promptVi}</h3>

                    {currentQuestion.audioHanzi && (
                      <div className="hsk5-audio-row">
                        <button
                          type="button"
                          className="hsk5-play-lg"
                          onClick={() => speakChinese(currentQuestion.audioHanzi!, speechRate)}
                        >
                          <Volume2 size={18} /> Nghe hội thoại
                        </button>
                        <button
                          type="button"
                          className="hsk5-secondary-btn hsk5-secondary-btn--sm"
                          onClick={() => speakChinese(currentQuestion.audioHanzi!, 0.72)}
                        >
                          Nghe chậm 0.7x
                        </button>
                      </div>
                    )}

                    {currentQuestion.passageHanzi && (
                      <div className="hsk5-passage">
                        <div className="hanzi">{currentQuestion.passageHanzi}</div>
                        {showPinyin && currentQuestion.passagePinyin && (
                          <ToneText text={currentQuestion.passagePinyin} className="hsk5-pinyin-sm" />
                        )}
                      </div>
                    )}

                    {/* MCQ vs Sentence Reordering */}
                    {currentQuestion.section === 'writing' && currentQuestion.tokens ? (
                      (() => {
                        const shuffled = deterministicShuffle(currentQuestion.tokens, currentQuestion.id);
                        const picked = examOrderAnswers[currentQuestion.id] ?? [];
                        return (
                          <div className="hsk5-order-box">
                            <div className="hsk5-order-tray" aria-label="Câu đang xếp">
                              {picked.length === 0 ? (
                                <span className="hsk5-order-placeholder">
                                  Chạm các mảnh từ bên dưới để ghép câu hoàn chỉnh
                                </span>
                              ) : (
                                picked.map((idx, pos) => (
                                  <button
                                    key={`${idx}-${pos}`}
                                    type="button"
                                    className="hsk5-token is-picked hanzi"
                                    onClick={() =>
                                      setExamOrderAnswers((prev) => ({
                                        ...prev,
                                        [currentQuestion.id]: picked.filter((_, p) => p !== pos),
                                      }))
                                    }
                                  >
                                    {shuffled[idx]}
                                  </button>
                                ))
                              )}
                            </div>
                            <div className="hsk5-order-bank">
                              {shuffled.map((tok, i) => {
                                const used = picked.includes(i);
                                return (
                                  <button
                                    key={`${tok}-${i}`}
                                    type="button"
                                    disabled={used}
                                    className={`hsk5-token hanzi ${used ? 'is-used' : ''}`}
                                    onClick={() =>
                                      setExamOrderAnswers((prev) => ({
                                        ...prev,
                                        [currentQuestion.id]: [...picked, i],
                                      }))
                                    }
                                  >
                                    {tok}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="hsk5-mcq-list">
                        {deterministicShuffle(
                          currentQuestion.options.map((_, i) => String(i)),
                          `${currentQuestion.id}-opts`
                        ).map((origStr, posIdx) => {
                          const oIdx = Number(origStr);
                          const opt = currentQuestion.options[oIdx];
                          const selected = examMcqAnswers[currentQuestion.id] === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              className={`hsk5-mcq-opt ${selected ? 'is-selected' : ''}`}
                              onClick={() =>
                                setExamMcqAnswers((prev) => ({
                                  ...prev,
                                  [currentQuestion.id]: oIdx,
                                }))
                              }
                            >
                              <span className="hsk5-mcq-letter">{String.fromCharCode(65 + posIdx)}</span>
                              <span className="hanzi">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="hsk5-runner-nav">
                    <button
                      type="button"
                      className="hsk5-secondary-btn"
                      disabled={qIdx === 0}
                      onClick={() => {
                        stopSpeaking();
                        setQIdx((i) => Math.max(0, i - 1));
                      }}
                    >
                      Câu trước
                    </button>
                    {qIdx < activeExam.questions.length - 1 ? (
                      <button
                        type="button"
                        className="hsk5-primary-btn"
                        onClick={() => {
                          stopSpeaking();
                          setQIdx((i) => i + 1);
                        }}
                      >
                        Câu tiếp theo
                      </button>
                    ) : (
                      <button type="button" className="hsk5-primary-btn" onClick={handleSubmitExam}>
                        <CheckCircle2 size={16} /> Nộp bài &amp; Chấm điểm
                      </button>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* ============ TAB: HSK 5+ HARDCORE CHALLENGE ============ */}
          {tab === 'challenge' && (
            <Hsk5ChallengeStudio
              speechRate={speechRate}
              soundFx={soundFx}
              onCompleteExam={onCompleteExam}
              onRecordMistake={onRecordMistake}
            />
          )}

          {/* ============ TAB 3: 扩展 & 词语搭配 ============ */}
          {tab === 'topics' && (
            <div className="hsk5-topics-pane">
              <div className="hsk5-topic-filter">
                {(
                  [
                    ['all', 'Tất cả'],
                    ['expansion', 'Chủ đề mở rộng (扩展)'],
                    ['collocation', 'Cụm từ cố định (搭配)'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`hsk5-filter-btn ${topicFilter === val ? 'is-active' : ''}`}
                    onClick={() => setTopicFilter(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="hsk5-topic-grid">
                {filteredTopics.map((pack) => (
                  <section key={pack.id} className="hsk5-topic-card">
                    <div className="hsk5-topic-head">
                      <span className="hsk5-lesson-tag">{pack.titleZh}</span>
                      <h3>{pack.titleVi}</h3>
                    </div>
                    <div className="hsk5-term-list">
                      {pack.items.map((item) => {
                        const key = `${pack.id}-${item.hanzi}`;
                        const saved = savedTerms[key];
                        return (
                          <div key={key} className="hsk5-term-row">
                            <button
                              type="button"
                              className="hsk5-inline-play"
                              onClick={() => speakChinese(item.hanzi, speechRate)}
                              aria-label={`Nghe ${item.hanzi}`}
                            >
                              <Volume2 size={14} />
                            </button>
                            <div className="hsk5-term-main">
                              <div className="hsk5-term-zh hanzi">{item.hanzi}</div>
                              {showPinyin && <ToneText text={item.pinyin} className="hsk5-pinyin-xs" />}
                              <div className="hsk5-term-vi">{item.meaning}</div>
                            </div>
                            {(() => {
                              const resolvedId = item.vocabId ?? HANZI_TO_VOCAB_ID.get(item.hanzi);
                              if (!resolvedId) return null;
                              return (
                                <button
                                  type="button"
                                  className={`hsk5-save-btn ${saved ? 'is-saved' : ''}`}
                                  disabled={saved}
                                  onClick={() => {
                                    onSaveWordToReview(resolvedId, item.hanzi);
                                    setSavedTerms((prev) => ({ ...prev, [key]: true }));
                                  }}
                                  aria-label={`Lưu ${item.hanzi} vào Ôn tập`}
                                >
                                  {saved ? <Check size={14} /> : <BookmarkPlus size={14} />}
                                </button>
                              );
                            })()}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
