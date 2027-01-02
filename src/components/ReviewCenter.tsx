import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  CalendarClock,
  Check,
  Clock,
  Headphones,
  Keyboard,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  Waves,
  Zap,
} from 'lucide-react';
import { HSK23_MASTER_VOCAB } from '../data/hsk23MasterPack';
import { HSK23_STANDARD_VOCAB } from '../data/hsk23StandardPack';
import { VOCAB_LIST, VOCAB_MAP, getVocabHskLevel } from '../data/vocab';
import type { UserProgress, VocabItem } from '../types/learning';
import { playChime, speakChinese } from '../utils/audio';
import {
  computeSrsDashboardMetrics,
  getNextIntervalLabel,
  isHsk5Vocab,
} from '../utils/srsAnalytics';
import { ChaoMascot } from './ChaoMascot';
import { AudioDictationPanel, DifficultTonePanel } from './ReviewAudioLabs';
import { ToneText } from './ToneText';
import reviewScene from '../assets/images/hsk5_scene_study.webp';

interface ReviewCenterProps {
  progress: UserProgress;
  onRateCard: (vocabId: string, quality: 'again' | 'good' | 'easy') => void;
  onEarnXp: (xp: number) => void;
  onStartQuickLesson: () => void;
  onResolveExamMistake?: (mistakeId: string) => void;
}

type ReviewTab = 'dictation' | 'tones' | 'cards' | 'mistakes' | 'reflex' | 'listening' | 'all';
type ListenPoolFilter = 'mixed' | 'hsk13' | 'hsk5';
type MistakeSourceFilter = 'all' | 'vocab' | 'hsk5' | 'hsk3' | 'duhoaky';
type VocabMasteryFilter = 'all' | 'new' | 'learning' | 'mastered';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildListenPool(filter: ListenPoolFilter = 'mixed'): VocabItem[] {
  if (filter === 'hsk5') {
    return VOCAB_LIST.filter(isHsk5Vocab);
  }
  const hsk23Ids = new Set([
    ...HSK23_MASTER_VOCAB.map((v) => v.id),
    ...HSK23_STANDARD_VOCAB.map((v) => v.id),
  ]);
  if (filter === 'hsk13') {
    const preferred = VOCAB_LIST.filter((v) => hsk23Ids.has(v.id));
    const rest = VOCAB_LIST.filter((v) => !hsk23Ids.has(v.id) && !isHsk5Vocab(v)).slice(0, 48);
    return [...preferred, ...rest];
  }
  const preferred = VOCAB_LIST.filter((v) => hsk23Ids.has(v.id)).slice(0, 80);
  const hsk5 = VOCAB_LIST.filter(isHsk5Vocab).slice(0, 80);
  return [...preferred, ...hsk5];
}

const MATCH_ROUND_SECONDS = 60;
const LISTEN_TOTAL_QUESTIONS = 8;
const LISTEN_QUESTION_SECONDS = 12;

