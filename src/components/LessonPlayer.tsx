import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Turtle,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { VOCAB_MAP } from '../data/vocab';
import type {
  DialogueLine,
  Exercise,
  GrammarBite,
  LessonData,
  SpeechMatchResult,
  UserSettings,
  VocabItem,
} from '../types/learning';
import { pickRandomPraiseVi, playChime, speakChinese, speakVietnamese, stopSpeaking } from '../utils/audio';
import { checkPairMatch, deterministicRotate } from '../utils/hskCurriculumUtils';
import { scorePronunciation, startChineseListening } from '../utils/speech';
import { ChaoMascot } from './ChaoMascot';
import { HanziTracer } from './HanziTracer';
import { ToneText } from './ToneText';

interface LessonPlayerProps {
  lesson: LessonData;
  settings: UserSettings;
  onFinish: (result: {
    lessonId: string;
    score: number;
    stars: number;
    xp: number;
    minutes: number;
    practicedVocabIds: string[];
    mistakeVocabIds: string[];
  }) => void;
  onCorrectAnswerXp?: (xp: number) => void;
  onClose: () => void;
}

type LessonStep =
  | { kind: 'dialogue'; lines: DialogueLine[] }
  | { kind: 'vocab'; item: VocabItem; index: number; total: number }
  | { kind: 'grammar'; grammar: GrammarBite }
  | { kind: 'exercise'; exercise: Exercise };

