import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Coins,
  Eye,
  Gift,
  Lock,
  Play,
  RotateCcw,
  RotateCw,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  AVATAR_FRAMES,
  BACKDROP_MAP,
  COMPANION_PETS,
  FRAME_MAP,
  PET_MAP,
  PITY_SSR_THRESHOLD,
  ROOM_BACKDROPS,
  SCHOLAR_TITLES,
  TITLE_MAP,
} from '../data/boutiqueExtras';
import { REWARD_CARDS } from '../data/rewardCards';
import type { RewardCardData } from '../data/rewardCards';
import {
  LUXURY_GIFT_BOXES,
  SEASON_EVENTS,
  SEASON_EVENT_MAP,
  SHOP_HERO_IMAGE,
  SLOT_LABELS,
  WEARABLE_ITEMS,
  WEARABLE_MAP,
} from '../data/seasonalOutfits';
import type { EquippedCostume, SeasonId, UserProgress, WearableSlot } from '../types/learning';
import { playUnboxingChime, speakChinese } from '../utils/audio';
import {
  calculateGiftCartSummary,
  getDailyDeals,
  getDailyMilestoneTargets,
  getSeasonProgress,
  getTotalDuplicateCards,
} from '../utils/rewardSystem';
import type {
  DailyDeal,
  GiftCartCheckoutResult,
  GiftCartItem,
  MysteryBoxDrop,
  WheelSpinResult,
} from '../utils/rewardSystem';
import { getTodayKey } from '../utils/storage';
import { CardAlbum } from './CardAlbum';
import {
  CustomizableCharacter,
  FULL_3D_OUTFIT_SETS,
  getCharacter3DPortrait,
  WearablePreviewIcon,
} from './CustomizableCharacter';
import { GiftRecycleHistory } from './GiftRecycleHistory';
import { LuckyWheelPanel } from './LuckyWheelPanel';
import { ToneText } from './ToneText';

export type RewardsHubTab = 'event' | 'wardrobe' | 'shop' | 'wheel' | 'album';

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
  onCheckoutGiftCart: (items: GiftCartItem[]) => GiftCartCheckoutResult;
  onOpenMysteryChest: () => void;
  onBuyCardCoins: (card: RewardCardData) => void;
  onFlagQuizWin: () => void;
  onSpinWheel: () => WheelSpinResult;
  onRecyclePieces: (count: number) => void;
  onRecycleCard: (cardId: string, count: number) => void;
  onEquipExtraCosmetic: (kind: 'backdrop' | 'pet' | 'frame' | 'title', itemId: string | undefined) => void;
  onBack: () => void;
}

