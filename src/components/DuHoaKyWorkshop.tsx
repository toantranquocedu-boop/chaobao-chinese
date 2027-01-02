import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  Lock,
  MessageSquare,
  RotateCcw,
  Snail,
  Sparkles,
  TrainFront,
  Undo2,
  Volume2,
} from 'lucide-react';
import type { DuHoaKyStation, DuHoaKyTier } from '../data/duHoaKyData';
import { ALL_DUHOAKY_STATIONS } from '../data/duHoaKyExpansion';
import {
  HSK5_ROLEPLAY_SCENARIOS,
  isTrainSkinUnlocked,
  loadBonusUnlockedTrains,
  TRAIN_SKINS,
  type TrainSkin,
} from '../data/duHoaKyRoleplay';
import { DUHOAKY_STATION_LESSONS } from '../data/duHoaKyStationExtras';
import { playDuHoaKySfx, speakChinese } from '../utils/audio';
import type { DuHoaKyMissedItem } from './DuHoaKySecretGames';
import { ToneText } from './ToneText';

/* ==================== 1. HANZI WRITING PAD (TIAN ZI GE CANVAS) ==================== */
interface HanziWritePadProps {
  station: DuHoaKyStation;
  tier: DuHoaKyTier;
  showPinyin: boolean;
  soundFx: boolean;
  speechRate: number;
  vocabOverride?: { hanzi: string; pinyin: string; meaning: string; noteVi: string }[];
  onBackToHub: () => void;
}

const INK_COLORS = [
  { id: 'sumi', label: 'Mực đen', hex: '#0f172a' },
  { id: 'cinnabar', label: 'Chu sa', hex: '#b91c1c' },
  { id: 'jade', label: 'Lam ngọc', hex: '#0f766e' },
];

