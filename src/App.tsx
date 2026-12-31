import { useEffect, useMemo, useState } from 'react';
import {
  AudioLines,
  Compass,
  Flame,
  Gift,
  Heart,
  Home,
  MessageCircleHeart,
  Store,
} from 'lucide-react';
import { AiLessonModal } from './components/AiLessonModal';
import { ChaoChat } from './components/ChaoChat';
import { ChestRevealModal } from './components/ChestRevealModal';
import { DiscoverTab } from './components/DiscoverTab';
import { Hsk3MockModal } from './components/Hsk3MockModal';
import { LearningPath } from './components/LearningPath';
import { LessonPlayer } from './components/LessonPlayer';
import { PasscodeGate } from './components/PasscodeGate';
import { PinyinLab } from './components/PinyinLab';
import { PlacementTestModal } from './components/PlacementTestModal';
import { AVATAR_EMOJI, ProfileModal } from './components/ProfileModal';
import { ReviewCenter } from './components/ReviewCenter';
import { SeasonalRewardsHub } from './components/SeasonalRewardsHub';
import type { RewardsHubTab } from './components/SeasonalRewardsHub';
import { ALL_LESSONS } from './data/curriculum';
import { REWARD_CARD_MAP, REWARD_CARDS } from './data/rewardCards';
import type { RewardCardData } from './data/rewardCards';
import { SEASON_EVENT_MAP, WEARABLE_MAP } from './data/seasonalOutfits';
import type { LessonData, SeasonId, TabId, UserProgress, UserSettings, WearableSlot } from './types/learning';
import { playChime } from './utils/audio';
import {
  fuseDuplicatesIntoCard,
  getDailyMilestoneTargets,
  grantSeasonalPiece,
  purchaseCardWithXp,
  purchaseWearableWithXp,
  toggleEquipWearable,
} from './utils/rewardSystem';
import {
  createInitialProgress,
  decodeProgressSyncCode,
  loadProgress,
  mergeProgress,
  saveProgress,
  scheduleSrsReview,
  touchStreak,
} from './utils/storage';

const PIECE_PACK_XP_COST = 35;

const DOCK_ITEMS: {
  id: TabId | 'rewards';
  label: string;
  color: string;
  icon: typeof Home;
}[] = [
  { id: 'learn', label: 'Lộ trình', color: '#FF9600', icon: Home },
  { id: 'pinyin', label: 'Pinyin', color: '#FFC800', icon: AudioLines },
  { id: 'chao', label: 'AI Chao', color: '#49C0F8', icon: MessageCircleHeart },
  { id: 'review', label: 'Ôn tập', color: '#FF85B3', icon: Heart },
  { id: 'discover', label: 'Tri thức', color: '#58CC02', icon: Compass },
  { id: 'rewards', label: 'Quà & Shop', color: '#CE82FF', icon: Store },
];