const PIECE_PACK_XP_COST = 85;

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
  onCheckoutGiftCart,
  onOpenMysteryChest,
  onBuyCardCoins,
  onFlagQuizWin,
  onSpinWheel,
  onRecyclePieces,
  onRecycleCard,
  onEquipExtraCosmetic,
  onBack,
}: SeasonalRewardsHubProps) {
  const [hubTab, setHubTab] = useState<RewardsHubTab>(initialTab);
  const [slotFilter, setSlotFilter] = useState<'all' | WearableSlot>('all');
  const [shopCategory, setShopCategory] = useState<'boxes' | 'wearables' | 'stage' | 'identity' | 'pieces' | 'cards'>('boxes');
  const [boxTierFilter, setBoxTierFilter] = useState<'all' | 'sr' | 'ssr'>('all');
  const [cart, setCart] = useState<GiftCartItem[]>([]);
  const [tryOnCostume, setTryOnCostume] = useState<EquippedCostume>({});
  const [previewBackdropId, setPreviewBackdropId] = useState<string | null>(null);
  const [previewPetId, setPreviewPetId] = useState<string | null>(null);
  const [previewFrameId, setPreviewFrameId] = useState<string | null>(null);
  const [previewTitleId, setPreviewTitleId] = useState<string | null>(null);
  const [lastReceipt, setLastReceipt] = useState<GiftCartCheckoutResult | null>(null);
  const [brokenImgIds, setBrokenImgIds] = useState<Record<string, boolean>>({});
  const [unboxing, setUnboxing] = useState<{
    phase: 'shaking' | 'revealed';
    boxName: string;
    boxImage: string;
    drops: MysteryBoxDrop[];
    bonusCoins: number;
    highestRarity: 'R' | 'SR' | 'SSR';
    triggeredPity?: boolean;
  } | null>(null);

  useEffect(() => {
    if (!unboxing || unboxing.phase !== 'shaking') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setUnboxing((prev) => (prev ? { ...prev, phase: 'revealed' } : null));
      playUnboxingChime(unboxing.highestRarity, progress.settings.soundFx);
      return;
    }
    const t = window.setTimeout(() => {
      setUnboxing((prev) => (prev ? { ...prev, phase: 'revealed' } : null));
      playUnboxingChime(unboxing.highestRarity, progress.settings.soundFx);
    }, 820);
    return () => window.clearTimeout(t);
  }, [unboxing, progress.settings.soundFx]);

  const activeSeason = SEASON_EVENT_MAP[progress.settings.activeSeason] ?? SEASON_EVENTS[0];
  const dailyTargets = getDailyMilestoneTargets(progress.settings.lessonsPerPiece);
  const dailyLessons = progress.dailyLessonsCount ?? 0;
  const dupCount = progress.duplicatePieceCount;
  const dupCardCount = getTotalDuplicateCards(progress);
  const dupThreshold = progress.settings.duplicateThreshold || 8;
  const canFuse = dupCount >= dupThreshold;
  const pityCount = progress.pityCounter ?? 0;
  const todayKey = getTodayKey();
  const dailyDeals = useMemo(() => getDailyDeals(todayKey), [todayKey]);
  const showPinyin = progress.settings.showPinyinDefault;

  const ownedSet = new Set(progress.ownedWearableIds);
  const ownedPieceSet = new Set(progress.ownedPieceIds);

  const featuredShopCards = REWARD_CARDS.filter(
    (c) => c.category === 'culture' || c.rarity === 'SSR'
  ).slice(0, 12);

  const filteredWardrobe = WEARABLE_ITEMS.filter(
    (item) => slotFilter === 'all' || item.slot === slotFilter
  );

  const cartSummary = useMemo(
    () => calculateGiftCartSummary(cart, progress.coins),
    [cart, progress.coins]
  );

  // Live Character Try-On: merges currently equipped costume + cart wearables + explicit try-on overrides
  const livePreviewCostume: EquippedCostume = useMemo(() => {
    const merged: EquippedCostume = { ...progress.equippedCostume };
    cart.forEach((ci) => {
      if (ci.kind === 'wearable') {
        const w = WEARABLE_MAP[ci.refId];
        if (w) merged[w.slot] = w.id;
      }
    });
    return { ...merged, ...tryOnCostume };
  }, [progress.equippedCostume, cart, tryOnCostume]);

  const isPreviewModified =
    Object.keys(tryOnCostume).length > 0 ||
    previewBackdropId !== null ||
    previewPetId !== null ||
    previewFrameId !== null ||
    previewTitleId !== null ||
    cart.some((c) => c.kind === 'wearable');

  const activeBackdrop = BACKDROP_MAP[previewBackdropId ?? progress.equippedBackdropId ?? 'backdrop-default'] ?? ROOM_BACKDROPS[0];
  const activePet = (previewPetId ?? progress.equippedPetId) ? PET_MAP[previewPetId ?? progress.equippedPetId!] : undefined;
  const activeFrame = FRAME_MAP[previewFrameId ?? progress.equippedFrameId ?? 'frame-obsidian'] ?? AVATAR_FRAMES[0];
  const activeTitle = TITLE_MAP[previewTitleId ?? progress.activeTitleId ?? 'title-rookie'] ?? SCHOLAR_TITLES[0];

  const isUniqueInCart = (kind: GiftCartItem['kind'], refId: string) =>
    cart.some((c) => c.kind === kind && c.refId === refId);

  const handleAddToCart = (item: Omit<GiftCartItem, 'cartKey'>) => {
    setLastReceipt(null);
    const isUniqueKind =
      item.kind === 'wearable' ||
      item.kind === 'card' ||
      item.kind === 'backdrop' ||
      item.kind === 'pet' ||
      item.kind === 'frame' ||
      item.kind === 'title';
    if (isUniqueKind && isUniqueInCart(item.kind, item.refId)) {
      setCart((prev) => prev.filter((c) => !(c.kind === item.kind && c.refId === item.refId)));
      return;
    }
    const cartKey = isUniqueKind
      ? `${item.kind}-${item.refId}`
      : `${item.kind}-${item.refId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setCart((prev) => [...prev, { ...item, cartKey }]);
    if (item.kind === 'wearable') {
      const w = WEARABLE_MAP[item.refId];
      if (w) setTryOnCostume((prev) => ({ ...prev, [w.slot]: w.id }));
    } else if (item.kind === 'backdrop') {
      setPreviewBackdropId(item.refId);
    } else if (item.kind === 'pet') {
      setPreviewPetId(item.refId);
    } else if (item.kind === 'frame') {
      setPreviewFrameId(item.refId);
    } else if (item.kind === 'title') {
      setPreviewTitleId(item.refId);
    }
  };

  const handleAddDeal = (deal: DailyDeal) => {
    handleAddToCart({
      kind: deal.kind,
      refId: deal.refId,
      name: `${deal.name} (−${deal.discountPct}%)`,
      subtitle: deal.subtitle,
      xpCost: deal.discountedXp,
    });
  };

  const handleResetPreviews = () => {
    setTryOnCostume({});
    setPreviewBackdropId(null);
    setPreviewPetId(null);
    setPreviewFrameId(null);
    setPreviewTitleId(null);
  };

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const handleTryOnWearable = (slot: WearableSlot, itemId: string) => {
    setTryOnCostume((prev) => {
      if (prev[slot] === itemId) {
        const next = { ...prev };
        delete next[slot];
        return next;
      }
      return { ...prev, [slot]: itemId };
    });
  };

  const filteredBoxes = useMemo(() => {
    if (boxTierFilter === 'ssr') {
      return LUXURY_GIFT_BOXES.filter((b) => b.rarity === 'SSR');
    }
    if (boxTierFilter === 'sr') {
      return LUXURY_GIFT_BOXES.filter((b) => b.rarity !== 'SSR');
    }
    return LUXURY_GIFT_BOXES;
  }, [boxTierFilter]);

  const computeHighestRarity = (drops: MysteryBoxDrop[]): 'R' | 'SR' | 'SSR' => {
    if (drops.some((d) => d.kind !== 'coins' && d.rarity === 'SSR')) return 'SSR';
    if (drops.some((d) => d.kind !== 'coins' && d.rarity === 'SR')) return 'SR';
    return 'R';
  };

  const handleCheckout = () => {
    if (cart.length === 0 || !cartSummary.canAfford) return;
    const res = onCheckoutGiftCart(cart);
    if (res.ok) {
      setCart([]);
      handleResetPreviews();
      setLastReceipt(res);
      if (res.revealedDrops && res.revealedDrops.length > 0 && res.openedBoxImage) {
        setUnboxing({
          phase: 'shaking',
          boxName: res.openedBoxName ?? 'Bảo Rương Bí Ẩn',
          boxImage: res.openedBoxImage,
          drops: res.revealedDrops,
          bonusCoins: res.bonusCoinsGained,
          highestRarity: computeHighestRarity(res.revealedDrops),
          triggeredPity: res.triggeredSsrPity,
        });
      }
    }
  };

  const handleOpenBoxBatch = (box: (typeof LUXURY_GIFT_BOXES)[number], count: 1 | 5) => {
    const items: GiftCartItem[] = Array.from({ length: count }, (_, idx) => ({
      cartKey: `instant-${box.id}-${Date.now()}-${idx}`,
      kind: 'mystery-box',
      refId: box.id,
      name: box.name,
      subtitle: `${box.hanzi} · ${box.perks}`,
      xpCost: box.xpCost,
    }));
    const summary = calculateGiftCartSummary(items, progress.coins);
    if (!summary.canAfford) return;
    const res = onCheckoutGiftCart(items);
    if (res.ok) {
      setLastReceipt(res);
      const drops = res.revealedDrops ?? [];
      setUnboxing({
        phase: 'shaking',
        boxName: count === 5 ? `5× ${box.name}` : box.name,
        boxImage: box.image,
        drops,
        bonusCoins: res.bonusCoinsGained,
        highestRarity: computeHighestRarity(drops),
        triggeredPity: res.triggeredSsrPity,
      });
    }
  };

  const markImgBroken = (id: string) => {
    setBrokenImgIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <div className="rewards-hub">
      {/* Unified Top Sub-Navigation & Spendable Xu Bar */}
      <div className="rewards-hub-topbar">
        <div className="rewards-subtabs" role="tablist" aria-label="Khu vực quà tặng và gian hàng">
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'shop'}
            onClick={() => setHubTab('shop')}
          >
            <Store size={15} /> Boutique{cart.length > 0 ? ` (${cart.length})` : ''}
          </button>
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'wheel'}
            onClick={() => setHubTab('wheel')}
          >
            <RotateCw size={15} /> Vòng quay Xu
          </button>
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'event'}
            onClick={() => setHubTab('event')}
          >
            <Sparkles size={15} /> Mảnh ghép
          </button>
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'wardrobe'}
            onClick={() => setHubTab('wardrobe')}
          >
            <Shirt size={15} /> Tủ đồ 3D
          </button>
          <button
            type="button"
            role="tab"
            className="rewards-subtab"
            aria-selected={hubTab === 'album'}
            onClick={() => setHubTab('album')}
          >
            <Gift size={15} /> Album &amp; Lịch sử ({progress.unlockedCardIds.length})
          </button>
        </div>

        <div className="rewards-dual-wallet" aria-label={`Ví Xu vàng hiện có ${progress.coins} Xu`}>
          <div className="rewards-xp-wallet is-coin">
            <span className="rewards-xp-label">Ví Xu vàng (Thống nhất)</span>
            <strong className="rewards-xp-value">{progress.coins} Xu</strong>
          </div>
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
                disabled={progress.coins < PIECE_PACK_XP_COST}
                onClick={() => onBuySeasonalPiece(activeSeason.id)}
              >
                <Sparkles size={15} /> Mở 1 mảnh ngay ({PIECE_PACK_XP_COST} Xu)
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
                      {status.collected}/{status.total} mảnh · Thưởng +{season.bonusXp} Xu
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
                        disabled={progress.coins < PIECE_PACK_XP_COST}
                        onClick={() => onBuySeasonalPiece(season.id)}
                        title={`Mở 1 mảnh ${season.title} bằng ${PIECE_PACK_XP_COST} Xu`}
                      >
                        +{PIECE_PACK_XP_COST} Xu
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
          TAB 2: CHINESE IMPERIAL WARDROBE ("Tủ đồ cung đình · 御衣坊")
         ============================================================ */}
      {hubTab === 'wardrobe' && (
        <div className="wardrobe-pavilion">
          {/* Panoramic Imperial Atelier Header */}
          <header className="wardrobe-banner" aria-label="Không gian Tủ đồ cung đình">
            {!brokenImgIds['wardrobe-banner'] && (
              <img
                src="/shop/wardrobe-banner.jpg"
                alt="Không gian trưng bày lễ phục cung đình ChaoBao"
                className="wardrobe-banner-bg"
                referrerPolicy="no-referrer"
                onError={() => markImgBroken('wardrobe-banner')}
              />
            )}
            <div className="wardrobe-banner-scrim" aria-hidden="true" />
            <div className="wardrobe-banner-inner">
              <div className="wardrobe-banner-copy">
                <div className="wardrobe-kicker">
                  <span>御衣坊</span>
                  <span aria-hidden="true">·</span>
                  <span>Tủ đồ cung đình</span>
                </div>
                <h2 className="wardrobe-banner-title">
                  Góc Phối Đồ Lễ Hội của {progress.settings.childName}
                </h2>
                <p className="wardrobe-banner-sub">
                  Đường Trang, Hán Phục, Mũ Đầu Lân và trang phục bốn mùa dựng 3D sắc nét.
                </p>
              </div>
              <div className="wardrobe-banner-stats">
                <div className="wardrobe-stat">
                  <strong className="tabular-nums">
                    {progress.ownedWearableIds.length}/{WEARABLE_ITEMS.length}
                  </strong>
                  <span>Đã sở hữu</span>
                </div>
                <div className="wardrobe-stat-sep" aria-hidden="true" />
                <div className="wardrobe-stat">
                  <strong className="tabular-nums is-gold">
                    {progress.coins} Xu
                  </strong>
                  <span>Đổi trang phục</span>
                </div>
              </div>
            </div>
          </header>

          <div className="wardrobe-layout">
            {/* Left Imperial Pedestal Showcase Stage */}
            <section className="wardrobe-stage-card" aria-label="Nhân vật của bé">
              <div className="wardrobe-stage-header">
                <div>
                  <div className="wardrobe-stage-kicker">Sân khấu thử đồ</div>
                  <h3 className="wardrobe-stage-name">{progress.settings.childName}</h3>
                </div>
                <button
                  type="button"
                  className="wardrobe-reset-btn"
                  onClick={onUnequipAll}
                >
                  <RotateCcw size={13} /> Mặc cơ bản
                </button>
              </div>

              <div className="wardrobe-pedestal">
                <CustomizableCharacter equipped={progress.equippedCostume} fullBleed />
                <div className="wardrobe-pedestal-vignette" aria-hidden="true" />
              </div>

              {/* Active Equipped Chinese Vocab List */}
              <div className="wardrobe-equipped-list">
                {(['hat', 'outfit', 'bottom', 'accessory'] as WearableSlot[]).map((slot) => {
                  const eqId = progress.equippedCostume[slot];
                  const item = eqId ? WEARABLE_MAP[eqId] : null;
                  return (
                    <div key={slot} className="wardrobe-equipped-row">
                      <span className="wardrobe-slot-label-wrap">
                        {item && (
                          <span className="wardrobe-equipped-thumb">
                            <WearablePreviewIcon itemId={item.id} size={30} slot={item.slot} />
                          </span>
                        )}
                        <span className="wardrobe-slot-name">{SLOT_LABELS[slot]}</span>
                      </span>
                      {item ? (
                        <button
                          type="button"
                          className="wardrobe-vocab-btn"
                          onClick={() => speakChinese(item.hanzi, progress.settings.speechRate)}
                          title={`Nghe phát âm ${item.hanzi}`}
                        >
                          <span className="wardrobe-vocab-name">{item.name}</span>
                          <span className="hanzi wardrobe-vocab-zh">{item.hanzi}</span>
                          <Volume2 size={14} className="wardrobe-vocab-icon" />
                        </button>
                      ) : (
                        <span className="wardrobe-empty-slot">Chưa phối</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Right Lacquered Wardrobe Gallery */}
            <section className="wardrobe-picker-card" aria-label="Kho trang phục theo mùa">
              {/* FULL 3D PIXAR OUTFIT SETS — 100% Head-to-Toe Real 3D Change */}
              <div className="wardrobe-sets-section">
                <div className="wardrobe-sets-head">
                  <strong>✨ Bộ Trang Phục 3D Hoàn Chỉnh ({FULL_3D_OUTFIT_SETS.length} bộ)</strong>
                  <span>Đổi thật từ mũ đến giày chuẩn 3D Pixar</span>
                </div>
                <div className="wardrobe-sets-grid">
                  {FULL_3D_OUTFIT_SETS.map((set) => {
                    const activePortrait = getCharacter3DPortrait(progress.equippedCostume);
                    const isActive = activePortrait.src === set.src;
                    const ownedItemId = set.matchIds.find((id) =>
                      progress.ownedWearableIds.includes(id)
                    );
                    const unlocked = set.id === 'default' || Boolean(ownedItemId);
                    return (
                      <button
                        key={set.id}
                        type="button"
                        disabled={!unlocked}
                        className={`wardrobe-set-card ${isActive ? 'is-active' : ''} ${!unlocked ? 'is-locked' : ''}`}
                        onClick={() => {
                          if (set.id === 'default') {
                            onUnequipAll();
                          } else if (ownedItemId) {
                            const meta = WEARABLE_MAP[ownedItemId];
                            if (meta && progress.equippedCostume[meta.slot] !== ownedItemId) {
                              onToggleEquip(meta.slot, ownedItemId);
                            }
                          }
                        }}
                      >
                        <img src={set.src} alt={set.name} />
                        <div className="wardrobe-set-meta">
                          <strong>{set.name}</strong>
                          <small className="hanzi">{set.hanzi}</small>
                          <span className="wardrobe-set-status">
                            {isActive
                              ? '✓ Đang mặc'
                              : unlocked
                                ? 'Mặc bộ này'
                                : 'Mở 1 món để dùng'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="wardrobe-slot-tabs" role="tablist" aria-label="Lọc loại trang phục">
                <button
                  type="button"
                  role="tab"
                  className="wardrobe-tab-btn"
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
                    className="wardrobe-tab-btn"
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
                  const canAfford = progress.coins >= item.xpCost;

                  return (
                    <article
                      key={item.id}
                      className={`wardrobe-item-card ${isEquipped ? 'is-equipped' : ''} ${
                        item.rarity === 'SSR' ? 'is-ssr' : ''
                      }`}
                    >
                      <div className="wardrobe-item-preview">
                        <WearablePreviewIcon itemId={item.id} size={220} slot={item.slot} />
                      </div>

                      <div className="wardrobe-item-meta">
                        <span
                          className={
                            item.rarity === 'SSR'
                              ? 'wardrobe-rarity-ssr'
                              : item.rarity === 'SR'
                                ? 'wardrobe-rarity-sr'
                                : 'wardrobe-rarity-r'
                          }
                        >
                          {item.rarity}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{SLOT_LABELS[item.slot]}</span>
                      </div>

                      <h4 className="wardrobe-item-title">{item.name}</h4>
                      <div className="wardrobe-item-zh">
                        <button
                          type="button"
                          className="wardrobe-item-speak"
                          onClick={() => speakChinese(item.hanzi, progress.settings.speechRate)}
                          title={`Nghe từ ${item.hanzi}`}
                        >
                          <span className="hanzi">{item.hanzi}</span>
                          {showPinyin && <ToneText text={item.pinyin} />}
                        </button>
                      </div>

                      {isOwned ? (
                        <button
                          type="button"
                          className={`wardrobe-action-btn ${
                            isEquipped ? 'is-equipped-btn' : 'is-equip-btn'
                          }`}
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
                          className="wardrobe-action-btn is-buy-btn"
                          disabled={!canAfford}
                          onClick={() => onBuyWearableXp(item.id)}
                        >
                          <ShoppingBag size={14} /> Đổi {item.xpCost} Xu
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 3: LUXURY GIFT BOUTIQUE & INTERACTIVE GIFT CART
         ============================================================ */}
      {hubTab === 'shop' && (
        <div className="boutique-shell">
          {/* Editorial Collector's Hero Banner */}
          <section className="boutique-hero" aria-label="Boutique Quà Tặng ChaoBao">
            {!brokenImgIds['shop-hero'] && (
              <img
                src={SHOP_HERO_IMAGE}
                alt="Không gian trưng bày Hộp Quà Hoàng Gia và Trang phục lễ hội ChaoBao"
                className="boutique-hero-bg"
                referrerPolicy="no-referrer"
                onError={() => markImgBroken('shop-hero')}
              />
            )}
            <div className="boutique-hero-scrim" aria-hidden="true" />
            <div className="boutique-hero-content">
              <div className="boutique-hero-copy">
                <div className="boutique-kicker">CHAOBAO ATELIER · GIAN HÀNG ĐỔI QUÀ CAO CẤP</div>
                <h1 className="boutique-title">Boutique Quà Tặng &amp; Giỏ Đổi Quà</h1>
                <p className="boutique-meta-line">
                  +5 Xu mỗi câu đúng · +36–50 Xu mỗi bài học · Chọn từ 2 món vào giỏ giảm ngay 10% Xu
                </p>
              </div>
              <div className="boutique-wallet-card">
                <span className="boutique-wallet-label">Số dư đổi quà</span>
                <strong className="boutique-wallet-val">{progress.coins} Xu</strong>
                <span className="boutique-wallet-sub">
                  {cart.length > 0
                    ? `${cart.length} món trong giỏ · ${cartSummary.totalXp} XP`
                    : 'Chọn quà & thử trực tiếp lên bé'}
                </span>
              </div>
            </div>
          </section>

          {/* Daily Rotating Flash Deals (3 items per day) */}
          <section className="daily-deals-section" aria-label="Ưu đãi xoay vòng hôm nay">
            <div className="daily-deals-head">
              <div>
                <div className="boutique-kicker">Xoay vòng mỗi ngày · {todayKey}</div>
                <h2 className="daily-deals-title">3 Suất Ưu Đãi Hôm Nay</h2>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setHubTab('wheel')}
              >
                <Coins size={14} /> Dùng {progress.coins} Xu quay thưởng
              </button>
            </div>
            <div className="daily-deals-grid">
              {dailyDeals.map((deal) => {
                const alreadyOwned =
                  (deal.kind === 'wearable' && ownedSet.has(deal.refId)) ||
                  (deal.kind === 'backdrop' && (progress.ownedBackdropIds ?? []).includes(deal.refId)) ||
                  (deal.kind === 'pet' && (progress.ownedPetIds ?? []).includes(deal.refId));
                const inCart = cart.some((c) => c.kind === deal.kind && c.refId === deal.refId);
                return (
                  <article key={deal.id} className="daily-deal-card">
                    <img
                      src={deal.image}
                      alt={deal.name}
                      className="daily-deal-img"
                      referrerPolicy="no-referrer"
                    />
                    <div className="daily-deal-info">
                      <div className="daily-deal-meta">
                        <span>{deal.rarity}</span>
                        <span aria-hidden="true">·</span>
                        <span className="is-discount">Giảm {deal.discountPct}%</span>
                      </div>
                      <h3 className="daily-deal-name">{deal.name}</h3>
                      <div className="daily-deal-prices">
                        <strong>{deal.discountedXp} Xu</strong>
                        <s>{deal.originalXp} XP</s>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`boutique-add-btn ${inCart ? 'is-added' : ''}`}
                      disabled={alreadyOwned}
                      onClick={() => handleAddDeal(deal)}
                    >
                      {alreadyOwned ? 'Đã có' : inCart ? 'Đã chọn' : 'Lấy ưu đãi'}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Two-Column Boutique Workspace: Catalog Left + Sticky Try-On & Gift Cart Right */}
          <div className="boutique-layout">
            <div className="boutique-main">
              <div className="boutique-cat-bar" role="tablist" aria-label="Danh mục Boutique">
                <button
                  type="button"
                  role="tab"
                  className="boutique-cat-btn"
                  aria-selected={shopCategory === 'boxes'}
                  onClick={() => setShopCategory('boxes')}
                >
                  Hộp Quà ({LUXURY_GIFT_BOXES.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  className="boutique-cat-btn"
                  aria-selected={shopCategory === 'wearables'}
                  onClick={() => setShopCategory('wearables')}
                >
                  Trang phục 3D ({WEARABLE_ITEMS.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  className="boutique-cat-btn"
                  aria-selected={shopCategory === 'stage'}
                  onClick={() => setShopCategory('stage')}
                >
                  Bối cảnh &amp; Thú cưng ({ROOM_BACKDROPS.length - 1 + COMPANION_PETS.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  className="boutique-cat-btn"
                  aria-selected={shopCategory === 'identity'}
                  onClick={() => setShopCategory('identity')}
                >
                  Khung &amp; Danh hiệu ({AVATAR_FRAMES.length - 1 + SCHOLAR_TITLES.length - 1})
                </button>
                <button
                  type="button"
                  role="tab"
                  className="boutique-cat-btn"
                  aria-selected={shopCategory === 'pieces'}
                  onClick={() => setShopCategory('pieces')}
                >
                  Gói Mảnh ({SEASON_EVENTS.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  className="boutique-cat-btn"
                  aria-selected={shopCategory === 'cards'}
                  onClick={() => setShopCategory('cards')}
                >
                  Thẻ ({featuredShopCards.length})
                </button>
              </div>

              {/* CATEGORY 1: LUXURY MYSTERY GIFT BOXES */}
              {shopCategory === 'boxes' && (
                <div className="boutique-boxes-section">
                  <div className="boutique-pity-bar" role="status" aria-label={`Tiến độ bảo đảm SSR ${pityCount} trên ${PITY_SSR_THRESHOLD}`}>
                    <div className="boutique-pity-copy">
                      <strong>Bảo đảm SSR: {pityCount}/{PITY_SSR_THRESHOLD}</strong>
                      <span>
                        {pityCount + 1 >= PITY_SSR_THRESHOLD
                          ? 'Hộp kế tiếp chắc chắn nổ 1 vật phẩm SSR!'
                          : `Còn ${PITY_SSR_THRESHOLD - pityCount} hộp nữa chắc chắn nhận vật phẩm SSR`}
                      </span>
                    </div>
                    <div className="boutique-pity-track" aria-hidden="true">
                      <div
                        className="boutique-pity-fill"
                        style={{ width: `${Math.min(100, (pityCount / PITY_SSR_THRESHOLD) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="boutique-tier-bar" role="group" aria-label="Lọc hạng hộp quà">
                    <button
                      type="button"
                      className="boutique-tier-btn"
                      aria-pressed={boxTierFilter === 'all'}
                      onClick={() => setBoxTierFilter('all')}
                    >
                      Tất cả ({LUXURY_GIFT_BOXES.length})
                    </button>
                    <button
                      type="button"
                      className="boutique-tier-btn"
                      aria-pressed={boxTierFilter === 'sr'}
                      onClick={() => setBoxTierFilter('sr')}
                    >
                      Hộp R &amp; SR ({LUXURY_GIFT_BOXES.filter((b) => b.rarity !== 'SSR').length})
                    </button>
                    <button
                      type="button"
                      className="boutique-tier-btn"
                      aria-pressed={boxTierFilter === 'ssr'}
                      onClick={() => setBoxTierFilter('ssr')}
                    >
                      Bảo Rương SSR ({LUXURY_GIFT_BOXES.filter((b) => b.rarity === 'SSR').length})
                    </button>
                  </div>

                  <div className="boutique-grid boutique-grid--boxes">
                    {filteredBoxes.map((box) => {
                      const countInCart = cart.filter(
                        (c) => c.kind === 'mystery-box' && c.refId === box.id
                      ).length;
                      const canOpenNow = progress.coins >= box.xpCost;
                      return (
                        <article
                          key={box.id}
                          className={`boutique-card boutique-card--luxury ${
                            box.rarity === 'SSR' ? 'is-legendary' : ''
                          }`}
                        >
                          <div className="boutique-box-media">
                            {!brokenImgIds[box.id] ? (
                              <img
                                src={box.image}
                                alt={box.name}
                                className="boutique-box-img"
                                referrerPolicy="no-referrer"
                                onError={() => markImgBroken(box.id)}
                              />
                            ) : (
                              <div className="boutique-img-fallback">
                                <Gift size={34} />
                              </div>
                            )}
                            <span
                              className={`boutique-rarity-mark ${
                                box.rarity === 'SSR'
                                  ? 'is-ssr'
                                  : box.rarity === 'SR'
                                    ? 'is-sr'
                                    : 'is-r'
                              }`}
                            >
                              {box.rarity}
                            </span>
                          </div>
                          <div className="boutique-card-body">
                            <div className="boutique-card-meta">{box.perks}</div>
                            <h3 className="boutique-card-title">{box.name}</h3>
                            <div className="boutique-card-zh">
                              <span className="hanzi">{box.hanzi}</span>
                              {showPinyin && (
                                <>
                                  {' · '}
                                  <ToneText text={box.pinyin} />
                                </>
                              )}
                            </div>
                            <p className="boutique-card-desc">{box.description}</p>
                            <div className="boutique-odds-line">{box.oddsLabel}</div>
                          </div>
                          <div className="boutique-card-foot boutique-card-foot--box">
                            <div className="boutique-price-val">{box.xpCost} XP</div>
                            <div className="boutique-box-actions">
                              <button
                                type="button"
                                className={`boutique-add-btn ${countInCart > 0 ? 'is-added' : ''}`}
                                onClick={() =>
                                  handleAddToCart({
                                    kind: 'mystery-box',
                                    refId: box.id,
                                    name: box.name,
                                    subtitle: `${box.hanzi} · ${box.perks}`,
                                    xpCost: box.xpCost,
                                  })
                                }
                              >
                                <ShoppingBag size={13} />
                                {countInCart > 0 ? `Giỏ (${countInCart})` : 'Giỏ'}
                              </button>
                              <button
                                type="button"
                                className="boutique-open-now-btn"
                                disabled={!canOpenNow}
                                onClick={() => handleOpenBoxBatch(box, 1)}
                              >
                                Mở 1
                              </button>
                              <button
                                type="button"
                                className="boutique-open-x5-btn"
                                disabled={progress.coins < Math.floor(box.xpCost * 5 * 0.9)}
                                title={`Mở nhanh 5 hộp chỉ ${Math.floor(box.xpCost * 5 * 0.9)} Xu (giảm 10%)`}
                                onClick={() => handleOpenBoxBatch(box, 5)}
                              >
                                Mở x5
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* NEW CATEGORY: 3D CHINESE ROOM BACKDROPS & BOY COMPANION PETS */}
              {shopCategory === 'stage' && (
                <div className="boutique-stage-catalog">
                  <div className="boutique-section-label">Bối cảnh phòng 3D Trung Hoa</div>
                  <div className="boutique-grid">
                    {ROOM_BACKDROPS.map((bg) => {
                      const isOwned = (progress.ownedBackdropIds ?? ['backdrop-default']).includes(bg.id);
                      const isEquipped = (progress.equippedBackdropId ?? 'backdrop-default') === bg.id;
                      const inCart = isUniqueInCart('backdrop', bg.id);
                      return (
                        <article key={bg.id} className={`boutique-card ${inCart ? 'is-selected' : ''}`}>
                          <div className="boutique-stage-media">
                            <img src={bg.image} alt={bg.name} className="boutique-stage-img" referrerPolicy="no-referrer" />
                          </div>
                          <div className="boutique-card-body">
                            <div className="boutique-card-meta">Bối cảnh 3D · {bg.rarity}</div>
                            <h3 className="boutique-card-title">{bg.name}</h3>
                            <div className="boutique-card-zh">
                              <span className="hanzi">{bg.hanzi}</span>
                              {showPinyin && (
                                <>
                                  {' · '}
                                  <ToneText text={bg.pinyin} />
                                </>
                              )}
                            </div>
                            <p className="boutique-card-desc">{bg.description}</p>
                          </div>
                          <div className="boutique-card-actions">
                            <button
                              type="button"
                              className={`boutique-try-btn ${previewBackdropId === bg.id ? 'is-trying' : ''}`}
                              onClick={() => setPreviewBackdropId((prev) => (prev === bg.id ? null : bg.id))}
                            >
                              <Eye size={14} /> Thử
                            </button>
                            {isOwned ? (
                              <button
                                type="button"
                                className={`boutique-add-btn ${isEquipped ? 'is-owned' : ''}`}
                                onClick={() => onEquipExtraCosmetic('backdrop', bg.id)}
                              >
                                {isEquipped ? <><Check size={14} /> Đang dùng</> : 'Dùng ngay'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className={`boutique-add-btn ${inCart ? 'is-added' : ''}`}
                                onClick={() =>
                                  handleAddToCart({
                                    kind: 'backdrop',
                                    refId: bg.id,
                                    name: bg.name,
                                    subtitle: `${bg.hanzi} · Bối cảnh 3D`,
                                    xpCost: bg.xpCost,
                                  })
                                }
                              >
                                <ShoppingBag size={13} /> {inCart ? 'Trong giỏ' : `${bg.xpCost} Xu`}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <div className="boutique-section-label" style={{ marginTop: 22 }}>Thú cưng 3D đồng hành cùng bé trai</div>
                  <div className="boutique-grid">
                    {COMPANION_PETS.map((pet) => {
                      const isOwned = (progress.ownedPetIds ?? []).includes(pet.id);
                      const isEquipped = progress.equippedPetId === pet.id;
                      const inCart = isUniqueInCart('pet', pet.id);
                      return (
                        <article key={pet.id} className={`boutique-card ${inCart ? 'is-selected' : ''}`}>
                          <div className="boutique-art-stage boutique-pet-stage">
                            <img src={pet.image} alt={pet.name} className="boutique-pet-img" referrerPolicy="no-referrer" />
                          </div>
                          <div className="boutique-card-body">
                            <div className="boutique-card-meta">Thú cưng 3D · {pet.rarity}</div>
                            <h3 className="boutique-card-title">{pet.name}</h3>
                            <div className="boutique-card-zh">
                              <span className="hanzi">{pet.hanzi}</span>
                              {showPinyin && (
                                <>
                                  {' · '}
                                  <ToneText text={pet.pinyin} />
                                </>
                              )}
                            </div>
                            <p className="boutique-card-desc">{pet.description}</p>
                          </div>
                          <div className="boutique-card-actions">
                            <button
                              type="button"
                              className={`boutique-try-btn ${previewPetId === pet.id ? 'is-trying' : ''}`}
                              onClick={() => setPreviewPetId((prev) => (prev === pet.id ? null : pet.id))}
                            >
                              <Eye size={14} /> Thử
                            </button>
                            {isOwned ? (
                              <button
                                type="button"
                                className={`boutique-add-btn ${isEquipped ? 'is-owned' : ''}`}
                                onClick={() => onEquipExtraCosmetic('pet', pet.id)}
                              >
                                {isEquipped ? <><Check size={14} /> Đang đi cùng</> : 'Gọi ra sân'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className={`boutique-add-btn ${inCart ? 'is-added' : ''}`}
                                onClick={() =>
                                  handleAddToCart({
                                    kind: 'pet',
                                    refId: pet.id,
                                    name: pet.name,
                                    subtitle: `${pet.hanzi} · Thú cưng 3D`,
                                    xpCost: pet.xpCost,
                                  })
                                }
                              >
                                <ShoppingBag size={13} /> {inCart ? 'Trong giỏ' : `${pet.xpCost} Xu`}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* NEW CATEGORY: AVATAR FRAMES & SCHOLAR TITLES */}
              {shopCategory === 'identity' && (
                <div className="boutique-stage-catalog">
                  <div className="boutique-section-label">Khung viền ảnh đại diện</div>
                  <div className="boutique-grid">
                    {AVATAR_FRAMES.map((frame) => {
                      const isOwned = (progress.ownedFrameIds ?? ['frame-obsidian']).includes(frame.id);
                      const isEquipped = (progress.equippedFrameId ?? 'frame-obsidian') === frame.id;
                      const inCart = isUniqueInCart('frame', frame.id);
                      return (
                        <article key={frame.id} className={`boutique-card ${inCart ? 'is-selected' : ''}`}>
                          <div className="boutique-art-stage">
                            <div className={`avatar-frame-sample ${frame.borderStyle}`}>
                              <CustomizableCharacter size={64} equipped={progress.equippedCostume} />
                            </div>
                          </div>
                          <div className="boutique-card-body">
                            <div className="boutique-card-meta">Khung ảnh · {frame.rarity}</div>
                            <h3 className="boutique-card-title">{frame.name}</h3>
                            <p className="boutique-card-desc">{frame.description}</p>
                          </div>
                          <div className="boutique-card-actions">
                            <button
                              type="button"
                              className={`boutique-try-btn ${previewFrameId === frame.id ? 'is-trying' : ''}`}
                              onClick={() => setPreviewFrameId((prev) => (prev === frame.id ? null : frame.id))}
                            >
                              <Eye size={14} /> Thử
                            </button>
                            {isOwned ? (
                              <button
                                type="button"
                                className={`boutique-add-btn ${isEquipped ? 'is-owned' : ''}`}
                                onClick={() => onEquipExtraCosmetic('frame', frame.id)}
                              >
                                {isEquipped ? 'Đang đeo' : 'Đeo khung'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className={`boutique-add-btn ${inCart ? 'is-added' : ''}`}
                                onClick={() =>
                                  handleAddToCart({
                                    kind: 'frame',
                                    refId: frame.id,
                                    name: frame.name,
                                    subtitle: `${frame.hanzi} · Khung ảnh`,
                                    xpCost: frame.xpCost,
                                  })
                                }
                              >
                                {inCart ? 'Trong giỏ' : `${frame.xpCost} Xu`}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <div className="boutique-section-label" style={{ marginTop: 22 }}>Danh hiệu học bá</div>
                  <div className="boutique-grid">
                    {SCHOLAR_TITLES.map((title) => {
                      const isOwned = (progress.ownedTitleIds ?? ['title-rookie']).includes(title.id);
                      const isEquipped = (progress.activeTitleId ?? 'title-rookie') === title.id;
                      const inCart = isUniqueInCart('title', title.id);
                      return (
                        <article key={title.id} className={`boutique-card ${inCart ? 'is-selected' : ''}`}>
                          <div className="boutique-card-body">
                            <div className="boutique-card-meta">Danh hiệu · {title.rarity}</div>
                            <h3 className="boutique-card-title" style={{ color: title.color }}>
                              {title.name}
                            </h3>
                            <div className="boutique-card-zh">
                              <span className="hanzi">{title.hanzi}</span>
                              {showPinyin && (
                                <>
                                  {' · '}
                                  <ToneText text={title.pinyin} />
                                </>
                              )}
                            </div>
                            <p className="boutique-card-desc">{title.description}</p>
                          </div>
                          <div className="boutique-card-actions">
                            <button
                              type="button"
                              className={`boutique-try-btn ${previewTitleId === title.id ? 'is-trying' : ''}`}
                              onClick={() => setPreviewTitleId((prev) => (prev === title.id ? null : title.id))}
                            >
                              <Eye size={14} /> Thử
                            </button>
                            {isOwned ? (
                              <button
                                type="button"
                                className={`boutique-add-btn ${isEquipped ? 'is-owned' : ''}`}
                                onClick={() => onEquipExtraCosmetic('title', title.id)}
                              >
                                {isEquipped ? 'Đang gắn' : 'Gắn danh hiệu'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className={`boutique-add-btn ${inCart ? 'is-added' : ''}`}
                                onClick={() =>
                                  handleAddToCart({
                                    kind: 'title',
                                    refId: title.id,
                                    name: title.name,
                                    subtitle: `${title.hanzi} · Danh hiệu`,
                                    xpCost: title.xpCost,
                                  })
                                }
                              >
                                {inCart ? 'Trong giỏ' : `${title.xpCost} Xu`}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* CATEGORY 2: WEARABLES & HATS WITH LIVE TRY-ON */}
              {shopCategory === 'wearables' && (
                <div className="boutique-grid">
                  {WEARABLE_ITEMS.map((item) => {
                    const isOwned = ownedSet.has(item.id);
                    const isEquipped = progress.equippedCostume[item.slot] === item.id;
                    const inCart = isUniqueInCart('wearable', item.id);
                    const isTrying = tryOnCostume[item.slot] === item.id;

                    return (
                      <article
                        key={item.id}
                        className={`boutique-card ${inCart ? 'is-selected' : ''}`}
                      >
                        <div className="boutique-card-topmeta">
                          <span>{SLOT_LABELS[item.slot]}</span>
                          <span className={`boutique-rarity-text rarity-${item.rarity.toLowerCase()}`}>
                            {item.rarity}
                          </span>
                        </div>
                        <div className="boutique-art-stage">
                          <WearablePreviewIcon itemId={item.id} size={84} />
                        </div>
                        <div className="boutique-card-body">
                          <h3 className="boutique-card-title">{item.name}</h3>
                          <div className="boutique-card-zh">
                            <span className="hanzi">{item.hanzi}</span>
                            {showPinyin && (
                              <>
                                {' · '}
                                <ToneText text={item.pinyin} />
                              </>
                            )}
                          </div>
                          <p className="boutique-card-desc">{item.description}</p>
                        </div>
                        <div className="boutique-card-actions">
                          <button
                            type="button"
                            className={`boutique-try-btn ${isTrying ? 'is-trying' : ''}`}
                            onClick={() => handleTryOnWearable(item.slot, item.id)}
                            aria-label={`Thử ${item.name} lên nhân vật`}
                          >
                            <Eye size={14} /> {isTrying ? 'Đang thử' : 'Thử'}
                          </button>

                          {isOwned ? (
                            <button
                              type="button"
                              className={`boutique-add-btn ${isEquipped ? 'is-owned' : ''}`}
                              onClick={() => onToggleEquip(item.slot, item.id)}
                            >
                              {isEquipped ? (
                                <>
                                  <Check size={14} /> Đang mặc
                                </>
                              ) : (
                                'Mặc ngay'
                              )}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={`boutique-add-btn ${inCart ? 'is-added' : ''}`}
                              onClick={() =>
                                handleAddToCart({
                                  kind: 'wearable',
                                  refId: item.id,
                                  name: item.name,
                                  subtitle: `${SLOT_LABELS[item.slot]} · ${item.hanzi}`,
                                  xpCost: item.xpCost,
                                })
                              }
                            >
                              {inCart ? (
                                <>
                                  <Check size={14} /> Trong giỏ · {item.xpCost} Xu
                                </>
                              ) : (
                                <>
                                  <ShoppingBag size={14} /> +{item.xpCost} Xu
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* CATEGORY 3: SEASONAL PUZZLE PACKS */}
              {shopCategory === 'pieces' && (
                <div className="boutique-grid">
                  {SEASON_EVENTS.map((season) => {
                    const status = getSeasonProgress(season.id, progress.ownedPieceIds);
                    const countInCart = cart.filter(
                      (c) => c.kind === 'piece' && c.refId === season.id
                    ).length;

                    return (
                      <article key={season.id} className="boutique-card">
                        <div className="boutique-card-topmeta">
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
                        <div className="boutique-card-body">
                          <h3 className="boutique-card-title">Gói Mảnh: {season.title}</h3>
                          <p className="boutique-card-desc">
                            Mở 1 mảnh {season.hanzi} ngẫu nhiên. Mảnh trùng cộng dồn mốc{' '}
                            {dupThreshold} mảnh đổi Thẻ Bộ Sưu Tập.
                          </p>
                        </div>
                        <div className="boutique-card-foot">
                          <div className="boutique-price-val">{PIECE_PACK_XP_COST} XP</div>
                          <button
                            type="button"
                            className={`boutique-add-btn ${countInCart > 0 ? 'is-added' : ''}`}
                            onClick={() =>
                              handleAddToCart({
                                kind: 'piece',
                                refId: season.id,
                                name: `Gói mảnh ${season.title}`,
                                subtitle: `${season.hanzi} · 1 mảnh lễ hội`,
                                xpCost: PIECE_PACK_XP_COST,
                              })
                            }
                          >
                            <Sparkles size={14} />
                            {countInCart > 0 ? `Thêm nữa (${countInCart})` : 'Thêm vào giỏ'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* CATEGORY 4: COLLECTIBLE CARDS */}
              {shopCategory === 'cards' && (
                <div className="boutique-grid">
                  {featuredShopCards.map((card) => {
                    const isOwned = progress.unlockedCardIds.includes(card.id);
                    const xpPrice = card.rarity === 'SSR' ? 240 : card.rarity === 'SR' ? 160 : 100;
                    const inCart = isUniqueInCart('card', card.id);

                    return (
                      <article
                        key={card.id}
                        className={`boutique-card ${inCart ? 'is-selected' : ''}`}
                      >
                        <div className="boutique-card-topmeta">
                          <span>Thẻ bộ sưu tập</span>
                          <span className={`boutique-rarity-text rarity-${card.rarity.toLowerCase()}`}>
                            {card.rarity}
                          </span>
                        </div>
                        <div className="shop-card-img-wrap">
                          {!brokenImgIds[card.id] ? (
                            <img
                              src={card.image}
                              alt={card.name}
                              className="shop-card-img"
                              referrerPolicy="no-referrer"
                              onError={() => markImgBroken(card.id)}
                            />
                          ) : (
                            <div className="boutique-img-fallback">
                              <Gift size={28} />
                            </div>
                          )}
                        </div>
                        <div className="boutique-card-body">
                          <h3 className="boutique-card-title">{card.name}</h3>
                          <div className="boutique-card-zh">
                            <span className="hanzi">{card.hanzi}</span>
                            {showPinyin && (
                              <>
                                {' · '}
                                <ToneText text={card.pinyin} />
                              </>
                            )}
                          </div>
                        </div>
                        <div className="boutique-card-foot">
                          <div className="boutique-price-val">{xpPrice} XP</div>
                          {isOwned ? (
                            <button
                              type="button"
                              className="boutique-add-btn is-owned"
                              onClick={() => setHubTab('album')}
                            >
                              <Check size={14} /> Trong Album
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={`boutique-add-btn ${inCart ? 'is-added' : ''}`}
                              onClick={() =>
                                handleAddToCart({
                                  kind: 'card',
                                  refId: card.id,
                                  name: `Thẻ ${card.name}`,
                                  subtitle: `${card.hanzi} · Hạng ${card.rarity}`,
                                  xpCost: xpPrice,
                                })
                              }
                            >
                              {inCart ? (
                                <>
                                  <Check size={14} /> Đã chọn
                                </>
                              ) : (
                                <>
                                  <ShoppingBag size={14} /> Thêm vào giỏ
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT STICKY SIDEBAR: LIVE TRY-ON STAGE + INTERACTIVE GIFT CART */}
            <aside className="boutique-sidebar" aria-label="Phòng thử đồ và Giỏ đổi quà">
              {/* Live Character Try-On Stage with 3D Backdrop, Companion Pet, Frame & Scholar Title */}
              <div className="boutique-tryon-card">
                <div className="boutique-tryon-head">
                  <div>
                    <div className="boutique-kicker" style={{ color: activeTitle.color }}>
                      {activeTitle.name}
                    </div>
                    <h2 className="boutique-side-title">{progress.settings.childName}</h2>
                  </div>
                  {isPreviewModified && (
                    <button
                      type="button"
                      className="boutique-reset-btn"
                      onClick={handleResetPreviews}
                      title="Trở về trang phục hiện tại"
                    >
                      <RotateCcw size={13} /> Hoàn tác
                    </button>
                  )}
                </div>
                <div
                  className={`boutique-tryon-stage boutique-tryon-stage--scene ${activeFrame.borderStyle}`}
                  style={{ backgroundImage: `url(${activeBackdrop.image})` }}
                >
                  <div className="boutique-stage-scrim" aria-hidden="true" />
                  <div className="boutique-stage-actors">
                    <CustomizableCharacter size={138} equipped={livePreviewCostume} />
                    {activePet && (
                      <div className="boutique-stage-pet-wrap" title={activePet.name}>
                        <img
                          src={activePet.image}
                          alt={activePet.name}
                          className="boutique-stage-pet-img"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="boutique-tryon-caption">
                  {activeBackdrop.name}
                  {activePet ? ` · Cùng ${activePet.name}` : ''}
                </div>
              </div>

              {/* Interactive Gift Cart Panel */}
              <div className="gift-cart-panel">
                <div className="gift-cart-head">
                  <div className="gift-cart-title-row">
                    <ShoppingBag size={17} />
                    <h2 className="boutique-side-title">Giỏ Đổi Quà ({cart.length})</h2>
                  </div>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      className="boutique-reset-btn"
                      onClick={() => setCart([])}
                      aria-label="Xóa toàn bộ giỏ quà"
                    >
                      <Trash2 size={13} /> Xóa hết
                    </button>
                  )}
                </div>

                {cart.length === 0 ? (
                  <div className="gift-cart-empty">
                    <p>
                      Giỏ quà đang trống. Hãy chọn Hộp Quà Cao Cấp, trang phục hoặc thẻ đẹp bên trái!
                    </p>
                    <div className="gift-cart-promo-note">
                      Mẹo tiết kiệm: Chọn từ 2 món trở lên để tự động mở khóa Ưu đãi Combo −10% XP.
                    </div>
                  </div>
                ) : (
                  <>
                    <ul className="gift-cart-list">
                      {cart.map((item) => (
                        <li key={item.cartKey} className="gift-cart-item">
                          <div className="gift-cart-item-info">
                            <strong>{item.name}</strong>
                            <span>{item.subtitle}</span>
                          </div>
                          <div className="gift-cart-item-right">
                            <span className="gift-cart-item-price">{item.xpCost} Xu</span>
                            <button
                              type="button"
                              className="gift-cart-remove-btn"
                              onClick={() => handleRemoveCartItem(item.cartKey)}
                              aria-label={`Bỏ ${item.name} khỏi giỏ`}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="gift-cart-summary">
                      <div className="gift-cart-row">
                        <span>Tạm tính ({cartSummary.itemCount} món)</span>
                        <strong>{cartSummary.subtotalXp} Xu</strong>
                      </div>
                      {cartSummary.hasComboDiscount ? (
                        <div className="gift-cart-row gift-cart-row--discount">
                          <span>Ưu đãi Combo từ 2 món (−10%)</span>
                          <strong>−{cartSummary.discountXp} Xu</strong>
                        </div>
                      ) : (
                        <div className="gift-cart-hint">
                          Thêm 1 món nữa để được giảm ngay 10% tổng XP!
                        </div>
                      )}
                      <div className="gift-cart-row gift-cart-row--total">
                        <span>Tổng thanh toán</span>
                        <strong>{cartSummary.totalXp} Xu</strong>
                      </div>
                      <div className="gift-cart-balance-note">
                        {cartSummary.canAfford ? (
                          <span>Sau khi đổi còn lại: {cartSummary.remainingXp} Xu</span>
                        ) : (
                          <span className="is-shortfall">
                            Thiếu {cartSummary.shortfallXp} Xu — học thêm bài hoặc bớt 1 món nhé!
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="boutique-checkout-btn"
                      disabled={!cartSummary.canAfford}
                      onClick={handleCheckout}
                    >
                      <Gift size={16} />
                      Đổi toàn bộ giỏ quà · {cartSummary.totalXp} Xu
                    </button>
                  </>
                )}

                {lastReceipt && lastReceipt.ok && (
                  <div className="gift-cart-receipt" role="status" aria-live="polite">
                    <div className="gift-cart-receipt-head">
                      <Check size={15} /> Đã trao quà thành công!
                    </div>
                    <ul className="gift-cart-receipt-list">
                      {lastReceipt.unlockedLabels.map((label, idx) => (
                        <li key={idx}>{label}</li>
                      ))}
                    </ul>
                    {lastReceipt.bonusCoinsGained > 0 && (
                      <div className="gift-cart-receipt-bonus">
                        Thưởng thêm +{lastReceipt.bonusCoinsGained} Xu vàng vào kho của bé
                      </div>
                    )}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* ============================================================
          TAB: DAILY COIN LUCKY SPIN WHEEL
         ============================================================ */}
      {hubTab === 'wheel' && (
        <LuckyWheelPanel progress={progress} onSpinWheel={onSpinWheel} />
      )}

      {/* ============================================================
          TAB 4: FULL COLLECTIBLE CARD ALBUM + RECYCLE & HISTORY
         ============================================================ */}
      {hubTab === 'album' && (
        <div className="album-combined-shell">
          <GiftRecycleHistory
            progress={progress}
            onRecyclePieces={onRecyclePieces}
            onRecycleCard={onRecycleCard}
          />
          {dupCardCount > 0 && (
            <div className="boutique-hint-inline">
              Bé đang có {dupCardCount} thẻ trùng sẵn sàng đổi thành Xu vàng ở trên.
            </div>
          )}
          <CardAlbum
            progress={progress}
            onOpenMysteryChest={onOpenMysteryChest}
            onBuyCard={onBuyCardCoins}
            onFlagQuizWin={onFlagQuizWin}
            onBack={onBack}
          />
        </div>
      )}

      {/* ============================================================
          INTERACTIVE MYSTERY BOX UNBOXING REVEAL MODAL
         ============================================================ */}
      {unboxing && (
        <div
          className="unbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Mở ${unboxing.boxName}`}
          onClick={() => unboxing.phase === 'revealed' && setUnboxing(null)}
        >
          <div className={`unbox-modal is-tier-${unboxing.highestRarity.toLowerCase()}`} onClick={(e) => e.stopPropagation()}>
            {unboxing.phase === 'revealed' && (
              <button
                type="button"
                className="unbox-close-btn"
                aria-label="Đóng hộp quà"
                onClick={() => setUnboxing(null)}
              >
                <X size={18} />
              </button>
            )}

            {unboxing.phase === 'shaking' ? (
              <div className="unbox-opening-stage">
                <div className="unbox-halo" aria-hidden="true" />
                <img
                  src={unboxing.boxImage}
                  alt={unboxing.boxName}
                  className="unbox-chest-shake"
                  referrerPolicy="no-referrer"
                />
                <div className="unbox-opening-kicker">Đang khai mở bảo rương…</div>
                <h3 className="unbox-opening-title">{unboxing.boxName}</h3>
              </div>
            ) : (
              <div className="unbox-reveal-stage">
                <div className={`unbox-reveal-rays is-tier-${unboxing.highestRarity.toLowerCase()}`} aria-hidden="true" />
                <div className="unbox-reveal-kicker">
                  {unboxing.triggeredPity
                    ? 'Kích hoạt Bảo đảm SSR!'
                    : `Hạng cao nhất ${unboxing.highestRarity} · Chúc mừng ${progress.settings.childName}!`}
                </div>
                <h3 className="unbox-reveal-title">Quà bí ẩn từ {unboxing.boxName}</h3>

                <div className="unbox-drops-grid">
                  {unboxing.drops.map((drop, idx) => (
                    <article
                      key={`${drop.kind}-${drop.refId ?? idx}`}
                      className={`unbox-drop-card is-${drop.rarity.toLowerCase()}`}
                      style={{ animationDelay: `${Math.min(idx * 65, 600)}ms` }}
                    >
                      <div className="unbox-drop-media">
                        {drop.kind === 'coins' ? (
                          <div className="unbox-coins-art">
                            <Coins size={38} />
                          </div>
                        ) : drop.image ? (
                          <img
                            src={drop.image}
                            alt={drop.title}
                            className={
                              drop.kind === 'card'
                                ? 'unbox-drop-img is-card'
                                : 'unbox-drop-img is-item'
                            }
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="unbox-coins-art">
                            <Gift size={34} />
                          </div>
                        )}
                      </div>
                      <div className="unbox-drop-meta">
                        <span className={`unbox-rarity-text is-${drop.rarity.toLowerCase()}`}>
                          {drop.rarity}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {drop.kind === 'card'
                            ? 'Thẻ sưu tập'
                            : drop.kind === 'outfit-set'
                              ? 'Trang phục SSR'
                              : drop.kind === 'wearable'
                                ? 'Đồ 3D mới'
                                : drop.kind === 'piece'
                                  ? 'Mảnh ghép'
                                  : 'Xu vàng'}
                        </span>
                      </div>
                      <h4 className="unbox-drop-title">{drop.title}</h4>
                      <div className="unbox-drop-sub">{drop.subtitle}</div>
                    </article>
                  ))}
                </div>

                <div className="unbox-actions">
                  <button
                    type="button"
                    className="unbox-secondary-btn"
                    onClick={() => {
                      setUnboxing(null);
                      setHubTab('album');
                    }}
                  >
                    Xem lịch sử mở quà
                  </button>
                  <button
                    type="button"
                    className="unbox-secondary-btn"
                    onClick={() => {
                      setUnboxing(null);
                      setHubTab('wardrobe');
                    }}
                  >
                    <Shirt size={15} /> Xem Tủ đồ 3D
                  </button>
                  <button
                    type="button"
                    className="unbox-primary-btn"
                    onClick={() => setUnboxing(null)}
                  >
                    <Check size={15} /> Nhận quà &amp; tiếp tục
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
