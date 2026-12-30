import { useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2, X } from 'lucide-react';
import { speakChinese } from '../utils/audio';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';

interface PlacementTestModalProps {
  open: boolean;
  childName: string;
  speechRate: number;
  onClose: () => void;
  onComplete: (level: number, score: number) => void;
}

const QUESTIONS = [
  {
    prompt: 'Nghe và chọn nghĩa của câu này:',
    hanzi: '你好',
    pinyin: 'nǐ hǎo',
    options: ['Xin chào', 'Tạm biệt', 'Cảm ơn'],
    correct: 0,
  },
  {
    prompt: 'Từ nào có nghĩa là "Mẹ"?',
    hanzi: '？',
    pinyin: '',
    options: ['爸爸 (bàba)', '妈妈 (māma)', '哥哥 (gēge)'],
    correct: 1,
  },
  {
    prompt: 'Chữ "三" là số mấy?',
    hanzi: '三',
    pinyin: 'sān',
    options: ['Số 1', 'Số 2', 'Số 3'],
    correct: 2,
  },
  {
    prompt: 'Câu "我喜欢小猫" nghĩa là gì?',
    hanzi: '我喜欢小猫',
    pinyin: 'wǒ xǐhuan xiǎo māo',
    options: ['Tớ thích cún con', 'Tớ thích mèo con', 'Tớ thích gấu trúc'],
    correct: 1,
  },
  {
    prompt: 'Khi trời mưa, bé nói thế nào?',
    hanzi: '今天 ___ 了',
    pinyin: 'jīntiān ___ le',
    options: ['下雨 (xiàyǔ)', '太阳 (tàiyáng)', '开心 (kāixīn)'],
    correct: 0,
  },
];

export function PlacementTestModal({
  open,
  childName,
  speechRate,
  onClose,
  onComplete,
}: PlacementTestModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setStep(0);
      setScore(0);
      setDone(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const current = QUESTIONS[step];
  const pct = Math.round((score / QUESTIONS.length) * 100);
  const recommendedLevel = pct >= 80 ? 2 : pct >= 40 ? 1 : 0;

  const handleAnswer = (idx: number) => {
    const nextScore = idx === current.correct ? score + 1 : score;
    setScore(nextScore);
    if (step + 1 < QUESTIONS.length) {
      setStep((s) => s + 1);
    } else {
      setDone(true);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cb-dialog"
      aria-labelledby="placement-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className="dialog-head">
        <h1 id="placement-title">AI Kiểm tra trình độ cho {childName}</h1>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={() => dialogRef.current?.close()}
          aria-label="Đóng"
        >
          <X size={20} />
        </button>
      </div>

      <div className="dialog-body" style={{ textAlign: 'center' }}>
        {done ? (
          <div>
            <ChaoMascot size={110} mood="cheer" />
            <h2 style={{ margin: '10px 0 6px' }}>
              Kết quả: {score}/{QUESTIONS.length} câu đúng ({pct}%)
            </h2>
            <p style={{ margin: '0 0 18px', color: 'var(--ink-muted)' }}>
              {recommendedLevel === 2
                ? `Quá siêu! ${childName} có thể bắt đầu ngay từ Cấp 2 (HSK 2)!`
                : recommendedLevel === 1
                  ? `${childName} rất hợp bắt đầu từ Cấp 1 — Chủ đề 1 nhé!`
                  : `Khôi Nguyên hãy làm quen Pinyin 4 thanh điệu trước rồi vào Cấp 1 nhé!`}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => {
                onComplete(recommendedLevel, pct);
                dialogRef.current?.close();
              }}
            >
              <Sparkles size={18} /> Lưu kết quả & Vào học ngay
            </button>
          </div>
        ) : (
          <div>
            <progress className="cb-progress" value={((step + 1) / QUESTIONS.length) * 100} max={100} />
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-muted)', marginTop: 6 }}>
              Câu {step + 1}/{QUESTIONS.length}
            </div>
            <h2 style={{ margin: '12px 0 8px', fontSize: '1.15rem' }}>{current.prompt}</h2>
            <div className="hanzi" style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: 4 }}>
              {current.hanzi}
            </div>
            {current.pinyin && (
              <div style={{ marginBottom: 10 }}>
                <ToneText text={current.pinyin} />{' '}
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  style={{ marginLeft: 8 }}
                  onClick={() => speakChinese(current.hanzi, speechRate)}
                >
                  <Volume2 size={15} /> Nghe
                </button>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
              {current.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn btn-soft"
                  style={{ width: '100%', padding: '13px 16px' }}
                  onClick={() => handleAnswer(idx)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