export function App() {
  const [tab, setTab] = useState<TabId>('learn');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeLesson, setActiveLesson] = useState<LessonData | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [aiLessonOpen, setAiLessonOpen] = useState(false);
  const [hsk3MockOpen, setHsk3MockOpen] = useState(false);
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
  }>({ open: false, card: null, bonusCoins: 20, titleVi: 'Rương Báu Bí Ẩn!' });
  const [toast, setToast] = useState<string>('');

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Auto-import progress when opened via a #sync=... transfer link (e.g., from Zalo -> Chrome/Safari)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash || !hash.includes('sync=')) return;
    const incoming = decodeProgressSyncCode(hash);
    if (!incoming) return;
    setProgress((prev) => {
      const merged = mergeProgress(prev, incoming);
      saveProgress(merged);
      window.setTimeout(() => {
        showToast(
          `Đã đồng bộ ${merged.unlockedCardIds.length} thẻ & ${merged.xp} XP cho ${merged.settings.childName}!`
        );
      }, 250);
      return merged;
    });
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
      spendableXp: prev.spendableXp + xp,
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
      const bonusCoins = res.stars === 3 ? 25 : 15;
      const lessonsPerPiece = Math.max(1, next.settings.lessonsPerPiece || 2);
      const nextToward = (next.lessonsTowardPiece ?? 0) + 1;

      next = {
        ...next,
        xp: next.xp + res.xp,
        spendableXp: next.spendableXp + res.xp,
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
        const threshold = next.settings.duplicateThreshold || 5;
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
    const earned = res.stars === 3 ? 25 : 15;
    showToast(`Hoàn thành! +${res.xp} XP & +${earned} Xu${pieceNotice}`);

    if (seasonBonusCard && completedSeasonTitle) {
      setChestState({
        open: true,
        card: seasonBonusCard,
        bonusCoins: 30,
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
    const threshold = progress.settings.duplicateThreshold || 5;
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
        bonusCoins: 25,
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
    if (progress.spendableXp < PIECE_PACK_XP_COST) {
      showToast(`Bé cần thêm ${PIECE_PACK_XP_COST - progress.spendableXp} XP để mở hộp mảnh nhé!`);
      return;
    }

    const afterPay: UserProgress = {
      ...progress,
      spendableXp: progress.spendableXp - PIECE_PACK_XP_COST,
    };
    const outcome = grantSeasonalPiece(
      afterPay,
      seasonId,
      undefined,
      Date.now() + progress.ownedPieceIds.length * 7 + progress.duplicatePieceCount
    );
    const threshold = progress.settings.duplicateThreshold || 5;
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
        bonusCoins: 25,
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
    const threshold = progress.settings.duplicateThreshold || 5;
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
      bonusCoins: 15,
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
        showToast(`Bé cần thêm ${item.xpCost - progress.spendableXp} XP để đổi "${item.name}"!`);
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
        showToast(`Bé cần thêm ${xpCost - progress.spendableXp} XP để đổi thẻ này!`);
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
    const bonusCoins = 25;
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
    const bonusCoins = 20;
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

  const handleOpenMysteryChest = () => {
    const cost = 40;
    if (progress.coins < cost) return;
    const reward = pickRewardCard(progress.unlockedCardIds);
    const bonusCoins = 10;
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

  const handleFlagQuizWin = () => {
    setProgress((prev) => {
      const next = touchStreak(prev, 0.4);
      return {
        ...next,
        xp: next.xp + 5,
        spendableXp: next.spendableXp + 5,
        coins: next.coins + 5,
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
        spendableXp: updated.spendableXp + gain,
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
        spendableXp: next.spendableXp + gain,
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
        xp: next.xp + 3,
        spendableXp: next.spendableXp + 3,
        coins: next.coins + 2,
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
        spendableXp: next.spendableXp + gain,
        stars: next.stars + (already ? 0 : 1),
        coins: next.coins + (already ? 0 : 15),
        readStoryIds: already ? next.readStoryIds : [...next.readStoryIds, storyId],
      };
    });
    showToast('Tuyệt vời! Bé đã đọc xong truyện (+15 XP)');
  };

  const handlePlacementComplete = (level: number, score: number) => {
    setProgress((prev) => ({
      ...prev,
      placementLevel: level,
      placementScore: score,
      xp: prev.xp + 10,
      spendableXp: prev.spendableXp + 10,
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
    const fresh = createInitialProgress();
    setProgress(fresh);
    showToast('Đã đặt lại tiến độ học.');
  };

  const handleStartQuickLesson = () => {
    const nextLesson =
      ALL_LESSONS.find((l) => !progress.completedLessons[l.id]) ?? ALL_LESSONS[0];
    setActiveLesson(nextLesson);
  };

  const handleUnlock = (remember: boolean) => {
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
    setUnlocked(false);
    try {
      window.localStorage.removeItem('chaobao-unlocked-v1');
      window.sessionStorage.removeItem('chaobao-unlocked-v1');
    } catch {
      // ignore
    }
  };

  if (progress.settings.passcodeEnabled && !unlocked) {
    return (
      <PasscodeGate
        expectedCode={progress.settings.passcode || '2026'}
        childName={progress.settings.childName}
        soundFx={progress.settings.soundFx}
        onUnlock={handleUnlock}
      />
    );
  }

  const isRewardsOpen = rewardsHubTab !== null;
  const isPathView = !isRewardsOpen && tab === 'learn';

  return (
    <div className="app-shell app-shell--winter">
      {/* Unified Dark Winter Top HUD Bar */}
      <header className="winter-topbar">
        <div className="winter-topbar-inner">
          <button
            type="button"
            className="winter-avatar-btn"
            onClick={() => setProfileOpen(true)}
            aria-label={`Mở hồ sơ của ${progress.settings.childName} và cài đặt`}
          >
            <span aria-hidden="true">{AVATAR_EMOJI[progress.settings.avatar]}</span>
          </button>

          <button
            type="button"
            className="winter-hud-metric"
            onClick={() => setRewardsHubTab('shop')}
            aria-label={`XP đổi quà hiện có: ${progress.spendableXp} XP — Mở Gian hàng ảo`}
          >
            <img src="/flags/cn.svg" alt="" className="winter-flag-icon" />
            <span className="winter-hud-val">{progress.spendableXp} XP</span>
          </button>

          <button
            type="button"
            className="winter-hud-metric winter-hud-metric--streak"
            onClick={() => setProfileOpen(true)}
            aria-label={`Chuỗi học tập: ${progress.streakDays} ngày`}
          >
            <Flame size={20} fill="#FF9600" color="#FF5A26" />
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
              {progress.ownedPieceIds.length} mảnh
            </span>
          </button>
        </div>
      </header>

      {/* Main View */}
      <main className={`main-content ${isPathView ? 'main-content--winter' : 'main-content--panel'}`}>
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
            onOpenMysteryChest={handleOpenMysteryChest}
            onBuyCardCoins={handleBuyCardCoins}
            onFlagQuizWin={handleFlagQuizWin}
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
              />
            )}
            {tab === 'review' && (
              <ReviewCenter
                progress={progress}
                onRateCard={handleRateCard}
                onStartQuickLesson={handleStartQuickLesson}
              />
            )}
            {tab === 'discover' && (
              <DiscoverTab progress={progress} onStoryRead={handleStoryRead} />
            )}
          </>
        )}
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
                    setRewardsHubTab('event');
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
                    progress.duplicatePieceCount >= (progress.settings.duplicateThreshold || 5) && (
                      <span className="duo-dock-badge">!</span>
                    )}
                </span>
                <span className="duo-dock-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Full-screen Lesson Player */}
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
      <ProfileModal
        open={profileOpen}
        progress={progress}
        onClose={() => setProfileOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onResetProgress={handleResetProgress}
        onRestoreProgress={(incoming) => {
          setProgress((prev) => {
            const merged = mergeProgress(prev, incoming);
            saveProgress(merged);
            showToast(`Đã khôi phục ${merged.unlockedCardIds.length} thẻ & ${merged.xp} XP!`);
            return merged;
          });
        }}
        onLockNow={handleLockNow}
        onOpenAiTab={() => {
          setRewardsHubTab(null);
          setTab('chao');
        }}
      />

      {/* AI Placement Test Modal */}
      <PlacementTestModal
        open={placementOpen}
        childName={progress.settings.childName}
        speechRate={progress.settings.speechRate}
        onClose={() => setPlacementOpen(false)}
        onComplete={handlePlacementComplete}
      />

      {/* Endless AI Custom Lesson Modal */}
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
              spendableXp: next.spendableXp + xp,
              coins: next.coins + coins,
            };
          });
          showToast(`Hoàn thành bài AI! +${xp} XP & +${coins} Xu vàng!`);
        }}
      />

      {/* HSK 3 Mini Mock Exam Modal */}
      <Hsk3MockModal
        open={hsk3MockOpen}
        childName={progress.settings.childName}
        speechRate={progress.settings.speechRate}
        soundFx={progress.settings.soundFx}
        onClose={() => setHsk3MockOpen(false)}
        onComplete={(xp, coins) => {
          setProgress((prev) => {
            const next = touchStreak(prev, 5);
            return {
              ...next,
              xp: next.xp + xp,
              spendableXp: next.spendableXp + xp,
              coins: next.coins + coins,
            };
          });
          showToast(`Hoàn thành Đề HSK 2–3! +${xp} XP & +${coins} Xu vàng!`);
        }}
      />

      {/* Treasure Chest & Collectible Card Reveal Modal */}
      <ChestRevealModal
        open={chestState.open}
        card={chestState.card}
        bonusCoins={chestState.bonusCoins}
        titleVi={chestState.titleVi}
        childName={progress.settings.childName}
        soundFx={progress.settings.soundFx}
        speechRate={progress.settings.speechRate}
        onClose={() => setChestState((prev) => ({ ...prev, open: false }))}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
