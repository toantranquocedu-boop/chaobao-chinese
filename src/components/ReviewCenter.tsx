import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  Check,
  Clock,
  Headphones,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { HSK23_MASTER_VOCAB } from '../data/hsk23MasterPack';
import { HSK23_STANDARD_VOCAB } from '../data/hsk23StandardPack';
import { VOCAB_LIST, VOCAB_MAP } from '../data/vocab';
import type { UserProgress, VocabItem } from '../types/learning';
import { playChime, speakChinese } from '../utils/audio';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';

interface ReviewCenterProps {
  progress: UserProgress;
  onRateCard: (vocabId: string, quality: 'again' | 'good' | 'easy') => void;
  onEarnXp: (xp: number) => void;
  onStartQuickLesson: () => void;
}

type ReviewTab = 'reflex' | 'listening' | 'mistakes' | 'cards' | 'all';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildListenPool(): VocabItem[] {
  const hsk23Ids = new Set([
    ...HSK23_MASTER_VOCAB.map((v) => v.id),
    ...HSK23_STANDARD_VOCAB.map((v) => v.id),
  ]);
  const preferred = VOCAB_LIST.filter((v) => hsk23Ids.has(v.id));
  const rest = VOCAB_LIST.filter((v) => !hsk23Ids.has(v.id)).slice(0, 48);
  return [...preferred, ...rest];
}

const MATCH_ROUND_SECONDS = 60;
const LISTEN_TOTAL_QUESTIONS = 8;
const LISTEN_QUESTION_SECONDS = 12;

