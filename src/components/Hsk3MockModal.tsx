import { useEffect, useRef, useState } from 'react';
import { Eye, Sparkles, Volume2, X } from 'lucide-react';
import { pickRandomPraiseVi, playChime, speakChinese, speakVietnamese } from '../utils/audio';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';

interface Hsk3MockModalProps {
  open: boolean;
  childName: string;
  speechRate: number;
  soundFx: boolean;
  onClose: () => void;
  onComplete: (xp: number, coins: number) => void;
}

interface MockQuestion {
  part: string;
  prompt: string;
  hanzi: string;
  pinyin: string;
  options: string[];
  correct: number;
  explainVi: string;
  hasAudio?: boolean;
}

const HSK3_QUESTIONS: MockQuestion[] = [
  {
    part: 'Nghe hiểu · HSK 3',
    prompt: 'Nghe câu này và chọn nghĩa đúng nhất:',
    hanzi: '因为今天下雨，所以我没去踢球。',
    pinyin: 'Yīnwèi jīntiān xiàyǔ, suǒyǐ wǒ méi qù tīqiú.',
    options: [
      'Vì hôm nay trời mưa nên tớ không đi đá bóng',
      'Tuy trời mưa nhưng tớ vẫn đi đá bóng',
      'Ngày mai nắng đẹp tớ sẽ đi đá bóng',
    ],
    correct: 0,
    explainVi: 'Cặp "因为... 所以..." luôn mang nghĩa "Vì... cho nên...".',
    hasAudio: true,
  },
  {
    part: 'Điền từ nối · HSK 3',
    prompt: 'Chọn từ nối đúng điền vào chỗ trống:',
    hanzi: '虽然这个字很难，___ 我已经学会了！',
    pinyin: 'Suīrán zhège zì hěn nán, ___ wǒ yǐjīng xuéhuì le!',
    options: ['但是 (nhưng)', '因为 (bởi vì)', '如果 (nếu)'],
    correct: 0,
    explainVi: '"虽然" (tuy) luôn đi với "但是" (nhưng)!',
  },
  {
    part: 'Ngữ pháp so sánh · HSK 3',
    prompt: 'Câu nào nói đúng chuẩn HSK 3 nhất?',
    hanzi: '?',
    pinyin: '',
    options: [
      '飞机比火车更快。',
      '飞机比火车很快。',
      '飞机和火车比快。',
    ],
    correct: 0,
    explainVi: 'Trong câu so sánh với "比", KHÔNG dùng "很" — hãy dùng tính từ hoặc "更" (更快)!',
  },
  {
    part: 'Đọc đoạn ngắn (không Pinyin)',
    prompt: 'Đọc đoạn nhỏ sau: bạn nhỏ làm gì TRƯỚC?',
    hanzi: '每天晚上我先整理书包，然后看书，九点睡觉。',
    pinyin: 'Měitiān wǎnshang wǒ xiān zhěnglǐ shūbāo, ránhòu kànshū, jiǔ diǎn shuìjiào.',
    options: [
      'Đọc sách (看书)',
      'Sắp xếp cặp sách (整理书包)',
      'Đi ngủ (睡觉)',
    ],
    correct: 1,
    explainVi: '"先" là "trước tiên" — nên bạn nhỏ "整理书包" (sắp xếp cặp) trước!',
  },
  {
    part: 'Từ vựng · HSK 3',
    prompt: 'Câu "我一边听音乐一边画画。" nghĩa là gì?',
    hanzi: '我一边听音乐一边画画。',
    pinyin: 'Wǒ yìbiān tīng yīnyuè yìbiān huàhuà.',
    options: [
      'Nghe nhạc xong rồi mới vẽ tranh',
      'Vừa nghe nhạc vừa vẽ tranh cùng lúc',
      'Tớ chỉ thích nghe nhạc thôi',
    ],
    correct: 1,
    explainVi: '"一边... 一边..." nghĩa là làm hai việc cùng một lúc (vừa... vừa...).',
    hasAudio: true,
  },
  {
    part: 'Đọc hiểu · HSK 3',
    prompt: 'Chọn đáp án đúng theo câu nói:',
    hanzi: '如果明天是晴天，我们就去动物园看熊猫！',
    pinyin: 'Rúguǒ míngtiān shì qíngtiān, wǒmen jiù qù dòngwùyuán kàn xióngmāo!',
    options: [
      'Họ đang ở trong sở thú rồi',
      'Nếu mai nắng đẹp thì họ sẽ đi sở thú xem gấu trúc',
      'Họ không thích xem gấu trúc',
    ],
    correct: 1,
    explainVi: '"如果..." là "Nếu như..." đặt điều kiện cho ngày mai!',
    hasAudio: true,
  },
];

