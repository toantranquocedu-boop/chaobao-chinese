import { useEffect, useRef, useState } from 'react';
import { Coins, Gift, Sparkles, X } from 'lucide-react';
import type { RewardCardData } from '../data/rewardCards';
import { playChime, speakPraiseThenChinese } from '../utils/audio';
import { RewardCard } from './RewardCard';

interface ChestRevealModalProps {
  open: boolean;
  card: RewardCardData | null;
  bonusCoins: number;
  titleVi: string;
  subtitleVi?: string;
  childName: string;
  soundFx: boolean;
  speechRate: number;
  onClose: () => void;
}

export function ChestRevealModal({
  open,
  card,
  bonusCoins,
  titleVi,
  subtitleVi,
  childName,
  soundFx,
  speechRate,
  onClose,
}: ChestRevealModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setOpened(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleOpenChest = () => {
    setOpened(true);
    playChime('complete', soundFx);
    if (card) {
      speakPraiseThenChinese(
        `Chúc mừng ${childName}! Con vừa mở được thẻ ${card.name}!`,
        card.hanzi,
        speechRate
      );
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cb-dialog chest-dialog"
      aria-labelledby="chest-reveal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className={`chest-modal-bg ${opened && card ? `chest-rarity-${card.rarity.toLowerCase()}` : ''}`}>
        <div className="chest-confetti" aria-hidden="true">
          {opened &&
            Array.from({ length: 16 }).map((_, i) => (
              <span
                key={i}
                className="confetti-piece"
                style={{
                  left: `${(i * 6.4) % 98}%`,
                  animationDelay: `${(i % 5) * 0.14}s`,
                  background: ['#FFD166', '#FF6B6B', '#4ADE80', '#38BDF8', '#C084FC'][i % 5],
                }}
              />
            ))}
        </div>

        <button
          type="button"
          className="chest-close-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Đóng"
        >
          <X size={20} />
        </button>

        <h1 id="chest-reveal-title" className="chest-title">
          {opened ? `🎉 Chúc mừng ${childName}!` : titleVi}
        </h1>

        {!opened ? (
          <div style={{ textAlign: 'center', padding: '16px 0 8px' }}>
            <button
              type="button"
              className="chest-box-btn"
              onClick={handleOpenChest}
              aria-label="Chạm để mở rương báu nhận thẻ tặng"
            >
              <span className="chest-glow-ring" aria-hidden="true" />
              <span style={{ fontSize: '5.6rem', position: 'relative', zIndex: 2, display: 'block' }}>
                🎁
              </span>
            </button>
            <p style={{ color: 'rgba(255,255,255,0.92)', fontWeight: 700, margin: '18px 0 14px' }}>
              {bonusCoins > 0
                ? `Chạm vào hộp quà để nhận thẻ sưu tầm lung linh & +${bonusCoins} Xu vàng!`
                : 'Chạm vào hộp quà để mở thẻ mới sáng lấp lánh nào!'}
            </p>
            <button type="button" className="btn btn-sun btn-lg" onClick={handleOpenChest}>
              <Gift size={20} /> Mở quà ngay!
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            {card ? (
              <div style={{ width: 'min(276px, 78vw)' }}>
                <RewardCard card={card} unlocked speechRate={speechRate} />
              </div>
            ) : (
              <div className="chest-bonus-bag">
                <span style={{ fontSize: '4.2rem', lineHeight: 1 }}>
                  {subtitleVi?.includes('TÀU LỬA') || subtitleVi?.includes('XE')
                    ? '🚂'
                    : subtitleVi?.includes('Mảnh ghép')
                      ? '🧩'
                      : '💰'}
                </span>
                <strong>{subtitleVi || `+${bonusCoins} Xu vàng may mắn!`}</strong>
              </div>
            )}
            <div className="chest-coin-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Coins size={15} />{' '}
              {bonusCoins > 0
                ? `+${bonusCoins} Xu vàng · Đã thêm vào Kho báu!`
                : 'Đã mở khóa & cất vào Bộ sưu tập!'}
            </div>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'rgba(255,255,255,0.85)' }}>
              {card ? 'Chạm vào thẻ để lật xem câu chuyện bí mật nhé!' : 'Thắng thêm quái để săn thẻ Huyền Thoại SSR nhé!'}
            </p>
            <button
              type="button"
              className="btn btn-sun btn-lg"
              onClick={() => dialogRef.current?.close()}
            >
              <Sparkles size={18} /> Cất vào Album của {childName}
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
