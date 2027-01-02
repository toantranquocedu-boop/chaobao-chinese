import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  PenTool,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  HSK5_Q100_PICTURE_PROMPTS,
  gradePictureEssay,
} from '../data/hsk5CbtData';
import {
  HSK5_ESSAY_PROMPTS,
  HSK5_KEY_HANZI,
} from '../data/hsk5WritingData';
import { playChime, speakChinese } from '../utils/audio';
import {
  countHanziChars,
  gradeHsk5Essay,
  type EssayGradeResult,
} from '../utils/hsk5EssayGrader';
import { HanziTracer } from './HanziTracer';
import { ToneText } from './ToneText';

interface Hsk5WritingStudioProps {
  childName: string;
  showPinyin: boolean;
  speechRate: number;
  soundFx: boolean;
  onEssayGraded: (xp: number, coins: number, score: number, topicTitle: string) => void;
  onHanziDone: (char: string) => void;
}

export function Hsk5WritingStudio({
  childName,
  showPinyin,
  speechRate,
  soundFx,
  onEssayGraded,
  onHanziDone,
}: Hsk5WritingStudioProps) {
  const [mode, setMode] = useState<'essay' | 'picture' | 'hanzi'>('essay');
  const [picIdx, setPicIdx] = useState(0);
  const [picText, setPicText] = useState('');
  const [picResult, setPicResult] = useState<{ score: number; hanziCount: number; matchedVocab: string[]; feedbackVi: string } | null>(null);
  const [picShowSample, setPicShowSample] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);
  const [essayText, setEssayText] = useState('');
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState<EssayGradeResult | null>(null);
  const [showSample, setShowSample] = useState(false);

  // Hanzi tracer state
  const [unitFilter, setUnitFilter] = useState<number>(0);
  const [selectedCharIdx, setSelectedCharIdx] = useState(0);
  const [masteredChars, setMasteredChars] = useState<Record<string, boolean>>({});

  const prompt = HSK5_ESSAY_PROMPTS[promptIdx] ?? HSK5_ESSAY_PROMPTS[0];
  const hanziCount = countHanziChars(essayText);

  const keywordStatus = useMemo(
    () =>
      prompt.keywords.map((k) => ({
        ...k,
        used: essayText.includes(k.hanzi),
      })),
    [prompt, essayText]
  );
  const usedCount = keywordStatus.filter((k) => k.used).length;

  const filteredHanzi = useMemo(
    () => (unitFilter === 0 ? HSK5_KEY_HANZI : HSK5_KEY_HANZI.filter((h) => h.unit === unitFilter)),
    [unitFilter]
  );
  const activeHanzi = filteredHanzi[selectedCharIdx % Math.max(1, filteredHanzi.length)] ?? HSK5_KEY_HANZI[0];

  const handleSelectPrompt = (idx: number) => {
    setPromptIdx(idx);
    setEssayText('');
    setResult(null);
    setShowSample(false);
  };

  const handleInsertKeyword = (kw: string) => {
    setEssayText((prev) => (prev ? `${prev}${kw}` : kw));
    if (soundFx) playChime('tap', soundFx);
  };

  const handleGrade = async () => {
    if (grading || hanziCount < 10) return;
    setGrading(true);
    try {
      const graded = await gradeHsk5Essay({
        prompt,
        essay: essayText,
        childName,
      });
      setResult(graded);
      const xp = graded.score >= 85 ? 55 : graded.score >= 70 ? 40 : 28;
      const coins = graded.score >= 85 ? 25 : graded.score >= 70 ? 15 : 10;
      onEssayGraded(xp, coins, graded.score, prompt.titleVi);
      if (soundFx) playChime('complete', soundFx);
    } finally {
      setGrading(false);
    }
  };

  const handleTracerComplete = () => {
    const ch = activeHanzi.char;
    if (!masteredChars[ch]) {
      setMasteredChars((prev) => ({ ...prev, [ch]: true }));
      onHanziDone(ch);
      if (soundFx) playChime('correct', soundFx);
    }
  };

  return (
    <div className="hsk5-write-pane">
      {/* Mode switcher */}
      <div className="hsk5-subswitch" role="tablist" aria-label="Chọn chế độ luyện viết">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'essay'}
          className={`hsk5-subswitch-btn ${mode === 'essay' ? 'is-active' : ''}`}
          onClick={() => setMode('essay')}
        >
          <Sparkles size={15} /> Q99: 5 từ khóa ({HSK5_ESSAY_PROMPTS.length} đề)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'picture'}
          className={`hsk5-subswitch-btn ${mode === 'picture' ? 'is-active' : ''}`}
          onClick={() => setMode('picture')}
        >
          <ImageIcon size={15} /> Q100: Nhìn tranh ({HSK5_Q100_PICTURE_PROMPTS.length} đề)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'hanzi'}
          className={`hsk5-subswitch-btn ${mode === 'hanzi' ? 'is-active' : ''}`}
          onClick={() => setMode('hanzi')}
        >
          <PenTool size={15} /> Luyện viết nét Hán tự ({HSK5_KEY_HANZI.length} chữ)
        </button>
      </div>

      {/* ============ SUB-MODE 1: HSK 5 PART 2 ESSAY GRADER ============ */}
      {mode === 'essay' && (
        <div className="hsk5-essay-wrap">
          {/* Prompt Picker */}
          <div className="hsk5-prompt-strip">
            {HSK5_ESSAY_PROMPTS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className={`hsk5-prompt-chip ${idx === promptIdx ? 'is-active' : ''}`}
                onClick={() => handleSelectPrompt(idx)}
              >
                <span>Đơn vị {p.unit}</span>
                <strong>{p.titleVi}</strong>
              </button>
            ))}
          </div>

          <div className="hsk5-essay-card">
            <div className="hsk5-essay-top">
              <div>
                <div className="hsk5-kicker">{prompt.themeVi}</div>
                <h3 className="hsk5-essay-title">{prompt.titleVi}</h3>
              </div>
              <div className={`hsk5-char-meter ${hanziCount >= prompt.targetMinChars ? 'is-ok' : ''}`}>
                <strong>{hanziCount}</strong> / {prompt.targetMinChars}–{prompt.targetMaxChars} chữ Hán
              </div>
            </div>

            {/* 5 Mandatory Keywords */}
            <div className="hsk5-kw-row">
              <div className="hsk5-kw-head">
                Từ khóa bắt buộc ({usedCount}/{prompt.keywords.length}) — bấm để chèn nhanh:
              </div>
              <div className="hsk5-kw-list">
                {keywordStatus.map((kw) => (
                  <button
                    key={kw.hanzi}
                    type="button"
                    className={`hsk5-kw-btn ${kw.used ? 'is-used' : ''}`}
                    onClick={() => handleInsertKeyword(kw.hanzi)}
                  >
                    {kw.used && <Check size={13} />}
                    <span className="hanzi">{kw.hanzi}</span>
                    {showPinyin && <span className="hsk5-kw-py">{kw.pinyin}</span>}
                    <span className="hsk5-kw-vi">{kw.meaning}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Outline Guide */}
            <div className="hsk5-outline-box">
              <strong>Gợi ý dàn ý nhanh:</strong>
              <ul>
                {prompt.outlineHintsVi.map((hint, i) => (
                  <li key={i}>{hint}</li>
                ))}
              </ul>
              <div className="hsk5-connectors-line">
                Liên từ ăn điểm: {prompt.recommendedConnectors.join(' · ')}
              </div>
            </div>

            {/* Essay Editor */}
            <label htmlFor="hsk5-essay-input" className="sr-only">
              Nhập bài văn tiếng Trung HSK 5
            </label>
            <textarea
              id="hsk5-essay-input"
              className="hsk5-essay-textarea hanzi"
              rows={5}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Gõ đoạn văn khoảng 80 chữ Hán kết nối đủ 5 từ khóa trên… (Ví dụ: 我的爷爷奶奶结婚五十年了，一直非常恩爱……)"
            />

            <div className="hsk5-essay-actions">
              <button
                type="button"
                className="btn btn-sun btn-sm"
                disabled={grading || hanziCount < 10}
                onClick={handleGrade}
              >
                {grading ? (
                  <>
                    <Loader2 size={16} className="spin" /> Đang chấm bài...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} /> Chấm điểm bài văn
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setShowSample((v) => !v)}
              >
                {showSample ? 'Ẩn bài mẫu' : 'Xem bài mẫu'}
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => {
                  setEssayText('');
                  setResult(null);
                }}
              >
                <RotateCcw size={15} /> Viết lại
              </button>
            </div>

            {/* Model Essay Toggle */}
            {showSample && (
              <div className="hsk5-sample-box">
                <div className="hsk5-sample-head">
                  <strong>Bài văn mẫu tham khảo ({countHanziChars(prompt.sampleHanzi)} chữ Hán)</strong>
                  <button
                    type="button"
                    className="hsk5-inline-play"
                    onClick={() => speakChinese(prompt.sampleHanzi, speechRate)}
                    aria-label="Nghe bài văn mẫu"
                  >
                    <Volume2 size={15} />
                  </button>
                </div>
                <p className="hsk5-sample-zh hanzi">{prompt.sampleHanzi}</p>
                {showPinyin && <ToneText text={prompt.samplePinyin} className="hsk5-pinyin-sm" />}
                <p className="hsk5-sample-vi">{prompt.sampleMeaningVi}</p>
              </div>
            )}

            {/* Grading Result */}
            {result && (
              <div className="hsk5-grade-panel" role="status">
                <div className="hsk5-grade-head">
                  <div className="hsk5-grade-score">
                    <strong>{result.score}</strong>
                    <span>/ 100</span>
                  </div>
                  <div className="hsk5-grade-meta">
                    <div className="hsk5-grade-label">
                      <CheckCircle2 size={16} /> {result.gradeLabel}
                      <span className="hsk5-source-tag">
                        {result.source === 'gemini' ? 'Giám khảo AI' : 'Chấm Rubric nhanh'}
                      </span>
                    </div>
                    <p>{result.summaryVi}</p>
                  </div>
                </div>

                <div className="hsk5-rubric-grid">
                  {[
                    { label: 'Nội dung & Từ khóa', val: result.subScores.content },
                    { label: 'Ngữ pháp', val: result.subScores.grammar },
                    { label: 'Từ vựng', val: result.subScores.vocab },
                    { label: 'Mạch lạc', val: result.subScores.coherence },
                  ].map((r) => (
                    <div key={r.label} className="hsk5-rubric-item">
                      <div className="hsk5-rubric-top">
                        <span>{r.label}</span>
                        <strong>{r.val}</strong>
                      </div>
                      <progress className="cb-progress" value={r.val} max={100} />
                    </div>
                  ))}
                </div>

                {result.corrections.length > 0 && (
                  <div className="hsk5-grade-section">
                    <strong>Chỉnh sửa câu chữ:</strong>
                    {result.corrections.map((c, idx) => (
                      <div key={idx} className="hsk5-fix-row">
                        <div className="hsk5-fix-old hanzi">✗ {c.original}</div>
                        <div className="hsk5-fix-new hanzi">✓ {c.improved}</div>
                        <div className="hsk5-fix-why">{c.reasonVi}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="hsk5-grade-cols">
                  <div>
                    <strong>Điểm mạnh:</strong>
                    <ul>
                      {result.strengthsVi.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong>Gợi ý nâng điểm:</strong>
                    <ul>
                      {result.suggestionsVi.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {result.improvedEssayHanzi && (
                  <div className="hsk5-sample-box">
                    <div className="hsk5-sample-head">
                      <strong>Phiên bản nâng cấp gợi ý</strong>
                      <button
                        type="button"
                        className="hsk5-inline-play"
                        onClick={() => speakChinese(result.improvedEssayHanzi, speechRate)}
                        aria-label="Nghe bài văn nâng cấp"
                      >
                        <Volume2 size={15} />
                      </button>
                    </div>
                    <p className="hsk5-sample-zh hanzi">{result.improvedEssayHanzi}</p>
                    {showPinyin && (
                      <ToneText text={result.improvedEssayPinyin} className="hsk5-pinyin-sm" />
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ SUB-MODE 2: Q100 PICTURE-BASED 80-CHAR ESSAY ============ */}
      {mode === 'picture' && (() => {
        const curPic = HSK5_Q100_PICTURE_PROMPTS[picIdx] ?? HSK5_Q100_PICTURE_PROMPTS[0];
        const picCount = countHanziChars(picText);
        return (
          <div className="hsk5-essay-wrap">
            <div className="hsk5-prompt-strip">
              {HSK5_Q100_PICTURE_PROMPTS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  className={`hsk5-prompt-chip ${idx === picIdx ? 'is-active' : ''}`}
                  onClick={() => {
                    setPicIdx(idx);
                    setPicText('');
                    setPicResult(null);
                    setPicShowSample(false);
                  }}
                >
                  <strong>Q100 · Đề {idx + 1}</strong>
                  <span>{p.titleVi}</span>
                </button>
              ))}
            </div>

            <div className="hsk5-q-card">
              <div className="cbt-pic-wrap">
                <img src={curPic.imageSrc} alt={curPic.imageAlt} className="cbt-pic-img" />
              </div>
              <div className="hsk5-outline-box">
                <strong>Gợi ý dàn ý Q100 (~80 chữ Hán):</strong>
                <ul>
                  {curPic.sceneHintsVi.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
              <div className="cbt-kw-row">
                {curPic.suggestedVocab.map((w) => {
                  const used = picText.includes(w);
                  return (
                    <button
                      key={w}
                      type="button"
                      className={`hsk5-kw-btn ${used ? 'is-used' : ''}`}
                      onClick={() => {
                        setPicText((prev) => `${prev}${w}`);
                        if (soundFx) playChime('tap', soundFx);
                      }}
                    >
                      <span className="hanzi">{w}</span>
                    </button>
                  );
                })}
              </div>
              <div className="cbt-char-count">
                Số chữ Hán hiện tại: <strong>{picCount}</strong> / {curPic.targetMinChars}–{curPic.targetMaxChars} chữ
              </div>
              <textarea
                className="hsk5-essay-textarea hanzi"
                rows={5}
                value={picText}
                onChange={(e) => setPicText(e.target.value)}
                placeholder="Quan sát bức tranh và gõ đoạn văn tiếng Trung khoảng 80 chữ Hán..."
              />
              <div className="hsk5-essay-actions">
                <button
                  type="button"
                  className="btn btn-sun btn-sm"
                  disabled={picCount < 8}
                  onClick={() => {
                    const res = gradePictureEssay(curPic, picText);
                    setPicResult(res);
                    const xp = res.score >= 80 ? 55 : 32;
                    onEssayGraded(xp, res.score >= 80 ? 22 : 12, res.score, `Q100: ${curPic.titleVi}`);
                    if (soundFx) playChime('complete', soundFx);
                  }}
                >
                  <Sparkles size={16} /> Chấm bài Q100
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => setPicShowSample((v) => !v)}
                >
                  {picShowSample ? 'Ẩn bài mẫu' : 'Xem bài mẫu'}
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    setPicText('');
                    setPicResult(null);
                  }}
                >
                  <RotateCcw size={15} /> Viết lại
                </button>
              </div>
              {picResult && (
                <div className="hsk5-grade-panel" style={{ marginTop: 12 }}>
                  <div className="hsk5-grade-head">
                    <div className="hsk5-grade-score">
                      <strong>{picResult.score}</strong>/100
                    </div>
                    <div className="hsk5-grade-meta">
                      <p>{picResult.feedbackVi}</p>
                    </div>
                  </div>
                </div>
              )}
              {picShowSample && (
                <div className="hsk5-sample-box" style={{ marginTop: 12 }}>
                  <div className="hsk5-sample-head">
                    <strong>Bài văn mẫu Q100 ({countHanziChars(curPic.sampleHanzi)} chữ)</strong>
                    <button
                      type="button"
                      className="hsk5-inline-play"
                      onClick={() => speakChinese(curPic.sampleHanzi, speechRate)}
                      aria-label="Nghe bài mẫu Q100"
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                  <p className="hsk5-sample-zh hanzi">{curPic.sampleHanzi}</p>
                  {showPinyin && <ToneText text={curPic.samplePinyin} className="hsk5-pinyin-sm" />}
                  <p className="hsk5-sample-vi">{curPic.sampleMeaningVi}</p>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ============ SUB-MODE 3: HANZI STROKE-ORDER STUDIO ============ */}
      {mode === 'hanzi' && (
        <div className="hsk5-hanzi-studio">
          <div className="hsk5-unit-filter">
            {[0, 1, 2, 3, 4, 5, 6].map((u) => (
              <button
                key={u}
                type="button"
                className={`hsk5-filter-btn ${unitFilter === u ? 'is-active' : ''}`}
                onClick={() => {
                  setUnitFilter(u);
                  setSelectedCharIdx(0);
                }}
              >
                {u === 0 ? 'Tất cả' : `Đơn vị ${u}`}
              </button>
            ))}
          </div>

          <div className="hsk5-hanzi-layout">
            <div className="hsk5-hanzi-grid">
              {filteredHanzi.map((item, idx) => {
                const isActive = item.char === activeHanzi.char;
                const isDone = Boolean(masteredChars[item.char]);
                return (
                  <button
                    key={item.char}
                    type="button"
                    className={`hsk5-hanzi-tile ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                    onClick={() => setSelectedCharIdx(idx)}
                  >
                    <span className="hanzi hsk5-hanzi-big">{item.char}</span>
                    {showPinyin && <span className="hsk5-hanzi-py">{item.pinyin}</span>}
                    {isDone && <Check size={12} className="hsk5-hanzi-check" />}
                  </button>
                );
              })}
            </div>

            <div className="hsk5-tracer-card">
              <div className="hsk5-tracer-head">
                <div>
                  <div className="hsk5-tracer-zh">
                    <span className="hanzi">{activeHanzi.char}</span>
                    <button
                      type="button"
                      className="hsk5-inline-play"
                      onClick={() => speakChinese(activeHanzi.wordExample, speechRate)}
                      aria-label={`Nghe ${activeHanzi.wordExample}`}
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                  {showPinyin && (
                    <ToneText
                      text={`${activeHanzi.pinyin} · ${activeHanzi.wordPinyin}`}
                      className="hsk5-pinyin-sm"
                    />
                  )}
                  <div className="hsk5-tracer-mean">
                    <strong>{activeHanzi.meaning}</strong> — Từ ghép: <span className="hanzi">{activeHanzi.wordExample}</span>
                  </div>
                </div>
                <div className="hsk5-tracer-meta">
                  <div>Bộ: <strong className="hanzi">{activeHanzi.radical}</strong></div>
                  <div>{activeHanzi.strokes} nét</div>
                </div>
              </div>

              <div className="hsk5-tracer-tip">💡 {activeHanzi.tipVi}</div>

              <HanziTracer key={activeHanzi.char} char={activeHanzi.char} onComplete={handleTracerComplete} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
