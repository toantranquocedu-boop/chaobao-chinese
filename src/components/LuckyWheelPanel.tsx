import { useEffect, useRef, useState } from 'react';
import { Coins, Gift, RotateCw, Sparkles } from 'lucide-react';
import { LUCKY_WHEEL_SEGMENTS } from '../data/boutiqueExtras';
import type { UserProgress } from '../types/learning';
import { playUnboxingChime, playWheelTick } from '../utils/audio';
import { getDailySpinStatus } from '../utils/rewardSystem';
import type { WheelSpinResult } from '../utils/rewardSystem';
import { getTodayKey } from '../utils/storage';

interface LuckyWheelPanelProps {
  progress: UserProgress;
  onSpinWheel: () => WheelSpinResult;
}

const SLICE_DEG = 360 / LUCKY_WHEEL_SEGMENTS.length;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function LuckyWheelPanel({ progress, onSpinWheel }: LuckyWheelPanelProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<WheelSpinResult | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const todayKey = getTodayKey();
  const status = getDailySpinStatus(progress, todayKey);
  const soundEnabled = progress.settings.soundFx;

  const handleSpin = () => {
    if (isSpinning || !status.canSpin) return;
    const res = onSpinWheel();
    if (!res.ok) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const targetCenterAngle = res.segmentIndex * SLICE_DEG + SLICE_DEG / 2;
    const desiredMod = (360 - targetCenterAngle) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaToTarget = (desiredMod - currentMod + 360) % 360;

    if (prefersReduced) {
      setRotation((prev) => prev + deltaToTarget);
      setLastResult(res);
      playUnboxingChime(res.segment.rarity, soundEnabled);
      return;
    }

    setIsSpinning(true);
    setLastResult(null);
    const fullSpins = 5 * 360;
    setRotation((prev) => prev + fullSpins + deltaToTarget);

    // Clear previous tick timers
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    // Schedule crisp decelerating Web Audio ticks
    const tickDelays = [160, 320, 490, 680, 900, 1150, 1450, 1800, 2200, 2650];
    tickDelays.forEach((ms) => {
      timersRef.current.push(window.setTimeout(() => playWheelTick(soundEnabled), ms));
    });

    timersRef.current.push(
      window.setTimeout(() => {
        setIsSpinning(false);
        setLastResult(res);
        playUnboxingChime(res.segment.rarity, soundEnabled);
      }, 3250)
    );
  };

  return (
    <div className="wheel-workspace">
      <div className="wheel-stage-card">
        <div className="wheel-header">
          <div>
            <div className="boutique-kicker">Vòng quay cung đình · Dùng Xu vàng</div>
            <h2 className="wheel-title">Vòng Quay May Mắn Hằng Ngày</h2>
            <p className="wheel-sub">
              Lượt đầu mỗi ngày chỉ <strong>150 Xu vàng</strong>. Quay ra ngẫu nhiên <strong>Mảnh ghép</strong> hoặc <strong>Thẻ Sưu Tập R/SR/SSR</strong>!
            </p>
          </div>
          <div className="wheel-balance-meta">
            <span>{progress.coins} Xu hiện có</span>
            <span aria-hidden="true">·</span>
            <span>
              Còn {status.remainingSpins}/{status.maxSpins} lượt hôm nay
            </span>
          </div>
        </div>

        <div className="wheel-body">
          <div className="wheel-frame">
            <div className="wheel-pointer" aria-hidden="true" />
            <div
              className="wheel-disc"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning
                  ? 'transform 3.2s cubic-bezier(0.14, 0.85, 0.22, 1)'
                  : 'none',
              }}
            >
              <svg viewBox="0 0 320 320" className="wheel-svg" role="img" aria-label="Vòng quay 8 phần thưởng Xu vàng">
                <circle cx="160" cy="160" r="156" fill="#0d1419" stroke="#e8c468" strokeWidth="4" />
                {LUCKY_WHEEL_SEGMENTS.map((seg, i) => {
                  const start = i * SLICE_DEG;
                  const end = start + SLICE_DEG;
                  const mid = start + SLICE_DEG / 2;
                  const labelPos = polarToCartesian(160, 160, 102, mid);
                  return (
                    <g key={seg.id}>
                      <path
                        d={describeSlice(160, 160, 148, start, end)}
                        fill={seg.color}
                        stroke="rgba(232,196,104,0.45)"
                        strokeWidth="1.5"
                      />
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        fill={seg.rarity === 'SSR' ? '#fde68a' : seg.rarity === 'SR' ? '#e8c468' : '#e2e8f0'}
                        fontSize="12"
                        fontWeight="800"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                      >
                        {seg.shortLabel}
                      </text>
                    </g>
                  );
                })}
                <circle cx="160" cy="160" r="150" fill="none" stroke="rgba(232,196,104,0.28)" strokeWidth="2" />
              </svg>
            </div>
            <button
              type="button"
              className="wheel-center-btn"
              disabled={!status.canSpin || isSpinning}
              onClick={handleSpin}
              aria-label={`Quay ngay với giá ${status.nextCost} Xu vàng`}
            >
              <RotateCw size={18} />
              <span>{isSpinning ? 'Đang quay' : `${status.nextCost} Xu`}</span>
            </button>
          </div>

          <div className="wheel-side">
            <button
              type="button"
              className="lux-gold-cta wheel-main-cta"
              disabled={!status.canSpin || isSpinning}
              onClick={handleSpin}
            >
              <Coins size={16} />
              {status.remainingSpins <= 0
                ? 'Đã hết lượt hôm nay'
                : status.isDiscountedFirst
                  ? `Quay ưu đãi lần đầu (${status.nextCost} Xu)`
                  : `Quay ngay (${status.nextCost} Xu)`}
            </button>

            {!status.canAfford && status.remainingSpins > 0 && (
              <p className="wheel-hint-text">
                Cần thêm <strong>{status.nextCost - progress.coins} Xu</strong>. Bé có thể làm bài thi thử HSK hoặc đổi mảnh/thẻ trùng lấy Xu nhé!
              </p>
            )}

            {lastResult && (
              <div className={`wheel-result-card rarity-${lastResult.segment.rarity.toLowerCase()}`} role="status">
                <div className="wheel-result-kicker">
                  <Sparkles size={14} /> Hạng {lastResult.segment.rarity} · Vừa trúng thưởng
                </div>
                <div className="wheel-result-title">{lastResult.resultText}</div>
              </div>
            )}

            <div className="wheel-odds-list" aria-label="Danh sách phần thưởng trong vòng quay">
              <div className="wheel-odds-heading">
                <Gift size={14} /> 8 phần thưởng có thể nhận
              </div>
              {LUCKY_WHEEL_SEGMENTS.map((seg) => (
                <div key={seg.id} className="wheel-odds-row">
                  <span>{seg.label}</span>
                  <span className="wheel-odds-meta">{seg.rarity} · {seg.weight}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