export function Hsk3MockModal({
  open,
  childName,
  speechRate,
  soundFx,
  onClose,
  onComplete,
}: Hsk3MockModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [peekPinyin, setPeekPinyin] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      setStep(0);
      setScore(0);
      setPicked(null);
      setPeekPinyin(false);
      setDone(false);
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const q = HSK3_QUESTIONS[step];
  const pct = Math.round((score / HSK3_QUESTIONS.length) * 100);

  const handlePick = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const ok = idx === q.correct;
    if (ok) {
      setScore((s) => s + 1);
      playChime('correct', soundFx);
      speakVietnamese(pickRandomPraiseVi(childName));
    } else {
      playChime('wrong', soundFx);
    }
  };

  const handleNext = () => {
    if (step + 1 < HSK3_QUESTIONS.length) {
      setStep((s) => s + 1);
      setPicked(null);
      setPeekPinyin(false);
    } else {
      setDone(true);
      playChime('complete', soundFx);
      speakVietnamese(`Chúc mừng ${childName} hoàn thành đề thi thử HSK 3 đạt ${pct} phần trăm!`);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cb-dialog"
      style={{ width: 'min(95vw, 580px)' }}
      aria-labelledby="hsk3-mock-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className="dialog-head">
        <h1 id="hsk3-mock-title">🎯 Đề Thi Thử HSK 3 Mini</h1>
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
        {done ? (
          <div style={{ textAlign: 'center' }}>
            <ChaoMascot size={110} mood="cheer" />
            <h2 style={{ margin: '10px 0 6px' }}>
              Điểm HSK 3: {score}/{HSK3_QUESTIONS.length} ({pct}%)
            </h2>
            <p style={{ margin: '0 0 18px', color: 'var(--ink-muted)' }}>
              {pct >= 80
                ? `${childName} sẵn sàng chinh phục HSK 3 rồi đấy! Quá đỉnh!`
                : `${childName} làm rất tốt! Ôn thêm 3 chủ đề HSK 3 mới (因为/所以, 比, 先/然后) là chắc chắn bứt phá!`}
            </p>
            <button
              type="button"
              className="btn btn-sun btn-lg"
              onClick={() => {
                onComplete(40, 30);
                dialogRef.current?.close();
              }}
            >
              <Sparkles size={18} /> Nhận +40 XP &amp; +30 Xu vàng!
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="lesson-step-badge" style={{ margin: 0 }}>
                {q.part}
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ink-muted)' }}>
                Câu {step + 1}/{HSK3_QUESTIONS.length}
              </span>
            </div>
            <progress className="cb-progress" value={((step + 1) / HSK3_QUESTIONS.length) * 100} max={100} />

            <h2 style={{ margin: '14px 0 10px', fontSize: '1.08rem' }}>{q.prompt}</h2>

            {q.hanzi !== '?' && (
              <div className="card" style={{ textAlign: 'center', padding: 16, background: '#f8faff', marginBottom: 14 }}>
                <div className="hanzi" style={{ fontSize: '1.52rem', fontWeight: 800, lineHeight: 1.45 }}>
                  {q.hanzi}
                </div>
                {peekPinyin && q.pinyin && (
                  <div style={{ marginTop: 6, fontSize: '0.96rem' }}>
                    <ToneText text={q.pinyin} />
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  {q.hasAudio && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => speakChinese(q.hanzi, speechRate)}
                    >
                      <Volume2 size={15} /> Nghe câu
                    </button>
                  )}
                  {q.pinyin && (
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => setPeekPinyin((v) => !v)}
                    >
                      <Eye size={15} /> {peekPinyin ? 'Ẩn Pinyin' : 'Gợi ý Pinyin'}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {q.options.map((opt, idx) => {
                const isRight = picked !== null && idx === q.correct;
                const isWrong = picked === idx && idx !== q.correct;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={picked !== null}
                    className={`option-card ${isRight ? 'option-card--correct' : isWrong ? 'option-card--wrong' : ''}`}
                    style={{ padding: '12px 14px', textAlign: 'left', alignItems: 'flex-start' }}
                    onClick={() => handlePick(idx)}
                  >
                    <strong className="hanzi" style={{ fontSize: '0.98rem' }}>
                      {opt}
                    </strong>
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div style={{ marginTop: 14 }}>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: picked === q.correct ? 'var(--jade-soft)' : 'var(--sun-soft)',
                    color: picked === q.correct ? 'var(--jade-dark)' : '#784400',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    marginBottom: 12,
                  }}
                >
                  {picked === q.correct ? '✅ Chính xác! ' : '💡 Giải thích: '}
                  {q.explainVi}
                </div>
                <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={handleNext}>
                  {step + 1 === HSK3_QUESTIONS.length ? 'Xem điểm tổng kết' : 'Câu tiếp theo'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