export function ReviewCenter({
  progress,
  onRateCard,
  onEarnXp,
  onStartQuickLesson,
}: ReviewCenterProps) {
  const [tab, setTab] = useState<ReviewTab>('reflex');
  const [flipped, setFlipped] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [sessionDone, setSessionDone] = useState(false);
  const [nowTs] = useState(() => Date.now());

  const hskPool = useMemo(() => buildListenPool(), []);

  // ========================================================================
  // TAB 1: TIMED REFLEX MATCHING MINI-GAME ("Ghép từ siêu tốc" · 60s)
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
    const picked = shuffleArray(hskPool).slice(0, 5);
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
  // TAB 2: AUDIO-FIRST RAPID LISTENING SPRINT ("Nghe nhanh HSK 2–3")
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

  const startListenSprint = () => {
    const chosen = shuffleArray(hskPool).slice(0, LISTEN_TOTAL_QUESTIONS);
    const qs: ListenQ[] = chosen.map((target) => {
      const distractors = shuffleArray(hskPool.filter((v) => v.id !== target.id)).slice(0, 3);
      return { target, options: shuffleArray([target, ...distractors]) };
    });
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
      playChime('correct', progress.settings.soundFx);
    } else {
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
  // TAB 3: INTERACTIVE MISTAKE QUIZ ("Quiz lỗi sai")
  // ========================================================================
  const mistakeCards = useMemo(
    () =>
      progress.mistakeVocabIds
        .map((id) => VOCAB_MAP[id])
        .filter((v): v is VocabItem => Boolean(v)),
    [progress.mistakeVocabIds]
  );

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
  // TAB 4 & 5: EXISTING SRS FLASHCARDS + VOCAB BROWSER
  // ========================================================================
  const dueCards = useMemo<VocabItem[]>(() => {
    const srsKeys = Object.keys(progress.srs);
    if (srsKeys.length === 0) return VOCAB_LIST.slice(0, 8);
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
      .slice(0, 10)
      .map((entry) => VOCAB_MAP[entry.vocabId])
      .filter((v): v is VocabItem => Boolean(v));
  }, [progress.srs, nowTs]);

  const [cardIdx, setCardIdx] = useState(0);
  const activeCard = dueCards[cardIdx % Math.max(1, dueCards.length)];

  const categories = useMemo(() => {
    const set = new Set<string>(['Tất cả']);
    VOCAB_LIST.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return Array.from(set);
  }, []);

  const filteredVocab = useMemo(
    () =>
      selectedCategory === 'Tất cả'
        ? VOCAB_LIST
        : VOCAB_LIST.filter((v) => v.category === selectedCategory),
    [selectedCategory]
  );

  const masteredCount = Object.values(progress.srs).filter((e) => e.level >= 3).length;
  const learnedCount = Object.keys(progress.srs).length;

  const handleRate = (quality: 'again' | 'good' | 'easy') => {
    if (!activeCard) return;
    onRateCard(activeCard.id, quality);
    playChime(quality === 'again' ? 'tap' : 'correct', progress.settings.soundFx);
    setFlipped(false);
    if (cardIdx + 1 >= dueCards.length) setSessionDone(true);
    else setCardIdx((i) => i + 1);
  };

  const matchEarnedXp = Math.max(10, Math.min(80, Math.round(matchPairsCleared * 5 + matchBestCombo * 3)));

  return (
    <div className="review-lux-shell">
      <div className="section-header">
        <div>
          <div className="boutique-kicker">PHÒNG PHẢN XẠ &amp; ÔN TẬP HSK 2–3</div>
          <h1 className="review-lux-title">Ôn Tập Thông Minh &amp; Mini-Game</h1>
          <p>Ghép từ tính giờ, nghe nhanh âm thanh và sửa lỗi sai để nhận thêm XP đổi quà.</p>
        </div>
        <div className="review-stat-strip">
          <div className="review-stat-box">
            <strong>{learnedCount}</strong>
            <span>Đã học</span>
          </div>
          <div className="review-stat-box is-jade">
            <strong>{masteredCount}</strong>
            <span>Nhớ chắc</span>
          </div>
        </div>
      </div>

      <div className="boutique-cat-bar" role="tablist" aria-label="Chế độ ôn tập">
        <button
          type="button"
          role="tab"
          className="boutique-cat-btn"
          aria-selected={tab === 'reflex'}
          onClick={() => setTab('reflex')}
        >
          <Zap size={14} /> Ghép từ siêu tốc
        </button>
        <button
          type="button"
          role="tab"
          className="boutique-cat-btn"
          aria-selected={tab === 'listening'}
          onClick={() => setTab('listening')}
        >
          <Headphones size={14} /> Nghe nhanh HSK 2–3
        </button>
        <button
          type="button"
          role="tab"
          className="boutique-cat-btn"
          aria-selected={tab === 'mistakes'}
          onClick={() => setTab('mistakes')}
        >
          <Target size={14} /> Quiz lỗi sai ({mistakeCards.length})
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
          Thẻ nhớ ({dueCards.length})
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

      {/* TAB 1: TIMED REFLEX MATCHING MINI-GAME */}
      {tab === 'reflex' && (
        <section className="reflex-panel" role="tabpanel" aria-label="Mini-game ghép từ siêu tốc">
          {!matchRunning && !matchDone && (
            <div className="reflex-intro">
              <div className="reflex-icon-halo">
                <Zap size={32} />
              </div>
              <h2 className="reflex-heading">Ghép Từ Siêu Tốc · 60 Giây</h2>
              <p className="reflex-desc">
                Chạm 1 chữ Hán bên trái rồi chạm nghĩa tiếng Việt bên phải. Ghép liên tiếp để nhân
                Combo x2, x3 và mang về tới <strong>+80 XP</strong> mỗi vòng!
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

      {/* TAB 2: AUDIO-FIRST RAPID LISTENING SPRINT */}
      {tab === 'listening' && (
        <section className="reflex-panel" role="tabpanel" aria-label="Luyện nghe chọn nhanh HSK 2–3">
          {!listenRunning && !listenDone && (
            <div className="reflex-intro">
              <div className="reflex-icon-halo">
                <Headphones size={32} />
              </div>
              <h2 className="reflex-heading">Nghe Nhanh Âm Thanh HSK 2–3</h2>
              <p className="reflex-desc">
                {LISTEN_TOTAL_QUESTIONS} câu liên tiếp · Mỗi câu {LISTEN_QUESTION_SECONDS} giây. Nghe
                giọng đọc tiếng Trung chuẩn rồi chọn đúng từ vựng để nhận thưởng tới{' '}
                <strong>+{LISTEN_TOTAL_QUESTIONS * 8} XP</strong>!
              </p>
              <button type="button" className="lux-gold-cta" onClick={startListenSprint}>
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
                Bé đã nhận ngay <strong>+{Math.max(12, listenScore * 8)} XP</strong> vào ví đổi quà.
              </p>
              <button type="button" className="lux-gold-cta" onClick={startListenSprint}>
                <RotateCcw size={16} /> Luyện thêm lượt mới
              </button>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: INTERACTIVE MISTAKE QUIZ */}
      {tab === 'mistakes' && (
        <section className="reflex-panel" role="tabpanel" aria-label="Quiz ôn từ bé hay làm sai">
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
                Thưởng nóng <strong>+{Math.max(10, mistakeCorrectCount * 6)} XP</strong> cho sự chăm chỉ của bé!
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
                    {mistakeCards.length > 0
                      ? `Bé đang có ${mistakeCards.length} từ cần ôn kỹ`
                      : 'Chưa có lỗi sai nào — Ôn thử bộ từ HSK 2–3 hay nhầm!'}
                  </h2>
                  <p className="mistake-head-sub">
                    Làm Quiz để kiểm tra lại nghĩa, nghe phát âm và tăng bậc trí nhớ SRS.
                  </p>
                </div>
                <button type="button" className="lux-gold-cta" onClick={startMistakeQuiz}>
                  <Target size={15} /> Bắt đầu Quiz lỗi sai
                </button>
              </div>

              {mistakeCards.length > 0 && (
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

      {/* TAB 4: SRS 3D FLASHCARDS */}
      {tab === 'cards' && (
        <div role="tabpanel">
          {sessionDone ? (
            <div className="empty-state">
              <ChaoMascot size={110} mood="cheer" />
              <h2 style={{ margin: '12px 0 6px' }}>Ôn xong đợt thẻ rồi!</h2>
              <p style={{ color: 'var(--ink-muted)', margin: '0 0 18px' }}>
                Hệ thống đã tự lên lịch nhắc bé ôn lại đúng lúc trước khi quên!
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
              <div style={{ textAlign: 'center', marginBottom: 12, fontSize: '0.88rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                Thẻ {cardIdx + 1}/{dueCards.length} · Chạm vào thẻ để lật xem nghĩa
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
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-coral" onClick={() => handleRate('again')}>
                    Chưa nhớ
                  </button>
                  <button type="button" className="btn btn-sun" onClick={() => handleRate('good')}>
                    Hơi nhớ
                  </button>
                  <button type="button" className="btn btn-jade" onClick={() => handleRate('easy')}>
                    Nhớ chắc!
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setFlipped(true)}>
                    Xem nghĩa tiếng Việt
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: ALL VOCAB BROWSER */}
      {tab === 'all' && (
        <div role="tabpanel">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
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

          <div className="option-grid">
            {filteredVocab.map((v) => {
              const srs = progress.srs[v.id];
              return (
                <button
                  key={v.id}
                  type="button"
                  className="card"
                  style={{
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    textAlign: 'left',
                    border: srs && srs.level >= 3 ? '1px solid rgba(52,199,123,0.6)' : undefined,
                  }}
                  onClick={() => speakChinese(v.hanzi, progress.settings.speechRate)}
                >
                  <div>
                    <div className="hanzi" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                      {v.hanzi}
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
        </div>
      )}
    </div>
  );
}
