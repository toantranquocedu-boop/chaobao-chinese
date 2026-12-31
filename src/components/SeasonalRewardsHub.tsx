import { useState } from 'react';
import {
  Check,
  Gift,
  Lock,
  Play,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Volume2,
} from 'lucide-react';
import { REWARD_CARDS } from '../data/rewardCards';
import type { RewardCardData } from '../data/rewardCards';
import {
  SEASON_EVENTS,
  SEASON_EVENT_MAP,
  SLOT_LABELS,
  WEARABLE_ITEMS,
  WEARABLE_MAP,
} from '../data/seasonalOutfits';
import type { SeasonId, UserProgress, WearableSlot } from '../types/learning';
import { speakChinese } from '../utils/audio';
import { getDailyMilestoneTargets, getSeasonProgress } from '../utils/rewardSystem';
import { CardAlbum } from './CardAlbum';
import { CustomizableCharacter, WearablePreviewIcon } from './CustomizableCharacter';
import { ToneText } from './ToneText';

export type RewardsHubTab = 'event' | 'wardrobe' | 'shop' | 'album';

interface SeasonalRewardsHubProps {
  initialTab?: RewardsHubTab;
  progress: UserProgress;
  onStartNextLesson: () => void;
  onClaimDailyMilestone: (milestoneIndex: number) => void;
  onBuySeasonalPiece: (seasonId: SeasonId) => void;
  onFuseDuplicates: () => void;
  onToggleEquip: (slot: WearableSlot, itemId: string) => void;
  onEquipFullSeason: (seasonId: SeasonId) => void;
  onUnequipAll: () => void;
  onBuyWearableXp: (itemId: string) => void;
  onBuyCardXp: (card: RewardCardData, xpCost: number) => void;
  onOpenMysteryChest: () => void;
  onBuyCardCoins: (card: RewardCardData) => void;
  onFlagQuizWin: () => void;
  onBack: () => void;
}

const PIECE_PACK_XP_COST = 35;

