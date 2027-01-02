import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Compass,
  Eye,
  EyeOff,
  Flame,
  Gift,
  Heart,
  Home,
  MessageCircleHeart,
  Store,
  Swords,
  TrainFront,
} from 'lucide-react';
import { ChunkErrorBoundary } from './components/ChunkErrorBoundary';
import { CustomizableCharacter } from './components/CustomizableCharacter';
import { LearningPath } from './components/LearningPath';
import { PasscodeGate } from './components/PasscodeGate';
import type { Hsk5MasteryTab } from './components/Hsk5MasteryModal';
import type { RewardsHubTab } from './components/SeasonalRewardsHub';

const AiLessonModal = lazy(() =>
  import('./components/AiLessonModal').then((m) => ({ default: m.AiLessonModal }))
);
const ChaoChat = lazy(() =>
  import('./components/ChaoChat').then((m) => ({ default: m.ChaoChat }))
);
const ChestRevealModal = lazy(() =>
  import('./components/ChestRevealModal').then((m) => ({ default: m.ChestRevealModal }))
);
const DiscoverTab = lazy(() =>
  import('./components/DiscoverTab').then((m) => ({ default: m.DiscoverTab }))
);
const DuHoaKyTab = lazy(() =>
  import('./components/DuHoaKyTab').then((m) => ({ default: m.DuHoaKyTab }))
);
const Hsk3MockModal = lazy(() =>
  import('./components/Hsk3MockModal').then((m) => ({ default: m.Hsk3MockModal }))
);
const Hsk5MasteryModal = lazy(() =>
  import('./components/Hsk5MasteryModal').then((m) => ({ default: m.Hsk5MasteryModal }))
);
const LessonPlayer = lazy(() =>
  import('./components/LessonPlayer').then((m) => ({ default: m.LessonPlayer }))
);
const MonsterBattleModal = lazy(() =>
  import('./components/MonsterBattleModal').then((m) => ({ default: m.MonsterBattleModal }))
);
const PinyinLab = lazy(() =>
  import('./components/PinyinLab').then((m) => ({ default: m.PinyinLab }))
);
const PlacementTestModal = lazy(() =>
  import('./components/PlacementTestModal').then((m) => ({ default: m.PlacementTestModal }))
);
const ProfileModal = lazy(() =>
  import('./components/ProfileModal').then((m) => ({ default: m.ProfileModal }))
);
const ReviewCenter = lazy(() =>
  import('./components/ReviewCenter').then((m) => ({ default: m.ReviewCenter }))
);
const SeasonalRewardsHub = lazy(() =>
  import('./components/SeasonalRewardsHub').then((m) => ({ default: m.SeasonalRewardsHub }))
);
import { ALL_LESSONS } from './data/curriculum';
import { FRAME_MAP, TITLE_MAP } from './data/boutiqueExtras';
import { MYSTERY_CHEST_COST, REWARD_CARD_MAP, REWARD_CARDS } from './data/rewardCards';
import type { RewardCardData } from './data/rewardCards';
import { rollBossVictoryChest } from './utils/monsterBattle';
import {
  grantBonusTrainSkin,
  loadBonusUnlockedTrains,
  TRAIN_SKINS,
} from './data/duHoaKyRoleplay';
import { SEASON_EVENT_MAP, WEARABLE_MAP } from './data/seasonalOutfits';
import type { DuHoaKyStation, DuHoaKyTier } from './data/duHoaKyData';
import { computeRankFromPct, createMistakeKey } from './data/duHoaKyExpansion';
import { makeTravelProgressKey, type TravelHskLevel } from './data/travelRoutes';
import {
  makeTravelChestKey,
  type ClaimedTravelChestSummary,
  type TravelChestMilestone,
} from './data/travelRewards';
import type { DuHoaKyMissedItem, DuHoaKyRoundResult } from './components/DuHoaKySecretGames';
import type { LessonData, SeasonId, TabId, UserProgress, UserSettings, WearableSlot } from './types/learning';
import { playChime } from './utils/audio';
import {
  checkoutGiftCart,
  equipExtraCosmetic,
  fuseDuplicatesIntoCard,
  getDailyMilestoneTargets,
  grantSeasonalPiece,
  purchaseCardWithXp,
  purchaseWearableWithXp,
  recycleDuplicateCard,
  recycleDuplicatePieces,
  spinLuckyWheel,
  toggleEquipWearable,
} from './utils/rewardSystem';
import type { GiftCartCheckoutResult, GiftCartItem, WheelSpinResult } from './utils/rewardSystem';
import {
  createInitialProgress,
  decodeProgressSyncCode,
  getActiveAccount,
  getTodayKey,
  loadProgress,
  mergeProgress,
  recordExamMistake,
  resolveExamMistake,
  saveProgress,
  scheduleSrsReview,
  setActiveAccount as persistActiveAccount,
  touchStreak,
} from './utils/storage';
import type { AccountId } from './utils/storage';

const PIECE_PACK_XP_COST = 120;

const DOCK_ITEMS: {
  id: TabId | 'rewards';
  label: string;
  color: string;
  icon: typeof Home;
}[] = [
  { id: 'learn', label: 'Lộ trình', color: '#FF9600', icon: Home },
  { id: 'pinyin', label: 'Pinyin', color: '#FFC800', icon: AudioLines },
  { id: 'chao', label: 'AI Chao', color: '#49C0F8', icon: MessageCircleHeart },
  { id: 'duhoaky', label: 'Du lịch', color: '#2EC4B6', icon: TrainFront },
  { id: 'review', label: 'Ôn tập', color: '#FF85B3', icon: Heart },
  { id: 'discover', label: 'Tri thức', color: '#58CC02', icon: Compass },
  { id: 'rewards', label: 'Quà & Shop', color: '#CE82FF', icon: Store },
];

