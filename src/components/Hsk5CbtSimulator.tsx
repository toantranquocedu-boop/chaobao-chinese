import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  MonitorPlay,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  HSK5_CBT_PAPERS,
  HSK5_CBT_TIMING,
  gradePictureEssay,
  type Hsk5CbtPaper,
} from '../data/hsk5CbtData';
import type { Hsk5MockQuestion } from '../data/hsk5MasteryData';
import type { ExamMistakeEntry } from '../types/learning';
import { playChime, speakChinese, stopSpeaking } from '../utils/audio';
import { countHanziChars, gradeHsk5EssayOffline } from '../utils/hsk5EssayGrader';

interface Hsk5CbtSimulatorProps {
  speechRate: number;
  soundFx: boolean;
  onCompleteExam: (xp: number, coins: number, examTitle: string) => void;
  onRecordMistake?: (entry: Omit<ExamMistakeEntry, 'recordedAt' | 'count'>) => void;
}

const CBT_DRAFT_KEY = 'chaobao-hsk5-cbt-draft-v1';
const CBT_HISTORY_KEY = 'chaobao-hsk5-cbt-history-v1';

interface CbtDraft {
  paperId: string;
  stage: 'listening' | 'reading' | 'writing';
  secLeft: number;
  qOffset: number;
  mcqAns: Record<string, number>;
  orderAns: Record<string, number[]>;
  flagged: Record<string, boolean>;
  q99Text: string;
  q100Text: string;
  strictOnePlay: boolean;
  playCounts: Record<string, number>;
  savedAt: number;
}

interface CbtHistoryItem {
  paperId: string;
  title: string;
  totalPts: number;
  passed: boolean;
  at: number;
}

function loadDraft(): CbtDraft | null {
  try {
    const raw = window.localStorage.getItem(CBT_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CbtDraft;
    if (!parsed?.paperId || !parsed?.stage) return null;
    return parsed;
  } catch {
    return null;
  }
}

function loadHistory(): CbtHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(CBT_HISTORY_KEY);
    return raw ? (JSON.parse(raw) as CbtHistoryItem[]) : [];
  } catch {
    return [];
  }
}

type CbtSection = 'lobby' | 'listening' | 'reading' | 'writing' | 'result';

