import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  Headphones,
  Mic,
  Play,
  RotateCcw,
  ShieldCheck,
  Snail,
  Sparkles,
  Square,
  Star,
  Target,
  Timer,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ALL_LESSONS, UNIT_MAP } from '../data/curriculum';
import { DUHOAKY_STATIONS, type DuHoaKyStation, type DuHoaKyTier } from '../data/duHoaKyData';
import { ALL_DUHOAKY_STATIONS, DUHOAKY_POSTCARDS, isStationUnlocked } from '../data/duHoaKyExpansion';
import { computeDuHoaKyBadges, type DuHoaKyBadge } from '../data/duHoaKyRoleplay';
import { DUHOAKY_STATION_LESSONS } from '../data/duHoaKyStationExtras';
import { HSK5_MOCK_EXAMS, type Hsk5MockExam, type Hsk5MockQuestion } from '../data/hsk5MasteryData';
import type { SpeechMatchResult, UserProgress } from '../types/learning';
import { playDuHoaKySfx, speakChinese } from '../utils/audio';
import {
  isSpeechRecognitionSupported,
  scorePronunciation,
  startChineseListening,
  type RecognitionSession,
} from '../utils/speech';
import type { DuHoaKyMissedItem } from './DuHoaKySecretGames';
import { ToneText } from './ToneText';

/* ==================== COLLECTIBLE BADGES ==================== */

function renderBadgeIcon(key: DuHoaKyBadge['iconKey']) {
  switch (key) {
    case 'compass':
      return <Compass size={19} />;
    case 'sparkles':
      return <Sparkles size={19} />;
    case 'flame':
      return <Flame size={19} />;
    case 'star':
      return <Star size={19} />;
    case 'target':
      return <Target size={19} />;
    case 'shield':
      return <ShieldCheck size={19} />;
    case 'award':
      return <Award size={19} />;
    case 'trophy':
      return <Trophy size={19} />;
  }
}

/* ==================== 10-MINUTE DAILY SUGGESTION PLAN ==================== */
interface DailyPlanProps {
  progress: UserProgress;
  nextStation: DuHoaKyStation;
  mistakeCount: number;
  onStartStation: (station: DuHoaKyStation) => void;
  onOpenMistakes: () => void;
  onOpenShadowing: () => void;
  onOpenExam: () => void;
}

export function DuHoaKyDailyPlan({
  progress,
  nextStation,
  mistakeCount,
  onStartStation,
  onOpenMistakes,
  onOpenShadowing,
  onOpenExam,
}: DailyPlanProps) {
  const badges = computeDuHoaKyBadges(progress);
  const earnedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="dhk-daily-strip" aria-label="Gợi ý bài học 10 phút hôm nay">
      <div className="dhk-daily-head">
        <div>
          <span className="dhk-daily-kicker">
            <Clock size={14} /> Lộ trình 10 phút mỗi ngày · Ưu tiên HSK 5
          </span>
          <h3>Gợi ý học nhanh hôm nay</h3>
        </div>
        <div className="dhk-daily-badge-sum">
          <Award size={15} />
          <span><strong>{earnedCount}/{badges.length}</strong> huy hiệu</span>
        </div>
      </div>

      <div className="dhk-daily-grid">
        <button
          type="button"
          className="dhk-daily-step"
          onClick={mistakeCount > 0 ? onOpenMistakes : () => onStartStation(nextStation)}
        >
          <span className="dhk-ds-time">3 phút · Bước 1</span>
          <strong>
            {mistakeCount > 0
              ? `Ôn nhanh ${mistakeCount} từ sai`
              : `Học ga ${nextStation.cityVi}`}
          </strong>
          <small>
            {mistakeCount > 0
              ? 'Xóa sạch câu từng nhầm trước khi qua ga mới'
              : 'Xem 5 từ vựng và hội thoại ngắn tại ga'}
          </small>
        </button>

        <button type="button" className="dhk-daily-step is-speak" onClick={onOpenShadowing}>
          <span className="dhk-ds-time">4 phút · Bước 2</span>
          <strong>Luyện nói Shadowing HSK 5</strong>
          <small>Nghe giọng mẫu và đọc lại có chấm điểm từng chữ</small>
        </button>

        <button type="button" className="dhk-daily-step is-exam" onClick={onOpenExam}>
          <span className="dhk-ds-time">3 phút · Bước 3</span>
          <strong>Sprint thi thử HSK 5 bấm giờ</strong>
          <small>6 câu nhanh phân tích lỗi sai phần Nghe – Đọc</small>
        </button>
      </div>
    </section>
  );
}