export function App() {
  const [tab, setTab] = useState<TabId>('learn');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [tab]);
  const [activeAccount, setActiveAccountState] = useState<AccountId>(() => getActiveAccount());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress(getActiveAccount()));
  const [activeLesson, setActiveLesson] = useState<LessonData | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [aiLessonOpen, setAiLessonOpen] = useState(false);
  const [battleOpen, setBattleOpen] = useState(false);
  const [hsk3MockOpen, setHsk3MockOpen] = useState(false);
  const [hsk5MasteryOpen, setHsk5MasteryOpen] = useState(false);
  const [hsk5MasteryTab, setHsk5MasteryTab] = useState<Hsk5MasteryTab>('synonyms');
  const [rewardsHubTab, setRewardsHubTab] = useState<RewardsHubTab | null>(null);
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1') return true;
      }
      return (
        window.localStorage.getItem('chaobao-unlocked-v1') === '1' ||
        window.sessionStorage.getItem('chaobao-unlocked-v1') === '1'
      );
    } catch {
      return false;
    }
  });
  const [chestState, setChestState] = useState<{
    open: boolean;
    card: RewardCardData | null;
    bonusCoins: number;
    titleVi: string;
    subtitleVi?: string;
  }>({ open: false, card: null, bonusCoins: 20, titleVi: 'Rương Báu Bí Ẩn!' });
  const [toast, setToast] = useState<string>('');
  const prevStreakRef = useRef<number>(progress.streakDays);
  const streakBadgeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (progress.streakDays > prevStreakRef.current) {
      const el = streakBadgeRef.current;
      if (el) {
        el.classList.remove('is-pulsing');
        void el.offsetWidth;
        el.classList.add('is-pulsing');
      }
    }
    prevStreakRef.current = progress.streakDays;
  }, [progress.streakDays]);

  useEffect(() => {
    saveProgress(progress, activeAccount);
  }, [progress, activeAccount]);

  // Single crisp Light theme across entire app (prevents dual-theme contrast mismatches)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    try {
      window.localStorage.setItem('chaobao-theme-v1', 'light');
    } catch {
      // ignore storage errors
    }
  }, []);

  // One-time requested reset of ONLY the "Du lịch" travel section for account 2026 (v2)
  // (keeps XP, Xu, Cards, Outfits, HSK lessons, SRS & account 2027 100% intact!)
  useEffect(() => {
    if (activeAccount !== '2026') return;
    const RESET_KEY = 'chaobao-travel-reset-2026-v2';
    try {
      if (window.localStorage.getItem(RESET_KEY) === '1') return;
      window.localStorage.setItem(RESET_KEY, '1');
    } catch {
      return;
    }
    setProgress((prev) => {
      const cleaned: UserProgress = {
        ...prev,
        duHoaKyStamps: {},
        duHoaKyHighScores: {},
        duHoaKyMistakes: [],
        travelClaimedChests: [],
      };
      saveProgress(cleaned, '2026');
      return cleaned;
    });
  }, [activeAccount]);

  // Auto-import progress when opened via a #sync=... transfer link (keeps 2026 & 2027 strictly isolated)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash || !hash.includes('sync=')) return;
    const decoded = decodeProgressSyncCode(hash);
    if (!decoded) return;
    const { accountId, progress: incoming } = decoded;
    const existing = loadProgress(accountId);
    const merged = mergeProgress(existing, incoming);
    saveProgress(merged, accountId);
    persistActiveAccount(accountId);
    setActiveAccountState(accountId);
    setProgress(merged);
    window.setTimeout(() => {
      showToast(
        `Đã đồng bộ ${merged.unlockedCardIds.length} thẻ & ${merged.xp} XP cho ${merged.settings.childName}!`
      );
    }, 250);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const dueCount = useMemo(() => {
    const now = Date.now();
    return Object.values(progress.srs).filter((e) => e.nextReviewAt <= now).length;
  }, [progress.srs]);

  const pickRewardCardByRarity = (
    unlockedIds: string[],
    rarity: 'SSR' | 'SR' | 'R'
  ): RewardCardData => {
    const lockedSame = REWARD_CARDS.filter((c) => c.rarity === rarity && !unlockedIds.includes(c.id));
    if (lockedSame.length > 0) {
      return lockedSame[Math.floor(Math.random() * lockedSame.length)];
    }
    const anySame = REWARD_CARDS.filter((c) => c.rarity === rarity);
    if (anySame.length > 0) {
      return anySame[Math.floor(Math.random() * anySame.length)];
    }
    return pickRewardCard(unlockedIds);
  };

  const pickRewardCard = (unlockedIds: string[], preferredId?: string): RewardCardData => {
    if (preferredId && !unlockedIds.includes(preferredId) && REWARD_CARD_MAP[preferredId]) {
      return REWARD_CARD_MAP[preferredId];
    }
    const locked = REWARD_CARDS.filter((c) => !unlockedIds.includes(c.id));
    if (locked.length > 0) {
      return locked[Math.floor(Math.random() * locked.length)];
    }
    return REWARD_CARDS[Math.floor(Math.random() * REWARD_CARDS.length)];
  };

  const handleCorrectAnswerXp = (xp: number) => {
    setProgress((prev) => ({
      ...prev,
      xp: prev.xp + xp,
      spendableXp: 0,
      coins: prev.coins + xp,
    }));
  };

  const handleLessonFinish = (res: {
    lessonId: string;
    score: number;
    stars: number;
    xp: number;
    minutes: number;
    practicedVocabIds: string[];
    mistakeVocabIds: string[];
  }) => {
    let pieceNotice = '';
    let completedSeasonTitle = '';
    let seasonBonusCard: RewardCardData | null = null;

    setProgress((prev) => {
      let next = touchStreak(prev, res.minutes);
      const oldRec = next.completedLessons[res.lessonId];
      const earnedStars = oldRec ? Math.max(0, res.stars - oldRec.stars) : res.stars;
      const bonusCoins = res.stars === 3 ? 3 : 1;
      const lessonsPerPiece = Math.max(2, next.settings.lessonsPerPiece || 6);
      const nextToward = (next.lessonsTowardPiece ?? 0) + 1;

      next = {
        ...next,
        xp: next.xp + res.xp,
        spendableXp: 0,
        stars: next.stars + earnedStars,
        coins: next.coins + bonusCoins,
        dailyLessonsCount: (next.dailyLessonsCount ?? 0) + 1,
        lessonsTowardPiece: nextToward % lessonsPerPiece,
        completedLessons: {
          ...next.completedLessons,
          [res.lessonId]: {
            score: Math.max(oldRec?.score ?? 0, res.score),
            stars: Math.max(oldRec?.stars ?? 0, res.stars),
            completedAt: Date.now(),
          },
        },
      };

      // Automatic seasonal costume puzzle piece drop every N lessons configured by parent
      if (nextToward >= lessonsPerPiece) {
        const outcome = grantSeasonalPiece(
          next,
          next.settings.activeSeason,
          undefined,
          Date.now() + Object.keys(next.completedLessons).length
        );
        next = outcome.nextProgress;
        const threshold = next.settings.duplicateThreshold || 8;
        if (outcome.isDuplicate) {
          pieceNotice = ` · +1 mảnh trùng (${next.duplicatePieceCount}/${threshold} đổi thẻ!)`;
        } else {
          pieceNotice = ` · 🎁 Rơi mảnh "${outcome.piece.title}"!`;
        }
        if (outcome.completedSeasonNow) {
          const ev = SEASON_EVENT_MAP[next.settings.activeSeason];
          completedSeasonTitle = ev.title;
          seasonBonusCard = pickRewardCard(next.unlockedCardIds);
          if (!next.unlockedCardIds.includes(seasonBonusCard.id)) {
            next = {
              ...next,
              unlockedCardIds: [...next.unlockedCardIds, seasonBonusCard.id],
            };
          }
        }
      }

      res.practicedVocabIds.forEach((vocabId) => {
        const isMistake = res.mistakeVocabIds.includes(vocabId);
        next = scheduleSrsReview(next, vocabId, isMistake ? 'again' : 'good');
      });
      return next;
    });

    setActiveLesson(null);
    const earned = res.stars === 3 ? 15 : 10;
    showToast(`Hoàn thành! +${res.xp} XP & +${earned} Xu${pieceNotice}`);

    if (seasonBonusCard && completedSeasonTitle) {
      setChestState({
        open: true,
        card: seasonBonusCard,
        bonusCoins: 12,
        titleVi: `🎉 Đủ bộ "${completedSeasonTitle}"! Tặng Thẻ Đặc Biệt!`,
      });
    }
  };

  const handleClaimDailyMilestone = (milestoneIndex: number) => {
    const targets = getDailyMilestoneTargets(progress.settings.lessonsPerPiece);
    const required = targets[milestoneIndex];
    if (required === undefined) return;
    if ((progress.dailyLessonsCount ?? 0) < required) {
      showToast(`Bé cần hoàn thành đủ ${required} bài học hôm nay để mở mảnh này nhé!`);
      return;
    }
    if (progress.claimedDailyMilestones.includes(milestoneIndex)) return;

    const outcome = grantSeasonalPiece(
      progress,
      progress.settings.activeSeason,
      undefined,
      Date.now() + milestoneIndex * 13
    );
    const threshold = progress.settings.duplicateThreshold || 8;
    let nextState: UserProgress = {
      ...outcome.nextProgress,
      claimedDailyMilestones: [...progress.claimedDailyMilestones, milestoneIndex],
    };

    let bonusCard: RewardCardData | null = null;
    if (outcome.completedSeasonNow) {
      bonusCard = pickRewardCard(nextState.unlockedCardIds);
      if (!nextState.unlockedCardIds.includes(bonusCard.id)) {
        nextState = {
          ...nextState,
          unlockedCardIds: [...nextState.unlockedCardIds, bonusCard.id],
        };
      }
    }

    setProgress(nextState);
    playChime('complete', progress.settings.soundFx);

    if (bonusCard) {
      const ev = SEASON_EVENT_MAP[progress.settings.activeSeason];
      setChestState({
        open: true,
        card: bonusCard,
        bonusCoins: 10,
        titleVi: `🎉 Hoàn thành bộ "${ev.title}"! (+${ev.bonusXp} XP)`,
      });
    } else if (outcome.isDuplicate) {
      showToast(
        `Mảnh trùng "${outcome.piece.title}"! Đã tích ${nextState.duplicatePieceCount}/${threshold} mảnh đổi thẻ.`
      );
    } else {
      showToast(`🎁 Đã mở mảnh "${outcome.piece.title}"! Vào Tủ đồ mặc lên bé ngay!`);
    }
  };

  const handleBuySeasonalPiece = (seasonId: SeasonId) => {
    if (progress.coins < PIECE_PACK_XP_COST) {
      showToast(`Bé cần thêm ${PIECE_PACK_XP_COST - progress.coins} Xu để mở hộp mảnh nhé!`);
      return;
    }

    const afterPay: UserProgress = {
      ...progress,
      spendableXp: 0,
      coins: progress.coins - PIECE_PACK_XP_COST,
    };
    const outcome = grantSeasonalPiece(
      afterPay,
      seasonId,
      undefined,
      Date.now() + progress.ownedPieceIds.length * 7 + progress.duplicatePieceCount
    );
    const threshold = progress.settings.duplicateThreshold || 8;
    let nextState = outcome.nextProgress;

    let bonusCard: RewardCardData | null = null;
    if (outcome.completedSeasonNow) {
      bonusCard = pickRewardCard(nextState.unlockedCardIds);
      if (!nextState.unlockedCardIds.includes(bonusCard.id)) {
        nextState = {
          ...nextState,
          unlockedCardIds: [...nextState.unlockedCardIds, bonusCard.id],
        };
      }
    }

    setProgress(nextState);
    playChime('complete', progress.settings.soundFx);

    if (bonusCard) {
      const ev = SEASON_EVENT_MAP[seasonId];
      setChestState({
        open: true,
        card: bonusCard,
        bonusCoins: 10,
        titleVi: `🎉 Đủ bộ "${ev.title}"! (+${ev.bonusXp} XP)`,
      });
    } else if (outcome.isDuplicate) {
      showToast(
        `Mảnh trùng "${outcome.piece.title}"! Đã tích ${nextState.duplicatePieceCount}/${threshold} mảnh đổi Thẻ!`
      );
    } else {
      showToast(`✨ Mở được mảnh mới "${outcome.piece.title}"! Ghép lên bé ngay nhé!`);
    }
  };

  const handleFuseDuplicates = () => {
    const threshold = progress.settings.duplicateThreshold || 8;
    if (progress.duplicatePieceCount < threshold) {
      showToast(`Bé cần đủ ${threshold} mảnh trùng lặp để ghép thành 1 thẻ mới!`);
      return;
    }
    const reward = pickRewardCard(progress.unlockedCardIds);
    const result = fuseDuplicatesIntoCard(progress, reward.id);
    if (!result.ok) return;

    setProgress(result.nextProgress);
    playChime('complete', progress.settings.soundFx);
    setChestState({
      open: true,
      card: reward,
      bonusCoins: 6,
      titleVi: `✨ Ghép ${threshold} mảnh trùng thành Thẻ Bộ Sưu Tập!`,
    });
  };

  const handleToggleEquip = (slot: WearableSlot, itemId: string) => {
    if (!progress.ownedWearableIds.includes(itemId)) return;
    setProgress((prev) => ({
      ...prev,
      equippedCostume: toggleEquipWearable(prev.equippedCostume, slot, itemId),
    }));
    playChime('tap', progress.settings.soundFx);
  };

  const handleEquipFullSeason = (seasonId: SeasonId) => {
    const ev = SEASON_EVENT_MAP[seasonId];
    if (!ev) return;
    const ownedSet = new Set(progress.ownedWearableIds);
    const nextEquipped = { ...progress.equippedCostume };
    let equippedCount = 0;

    ev.pieces.forEach((p) => {
      if (ownedSet.has(p.wearableId)) {
        const wearable = WEARABLE_MAP[p.wearableId];
        if (wearable) {
          nextEquipped[wearable.slot] = wearable.id;
          equippedCount += 1;
        }
      }
    });

    if (equippedCount > 0) {
      setProgress((prev) => ({ ...prev, equippedCostume: nextEquipped }));
      playChime('correct', progress.settings.soundFx);
      showToast(`Đã mặc ${equippedCount} món của bộ "${ev.title}" lên nhân vật!`);
    } else {
      showToast(`Bé hãy mở mảnh ghép hoặc đổi trang phục "${ev.title}" trước nhé!`);
    }
  };

  const handleUnequipAll = () => {
    setProgress((prev) => ({ ...prev, equippedCostume: {} }));
    playChime('tap', progress.settings.soundFx);
    showToast('Nhân vật đã quay về trang phục cơ bản!');
  };

  const handleBuyWearableXp = (itemId: string) => {
    const item = WEARABLE_MAP[itemId];
    if (!item) return;
    const res = purchaseWearableWithXp(progress, itemId);
    if (!res.ok) {
      if (res.reason === 'insufficient_xp') {
        showToast(`Bé cần thêm ${item.xpCost - progress.coins} Xu để đổi "${item.name}"!`);
      }
      return;
    }
    setProgress(res.nextProgress);
    playChime('complete', progress.settings.soundFx);
    showToast(`🎉 Đã đổi "${item.name}" (${item.hanzi}) và mặc lên bé!`);
  };

  const handleBuyCardXp = (card: RewardCardData, xpCost: number) => {
    const res = purchaseCardWithXp(progress, card.id, xpCost);
    if (!res.ok) {
      if (res.reason === 'insufficient_xp') {
        showToast(`Bé cần thêm ${xpCost - progress.coins} Xu để đổi thẻ này!`);
      }
      return;
    }
    setProgress(res.nextProgress);
    playChime('complete', progress.settings.soundFx);
    setChestState({
      open: true,
      card,
      bonusCoins: 0,
      titleVi: `🎉 Đổi thẻ "${card.name}" bằng ${xpCost} XP thành công!`,
    });
  };

  const handleClaimChest = (chestId: string, preferredCardId?: string) => {
    const reward = pickRewardCard(progress.unlockedCardIds, preferredCardId);
    const bonusCoins = 8;
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins + bonusCoins,
      claimedChestIds: prev.claimedChestIds.includes(chestId)
        ? prev.claimedChestIds
        : [...prev.claimedChestIds, chestId],
      unlockedCardIds: prev.unlockedCardIds.includes(reward.id)
        ? prev.unlockedCardIds
        : [...prev.unlockedCardIds, reward.id],
    }));
    setChestState({
      open: true,
      card: reward,
      bonusCoins,
      titleVi: '🎁 Rương Quà Chủ Đề Đã Mở!',
    });
  };

  const handleClaimQuest = (questId: string, coins: number) => {
    setProgress((prev) => {
      const existing = prev.claimedQuestIds ?? [];
      if (existing.includes(questId)) return prev;
      return {
        ...prev,
        coins: prev.coins + coins,
        claimedQuestIds: [...existing, questId],
      };
    });
    showToast(`Hoàn thành nhiệm vụ! +${coins} Xu vàng!`);
  };

  const handleClaimDailyCardChest = () => {
    const existing = progress.claimedQuestIds ?? [];
    if (existing.includes('q-daily-chest')) return;
    const reward = pickRewardCard(progress.unlockedCardIds);
    const bonusCoins = 6;
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins + bonusCoins,
      claimedQuestIds: Array.from(new Set([...(prev.claimedQuestIds ?? []), 'q-daily-chest'])),
      unlockedCardIds: prev.unlockedCardIds.includes(reward.id)
        ? prev.unlockedCardIds
        : [...prev.unlockedCardIds, reward.id],
    }));
    setChestState({
      open: true,
      card: reward,
      bonusCoins,
      titleVi: '🎁 Rương Thẻ Nhiệm Vụ Hàng Ngày!',
    });
  };

  const openRandomTreasureChest = (titleVi: string, consumeStarterChest = false) => {
    const roll = rollBossVictoryChest();
    let droppedCard: RewardCardData | null = null;
    let extraCoins = roll.bonusCoins;
    let subtitleVi: string | undefined;

    setProgress((prev) => {
      let next: UserProgress = {
        ...prev,
        coins: prev.coins + extraCoins,
        starterChests: consumeStarterChest
          ? Math.max(0, (prev.starterChests ?? 0) - 1)
          : prev.starterChests,
      };
      if (roll.kind === 'card') {
        const chosen = pickRewardCardByRarity(next.unlockedCardIds, roll.rarity);
        droppedCard = chosen;
        if (!next.unlockedCardIds.includes(chosen.id)) {
          next = { ...next, unlockedCardIds: [...next.unlockedCardIds, chosen.id] };
        } else {
          const dupXu = roll.rarity === 'SSR' ? 18 : roll.rarity === 'SR' ? 10 : 5;
          extraCoins += dupXu;
          next = { ...next, coins: next.coins + dupXu };
        }
      } else if (roll.kind === 'train') {
        const ownedBonus = loadBonusUnlockedTrains();
        const lockedTrains = TRAIN_SKINS.filter(
          (s) => s.requiredBadges > 0 && !ownedBonus.includes(s.id)
        );
        if (lockedTrains.length > 0) {
          const wonTrain = lockedTrains[Math.floor(Math.random() * lockedTrains.length)];
          grantBonusTrainSkin(wonTrain.id);
          subtitleVi = `🚂 MỞ KHÓA XE / TÀU LỬA 3D: ${wonTrain.nameVi}!`;
        } else {
          extraCoins += 35;
          next = { ...next, coins: next.coins + 35 };
          subtitleVi = 'Đã đủ xe tàu 3D · Quy đổi Nổ Hũ +35 Xu!';
        }
      } else if (roll.kind === 'piece') {
        const outcome = grantSeasonalPiece(
          next,
          next.settings.activeSeason,
          undefined,
          Date.now() + next.ownedPieceIds.length * 13
        );
        next = outcome.nextProgress;
        subtitleVi = outcome.isDuplicate
          ? `Mảnh ghép trùng (+1 tích đổi thẻ): ${outcome.piece.title}`
          : `Mảnh ghép mới: ${outcome.piece.title}!`;
      } else {
        subtitleVi =
          extraCoins >= 40
            ? `💥 NỔ HŨ KHO BÁU +${extraCoins} Xu vàng!`
            : `Túi Kho Báu +${extraCoins} Xu vàng!`;
      }
      return next;
    });

    setChestState({
      open: true,
      card: droppedCard,
      bonusCoins: extraCoins,
      titleVi,
      subtitleVi,
    });
  };

  const handleOpenMysteryChest = () => {
    const cost = MYSTERY_CHEST_COST;
    if (progress.coins < cost) return;
    const reward = pickRewardCard(progress.unlockedCardIds);
    const bonusCoins = 2;
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins - cost + bonusCoins,
      unlockedCardIds: prev.unlockedCardIds.includes(reward.id)
        ? prev.unlockedCardIds
        : [...prev.unlockedCardIds, reward.id],
    }));
    setChestState({
      open: true,
      card: reward,
      bonusCoins,
      titleVi: '✨ Rương Thẻ Bí Ẩn Của ' + progress.settings.childName,
    });
  };

  const handleBuyCardCoins = (card: RewardCardData) => {
    if (progress.unlockedCardIds.includes(card.id)) return;
    if (progress.coins < card.cost) {
      showToast(`Bé cần thêm ${card.cost - progress.coins} Xu để đổi thẻ này nhé!`);
      return;
    }
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins - card.cost,
      unlockedCardIds: prev.unlockedCardIds.includes(card.id)
        ? prev.unlockedCardIds
        : [...prev.unlockedCardIds, card.id],
    }));
    setChestState({
      open: true,
      card,
      bonusCoins: 0,
      titleVi: `🎉 Mở khóa ${card.category === 'flag' ? 'Lá cờ ' : ''}${card.name}!`,
    });
  };

  const handleCheckoutGiftCart = (items: GiftCartItem[]): GiftCartCheckoutResult => {
    const res = checkoutGiftCart(
      progress,
      items,
      REWARD_CARDS.map((c) => c.id),
      Date.now()
    );
    if (!res.ok) {
      if (res.reason === 'insufficient_xp') {
        showToast(`Bé cần thêm ${res.summary.shortfallXp} XP để đổi toàn bộ giỏ quà nhé!`);
      }
      return res;
    }

    setProgress(res.nextProgress);
    if (progress.settings.soundFx) {
      playChime('complete');
    }

    const firstCardId = res.unlockedCardIds[0];
    const unlockedCard = firstCardId ? REWARD_CARD_MAP[firstCardId] ?? null : null;
    if (unlockedCard) {
      setChestState({
        open: true,
        card: unlockedCard,
        bonusCoins: res.bonusCoinsGained,
        titleVi: `Quà từ Giỏ Đổi Quà (${items.length} món)!`,
      });
    }

    const discountText = res.summary.hasComboDiscount
      ? ` (tiết kiệm ${res.summary.discountXp} XP combo)`
      : '';
    showToast(`Đổi thành công ${items.length} món quà với ${res.summary.totalXp} XP${discountText}!`);
    return res;
  };

  const handleSpinWheel = (): WheelSpinResult => {
    const res = spinLuckyWheel(
      progress,
      getTodayKey(),
      REWARD_CARDS.map((c) => c.id),
      Date.now()
    );
    if (!res.ok) {
      if (res.reason === 'insufficient_coins') {
        showToast('Bé chưa đủ Xu vàng để quay vòng may mắn hôm nay!');
      } else if (res.reason === 'limit_reached') {
        showToast('Bé đã dùng hết lượt quay hôm nay, ngày mai quay tiếp nhé!');
      }
      return res;
    }
    setProgress(res.nextProgress);
    return res;
  };

  const handleRecyclePieces = (count: number) => {
    const res = recycleDuplicatePieces(progress, count);
    if (!res.ok) {
      showToast('Chưa đủ mảnh trùng để đổi Xu vàng!');
      return;
    }
    setProgress(res.nextProgress);
    playChime('correct', progress.settings.soundFx);
    showToast(`Đã đổi ${count} mảnh trùng lấy +${res.coinsGained} Xu vàng!`);
  };

  const handleRecycleCard = (cardId: string, count: number) => {
    const res = recycleDuplicateCard(progress, cardId, count);
    if (!res.ok) {
      showToast('Thẻ này hiện không có bản trùng để đổi Xu vàng!');
      return;
    }
    setProgress(res.nextProgress);
    playChime('correct', progress.settings.soundFx);
    showToast(`Đã đổi ${count} thẻ trùng lấy +${res.coinsGained} Xu vàng!`);
  };

  const handleEquipExtraCosmetic = (
    kind: 'backdrop' | 'pet' | 'frame' | 'title',
    itemId: string | undefined
  ) => {
    const next = equipExtraCosmetic(progress, kind, itemId);
    setProgress(next);
    playChime('tap', progress.settings.soundFx);
  };

  const handleFlagQuizWin = () => {
    setProgress((prev) => {
      const next = touchStreak(prev, 0.4);
      return {
        ...next,
        xp: next.xp + 3,
        spendableXp: 0,
        coins: next.coins + 3,
      };
    });
  };

  const handleRateCard = (vocabId: string, quality: 'again' | 'good' | 'easy') => {
    const gain = quality === 'again' ? 1 : 3;
    setProgress((prev) => {
      const updated = touchStreak(scheduleSrsReview(prev, vocabId, quality), 0.3);
      return {
        ...updated,
        xp: updated.xp + gain,
        spendableXp: 0,
      };
    });
  };

  const handleCompleteScenario = (scenarioId: string) => {
    setProgress((prev) => {
      const next = touchStreak(prev, 2);
      const already = next.chaoCompletedIds.includes(scenarioId);
      const gain = already ? 5 : 20;
      return {
        ...next,
        xp: next.xp + gain,
        spendableXp: 0,
        stars: next.stars + (already ? 0 : 1),
        chaoCompletedIds: already
          ? next.chaoCompletedIds
          : [...next.chaoCompletedIds, scenarioId],
      };
    });
    showToast('Tuyệt vời! Bé Chao tặng thêm 20 điểm XP!');
  };

  const handleEarnXp = (xp: number) => {
    setProgress((prev) => {
      const next = touchStreak(prev, 0.3);
      return { ...next, xp: next.xp + xp, spendableXp: next.spendableXp + xp };
    });
  };

  const handleAiTurn = () => {
    setProgress((prev) => {
      const next = touchStreak(prev, 0.4);
      return {
        ...next,
        xp: next.xp + 2,
        spendableXp: 0,
        coins: next.coins + 1,
        chaoTurnsCount: next.chaoTurnsCount + 1,
        dailyChaoTurns: (next.dailyChaoTurns ?? 0) + 1,
      };
    });
  };

  const handleStoryRead = (storyId: string) => {
    setProgress((prev) => {
      const next = touchStreak(prev, 2);
      const already = next.readStoryIds.includes(storyId);
      const gain = already ? 0 : 15;
      return {
        ...next,
        xp: next.xp + gain,
        spendableXp: 0,
        stars: next.stars + (already ? 0 : 1),
        coins: next.coins + (already ? 0 : 5),
        readStoryIds: already ? next.readStoryIds : [...next.readStoryIds, storyId],
      };
    });
    showToast('Tuyệt vời! Bé đã đọc xong truyện (+15 XP)');
  };

  const handleSaveWordToReview = (vocabId: string, hanzi: string) => {
    handleRateCard(vocabId, 'again');
    showToast(`Đã lưu "${hanzi}" vào danh sách Ôn tập!`);
  };

  const handleTrifectaReadingComplete = (_readingId: string, titleVi: string) => {
    setProgress((prev) => {
      const next = touchStreak(prev, 2);
      return {
        ...next,
        xp: next.xp + 15,
        spendableXp: 0,
        coins: next.coins + 5,
      };
    });
    showToast(`Hoàn thành bài đọc "${titleVi}" (+15 XP, +15 Xu)!`);
  };

  const handleStoryQuizReward = (storyId: string, score: number, total: number) => {
    const already = progress.readStoryIds.includes(storyId);
    if (already) {
      showToast(`Bé trả lời đúng ${score}/${total} câu! (Đã nhận thưởng truyện này rồi)`);
      return;
    }
    const earnedPiece = score >= total && total > 0;
    const base = earnedPiece
      ? touchStreak(
          grantSeasonalPiece(
            progress,
            progress.settings.activeSeason,
            undefined,
            Date.now() + score * 17
          ).nextProgress,
          2
        )
      : touchStreak(progress, 2);
    const bonusXp = earnedPiece ? 30 : 20;
    const bonusCoins = earnedPiece ? 6 : 4;
    setProgress({
      ...base,
      xp: base.xp + bonusXp,
      spendableXp: 0,
      stars: base.stars + (earnedPiece ? 1 : 0),
      coins: base.coins + bonusCoins,
      readStoryIds: [...base.readStoryIds, storyId],
    });
    showToast(
      earnedPiece
        ? `Hoàn hảo (${score}/${total})! Nhận +${bonusXp} XP, +${bonusCoins} Xu & +1 mảnh ghép lễ hội!`
        : `Giỏi lắm (${score}/${total})! Nhận +${bonusXp} XP & +${bonusCoins} Xu (đúng 100% để nhận mảnh ghép!).`
    );
  };

  const handlePlacementComplete = (level: number, score: number) => {
    setProgress((prev) => ({
      ...prev,
      placementLevel: level,
      placementScore: score,
      xp: prev.xp + 10,
      spendableXp: 0,
    }));
    showToast(`Đã xếp trình độ cho ${progress.settings.childName}: Cấp ${level}`);
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgress(activeAccount);
    setProgress(fresh);
    saveProgress(fresh, activeAccount);
    showToast('Đã đặt lại tiến độ học.');
  };

  const handleStartQuickLesson = () => {
    const nextLesson =
      ALL_LESSONS.find((l) => !progress.completedLessons[l.id]) ?? ALL_LESSONS[0];
    setActiveLesson(nextLesson);
  };

  const handleUnlock = (targetAccount: AccountId, remember: boolean) => {
    saveProgress(progress, activeAccount);
    persistActiveAccount(targetAccount);
    const nextProgress = loadProgress(targetAccount);
    setActiveAccountState(targetAccount);
    setProgress(nextProgress);
    setUnlocked(true);
    try {
      if (remember) {
        window.localStorage.setItem('chaobao-unlocked-v1', '1');
      } else {
        window.sessionStorage.setItem('chaobao-unlocked-v1', '1');
      }
    } catch {
      // ignore storage errors
    }
  };

  const handleLockNow = () => {
    saveProgress(progress, activeAccount);
    setUnlocked(false);
    try {
      window.localStorage.removeItem('chaobao-unlocked-v1');
      window.sessionStorage.removeItem('chaobao-unlocked-v1');
    } catch {
      // ignore
    }
  };

  if (progress.settings.passcodeEnabled && !unlocked) {
    const p2026 = loadProgress('2026');
    const p2027 = loadProgress('2027');
    return (
      <PasscodeGate
        accountPasscodes={{
          '2026': p2026.settings.passcode && p2026.settings.passcode !== '2026' ? p2026.settings.passcode : 'KN2026',
          '2027': p2027.settings.passcode && p2027.settings.passcode !== '2027' ? p2027.settings.passcode : 'T2027',
        }}
        accountNames={{
          '2026': p2026.settings.childName || 'Khôi Nguyên',
          '2027': p2027.settings.childName || 'Tài khoản 2027',
        }}
        soundFx={progress.settings.soundFx}
        onUnlock={handleUnlock}
      />
    );
  }

  const isRewardsOpen = rewardsHubTab !== null;
  const isPathView = !isRewardsOpen && tab === 'learn';

  const activeFrameClass =
    FRAME_MAP[progress.equippedFrameId ?? 'frame-obsidian']?.borderStyle ?? 'frame-obsidian';
  const activeTitleObj = progress.activeTitleId ? TITLE_MAP[progress.activeTitleId] : undefined;

  return (
    <div className="app-shell app-shell--winter">
      {/* Unified Dark Winter Top HUD Bar */}
      <header className="winter-topbar">
        <div className="winter-topbar-inner">
          <button
            type="button"
            className={`winter-avatar-btn ${activeFrameClass}`}
            onClick={() => setProfileOpen(true)}
            title={
              activeTitleObj
                ? `${progress.settings.childName} · ${activeTitleObj.name}`
                : progress.settings.childName
            }
            aria-label={`Mở hồ sơ của ${progress.settings.childName}${activeTitleObj ? ` — ${activeTitleObj.name}` : ''} và cài đặt`}
          >
            <CustomizableCharacter size={34} equipped={progress.equippedCostume} />
          </button>

          <button
            type="button"
            className="winter-hud-metric"
            onClick={() => setRewardsHubTab('shop')}
            aria-label={`Ví Xu vàng hiện có: ${progress.coins} Xu — Mở Quà & Shop`}
          >
            <img src="/flags/cn.svg" alt="" className="winter-flag-icon" />
            <span className="winter-hud-val">{progress.coins} Xu</span>
          </button>

          <button
            ref={streakBadgeRef}
            type="button"
            className="winter-hud-metric winter-hud-metric--streak"
            onClick={() => setProfileOpen(true)}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget) {
                e.currentTarget.classList.remove('is-pulsing');
              }
            }}
            aria-label={`Chuỗi học tập: ${progress.streakDays} ngày`}
          >
            <Flame size={20} fill="#FF9600" color="#FF5A26" className="winter-streak-flame" />
            <span className="winter-hud-val winter-hud-val--streak">{progress.streakDays}</span>
          </button>

          <button
            type="button"
            className="winter-hud-metric winter-hud-metric--coins"
            onClick={() => setRewardsHubTab('event')}
            aria-label={`Sự kiện mảnh ghép & Quà tặng (${progress.ownedPieceIds.length} mảnh)`}
          >
            <span className="winter-gem-badge" aria-hidden="true">
              <Gift size={15} />
            </span>
            <span className="winter-hud-val winter-hud-val--coins">
              {progress.ownedPieceIds.length}
              <span className="winter-coins-unit"> mảnh</span>
            </span>
          </button>

          <button
            type="button"
            className="winter-battle-btn"
            onClick={() => setBattleOpen(true)}
            aria-label="Mở Đấu trường Đánh Quái 3D"
            title="Đánh quái 3D bằng câu hỏi tiếng Trung"
          >
            <Swords size={14} />
            <span className="winter-battle-label-full">Đánh quái</span>
            <span className="winter-battle-label-short">Quái</span>
          </button>

          <button
            type="button"
            className={`winter-pinyin-btn ${progress.settings.showPinyinDefault ? 'is-on' : 'is-off'}`}
            aria-pressed={progress.settings.showPinyinDefault}
            onClick={() =>
              handleUpdateSettings({ showPinyinDefault: !progress.settings.showPinyinDefault })
            }
            aria-label={progress.settings.showPinyinDefault ? 'Ẩn Pinyin' : 'Hiện Pinyin'}
            title="Bật hoặc tắt hiển thị Pinyin toàn ứng dụng"
          >
            {progress.settings.showPinyinDefault ? <Eye size={14} /> : <EyeOff size={14} />}
            <span>PY</span>
          </button>
        </div>
      </header>

      {/* Main View */}
      <main className={`main-content ${isPathView ? 'main-content--winter' : 'main-content--panel'}`}>
        {(progress.starterChests ?? 0) > 0 && (
          <div className="starter-chest-banner">
            <div>
              <strong>🎁 Rương Báu Tân Thủ của {progress.settings.childName}!</strong>
              <span>
                Còn <b>{progress.starterChests} rương</b> miễn phí — mở ngẫu nhiên Thẻ hiếm SSR/SR/R, Xe/Tàu 3D, Mảnh ghép &amp; Xu vàng!
              </span>
            </div>
            <button
              type="button"
              className="btn btn-sun"
              onClick={() =>
                openRandomTreasureChest(
                  `🎁 Rương Báu Tân Thủ (Còn ${(progress.starterChests ?? 1) - 1} rương)`,
                  true
                )
              }
            >
              Mở ngay (Còn {progress.starterChests})
            </button>
          </div>
        )}
        <ChunkErrorBoundary>
        <Suspense
          fallback={
            <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--ink-muted)', fontWeight: 700 }}>
              Đang mở...
            </div>
          }
        >
        {isRewardsOpen ? (
          <SeasonalRewardsHub
            key={rewardsHubTab}
            initialTab={rewardsHubTab}
            progress={progress}
            onStartNextLesson={handleStartQuickLesson}
            onClaimDailyMilestone={handleClaimDailyMilestone}
            onBuySeasonalPiece={handleBuySeasonalPiece}
            onFuseDuplicates={handleFuseDuplicates}
            onToggleEquip={handleToggleEquip}
            onEquipFullSeason={handleEquipFullSeason}
            onUnequipAll={handleUnequipAll}
            onBuyWearableXp={handleBuyWearableXp}
            onBuyCardXp={handleBuyCardXp}
            onCheckoutGiftCart={handleCheckoutGiftCart}
            onOpenMysteryChest={handleOpenMysteryChest}
            onBuyCardCoins={handleBuyCardCoins}
            onFlagQuizWin={handleFlagQuizWin}
            onSpinWheel={handleSpinWheel}
            onRecyclePieces={handleRecyclePieces}
            onRecycleCard={handleRecycleCard}
            onEquipExtraCosmetic={handleEquipExtraCosmetic}
            onBack={() => setRewardsHubTab(null)}
          />
        ) : (
          <>
            {tab === 'learn' && (
              <LearningPath
                progress={progress}
                onStartLesson={setActiveLesson}
                onOpenPinyin={() => setTab('pinyin')}
                onOpenChaoAi={() => setTab('chao')}
                onOpenPlacement={() => setPlacementOpen(true)}
                onOpenAlbum={() => setRewardsHubTab('album')}
                onOpenSeasonalEvent={() => setRewardsHubTab('event')}
                onOpenShop={() => setRewardsHubTab('shop')}
                onOpenAiLesson={() => setAiLessonOpen(true)}
                onOpenHsk3Mock={() => setHsk3MockOpen(true)}
                onOpenHsk5Mastery={(nextTab) => {
                  setHsk5MasteryTab(nextTab ?? 'synonyms');
                  setHsk5MasteryOpen(true);
                }}
                onChangeTargetHsk={(lv) => {
                  setProgress((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, targetHskLevel: lv },
                  }));
                  showToast(`Đã chuyển mục tiêu hàng ngày sang ${`HSK ${lv}`}!`);
                }}
                onClaimChest={handleClaimChest}
                onClaimQuest={handleClaimQuest}
                onClaimDailyCardChest={handleClaimDailyCardChest}
              />
            )}
            {tab === 'pinyin' && (
              <PinyinLab
                speechRate={progress.settings.speechRate}
                soundFx={progress.settings.soundFx}
                onEarnXp={handleEarnXp}
              />
            )}
            {tab === 'chao' && (
              <ChaoChat
                progress={progress}
                onCompleteScenario={handleCompleteScenario}
                onAiTurn={handleAiTurn}
                onUpdateSettings={handleUpdateSettings}
                onSaveWordToReview={handleSaveWordToReview}
              />
            )}
            {tab === 'review' && (
              <ReviewCenter
                progress={progress}
                onRateCard={handleRateCard}
                onEarnXp={handleEarnXp}
                onStartQuickLesson={handleStartQuickLesson}
                onResolveExamMistake={(mistakeId) => {
                  setProgress((prev) => resolveExamMistake(prev, mistakeId));
                  showToast('Đã đánh dấu nắm vững lỗi sai này!');
                }}
              />
            )}
            {tab === 'duhoaky' && (
              <DuHoaKyTab
                progress={progress}
                onFinishStation={(
                  station: DuHoaKyStation,
                  tier: DuHoaKyTier,
                  result: DuHoaKyRoundResult,
                  hskLevel: TravelHskLevel
                ) => {
                  const pct = Math.round((result.correct / Math.max(1, result.total)) * 100);
                  const passed = pct >= 60;
                  const rank = computeRankFromPct(pct);
                  const earnedXp = passed
                    ? Math.max(20, Math.round(station.xpReward * (pct / 100)))
                    : 10;
                  const earnedCoins = passed
                    ? Math.max(4, Math.round(station.coinsReward * 0.4 * (pct / 100)))
                    : 2;
                  const progressKey = makeTravelProgressKey(hskLevel, station.id);
                  setProgress((prev) => {
                    const next = touchStreak(prev, 4);
                    const prevStamp = next.duHoaKyStamps?.[progressKey];
                    const tiers = passed
                      ? Array.from(new Set([...(prevStamp?.tiers ?? []), tier, `hsk${hskLevel}`]))
                      : prevStamp?.tiers ?? [];
                    const bestPct = Math.max(prevStamp?.bestPct ?? 0, pct);
                    const prevHs = next.duHoaKyHighScores?.[progressKey];
                    const bestPoints = Math.max(prevHs?.bestPoints ?? 0, result.points);
                    const bestCombo = Math.max(prevHs?.bestCombo ?? 0, result.maxCombo);
                    const bestRank = computeRankFromPct(Math.max(prevHs?.bestPct ?? 0, pct));
                    const runs = [
                      { points: result.points, pct, combo: result.maxCombo, tier: `hsk${hskLevel}`, at: Date.now() },
                      ...(prevHs?.runs ?? []),
                    ]
                      .sort((a, b) => b.points - a.points)
                      .slice(0, 5);
                    return {
                      ...next,
                      xp: next.xp + earnedXp,
                      spendableXp: 0,
                      coins: next.coins + earnedCoins,
                      duHoaKyStamps: {
                        ...(next.duHoaKyStamps ?? {}),
                        [progressKey]: {
                          bestPct,
                          tiers,
                          stampedAt: passed ? Date.now() : prevStamp?.stampedAt ?? 0,
                        },
                      },
                      duHoaKyHighScores: {
                        ...(next.duHoaKyHighScores ?? {}),
                        [progressKey]: {
                          bestPoints,
                          bestPct: Math.max(prevHs?.bestPct ?? 0, pct),
                          bestCombo,
                          bestRank,
                          runs,
                        },
                      },
                    };
                  });
                  showToast(
                    passed
                      ? `Đóng dấu ga ${station.cityVi} (HSK ${hskLevel})! Hạng ${rank} · ${result.points} điểm · +${earnedXp} XP & +${earnedCoins} Xu`
                      : `Chuyến tàu ${station.cityVi} (HSK ${hskLevel}): ${pct}% · +${earnedXp} XP (cần 60% để đóng dấu)`
                  );
                }}
                onRecordMistake={(station: DuHoaKyStation, item: DuHoaKyMissedItem) => {
                  const id = createMistakeKey(station.id, item.prompt, item.answer);
                  setProgress((prev) => {
                    const list = prev.duHoaKyMistakes ?? [];
                    const existing = list.find((m) => m.id === id);
                    const nextList = existing
                      ? list.map((m) =>
                          m.id === id
                            ? { ...m, wrongCount: m.wrongCount + 1, lastMissedAt: Date.now() }
                            : m
                        )
                      : [
                          {
                            id,
                            stationId: station.id,
                            stationName: station.cityVi,
                            prompt: item.prompt,
                            hanzi: item.hanzi,
                            pinyin: item.pinyin,
                            answer: item.answer,
                            wrongCount: 1,
                            lastMissedAt: Date.now(),
                          },
                          ...list,
                        ].slice(0, 80);
                    return { ...prev, duHoaKyMistakes: nextList };
                  });
                }}
                onMasterMistake={(mistakeId: string) => {
                  setProgress((prev) => ({
                    ...prev,
                    xp: prev.xp + 5,
                    spendableXp: 0,
                    duHoaKyMistakes: (prev.duHoaKyMistakes ?? []).filter((m) => m.id !== mistakeId),
                  }));
                  showToast('Đã nắm vững từ này! +5 XP');
                }}
                onClearAllMistakes={() => {
                  setProgress((prev) => ({ ...prev, duHoaKyMistakes: [] }));
                  showToast('Đã làm sạch sổ tay sửa lỗi Du lịch');
                }}
                onResetTravel={() => {
                  setProgress((prev) => {
                    const cleaned: UserProgress = {
                      ...prev,
                      duHoaKyStamps: {},
                      duHoaKyHighScores: {},
                      duHoaKyMistakes: [],
                      travelClaimedChests: [],
                    };
                    saveProgress(cleaned, activeAccount);
                    return cleaned;
                  });
                  showToast(`Đã làm mới toàn bộ hành trình Du lịch cho tài khoản ${activeAccount}!`);
                }}
                onClaimTravelChest={(level: TravelHskLevel, milestone: TravelChestMilestone): ClaimedTravelChestSummary | null => {
                  const key = makeTravelChestKey(level, milestone.target);
                  if ((progress.travelClaimedChests ?? []).includes(key)) return null;
                  let nextState = touchStreak(progress, 3);
                  nextState = {
                    ...nextState,
                    xp: nextState.xp + milestone.xp,
                    spendableXp: 0,
                    coins: nextState.coins + milestone.coins,
                    travelClaimedChests: [...(nextState.travelClaimedChests ?? []), key],
                  };
                  for (let i = 0; i < milestone.pieces; i++) {
                    const out = grantSeasonalPiece(
                      nextState,
                      nextState.settings.activeSeason,
                      undefined,
                      Date.now() + milestone.target * 31 + i * 17
                    );
                    nextState = out.nextProgress;
                  }
                  let cardTitle: string | undefined;
                  if (milestone.cards > 0) {
                    const picked = pickRewardCard(nextState.unlockedCardIds);
                    cardTitle = `${picked.name} (${picked.rarity})`;
                    if (!nextState.unlockedCardIds.includes(picked.id)) {
                      nextState = {
                        ...nextState,
                        unlockedCardIds: [...nextState.unlockedCardIds, picked.id],
                      };
                    } else {
                      nextState = { ...nextState, coins: nextState.coins + 45 };
                    }
                  }
                  setProgress(nextState);
                  playChime('complete', progress.settings.soundFx);
                  showToast(`Mở ${milestone.tierNameVi}! +${milestone.xp} XP · +${milestone.coins} Xu`);
                  return {
                    level,
                    milestone,
                    earnedXp: milestone.xp,
                    earnedCoins: milestone.coins,
                    pieceCount: milestone.pieces,
                    cardTitle,
                  };
                }}
              />
            )}
            {tab === 'discover' && (
              <DiscoverTab
                progress={progress}
                onStoryRead={handleStoryRead}
                onSaveWordToReview={handleSaveWordToReview}
                onStoryQuizReward={handleStoryQuizReward}
                onTrifectaReadingComplete={handleTrifectaReadingComplete}
              />
            )}
          </>
        )}
        </Suspense>
        </ChunkErrorBoundary>
      </main>

      {/* Unified Duolingo Dark Bottom Icon Navigation Dock */}
      <nav className="duo-bottom-nav" aria-label="Thanh điều hướng chính">
        <div className="duo-bottom-nav-inner">
          {DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.id === 'rewards' ? isRewardsOpen : !isRewardsOpen && tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`duo-dock-btn ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                title={item.label}
                onClick={() => {
                  if (item.id === 'rewards') {
                    setRewardsHubTab('shop');
                  } else {
                    setRewardsHubTab(null);
                    setTab(item.id);
                  }
                }}
              >
                <span
                  className={`duo-dock-icon-box ${isActive ? 'is-active' : ''}`}
                  style={{ ['--dock-color' as string]: item.color }}
                >
                  {item.id === 'rewards' ? (
                    <span className="duo-dock-more-pill" aria-hidden="true">
                      <Store size={17} />
                    </span>
                  ) : (
                    <Icon
                      size={24}
                      color={item.color}
                      fill={item.id === 'learn' || item.id === 'review' ? item.color : 'none'}
                      strokeWidth={2.3}
                    />
                  )}
                  {item.id === 'review' && dueCount > 0 && (
                    <span className="duo-dock-badge">{dueCount}</span>
                  )}
                  {item.id === 'rewards' &&
                    progress.duplicatePieceCount >= (progress.settings.duplicateThreshold || 8) && (
                      <span className="duo-dock-badge">!</span>
                    )}
                </span>
                <span className="duo-dock-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Full-screen Lesson Player & Modals (lazy-loaded on demand) */}
      <Suspense fallback={null}>
      {activeLesson && (
        <LessonPlayer
          lesson={activeLesson}
          settings={progress.settings}
          onFinish={handleLessonFinish}
          onCorrectAnswerXp={handleCorrectAnswerXp}
          onClose={() => setActiveLesson(null)}
        />
      )}

      {/* Parent Profile & Settings Dialog */}
      {profileOpen && (
        <ProfileModal
          open={profileOpen}
          accountId={activeAccount}
          progress={progress}
          onClose={() => setProfileOpen(false)}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onRestoreProgress={(incoming, targetAccount) => {
            const base = targetAccount === activeAccount ? progress : loadProgress(targetAccount);
            const merged = mergeProgress(base, incoming);
            saveProgress(merged, targetAccount);
            if (targetAccount === activeAccount) {
              setProgress(merged);
            } else {
              saveProgress(progress, activeAccount);
              persistActiveAccount(targetAccount);
              setActiveAccountState(targetAccount);
              setProgress(merged);
            }
            showToast(`Đã khôi phục ${merged.unlockedCardIds.length} thẻ & ${merged.xp} XP!`);
          }}
          onLockNow={handleLockNow}
          onOpenAiTab={() => {
            setRewardsHubTab(null);
            setTab('chao');
          }}
        />
      )}

      {/* AI Placement Test Modal */}
      {placementOpen && (
        <PlacementTestModal
          open={placementOpen}
          childName={progress.settings.childName}
          speechRate={progress.settings.speechRate}
          onClose={() => setPlacementOpen(false)}
          onComplete={handlePlacementComplete}
        />
      )}

      {/* Endless AI Custom Lesson Modal */}
      {aiLessonOpen && (
        <AiLessonModal
          open={aiLessonOpen}
          childName={progress.settings.childName}
          speechRate={progress.settings.speechRate}
          soundFx={progress.settings.soundFx}
          onClose={() => setAiLessonOpen(false)}
          onComplete={(xp, coins) => {
            setProgress((prev) => {
              const next = touchStreak(prev, 4);
              return {
                ...next,
                xp: next.xp + xp,
                spendableXp: 0,
                coins: next.coins + coins,
              };
            });
            showToast(`Hoàn thành bài AI! +${xp} XP & +${coins} Xu vàng!`);
          }}
        />
      )}

      {/* Split HSK 2 & HSK 3 Mock Exam Modal */}
      {hsk3MockOpen && (
        <Hsk3MockModal
          open={hsk3MockOpen}
          childName={progress.settings.childName}
          equippedCostume={progress.equippedCostume}
          speechRate={progress.settings.speechRate}
          soundFx={progress.settings.soundFx}
          onClose={() => setHsk3MockOpen(false)}
          onComplete={(xp, coins) => {
            setProgress((prev) => {
              const next = touchStreak(prev, 5);
              return {
                ...next,
                xp: next.xp + xp,
                spendableXp: 0,
                coins: next.coins + coins,
              };
            });
            showToast(`Hoàn thành đề thi thử HSK! +${xp} XP & +${coins} Xu vàng!`);
          }}
        />
      )}

      {/* Official HSK 5（上）Standard Course Mastery Hub Modal */}
      {hsk5MasteryOpen && (
        <Hsk5MasteryModal
          open={hsk5MasteryOpen}
          initialTab={hsk5MasteryTab}
          childName={progress.settings.childName}
          readHsk5Ids={progress.readHsk5Ids ?? []}
          showPinyin={progress.settings.showPinyinDefault}
          speechRate={progress.settings.speechRate}
          soundFx={progress.settings.soundFx}
          onClose={() => setHsk5MasteryOpen(false)}
          onSaveWordToReview={handleSaveWordToReview}
          onRecordMistake={(entry) => {
            setProgress((prev) => recordExamMistake(prev, entry));
          }}
          onSynonymAnswered={() => {
            setProgress((prev) => ({
              ...prev,
              dailySynonymDrills: (prev.dailySynonymDrills ?? 0) + 1,
            }));
          }}
          onHanziDone={(ch) => {
            setProgress((prev) => ({
              ...prev,
              xp: prev.xp + 10,
              spendableXp: 0,
              dailyHsk5Writes: (prev.dailyHsk5Writes ?? 0) + 1,
            }));
            showToast(`Viết chuẩn chữ "${ch}"! +10 XP`);
          }}
          onEssayGraded={(xp, coins, score, topicTitle) => {
            setProgress((prev) => {
              const next = touchStreak(prev, 6);
              return {
                ...next,
                xp: next.xp + xp,
                spendableXp: 0,
                coins: next.coins + coins,
                dailyHsk5Writes: (next.dailyHsk5Writes ?? 0) + 1,
              };
            });
            showToast(`Chấm xong "${topicTitle}": ${score}/100! +${xp} XP & +${coins} Xu`);
          }}
          onCompleteReading={(readingId, score, total, titleVi) => {
            setProgress((prev) => {
              const already = (prev.readHsk5Ids ?? []).includes(readingId);
              const next = touchStreak(prev, 5);
              const xp = already ? 10 : Math.max(25, score * 12);
              const coins = already ? 5 : 15;
              return {
                ...next,
                xp: next.xp + xp,
                spendableXp: 0,
                coins: next.coins + coins,
                dailyHsk5Reads: (next.dailyHsk5Reads ?? 0) + 1,
                readHsk5Ids: Array.from(new Set([...(next.readHsk5Ids ?? []), readingId])),
              };
            });
            showToast(`Hoàn thành đọc hiểu "${titleVi}" (${score}/${total} câu)!`);
          }}
          onDictationCompleted={(xp, coins, accuracy) => {
            setProgress((prev) => {
              const next = touchStreak(prev, 4);
              return {
                ...next,
                xp: next.xp + xp,
                spendableXp: 0,
                coins: next.coins + coins,
              };
            });
            showToast(`Chép chính tả đạt ${accuracy}%! +${xp} XP & +${coins} Xu`);
          }}
          onCompleteExam={(xp, coins, examTitle) => {
            setProgress((prev) => {
              const next = touchStreak(prev, 10);
              return {
                ...next,
                xp: next.xp + xp,
                spendableXp: 0,
                coins: next.coins + coins,
              };
            });
            showToast(`Hoàn thành ${examTitle}! +${xp} XP & +${coins} Xu vàng!`);
          }}
        />
      )}

      {/* 3D Monster Battle Arena Modal */}
      {battleOpen && (
        <MonsterBattleModal
          open={battleOpen}
          childName={progress.settings.childName}
          equippedCostume={progress.equippedCostume}
          showPinyin={progress.settings.showPinyinDefault}
          speechRate={progress.settings.speechRate}
          soundFx={progress.settings.soundFx}
          onClose={() => setBattleOpen(false)}
          onSaveWordToReview={(item) => handleSaveWordToReview(item.id, item.hanzi)}
          onBattleComplete={(xp, coins, stageName, won) => {
            if (!won) {
              setProgress((prev) => {
                const next = touchStreak(prev, 1);
                return {
                  ...next,
                  xp: next.xp + xp,
                  spendableXp: 0,
                  coins: next.coins + coins,
                };
              });
              showToast(`Rút lui khỏi ${stageName}: +${xp} XP & +${coins} Xu luyện tập!`);
              return;
            }

            const roll = rollBossVictoryChest();
            let droppedCard: RewardCardData | null = null;
            let extraCoins = roll.bonusCoins;
            let subtitleVi: string | undefined;

            setProgress((prev) => {
              let next = touchStreak(prev, 4);
              next = {
                ...next,
                xp: next.xp + xp,
                spendableXp: 0,
                coins: next.coins + coins + extraCoins,
              };
              if (roll.kind === 'card') {
                const chosen = pickRewardCardByRarity(next.unlockedCardIds, roll.rarity);
                droppedCard = chosen;
                if (!next.unlockedCardIds.includes(chosen.id)) {
                  next = { ...next, unlockedCardIds: [...next.unlockedCardIds, chosen.id] };
                } else {
                  // Duplicate card turns into bonus gold coins!
                  const dupXu = roll.rarity === 'SSR' ? 18 : roll.rarity === 'SR' ? 10 : 5;
                  extraCoins += dupXu;
                  next = { ...next, coins: next.coins + dupXu };
                }
              } else if (roll.kind === 'train') {
                const ownedBonus = loadBonusUnlockedTrains();
                const lockedTrains = TRAIN_SKINS.filter(
                  (s) => s.requiredBadges > 0 && !ownedBonus.includes(s.id)
                );
                if (lockedTrains.length > 0) {
                  const wonTrain = lockedTrains[Math.floor(Math.random() * lockedTrains.length)];
                  grantBonusTrainSkin(wonTrain.id);
                  subtitleVi = `🚂 MỞ KHÓA XE / TÀU LỬA 3D: ${wonTrain.nameVi}!`;
                } else {
                  extraCoins += 35;
                  next = { ...next, coins: next.coins + 35 };
                  subtitleVi = 'Đã đủ xe tàu 3D · Quy đổi Nổ Hũ +35 Xu!';
                }
              } else if (roll.kind === 'piece') {
                const outcome = grantSeasonalPiece(
                  next,
                  next.settings.activeSeason,
                  undefined,
                  Date.now() + next.ownedPieceIds.length * 13
                );
                next = outcome.nextProgress;
                subtitleVi = outcome.isDuplicate
                  ? `Mảnh ghép trùng (+1 tích đổi thẻ): ${outcome.piece.title}`
                  : `Mảnh ghép mới: ${outcome.piece.title}!`;
              } else {
                subtitleVi =
                  extraCoins >= 40
                    ? `💥 NỔ HŨ KHO BÁU +${extraCoins} Xu vàng!`
                    : `Túi Kho Báu +${extraCoins} Xu vàng!`;
              }
              return next;
            });

            // Close battle modal gently so ChestRevealModal shines center stage
            setBattleOpen(false);
            setChestState({
              open: true,
              card: droppedCard,
              bonusCoins: extraCoins,
              titleVi: `🏆 Rương Báu Chiến Thắng · ${stageName}!`,
              subtitleVi,
            });
            showToast(`Hạ gục ${stageName}! +${xp} XP · +${coins} Xu · Mở Rương Báu!`);
          }}
        />
      )}

      {/* Treasure Chest & Collectible Card Reveal Modal */}
      {chestState.open && (
        <ChestRevealModal
          open={chestState.open}
          card={chestState.card}
          bonusCoins={chestState.bonusCoins}
          titleVi={chestState.titleVi}
          subtitleVi={chestState.subtitleVi}
          childName={progress.settings.childName}
          soundFx={progress.settings.soundFx}
          speechRate={progress.settings.speechRate}
          onClose={() => setChestState((prev) => ({ ...prev, open: false }))}
        />
      )}
      </Suspense>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