export function SeasonalRewardsHub({
  initialTab = 'event',
  progress,
  onStartNextLesson,
  onClaimDailyMilestone,
  onBuySeasonalPiece,
  onFuseDuplicates,
  onToggleEquip,
  onEquipFullSeason,
  onUnequipAll,
  onBuyWearableXp,
  onBuyCardXp,
  onOpenMysteryChest,
  onBuyCardCoins,
  onFlagQuizWin,
  onBack,
}: SeasonalRewardsHubProps) {
  const [hubTab, setHubTab] = useState<RewardsHubTab>(initialTab);
  const [slotFilter, setSlotFilter] = useState<'all' | WearableSlot>('all');
  const [shopCategory, setShopCategory] = useState<'wearables' | 'pieces' | 'cards'>('wearables');

  const activeSeason = SEASON_EVENT_MAP[progress.settings.activeSeason] ?? SEASON_EVENTS[0];
  const dailyTargets = getDailyMilestoneTargets(progress.settings.lessonsPerPiece);
  const dailyLessons = progress.dailyLessonsCount ?? 0;
  const dupCount = progress.duplicatePieceCount;
  const dupThreshold = progress.settings.duplicateThreshold || 5;
  const canFuse = dupCount >= dupThreshold;

  const ownedSet = new Set(progress.ownedWearableIds);
  const ownedPieceSet = new Set(progress.ownedPieceIds);

  const featuredShopCards = REWARD_CARDS.filter(
    (c) => c.category === 'culture' || c.rarity === 'SSR'
  ).slice(0, 12);

  const filteredWardrobe = WEARABLE_ITEMS.filter(
    (item) => slotFilter === 'all' || item.slot === slotFilter
  );

  return (
    <div className="rewards-hub">
      {/* Unified Top Sub-Navigation & Spendable XP Bar */}
      <div className="rewards-hub-topbar">
        <div className="rewards-subtabs" role="tablist" aria-label="Khu vực quà tặng và gian hàng">
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'event'}
            onClick={() => setHubTab('event')}
          >
            <Sparkles size={15} /> Sự kiện mảnh ghép
          </button>
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'wardrobe'}
            onClick={() => setHubTab('wardrobe')}
          >
            <Shirt size={15} /> Tủ đồ bé mặc
          </button>
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'shop'}
            onClick={() => setHubTab('shop')}
          >
            <Store size={15} /> Gian hàng XP
          </button>
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'album'}
            onClick={() => setHubTab('album')}
          >
            <Gift size={15} /> Album Thẻ ({progress.unlockedCardIds.length})
          </button>
        </div>

        <div className="rewards-xp-wallet" aria-label={`XP đổi quà hiện có ${progress.spendableXp} XP`}>
          <span className="rewards-xp-label">XP đổi quà</span>
          <strong className="rewards-xp-value">{progress.spendableXp} XP</strong>
        </div>
      </div>

      {/* ============================================================
          TAB 1: DUOLINGO SEASONAL PUZZLE EVENT (Matches Reference!)
         ============================================================ */}
      {hubTab === 'event' && (
        <div className="duo-event-sheet">
          {/* Sky-Blue Hero Banner mirroring "Chuyến nghịch tuyết của Falstaff" */}
          <section
            className="duo-event-hero"
            style={{ background: activeSeason.bannerGradient }}
            aria-label={activeSeason.title}
          >
            <div className="duo-event-handle" aria-hidden="true" />
            <h1 className="duo-event-title">{activeSeason.title}</h1>
            <div className="duo-event-timer">
              {activeSeason.daysLeftLabel} · {activeSeason.hanzi} ({activeSeason.pinyin})
            </div>

            {/* Charming Parade of Costumed Friends */}
            <div className="duo-event-parade" aria-hidden="true">
              <div className="parade-char parade-char--side">
                <CustomizableCharacter
                  size={66}
                  equipped={{
                    hat: 'hat-midautumn-bunny',
                    outfit: 'outfit-midautumn-hanfu',
                    bottom: 'bottom-midautumn-cloud',
                  }}
                />
              </div>
              <div className="parade-char parade-char--mid">
                <CustomizableCharacter
                  size={84}
                  equipped={{
                    hat: activeSeason.pieces[0]?.wearableId,
                    outfit: activeSeason.pieces[1]?.wearableId,
                    bottom: activeSeason.pieces[2]?.wearableId,
                    accessory: activeSeason.pieces[3]?.wearableId,
                  }}
                />
              </div>
              <div className="parade-char parade-char--center">
                <CustomizableCharacter size={102} equipped={progress.equippedCostume} />
              </div>
              <div className="parade-char parade-char--mid">
                <CustomizableCharacter
                  size={84}
                  equipped={{
                    hat: 'hat-tet-lion',
                    outfit: 'outfit-tet-tang',
                    bottom: 'bottom-tet-silk',
                    accessory: 'acc-tet-hongbao',
                  }}
                />
              </div>
              <div className="parade-char parade-char--side">
                <CustomizableCharacter
                  size={66}
                  equipped={{
                    hat: 'hat-summer-straw',
                    outfit: 'outfit-summer-aloha',
                    bottom: 'bottom-summer-shorts',
                    accessory: 'acc-summer-shades',
                  }}
                />
              </div>
            </div>
          </section>

          {/* Dark Midnight Body Section */}
          <div className="duo-event-body">
            {/* THƯỞNG HẰNG NGÀY — 3 Daily Lesson Milestone Tiles */}
            <div className="duo-event-section-head">
              <div>
                <div className="duo-event-kicker">THƯỞNG HẰNG NGÀY</div>
                <h2 className="duo-event-heading">Vào học bài để nhận mảnh ghép</h2>
              </div>
              <div className="duo-event-meta">
                Hôm nay: {dailyLessons} bài · Cứ {progress.settings.lessonsPerPiece} bài tặng 1 mảnh
              </div>
            </div>

            <div className="duo-milestone-grid">
              {dailyTargets.map((targetLessons, idx) => {
                const piecePreview = activeSeason.pieces[idx % activeSeason.pieces.length];
                const isClaimed = progress.claimedDailyMilestones.includes(idx);
                const isReached = dailyLessons >= targetLessons;
                const canClaim = isReached && !isClaimed;

                return (
                  <div key={idx} className="duo-milestone-col">
                    <button
                      type="button"
                      disabled={!canClaim}
                      onClick={() => onClaimDailyMilestone(idx)}
                      className={`duo-milestone-card ${isClaimed ? 'is-claimed' : canClaim ? 'is-ready' : ''}`}
                      aria-label={
                        isClaimed
                          ? `Mốc ${targetLessons} bài học - Đã nhận mảnh ghép`
                          : canClaim
                            ? `Nhận mảnh ghép mốc ${targetLessons} bài học`
                            : `Hoàn thành ${targetLessons} bài học để nhận mảnh ghép`
                      }
                    >
                      <div
                        className="duo-piece-thumb"
                        style={{ background: piecePreview.bgGradient }}
                      >
                        <WearablePreviewIcon itemId={piecePreview.wearableId} size={58} />
                      </div>

                      <div className="duo-milestone-foot">
                        {isClaimed ? (
                          <span className="duo-check-circle is-done">
                            <Check size={14} strokeWidth={3.5} />
                          </span>
                        ) : canClaim ? (
                          <span className="duo-claim-label">Nhận mảnh!</span>
                        ) : (
                          <span className="duo-check-circle">
                            <Lock size={12} />
                          </span>
                        )}
                      </div>
                    </button>
                    <div className="duo-milestone-caption">{targetLessons} bài học</div>
                  </div>
                );
              })}
            </div>

            {/* Full-Width Outlined CTA Matching Reference "LẤY THÊM MẢNH GHÉP" */}
            <div className="duo-event-cta-row">
              <button
                type="button"
                className="duo-outline-cta"
                onClick={onStartNextLesson}
              >
                <Play size={16} fill="currentColor" /> LẤY THÊM MẢNH GHÉP (HỌC BÀI TIẾP)
              </button>
              <button
                type="button"
                className="duo-xp-pack-cta"
                disabled={progress.spendableXp < PIECE_PACK_XP_COST}
                onClick={() => onBuySeasonalPiece(activeSeason.id)}
              >
                <Sparkles size={15} /> Mở 1 mảnh ngay ({PIECE_PACK_XP_COST} XP)
              </button>
            </div>

            {/* 5-Duplicate Piece Fusion -> 1 Collectible Card Bar */}
            <div className="duo-duplicate-card">
              <div className="duo-duplicate-head">
                <div>
                  <div className="duo-event-kicker">ĐỔI MẢNH TRÙNG LẶP THÀNH THẺ</div>
                  <h3 className="duo-duplicate-title">
                    {dupCount}/{dupThreshold} mảnh trùng lặp → Tặng 1 Thẻ Bộ Sưu Tập
                  </h3>
                  <p className="duo-duplicate-desc">
                    Khi mở trúng mảnh trang phục bé đã có, mảnh sẽ tự động cộng dồn vào đây. Đủ{' '}
                    {dupThreshold} mảnh trùng đổi ngay 1 thẻ đẹp vào Album!
                  </p>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${canFuse ? 'btn-sun' : 'btn-soft'}`}
                  disabled={!canFuse}
                  onClick={onFuseDuplicates}
                >
                  <Gift size={15} />
                  {canFuse ? 'Đổi 1 Thẻ Ngay!' : `Cần thêm ${Math.max(0, dupThreshold - dupCount)} mảnh`}
                </button>
              </div>

              <div className="duo-dup-slots" aria-label={`Đã có ${dupCount} trên ${dupThreshold} mảnh trùng lặp`}>
                {Array.from({ length: dupThreshold }).map((_, idx) => {
                  const filled = idx < dupCount;
                  return (
                    <div
                      key={idx}
                      className={`duo-dup-slot ${filled ? 'is-filled' : ''}`}
                    >
                      {filled ? <Check size={14} strokeWidth={3.5} /> : idx + 1}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* HÌNH GHÉP CỦA BẠN — Seasonal Character Sets Grid (Matches Bottom of Reference!) */}
            <div className="duo-event-divider" />
            <div className="duo-event-section-head">
              <div>
                <div className="duo-event-kicker">HÌNH GHÉP CỦA BẠN</div>
                <h2 className="duo-event-heading">Thu thập các mảnh ghép để kiếm phần thưởng</h2>
              </div>
            </div>

            <div className="duo-collection-grid">
              {SEASON_EVENTS.map((season) => {
                const status = getSeasonProgress(season.id, progress.ownedPieceIds);
                const previewEquipped = {
                  hat: ownedPieceSet.has(season.pieces[0].id) ? season.pieces[0].wearableId : undefined,
                  outfit: ownedPieceSet.has(season.pieces[1].id) ? season.pieces[1].wearableId : undefined,
                  bottom: ownedPieceSet.has(season.pieces[2].id) ? season.pieces[2].wearableId : undefined,
                  accessory: ownedPieceSet.has(season.pieces[3].id) ? season.pieces[3].wearableId : undefined,
                };

                return (
                  <div
                    key={season.id}
                    className={`duo-season-card ${status.isComplete ? 'is-complete' : ''}`}
                  >
                    <div className="duo-season-stage">
                      <CustomizableCharacter equipped={previewEquipped} size={108} />
                    </div>
                    <div className="duo-season-name">{season.title}</div>
                    <div className="duo-season-sub">
                      {status.collected}/{status.total} mảnh · Thưởng +{season.bonusXp} XP
                    </div>
                    <div className="duo-season-dots" aria-hidden="true">
                      {season.pieces.map((p) => (
                        <span
                          key={p.id}
                          className={`duo-season-dot ${ownedPieceSet.has(p.id) ? 'is-owned' : ''}`}
                          title={p.title}
                        />
                      ))}
                    </div>
                    <div className="duo-season-actions">
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => {
                          onEquipFullSeason(season.id);
                          setHubTab('wardrobe');
                        }}
                      >
                        <Shirt size={14} /> Ghép lên bé
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={progress.spendableXp < PIECE_PACK_XP_COST}
                        onClick={() => onBuySeasonalPiece(season.id)}
                        title={`Mở 1 mảnh ${season.title} bằng ${PIECE_PACK_XP_COST} XP`}
                      >
                        +{PIECE_PACK_XP_COST} XP
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 2: BASE CHARACTER DRESS-UP STUDIO ("Tủ đồ bé mặc")
         ============================================================ */}
      {hubTab === 'wardrobe' && (
        <div className="wardrobe-layout">
          {/* Left Character Showcase Stage */}
          <section className="wardrobe-stage-card" aria-label="Nhân vật của bé">
            <div className="wardrobe-stage-header">
              <div>
                <div className="duo-event-kicker">NHÂN VẬT CỦA BÉ</div>
                <h2 className="duo-event-heading">{progress.settings.childName}</h2>
              </div>
              <button type="button" className="btn btn-soft btn-sm" onClick={onUnequipAll}>
                Mặc đồ cơ bản
              </button>
            </div>

            <div className="wardrobe-pedestal">
              <CustomizableCharacter equipped={progress.equippedCostume} size={196} />
            </div>

            {/* Active Equipped Chinese Vocab List */}
            <div className="wardrobe-equipped-list">
              {(['hat', 'outfit', 'bottom', 'accessory'] as WearableSlot[]).map((slot) => {
                const eqId = progress.equippedCostume[slot];
                const item = eqId ? WEARABLE_MAP[eqId] : null;
                return (
                  <div key={slot} className="wardrobe-equipped-row">
                    <span className="wardrobe-slot-name">{SLOT_LABELS[slot]}</span>
                    {item ? (
                      <button
                        type="button"
                        className="wardrobe-vocab-btn"
                        onClick={() => speakChinese(item.hanzi, progress.settings.speechRate)}
                      >
                        <span>{item.name}</span>
                        <span className="hanzi" style={{ color: '#49C0F8', fontWeight: 800 }}>
                          {item.hanzi}
                        </span>
                        <Volume2 size={14} color="#49C0F8" />
                      </button>
                    ) : (
                      <span className="wardrobe-empty-slot">Chưa ghép</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right Wardrobe Picker */}
          <section className="wardrobe-picker-card" aria-label="Kho trang phục theo mùa">
            <div className="wardrobe-slot-tabs" role="tablist" aria-label="Lọc loại trang phục">
              <button
                type="button"
                role="tab"
                className="winter-filter-tab"
                aria-selected={slotFilter === 'all'}
                onClick={() => setSlotFilter('all')}
              >
                Tất cả ({WEARABLE_ITEMS.length})
              </button>
              {(['hat', 'outfit', 'bottom', 'accessory'] as WearableSlot[]).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  role="tab"
                  className="winter-filter-tab"
                  aria-selected={slotFilter === slot}
                  onClick={() => setSlotFilter(slot)}
                >
                  {SLOT_LABELS[slot]}
                </button>
              ))}
            </div>

            <div className="wardrobe-grid">
              {filteredWardrobe.map((item) => {
                const isOwned = ownedSet.has(item.id);
                const isEquipped = progress.equippedCostume[item.slot] === item.id;
                const canAfford = progress.spendableXp >= item.xpCost;

                return (
                  <div
                    key={item.id}
                    className={`wardrobe-item-card ${isEquipped ? 'is-equipped' : ''} ${!isOwned ? 'is-locked' : ''}`}
                  >
                    <div className="wardrobe-item-preview">
                      <WearablePreviewIcon itemId={item.id} size={74} />
                    </div>
                    <div className="wardrobe-item-title">{item.name}</div>
                    <div className="wardrobe-item-zh">
                      <span className="hanzi">{item.hanzi}</span> · <ToneText text={item.pinyin} />
                    </div>
                    {isOwned ? (
                      <button
                        type="button"
                        className={`btn btn-sm ${isEquipped ? 'btn-jade' : 'btn-primary'}`}
                        style={{ width: '100%' }}
                        onClick={() => onToggleEquip(item.slot, item.id)}
                      >
                        {isEquipped ? (
                          <>
                            <Check size={14} /> Đang mặc
                          </>
                        ) : (
                          'Mặc lên bé'
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sun btn-sm"
                        style={{ width: '100%' }}
                        disabled={!canAfford}
                        onClick={() => onBuyWearableXp(item.id)}
                      >
                        <ShoppingBag size={14} /> Đổi {item.xpCost} XP
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ============================================================
          TAB 3: VIRTUAL GIFT & COSTUME SHOP ("Gian hàng ảo của bé")
         ============================================================ */}
      {hubTab === 'shop' && (
        <div className="virtual-shop">
          <div className="shop-hero-banner">
            <div>
              <div className="duo-event-kicker">GIAN HÀNG ẢO CỦA BÉ</div>
              <h2 className="duo-event-heading">Dùng XP học tập đổi Trang phục, Mũ nón &amp; Thẻ đẹp</h2>
              <p className="shop-hero-sub">
                Mỗi câu trả lời đúng tặng <strong>+5 XP</strong>, xong mỗi bài học tặng thêm{' '}
                <strong>+36–50 XP</strong> để bé thoải mái mua sắm!
              </p>
            </div>
            <div className="shop-balance-box">
              <span>Số dư hiện có</span>
              <strong>{progress.spendableXp} XP</strong>
            </div>
          </div>

          <div className="shop-cat-tabs" role="tablist" aria-label="Danh mục gian hàng">
            <button
              type="button"
              role="tab"
              className="winter-filter-tab"
              aria-selected={shopCategory === 'wearables'}
              onClick={() => setShopCategory('wearables')}
            >
              Quần áo &amp; Mũ nón ({WEARABLE_ITEMS.length})
            </button>
            <button
              type="button"
              role="tab"
              className="winter-filter-tab"
              aria-selected={shopCategory === 'pieces'}
              onClick={() => setShopCategory('pieces')}
            >
              Gói Mảnh Ghép Lễ Hội ({SEASON_EVENTS.length})
            </button>
            <button
              type="button"
              role="tab"
              className="winter-filter-tab"
              aria-selected={shopCategory === 'cards'}
              onClick={() => setShopCategory('cards')}
            >
              Thẻ Đẹp Sưu Tập ({featuredShopCards.length})
            </button>
          </div>

          {shopCategory === 'wearables' && (
            <div className="shop-grid">
              {WEARABLE_ITEMS.map((item) => {
                const isOwned = ownedSet.has(item.id);
                const isEquipped = progress.equippedCostume[item.slot] === item.id;
                const canAfford = progress.spendableXp >= item.xpCost;

                return (
                  <div key={item.id} className="shop-item-card">
                    <div className="shop-item-meta">
                      <span>{SLOT_LABELS[item.slot]}</span>
                      <span>{item.rarity}</span>
                    </div>
                    <div className="shop-item-art">
                      <WearablePreviewIcon itemId={item.id} size={86} />
                    </div>
                    <h3 className="shop-item-name">{item.name}</h3>
                    <div className="shop-item-zh">
                      <span className="hanzi">{item.hanzi}</span> · <ToneText text={item.pinyin} />
                    </div>
                    <p className="shop-item-desc">{item.description}</p>
                    {isOwned ? (
                      <button
                        type="button"
                        className={`btn btn-sm ${isEquipped ? 'btn-jade' : 'btn-soft'}`}
                        style={{ width: '100%' }}
                        onClick={() => {
                          onToggleEquip(item.slot, item.id);
                          setHubTab('wardrobe');
                        }}
                      >
                        {isEquipped ? 'Đang mặc trên bé' : 'Mặc ngay'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sun btn-sm"
                        style={{ width: '100%' }}
                        disabled={!canAfford}
                        onClick={() => onBuyWearableXp(item.id)}
                      >
                        <ShoppingBag size={15} /> Đổi ngay · {item.xpCost} XP
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {shopCategory === 'pieces' && (
            <div className="shop-grid">
              {SEASON_EVENTS.map((season) => {
                const status = getSeasonProgress(season.id, progress.ownedPieceIds);
                const canAfford = progress.spendableXp >= PIECE_PACK_XP_COST;
                return (
                  <div key={season.id} className="shop-item-card">
                    <div className="shop-item-meta">
                      <span>Mảnh ghép lễ hội</span>
                      <span>
                        {status.collected}/{status.total} mảnh
                      </span>
                    </div>
                    <div
                      className="shop-pack-art"
                      style={{ background: season.bannerGradient }}
                    >
                      <CustomizableCharacter
                        size={86}
                        equipped={{
                          hat: season.pieces[0].wearableId,
                          outfit: season.pieces[1].wearableId,
                          bottom: season.pieces[2].wearableId,
                          accessory: season.pieces[3].wearableId,
                        }}
                      />
                    </div>
                    <h3 className="shop-item-name">Hộp Mảnh: {season.title}</h3>
                    <p className="shop-item-desc">
                      Mở ngẫu nhiên 1 mảnh trang phục {season.hanzi}. Mảnh trùng được tính vào mốc{' '}
                      {dupThreshold} mảnh đổi Thẻ Bộ Sưu Tập!
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%' }}
                      disabled={!canAfford}
                      onClick={() => onBuySeasonalPiece(season.id)}
                    >
                      <Sparkles size={15} /> Mở 1 mảnh · {PIECE_PACK_XP_COST} XP
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {shopCategory === 'cards' && (
            <div className="shop-grid">
              {featuredShopCards.map((card) => {
                const isOwned = progress.unlockedCardIds.includes(card.id);
                const xpPrice = card.rarity === 'SSR' ? 95 : card.rarity === 'SR' ? 65 : 40;
                const canAfford = progress.spendableXp >= xpPrice;
                return (
                  <div key={card.id} className="shop-item-card">
                    <div className="shop-item-meta">
                      <span>Thẻ bộ sưu tập</span>
                      <span>{card.rarity}</span>
                    </div>
                    <div className="shop-card-img-wrap">
                      <img src={card.image} alt={card.name} className="shop-card-img" />
                    </div>
                    <h3 className="shop-item-name">{card.name}</h3>
                    <div className="shop-item-zh">
                      <span className="hanzi">{card.hanzi}</span> · <ToneText text={card.pinyin} />
                    </div>
                    {isOwned ? (
                      <button
                        type="button"
                        className="btn btn-jade btn-sm"
                        style={{ width: '100%' }}
                        onClick={() => setHubTab('album')}
                      >
                        <Check size={14} /> Đã có trong Album
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sun btn-sm"
                        style={{ width: '100%' }}
                        disabled={!canAfford}
                        onClick={() => onBuyCardXp(card, xpPrice)}
                      >
                        <Gift size={15} /> Đổi thẻ · {xpPrice} XP
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB 4: FULL COLLECTIBLE CARD ALBUM
         ============================================================ */}
      {hubTab === 'album' && (
        <CardAlbum
          progress={progress}
          onOpenMysteryChest={onOpenMysteryChest}
          onBuyCard={onBuyCardCoins}
          onFlagQuizWin={onFlagQuizWin}
          onBack={onBack}
        />
      )}
    </div>
  );
}