const SPEAKER_EMOJI: Record<DialogueLine['role'], string> = {
  chao: '🐼',
  kid: '🧒',
  mom: '👩',
  teacher: '👩‍🏫',
  friend: '👦',
};

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function LessonPlayer({
  lesson,
  settings,
  onFinish,
  onCorrectAnswerXp,
  onClose,
}: LessonPlayerProps) {
  const steps = useMemo<LessonStep[]>(() => {
    const list: LessonStep[] = [];
    if (lesson.dialogue?.length) {
      list.push({ kind: 'dialogue', lines: lesson.dialogue });
    }
    const vocabItems = lesson.vocabIds
      .map((id) => VOCAB_MAP[id])
      .filter((v): v is VocabItem => Boolean(v));
    vocabItems.forEach((item, index) => {
      list.push({ kind: 'vocab', item, index, total: vocabItems.length });
    });
    if (lesson.grammar) {
      list.push({ kind: 'grammar', grammar: lesson.grammar });
    }
    lesson.exercises.forEach((exercise) => {
      list.push({ kind: 'exercise', exercise });
    });
    return list;
  }, [lesson]);

  const [stepIdx, setStepIdx] = useState(0);
  const [showPinyin, setShowPinyin] = useState(settings.showPinyinDefault);
  const [peekKeys, setPeekKeys] = useState<Record<string, boolean>>({});
  const [showVi, setShowVi] = useState(settings.showTranslationDefault);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  // Exercise state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [placedTokenIds, setPlacedTokenIds] = useState<number[]>([]);
  const [checked, setChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedbackText, setFeedbackText] = useState('');
  const [correctCount, setCorrectCount] = useState(0);
  const [exerciseAttempts, setExerciseAttempts] = useState(0);
  const [mistakeIds, setMistakeIds] = useState<string[]>([]);
  const [writeDone, setWriteDone] = useState(false);

  // Match-pairs state
  const [selectedLeftPair, setSelectedLeftPair] = useState<string | null>(null);
  const [selectedRightPair, setSelectedRightPair] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongPairFlash, setWrongPairFlash] = useState<{ left: string; right: string } | null>(null);

  // Speech state
  const [listening, setListening] = useState(false);
  const [speechResult, setSpeechResult] = useState<SpeechMatchResult | null>(null);
  const [speechError, setSpeechError] = useState('');
  const sessionRef = useRef<{ stop: () => void } | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  const currentStep = steps[stepIdx];
  const progressPct = finished ? 100 : Math.round(((stepIdx + 1) / steps.length) * 100);

  // Shuffled word bank per word-order step
  const wordBank = useMemo(() => {
    if (currentStep?.kind === 'exercise' && currentStep.exercise.type === 'word-order') {
      const combined = [
        ...currentStep.exercise.tokens,
        ...(currentStep.exercise.distractors ?? []),
      ];
      return shuffle(combined.map((text, id) => ({ id, text })));
    }
    return [];
  }, [currentStep]);

  // Deterministic right-hand shuffle for match-pairs
  const matchPairsRight = useMemo(() => {
    if (currentStep?.kind === 'exercise' && currentStep.exercise.type === 'match-pairs') {
      return deterministicRotate(
        [...currentStep.exercise.pairs].reverse(),
        `${currentStep.exercise.id}-right`
      );
    }
    return [];
  }, [currentStep]);

  // Reset per-step interactive states & auto-read vocab/listening audio
  useEffect(() => {
    setSelectedOption(null);
    setPlacedTokenIds([]);
    setChecked('idle');
    setFeedbackText('');
    setSpeechResult(null);
    setSpeechError('');
    setWriteDone(false);
    setSelectedLeftPair(null);
    setSelectedRightPair(null);
    setMatchedPairIds([]);
    setWrongPairFlash(null);
    setPeekKeys({});
    setActiveLineIdx(null);
    sessionRef.current?.stop();
    setListening(false);

    if (finished || !currentStep) return;
    if (currentStep.kind === 'vocab') {
      const t = window.setTimeout(() => {
        speakChinese(currentStep.item.hanzi, settings.speechRate);
      }, 240);
      return () => window.clearTimeout(t);
    }
    if (currentStep.kind === 'exercise' && currentStep.exercise.type === 'listen-mcq') {
      const audioText = currentStep.exercise.audioHanzi;
      const t = window.setTimeout(() => {
        speakChinese(audioText, settings.speechRate);
      }, 260);
      return () => window.clearTimeout(t);
    }
    return () => stopSpeaking();
  }, [stepIdx, currentStep, finished, settings.speechRate]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      sessionRef.current?.stop();
    };
  }, []);

  const handlePlayAllDialogue = (lines: DialogueLine[]) => {
    stopSpeaking();
    let i = 0;
    const playNext = () => {
      if (i >= lines.length) {
        setActiveLineIdx(null);
        return;
      }
      setActiveLineIdx(i);
      const current = lines[i];
      i += 1;
      speakChinese(current.hanzi, settings.speechRate, () => {
        window.setTimeout(playNext, 350);
      });
    };
    playNext();
  };

  const handleWriteComplete = useCallback(() => {
    if (writeDone) return;
    setWriteDone(true);
    setChecked('correct');
    const praise = `Xuất sắc! ${settings.childName} tô chữ rất khéo tay!`;
    setFeedbackText(`${praise} (+5 XP)`);
    setCorrectCount((c) => c + 1);
    setExerciseAttempts((a) => a + 1);
    onCorrectAnswerXp?.(5);
    playChime('correct', settings.soundFx);
    speakVietnamese(praise);
  }, [writeDone, settings.soundFx, settings.childName, onCorrectAnswerXp]);

  const handleCheckExercise = () => {
    if (!currentStep || currentStep.kind !== 'exercise') return;
    const ex = currentStep.exercise;
    setExerciseAttempts((a) => a + 1);

    if (ex.type === 'listen-mcq' || ex.type === 'read-match' || ex.type === 'fill-blank') {
      if (selectedOption === null) return;
      const ok = selectedOption === ex.correctIndex;
      if (ok) {
        setChecked('correct');
        const praise = pickRandomPraiseVi(settings.childName);
        setFeedbackText(
          ex.type === 'fill-blank' ? `${praise} ${ex.explanationVi} (+5 XP)` : `${praise} (+5 XP)`
        );
        setCorrectCount((c) => c + 1);
        onCorrectAnswerXp?.(5);
        playChime('correct', settings.soundFx);
        speakVietnamese(praise);
      } else {
        setChecked('wrong');
        setFeedbackText(
          ex.type === 'fill-blank'
            ? `Gợi ý: ${ex.explanationVi}`
            : 'Gần đúng rồi! Bé thử nghe/đọc lại nhé.'
        );
        setMistakeIds((m) => [...new Set([...m, ...lesson.vocabIds.slice(0, 1)])]);
        playChime('wrong', settings.soundFx);
      }
      return;
    }

    if (ex.type === 'word-order') {
      const assembled = placedTokenIds
        .map((id) => wordBank.find((w) => w.id === id)?.text ?? '')
        .join('');
      const targetClean = ex.targetHanzi.replace(/[\s，。！？,.!?]/g, '');
      const ok = assembled === targetClean;
      if (ok) {
        setChecked('correct');
        const praise = pickRandomPraiseVi(settings.childName);
        setFeedbackText(`${praise} "${ex.targetHanzi}" (+5 XP)`);
        setCorrectCount((c) => c + 1);
        onCorrectAnswerXp?.(5);
        playChime('correct', settings.soundFx);
        speakVietnamese(praise, () => {
          window.setTimeout(() => speakChinese(ex.targetHanzi, settings.speechRate), 180);
        });
      } else {
        setChecked('wrong');
        setFeedbackText(`Đáp án đúng là: ${ex.targetHanzi}`);
        playChime('wrong', settings.soundFx);
      }
    }
  };

  const evaluatePairAttempt = (
    leftId: string,
    rightId: string,
    pairs: { id: string; hanzi: string }[]
  ) => {
    if (checkPairMatch(leftId, rightId)) {
      const pairObj = pairs.find((p) => p.id === leftId);
      const nextMatched = matchedPairIds.includes(leftId)
        ? matchedPairIds
        : [...matchedPairIds, leftId];
      setMatchedPairIds(nextMatched);
      setSelectedLeftPair(null);
      setSelectedRightPair(null);
      setWrongPairFlash(null);
      playChime('correct', settings.soundFx);
      if (pairObj) speakChinese(pairObj.hanzi, settings.speechRate);

      if (nextMatched.length === pairs.length) {
        setChecked('correct');
        setExerciseAttempts((a) => a + 1);
        setCorrectCount((c) => c + 1);
        onCorrectAnswerXp?.(5);
        const praise = pickRandomPraiseVi(settings.childName);
        setFeedbackText(`${praise} Ghép chính xác cả ${pairs.length} cặp từ! (+5 XP)`);
        speakVietnamese(praise);
      }
    } else {
      setWrongPairFlash({ left: leftId, right: rightId });
      playChime('wrong', settings.soundFx);
      window.setTimeout(() => {
        setWrongPairFlash(null);
        setSelectedLeftPair(null);
        setSelectedRightPair(null);
      }, 420);
    }
  };

  const handleMicToggle = (targetHanzi: string) => {
    if (listening) {
      sessionRef.current?.stop();
      setListening(false);
      return;
    }
    setSpeechError('');
    setSpeechResult(null);
    setListening(true);
    sessionRef.current = startChineseListening({
      onResult: (transcript) => {
        setListening(false);
        const result = scorePronunciation(targetHanzi, transcript);
        setSpeechResult(result);
        setExerciseAttempts((a) => a + 1);
        if (result.score >= 60) {
          setChecked('correct');
          const praise = `${pickRandomPraiseVi(settings.childName)} Điểm phát âm ${result.score} trên 100!`;
          setFeedbackText(`Điểm phát âm: ${result.score}/100! ${settings.childName} giỏi lắm! (+5 XP)`);
          setCorrectCount((c) => c + 1);
          onCorrectAnswerXp?.(5);
          playChime('correct', settings.soundFx);
          speakVietnamese(praise);
        } else {
          setChecked('wrong');
          setFeedbackText(`Điểm ${result.score}/100 — Bé nghe mẫu rồi đọc chậm lại nhé!`);
          playChime('wrong', settings.soundFx);
        }
      },
      onError: (msg) => {
        setListening(false);
        setSpeechError(msg);
      },
      onEnd: () => {
        setListening(false);
      },
    });
  };

  const handleSelfPassSpeak = () => {
    setExerciseAttempts((a) => a + 1);
    setCorrectCount((c) => c + 1);
    onCorrectAnswerXp?.(5);
    setChecked('correct');
    const praise = `Tốt lắm ${settings.childName} ơi! Con tự tin đọc to giỏi quá!`;
    setFeedbackText(`${praise} (+5 XP)`);
    playChime('correct', settings.soundFx);
    speakVietnamese(praise);
  };

  const handleNext = () => {
    stopSpeaking();
    playChime('tap', settings.soundFx);
    if (stepIdx < steps.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      setFinished(true);
      playChime('complete', settings.soundFx);
      speakVietnamese(`Chúc mừng ${settings.childName} đã hoàn thành bài học! Tuyệt vời quá!`);
    }
  };

  const handleCompleteLesson = () => {
    const totalGradable = Math.max(1, lesson.exercises.length);
    const score = Math.min(100, Math.round((correctCount / totalGradable) * 100));
    const stars = score >= 85 ? 3 : score >= 55 ? 2 : 1;
    const elapsedMin = Math.max(
      1,
      Math.round(((Date.now() - startTimeRef.current) / 60000) * 10) / 10
    );
    onFinish({
      lessonId: lesson.id,
      score,
      stars,
      xp: lesson.xpReward,
      minutes: elapsedMin,
      practicedVocabIds: lesson.vocabIds,
      mistakeVocabIds: mistakeIds,
    });
  };

  if (finished) {
    const totalGradable = Math.max(1, lesson.exercises.length);
    const score = Math.min(100, Math.round((correctCount / totalGradable) * 100));
    const stars = score >= 85 ? 3 : score >= 55 ? 2 : 1;

    return (
      <div className="lesson-overlay" role="dialog" aria-modal="true" aria-label="Hoàn thành bài học">
        <div
          className="lesson-stage"
          style={{ display: 'grid', placeItems: 'center', textAlign: 'center' }}
        >
          <div style={{ maxWidth: 460, width: '100%' }}>
            <ChaoMascot size={142} mood="cheer" />
            <h1 style={{ margin: '12px 0 6px', fontSize: '1.85rem', fontWeight: 800 }}>
              Hoàn thành bài học!
            </h1>
            <p style={{ margin: '0 0 18px', color: 'var(--ink-muted)', fontWeight: 600 }}>
              ChaoBao khen {settings.childName} học thật chăm chỉ!
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 22 }}>
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  size={44}
                  color="#FFB020"
                  fill={s <= stars ? '#FFB020' : '#E2EAF5'}
                />
              ))}
            </div>

            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
              <div className="mini-stat">
                <strong>+{lesson.xpReward}</strong>
                <span>Điểm XP</span>
              </div>
              <div className="mini-stat">
                <strong>{score}%</strong>
                <span>Chính xác</span>
              </div>
              <div className="mini-stat">
                <strong>{lesson.vocabIds.length}</strong>
                <span>Từ đã học</span>
              </div>
            </div>

            <button type="button" className="btn btn-primary btn-lg" onClick={handleCompleteLesson} style={{ width: '100%' }}>
              <Sparkles size={20} /> Nhận sao & Về lộ trình
            </button>
          </div>
        </div>
      </div>
    );
  }

  const needsCheck =
    currentStep.kind === 'exercise' &&
    (currentStep.exercise.type === 'listen-mcq' ||
      currentStep.exercise.type === 'read-match' ||
      currentStep.exercise.type === 'fill-blank' ||
      currentStep.exercise.type === 'word-order');

  const canCheck =
    currentStep.kind === 'exercise' &&
    (((currentStep.exercise.type === 'listen-mcq' ||
      currentStep.exercise.type === 'read-match' ||
      currentStep.exercise.type === 'fill-blank') &&
      selectedOption !== null) ||
      (currentStep.exercise.type === 'word-order' && placedTokenIds.length > 0));

  return (
    <div className="lesson-overlay" role="dialog" aria-modal="true" aria-label={lesson.title}>
      {/* Top Progress Header */}
      <header className="lesson-header">
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={() => {
            stopSpeaking();
            onClose();
          }}
          aria-label="Thoát bài học"
        >
          <X size={24} />
        </button>

        <div className="lesson-header-progress">
          <progress
            className="cb-progress"
            value={progressPct}
            max={100}
            aria-label="Tiến độ bài học"
          />
          <span className="lesson-step-count">
            {stepIdx + 1}/{steps.length}
          </span>
        </div>

        <div className="lesson-toggles">
          <button
            type="button"
            className="toggle-chip"
            aria-pressed={showPinyin}
            onClick={() => setShowPinyin((v) => !v)}
          >
            Pinyin
          </button>
          <button
            type="button"
            className="toggle-chip"
            aria-pressed={showVi}
            onClick={() => setShowVi((v) => !v)}
          >
            Nghĩa
          </button>
        </div>
      </header>

      {/* Main Exercise Stage */}
      <main className="lesson-stage">
        <div className="lesson-stage-inner">
          {/* 1. DIALOGUE */}
          {currentStep.kind === 'dialogue' && (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot size={62} mood="idle" />
                <div>
                  <span className="lesson-step-badge">Ngữ cảnh thực tế</span>
                  <h2 className="lesson-step-title">{lesson.title}</h2>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handlePlayAllDialogue(currentStep.lines)}
                >
                  <Play size={16} fill="currentColor" /> Nghe cả đoạn
                </button>
                <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', alignSelf: 'center', fontWeight: 600 }}>
                  Chạm từng câu để nghe lại nhé!
                </span>
              </div>

              <div className="dialogue-list">
                {currentStep.lines.map((line, i) => {
                  const isRight = line.role === 'kid';
                  return (
                    <div
                      key={i}
                      className={`dialogue-row ${isRight ? 'dialogue-row--right' : ''}`}
                    >
                      <div className="dialogue-avatar" aria-hidden="true">
                        {SPEAKER_EMOJI[line.role]}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLineIdx(i);
                          speakChinese(line.hanzi, settings.speechRate, () =>
                            setActiveLineIdx(null)
                          );
                        }}
                        className={`dialogue-bubble ${isRight ? 'dialogue-bubble--right' : ''} ${activeLineIdx === i ? 'dialogue-bubble--active' : ''}`}
                      >
                        <div className="dialogue-speaker">
                          <span>{line.speaker}</span>
                          <Volume2 size={16} color="var(--brand)" />
                        </div>
                        <div className="dialogue-hanzi hanzi">{line.hanzi}</div>
                        {(showPinyin || peekKeys[`dlg-${i}`]) ? (
                          <div className="dialogue-pinyin">
                            <ToneText text={line.pinyin} />
                          </div>
                        ) : (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPeekKeys((prev) => ({ ...prev, [`dlg-${i}`]: true }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                setPeekKeys((prev) => ({ ...prev, [`dlg-${i}`]: true }));
                              }
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              marginTop: 4,
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              color: 'var(--brand)',
                              background: 'var(--brand-soft)',
                              padding: '2px 8px',
                              borderRadius: 999,
                            }}
                          >
                            <Eye size={12} /> Chạm xem Pinyin
                          </span>
                        )}
                        {showVi && <div className="dialogue-vi">{line.meaning}</div>}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. VOCAB CARD */}
          {currentStep.kind === 'vocab' && (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot size={58} mood="happy" />
                <div>
                  <span className="lesson-step-badge">
                    Từ mới {currentStep.index + 1}/{currentStep.total}
                  </span>
                  <h2 className="lesson-step-title">Nghe và nhớ từ cùng ChaoBao</h2>
                </div>
              </div>

              <div className="vocab-hero-card">
                <div className="vocab-emoji-big" aria-hidden="true">
                  {currentStep.item.emoji}
                </div>
                <div className="vocab-hanzi-big hanzi">{currentStep.item.hanzi}</div>
                {showPinyin && (
                  <div className="vocab-pinyin-big">
                    <ToneText text={currentStep.item.pinyin} />
                  </div>
                )}
                {showVi && <div className="vocab-meaning-big">{currentStep.item.meaning}</div>}

                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 18 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => speakChinese(currentStep.item.hanzi, settings.speechRate)}
                  >
                    <Volume2 size={18} /> Nghe chuẩn
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => speakChinese(currentStep.item.hanzi, 0.65)}
                  >
                    <Turtle size={18} /> Nghe chậm
                  </button>
                </div>

                <div className="vocab-tip-box">💡 Mẹo nhớ: {currentStep.item.tip}</div>

                <div className="vocab-example-box">
                  <div>
                    <div className="hanzi" style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                      {currentStep.item.exampleHanzi}
                    </div>
                    {showPinyin && (
                      <div style={{ fontSize: '0.86rem' }}>
                        <ToneText text={currentStep.item.examplePinyin} />
                      </div>
                    )}
                    {showVi && (
                      <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                        {currentStep.item.exampleMeaning}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-soft btn-icon"
                    onClick={() =>
                      speakChinese(currentStep.item.exampleHanzi, settings.speechRate)
                    }
                    aria-label="Nghe câu ví dụ"
                  >
                    <Volume2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. GRAMMAR BITE */}
          {currentStep.kind === 'grammar' && (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot size={62} mood="thinking" />
                <div>
                  <span className="lesson-step-badge">Bí kíp câu dễ nhớ</span>
                  <h2 className="lesson-step-title">{currentStep.grammar.title}</h2>
                </div>
              </div>

              <div className="card" style={{ padding: 24 }}>
                <div
                  style={{
                    background: 'var(--brand-soft)',
                    border: '2px solid #b5d5ff',
                    borderRadius: 18,
                    padding: '16px 20px',
                    textAlign: 'center',
                    fontSize: '1.3rem',
                    fontWeight: 800,
                    color: 'var(--brand-dark)',
                    marginBottom: 16,
                  }}
                >
                  {currentStep.grammar.pattern}
                </div>
                <p style={{ margin: '0 0 18px', fontSize: '0.98rem', color: 'var(--ink)' }}>
                  {currentStep.grammar.explanation}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {currentStep.grammar.examples.map((ex, i) => (
                    <div key={i} className="vocab-example-box" style={{ marginTop: 0 }}>
                      <div>
                        <div className="hanzi" style={{ fontSize: '1.22rem', fontWeight: 700 }}>
                          {ex.hanzi}
                        </div>
                        {showPinyin && <ToneText text={ex.pinyin} />}
                        <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                          {ex.meaning}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-soft btn-icon"
                        onClick={() => speakChinese(ex.hanzi, settings.speechRate)}
                        aria-label={`Nghe câu ${ex.hanzi}`}
                      >
                        <Volume2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. EXERCISES */}
          {currentStep.kind === 'exercise' && currentStep.exercise.type === 'listen-mcq' && (() => {
            const ex = currentStep.exercise;
            return (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot
                  size={60}
                  mood={checked === 'correct' ? 'cheer' : checked === 'wrong' ? 'encourage' : 'thinking'}
                />
                <div>
                  <span className="lesson-step-badge">Luyện nghe</span>
                  <h2 className="lesson-step-title">{ex.promptVi}</h2>
                </div>
              </div>

              <div className="quiz-audio-banner">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => speakChinese(ex.audioHanzi, settings.speechRate)}
                >
                  <Volume2 size={24} /> Nghe lại
                </button>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => speakChinese(ex.audioHanzi, 0.65)}
                >
                  <Turtle size={20} /> Nghe chậm
                </button>
              </div>

              <div className="option-grid">
                {ex.options.map((opt, idx) => {
                  const isSel = selectedOption === idx;
                  const stateClass =
                    checked !== 'idle' && idx === ex.correctIndex
                      ? 'option-card--correct'
                      : checked === 'wrong' && isSel
                        ? 'option-card--wrong'
                        : isSel
                          ? 'option-card--selected'
                          : '';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checked !== 'idle'}
                      className={`option-card ${stateClass}`}
                      onClick={() => {
                        setSelectedOption(idx);
                        speakChinese(opt.hanzi, settings.speechRate);
                      }}
                    >
                      {opt.emoji && <span style={{ fontSize: '2rem' }}>{opt.emoji}</span>}
                      <span className="hanzi" style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                        {opt.hanzi}
                      </span>
                      {showPinyin && <ToneText text={opt.pinyin} />}
                      {showVi && (
                        <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                          {opt.meaning}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            );
          })()}

          {currentStep.kind === 'exercise' && currentStep.exercise.type === 'read-match' && (() => {
            const ex = currentStep.exercise;
            return (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot
                  size={60}
                  mood={checked === 'correct' ? 'cheer' : checked === 'wrong' ? 'encourage' : 'thinking'}
                />
                <div>
                  <span className="lesson-step-badge">Đọc hiểu</span>
                  <h2 className="lesson-step-title">{ex.promptVi}</h2>
                </div>
              </div>

              <div className="quiz-audio-banner" style={{ flexDirection: 'column', gap: 6 }}>
                <div className="hanzi" style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1.1 }}>
                  {ex.hanzi}
                </div>
                {(showPinyin || peekKeys['read-match']) ? (
                  <div style={{ fontSize: '1.22rem' }}>
                    <ToneText text={ex.pinyin} />
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: '0.8rem', color: 'var(--brand)' }}
                    onClick={() => setPeekKeys((prev) => ({ ...prev, 'read-match': true }))}
                  >
                    <Eye size={14} /> Chạm xem Pinyin gợi ý
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ marginTop: 6 }}
                  onClick={() => speakChinese(ex.hanzi, settings.speechRate)}
                >
                  <Volume2 size={16} /> Nghe phát âm
                </button>
              </div>

              <div className="option-grid">
                {ex.options.map((opt, idx) => {
                  const isSel = selectedOption === idx;
                  const stateClass =
                    checked !== 'idle' && idx === ex.correctIndex
                      ? 'option-card--correct'
                      : checked === 'wrong' && isSel
                        ? 'option-card--wrong'
                        : isSel
                          ? 'option-card--selected'
                          : '';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checked !== 'idle'}
                      className={`option-card ${stateClass}`}
                      onClick={() => setSelectedOption(idx)}
                    >
                      {opt.emoji && <span style={{ fontSize: '2rem' }}>{opt.emoji}</span>}
                      <span style={{ fontSize: '1.08rem', fontWeight: 800 }}>{opt.label}</span>
                      {opt.sub && (
                        <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                          {opt.sub}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            );
          })()}

          {currentStep.kind === 'exercise' && currentStep.exercise.type === 'word-order' && (() => {
            const ex = currentStep.exercise;
            return (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot
                  size={60}
                  mood={checked === 'correct' ? 'cheer' : checked === 'wrong' ? 'encourage' : 'thinking'}
                />
                <div>
                  <span className="lesson-step-badge">Ghép câu</span>
                  <h2 className="lesson-step-title">{ex.promptVi}</h2>
                </div>
              </div>

              <div style={{ textAlign: 'center', marginBottom: 14 }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => speakChinese(ex.targetHanzi, settings.speechRate)}
                >
                  <Volume2 size={16} /> Nghe gợi ý
                </button>
                {showPinyin && (
                  <div style={{ marginTop: 8, fontSize: '0.95rem' }}>
                    Gợi ý: <ToneText text={ex.targetPinyin} />
                  </div>
                )}
              </div>

              <div className="word-answer-zone" aria-label="Câu bé đã xếp">
                {placedTokenIds.length === 0 ? (
                  <span style={{ color: 'var(--ink-soft)', fontSize: '0.92rem', fontWeight: 600 }}>
                    Chạm vào các thẻ chữ bên dưới để xếp thành câu nhé...
                  </span>
                ) : (
                  placedTokenIds.map((id) => {
                    const tok = wordBank.find((w) => w.id === id);
                    if (!tok) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={checked !== 'idle'}
                        className="word-chip word-chip--placed"
                        onClick={() =>
                          setPlacedTokenIds((prev) => prev.filter((item) => item !== id))
                        }
                      >
                        {tok.text}
                      </button>
                    );
                  })
                )}
              </div>

              <div className="word-bank">
                {wordBank.map((tok) => {
                  const used = placedTokenIds.includes(tok.id);
                  return (
                    <button
                      key={tok.id}
                      type="button"
                      disabled={used || checked !== 'idle'}
                      className={`word-chip ${used ? 'word-chip--used' : ''}`}
                      onClick={() => {
                        setPlacedTokenIds((prev) => [...prev, tok.id]);
                        speakChinese(tok.text, settings.speechRate);
                      }}
                    >
                      {tok.text}
                    </button>
                  );
                })}
              </div>
            </div>
            );
          })()}

          {currentStep.kind === 'exercise' && currentStep.exercise.type === 'speak' && (() => {
            const ex = currentStep.exercise;
            return (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot
                  size={60}
                  mood={checked === 'correct' ? 'cheer' : listening ? 'happy' : 'idle'}
                />
                <div>
                  <span className="lesson-step-badge">Luyện nói cùng AI Chao</span>
                  <h2 className="lesson-step-title">{ex.promptVi}</h2>
                </div>
              </div>

              <div className="speak-card">
                {speechResult ? (
                  <div className="speak-char-row" aria-label="Kết quả từng chữ Hán">
                    {speechResult.chars.map((c, idx) => (
                      <span
                        key={idx}
                        className={`speak-char-tile ${c.matched ? 'speak-char-tile--ok' : 'speak-char-tile--fix'}`}
                      >
                        {c.char}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="hanzi" style={{ fontSize: 'clamp(2.2rem, 7vw, 3.3rem)', fontWeight: 900 }}>
                    {ex.hanzi}
                  </div>
                )}

                {(showPinyin || peekKeys['speak']) ? (
                  <div style={{ fontSize: '1.22rem', marginBottom: 4 }}>
                    <ToneText text={ex.pinyin} />
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: '0.8rem', color: 'var(--brand)', marginBottom: 4 }}
                    onClick={() => setPeekKeys((prev) => ({ ...prev, speak: true }))}
                  >
                    <Eye size={14} /> Chạm xem Pinyin gợi ý
                  </button>
                )}
                {showVi && (
                  <div style={{ fontSize: '0.96rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                    {ex.meaning}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, margin: '18px 0 22px' }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => speakChinese(ex.hanzi, settings.speechRate)}
                  >
                    <Volume2 size={18} /> Nghe mẫu
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => speakChinese(ex.hanzi, 0.65)}
                  >
                    <Turtle size={18} /> Nghe chậm
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    className={`mic-btn ${listening ? 'mic-btn--listening' : ''}`}
                    onClick={() => handleMicToggle(ex.hanzi)}
                    aria-label={listening ? 'Dừng ghi âm' : 'Bấm để đọc tiếng Trung'}
                  >
                    {listening ? <MicOff size={34} /> : <Mic size={34} />}
                  </button>
                  <p style={{ margin: '10px 0 0', fontSize: '0.88rem', fontWeight: 700, color: listening ? 'var(--coral-dark)' : 'var(--ink-muted)' }}>
                    {listening ? 'Đang nghe bé đọc... Bấm lại để dừng' : 'Bấm micro rồi đọc to nhé!'}
                  </p>
                </div>

                {speechResult && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: 12,
                      borderRadius: 14,
                      background: 'var(--surface-soft)',
                      fontSize: '0.88rem',
                    }}
                  >
                    Chao nghe thấy: <strong className="hanzi">{speechResult.transcript || '...'}</strong> · Điểm: <strong>{speechResult.score}/100</strong>
                  </div>
                )}

                {speechError && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: 12,
                      borderRadius: 14,
                      background: 'var(--sun-soft)',
                      color: '#784400',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                    }}
                  >
                    {speechError}
                  </div>
                )}

                {checked === 'idle' && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: 14 }}
                    onClick={handleSelfPassSpeak}
                  >
                    Bé đã đọc to rồi — Tự đánh dấu xong ✓
                  </button>
                )}
              </div>
            </div>
            );
          })()}

          {currentStep.kind === 'exercise' && currentStep.exercise.type === 'write' && (() => {
            const ex = currentStep.exercise;
            return (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot size={58} mood={writeDone ? 'cheer' : 'idle'} />
                <div>
                  <span className="lesson-step-badge">Tập viết chữ Hán</span>
                  <h2 className="lesson-step-title">{ex.promptVi}</h2>
                </div>
              </div>

              <div className="card" style={{ textAlign: 'center', padding: 22 }}>
                <div style={{ marginBottom: 14 }}>
                  <span style={{ fontSize: '1.18rem', fontWeight: 800, marginRight: 10 }}>
                    {ex.meaning}
                  </span>
                  <ToneText text={ex.pinyin} />
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    style={{ marginLeft: 10 }}
                    onClick={() => speakChinese(ex.char, settings.speechRate)}
                  >
                    <Volume2 size={16} /> Nghe
                  </button>
                </div>

                <HanziTracer key={ex.char} char={ex.char} onComplete={handleWriteComplete} />

                <p style={{ margin: '12px 0 0', fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                  💡 {ex.hint}
                </p>
              </div>
            </div>
            );
          })()}

          {currentStep.kind === 'exercise' && currentStep.exercise.type === 'fill-blank' && (() => {
            const ex = currentStep.exercise;
            const chosenHanzi = selectedOption !== null ? ex.options[selectedOption]?.hanzi : '';
            const fullSentence = `${ex.sentenceBefore}${ex.options[ex.correctIndex]?.hanzi ?? ''}${ex.sentenceAfter}`;
            return (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot
                  size={60}
                  mood={checked === 'correct' ? 'cheer' : checked === 'wrong' ? 'encourage' : 'thinking'}
                />
                <div>
                  <span className="lesson-step-badge">Điền từ vào câu · HSK</span>
                  <h2 className="lesson-step-title">{ex.promptVi}</h2>
                </div>
              </div>

              <div className="quiz-audio-banner" style={{ flexDirection: 'column', gap: 10 }}>
                <div className="hanzi fill-blank-sentence">
                  <span>{ex.sentenceBefore}</span>
                  <span
                    className={`fill-blank-slot ${chosenHanzi ? 'is-filled' : ''} ${
                      checked === 'correct' ? 'is-correct' : checked === 'wrong' ? 'is-wrong' : ''
                    }`}
                  >
                    {chosenHanzi || '______'}
                  </span>
                  <span>{ex.sentenceAfter}</span>
                </div>

                {(showPinyin || peekKeys['fill-blank']) ? (
                  <div style={{ fontSize: '1rem' }}>
                    <ToneText text={ex.sentencePinyin} />
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: '0.82rem', color: 'var(--brand)' }}
                    onClick={() => setPeekKeys((prev) => ({ ...prev, 'fill-blank': true }))}
                  >
                    <Eye size={14} /> Xem Pinyin gợi ý
                  </button>
                )}

                {showVi && (
                  <div style={{ fontSize: '0.92rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                    {ex.sentenceMeaning}
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => speakChinese(fullSentence, settings.speechRate)}
                >
                  <Volume2 size={16} /> Nghe câu mẫu
                </button>
              </div>

              <div className="option-grid">
                {ex.options.map((opt, idx) => {
                  const isSel = selectedOption === idx;
                  const stateClass =
                    checked !== 'idle' && idx === ex.correctIndex
                      ? 'option-card--correct'
                      : checked === 'wrong' && isSel
                        ? 'option-card--wrong'
                        : isSel
                          ? 'option-card--selected'
                          : '';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checked !== 'idle'}
                      className={`option-card ${stateClass}`}
                      onClick={() => {
                        setSelectedOption(idx);
                        speakChinese(opt.hanzi, settings.speechRate);
                      }}
                    >
                      <span className="hanzi" style={{ fontSize: '1.55rem', fontWeight: 800 }}>
                        {opt.hanzi}
                      </span>
                      {showPinyin && <ToneText text={opt.pinyin} />}
                      {showVi && (
                        <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                          {opt.meaning}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            );
          })()}

          {currentStep.kind === 'exercise' && currentStep.exercise.type === 'match-pairs' && (() => {
            const ex = currentStep.exercise;
            return (
            <div>
              <div className="lesson-step-heading">
                <ChaoMascot
                  size={60}
                  mood={checked === 'correct' ? 'cheer' : wrongPairFlash ? 'encourage' : 'happy'}
                />
                <div>
                  <span className="lesson-step-badge">Ghép cặp từ nhanh</span>
                  <h2 className="lesson-step-title">{ex.promptVi}</h2>
                </div>
              </div>

              <div className="match-pairs-board">
                <div className="match-pairs-col" aria-label="Cột chữ Hán">
                  {ex.pairs.map((p) => {
                    const isMatched = matchedPairIds.includes(p.id);
                    const isSelected = selectedLeftPair === p.id;
                    const isWrong = wrongPairFlash?.left === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={isMatched}
                        className={`pair-tile ${isMatched ? 'pair-tile--matched' : ''} ${
                          isSelected ? 'pair-tile--selected' : ''
                        } ${isWrong ? 'pair-tile--wrong' : ''}`}
                        onClick={() => {
                          speakChinese(p.hanzi, settings.speechRate);
                          if (selectedRightPair) {
                            evaluatePairAttempt(p.id, selectedRightPair, ex.pairs);
                          } else {
                            setSelectedLeftPair(p.id);
                          }
                        }}
                      >
                        <span className="hanzi" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                          {p.hanzi}
                        </span>
                        {showPinyin && (
                          <span style={{ fontSize: '0.82rem' }}>
                            <ToneText text={p.pinyin} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="match-pairs-col" aria-label="Cột nghĩa tiếng Việt">
                  {matchPairsRight.map((p) => {
                    const isMatched = matchedPairIds.includes(p.id);
                    const isSelected = selectedRightPair === p.id;
                    const isWrong = wrongPairFlash?.right === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={isMatched}
                        className={`pair-tile ${isMatched ? 'pair-tile--matched' : ''} ${
                          isSelected ? 'pair-tile--selected' : ''
                        } ${isWrong ? 'pair-tile--wrong' : ''}`}
                        onClick={() => {
                          if (selectedLeftPair) {
                            evaluatePairAttempt(selectedLeftPair, p.id, ex.pairs);
                          } else {
                            setSelectedRightPair(p.id);
                          }
                        }}
                      >
                        <span style={{ fontSize: '0.98rem', fontWeight: 700 }}>{p.meaning}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            );
          })()}
        </div>
      </main>

      {/* Bottom Action Bar */}
      <footer
        className={`lesson-footer ${checked === 'correct' ? 'lesson-footer--correct' : checked === 'wrong' ? 'lesson-footer--wrong' : ''}`}
      >
        <div className="lesson-footer-inner">
          <div className="feedback-msg">
            {checked === 'correct' && (
              <>
                <CheckCircle2 size={24} color="var(--jade-dark)" />
                <span style={{ color: 'var(--jade-dark)' }}>{feedbackText}</span>
              </>
            )}
            {checked === 'wrong' && (
              <>
                <XCircle size={24} color="var(--coral-dark)" />
                <span style={{ color: 'var(--coral-dark)' }}>{feedbackText}</span>
              </>
            )}
            {checked === 'idle' && exerciseAttempts >= 0 && (
              <span style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
                {currentStep.kind === 'dialogue'
                  ? 'Nghe quen rồi mình chuyển sang học từ mới nhé'
                  : currentStep.kind === 'vocab'
                    ? 'Nhấn nghe lại bao nhiêu lần cũng được!'
                    : currentStep.kind === 'grammar'
                      ? 'Dễ nhớ lắm phải không bé?'
                      : currentStep.kind === 'exercise' && currentStep.exercise.type === 'match-pairs'
                        ? `Đã ghép ${matchedPairIds.length}/${currentStep.exercise.pairs.length} cặp — chạm 1 từ Hán và nghĩa tương ứng!`
                        : ''}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
            {checked === 'wrong' && (
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => {
                  setChecked('idle');
                  setSelectedOption(null);
                  setPlacedTokenIds([]);
                  setFeedbackText('');
                }}
              >
                <RotateCcw size={18} /> Thử lại
              </button>
            )}

            {needsCheck && checked === 'idle' ? (
              <button
                type="button"
                className="btn btn-jade btn-lg"
                disabled={!canCheck}
                onClick={handleCheckExercise}
              >
                Kiểm tra
              </button>
            ) : (
              <button
                type="button"
                className={`btn btn-lg ${checked === 'correct' ? 'btn-jade' : checked === 'wrong' ? 'btn-coral' : 'btn-primary'}`}
                disabled={
                  currentStep.kind === 'exercise' &&
                  currentStep.exercise.type === 'match-pairs' &&
                  checked !== 'correct'
                }
                onClick={handleNext}
              >
                {stepIdx === steps.length - 1 ? 'Hoàn thành' : 'Tiếp tục'}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