export function HanziWritePadGame({
  station,
  tier,
  showPinyin,
  soundFx,
  speechRate,
  vocabOverride,
  onBackToHub,
}: HanziWritePadProps) {
  const vocab = vocabOverride ?? DUHOAKY_STATION_LESSONS[station.id][tier].vocab;
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [showGhost, setShowGhost] = useState(true);
  const [inkHex, setInkHex] = useState(INK_COLORS[0].hex);
  const [strokesCount, setStrokesCount] = useState(0);
  const [practicedChars, setPracticedChars] = useState<string[]>([]);
  const [gradeMsg, setGradeMsg] = useState<{ score: number; text: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const snapshotsRef = useRef<ImageData[]>([]);

  const curWord = vocab[wordIdx] ?? vocab[0];
  const charList = useMemo(() => Array.from(curWord.hanzi), [curWord.hanzi]);
  const curChar = charList[Math.min(charIdx, charList.length - 1)] ?? charList[0];

  const clearCanvas = () => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    snapshotsRef.current = [];
    setStrokesCount(0);
    setGradeMsg(null);
  };

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    snapshotsRef.current = [];
  }, [curChar]);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cvs = canvasRef.current!;
    const rect = cvs.getBoundingClientRect();
    const scaleX = cvs.width / rect.width;
    const scaleY = cvs.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    snapshotsRef.current.push(ctx.getImageData(0, 0, cvs.width, cvs.height));
    if (snapshotsRef.current.length > 30) snapshotsRef.current.shift();
    drawingRef.current = true;
    const pt = getPt(e);
    lastPtRef.current = pt;
    ctx.beginPath();
    ctx.fillStyle = inkHex;
    ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const pt = getPt(e);
    ctx.beginPath();
    ctx.strokeStyle = inkHex;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handleUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    setStrokesCount((c) => c + 1);
  };

  const handleUndo = () => {
    const cvs = canvasRef.current;
    if (!cvs || snapshotsRef.current.length === 0) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const snap = snapshotsRef.current.pop();
    if (snap) ctx.putImageData(snap, 0, 0);
    setStrokesCount((c) => Math.max(0, c - 1));
    setGradeMsg(null);
  };

  const handleCheckCoverage = () => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const userCtx = cvs.getContext('2d');
    if (!userCtx) return;

    const w = cvs.width;
    const h = cvs.height;
    const mask = document.createElement('canvas');
    mask.width = w;
    mask.height = h;
    const mCtx = mask.getContext('2d');
    if (!mCtx) return;
    mCtx.fillStyle = '#000';
    mCtx.font = '700 220px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", serif';
    mCtx.textAlign = 'center';
    mCtx.textBaseline = 'middle';
    mCtx.fillText(curChar, w / 2, h / 2 + 8);

    const userData = userCtx.getImageData(0, 0, w, h).data;
    const maskData = mCtx.getImageData(0, 0, w, h).data;

    let maskPx = 0;
    let hitPx = 0;
    let userPx = 0;
    for (let i = 3; i < userData.length; i += 16) {
      const mOn = maskData[i] > 60;
      const uOn = userData[i] > 60;
      if (mOn) maskPx += 1;
      if (uOn) userPx += 1;
      if (mOn && uOn) hitPx += 1;
    }

    if (userPx < 12) {
      setGradeMsg({ score: 0, text: 'Hãy tô chữ lên ô chữ điền trước khi bấm kiểm tra nhé!' });
      return;
    }

    const recall = maskPx > 0 ? hitPx / maskPx : 0;
    const precision = userPx > 0 ? hitPx / userPx : 0;
    const rawScore = Math.round(Math.min(100, (recall * 0.65 + precision * 0.35) * 145));
    const score = Math.max(18, Math.min(100, rawScore));

    if (score >= 70) {
      playDuHoaKySfx('combo', soundFx, 3);
      setPracticedChars((prev) => (prev.includes(curChar) ? prev : [...prev, curChar]));
      setGradeMsg({
        score,
        text: score >= 88 ? 'Nét viết rất cân đối & sắc nét!' : 'Khá chuẩn rồi! Có thể tô lại thêm 1 lần để nhớ sâu.',
      });
    } else {
      playDuHoaKySfx('tick', soundFx);
      setGradeMsg({
        score,
        text: 'Bật chữ mẫu mờ và bám sát khung chữ điền để nét đều hơn nhé!',
      });
    }
  };

  return (
    <div className="dhk-game-stage">
      <div className="dhk-hud">
        <button type="button" className="dhk-mini-btn" onClick={onBackToHub}>
          <ArrowLeft size={14} /> Chọn hoạt động
        </button>
        <span>Luyện viết ga <strong>{station.cityVi}</strong></span>
        <span>Đã đạt: <strong>{practicedChars.length}</strong> chữ</span>
      </div>

      {/* Word & character selector */}
      <div className="dhk-write-words" role="tablist" aria-label="Chọn từ tập viết">
        {vocab.map((v, i) => (
          <button
            key={v.hanzi}
            type="button"
            className={`dhk-filter-btn ${wordIdx === i ? 'is-active' : ''}`}
            onClick={() => {
              setWordIdx(i);
              setCharIdx(0);
              setGradeMsg(null);
              speakChinese(v.hanzi, speechRate);
            }}
          >
            <span className="hanzi">{v.hanzi}</span>
          </button>
        ))}
      </div>

      <div className="dhk-write-layout">
        {/* Tian Zi Ge Canvas */}
        <div className="dhk-tianzige-wrap">
          <div className="dhk-tianzige-box">
            <svg viewBox="0 0 320 320" className="dhk-tianzige-grid" aria-hidden="true">
              <rect x="6" y="6" width="308" height="308" rx="12" fill="#fffdf6" stroke="#b45309" strokeWidth="3" />
              <line x1="160" y1="6" x2="160" y2="314" stroke="#fca5a5" strokeWidth="1.5" strokeDasharray="7 6" />
              <line x1="6" y1="160" x2="314" y2="160" stroke="#fca5a5" strokeWidth="1.5" strokeDasharray="7 6" />
              <line x1="6" y1="6" x2="314" y2="314" stroke="#fed7aa" strokeWidth="1" strokeDasharray="6 7" />
              <line x1="314" y1="6" x2="6" y2="314" stroke="#fed7aa" strokeWidth="1" strokeDasharray="6 7" />
              {showGhost && (
                <text
                  x="160"
                  y="168"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="rgba(148, 163, 184, 0.34)"
                  fontSize="220"
                  fontWeight="700"
                  className="hanzi"
                >
                  {curChar}
                </text>
              )}
            </svg>
            <canvas
              ref={canvasRef}
              width={320}
              height={320}
              className="dhk-write-canvas"
              onPointerDown={handleDown}
              onPointerMove={handleMove}
              onPointerUp={handleUp}
              onPointerCancel={handleUp}
              aria-label={`Ô tập viết chữ ${curChar}`}
            />
          </div>

          <div className="dhk-write-toolbar">
            <div className="dhk-ink-dots" role="group" aria-label="Chọn màu mực">
              {INK_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  className={`dhk-ink-dot ${c.id} ${inkHex === c.hex ? 'is-active' : ''}`}
                  onClick={() => setInkHex(c.hex)}
                  aria-label={c.label}
                />
              ))}
            </div>
            <button type="button" className="dhk-mini-btn" onClick={() => setShowGhost((v) => !v)}>
              {showGhost ? <EyeOff size={14} /> : <Eye size={14} />}
              {showGhost ? 'Ẩn chữ mờ' : 'Hiện chữ mờ'}
            </button>
            <button type="button" className="dhk-mini-btn" disabled={strokesCount === 0} onClick={handleUndo}>
              <Undo2 size={14} /> Hoàn tác
            </button>
            <button type="button" className="dhk-mini-btn" onClick={clearCanvas}>
              <Eraser size={14} /> Xóa
            </button>
          </div>
        </div>

        {/* Character Info & Grading */}
        <div className="dhk-write-info">
          <div className="dhk-write-char-tabs">
            {charList.map((ch, ci) => (
              <button
                key={`${ch}-${ci}`}
                type="button"
                className={`dhk-char-chip hanzi ${ci === charIdx ? 'is-active' : ''} ${practicedChars.includes(ch) ? 'is-done' : ''}`}
                onClick={() => {
                  setCharIdx(ci);
                  setGradeMsg(null);
                }}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="dhk-write-meaning">
            <div className="hanzi dhk-wm-word">{curWord.hanzi}</div>
            {showPinyin && <ToneText text={curWord.pinyin} className="dhk-shadow-py" />}
            <strong>{curWord.meaning}</strong>
            <small>{curWord.noteVi}</small>
          </div>

          <div className="dhk-shadow-actions">
            <button type="button" className="dhk-secondary-btn" onClick={() => speakChinese(curWord.hanzi, speechRate)}>
              <Volume2 size={15} /> Nghe đọc
            </button>
            <button type="button" className="dhk-secondary-btn" onClick={() => speakChinese(curWord.hanzi, Math.max(0.6, speechRate * 0.72))}>
              <Snail size={15} /> Nghe chậm
            </button>
          </div>

          <div className="dhk-write-grade-actions">
            <button type="button" className="dhk-primary-btn" onClick={handleCheckCoverage}>
              <CheckCircle2 size={16} /> Kiểm tra nét viết ({strokesCount} nét)
            </button>
          </div>

          {gradeMsg && (
            <div className={`dhk-write-result ${gradeMsg.score >= 70 ? 'is-good' : 'is-warn'}`}>
              {gradeMsg.score > 0 && <strong>Độ khớp khuôn chữ: {gradeMsg.score}%</strong>}
              <span>{gradeMsg.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 2. HSK 5 INTERACTIVE ROLEPLAY ==================== */
interface RoleplayViewProps {
  showPinyin: boolean;
  soundFx: boolean;
  speechRate: number;
  onRecordMistake: (station: DuHoaKyStation, item: DuHoaKyMissedItem) => void;
}

export function DuHoaKyRoleplayView({
  showPinyin,
  soundFx,
  speechRate,
  onRecordMistake,
}: RoleplayViewProps) {
  const [scenarioId, setScenarioId] = useState<string | null>(null);
  const [turnIdx, setTurnIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const scenario = HSK5_ROLEPLAY_SCENARIOS.find((s) => s.id === scenarioId) ?? null;

  const startScenario = (id: string) => {
    setScenarioId(id);
    setTurnIdx(0);
    setPickedIdx(null);
    setTotalScore(0);
    setFinished(false);
    playDuHoaKySfx('whistle', soundFx);
  };

  if (!scenario) {
    return (
      <section className="dhk-mastery-card" aria-label="Tình huống nhập vai du lịch và thi cử HSK 5">
        <div className="dhk-m-head">
          <div>
            <span className="dhk-daily-kicker">
              <MessageSquare size={14} /> Nhập vai thực tế &amp; Thi nói HSK 5
            </span>
            <h2>Chọn tình huống hội thoại để luyện phản xạ</h2>
          </div>
        </div>
        <div className="dhk-exam-grid">
          {HSK5_ROLEPLAY_SCENARIOS.map((sc) => (
            <article key={sc.id} className="dhk-exam-card">
              <div className="dhk-exam-meta">
                <span>{sc.cityVi}</span>
                <span>{sc.tagVi}</span>
                <span>{sc.levelVi}</span>
              </div>
              <h3>{sc.titleVi}</h3>
              <p>{sc.goalVi}</p>
              <button type="button" className="dhk-secondary-btn" onClick={() => startScenario(sc.id)}>
                <Sparkles size={14} /> Vào nhập vai ({sc.turns.length} lượt)
              </button>
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (finished) {
    const avg = Math.round(totalScore / Math.max(1, scenario.turns.length));
    return (
      <section className="dhk-mastery-card">
        <div className="dhk-intro-card is-summary">
          <div className={`dhk-rank-medal ${avg >= 90 ? 'rank-S' : avg >= 70 ? 'rank-A' : 'rank-B'}`}>
            {avg >= 90 ? 'S' : avg >= 70 ? 'A' : 'B'}
          </div>
          <div className="dhk-intro-meta">Hoàn thành tình huống · {scenario.cityVi}</div>
          <h3 className="dhk-intro-title">Điểm giao tiếp HSK 5: {avg}/100</h3>
          <p className="dhk-intro-desc">{scenario.titleVi}</p>
          <div className="dhk-intro-actions">
            <button type="button" className="dhk-primary-btn" onClick={() => startScenario(scenario.id)}>
              <RotateCcw size={15} /> Diễn lại
            </button>
            <button type="button" className="dhk-secondary-btn" onClick={() => setScenarioId(null)}>
              Chọn tình huống khác
            </button>
          </div>
        </div>
      </section>
    );
  }

  const turn = scenario.turns[turnIdx];
  const pickedOpt = pickedIdx !== null ? turn.options[pickedIdx] : null;
  const stRef = ALL_DUHOAKY_STATIONS.find((s) => s.id === scenario.stationId) ?? ALL_DUHOAKY_STATIONS[0];

  const choose = (i: number) => {
    if (pickedIdx !== null) return;
    const opt = turn.options[i];
    setPickedIdx(i);
    setTotalScore((s) => s + opt.score);
    speakChinese(opt.zh, speechRate);
    if (opt.score === 100) playDuHoaKySfx('combo', soundFx, 3);
    else {
      playDuHoaKySfx(opt.score === 60 ? 'tick' : 'wrong', soundFx);
      if (opt.score < 60) {
        const best = turn.options.reduce((a, b) => (b.score > a.score ? b : a), turn.options[0]);
        onRecordMistake(stRef, {
          prompt: `Nhập vai ${scenario.cityVi}: ${turn.npcVi}`,
          hanzi: best.zh,
          pinyin: best.pinyin,
          answer: best.vi,
        });
      }
    }
  };

  const next = () => {
    if (turnIdx + 1 >= scenario.turns.length) {
      setFinished(true);
      playDuHoaKySfx('unlock', soundFx);
    } else {
      setTurnIdx((t) => t + 1);
      setPickedIdx(null);
    }
  };

  return (
    <section className="dhk-mastery-card" aria-label={scenario.titleVi}>
      <div className="dhk-hud">
        <button type="button" className="dhk-mini-btn" onClick={() => setScenarioId(null)}>
          <ArrowLeft size={14} /> Đổi tình huống
        </button>
        <span><strong>{scenario.cityVi}</strong> · Lượt {turnIdx + 1}/{scenario.turns.length}</span>
        <span>Điểm: <strong>{totalScore}</strong></span>
      </div>

      <div className="dhk-rp-bubble">
        <div className="dhk-rp-head">
          <strong>{turn.npcRole}</strong>
          <button type="button" className="dhk-mini-btn" onClick={() => speakChinese(turn.npcZh, speechRate)}>
            <Volume2 size={14} /> Nghe lại
          </button>
        </div>
        <div className="hanzi dhk-rp-zh">{turn.npcZh}</div>
        {showPinyin && <ToneText text={turn.npcPinyin} className="dhk-dl-py" />}
        <p className="dhk-dl-vi">{turn.npcVi}</p>
      </div>

      <div className="dhk-rp-options">
        {turn.options.map((opt, i) => {
          const isPicked = pickedIdx === i;
          const tone =
            pickedIdx !== null
              ? opt.score === 100
                ? 'is-best'
                : isPicked
                  ? opt.score === 60
                    ? 'is-mid'
                    : 'is-low'
                  : 'is-dim'
              : '';
          return (
            <button
              key={opt.zh}
              type="button"
              className={`dhk-rp-opt ${tone}`}
              onClick={() => choose(i)}
            >
              <span className="hanzi dhk-rp-opt-zh">{opt.zh}</span>
              {showPinyin && <ToneText text={opt.pinyin} className="dhk-py-xs" />}
              <span className="dhk-rp-opt-vi">{opt.vi}</span>
              {pickedIdx !== null && isPicked && (
                <strong className="dhk-rp-score">{opt.score} điểm</strong>
              )}
            </button>
          );
        })}
      </div>

      {pickedOpt && (
        <div className={`dhk-shadow-result ${pickedOpt.score === 100 ? 'is-good' : 'is-warn'}`}>
          <strong>Nhận xét ({pickedOpt.score}/100):</strong> {pickedOpt.feedbackVi}
          <div className="dhk-intro-actions">
            <button type="button" className="dhk-primary-btn" onClick={next}>
              {turnIdx + 1 >= scenario.turns.length ? 'Xem tổng kết' : 'Lượt tiếp theo'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ==================== 3. UNLOCKABLE 3D TRAIN SKINS BAR ==================== */
interface TrainSkinsBarProps {
  activeSkinId: TrainSkin['id'];
  badgesEarned: number;
  dunhuangDone: boolean;
  onSelectSkin: (id: TrainSkin['id']) => void;
}

export function DuHoaKyTrainSkinsBar({
  activeSkinId,
  badgesEarned,
  dunhuangDone,
  onSelectSkin,
}: TrainSkinsBarProps) {
  return (
    <div className="dhk-skins-strip" role="group" aria-label="Chọn màu sơn đoàn tàu 3D">
      <span className="dhk-skins-label">
        <TrainFront size={14} /> Sơn tàu 3D ({badgesEarned} huy hiệu):
      </span>
      <div className="dhk-skins-list">
        {TRAIN_SKINS.map((skin) => {
          const unlocked = isTrainSkinUnlocked(skin, badgesEarned, dunhuangDone, loadBonusUnlockedTrains());
          const active = activeSkinId === skin.id;
          return (
            <button
              key={skin.id}
              type="button"
              disabled={!unlocked}
              className={`dhk-skin-chip ${active ? 'is-active' : ''} ${!unlocked ? 'is-locked' : ''}`}
              onClick={() => onSelectSkin(skin.id)}
              title={unlocked ? skin.descVi : `Cần ${skin.requiredBadges} huy hiệu để mở khóa`}
            >
              <span className={`dhk-skin-dot skin-${skin.id}`} aria-hidden="true" />
              <span>{skin.nameVi}</span>
              {!unlocked && (
                <span className="dhk-skin-req">
                  <Lock size={11} /> {skin.requiredBadges}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
