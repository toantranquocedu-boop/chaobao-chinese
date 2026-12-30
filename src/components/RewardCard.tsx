import { useState } from 'react';
import { Coins, Lock, Sparkles, Volume2 } from 'lucide-react';
import type { RewardCardData } from '../data/rewardCards';
import { speakChinese } from '../utils/audio';
import { ToneText } from './ToneText';

interface RewardCardProps {
  card: RewardCardData;
  unlocked: boolean;
  userCoins?: number;
  speechRate?: number;
  onBuyCard?: (card: RewardCardData) => void;
}

const RARITY_LABEL: Record<RewardCardData['rarity'], string> = {
  SSR: '★★★ HUYỀN THOẠI',
  SR: '★★ SIÊU HIẾM',
  R: '★ QUÝ HIẾM',
};

export function RewardCard({
  card,
  unlocked,
  userCoins = 0,
  speechRate = 0.88,
  onBuyCard,
}: RewardCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const isFlag = card.category === 'flag';
  const canBuy = userCoins >= card.cost;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!unlocked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 14, ry: x * 14 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  if (!unlocked) {
    return (
      <div
        className={`gift-card gift-card--locked gift-card--locked-${card.rarity.toLowerCase()}`}
        aria-label={`Thẻ chưa mở: ${card.name} — giá ${card.cost} Xu`}
      >
        <div className="gift-card-locked-inner">
          <div className="gift-card-top" style={{ position: 'absolute', top: 10, left: 10, right: 10 }}>
            <span className={`rarity-pill rarity-pill--${card.rarity.toLowerCase()}`}>
              {card.rarity}
            </span>
            <span className="cost-chip">
              <Coins size={12} /> {card.cost} Xu
            </span>
          </div>

          <div className="gift-card-locked-preview">
            {isFlag ? (
              <div className="locked-flag-silhouette">
                <img src={card.image} alt="" className="locked-flag-blur" aria-hidden="true" />
                <Lock size={24} className="locked-flag-icon" />
              </div>
            ) : (
              <div className="gift-card-lock-orb">
                <Lock size={28} />
              </div>
            )}
          </div>

          <div style={{ fontWeight: 800, fontSize: '0.96rem', marginTop: 10 }}>
            {isFlag ? `Cờ ${card.name}` : card.name}
          </div>
          <div style={{ fontSize: '0.78rem', opacity: 0.85, marginTop: 2 }}>
            <span className="hanzi">{card.hanzi}</span> · {card.pinyin}
          </div>

          {onBuyCard && (
            <button
              type="button"
              disabled={!canBuy}
              className={`btn btn-sm ${canBuy ? 'btn-sun' : 'btn-soft'}`}
              style={{
                marginTop: 12,
                width: '100%',
                opacity: canBuy ? 1 : 0.72,
              }}
              onClick={() => onBuyCard(card)}
            >
              <Coins size={14} />
              {canBuy ? `Đổi ngay (${card.cost} Xu)` : `Thiếu ${card.cost - userCoins} Xu`}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="gift-card-scene"
      onPointerMove={handleMove}
      onPointerLeave={resetTilt}
    >
      <div
        className={`gift-card-inner ${flipped ? 'is-flipped' : ''}`}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${flipped ? 180 + tilt.ry : tilt.ry}deg)`,
        }}
        role="button"
        tabIndex={0}
        aria-label={`Thẻ ${card.name}. Chạm để lật xem thông tin thú vị`}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
      >
        {/* Front Face */}
        <div
          className={`gift-card gift-card--${card.rarity.toLowerCase()} ${isFlag ? 'gift-card--flag-theme' : ''}`}
          style={{ background: card.gradient }}
        >
          <div className="gift-card-foil" aria-hidden="true" />
          <div className="gift-card-top">
            <span className={`rarity-pill rarity-pill--${card.rarity.toLowerCase()}`}>
              {RARITY_LABEL[card.rarity]}
            </span>
            <button
              type="button"
              className="gift-card-sound"
              aria-label={`Nghe tên thẻ ${card.hanzi}`}
              onClick={(e) => {
                e.stopPropagation();
                speakChinese(card.hanzi, speechRate);
              }}
            >
              <Volume2 size={15} />
            </button>
          </div>

          {isFlag ? (
            <div className="flag-stage">
              <div className="flag-emblem-frame">
                <img
                  src={card.image}
                  alt={`Lá cờ ${card.name}`}
                  className="flag-svg-art"
                  loading="lazy"
                />
                <div className="flag-wave-sheen" aria-hidden="true" />
              </div>
              {card.continentVi && (
                <div className="flag-meta-pills">
                  <span>{card.continentVi}</span>
                  {card.capitalVi && <span>Thủ đô: {card.capitalVi}</span>}
                </div>
              )}
            </div>
          ) : (
            <div className="gift-card-art-frame">
              <img
                src={card.image}
                alt={card.name}
                className="gift-card-art"
                loading="lazy"
              />
            </div>
          )}

          <div className="gift-card-caption">
            <div className="gift-card-hanzi hanzi">{card.hanzi}</div>
            <div className="gift-card-name">
              {isFlag ? `Cờ ${card.name}` : card.name}
            </div>
            <div className="gift-card-pinyin">
              <ToneText text={card.pinyin} />
            </div>
          </div>
        </div>

        {/* Back Face */}
        <div
          className={`gift-card gift-card--back gift-card--${card.rarity.toLowerCase()}`}
          style={{ background: card.gradient }}
        >
          <div className="gift-card-back-box">
            {isFlag ? (
              <img
                src={card.image}
                alt={`Lá cờ ${card.name}`}
                style={{
                  width: 66,
                  height: 48,
                  objectFit: 'cover',
                  borderRadius: 8,
                  border: '2px solid var(--border)',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.12)',
                }}
              />
            ) : (
              <Sparkles size={28} color="#FFB020" />
            )}
            <div className="hanzi" style={{ fontSize: '1.85rem', fontWeight: 900, marginTop: 6 }}>
              {card.hanzi}
            </div>
            <ToneText text={card.pinyin} />
            <div style={{ fontWeight: 800, fontSize: '1rem', margin: '4px 0 8px', color: 'var(--brand-dark)' }}>
              {card.name}
            </div>
            {isFlag && (
              <div className="flag-back-facts">
                {card.capitalVi && <div><strong>Thủ đô:</strong> {card.capitalVi}</div>}
                {card.helloLocal && <div><strong>Xin chào:</strong> {card.helloLocal}</div>}
              </div>
            )}
            <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: 'var(--ink-muted)', lineHeight: 1.42 }}>
              {card.funFactVi}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: 10 }}
              onClick={(e) => {
                e.stopPropagation();
                speakChinese(card.hanzi, speechRate);
              }}
            >
              <Volume2 size={15} /> Đọc tiếng Trung
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