export function ReviewCenter({
  progress,
  onRateCard,
  onEarnXp,
  onStartQuickLesson,
  onResolveExamMistake,
}: ReviewCenterProps) {
  const [tab, setTab] = useState<ReviewTab>('dictation');
  const [flipped, setFlipped] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [vocabSearch, setVocabSearch] = useState('');
  const [vocabMasteryFilter, setVocabMasteryFilter] = useState<VocabMasteryFilter>('all');
  const [vocabLimit, setVocabLimit] = useState(120);
  const [mistakeFilter, setMistakeFilter] = useState<MistakeSourceFilter>('all');
  const [listenPoolFilter, setListenPoolFilter] = useState<ListenPoolFilter>('mixed');
  const [sessionDone, setSessionDone] = useState(false);
  const [nowTs] = useState(() => Date.now());

  const metrics = useMemo(() => computeSrsDashboardMetrics(progress, nowTs), [progress, nowTs]);
  const hskPool = useMemo(() => buildListenPool(listenPoolFilter), [listenPoolFilter]);
  const reflexPool = useMemo(() => buildListenPool('mixed'), []);
  const maxForecast = useMemo(
    () => Math.max(1, ...metrics.forecast.map((d) => d.count)),
    [metrics.forecast]
  );

  // ========================================================================
  // TIMED REFLEX MATCHING MINI-GAME ("Ghép từ siêu tốc" · 60s)
  // ========================================================================
  const [matchRunning, setMatchRunning] = useState(false);
  const [matchDone, setMatchDone] = useState(false);
  const [matchTimeLeft, setMatchTimeLeft] = useState(MATCH_ROUND_SECONDS);
  const [matchScore, setMatchScore] = useState(0);
  const [matchCombo, setMatchCombo] = useState(0);
  const [matchBestCombo, setMatchBestCombo] = useState(0);
  const [matchPairsCleared, setMatchPairsCleared] = useState(0);
  const [matchBoard, setMatchBoard] = useState<VocabItem[]>([]);
  const [matchRightOrder, setMatchRightOrder] = useState<VocabItem[]>([]);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(() => new Set());
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [wrongPairKey, setWrongPairKey] = useState<string | null>(null);
  const matchRewardedRef = useRef(false);

  const dealMatchBoard = () => {
    const picked = shuffleArray(reflexPool).slice(0, 5);
    setMatchBoard(picked);
    setMatchRightOrder(shuffleArray(picked));
    setMatchedIds(new Set());
    setSelectedLeftId(null);
    setWrongPairKey(null);
  };

  const startMatchGame = () => {
    matchRewardedRef.current = false;
    setMatchScore(0);
    setMatchCombo(0);
    setMatchBestCombo(0);
    setMatchPairsCleared(0);
    setMatchTimeLeft(MATCH_ROUND_SECONDS);
    setMatchDone(false);
    setMatchRunning(true);
    dealMatchBoard();
    playChime('tap', progress.settings.soundFx);
  };

  useEffect(() => {
    if (!matchRunning) return;
    const timer = window.setInterval(() => {
      setMatchTimeLeft((prev) => {
        if (prev <= 1) {
          setMatchRunning(false);
          setMatchDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [matchRunning]);

  useEffect(() => {
    if (matchDone && !matchRewardedRef.current) {
      matchRewardedRef.current = true;
      const earned = Math.max(10, Math.min(80, Math.round(matchPairsCleared * 5 + matchBestCombo * 3)));
      onEarnXp(earned);
      playChime('complete', progress.settings.soundFx);
    }
  }, [matchDone, matchPairsCleared, matchBestCombo, onEarnXp, progress.settings.soundFx]);

  const handleMatchRightClick = (item: VocabItem) => {
    if (!matchRunning || !selectedLeftId || matchedIds.has(item.id)) return;
    if (selectedLeftId === item.id) {
      const nextCombo = matchCombo + 1;
      const bonus = nextCombo >= 3 ? 3 : nextCombo === 2 ? 2 : 1;
      const nextMatched = new Set(matchedIds);
      nextMatched.add(item.id);
      setMatchedIds(nextMatched);
      setMatchCombo(nextCombo);
      setMatchBestCombo((b) => Math.max(b, nextCombo));
      setMatchPairsCleared((c) => c + 1);
      setMatchScore((s) => s + 10 * bonus);
      setSelectedLeftId(null);
      setWrongPairKey(null);
      playChime('correct', progress.settings.soundFx);
      speakChinese(item.hanzi, progress.settings.speechRate);
      if (nextMatched.size === matchBoard.length) {
        window.setTimeout(() => {
          dealMatchBoard();
        }, 320);
      }
    } else {
      setMatchCombo(0);
      setWrongPairKey(item.id);
      playChime('wrong', progress.settings.soundFx);
      window.setTimeout(() => setWrongPairKey(null), 380);
    }
  };

  // ========================================================================
  // AUDIO-FIRST RAPID LISTENING SPRINT ("Nghe nhanh")
  // ========================================================================
  interface ListenQ {
    target: VocabItem;
    options: VocabItem[];
  }
  const [listenQuestions, setListenQuestions] = useState<ListenQ[]>([]);
  const [listenIdx, setListenIdx] = useState(0);
  const [listenTimeLeft, setListenTimeLeft] = useState(LISTEN_QUESTION_SECONDS);
  const [listenRunning, setListenRunning] = useState(false);
  const [listenPickedId, setListenPickedId] = useState<string | null>(null);
  const [listenScore, setListenScore] = useState(0);
  const [listenDone, setListenDone] = useState(false);

  const startListenSprint = (filter: ListenPoolFilter = listenPoolFilter) => {
    const pool = buildListenPool(filter);
    const chosen = shuffleArray(pool).slice(0, LISTEN_TOTAL_QUESTIONS);
    const qs: ListenQ[] = chosen.map((target) => {
      const distractors = shuffleArray(pool.filter((v) => v.id !== target.id)).slice(0, 3);
      return { target, options: shuffleArray([target, ...distractors]) };
    });
    setListenPoolFilter(filter);
    setListenQuestions(qs);
    setListenIdx(0);
    setListenScore(0);
    setListenPickedId(null);
    setListenTimeLeft(LISTEN_QUESTION_SECONDS);
    setListenDone(false);
    setListenRunning(true);
    if (qs[0]) {
      speakChinese(qs[0].target.hanzi, progress.settings.speechRate);
    }
  };

  useEffect(() => {
    if (!listenRunning || listenPickedId !== null || listenDone) return;
    const t = window.setInterval(() => {
      setListenTimeLeft((prev) => {
        if (prev <= 1) {
          setListenPickedId('__timeout__');
          playChime('wrong', progress.settings.soundFx);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [listenRunning, listenPickedId, listenDone, progress.settings.soundFx]);

  const activeListenQ = listenQuestions[listenIdx];

  const handleListenPick = (optId: string) => {
    if (!activeListenQ || listenPickedId !== null) return;
    setListenPickedId(optId);
    if (optId === activeListenQ.target.id) {
      setListenScore((s) => s + 1);
      onRateCard(activeListenQ.target.id, 'good');
      playChime('correct', progress.settings.soundFx);
    } else {
      onRateCard(activeListenQ.target.id, 'again');
      playChime('wrong', progress.settings.soundFx);
    }
  };

  const handleListenNext = () => {
    if (listenIdx + 1 >= listenQuestions.length) {
      setListenDone(true);
      setListenRunning(false);
      const earned = Math.max(12, listenScore * 8);
      onEarnXp(earned);
      playChime('complete', progress.settings.soundFx);
    } else {
      const nextIdx = listenIdx + 1;
      setListenIdx(nextIdx);
      setListenPickedId(null);
      setListenTimeLeft(LISTEN_QUESTION_SECONDS);
      speakChinese(listenQuestions[nextIdx].target.hanzi, progress.settings.speechRate);
    }
  };

  // ========================================================================
  // UNIFIED MISTAKE NOTEBOOK & QUIZ ("Sổ lỗi sai")
  // ========================================================================
  const mistakeCards = useMemo(
    () =>
      progress.mistakeVocabIds
        .map((id) => VOCAB_MAP[id])
        .filter((v): v is VocabItem => Boolean(v)),
    [progress.mistakeVocabIds]
  );
  const examMistakes = useMemo(() => progress.examMistakes ?? [], [progress.examMistakes]);
  const duHoaKyMistakes = useMemo(() => progress.duHoaKyMistakes ?? [], [progress.duHoaKyMistakes]);

  const filteredExamMistakes = useMemo(() => {
    if (mistakeFilter === 'hsk5') return examMistakes.filter((m) => m.source.startsWith('hsk5-'));
    if (mistakeFilter === 'hsk3') return examMistakes.filter((m) => m.source === 'hsk3-mock');
    if (mistakeFilter === 'all') return examMistakes;
    return [];
  }, [examMistakes, mistakeFilter]);

  const showVocabMistakes = mistakeFilter === 'all' || mistakeFilter === 'vocab';
  const showDuHoaKyMistakes = mistakeFilter === 'all' || mistakeFilter === 'duhoaky';

  const [mistakeQuizActive, setMistakeQuizActive] = useState(false);
  const [mistakeQuizQs, setMistakeQuizQs] = useState<ListenQ[]>([]);
  const [mistakeQuizIdx, setMistakeQuizIdx] = useState(0);
  const [mistakePickedId, setMistakePickedId] = useState<string | null>(null);
  const [mistakeCorrectCount, setMistakeCorrectCount] = useState(0);
  const [mistakeQuizDone, setMistakeQuizDone] = useState(false);

  const startMistakeQuiz = () => {
    const source = mistakeCards.length > 0 ? mistakeCards : shuffleArray(hskPool).slice(0, 6);
    const qs: ListenQ[] = source.slice(0, 8).map((target) => {
      const distractors = shuffleArray(VOCAB_LIST.filter((v) => v.id !== target.id)).slice(0, 3);
      return { target, options: shuffleArray([target, ...distractors]) };
    });
    setMistakeQuizQs(qs);
    setMistakeQuizIdx(0);
    setMistakePickedId(null);
    setMistakeCorrectCount(0);
    setMistakeQuizDone(false);
    setMistakeQuizActive(true);
  };

  const activeMistakeQ = mistakeQuizQs[mistakeQuizIdx];

  const handleMistakePick = (optId: string) => {
    if (!activeMistakeQ || mistakePickedId !== null) return;
    setMistakePickedId(optId);
    if (optId === activeMistakeQ.target.id) {
      setMistakeCorrectCount((c) => c + 1);
      onRateCard(activeMistakeQ.target.id, 'easy');
      playChime('correct', progress.settings.soundFx);
    } else {
      onRateCard(activeMistakeQ.target.id, 'again');
      playChime('wrong', progress.settings.soundFx);
    }
  };

  const handleMistakeNext = () => {
    if (mistakeQuizIdx + 1 >= mistakeQuizQs.length) {
      setMistakeQuizDone(true);
      onEarnXp(Math.max(10, mistakeCorrectCount * 6));
      playChime('complete', progress.settings.soundFx);
    } else {
      setMistakeQuizIdx((i) => i + 1);
      setMistakePickedId(null);
    }
  };

  // ========================================================================
  // SRS 3D FLASHCARDS + SEARCHABLE VOCAB BROWSER
  // ========================================================================
  const dueCards = useMemo<VocabItem[]>(() => {
    const srsKeys = Object.keys(progress.srs);
    if (srsKeys.length === 0) return VOCAB_LIST.slice(0, 10);
    const due = srsKeys
      .map((id) => progress.srs[id])
      .filter((entry) => entry.nextReviewAt <= nowTs)
      .sort((a, b) => a.level - b.level || a.nextReviewAt - b.nextReviewAt)
      .map((entry) => VOCAB_MAP[entry.vocabId])
      .filter((v): v is VocabItem => Boolean(v));
    if (due.length > 0) return due;
    return srsKeys
      .map((id) => progress.srs[id])
      .sort((a, b) => a.level - b.level)
      .slice(0, 12)
      .map((entry) => VOCAB_MAP[entry.vocabId])
      .filter((v): v is VocabItem => Boolean(v));
  }, [progress.srs, nowTs]);

  const [cardIdx, setCardIdx] = useState(0);
  const activeCard = dueCards[cardIdx % Math.max(1, dueCards.length)];
  const activeCardLevel = activeCard ? (progress.srs[activeCard.id]?.level ?? 0) : 0;

  const categories = useMemo(() => {
    const set = new Set<string>(['Tất cả']);
    VOCAB_LIST.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return Array.from(set);
  }, []);

  const filteredVocab = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    return VOCAB_LIST.filter((v) => {
      if (selectedCategory !== 'Tất cả' && v.category !== selectedCategory) return false;
      const srs = progress.srs[v.id];
      if (vocabMasteryFilter === 'new' && srs) return false;
      if (vocabMasteryFilter === 'learning' && (!srs || srs.level >= 3)) return false;
      if (vocabMasteryFilter === 'mastered' && (!srs || srs.level < 3)) return false;
      if (q) {
        return (
          v.hanzi.includes(q) ||
          v.pinyin.toLowerCase().includes(q) ||
          v.meaning.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, vocabSearch, vocabMasteryFilter, progress.srs]);

  const handleRate = (quality: 'again' | 'good' | 'easy') => {
    if (!activeCard) return;
    onRateCard(activeCard.id, quality);
    playChime(quality === 'again' ? 'tap' : 'correct', progress.settings.soundFx);
    setFlipped(false);
    if (cardIdx + 1 >= dueCards.length) setSessionDone(true);
    else setCardIdx((i) => i + 1);
  };

  const matchEarnedXp = Math.max(10, Math.min(80, Math.round(matchPairsCleared * 5 + matchBestCombo * 3)));
  const hsk5Pct = metrics.hsk5Total > 0 ? Math.round((metrics.hsk5Learned / metrics.hsk5Total) * 100) : 0;
  const masteryPct = metrics.totalVocab > 0 ? Math.round((metrics.masteredCount / metrics.totalVocab) * 100) : 0;

  return (
    <div className="review-lux-shell srs-dashboard-shell">
      {/* Header */}
      <div
        className="section-header srs-dash-header cb-scenic-hero"
        style={{
          ['--cb-hero-color' as string]: '#0f5c5c',
          ['--cb-hero-img' as string]: `url(${reviewScene})`,
        }}
      >
        <div>
          <div className="cb-scenic-kicker">BẢNG ĐIỀU KHIỂN HỌC TẬP · SRS &amp; HSK 2–5</div>
          <h1 className="review-lux-title">Trung Tâm Ôn Tập Thông Minh</h1>
          <p>
            Cân bằng ghi nhớ dài hạn và ôn thi HSK 2–5: nghe gõ song song, phân biệt thanh điệu khó và theo dõi sổ lỗi sai hợp nhất.
          </p>
        </div>
      </div>

      {/* Top KPI Dashboard Strip */}
      <div className="srs-kpi-grid" role="region" aria-label="Chỉ số tổng quan ôn tập SRS">
        <div className="srs-kpi-card is-gold">
          <div className="srs-kpi-top">
            <span>Cần ôn ngay</span>
            <CalendarClock size={16} />
          </div>
          <strong>{metrics.dueNowCount}</strong>
          <small>
            {metrics.dueNowCount > 0 ? 'Thẻ SRS đến hạn hôm nay' : 'Đã xong lịch ôn hôm nay!'}
          </small>
        </div>

        <div className="srs-kpi-card is-jade">
          <div className="srs-kpi-top">
            <span>Độ bền trí nhớ</span>
            <BarChart3 size={16} />
          </div>
          <strong>{metrics.learnedCount > 0 ? `${metrics.retentionPct}%` : '—'}</strong>
          <small>
            {metrics.learnedCount} / {metrics.totalVocab} từ đã đưa vào SRS
          </small>
        </div>

        <div className="srs-kpi-card">
          <div className="srs-kpi-top">
            <span>Thuộc chắc (L3–L4)</span>
            <Check size={16} />
          </div>
          <strong>{metrics.masteredCount}</strong>
          <div className="srs-kpi-bar">
            <span style={{ width: `${Math.min(100, masteryPct)}%` }} />
          </div>
          <small>{masteryPct}% tổng kho từ vựng</small>
        </div>

        <div className="srs-kpi-card is-brand">
          <div className="srs-kpi-top">
            <span>Phủ từ vựng HSK 5</span>
            <Sparkles size={16} />
          </div>
          <strong>
            {metrics.hsk5Learned}
            <span className="srs-kpi-denom">/{metrics.hsk5Total}</span>
          </strong>
          <div className="srs-kpi-bar is-brand">
            <span style={{ width: `${Math.min(100, hsk5Pct)}%` }} />
          </div>
          <small>{metrics.hsk5Mastered} từ đã thuộc chắc</small>
        </div>
      </div>

      {/* Main 2-Column Learning Dashboard Layout */}
      <div className="srs-dash-layout">
        {/* LEFT COLUMN: Active Practice Modes */}
        <div className="srs-dash-main">
          <div className="boutique-cat-bar srs-mode-tabs" role="tablist" aria-label="Chế độ ôn tập">
            <button
              type="button"
              role="tab"
              className="boutique-cat-btn"
              aria-selected={tab === 'dictation'}
              onClick={() => setTab('dictation')}
            >
              <Keyboard size={14} /> Nghe gõ
            </button>
            <button
              type="button"
              role="tab"
              className="boutique-cat-btn"
              aria-selected={tab === 'tones'}
              onClick={() => setTab('tones')}
            >
              <Waves size={14} /> Thanh điệu khó
            </button>
            <button
              type="button"
              role="tab"
              className="boutique-cat-btn"
              aria-selected={tab === 'cards'}
              onClick={() => {
                setTab('cards');
                setSessionDone(false);
              }}
            >
              Thẻ SRS ({dueCards.length})
            </button>
            <button
              type="button"
              role="tab"
              className="boutique-cat-btn"
              aria-selected={tab === 'mistakes'}
              onClick={() => setTab('mistakes')}
            >
              <Target size={14} /> Sổ lỗi ({metrics.mistakeBreakdown.total})
            </button>
            <button
              type="button"
              role="tab"
              className="boutique-cat-btn"
              aria-selected={tab === 'listening'}
              onClick={() => setTab('listening')}
            >
              <Headphones size={14} /> Nghe nhanh
            </button>
            <button
              type="button"
              role="tab"
              className="boutique-cat-btn"
              aria-selected={tab === 'reflex'}
              onClick={() => setTab('reflex')}
            >
              <Zap size={14} /> Ghép từ
            </button>
            <button
              type="button"
              role="tab"
              className="boutique-cat-btn"
              aria-selected={tab === 'all'}
              onClick={() => setTab('all')}
            >
              <BookMarked size={14} /> Kho từ ({VOCAB_LIST.length})
            </button>
          </div>

          {/* NEW TAB: AUDIO DICTATION & TYPING */}
          {tab === 'dictation' && (
            <AudioDictationPanel
              progress={progress}
              onRateCard={onRateCard}
              onEarnXp={onEarnXp}
            />
          )}

          {/* NEW TAB: DIFFICULT TONE PAIRS & SANDHI */}
          {tab === 'tones' && (
            <DifficultTonePanel progress={progress} onEarnXp={onEarnXp} />
          )}

          {/* TAB: TIMED REFLEX MATCHING MINI-GAME */}
          {tab === 'reflex' && (
            <section className="reflex-panel" role="tabpanel" aria-label="Mini-game ghép từ siêu tốc">
              {!matchRunning && !matchDone && (
                <div className="reflex-intro">
                  <div className="reflex-icon-halo">
                    <Zap size={32} />
                  </div>
                  <h2 className="reflex-heading">Ghép Từ Siêu Tốc · 60 Giây</h2>
                  <p className="reflex-desc">
                    Chạm 1 chữ Hán bên trái rồi chạm nghĩa tiếng Việt bên phải. Ghép liên tiếp để nhân Combo x2, x3 và nhận tới <strong>+80 XP</strong> mỗi vòng!
                  </p>
                  <button type="button" className="lux-gold-cta" onClick={startMatchGame}>
                    <Play size={16} fill="currentColor" /> Bắt đầu 60 giây
                  </button>
                </div>
              )}

              {matchRunning && (
                <div className="reflex-game-area">
                  <div className="reflex-hud">
                    <div className={`reflex-timer ${matchTimeLeft <= 10 ? 'is-urgent' : ''}`}>
                      <Clock size={16} /> {matchTimeLeft}s
                    </div>
                    <div className="reflex-hud-item">
                      <span>Điểm</span>
                      <strong>{matchScore}</strong>
                    </div>
                    <div className="reflex-hud-item">
                      <span>Combo</span>
                      <strong className="is-gold">x{Math.max(1, matchCombo)}</strong>
                    </div>
                    <div className="reflex-hud-item">
                      <span>Đã ghép</span>
                      <strong>{matchPairsCleared} cặp</strong>
                    </div>
                  </div>

                  <div className="reflex-board">
                    <div className="reflex-col">
                      {matchBoard.map((item) => {
                        const isMatched = matchedIds.has(item.id);
                        const isSelected = selectedLeftId === item.id;
                        return (
                          <button
                            key={`l-${item.id}`}
                            type="button"
                            disabled={isMatched}
                            className={`reflex-tile reflex-tile--hanzi ${isSelected ? 'is-selected' : ''} ${isMatched ? 'is-matched' : ''}`}
                            onClick={() => {
                              setSelectedLeftId(item.id);
                              speakChinese(item.hanzi, progress.settings.speechRate);
                            }}
                          >
                            <span className="hanzi">{item.hanzi}</span>
                            <small>{item.pinyin}</small>
                          </button>
                        );
                      })}
                    </div>
                    <div className="reflex-col">
                      {matchRightOrder.map((item) => {
                        const isMatched = matchedIds.has(item.id);
                        const isWrong = wrongPairKey === item.id;
                        return (
                          <button
                            key={`r-${item.id}`}
                            type="button"
                            disabled={isMatched}
                            className={`reflex-tile ${isWrong ? 'is-wrong' : ''} ${isMatched ? 'is-matched' : ''}`}
                            onClick={() => handleMatchRightClick(item)}
                          >
                            <span>{item.meaning}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {matchDone && (
                <div className="reflex-intro">
                  <div className="reflex-icon-halo is-gold">
                    <Trophy size={34} />
                  </div>
                  <h2 className="reflex-heading">Hết giờ! Thành tích cực đỉnh!</h2>
                  <div className="reflex-result-grid">
                    <div>
                      <strong>{matchScore}</strong>
                      <span>Tổng điểm</span>
                    </div>
                    <div>
                      <strong>{matchPairsCleared}</strong>
                      <span>Cặp ghép đúng</span>
                    </div>
                    <div>
                      <strong>x{Math.max(1, matchBestCombo)}</strong>
                      <span>Combo cao nhất</span>
                    </div>
                    <div className="is-gold">
                      <strong>+{matchEarnedXp} XP</strong>
                      <span>Đã cộng vào ví</span>
                    </div>
                  </div>
                  <button type="button" className="lux-gold-cta" onClick={startMatchGame}>
                    <RotateCcw size={16} /> Chơi vòng mới
                  </button>
                </div>
              )}
            </section>
          )}

          {/* TAB: AUDIO-FIRST RAPID LISTENING SPRINT */}
          {tab === 'listening' && (
            <section className="reflex-panel" role="tabpanel" aria-label="Luyện nghe chọn nhanh">
              {!listenRunning && !listenDone && (
                <div className="reflex-intro">
                  <div className="reflex-icon-halo">
                    <Headphones size={32} />
                  </div>
                  <h2 className="reflex-heading">Nghe Nhanh Âm Thanh HSK 1–5</h2>
                  <p className="reflex-desc">
                    {LISTEN_TOTAL_QUESTIONS} câu liên tiếp · Mỗi câu {LISTEN_QUESTION_SECONDS} giây. Nghe giọng đọc tiếng Trung chuẩn rồi chọn đúng từ để tự động cập nhật SRS và nhận thưởng tới <strong>+{LISTEN_TOTAL_QUESTIONS * 8} XP</strong>!
                  </p>

                  <div className="srs-pool-selector" role="group" aria-label="Chọn cấp độ nghe nhanh">
                    {(
                      [
                        ['mixed', 'Hỗn hợp'],
                        ['hsk13', 'HSK 1–3'],
                        ['hsk5', 'HSK 5'],
                      ] as [ListenPoolFilter, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className={`toggle-chip ${listenPoolFilter === key ? 'is-active' : ''}`}
                        aria-pressed={listenPoolFilter === key}
                        onClick={() => setListenPoolFilter(key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <button type="button" className="lux-gold-cta" onClick={() => startListenSprint(listenPoolFilter)}>
                    <Volume2 size={16} /> Bắt đầu luyện nghe
                  </button>
                </div>
              )}

              {listenRunning && activeListenQ && (
                <div className="reflex-game-area">
                  <div className="reflex-hud">
                    <div className={`reflex-timer ${listenTimeLeft <= 4 ? 'is-urgent' : ''}`}>
                      <Clock size={16} /> {listenTimeLeft}s
                    </div>
                    <div className="reflex-hud-item">
                      <span>Câu hỏi</span>
                      <strong>
                        {listenIdx + 1}/{listenQuestions.length}
                      </strong>
                    </div>
                    <div className="reflex-hud-item">
                      <span>Đúng</span>
                      <strong className="is-jade">{listenScore}</strong>
                    </div>
                  </div>

                  <div className="listen-sprint-stage">
                    <button
                      type="button"
                      className="listen-play-orb"
                      onClick={() => speakChinese(activeListenQ.target.hanzi, progress.settings.speechRate)}
                      aria-label="Nghe lại từ tiếng Trung"
                    >
                      <Volume2 size={30} />
                    </button>
                    <div className="listen-sprint-hint">
                      Bấm loa để nghe lại · Chọn đúng chữ Hán và nghĩa
                    </div>
                  </div>

                  <div className="listen-options-grid">
                    {activeListenQ.options.map((opt) => {
                      const isCorrect = listenPickedId !== null && opt.id === activeListenQ.target.id;
                      const isWrong = listenPickedId === opt.id && opt.id !== activeListenQ.target.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={listenPickedId !== null}
                          className={`reflex-opt-card ${isCorrect ? 'is-correct' : isWrong ? 'is-wrong' : ''}`}
                          onClick={() => handleListenPick(opt.id)}
                        >
                          <span className="hanzi reflex-opt-zh">{opt.hanzi}</span>
                          <span className="reflex-opt-vi">{opt.meaning}</span>
                        </button>
                      );
                    })}
                  </div>

                  {listenPickedId !== null && (
                    <div className="reflex-feedback-row">
                      <div className="reflex-feedback-text">
                        {listenPickedId === activeListenQ.target.id
                          ? `Chính xác! ${activeListenQ.target.hanzi} (${activeListenQ.target.pinyin})`
                          : `Đáp án đúng: ${activeListenQ.target.hanzi} (${activeListenQ.target.pinyin}) — ${activeListenQ.target.meaning}`}
                      </div>
                      <button type="button" className="lux-gold-cta" onClick={handleListenNext}>
                        {listenIdx + 1 === listenQuestions.length ? 'Xem tổng kết' : 'Câu tiếp theo'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {listenDone && (
                <div className="reflex-intro">
                  <div className="reflex-icon-halo is-gold">
                    <Trophy size={34} />
                  </div>
                  <h2 className="reflex-heading">
                    Hoàn thành Nghe Nhanh: {listenScore}/{listenQuestions.length} câu đúng!
                  </h2>
                  <p className="reflex-desc">
                    Bạn đã nhận ngay <strong>+{Math.max(12, listenScore * 8)} XP</strong> và đồng bộ lịch nhớ SRS.
                  </p>
                  <button type="button" className="lux-gold-cta" onClick={() => startListenSprint(listenPoolFilter)}>
                    <RotateCcw size={16} /> Luyện thêm lượt mới
                  </button>
                </div>
              )}
            </section>
          )}

          {/* TAB: UNIFIED MISTAKE NOTEBOOK & QUIZ */}
          {tab === 'mistakes' && (
            <section className="reflex-panel" role="tabpanel" aria-label="Sổ lỗi sai hợp nhất">
              {mistakeQuizActive && !mistakeQuizDone && activeMistakeQ ? (
                <div className="reflex-game-area">
                  <div className="reflex-hud">
                    <div className="reflex-hud-item">
                      <span>Câu hỏi</span>
                      <strong>
                        {mistakeQuizIdx + 1}/{mistakeQuizQs.length}
                      </strong>
                    </div>
                    <div className="reflex-hud-item">
                      <span>Đã sửa đúng</span>
                      <strong className="is-jade">{mistakeCorrectCount}</strong>
                    </div>
                  </div>

                  <div className="mistake-quiz-prompt">
                    <div className="hanzi mistake-quiz-zh">{activeMistakeQ.target.hanzi}</div>
                    <div className="mistake-quiz-py">
                      <ToneText text={activeMistakeQ.target.pinyin} />
                    </div>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => speakChinese(activeMistakeQ.target.hanzi, progress.settings.speechRate)}
                    >
                      <Volume2 size={15} /> Nghe phát âm
                    </button>
                  </div>

                  <div className="listen-options-grid">
                    {activeMistakeQ.options.map((opt) => {
                      const isCorrect = mistakePickedId !== null && opt.id === activeMistakeQ.target.id;
                      const isWrong = mistakePickedId === opt.id && opt.id !== activeMistakeQ.target.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={mistakePickedId !== null}
                          className={`reflex-opt-card ${isCorrect ? 'is-correct' : isWrong ? 'is-wrong' : ''}`}
                          onClick={() => handleMistakePick(opt.id)}
                        >
                          <span className="reflex-opt-vi" style={{ fontSize: '0.96rem', fontWeight: 700 }}>
                            {opt.meaning}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {mistakePickedId !== null && (
                    <div className="reflex-feedback-row">
                      <div className="reflex-feedback-text">
                        {mistakePickedId === activeMistakeQ.target.id
                          ? `Tuyệt vời! Từ này đã được nâng bậc nhớ chắc.`
                          : `Ghi nhớ: ${activeMistakeQ.target.hanzi} = ${activeMistakeQ.target.meaning}. ${activeMistakeQ.target.tip}`}
                      </div>
                      <button type="button" className="lux-gold-cta" onClick={handleMistakeNext}>
                        {mistakeQuizIdx + 1 === mistakeQuizQs.length ? 'Hoàn tất' : 'Câu tiếp theo'}
                      </button>
                    </div>
                  )}
                </div>
              ) : mistakeQuizDone ? (
                <div className="reflex-intro">
                  <div className="reflex-icon-halo is-gold">
                    <Check size={34} />
                  </div>
                  <h2 className="reflex-heading">
                    Đã ôn xong {mistakeCorrectCount}/{mistakeQuizQs.length} từ cần củng cố!
                  </h2>
                  <p className="reflex-desc">
                    Thưởng nóng <strong>+{Math.max(10, mistakeCorrectCount * 6)} XP</strong> cho sự kiên trì!
                  </p>
                  <button type="button" className="lux-gold-cta" onClick={startMistakeQuiz}>
                    <RotateCcw size={16} /> Ôn lại vòng mới
                  </button>
                </div>
              ) : (
                <div>
                  <div className="mistake-head-bar">
                    <div>
                      <h2 className="boutique-side-title">
                        {metrics.mistakeBreakdown.total > 0
                          ? `Đang tổng hợp ${metrics.mistakeBreakdown.total} lỗi sai cần củng cố`
                          : 'Chưa có lỗi sai nào — Ôn thử bộ từ hay nhầm!'}
                      </h2>
                      <p className="mistake-head-sub">
                        Hợp nhất từ bài học, Nghe gõ, đề thi thử HSK 5, phân biệt từ, đọc hiểu và hành trình Du lịch.
                      </p>
                    </div>
                    <button type="button" className="lux-gold-cta" onClick={startMistakeQuiz}>
                      <Target size={15} /> Bắt đầu Quiz lỗi sai
                    </button>
                  </div>

                  {/* Mistake source filters */}
                  <div className="srs-pool-selector is-left" role="group" aria-label="Lọc nguồn lỗi sai">
                    {(
                      [
                        ['all', `Tất cả (${metrics.mistakeBreakdown.total})`],
                        ['vocab', `Từ vựng (${metrics.mistakeBreakdown.vocab})`],
                        ['hsk5', `HSK 5 (${metrics.mistakeBreakdown.hsk5})`],
                        ['hsk3', `HSK 2–3 (${metrics.mistakeBreakdown.hsk3})`],
                        ['duhoaky', `Du lịch (${metrics.mistakeBreakdown.duhoaky})`],
                      ] as [MistakeSourceFilter, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className={`toggle-chip ${mistakeFilter === key ? 'is-active' : ''}`}
                        aria-pressed={mistakeFilter === key}
                        onClick={() => setMistakeFilter(key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {filteredExamMistakes.length > 0 && (
                    <div className="exam-mistakes-box" aria-label="Lỗi sai từ đề thi và bài luyện gần đây">
                      <div className="exam-mistakes-head">
                        <strong>Lỗi sai thi thử &amp; phân biệt từ ({filteredExamMistakes.length})</strong>
                        <span>Bấm nghe để nhớ lại cách dùng, chọn “Đã hiểu” khi nắm vững.</span>
                      </div>
                      <div className="exam-mistakes-list">
                        {filteredExamMistakes.map((m) => (
                          <article key={m.id} className="exam-mistake-card">
                            <div className="exam-mistake-top">
                              <span className="exam-mistake-src">
                                {m.source === 'hsk5-synonym'
                                  ? 'Phân biệt từ'
                                  : m.source === 'hsk5-reading'
                                    ? 'Đọc hiểu HSK 5'
                                    : m.source === 'hsk5-dictation'
                                      ? 'Chép chính tả'
                                      : m.source === 'hsk3-mock'
                                        ? 'Thi thử HSK 2–3'
                                        : 'Thi thử HSK 5'}
                                {m.count > 1 ? ` · Sai ${m.count} lần` : ''}
                              </span>
                              <div className="exam-mistake-actions">
                                {m.hanzi && (
                                  <button
                                    type="button"
                                    className="hsk5-inline-play"
                                    onClick={() => speakChinese(m.hanzi!, progress.settings.speechRate)}
                                    aria-label={`Nghe câu mẫu ${m.hanzi}`}
                                  >
                                    <Volume2 size={14} />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="btn btn-soft btn-sm"
                                  onClick={() => onResolveExamMistake?.(m.id)}
                                >
                                  <Check size={14} /> Đã hiểu
                                </button>
                              </div>
                            </div>
                            <div className="exam-mistake-prompt">{m.prompt}</div>
                            {m.hanzi && <div className="hanzi exam-mistake-zh">{m.hanzi}</div>}
                            {progress.settings.showPinyinDefault && m.pinyin && (
                              <ToneText text={m.pinyin} className="hsk5-pinyin-xs" />
                            )}
                            <div className="exam-mistake-diff">
                              <span className="is-wrong">✗ Đã chọn: {m.wrongChoice}</span>
                              <span className="is-correct">✓ Đáp án đúng: {m.correctChoice}</span>
                            </div>
                            <div className="exam-mistake-explain">{m.explainVi}</div>
                          </article>
                        ))}
                      </div>
                    </div>
                  )}

                  {showDuHoaKyMistakes && duHoaKyMistakes.length > 0 && (
                    <div className="exam-mistakes-box" style={{ marginTop: 14 }}>
                      <div className="exam-mistakes-head">
                        <strong>Lỗi sai hành trình Du lịch ({duHoaKyMistakes.length})</strong>
                        <span>Tổng hợp từ các ga và trò chơi 3D.</span>
                      </div>
                      <div className="exam-mistakes-list">
                        {duHoaKyMistakes.slice(0, 12).map((dm) => (
                          <article key={dm.id} className="exam-mistake-card">
                            <div className="exam-mistake-top">
                              <span className="exam-mistake-src">
                                Ga {dm.stationName} · Sai {dm.wrongCount} lần
                              </span>
                              {dm.hanzi && (
                                <button
                                  type="button"
                                  className="hsk5-inline-play"
                                  onClick={() => speakChinese(dm.hanzi!, progress.settings.speechRate)}
                                  aria-label={`Nghe ${dm.hanzi}`}
                                >
                                  <Volume2 size={14} />
                                </button>
                              )}
                            </div>
                            <div className="exam-mistake-prompt">{dm.prompt}</div>
                            {dm.hanzi && <div className="hanzi exam-mistake-zh">{dm.hanzi}</div>}
                            {dm.pinyin && <ToneText text={dm.pinyin} className="hsk5-pinyin-xs" />}
                            <div className="exam-mistake-diff">
                              <span className="is-correct">✓ Đáp án: {dm.answer}</span>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  )}

                  {showVocabMistakes && mistakeCards.length > 0 && (
                    <div className="option-grid" style={{ marginTop: 14 }}>
                      {mistakeCards.map((item) => (
                        <div
                          key={item.id}
                          className="card"
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                        >
                          <div>
                            <div className="hanzi" style={{ fontSize: '1.65rem', fontWeight: 800 }}>
                              {item.hanzi}
                            </div>
                            <ToneText text={item.pinyin} />
                            <div style={{ fontWeight: 700, marginTop: 2 }}>{item.meaning}</div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-soft btn-icon"
                              onClick={() => speakChinese(item.hanzi, progress.settings.speechRate)}
                              aria-label={`Nghe từ ${item.hanzi}`}
                            >
                              <Volume2 size={18} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-jade btn-sm"
                              onClick={() => onRateCard(item.id, 'good')}
                            >
                              Nhớ rồi
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* TAB: SRS 3D FLASHCARDS */}
          {tab === 'cards' && (
            <section className="reflex-panel" role="tabpanel" aria-label="Thẻ nhớ lặp lại ngắt quãng SRS">
              {sessionDone ? (
                <div className="empty-state">
                  <ChaoMascot size={110} mood="cheer" />
                  <h2 style={{ margin: '12px 0 6px' }}>Ôn xong đợt thẻ SRS rồi!</h2>
                  <p style={{ color: 'var(--ink-muted)', margin: '0 0 18px' }}>
                    Hệ thống đã tự xếp lịch nhắc lại theo chu kỳ 1 · 3 · 7 · 14 ngày.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setCardIdx(0);
                        setSessionDone(false);
                        setFlipped(false);
                      }}
                    >
                      <RotateCcw size={18} /> Ôn thêm vòng nữa
                    </button>
                    <button type="button" className="btn btn-soft" onClick={onStartQuickLesson}>
                      <Sparkles size={18} /> Học bài mới
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="srs-card-meta-row">
                    <span>
                      Thẻ {cardIdx + 1}/{dueCards.length} · Chạm thẻ để lật
                    </span>
                    <span className="srs-level-badge">
                      Cấp nhớ L{activeCardLevel} {isHsk5Vocab(activeCard) ? '· HSK 5' : '· HSK 1–3'}
                    </span>
                  </div>

                  <div className="flashcard-scene">
                    <div
                      className={`flashcard-3d ${flipped ? 'is-flipped' : ''}`}
                      role="button"
                      tabIndex={0}
                      aria-label={flipped ? 'Đang xem nghĩa, bấm để quay lại mặt trước' : 'Bấm để lật thẻ xem nghĩa'}
                      onClick={() => setFlipped((f) => !f)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setFlipped((f) => !f);
                        }
                      }}
                    >
                      <div className="flashcard-face">
                        <div className="hanzi" style={{ fontSize: '3.6rem', fontWeight: 900, lineHeight: 1.15 }}>
                          {activeCard.hanzi}
                        </div>
                        {progress.settings.showPinyinDefault && (
                          <div style={{ fontSize: '1.28rem', marginTop: 6 }}>
                            <ToneText text={activeCard.pinyin} />
                          </div>
                        )}
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          style={{ marginTop: 18 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            speakChinese(activeCard.hanzi, progress.settings.speechRate);
                          }}
                        >
                          <Volume2 size={16} /> Nghe phát âm
                        </button>
                      </div>

                      <div className="flashcard-face flashcard-face--back">
                        <div className="hanzi" style={{ fontSize: '2.2rem', fontWeight: 900 }}>
                          {activeCard.hanzi}
                        </div>
                        <div style={{ fontSize: '1.15rem', marginBottom: 6 }}>
                          <ToneText text={activeCard.pinyin} />
                        </div>
                        <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--gold-bright)', marginBottom: 12 }}>
                          {activeCard.meaning}
                        </div>
                        <div className="vocab-tip-box" style={{ marginTop: 0, width: '100%' }}>
                          {activeCard.tip}
                        </div>
                        <div style={{ marginTop: 10, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                          <strong className="hanzi">{activeCard.exampleHanzi}</strong> — {activeCard.exampleMeaning}
                        </div>
                      </div>
                    </div>
                  </div>

                  {flipped ? (
                    <div className="srs-rate-grid">
                      <button type="button" className="btn btn-coral srs-rate-btn" onClick={() => handleRate('again')}>
                        <strong>Chưa nhớ</strong>
                        <small>Ôn lại sau {getNextIntervalLabel(activeCardLevel, 'again')}</small>
                      </button>
                      <button type="button" className="btn btn-sun srs-rate-btn" onClick={() => handleRate('good')}>
                        <strong>Hơi nhớ</strong>
                        <small>Ôn lại sau {getNextIntervalLabel(activeCardLevel, 'good')}</small>
                      </button>
                      <button type="button" className="btn btn-jade srs-rate-btn" onClick={() => handleRate('easy')}>
                        <strong>Nhớ chắc!</strong>
                        <small>Ôn lại sau {getNextIntervalLabel(activeCardLevel, 'easy')}</small>
                      </button>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <button type="button" className="lux-gold-cta" onClick={() => setFlipped(true)}>
                        Xem nghĩa tiếng Việt
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* TAB: SEARCHABLE VOCAB BROWSER */}
          {tab === 'all' && (
            <section className="reflex-panel" role="tabpanel" aria-label="Kho từ vựng toàn bộ">
              <div className="srs-browser-controls">
                <div className="srs-search-box">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Tìm theo chữ Hán, Pinyin hoặc nghĩa tiếng Việt..."
                    value={vocabSearch}
                    onChange={(e) => setVocabSearch(e.target.value)}
                  />
                </div>
                <div className="srs-pool-selector is-left">
                  {(
                    [
                      ['all', 'Tất cả trạng thái'],
                      ['new', 'Chưa học'],
                      ['learning', 'Đang nhớ (L0–L2)'],
                      ['mastered', 'Nhớ chắc (L3–L4)'],
                    ] as [VocabMasteryFilter, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`toggle-chip ${vocabMasteryFilter === key ? 'is-active' : ''}`}
                      aria-pressed={vocabMasteryFilter === key}
                      onClick={() => setVocabMasteryFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="srs-cat-scroll">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className="toggle-chip"
                    aria-pressed={selectedCategory === cat}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="srs-browser-count">
                Hiển thị <strong>{filteredVocab.length}</strong> / {VOCAB_LIST.length} từ vựng
              </div>

              <div className="option-grid">
                {filteredVocab.slice(0, vocabLimit).map((v) => {
                  const srs = progress.srs[v.id];
                  const lvl = getVocabHskLevel(v);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      className="card srs-vocab-row"
                      style={{
                        border: srs && srs.level >= 3 ? '1px solid rgba(52,199,123,0.6)' : undefined,
                      }}
                      onClick={() => speakChinese(v.hanzi, progress.settings.speechRate)}
                    >
                      <div>
                        <div className="srs-vocab-top">
                          <span className="hanzi" style={{ fontSize: '1.42rem', fontWeight: 800 }}>
                            {v.hanzi}
                          </span>
                          {srs && (
                            <span className={`srs-mini-tag ${srs.level >= 3 ? 'is-mastered' : ''}`}>
                              L{srs.level}
                            </span>
                          )}
                          <span className={`srs-mini-tag ${lvl >= 5 ? 'is-hsk5' : ''}`}>HSK{lvl}</span>
                        </div>
                        <div style={{ fontSize: '0.88rem' }}>
                          <ToneText text={v.pinyin} />
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                          {v.meaning}
                        </div>
                      </div>
                      <Volume2 size={18} color="var(--brand)" />
                    </button>
                  );
                })}
              </div>
              {filteredVocab.length > vocabLimit && (
                <div style={{ textAlign: 'center', marginTop: 14 }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => setVocabLimit((n) => n + 120)}
                  >
                    Xem thêm từ vựng ({vocabLimit}/{filteredVocab.length})
                  </button>
                </div>
              )}
            </section>
          )}
        </div>

        {/* RIGHT COLUMN: Sticky Analytics Dashboard Sidebar */}
        <aside className="srs-dash-sidebar" aria-label="Bảng phân tích trí nhớ SRS">
          {/* 1. SRS Level Distribution */}
          <div className="srs-side-card">
            <div className="srs-side-head">
              <h3>Phân bổ cấp nhớ SRS</h3>
              <span>{metrics.learnedCount} từ</span>
            </div>
            <div className="srs-bucket-list">
              {metrics.levelBuckets.map((b) => (
                <div key={b.level} className="srs-bucket-row">
                  <div className="srs-bucket-meta">
                    <strong>{b.label}</strong>
                    <span>
                      {b.count} · {b.intervalLabel}
                    </span>
                  </div>
                  <div className="srs-bucket-track">
                    <span
                      className={`srs-bucket-fill is-l${b.level}`}
                      style={{ width: `${Math.max(b.count > 0 ? 6 : 0, b.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. 7-Day Review Forecast */}
          <div className="srs-side-card">
            <div className="srs-side-head">
              <h3>Dự báo lịch ôn 7 ngày</h3>
              <CalendarClock size={15} />
            </div>
            <div className="srs-forecast-chart" role="img" aria-label="Biểu đồ dự báo số thẻ SRS cần ôn trong 7 ngày tới">
              {metrics.forecast.map((d) => {
                const h = Math.round((d.count / maxForecast) * 100);
                return (
                  <div key={d.dayOffset} className="srs-fc-col">
                    <span className="srs-fc-num">{d.count}</span>
                    <div className="srs-fc-track">
                      <span
                        className={`srs-fc-bar ${d.dayOffset === 0 && d.count > 0 ? 'is-today' : ''}`}
                        style={{ height: `${Math.max(d.count > 0 ? 12 : 4, h)}%` }}
                      />
                    </div>
                    <span className="srs-fc-lbl">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Unified Mistake Breakdown */}
          <div className="srs-side-card">
            <div className="srs-side-head">
              <h3>Nguồn lỗi sai cần sửa</h3>
              <span>{metrics.mistakeBreakdown.total} mục</span>
            </div>
            <div className="srs-mistake-mini-grid">
              <button
                type="button"
                className="srs-mistake-mini"
                onClick={() => {
                  setMistakeFilter('vocab');
                  setTab('mistakes');
                }}
              >
                <strong>{metrics.mistakeBreakdown.vocab}</strong>
                <span>Từ vựng</span>
              </button>
              <button
                type="button"
                className="srs-mistake-mini is-gold"
                onClick={() => {
                  setMistakeFilter('hsk5');
                  setTab('mistakes');
                }}
              >
                <strong>{metrics.mistakeBreakdown.hsk5}</strong>
                <span>HSK 5</span>
              </button>
              <button
                type="button"
                className="srs-mistake-mini"
                onClick={() => {
                  setMistakeFilter('hsk3');
                  setTab('mistakes');
                }}
              >
                <strong>{metrics.mistakeBreakdown.hsk3}</strong>
                <span>HSK 2–3</span>
              </button>
              <button
                type="button"
                className="srs-mistake-mini"
                onClick={() => {
                  setMistakeFilter('duhoaky');
                  setTab('mistakes');
                }}
              >
                <strong>{metrics.mistakeBreakdown.duhoaky}</strong>
                <span>Du lịch</span>
              </button>
            </div>
          </div>

          {/* 4. Quick Session Launchers */}
          <div className="srs-side-card srs-side-actions">
            <div className="srs-side-head">
              <h3>Phiên ôn nhanh 3 phút</h3>
            </div>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setTab('dictation')}>
              <Keyboard size={15} /> Luyện Nghe gõ HSK 5 &amp; cơ bản
            </button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setTab('tones')}>
              <Waves size={15} /> Phân biệt cặp thanh điệu khó
            </button>
            <button
              type="button"
              className="btn btn-jade btn-sm"
              onClick={() => {
                setTab('cards');
                setSessionDone(false);
              }}
            >
              <Check size={15} /> Ôn {dueCards.length} thẻ SRS đến hạn
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
