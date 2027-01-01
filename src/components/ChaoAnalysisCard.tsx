import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import type { ChaoAiAnalysis } from '../types/learning';
import { speakChinese, unlockSpeech } from '../utils/audio';
import { scorePronunciation, startChineseListening } from '../utils/speech';
import { ToneText } from './ToneText';

interface ChaoAnalysisCardProps {
  analysis: ChaoAiAnalysis;
  showPinyin: boolean;
  speechRate: number;
  compact?: boolean;
}

export function ChaoAnalysisCard({
  analysis,
  showPinyin,
  speechRate,
  compact = false,
}: ChaoAnalysisCardProps) {
  const [shadowListening, setShadowListening] = useState(false);
  const [shadowResult, setShadowResult] = useState<{
    score: number;
    transcript: string;
    error?: string;
  } | null>(null);
  const micRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      micRef.current?.stop();
    };
  }, []);

  const targetSentence = analysis.betterHanzi?.trim() || '';
  const sub = analysis.subScores;

  const scoreTone =
    analysis.score >= 88 ? 'is-great' : analysis.score >= 72 ? 'is-good' : 'is-retry';

  const handleToggleShadow = () => {
    if (!targetSentence) return;
    unlockSpeech();
    if (shadowListening) {
      micRef.current?.stop();
      setShadowListening(false);
      return;
    }
    setShadowResult(null);
    setShadowListening(true);
    micRef.current = startChineseListening({
      onResult: (transcript) => {
        setShadowListening(false);
        const match = scorePronunciation(targetSentence, transcript);
        setShadowResult({ score: match.score, transcript });
      },
      onError: (msg) => {
        setShadowListening(false);
        setShadowResult({ score: 0, transcript: '', error: msg });
      },
      onEnd: () => setShadowListening(false),
    });
  };

  return (
    <div
      className={`chao-rubric-card ${compact ? 'is-compact' : ''}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="chao-rubric-head">
        <div className="chao-rubric-title-wrap">
          <span className="chao-rubric-label">Phân tích câu nói</span>
          {analysis.grammarPattern && (
            <span className="chao-rubric-pattern">{analysis.grammarPattern}</span>
          )}
        </div>
        <span className={`chao-rubric-score ${scoreTone}`}>{analysis.score}/100</span>
      </div>

      {sub && (
        <div className="chao-rubric-bars" aria-label="Điểm chi tiết 3 tiêu chí">
          {[
            { label: 'Ngữ pháp', value: sub.grammar },
            { label: 'Từ vựng', value: sub.vocab },
            { label: 'Tự nhiên', value: sub.natural },
          ].map((item) => (
            <div key={item.label} className="chao-rubric-bar-item">
              <div className="chao-rubric-bar-meta">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
              <div className="chao-rubric-track" aria-hidden="true">
                <div
                  className="chao-rubric-fill"
                  style={{ width: `${Math.max(8, Math.min(100, item.value))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {analysis.praise && <div className="chao-rubric-praise">{analysis.praise}</div>}

      {analysis.issues && analysis.issues.length > 0 && (
        <div className="chao-diff-list" aria-label="Các điểm ngữ pháp cần sửa">
          {analysis.issues.map((it, idx) => (
            <div key={`${it.wrong}-${idx}`} className="chao-diff-item">
              <div className="chao-diff-row">
                <span className="chao-diff-wrong hanzi">{it.wrong}</span>
                <span className="chao-diff-arrow" aria-hidden="true">→</span>
                <span className="chao-diff-right hanzi">{it.right}</span>
              </div>
              {it.reasonVi && <div className="chao-diff-reason">{it.reasonVi}</div>}
            </div>
          ))}
        </div>
      )}

      {targetSentence && (
        <div className="chao-rubric-better">
          <div className="chao-rubric-better-text">
            <span className="chao-rubric-better-kicker">Câu chuẩn tự nhiên hơn</span>
            <div className="hanzi chao-rubric-better-hanzi">{targetSentence}</div>
            {showPinyin && analysis.betterPinyin && (
              <div className="chao-rubric-better-pinyin">
                <ToneText text={analysis.betterPinyin} />
              </div>
            )}
          </div>
          <div className="chao-rubric-better-actions">
            <button
              type="button"
              className="chao-mini-action"
              onClick={() => speakChinese(targetSentence, Math.max(0.65, speechRate * 0.8))}
              title="Nghe chậm 0.7x"
            >
              <Volume2 size={14} /> Chậm
            </button>
            <button
              type="button"
              className="chao-mini-action is-primary"
              onClick={() => speakChinese(targetSentence, speechRate)}
              title="Nghe tốc độ thường"
            >
              <Volume2 size={14} /> Chuẩn
            </button>
            <button
              type="button"
              className={`chao-mini-action ${shadowListening ? 'is-recording' : 'is-shadow'}`}
              onClick={handleToggleShadow}
              aria-label="Đọc nhại theo câu chuẩn"
            >
              {shadowListening ? <MicOff size={14} /> : <Mic size={14} />}
              {shadowListening ? 'Đang nghe' : 'Đọc nhại'}
            </button>
          </div>
        </div>
      )}

      {analysis.hsk5UpgradeHanzi && (
        <div className="chao-hsk5-upgrade">
          <div className="chao-hsk5-upgrade-head">
            <span>Nâng cấp văn phong HSK 5</span>
            <button
              type="button"
              className="chao-mini-action"
              onClick={() => speakChinese(analysis.hsk5UpgradeHanzi!, speechRate)}
            >
              <Volume2 size={13} /> Nghe mẫu
            </button>
          </div>
          <div className="hanzi chao-hsk5-upgrade-zh">{analysis.hsk5UpgradeHanzi}</div>
          {showPinyin && analysis.hsk5UpgradePinyin && (
            <div className="chao-rubric-better-pinyin">
              <ToneText text={analysis.hsk5UpgradePinyin} />
            </div>
          )}
          {analysis.hsk5NoteVi && <div className="chao-hsk5-upgrade-note">{analysis.hsk5NoteVi}</div>}
        </div>
      )}

      {shadowResult && (
        <div
          className={`chao-shadow-result ${
            shadowResult.error
              ? 'is-warn'
              : shadowResult.score >= 75
                ? 'is-pass'
                : 'is-retry'
          }`}
        >
          {shadowResult.error ? (
            <span>{shadowResult.error}</span>
          ) : (
            <span>
              Độ khớp phát âm: <strong>{shadowResult.score}/100</strong> · Chao nghe:{' '}
              <span className="hanzi">&ldquo;{shadowResult.transcript}&rdquo;</span>
            </span>
          )}
        </div>
      )}

      {analysis.tipVi && <div className="chao-rubric-tip">{analysis.tipVi}</div>}
    </div>
  );
}
