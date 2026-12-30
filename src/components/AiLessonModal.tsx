import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Sparkles, Volume2, X } from 'lucide-react';
import { pickRandomPraiseVi, playChime, speakChinese, speakVietnamese } from '../utils/audio';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';

interface AiLessonPayload {
  title: string;
  vocab: { hanzi: string; pinyin: string; meaning: string; emoji: string; tip: string }[];
  dialogue: { speaker: string; hanzi: string; pinyin: string; meaning: string }[];
  quiz: { questionVi: string; options: string[]; correctIndex: number };
  speakHanzi: string;
  speakPinyin: string;
  speakMeaning: string;
}

interface AiLessonModalProps {
  open: boolean;
  childName: string;
  speechRate: number;
  soundFx: boolean;
  onClose: () => void;
  onComplete: (xp: number, coins: number) => void;
}

const QUICK_TOPICS = [
  { label: 'Khủng long', emoji: '🦖' },
  { label: 'Siêu nhân & Robot', emoji: '🤖' },
  { label: 'Bóng đá', emoji: '⚽' },
  { label: 'Du hành vũ trụ', emoji: '🚀' },
  { label: 'Món ăn Việt Nam', emoji: '🍜' },
  { label: 'Biển cả & Cá mập', emoji: '🦈' },
];

export function AiLessonModal({
  open,
  childName,
  speechRate,
  soundFx,
  onClose,
  onComplete,
}: AiLessonModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [topic, setTopic] = useState('Khủng long');
  const [level, setLevel] = useState('HSK 1–3');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lesson, setLesson] = useState<AiLessonPayload | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [rewarded, setRewarded] = useState(false);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const generate = async (chosenTopic: string) => {
    const t = chosenTopic.trim();
    if (!t) return;
    setLoading(true);
    setError('');
    setLesson(null);
    setPicked(null);
    setRewarded(false);

    try {
      const res = await fetch('/api/chao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'lesson',
          topic: t,
          level,
          childName,
        }),
      });
      if (!res.ok) throw new Error('Không tạo được bài học lúc này');
      const data = (await res.json()) as AiLessonPayload;
      if (!data.title || !Array.isArray(data.vocab)) throw new Error('Dữ liệu bài học chưa đủ');
      setLesson(data);
      playChime('correct', soundFx);
      speakVietnamese(`Chao đã tạo xong bài học ${data.title} cho ${childName} rồi nè!`);
    } catch {
      setError('Không kết nối được Gemini AI lúc này. Bé thử lại sau vài giây nhé!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cb-dialog"
      style={{ width: 'min(95vw, 620px)' }}
      aria-labelledby="ai-lesson-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className="dialog-head">
        <h1 id="ai-lesson-title">✨ AI Tạo Bài Học Vô Hạn</h1>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={() => dialogRef.current?.close()}
          aria-label="Đóng"
        >
          <X size={20} />
        </button>
      </div>

      <div className="dialog-body">
        {!lesson ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <ChaoMascot size={62} mood={loading ? 'thinking' : 'happy'} />
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-muted)' }}>
                {childName} thích chủ đề gì hôm nay? <strong>Gemini AI</strong> sẽ soạn ngay 1 bài học mới tinh (từ vựng + hội thoại + câu đố + luyện nói) để học mãi không chán!
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {QUICK_TOPICS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  className="toggle-chip"
                  aria-pressed={topic === t.label}
                  onClick={() => setTopic(t.label)}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="ai-text-input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Hoặc gõ chủ đề bất kỳ bé thích..."
              />
              <select
                aria-label="Chọn cấp độ HSK"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 999,
                  border: '2px solid var(--border)',
                  fontWeight: 700,
                }}
              >
                <option value="HSK 1–2">HSK 1–2 (Dễ)</option>
                <option value="HSK 1–3">HSK 1–3 (Vừa)</option>
                <option value="HSK 4–5">HSK 4–5 (Khó)</option>
              </select>
            </div>

            {error && (
              <div style={{ padding: 10, borderRadius: 12, background: 'var(--coral-soft)', color: 'var(--coral-dark)', fontSize: '0.86rem', fontWeight: 700, marginBottom: 10 }}>
                {error}
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={loading || !topic.trim()}
              onClick={() => void generate(topic)}
            >
              <Sparkles size={20} />
              {loading ? 'Gemini AI đang soạn bài cho Khôi Nguyên...' : `Tạo bài học "${topic}" ngay!`}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: '1.18rem', color: 'var(--brand-dark)' }}>
                {lesson.title}
              </h2>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                onClick={() => setLesson(null)}
              >
                Đổi chủ đề
              </button>
            </div>

            {/* Vocab */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
              {lesson.vocab.map((v, i) => (
                <button
                  key={i}
                  type="button"
                  className="card"
                  style={{ padding: 12, textAlign: 'center', cursor: 'pointer' }}
                  onClick={() => speakChinese(v.hanzi, speechRate)}
                >
                  <div style={{ fontSize: '1.6rem' }}>{v.emoji}</div>
                  <div className="hanzi" style={{ fontSize: '1.35rem', fontWeight: 900 }}>
                    {v.hanzi}
                  </div>
                  <div style={{ fontSize: '0.84rem' }}>
                    <ToneText text={v.pinyin} />
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                    {v.meaning}
                  </div>
                </button>
              ))}
            </div>

            {/* Dialogue */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lesson.dialogue.map((line, i) => (
                <button
                  key={i}
                  type="button"
                  className="dialogue-bubble"
                  style={{ width: '100%' }}
                  onClick={() => speakChinese(line.hanzi, speechRate)}
                >
                  <div className="dialogue-speaker">
                    <span>{line.speaker}</span>
                    <Volume2 size={15} color="var(--brand)" />
                  </div>
                  <div className="hanzi" style={{ fontSize: '1.16rem', fontWeight: 800 }}>
                    {line.hanzi}
                  </div>
                  <ToneText text={line.pinyin} />
                  <div className="dialogue-vi">{line.meaning}</div>
                </button>
              ))}
            </div>

            {/* Quiz */}
            {lesson.quiz && (
              <div className="card" style={{ padding: 14, background: 'var(--surface-soft)' }}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>
                  🎯 {lesson.quiz.questionVi}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {lesson.quiz.options.map((opt, idx) => {
                    const right = picked !== null && idx === lesson.quiz.correctIndex;
                    const wrong = picked === idx && idx !== lesson.quiz.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={picked !== null}
                        className={`option-card ${right ? 'option-card--correct' : wrong ? 'option-card--wrong' : ''}`}
                        style={{ padding: 10 }}
                        onClick={() => {
                          setPicked(idx);
                          if (idx === lesson.quiz.correctIndex) {
                            playChime('correct', soundFx);
                            speakVietnamese(pickRandomPraiseVi(childName));
                          } else {
                            playChime('wrong', soundFx);
                          }
                        }}
                      >
                        <strong>{opt}</strong>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Complete Reward */}
            <button
              type="button"
              className="btn btn-jade btn-lg"
              disabled={rewarded}
              onClick={() => {
                setRewarded(true);
                playChime('complete', soundFx);
                speakVietnamese(`Chúc mừng ${childName}! Con nhận được 30 điểm và 20 Xu vàng!`);
                onComplete(30, 20);
                dialogRef.current?.close();
              }}
            >
              <CheckCircle2 size={20} />
              {rewarded ? 'Đã nhận thưởng!' : 'Hoàn thành bài học (+30 XP · +20 Xu)'}
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
