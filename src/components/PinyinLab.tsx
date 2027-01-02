import { useState } from 'react';
import { Gamepad2, RotateCcw, Sparkles, Turtle, Volume2 } from 'lucide-react';
import { FINALS, INITIALS, TONE_CARDS, TONE_QUIZ_ITEMS } from '../data/pinyinData';
import type { ToneQuizItem } from '../data/pinyinData';
import { pickRandomPraiseVi, playChime, speakChinese, speakVietnamese } from '../utils/audio';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';
import pinyinScene from '../assets/images/hsk5_scene_guilin.webp';

interface PinyinLabProps {
  speechRate: number;
  soundFx: boolean;
  onEarnXp: (xp: number) => void;
}

type PinyinTab = 'tones' | 'initials' | 'finals' | 'quiz';

function pickRandomQuiz(exclude?: string): ToneQuizItem {
  const pool = TONE_QUIZ_ITEMS.filter((i) => i.hanzi !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function PinyinLab({ speechRate, soundFx, onEarnXp }: PinyinLabProps) {
  const [activeTab, setActiveTab] = useState<PinyinTab>('tones');
  const [quizItem, setQuizItem] = useState<ToneQuizItem>(() => pickRandomQuiz());
  const [pickedTone, setPickedTone] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  const [activeHint, setActiveHint] = useState<string>('Bấm vào bất kỳ ô nào để nghe phát âm chuẩn nhé!');

  const handleGuess = (tone: 1 | 2 | 3 | 4) => {
    if (pickedTone !== null) return;
    setPickedTone(tone);
    if (tone === quizItem.tone) {
      playChime('correct', soundFx);
      speakVietnamese(pickRandomPraiseVi());
      setCombo((c) => c + 1);
      onEarnXp(5);
    } else {
      playChime('wrong', soundFx);
      setCombo(0);
    }
  };

  const nextQuiz = () => {
    const next = pickRandomQuiz(quizItem.hanzi);
    setQuizItem(next);
    setPickedTone(null);
    speakChinese(next.hanzi, speechRate);
  };

  return (
    <div>
      <div
        className="section-header cb-scenic-hero"
        style={{
          ['--cb-hero-color' as string]: '#0f4c81',
          ['--cb-hero-img' as string]: `url(${pinyinScene})`,
        }}
      >
        <div>
          <div className="cb-scenic-kicker">NỀN TẢNG PHÁT ÂM CHUẨN BẮC KINH</div>
          <h1>Phòng Luyện Pinyin &amp; 4 Thanh Điệu</h1>
          <p>Chạm để nghe từng âm chuẩn Bắc Kinh — nền tảng giúp bé nói hay từ ngày đầu!</p>
        </div>
        <ChaoMascot size={64} mood="happy" />
      </div>

      {/* Accessible Tablist (modern-web-guidance: single row, underline indicator) */}
      <div className="cb-tablist" role="tablist" aria-label="Các mục luyện Pinyin">
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={activeTab === 'tones'}
          onClick={() => setActiveTab('tones')}
        >
          4 Thanh điệu
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={activeTab === 'initials'}
          onClick={() => setActiveTab('initials')}
        >
          Thanh mẫu (23)
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={activeTab === 'finals'}
          onClick={() => setActiveTab('finals')}
        >
          Vận mẫu (15)
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={activeTab === 'quiz'}
          onClick={() => {
            setActiveTab('quiz');
            speakChinese(quizItem.hanzi, speechRate);
          }}
        >
          <Gamepad2 size={16} /> Trò chơi đoán thanh
        </button>
      </div>

      {/* Panel: 4 Tones */}
      {activeTab === 'tones' && (
        <div role="tabpanel">
          <div className="tone-card-grid">
            {TONE_CARDS.map((t) => (
              <button
                key={t.tone}
                type="button"
                className="tone-card"
                style={{ borderTop: `5px solid ${t.color}` }}
                onClick={() => speakChinese(t.sampleHanzi, speechRate)}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: t.color }}>
                  {t.title} ({t.contour})
                </div>
                <svg width="100" height="64" viewBox="0 0 100 64" style={{ margin: '4px auto', display: 'block' }} aria-hidden="true">
                  <line x1="10" y1="14" x2="90" y2="14" stroke="#E2EAF5" strokeDasharray="3 3" />
                  <line x1="10" y1="34" x2="90" y2="34" stroke="#E2EAF5" strokeDasharray="3 3" />
                  <line x1="10" y1="54" x2="90" y2="54" stroke="#E2EAF5" strokeDasharray="3 3" />
                  <path d={t.svgPath} stroke={t.color} strokeWidth="6" strokeLinecap="round" fill="none" />
                </svg>
                <div className="hanzi" style={{ fontSize: '1.9rem', fontWeight: 900 }}>
                  {t.sampleHanzi}
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, color: t.color }}>
                  {t.samplePinyin}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                  {t.meaning}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', lineHeight: 1.35 }}>
                  {t.kidTip}
                </div>
              </button>
            ))}
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <strong>Mẹo nghe nhanh của ChaoBao:</strong>{' '}
              <span style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                Bấm lần lượt 4 chữ 媽/妈 麻 马 骂 để tai bé phân biệt rõ cao — lên — uốn — xuống!
              </span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => speakChinese('妈，麻，马，骂', 0.72)}
            >
              <Volume2 size={16} /> Nghe cả 4 thanh
            </button>
          </div>
        </div>
      )}

      {/* Panel: Initials */}
      {activeTab === 'initials' && (
        <div role="tabpanel">
          <div
            style={{
              background: 'var(--brand-soft)',
              border: '1.5px solid #b5d5ff',
              padding: '10px 14px',
              borderRadius: 14,
              marginBottom: 14,
              fontSize: '0.88rem',
              fontWeight: 700,
              color: 'var(--brand-dark)',
            }}
          >
            {activeHint}
          </div>
          <div className="pinyin-grid">
            {INITIALS.map((cell) => (
              <button
                key={cell.symbol}
                type="button"
                className="pinyin-tile"
                onClick={() => {
                  speakChinese(cell.say, speechRate);
                  setActiveHint(`Âm "${cell.symbol}" đọc ${cell.viHint} — ví dụ: ${cell.example}`);
                }}
              >
                <strong style={{ color: 'var(--brand-dark)' }}>{cell.symbol}</strong>
                <span>{cell.say}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Panel: Finals */}
      {activeTab === 'finals' && (
        <div role="tabpanel">
          <div
            style={{
              background: 'var(--jade-soft)',
              border: '1.5px solid #9be2bd',
              padding: '10px 14px',
              borderRadius: 14,
              marginBottom: 14,
              fontSize: '0.88rem',
              fontWeight: 700,
              color: 'var(--jade-dark)',
            }}
          >
            {activeHint}
          </div>
          <div className="pinyin-grid">
            {FINALS.map((cell) => (
              <button
                key={cell.symbol}
                type="button"
                className="pinyin-tile"
                onClick={() => {
                  speakChinese(cell.say, speechRate);
                  setActiveHint(`Vần "${cell.symbol}" gần âm "${cell.viHint}" — ví dụ: ${cell.example}`);
                }}
              >
                <strong style={{ color: 'var(--jade-dark)' }}>{cell.symbol}</strong>
                <span>{cell.say}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Panel: Tone Guess Game */}
      {activeTab === 'quiz' && (
        <div role="tabpanel" className="card" style={{ textAlign: 'center', maxWidth: 580, margin: '0 auto', padding: 26 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span className="lesson-step-badge" style={{ margin: 0 }}>
              Thử tai tinh
            </span>
            <span style={{ fontWeight: 800, color: 'var(--sun-dark)' }}>
              Chuỗi đúng: {combo} 🔥
            </span>
          </div>

          <p style={{ margin: '0 0 14px', fontWeight: 700, color: 'var(--ink-muted)' }}>
            Bé nghe âm này là thanh mấy?
          </p>

          <div style={{ fontSize: '3.2rem', fontWeight: 900, lineHeight: 1.15 }} className="hanzi">
            {pickedTone !== null ? quizItem.hanzi : '？'}
          </div>
          <div style={{ fontSize: '1.3rem', marginBottom: 16 }}>
            {pickedTone !== null ? (
              <>
                <ToneText text={quizItem.pinyin} /> · <strong>{quizItem.meaning}</strong>
              </>
            ) : (
              <span style={{ color: 'var(--ink-soft)', fontWeight: 700 }}>
                Âm gốc: &ldquo;{quizItem.base}&rdquo;
              </span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 20 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => speakChinese(quizItem.hanzi, speechRate)}
            >
              <Volume2 size={18} /> Nghe lại
            </button>
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => speakChinese(quizItem.hanzi, 0.65)}
            >
              <Turtle size={18} /> Nghe chậm
            </button>
          </div>

          <div className="option-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {TONE_CARDS.slice(0, 4).map((t) => {
              const isCorrect = pickedTone !== null && t.tone === quizItem.tone;
              const isWrong = pickedTone === t.tone && t.tone !== quizItem.tone;
              return (
                <button
                  key={t.tone}
                  type="button"
                  disabled={pickedTone !== null}
                  onClick={() => handleGuess(t.tone as 1 | 2 | 3 | 4)}
                  className={`option-card ${isCorrect ? 'option-card--correct' : isWrong ? 'option-card--wrong' : ''}`}
                  style={{ borderTop: `4px solid ${t.color}` }}
                >
                  <strong style={{ color: t.color, fontSize: '1.1rem' }}>
                    {t.title} ({t.mark})
                  </strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    {t.contour === '55'
                      ? 'Ngang cao'
                      : t.contour === '35'
                        ? 'Đi lên'
                        : t.contour === '214'
                          ? 'Xuống rồi lên'
                          : 'Đi xuống'}
                  </span>
                </button>
              );
            })}
          </div>

          {pickedTone !== null && (
            <div style={{ marginTop: 18 }}>
              <p
                style={{
                  fontWeight: 800,
                  color: pickedTone === quizItem.tone ? 'var(--jade-dark)' : 'var(--coral-dark)',
                  marginBottom: 12,
                }}
              >
                {pickedTone === quizItem.tone ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={18} /> Đúng rồi! +5 điểm XP!
                  </span>
                ) : (
                  `Đây là Thanh ${quizItem.tone} (${quizItem.pinyin}). Bé nghe lại nhé!`
                )}
              </p>
              <button type="button" className="btn btn-primary" onClick={nextQuiz}>
                <RotateCcw size={18} /> Câu tiếp theo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
