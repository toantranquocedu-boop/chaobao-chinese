import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  HSK5_DICTATION_ITEMS,
  type Hsk5DictationItem,
} from '../data/hsk5DictationData';
import { playChime, speakChinese } from '../utils/audio';
import {
  gradeDictationSentence,
  type DictationGradeResult,
} from '../utils/hsk5DictationGrader';
import { ToneText } from './ToneText';

interface Hsk5DictationStudioProps {
  showPinyin: boolean;
  soundFx: boolean;
  onDictationCompleted: (xp: number, coins: number, accuracy: number, itemId: string) => void;
  onDictationMistake: (entry: {
    id: string;
    prompt: string;
    hanzi: string;
    pinyin: string;
    wrongChoice: string;
    correctChoice: string;
    explainVi: string;
  }) => void;
}

export function Hsk5DictationStudio({
  showPinyin,
  soundFx,
  onDictationCompleted,
  onDictationMistake,
}: Hsk5DictationStudioProps) {
  const [volFilter, setVolFilter] = useState<'all' | '5上' | '5下'>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [speed, setSpeed] = useState<number>(0.85);
  const [input, setInput] = useState('');
  const [showHintPy, setShowHintPy] = useState(false);
  const [showHintMeaning, setShowHintMeaning] = useState(false);
  const [hintChars, setHintChars] = useState(0);
  const [result, setResult] = useState<DictationGradeResult | null>(null);
  const [doneMap, setDoneMap] = useState<Record<string, number>>({});

  const filtered = useMemo(
    () =>
      volFilter === 'all'
        ? HSK5_DICTATION_ITEMS
        : HSK5_DICTATION_ITEMS.filter((i) => i.volume === volFilter),
    [volFilter]
  );

  const item: Hsk5DictationItem =
    filtered[currentIdx % Math.max(1, filtered.length)] ?? HSK5_DICTATION_ITEMS[0];

  const resetCurrent = (nextIdx = currentIdx) => {
    setCurrentIdx(nextIdx);
    setInput('');
    setResult(null);
    setHintChars(0);
    setShowHintPy(false);
    setShowHintMeaning(false);
  };

  const handlePlay = (rate = speed) => {
    speakChinese(item.hanzi, rate);
  };

  const handleCheck = () => {
    if (!input.trim()) return;
    const graded = gradeDictationSentence(item.hanzi, input);
    setResult(graded);
    setDoneMap((prev) => ({
      ...prev,
      [item.id]: Math.max(prev[item.id] ?? 0, graded.accuracy),
    }));

    if (graded.passed) {
      if (soundFx) playChime('complete', soundFx);
      onDictationCompleted(graded.accuracy === 100 ? 28 : 20, graded.accuracy === 100 ? 12 : 8, graded.accuracy, item.id);
    } else {
      if (soundFx) playChime('wrong', soundFx);
      onDictationMistake({
        id: `h5d-${item.id}`,
        prompt: `[Nghe chép chính tả · ${item.volume}] ${item.topicVi} (${graded.accuracy}%)`,
        hanzi: item.hanzi,
        pinyin: item.pinyin,
        wrongChoice: input.trim(),
        correctChoice: item.hanzi,
        explainVi: `Đúng ${graded.correctCount}/${graded.totalExpected} chữ (${graded.wrongCount} sai, ${graded.missingCount} thiếu, ${graded.extraCount} thừa). Nghĩa: ${item.meaningVi}`,
      });
    }
  };

  const plainChars = item.hanzi.replace(/[，。！？、]/g, '');
  const revealedPrefix = hintChars > 0 ? plainChars.slice(0, hintChars) : '';
  const masteredCount = Object.values(doneMap).filter((v) => v >= 85).length;

  return (
    <div className="hsk5-dict-pane">
      <div className="hsk5-dict-top">
        <div className="hsk5-unit-filter">
          {(['all', '5上', '5下'] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={`hsk5-filter-btn ${volFilter === v ? 'is-active' : ''}`}
              onClick={() => {
                setVolFilter(v);
                resetCurrent(0);
              }}
            >
              {v === 'all' ? `Tất cả (${HSK5_DICTATION_ITEMS.length})` : `Tập ${v}`}
            </button>
          ))}
        </div>
        <div className="hsk5-dict-stat">
          <CheckCircle2 size={15} /> Đã đạt chuẩn: <strong>{masteredCount}/{HSK5_DICTATION_ITEMS.length}</strong>
        </div>
      </div>

      {/* Sentence selector strip */}
      <div className="hsk5-dict-strip">
        {filtered.map((d, idx) => {
          const isCur = idx === currentIdx % Math.max(1, filtered.length);
          const best = doneMap[d.id];
          return (
            <button
              key={d.id}
              type="button"
              className={`hsk5-dict-dot ${isCur ? 'is-active' : ''} ${best && best >= 85 ? 'is-done' : ''}`}
              onClick={() => resetCurrent(idx)}
              title={`${d.volume} · ${d.topicVi}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <article className="hsk5-dict-card">
        <div className="hsk5-dict-card-head">
          <div>
            <span className="hsk5-reading-badge">{item.volume} · {item.difficulty}</span>
            <h3 className="hsk5-dict-topic">{item.topicVi}</h3>
          </div>
          <div className="hsk5-dict-speeds" role="group" aria-label="Tốc độ nghe">
            {[0.65, 0.85, 1.0].map((r) => (
              <button
                key={r}
                type="button"
                className={`hsk5-speed-btn ${speed === r ? 'is-active' : ''}`}
                onClick={() => setSpeed(r)}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>

        {/* Big audio CTA */}
        <div className="hsk5-dict-audio-bar">
          <button
            type="button"
            className="hsk5-primary-btn"
            onClick={() => handlePlay(speed)}
          >
            <Headphones size={17} /> Nghe câu ({speed}x)
          </button>
          <button
            type="button"
            className="hsk5-secondary-btn"
            onClick={() => handlePlay(0.6)}
          >
            <Volume2 size={15} /> Nghe thật chậm
          </button>
          <button
            type="button"
            className="hsk5-secondary-btn"
            onClick={() => setHintChars((c) => Math.min(plainChars.length, c + 2))}
          >
            Gợi ý +2 chữ
          </button>
          <button
            type="button"
            className="hsk5-secondary-btn"
            onClick={() => setShowHintPy((v) => !v)}
          >
            {showHintPy ? <EyeOff size={14} /> : <Eye size={14} />} Pinyin
          </button>
          <button
            type="button"
            className="hsk5-secondary-btn"
            onClick={() => setShowHintMeaning((v) => !v)}
          >
            Nghĩa Việt
          </button>
        </div>

        {(revealedPrefix || (showHintPy && showPinyin) || showHintMeaning) && (
          <div className="hsk5-dict-hints">
            {revealedPrefix && (
              <div>
                Gợi ý đầu câu: <strong className="hanzi">{revealedPrefix}…</strong>
              </div>
            )}
            {showHintPy && showPinyin && (
              <div>
                <ToneText text={item.pinyin} className="hsk5-pinyin-sm" />
              </div>
            )}
            {showHintMeaning && <div className="hsk5-dict-hint-vi">Nghĩa: {item.meaningVi}</div>}
          </div>
        )}

        <label htmlFor="hsk5-dict-input" className="sr-only">
          Gõ lại câu tiếng Trung bạn nghe được
        </label>
        <input
          id="hsk5-dict-input"
          type="text"
          className="hsk5-dict-input hanzi"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim()) handleCheck();
          }}
          placeholder="Gõ lại đúng câu chữ Hán vừa nghe được…"
          autoComplete="off"
        />

        <div className="hsk5-essay-actions">
          <button
            type="button"
            className="btn btn-sun btn-sm"
            disabled={!input.trim()}
            onClick={handleCheck}
          >
            <Sparkles size={15} /> Chấm từng chữ
          </button>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => resetCurrent(currentIdx)}>
            <RotateCcw size={14} /> Làm lại câu này
          </button>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => resetCurrent((currentIdx + 1) % filtered.length)}
          >
            Câu tiếp theo →
          </button>
        </div>

        {/* Character-by-character diff panel */}
        {result && (
          <div className={`hsk5-dict-result ${result.passed ? 'is-pass' : 'is-fail'}`} role="status">
            <div className="hsk5-dict-res-head">
              <strong>
                Độ chính xác: {result.accuracy}% ({result.correctCount}/{result.totalExpected} chữ)
              </strong>
              <span>
                {result.passed
                  ? 'Xuất sắc! Đã ghi nhận thưởng XP/Xu.'
                  : 'Đã tự động lưu vào Ôn tập lỗi sai để bạn luyện lại.'}
              </span>
            </div>

            <div className="hsk5-dict-legend">
              <span className="is-correct">● Đúng</span>
              <span className="is-wrong">● Sai ({result.wrongCount})</span>
              <span className="is-missing">● Thiếu ({result.missingCount})</span>
              <span className="is-extra">● Thừa ({result.extraCount})</span>
            </div>

            <div className="hsk5-diff-chips hanzi" aria-label="Kết quả chấm từng chữ Hán">
              {result.diffs.map((d, idx) => (
                <span
                  key={idx}
                  className={`hsk5-diff-char is-${d.status}`}
                  title={
                    d.status === 'correct'
                      ? 'Đúng'
                      : d.status === 'wrong'
                        ? `Bạn gõ "${d.actual}", đáp án "${d.expected}"`
                        : d.status === 'missing'
                          ? `Thiếu chữ "${d.expected}"`
                          : `Thừa chữ "${d.actual}"`
                  }
                >
                  {d.status === 'wrong' ? (
                    <>
                      <small>{d.actual}</small>
                      <b>{d.expected}</b>
                    </>
                  ) : d.status === 'missing' ? (
                    <b>{d.expected}</b>
                  ) : (
                    <span>{d.actual ?? d.expected}</span>
                  )}
                </span>
              ))}
            </div>

            <div className="hsk5-dict-answer">
              <div className="hanzi">
                <strong>Đáp án chuẩn:</strong> {item.hanzi}
              </div>
              {showPinyin && <ToneText text={item.pinyin} className="hsk5-pinyin-sm" />}
              <div className="hsk5-dict-hint-vi">{item.meaningVi}</div>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