function shuffleTokens(tokens: string[], seed: string): string[] {
  const arr = [...tokens];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && arr.every((t, idx) => t === tokens[idx])) arr.push(arr.shift()!);
  return arr;
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function Hsk5CbtSimulator({
  speechRate,
  soundFx,
  onCompleteExam,
  onRecordMistake,
}: Hsk5CbtSimulatorProps) {
  const [paper, setPaper] = useState<Hsk5CbtPaper>(HSK5_CBT_PAPERS[0]);
  const [stage, setStage] = useState<CbtSection>('lobby');
  const [secLeft, setSecLeft] = useState(HSK5_CBT_TIMING.listeningSec);
  const [qOffset, setQOffset] = useState(0); // 0-based index within current section
  const [confirmLockOpen, setConfirmLockOpen] = useState(false);

  // Answers state
  const [mcqAns, setMcqAns] = useState<Record<string, number>>({});
  const [orderAns, setOrderAns] = useState<Record<string, number[]>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [q99Text, setQ99Text] = useState('');
  const [q100Text, setQ100Text] = useState('');
  const [strictOnePlay, setStrictOnePlay] = useState(true);
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const [showReview, setShowReview] = useState(false);
  const [savedDraft, setSavedDraft] = useState<CbtDraft | null>(() => loadDraft());
  const [history, setHistory] = useState<CbtHistoryItem[]>(() => loadHistory());
  const rewardedRef = useRef(false);

  // Autosave progress during an active 115-minute CBT exam
  useEffect(() => {
    if (stage !== 'listening' && stage !== 'reading' && stage !== 'writing') return;
    try {
      const draft: CbtDraft = {
        paperId: paper.id,
        stage,
        secLeft,
        qOffset,
        mcqAns,
        orderAns,
        flagged,
        q99Text,
        q100Text,
        strictOnePlay,
        playCounts,
        savedAt: Date.now(),
      };
      window.localStorage.setItem(CBT_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [paper.id, stage, secLeft, qOffset, mcqAns, orderAns, flagged, q99Text, q100Text, strictOnePlay, playCounts]);

  const resumeDraft = (draft: CbtDraft) => {
    const found = HSK5_CBT_PAPERS.find((p) => p.id === draft.paperId) ?? HSK5_CBT_PAPERS[0];
    setPaper(found);
    setStage(draft.stage);
    setSecLeft(Math.max(5, draft.secLeft));
    setQOffset(draft.qOffset);
    setMcqAns(draft.mcqAns ?? {});
    setOrderAns(draft.orderAns ?? {});
    setFlagged(draft.flagged ?? {});
    setQ99Text(draft.q99Text ?? '');
    setQ100Text(draft.q100Text ?? '');
    setStrictOnePlay(draft.strictOnePlay ?? true);
    setPlayCounts(draft.playCounts ?? {});
    setShowReview(false);
    setConfirmLockOpen(false);
    rewardedRef.current = false;
  };

  const clearDraft = () => {
    try {
      window.localStorage.removeItem(CBT_DRAFT_KEY);
    } catch {
      // ignore
    }
    setSavedDraft(null);
  };

  const advanceSection = useCallback(
    (from: CbtSection) => {
      stopSpeaking();
      setConfirmLockOpen(false);
      setQOffset(0);
      if (from === 'listening') {
        setStage('reading');
        setSecLeft(HSK5_CBT_TIMING.readingSec);
      } else if (from === 'reading') {
        setStage('writing');
        setSecLeft(HSK5_CBT_TIMING.writingSec);
      } else if (from === 'writing') {
        setStage('result');
        if (soundFx) playChime('complete');
      }
    },
    [soundFx]
  );

  // Strict real-exam per-section countdown timer (auto-locks & advances!)
  useEffect(() => {
    if (stage !== 'listening' && stage !== 'reading' && stage !== 'writing') return;
    if (secLeft <= 0) return;
    const t = window.setTimeout(() => {
      if (secLeft <= 1) {
        setSecLeft(0);
        advanceSection(stage);
      } else {
        setSecLeft((v) => v - 1);
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [stage, secLeft, advanceSection]);

  const startPaper = (selected: Hsk5CbtPaper) => {
    stopSpeaking();
    setPaper(selected);
    setStage('listening');
    setSecLeft(HSK5_CBT_TIMING.listeningSec);
    setQOffset(0);
    setConfirmLockOpen(false);
    setMcqAns({});
    setOrderAns({});
    setFlagged({});
    setQ99Text('');
    setQ100Text('');
    setPlayCounts({});
    setShowReview(false);
    rewardedRef.current = false;
  };

  const isOrderOk = useCallback(
    (q: Hsk5MockQuestion) => {
      if (!q.tokens || !q.targetSentence) return false;
      const picked = orderAns[q.id] ?? [];
      const shuffled = shuffleTokens(q.tokens, q.id);
      const built = picked.map((i) => shuffled[i]).join('');
      return built === q.targetSentence.replace(/[。，！？、\s]/g, '');
    },
    [orderAns]
  );

  const report = useMemo(() => {
    const lRaw = paper.listening.filter((q) => mcqAns[q.id] === q.correctIndex).length;
    const rRaw = paper.reading.filter((q) => mcqAns[q.id] === q.correctIndex).length;
    const wOrderRaw = paper.writingOrder.filter((q) => isOrderOk(q)).length;
    const q99Res = gradeHsk5EssayOffline(paper.q99Prompt, q99Text);
    const q100Res = gradePictureEssay(paper.q100Prompt, q100Text);

    const listeningPts = Math.round((lRaw / 45) * 100);
    const readingPts = Math.round((rRaw / 45) * 100);
    // Writing 100 pts: 50% Q91-98 sentence ordering + 25% Q99 + 25% Q100
    const writingPts = Math.round((wOrderRaw / 8) * 50 + q99Res.score * 0.25 + q100Res.score * 0.25);
    const totalPts = listeningPts + readingPts + writingPts;
    return {
      lRaw,
      rRaw,
      wOrderRaw,
      q99Res,
      q100Res,
      listeningPts,
      readingPts,
      writingPts,
      totalPts,
      passed: totalPts >= 180,
    };
  }, [paper, mcqAns, isOrderOk, q99Text, q100Text]);

  useEffect(() => {
    if (stage === 'result' && !rewardedRef.current) {
      rewardedRef.current = true;
      // Clear draft and persist official score history
      try {
        window.localStorage.removeItem(CBT_DRAFT_KEY);
        const item: CbtHistoryItem = {
          paperId: paper.id,
          title: paper.title,
          totalPts: report.totalPts,
          passed: report.passed,
          at: Date.now(),
        };
        const nextHist = [item, ...history].slice(0, 8);
        window.localStorage.setItem(CBT_HISTORY_KEY, JSON.stringify(nextHist));
        setHistory(nextHist);
        setSavedDraft(null);
      } catch {
        // ignore storage errors
      }
      // Record wrong answers into unified Sổ lỗi sai (capped to 25 most relevant so review stays crisp)
      if (onRecordMistake) {
        let recorded = 0;
        for (const q of [...paper.listening, ...paper.reading, ...paper.writingOrder]) {
          if (recorded >= 25) break;
          const ok = q.section === 'writing' ? isOrderOk(q) : mcqAns[q.id] === q.correctIndex;
          if (!ok) {
            recorded += 1;
            const wrongLabel =
              q.section === 'writing'
                ? '(Xếp sai / chưa xếp)'
                : q.options[mcqAns[q.id] ?? -1] ?? '(Chưa chọn)';
            onRecordMistake({
              id: `cbt-${paper.id}-${q.id}`,
              source: 'hsk5-mock',
              prompt: `[Thi máy HSK 5] ${q.promptVi}`,
              hanzi: q.audioHanzi ?? q.passageHanzi ?? q.targetSentence,
              pinyin: q.passagePinyin ?? q.targetPinyin,
              wrongChoice: wrongLabel,
              correctChoice: q.section === 'writing' ? (q.targetSentence ?? '') : q.options[q.correctIndex],
              explainVi: q.explainVi,
            });
          }
        }
      }
      const xp = Math.max(120, Math.round((report.totalPts / 300) * 1000));
      const coins = report.passed ? 120 : 40;
      onCompleteExam(xp, coins, `${paper.title} (${report.totalPts}/300đ)`);
    }
  }, [stage, report, paper, onCompleteExam, onRecordMistake, isOrderOk, mcqAns, history]);

  // =================== LOBBY ===================
  if (stage === 'lobby') {
    return (
      <div className="cbt-shell">
        <div className="cbt-lobby-hero">
          <div className="cbt-badge">CHUẨN THI MÁY CHÍNH THỨC CTI · HSK 5 (机考)</div>
          <h3>Phòng Thi Thử Trên Máy HSK 5 — Đúng 100 Câu · 115 Phút</h3>
          <p>
            Mô phỏng 100% quy chế thi máy: <strong>khóa giờ nghiêm ngặt từng phần</strong>, hết giờ tự động khóa và
            chuyển sang phần sau, <strong>không thể quay lại phần cũ</strong>.
          </p>

          <div className="cbt-rule-grid">
            <div className="cbt-rule-card">
              <strong>Phần 1 · Nghe (听力)</strong>
              <span>Câu 1 – 45</span>
              <small>30 phút · Khóa giờ</small>
            </div>
            <div className="cbt-rule-card">
              <strong>Phần 2 · Đọc (阅读)</strong>
              <span>Câu 46 – 90</span>
              <small>45 phút · Khóa giờ</small>
            </div>
            <div className="cbt-rule-card">
              <strong>Phần 3 · Viết (书写)</strong>
              <span>Câu 91 – 98 xếp câu · Q99 từ khóa · Q100 nhìn tranh</span>
              <small>40 phút · Gõ Pinyin</small>
            </div>
          </div>

          {savedDraft && (
            <div className="cbt-resume-bar">
              <span>
                Đang có bài thi dở (phần <strong>{savedDraft.stage === 'listening' ? 'Nghe' : savedDraft.stage === 'reading' ? 'Đọc' : 'Viết'}</strong>, còn{' '}
                <strong>{fmtTime(savedDraft.secLeft)}</strong>).
              </span>
              <div className="cbt-confirm-btns">
                <button type="button" className="hsk5-secondary-btn hsk5-secondary-btn--sm" onClick={clearDraft}>
                  Hủy bản nháp
                </button>
                <button type="button" className="hsk5-primary-btn" onClick={() => resumeDraft(savedDraft)}>
                  Tiếp tục bài thi
                </button>
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div className="cbt-history-strip">
              <strong>Lịch sử thi máy gần nhất:</strong>
              {history.slice(0, 3).map((h, i) => (
                <span key={`${h.at}-${i}`}>
                  {h.totalPts}/300đ ({h.passed ? 'Đạt' : 'Chưa đạt'})
                </span>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="hsk5-secondary-btn hsk5-secondary-btn--sm"
              onClick={() => speakChinese('大家好，欢迎参加汉语水平考试五级模拟测试。现在开始测试设备音量。', speechRate)}
            >
              <Volume2 size={15} /> Kiểm tra loa / tai nghe trước khi thi
            </button>
            <button
              type="button"
              className={`hsk5-ch-chip ${strictOnePlay ? 'is-hard' : ''}`}
              onClick={() => setStrictOnePlay((v) => !v)}
            >
              {strictOnePlay ? '🔒 Thi thật: Nghe đúng 1 lần/câu' : '🔁 Luyện tập: Nghe lại tự do'}
            </button>
          </div>
        </div>

        <div className="hsk5-exam-grid">
          {HSK5_CBT_PAPERS.map((p) => (
            <article key={p.id} className="hsk5-exam-card is-full-exam">
              <div className="hsk5-exam-meta">
                <span className="hsk5-lesson-tag">CBT 100 CÂU · 115 PHÚT</span>
                <span className="hsk5-exam-xp">Thang 300đ</span>
              </div>
              <h3 className="hsk5-exam-title">{p.title}</h3>
              <p className="hsk5-exam-sub">{p.subtitle}</p>
              <button type="button" className="hsk5-primary-btn" onClick={() => startPaper(p)}>
                <MonitorPlay size={16} /> Vào phòng thi ngay
              </button>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // =================== RESULT CERTIFICATE ===================
  if (stage === 'result') {
    return (
      <div className="cbt-shell">
        <div className="hsk5-result-panel">
          <div className="hsk5-result-hero">
            <Award size={48} color="#f59e0b" />
            <h3>Bảng Điểm Thi Máy HSK 5 — {paper.title}</h3>
            <div className={`hsk5-score-300 ${report.passed ? 'is-pass' : 'is-fail'}`}>
              <strong>{report.totalPts}</strong>
              <span>/ 300 điểm · {report.passed ? 'ĐẠT HSK 5 (≥180)' : 'CHƯA ĐẠT'}</span>
            </div>
            <div className="hsk5-scaled-grid">
              <div className="hsk5-scaled-cell">
                <span>Nghe (听力)</span>
                <strong>{report.listeningPts}/100</strong>
                <small>{report.lRaw}/45 câu</small>
              </div>
              <div className="hsk5-scaled-cell">
                <span>Đọc (阅读)</span>
                <strong>{report.readingPts}/100</strong>
                <small>{report.rRaw}/45 câu</small>
              </div>
              <div className="hsk5-scaled-cell">
                <span>Viết (书写)</span>
                <strong>{report.writingPts}/100</strong>
                <small>
                  91–98: {report.wOrderRaw}/8 · Q99: {report.q99Res.score} · Q100: {report.q100Res.score}
                </small>
              </div>
            </div>
          </div>

          <div className="cbt-essay-review">
            <div className="cbt-essay-box">
              <h4>Đánh giá Câu 99 (5 từ khóa · {report.q99Res.hanziCount} chữ)</h4>
              <p><strong>Điểm:</strong> {report.q99Res.score}/100 — {report.q99Res.summaryVi}</p>
              <p className="hanzi"><strong>Bài mẫu:</strong> {paper.q99Prompt.sampleHanzi}</p>
            </div>
            <div className="cbt-essay-box">
              <h4>Đánh giá Câu 100 (Nhìn tranh · {report.q100Res.hanziCount} chữ)</h4>
              <p><strong>Điểm:</strong> {report.q100Res.score}/100 — {report.q100Res.feedbackVi}</p>
              <p className="hanzi"><strong>Bài mẫu:</strong> {paper.q100Prompt.sampleHanzi}</p>
            </div>
          </div>

          <div className="hsk5-result-actions">
            <button type="button" className="hsk5-secondary-btn" onClick={() => setShowReview((v) => !v)}>
              {showReview ? 'Ẩn lời giải 100 câu' : 'Xem lời giải & bản chép Nghe (Q1–Q98)'}
            </button>
            <button type="button" className="hsk5-secondary-btn" onClick={() => setStage('lobby')}>
              Về sảnh phòng thi
            </button>
            <button type="button" className="hsk5-primary-btn" onClick={() => startPaper(paper)}>
              <RotateCcw size={15} /> Thi lại đề này
            </button>
          </div>

          {showReview && (
            <div className="hsk5-review-list" style={{ marginTop: 14 }}>
              {[...paper.listening, ...paper.reading, ...paper.writingOrder].map((q, i) => {
                const ok =
                  q.section === 'writing'
                    ? isOrderOk(q)
                    : mcqAns[q.id] === q.correctIndex;
                return (
                  <div key={q.id} className={`hsk5-review-item ${ok ? 'is-ok' : 'is-bad'}`}>
                    <div className="hsk5-review-head">
                      <span>
                        Câu {i + 1} · {q.section === 'listening' ? 'Nghe' : q.section === 'reading' ? 'Đọc' : 'Viết xếp câu'}
                      </span>
                      <strong>{ok ? 'Đúng' : 'Chưa đúng'}</strong>
                    </div>
                    <div className="hsk5-review-prompt">{q.promptVi}</div>
                    {q.audioHanzi && (
                      <div className="hsk5-review-explain hanzi">
                        <strong>Nội dung nghe:</strong> {q.audioHanzi}
                      </div>
                    )}
                    <div className="hsk5-review-ans">
                      Đáp án:{' '}
                      <span className="hanzi">
                        {q.section === 'writing' ? q.targetSentence : q.options[q.correctIndex]}
                      </span>
                    </div>
                    <div className="hsk5-review-explain">{q.explainVi}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =================== ACTIVE LOCKED CBT RUNNER ===================
  const sectionStartNum = stage === 'listening' ? 1 : stage === 'reading' ? 46 : 91;
  const sectionTotal = stage === 'writing' ? 10 : 45;
  const currentQNum = sectionStartNum + qOffset;

  const currentQuestion: Hsk5MockQuestion | null =
    stage === 'listening'
      ? paper.listening[qOffset]
      : stage === 'reading'
        ? paper.reading[qOffset]
        : qOffset < 8
          ? paper.writingOrder[qOffset]
          : null;

  const sectionLabel =
    stage === 'listening'
      ? 'PHẦN 1 · NGHE (听力)'
      : stage === 'reading'
        ? 'PHẦN 2 · ĐỌC (阅读)'
        : 'PHẦN 3 · VIẾT (书写)';

  const nextActionLabel =
    stage === 'listening'
      ? 'Khóa phần Nghe → Sang Đọc'
      : stage === 'reading'
        ? 'Khóa phần Đọc → Sang Viết'
        : 'Nộp bài thi HSK 5';

  const getPillStatus = (idx: number) => {
    if (stage === 'listening') {
      const q = paper.listening[idx];
      return { done: mcqAns[q.id] !== undefined, flag: Boolean(flagged[q.id]) };
    }
    if (stage === 'reading') {
      const q = paper.reading[idx];
      return { done: mcqAns[q.id] !== undefined, flag: Boolean(flagged[q.id]) };
    }
    if (idx < 8) {
      const q = paper.writingOrder[idx];
      return { done: (orderAns[q.id]?.length ?? 0) > 0, flag: Boolean(flagged[q.id]) };
    }
    if (idx === 8) return { done: countHanziChars(q99Text) >= 15, flag: Boolean(flagged['q99']) };
    return { done: countHanziChars(q100Text) >= 15, flag: Boolean(flagged['q100']) };
  };

  const flagKey = currentQuestion ? currentQuestion.id : qOffset === 8 ? 'q99' : 'q100';

  return (
    <div className="cbt-shell">
      {/* Official CBT Locked Top Bar */}
      <div className="cbt-topbar">
        <div className="cbt-steps">
          <span className={`cbt-step ${stage === 'listening' ? 'is-now' : 'is-locked'}`}>
            {stage !== 'listening' && <Lock size={12} />} 1. Nghe (1–45)
          </span>
          <span className={`cbt-step ${stage === 'reading' ? 'is-now' : stage === 'writing' ? 'is-locked' : ''}`}>
            {stage === 'writing' && <Lock size={12} />} 2. Đọc (46–90)
          </span>
          <span className={`cbt-step ${stage === 'writing' ? 'is-now' : ''}`}>
            3. Viết (91–100)
          </span>
        </div>

        <div className={`cbt-timer ${secLeft <= 180 ? 'is-urgent' : ''}`}>
          <Clock size={15} /> {fmtTime(secLeft)}
        </div>
      </div>

      {/* Confirm lock modal bar */}
      {confirmLockOpen && (
        <div className="cbt-confirm-bar">
          <AlertTriangle size={18} />
          <span>
            Sau khi chuyển phần, anh/bé <strong>không thể quay lại {sectionLabel}</strong> (đúng quy chế thi máy CTI).
          </span>
          <div className="cbt-confirm-btns">
            <button type="button" className="hsk5-secondary-btn hsk5-secondary-btn--sm" onClick={() => setConfirmLockOpen(false)}>
              Ở lại làm tiếp
            </button>
            <button type="button" className="hsk5-primary-btn" onClick={() => advanceSection(stage)}>
              Xác nhận khóa &amp; chuyển
            </button>
          </div>
        </div>
      )}

      {/* Main Question Workspace */}
      <div className="cbt-workspace">
        <div className="cbt-main-pane">
          <div className="cbt-q-head">
            <span className="hsk5-lesson-tag">
              {sectionLabel} · CÂU {currentQNum}/100
            </span>
            <button
              type="button"
              className={`cbt-flag-btn ${flagged[flagKey] ? 'is-flagged' : ''}`}
              onClick={() => setFlagged((f) => ({ ...f, [flagKey]: !f[flagKey] }))}
            >
              <Flag size={13} /> {flagged[flagKey] ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}
            </button>
          </div>

          {/* MCQ Listening / Reading */}
          {currentQuestion && (stage === 'listening' || stage === 'reading') && (
            <div className="hsk5-q-card">
              <h3 className="hsk5-q-prompt">{currentQuestion.promptVi}</h3>

              {currentQuestion.audioHanzi && (() => {
                const usedPlays = playCounts[currentQuestion.id] ?? 0;
                const lockedPlay = strictOnePlay && usedPlays >= 1;
                return (
                  <div className="hsk5-audio-row">
                    <button
                      type="button"
                      className="hsk5-play-lg"
                      disabled={lockedPlay}
                      onClick={() => {
                        if (lockedPlay) return;
                        setPlayCounts((p) => ({ ...p, [currentQuestion.id]: (p[currentQuestion.id] ?? 0) + 1 }));
                        speakChinese(currentQuestion.audioHanzi!, speechRate);
                      }}
                    >
                      <Volume2 size={18} />{' '}
                      {lockedPlay
                        ? `Đã phát 1/1 lần (khóa như thi thật)`
                        : `Phát âm thanh câu ${currentQNum}${strictOnePlay ? ' (1 lần)' : ''}`}
                    </button>
                  </div>
                );
              })()}

              {currentQuestion.passageHanzi && (
                <div className="hsk5-passage">
                  <div className="hanzi">{currentQuestion.passageHanzi}</div>
                </div>
              )}

              <div className="hsk5-mcq-list">
                {currentQuestion.options.map((opt, idx) => {
                  const selected = mcqAns[currentQuestion.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`hsk5-mcq-opt ${selected ? 'is-selected' : ''}`}
                      onClick={() => setMcqAns((p) => ({ ...p, [currentQuestion.id]: idx }))}
                    >
                      <span className="hsk5-mcq-letter">{String.fromCharCode(65 + idx)}</span>
                      <span className="hanzi">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Writing Part 1: Q91-98 Word Order */}
          {currentQuestion && stage === 'writing' && qOffset < 8 && currentQuestion.tokens && (() => {
            const shuffled = shuffleTokens(currentQuestion.tokens, currentQuestion.id);
            const picked = orderAns[currentQuestion.id] ?? [];
            return (
              <div className="hsk5-q-card">
                <div className="hsk5-q-section">VIẾT PHẦN 1 · SẮP XẾP CÂU (Q91–Q98)</div>
                <h3 className="hsk5-q-prompt">{currentQuestion.promptVi}</h3>
                <div className="hsk5-order-tray">
                  {picked.length === 0 ? (
                    <span className="hsk5-order-placeholder">Bấm chọn lần lượt các mảnh từ để ghép câu…</span>
                  ) : (
                    picked.map((idx, pos) => (
                      <button
                        key={`${idx}-${pos}`}
                        type="button"
                        className="hsk5-token is-picked hanzi"
                        onClick={() =>
                          setOrderAns((prev) => ({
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
                <div className="hsk5-order-bank" style={{ marginTop: 10 }}>
                  {shuffled.map((tok, i) => {
                    const used = picked.includes(i);
                    return (
                      <button
                        key={`${tok}-${i}`}
                        type="button"
                        disabled={used}
                        className={`hsk5-token hanzi ${used ? 'is-used' : ''}`}
                        onClick={() =>
                          setOrderAns((prev) => ({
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
          })()}

          {/* Writing Part 2: Q99 5-Keyword Essay */}
          {stage === 'writing' && qOffset === 8 && (
            <div className="hsk5-q-card">
              <div className="hsk5-q-section">VIẾT PHẦN 2 · CÂU 99 (VIẾT ~80 CHỮ DÙNG 5 TỪ KHÓA)</div>
              <h3 className="hsk5-q-prompt">
                Hãy dùng bộ gõ tiếng Trung (Pinyin) viết 1 đoạn văn khoảng 80 chữ Hán có đủ 5 từ sau:
              </h3>
              <div className="cbt-kw-row">
                {paper.q99Prompt.keywords.map((kw) => {
                  const used = q99Text.includes(kw.hanzi);
                  return (
                    <span key={kw.hanzi} className={`cbt-kw-chip ${used ? 'is-used' : ''}`}>
                      {used && <CheckCircle2 size={13} />} <b className="hanzi">{kw.hanzi}</b> ({kw.meaning})
                    </span>
                  );
                })}
              </div>
              <div className="cbt-char-count">
                Số chữ Hán hiện tại: <strong>{countHanziChars(q99Text)}</strong> / ~80–100 chữ
              </div>
              <textarea
                className="hsk5-essay-textarea hanzi"
                rows={7}
                value={q99Text}
                onChange={(e) => setQ99Text(e.target.value)}
                placeholder="Gõ đoạn văn tiếng Trung khoảng 80 chữ tại đây..."
              />
            </div>
          )}

          {/* Writing Part 2: Q100 Picture Essay */}
          {stage === 'writing' && qOffset === 9 && (
            <div className="hsk5-q-card">
              <div className="hsk5-q-section">VIẾT PHẦN 2 · CÂU 100 (VIẾT ~80 CHỮ NHÌN TRANH)</div>
              <h3 className="hsk5-q-prompt">
                Quan sát bức tranh sau và viết đoạn văn khoảng 80 chữ Hán miêu tả nội dung / ý nghĩa:
              </h3>
              <div className="cbt-pic-wrap">
                <img src={paper.q100Prompt.imageSrc} alt={paper.q100Prompt.imageAlt} className="cbt-pic-img" />
              </div>
              <div className="cbt-char-count">
                Số chữ Hán hiện tại: <strong>{countHanziChars(q100Text)}</strong> / ~80–100 chữ
              </div>
              <textarea
                className="hsk5-essay-textarea hanzi"
                rows={7}
                value={q100Text}
                onChange={(e) => setQ100Text(e.target.value)}
                placeholder="Gõ đoạn văn tiếng Trung miêu tả bức tranh (~80 chữ)..."
              />
            </div>
          )}

          {/* Bottom nav */}
          <div className="hsk5-runner-nav">
            <button
              type="button"
              className="hsk5-secondary-btn"
              disabled={qOffset === 0}
              onClick={() => {
                stopSpeaking();
                setQOffset((o) => Math.max(0, o - 1));
              }}
            >
              Câu trước
            </button>
            {qOffset < sectionTotal - 1 ? (
              <button
                type="button"
                className="hsk5-primary-btn"
                onClick={() => {
                  stopSpeaking();
                  setQOffset((o) => Math.min(sectionTotal - 1, o + 1));
                }}
              >
                Câu tiếp ({currentQNum + 1}) →
              </button>
            ) : (
              <button
                type="button"
                className="hsk5-primary-btn"
                onClick={() => setConfirmLockOpen(true)}
              >
                {nextActionLabel}
              </button>
            )}
          </div>
        </div>

        {/* Authentic CBT Number Grid */}
        <aside className="cbt-grid-panel" aria-label="Bảng câu hỏi trong phần thi">
          <div className="cbt-grid-title">
            Câu {sectionStartNum}–{sectionStartNum + sectionTotal - 1}
          </div>
          <div className="cbt-num-grid">
            {Array.from({ length: sectionTotal }, (_, idx) => {
              const st = getPillStatus(idx);
              const qNum = sectionStartNum + idx;
              return (
                <button
                  key={qNum}
                  type="button"
                  className={`cbt-num-pill ${idx === qOffset ? 'is-cur' : ''} ${st.done ? 'is-done' : ''} ${st.flag ? 'is-flag' : ''}`}
                  onClick={() => {
                    stopSpeaking();
                    setQOffset(idx);
                  }}
                >
                  {qNum}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="hsk5-secondary-btn hsk5-secondary-btn--sm"
            style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
            onClick={() => setConfirmLockOpen(true)}
          >
            <Lock size={13} /> {nextActionLabel}
          </button>
        </aside>
      </div>
    </div>
  );
}
