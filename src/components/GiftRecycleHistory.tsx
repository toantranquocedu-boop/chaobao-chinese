import { useState } from 'react';
import { Coins, History, Recycle } from 'lucide-react';
import { CARD_SALVAGE_COINS, PIECE_SALVAGE_COINS } from '../data/boutiqueExtras';
import { REWARD_CARDS } from '../data/rewardCards';
import type { UserProgress } from '../types/learning';

interface GiftRecycleHistoryProps {
  progress: UserProgress;
  onRecyclePieces: (count: number) => void;
  onRecycleCard: (cardId: string, count: number) => void;
}

export function GiftRecycleHistory({
  progress,
  onRecyclePieces,
  onRecycleCard,
}: GiftRecycleHistoryProps) {
  const [histFilter, setHistFilter] = useState<'all' | 'rare'>('all');
  const [feedback, setFeedback] = useState<string | null>(null);

  const dupPieces = progress.duplicatePieceCount;
  const dupCardEntries = Object.entries(progress.duplicateCardCounts ?? {}).filter(
    ([, count]) => count > 0
  );
  const cardById = new Map(REWARD_CARDS.map((c) => [c.id, c]));

  const history = (progress.giftHistory ?? []).filter(
    (entry) => histFilter === 'all' || entry.rarity === 'SR' || entry.rarity === 'SSR'
  );

  const handlePieceRecycle = (count: number) => {
    onRecyclePieces(count);
    setFeedback(`Đã đổi ${count} mảnh trùng nhận +${count * PIECE_SALVAGE_COINS} Xu vàng!`);
  };

  const handleCardRecycle = (cardId: string, name: string, rarity: 'R' | 'SR' | 'SSR') => {
    onRecycleCard(cardId, 1);
    setFeedback(`Đã đổi 1 thẻ trùng ${name} nhận +${CARD_SALVAGE_COINS[rarity]} Xu vàng!`);
  };

  return (
    <div className="recycle-history-grid">
      {/* Recycle Duplicate Pieces & Cards into Xu */}
      <section className="boutique-surface-card" aria-label="Đổi đồ trùng lấy Xu vàng">
        <div className="boutique-surface-head">
          <div>
            <div className="boutique-kicker">Tái chế vật phẩm dư</div>
            <h2 className="boutique-surface-title">
              <Recycle size={18} /> Đổi Mảnh &amp; Thẻ Trùng Lấy Xu
            </h2>
          </div>
          <span className="boutique-inline-meta">{progress.coins} Xu hiện có</span>
        </div>

        {feedback && (
          <div className="boutique-feedback-banner" role="status">
            {feedback}
          </div>
        )}

        <div className="recycle-row">
          <div>
            <div className="recycle-row-title">Mảnh ghép lễ hội trùng</div>
            <div className="recycle-row-meta">
              Đang có {dupPieces} mảnh · {PIECE_SALVAGE_COINS} Xu / mảnh
            </div>
          </div>
          <div className="recycle-row-actions">
            <button
              type="button"
              className="btn btn-soft btn-sm"
              disabled={dupPieces < 1}
              onClick={() => handlePieceRecycle(1)}
            >
              Đổi 1 (+{PIECE_SALVAGE_COINS} Xu)
            </button>
            <button
              type="button"
              className="lux-gold-cta btn-sm"
              disabled={dupPieces < 1}
              onClick={() => handlePieceRecycle(dupPieces)}
            >
              <Coins size={14} /> Đổi hết (+{dupPieces * PIECE_SALVAGE_COINS} Xu)
            </button>
          </div>
        </div>

        <div className="recycle-divider" />

        <div className="recycle-subtitle">
          Thẻ sưu tập trùng · R: {CARD_SALVAGE_COINS.R} Xu · SR: {CARD_SALVAGE_COINS.SR} Xu · SSR: {CARD_SALVAGE_COINS.SSR} Xu
        </div>

        {dupCardEntries.length === 0 ? (
          <p className="recycle-empty">
            Chưa có thẻ trùng nào. Khi bé mở hộp quà hoặc quay Vòng quay trúng thẻ đã sở hữu, thẻ sẽ tự lưu vào đây để đổi lấy Xu vàng.
          </p>
        ) : (
          <div className="recycle-card-list">
            {dupCardEntries.map(([cardId, count]) => {
              const card = cardById.get(cardId);
              const rarity = card?.rarity ?? 'R';
              const name = card?.name ?? cardId;
              return (
                <div key={cardId} className="recycle-row">
                  <div>
                    <div className="recycle-row-title">{name}</div>
                    <div className="recycle-row-meta">
                      Hạng {rarity} · Trùng {count} thẻ · +{CARD_SALVAGE_COINS[rarity]} Xu/thẻ
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => handleCardRecycle(cardId, name, rarity)}
                  >
                    Đổi 1 (+{CARD_SALVAGE_COINS[rarity]} Xu)
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Gift & Unboxing History Log */}
      <section className="boutique-surface-card" aria-label="Nhật ký lịch sử mở quà">
        <div className="boutique-surface-head">
          <div>
            <div className="boutique-kicker">Gần nhất · Tối đa 40 lượt</div>
            <h2 className="boutique-surface-title">
              <History size={18} /> Lịch Sử Mở Quà
            </h2>
          </div>
          <div className="boutique-seg-filter" role="group" aria-label="Lọc lịch sử mở quà">
            <button
              type="button"
              className="boutique-tier-btn"
              aria-pressed={histFilter === 'all'}
              onClick={() => setHistFilter('all')}
            >
              Tất cả
            </button>
            <button
              type="button"
              className="boutique-tier-btn"
              aria-pressed={histFilter === 'rare'}
              onClick={() => setHistFilter('rare')}
            >
              Chỉ SR/SSR
            </button>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="recycle-empty">
            Chưa có lượt mở quà nào. Bé thử mở 1 Hộp Quà Cao Cấp hoặc quay Vòng quay Xu để ghi dấu nhé!
          </p>
        ) : (
          <div className="history-list">
            {history.map((entry) => (
              <div key={entry.id} className={`history-row rarity-${entry.rarity.toLowerCase()}`}>
                <div className="history-main">
                  <div className="history-item-name">{entry.itemName}</div>
                  <div className="history-meta">
                    <span>{entry.source}</span>
                    {entry.detail && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{entry.detail}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>
                      {new Date(entry.at).toLocaleTimeString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      {new Date(entry.at).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                </div>
                <span className="history-rarity-text">{entry.rarity}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