/* ==================== SHADOWING SPEAKING COACH ==================== */
interface ShadowingProps {
  tier: DuHoaKyTier;
  showPinyin: boolean;
  soundFx: boolean;
  speechRate: number;
  initialStationId?: string;
  onRecordMistake: (station: DuHoaKyStation, item: DuHoaKyMissedItem) => void;
}

export function DuHoaKyShadowingStudio({
  tier,
  showPinyin,
  soundFx,
  speechRate,
  initialStationId,
  onRecordMistake,
}: ShadowingProps) {
  const [selectedTier, setSelectedTier] = useState<DuHoaKyTier>(tier === 'beginner' ? 'advanced' : tier);
  const [index, setIndex] = useState(() => {
    if (!initialStationId) return 0;
    const found = ALL_DUHOAKY_STATIONS.findIndex((s) => s.id === initialStationId);
    return found >= 0 ? found : 0;
  });
  const [listening, setListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<SpeechMatchResult | null>(null);
  const [scoresMap, setScoresMap] = useState<Record<string, number>>({});
  const recRef = useRef<RecognitionSession | null>(null);

  const items = useMemo(() => {
    const out: {
      id: string;
      station: DuHoaKyStation;
      zh: string;
      pinyin: string;
      vi: string;
      source: string;
    }[] = [];
    for (const st of ALL_DUHOAKY_STATIONS) {
      const lesson = DUHOAKY_STATION_LESSONS[st.id]?.[selectedTier];
      if (lesson && lesson.dialogue[0]) {
        const line = lesson.dialogue[0];
        out.push({
          id: `${st.id}-${selectedTier}-d0`,
          station: st,
          zh: line.zh,
          pinyin: line.pinyin,
          vi: line.vi,
          source: `Hội thoại ga ${st.cityVi}`,
        });
      }
      const card = DUHOAKY_POSTCARDS[st.id];
      if (selectedTier === 'advanced' && card) {
        out.push({
          id: `${st.id}-pc`,
          station: st,
          zh: card.phraseZh,
          pinyin: card.phrasePinyin,
          vi: card.phraseVi,
          source: `Câu bưu thiếp ${st.cityVi}`,
        });
      }
    }
    return out;
  }, [selectedTier]);

  const safeIdx = Math.min(index, Math.max(0, items.length - 1));
  const cur = items[safeIdx];
  const avgScore = useMemo(() => {
    const vals = Object.values(scoresMap);
    if (!vals.length) return 0;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [scoresMap]);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  if (!cur) return null;

  const micSupported = isSpeechRecognitionSupported();

  const handleRecord = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    setErrorMsg('');
    setResult(null);
    setListening(true);
    playDuHoaKySfx('tick', soundFx);

    recRef.current = startChineseListening({
      onResult: (transcript) => {
        const scored = scorePronunciation(cur.zh, transcript);
        setResult(scored);
        setScoresMap((prev) => ({
          ...prev,
          [cur.id]: Math.max(prev[cur.id] ?? 0, scored.score),
        }));
        if (scored.score >= 75) {
          playDuHoaKySfx('combo', soundFx, 3);
        } else {
          playDuHoaKySfx('wrong', soundFx);
          onRecordMistake(cur.station, {
            prompt: `Luyện nói: ${cur.source}`,
            hanzi: cur.zh,
            pinyin: cur.pinyin,
            answer: cur.vi,
          });
        }
      },
      onError: (msg) => setErrorMsg(msg),
      onEnd: () => setListening(false),
    });
  };

  const handleSelfCheck = (score: number) => {
    const chars = Array.from(cur.zh.replace(/[\s，。！？、,.!?；;：:“”"'（）()《》…—-]/g, '')).map(
      (char) => ({ char, matched: score >= 75 })
    );
    setResult({ score, transcript: '(Tự đánh giá)', chars });
    setScoresMap((prev) => ({ ...prev, [cur.id]: Math.max(prev[cur.id] ?? 0, score) }));
    playDuHoaKySfx(score >= 75 ? 'combo' : 'tick', soundFx, score >= 75 ? 2 : 1);
  };

  const jump = (delta: number) => {
    recRef.current?.stop();
    setListening(false);
    setResult(null);
    setErrorMsg('');
    setIndex((i) => (i + delta + items.length) % items.length);
  };

  return (
    <section className="dhk-mastery-card" aria-label="Luyện nói Shadowing có chấm điểm phát âm">
      <div className="dhk-m-head">
        <div>
          <span className="dhk-daily-kicker">
            <Mic size={14} /> Phòng luyện nói Shadowing
          </span>
          <h2>Nghe mẫu &amp; Đọc đuổi chấm điểm từng chữ</h2>
        </div>
        <div className="dhk-m-tier-row">
          {(['beginner', 'intermediate', 'advanced'] as DuHoaKyTier[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`dhk-filter-btn ${selectedTier === t ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedTier(t);
                setIndex(0);
                setResult(null);
                setErrorMsg('');
              }}
            >
              {t === 'beginner' ? 'HSK 1–2' : t === 'intermediate' ? 'HSK 3–4' : 'HSK 5 ★'}
            </button>
          ))}
        </div>
      </div>

      <div className="dhk-shadow-stats">
        <span>Câu <strong>{safeIdx + 1}/{items.length}</strong></span>
        <span>Đã luyện: <strong>{Object.keys(scoresMap).length}</strong> câu</span>
        <span>Điểm TB: <strong>{avgScore}%</strong></span>
      </div>

      <div className="dhk-shadow-stage">
        <div className="dhk-shadow-source">{cur.source}</div>
        <div className="hanzi dhk-shadow-zh">{cur.zh}</div>
        {showPinyin && <ToneText text={cur.pinyin} className="dhk-shadow-py" />}
        <p className="dhk-shadow-vi">{cur.vi}</p>

        <div className="dhk-shadow-actions">
          <button
            type="button"
            className="dhk-secondary-btn"
            onClick={() => speakChinese(cur.zh, speechRate)}
          >
            <Volume2 size={16} /> Nghe mẫu
          </button>
          <button
            type="button"
            className="dhk-secondary-btn"
            onClick={() => speakChinese(cur.zh, Math.max(0.6, speechRate * 0.72))}
          >
            <Snail size={16} /> Đọc chậm
          </button>
          <button
            type="button"
            className={`dhk-primary-btn ${listening ? 'is-recording' : ''}`}
            onClick={handleRecord}
          >
            {listening ? <Square size={15} fill="currentColor" /> : <Mic size={16} />}
            {listening ? 'Đang nghe... bấm dừng' : 'Bấm đọc & chấm điểm'}
          </button>
        </div>

        {!micSupported && (
          <div className="dhk-shadow-note">
            Trình duyệt hiện tại chưa bật nhận diện giọng nói tự động — em có thể nghe mẫu, đọc to rồi tự chấm bên dưới.
          </div>
        )}
        {errorMsg && <div className="dhk-shadow-err">{errorMsg}</div>}

        <div className="dhk-selfcheck-row">
          <span>Tự đọc &amp; tự chấm nhanh:</span>
          <button type="button" className="dhk-mini-btn" onClick={() => handleSelfCheck(60)}>
            Cần luyện thêm
          </button>
          <button type="button" className="dhk-mini-btn" onClick={() => handleSelfCheck(85)}>
            Đọc trôi chảy
          </button>
          <button type="button" className="dhk-mini-btn" onClick={() => handleSelfCheck(100)}>
            Chuẩn tự nhiên
          </button>
        </div>

        {result && (
          <div className={`dhk-shadow-result ${result.score >= 75 ? 'is-good' : 'is-warn'}`}>
            <div className="dhk-sr-top">
              <strong>Điểm phát âm: {result.score}%</strong>
              <span>
                {result.score >= 85
                  ? 'Rất chuẩn xác & tự nhiên!'
                  : result.score >= 65
                    ? 'Khá tốt! Nghe lại các chữ màu cam để đọc tròn hơn.'
                    : 'Hãy bấm Nghe chậm và đọc rõ từng cụm âm nhé!'}
              </span>
            </div>
            <div className="dhk-sr-chars hanzi">
              {result.chars.map((c, ci) => (
                <span key={`${c.char}-${ci}`} className={c.matched ? 'is-hit' : 'is-miss'}>
                  {c.char}
                </span>
              ))}
            </div>
            {result.transcript && (
              <div className="dhk-sr-heard">Hệ thống nghe được: “{result.transcript}”</div>
            )}
          </div>
        )}
      </div>

      <div className="dhk-shadow-nav">
        <button type="button" className="dhk-secondary-btn" onClick={() => jump(-1)}>
          Câu trước
        </button>
        <button type="button" className="dhk-primary-btn" onClick={() => jump(1)}>
          Câu tiếp theo
        </button>
      </div>
    </section>
  );
}

/* ==================== TIMED HSK 5 MOCK EXAM SPRINT ==================== */
interface ExamViewProps {
  soundFx: boolean;
  speechRate: number;
  onRecordMistake: (station: DuHoaKyStation, item: DuHoaKyMissedItem) => void;
}

interface ActiveExamState {
  title: string;
  durationSec: number;
  questions: Hsk5MockQuestion[];
}

export function DuHoaKyHsk5ExamView({ soundFx, speechRate, onRecordMistake }: ExamViewProps) {
  const [active, setActive] = useState<ActiveExamState | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!active || submitted) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, submitted]);

  const startFullExam = (exam: Hsk5MockExam) => {
    setActive({
      title: exam.title,
      durationSec: exam.durationMin * 60,
      questions: exam.questions,
    });
    setQIdx(0);
    setAnswers({});
    setTimeLeft(exam.durationMin * 60);
    setSubmitted(false);
    playDuHoaKySfx('whistle', soundFx);
  };

  const startQuickSprint = () => {
    const firstPool = HSK5_MOCK_EXAMS.flatMap((ex) => ex.questions);
    const listening = firstPool.filter((q) => q.section === 'listening').slice(0, 3);
    const reading = firstPool.filter((q) => q.section !== 'listening').slice(0, 3);
    setActive({
      title: 'Sprint Thi Thử HSK 5 (6 câu · 3 phút)',
      durationSec: 180,
      questions: [...listening, ...reading],
    });
    setQIdx(0);
    setAnswers({});
    setTimeLeft(180);
    setSubmitted(false);
    playDuHoaKySfx('whistle', soundFx);
  };

  const submitExam = () => {
    if (!active || submitted) return;
    setSubmitted(true);
    playDuHoaKySfx('unlock', soundFx);
    const dunhuang = ALL_DUHOAKY_STATIONS[ALL_DUHOAKY_STATIONS.length - 1];
    for (const q of active.questions) {
      if (answers[q.id] !== q.correctIndex) {
        onRecordMistake(dunhuang, {
          prompt: `${q.sourceRef}: ${q.promptVi}`,
          hanzi: q.passageHanzi ?? q.audioHanzi ?? '',
          pinyin: q.passagePinyin,
          answer: q.options[q.correctIndex] ?? '',
        });
      }
    }
  };

  if (!active) {
    return (
      <section className="dhk-mastery-card" aria-label="Thi thử HSK 5 bấm giờ">
        <div className="dhk-m-head">
          <div>
            <span className="dhk-daily-kicker">
              <Timer size={14} /> Phòng thi thử HSK 5 bấm giờ
            </span>
            <h2>Chọn đề luyện tập &amp; Phân tích lỗi sai chi tiết</h2>
          </div>
          <button type="button" className="dhk-primary-btn" onClick={startQuickSprint}>
            <ZapIcon /> Chạy Sprint 3 phút (6 câu)
          </button>
        </div>

        <div className="dhk-exam-grid">
          {HSK5_MOCK_EXAMS.map((exam) => (
            <article key={exam.id} className="dhk-exam-card">
              <div className="dhk-exam-meta">
                <span>{exam.questions.length} câu</span>
                <span>{exam.durationMin} phút</span>
                <span>+{exam.xpReward} XP</span>
              </div>
              <h3>{exam.title}</h3>
              <p>{exam.subtitle}</p>
              <button type="button" className="dhk-secondary-btn" onClick={() => startFullExam(exam)}>
                <Play size={14} fill="currentColor" /> Bắt đầu làm đề
              </button>
            </article>
          ))}
        </div>
      </section>
    );
  }

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');

  if (submitted) {
    const total = active.questions.length;
    const correct = active.questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const pct = Math.round((correct / Math.max(1, total)) * 100);
    const sectionStats: Record<string, { ok: number; all: number }> = {};
    for (const q of active.questions) {
      const k = q.section === 'listening' ? 'Nghe' : q.section === 'reading' ? 'Đọc hiểu' : 'Viết / Ngữ pháp';
      sectionStats[k] = sectionStats[k] ?? { ok: 0, all: 0 };
      sectionStats[k].all += 1;
      if (answers[q.id] === q.correctIndex) sectionStats[k].ok += 1;
    }
    const wrongList = active.questions.filter((q) => answers[q.id] !== q.correctIndex);

    return (
      <section className="dhk-mastery-card" aria-label="Kết quả phân tích đề thi HSK 5">
        <div className="dhk-m-head">
          <div>
            <span className="dhk-daily-kicker">Kết quả &amp; Phân tích lỗi sai</span>
            <h2>
              {correct}/{total} câu đúng ({pct}%) — {pct >= 60 ? 'Đạt chuẩn!' : 'Cần củng cố thêm'}
            </h2>
          </div>
          <div className="dhk-intro-actions">
            <button type="button" className="dhk-primary-btn" onClick={() => setActive(null)}>
              <RotateCcw size={14} /> Chọn đề khác
            </button>
          </div>
        </div>

        <div className="dhk-sec-bars">
          {Object.entries(sectionStats).map(([label, st]) => {
            const p = Math.round((st.ok / Math.max(1, st.all)) * 100);
            return (
              <div key={label} className="dhk-sec-bar-row">
                <div className="dhk-sb-label">
                  <strong>{label}</strong>
                  <span>{st.ok}/{st.all} ({p}%)</span>
                </div>
                <div className="dhk-sb-track">
                  <div className={`dhk-sb-fill ${p >= 70 ? 'is-ok' : 'is-warn'}`} style={{ width: `${p}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {wrongList.length === 0 ? (
          <div className="dhk-empty-note">Xuất sắc! Em không mắc lỗi sai nào trong đề này!</div>
        ) : (
          <div className="dhk-wrong-list">
            <h3>Chi tiết {wrongList.length} câu cần ôn lại (đã tự lưu vào mục Ôn từ sai)</h3>
            {wrongList.map((q) => (
              <div key={q.id} className="dhk-wrong-item">
                <div className="dhk-wi-head">
                  <strong>{q.sourceRef}</strong>
                  <span>{q.promptVi}</span>
                </div>
                {q.passageHanzi && <div className="hanzi dhk-wi-zh">{q.passageHanzi}</div>}
                <div className="dhk-wi-ans">
                  <span className="is-bad">
                    <XCircle size={14} /> Em chọn: {answers[q.id] !== undefined ? q.options[answers[q.id]] : 'Bỏ trống'}
                  </span>
                  <span className="is-ok">
                    <CheckCircle2 size={14} /> Đáp án đúng: {q.options[q.correctIndex]}
                  </span>
                </div>
                <p className="dhk-wi-exp">{q.explainVi}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  const cur = active.questions[qIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <section className="dhk-mastery-card" aria-label={active.title}>
      <div className="dhk-hud">
        <span><strong>{active.title}</strong></span>
        <span className={`dhk-exam-timer ${timeLeft < 45 ? 'is-low' : ''}`}>
          <Timer size={14} /> {mm}:{ss}
        </span>
        <span>Đã làm: <strong>{answeredCount}/{active.questions.length}</strong></span>
        <button type="button" className="dhk-mini-btn" onClick={submitExam}>
          Nộp bài ngay
        </button>
      </div>

      <div className="dhk-q-pills" role="tablist" aria-label="Chọn câu hỏi">
        {active.questions.map((q, i) => (
          <button
            key={q.id}
            type="button"
            className={`dhk-q-pill ${i === qIdx ? 'is-cur' : ''} ${answers[q.id] !== undefined ? 'is-done' : ''}`}
            onClick={() => setQIdx(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="dhk-exam-body">
        <span className="dhk-daily-kicker">
          {cur.section === 'listening' ? <Headphones size={14} /> : <BookOpen size={14} />}
          {cur.sourceRef}
        </span>
        <h3 className="dhk-exam-prompt">{cur.promptVi}</h3>

        {cur.audioHanzi && (
          <div className="dhk-shadow-actions">
            <button type="button" className="dhk-primary-btn" onClick={() => speakChinese(cur.audioHanzi!, speechRate)}>
              <Volume2 size={16} /> Nghe đoạn băng
            </button>
            <button type="button" className="dhk-secondary-btn" onClick={() => speakChinese(cur.audioHanzi!, Math.max(0.65, speechRate * 0.72))}>
              <Snail size={15} /> Nghe chậm
            </button>
          </div>
        )}

        {cur.passageHanzi && (
          <div className="dhk-exam-passage">
            <div className="hanzi">{cur.passageHanzi}</div>
            {cur.passagePinyin && <ToneText text={cur.passagePinyin} className="dhk-py-xs" />}
          </div>
        )}

        <div className="dhk-options-grid">
          {cur.options.map((opt, oi) => {
            const chosen = answers[cur.id] === oi;
            return (
              <button
                key={`${cur.id}-${oi}`}
                type="button"
                className={`dhk-opt-btn ${chosen ? 'is-picked' : ''}`}
                onClick={() => {
                  setAnswers((prev) => ({ ...prev, [cur.id]: oi }));
                  playDuHoaKySfx('tick', soundFx);
                }}
              >
                <span className="dhk-opt-letter">{String.fromCharCode(65 + oi)}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="dhk-shadow-nav">
        <button type="button" className="dhk-secondary-btn" disabled={qIdx === 0} onClick={() => setQIdx((v) => v - 1)}>
          Câu trước
        </button>
        {qIdx + 1 < active.questions.length ? (
          <button type="button" className="dhk-primary-btn" onClick={() => setQIdx((v) => v + 1)}>
            Câu tiếp theo
          </button>
        ) : (
          <button type="button" className="dhk-primary-btn" onClick={submitExam}>
            Hoàn tất &amp; Chấm điểm
          </button>
        )}
      </div>
    </section>
  );
}

function ZapIcon() {
  return <Sparkles size={15} />;
}

/* ==================== HSK 1–5 COMPARISON, ANALYTICS & BADGES ==================== */
interface AnalyticsProps {
  progress: UserProgress;
  onSelectStation: (station: DuHoaKyStation) => void;
}

export function DuHoaKyAnalyticsAndBadgesView({ progress, onSelectStation }: AnalyticsProps) {
  const badges = computeDuHoaKyBadges(progress);
  const stamps = progress.duHoaKyStamps ?? {};
  const highScores = progress.duHoaKyHighScores ?? {};

  const hskLevels = [1, 2, 3, 4, 5].map((lv) => {
    const levelLessons = ALL_LESSONS.filter((l) => UNIT_MAP[l.unitId]?.level === lv);
    const doneLessons = levelLessons.filter((l) => (progress.completedLessons[l.id]?.stars ?? 0) > 0).length;
    const pct = levelLessons.length > 0 ? Math.round((doneLessons / levelLessons.length) * 100) : 0;
    return { lv, doneLessons, totalLessons: levelLessons.length, pct };
  });

  const mainStamped = DUHOAKY_STATIONS.filter((s) => (stamps[s.id]?.bestPct ?? 0) >= 60).length;
  const hsk5DhkCount = ALL_DUHOAKY_STATIONS.filter(
    (s) => (stamps[s.id]?.bestPct ?? 0) >= 60 && (stamps[s.id]?.tiers ?? []).includes('advanced')
  ).length;
  const hsk5LessonPct = hskLevels[4]?.pct ?? 0;
  const hsk5Readiness = Math.min(
    100,
    Math.round(hsk5LessonPct * 0.5 + (hsk5DhkCount / 15) * 35 + (mainStamped / 10) * 15)
  );
  const ringCircumference = 2 * Math.PI * 44;
  const ringOffset = ringCircumference * (1 - hsk5Readiness / 100);

  const rankCounts = { S: 0, A: 0, B: 0, C: 0 };
  for (const st of ALL_DUHOAKY_STATIONS) {
    const r = highScores[st.id]?.bestRank;
    if (r) rankCounts[r] += 1;
  }

  return (
    <div className="dhk-analytics-stack">
      {/* HSK 1-5 Comparison & Readiness Ring */}
      <section className="dhk-mastery-card" aria-label="Biểu đồ so sánh tiến độ HSK 1 đến HSK 5">
        <div className="dhk-m-head">
          <div>
            <span className="dhk-daily-kicker">
              <BarChart3 size={14} /> Biểu đồ học tập &amp; So sánh cấp độ
            </span>
            <h2>Tiến độ HSK 1–5 &amp; Độ sẵn sàng HSK 5</h2>
          </div>
        </div>

        <div className="dhk-analytics-grid">
          <div className="dhk-hsk-bars">
            {hskLevels.map((row) => (
              <div key={row.lv} className="dhk-hsk-bar-row">
                <div className="dhk-hb-label">
                  <strong className={row.lv === 5 ? 'is-hsk5' : ''}>HSK {row.lv}</strong>
                  <span>{row.doneLessons}/{row.totalLessons} bài ({row.pct}%)</span>
                </div>
                <div className="dhk-hb-track">
                  <div
                    className={`dhk-hb-fill ${row.lv === 5 ? 'is-gold' : ''}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="dhk-readiness-box">
            <svg viewBox="0 0 110 110" className="dhk-ring-svg" aria-label={`Độ sẵn sàng HSK 5: ${hsk5Readiness}%`}>
              <circle cx="55" cy="55" r="44" className="dhk-ring-bg" />
              <circle
                cx="55"
                cy="55"
                r="44"
                className="dhk-ring-fg"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
              <text x="55" y="52" textAnchor="middle" className="dhk-ring-val">{hsk5Readiness}%</text>
              <text x="55" y="68" textAnchor="middle" className="dhk-ring-sub">HSK 5</text>
            </svg>
            <div className="dhk-readiness-meta">
              <strong>Chỉ số sẵn sàng HSK 5</strong>
              <span>{hsk5DhkCount}/15 ga hoàn thành chế độ HSK 5</span>
              <div className="dhk-rank-pills">
                <span>Hạng S: <strong>{rankCounts.S}</strong></span>
                <span>A: <strong>{rankCounts.A}</strong></span>
                <span>B: <strong>{rankCounts.B}</strong></span>
                <span>C: <strong>{rankCounts.C}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Collectible Journey Badges */}
      <section className="dhk-mastery-card" aria-label="Bộ sưu tập huy hiệu Du Hoa Ký">
        <div className="dhk-m-head">
          <div>
            <span className="dhk-daily-kicker">
              <Award size={14} /> Huy hiệu hành trình
            </span>
            <h2>
              Đã mở khóa {badges.filter((b) => b.unlocked).length}/{badges.length} huy hiệu
            </h2>
          </div>
        </div>

        <div className="dhk-badges-grid">
          {badges.map((b) => {
            const pct = Math.min(100, Math.round((b.current / Math.max(1, b.target)) * 100));
            return (
              <article
                key={b.id}
                className={`dhk-badge-card tone-${b.tone} ${b.unlocked ? 'is-unlocked' : 'is-locked'}`}
              >
                <div className="dhk-badge-icon">{renderBadgeIcon(b.iconKey)}</div>
                <div className="dhk-badge-body">
                  <strong>{b.titleVi}</strong>
                  <p>{b.descVi}</p>
                  <div className="dhk-badge-prog">
                    <div className="dhk-bp-track">
                      <div className="dhk-bp-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span>{b.current}/{b.target}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="dhk-quick-next">
          <span>Gợi ý ga kế tiếp để mở thêm huy hiệu:</span>
          <div className="dhk-quick-btns">
            {ALL_DUHOAKY_STATIONS.filter(
              (s) => isStationUnlocked(s, mainStamped) && (stamps[s.id]?.bestPct ?? 0) < 60
            )
              .slice(0, 3)
              .map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className="dhk-mini-btn"
                  onClick={() => onSelectStation(st)}
                >
                  Ga {st.order} · {st.cityVi}
                </button>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
