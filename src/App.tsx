import { useEffect, useMemo, useState } from 'react';
import {
  AudioLines,
  BookOpen,
  Coins,
  Compass,
  Flame,
  Layers,
  MessageCircleHeart,
  Star,
} from 'lucide-react';
import { AiLessonModal } from './components/AiLessonModal';
import { CardAlbum } from './components/CardAlbum';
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
import { ALL_LESSONS } from './data/curriculum';
import { REWARD_CARD_MAP, REWARD_CARDS } from './data/rewardCards';
import type { RewardCardData } from './data/rewardCards';
import type { LessonData, TabId, UserProgress, UserSettings } from './types/learning';
import {
  createInitialProgress,
  decodeProgressSyncCode,
  loadProgress,
  mergeProgress,
  saveProgress,
  scheduleSrsReview,
  touchStreak,
} from './utils/storage';

const NAV_ITEMS: { id: TabId; label: string; icon: typeof BookOpen }[] = [
  { id: 'learn', label: 'Lộ trình', icon: BookOpen },
  { id: 'pinyin', label: 'Pinyin', icon: AudioLines },
  { id: 'chao', label: 'AI Chao', icon: MessageCircleHeart },
  { id: 'review', label: 'Ôn tập', icon: Layers },
  { id: 'discover', label: 'Tri thức', icon: Compass },
];

export function App() {
  const [tab, setTab] = useState<TabId>('learn');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeLesson, setActiveLesson] = useState<LessonData | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [aiLessonOpen, setAiLessonOpen] = useState(false);
  const [hsk3MockOpen, setHsk3MockOpen] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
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
    }, 2600);
  };

  const dueCount = useMemo(() => {
    const now = Date.now();
    return Object.values(progress.srs).filter((e) => e.nextReviewAt <= now).length;
  }, [progress.srs]);

  const handleLessonFinish = (res: {
    lessonId: string;
    score: number;
    stars: number;
    xp: number;
    minutes: number;
    practicedVocabIds: string[];
    mistakeVocabIds: string[];
  }) => {
    setProgress((prev) => {
      let next = touchStreak(prev, res.minutes);
      const oldRec = next.completedLessons[res.lessonId];
      const earnedStars = oldRec ? Math.max(0, res.stars - oldRec.stars) : res.stars;
      const bonusCoins = res.stars === 3 ? 25 : 15;
      next = {
        ...next,
        xp: next.xp + res.xp,
        stars: next.stars + earnedStars,
        coins: next.coins + bonusCoins,
        dailyLessonsCount: (next.dailyLessonsCount ?? 0) + 1,
        completedLessons: {
          ...next.completedLessons,
          [res.lessonId]: {
            score: Math.max(oldRec?.score ?? 0, res.score),
            stars: Math.max(oldRec?.stars ?? 0, res.stars),
            completedAt: Date.now(),
          },
        },
      };

      res.practicedVocabIds.forEach((vocabId) => {
        const isMistake = res.mistakeVocabIds.includes(vocabId);
        next = scheduleSrsReview(next, vocabId, isMistake ? 'again' : 'good');
      });
      return next;
    });

    setActiveLesson(null);
    const earned = res.stars === 3 ? 25 : 15;
    showToast(`Hoàn thành! +${res.xp} XP & +${earned} Xu vàng!`);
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

  const handleBuyCard = (card: RewardCardData) => {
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
        coins: next.coins + 5,
      };
    });
  };

  const handleRateCard = (vocabId: string, quality: 'again' | 'good' | 'easy') => {
    setProgress((prev) => {
      const updated = touchStreak(scheduleSrsReview(prev, vocabId, quality), 0.3);
      return {
        ...updated,
        xp: updated.xp + (quality === 'again' ? 1 : 3),
      };
    });
  };

  const handleCompleteScenario = (scenarioId: string) => {
    setProgress((prev) => {
      const next = touchStreak(prev, 2);
      const already = next.chaoCompletedIds.includes(scenarioId);
      return {
        ...next,
        xp: next.xp + (already ? 5 : 20),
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
      return { ...next, xp: next.xp + xp };
    });
  };

  const handleAiTurn = () => {
    setProgress((prev) => {
      const next = touchStreak(prev, 0.4);
      return {
        ...next,
        xp: next.xp + 3,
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
      return {
        ...next,
        xp: next.xp + (already ? 0 : 15),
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

  return (
    <div className="app-shell">
      {/* Desktop Left Rail */}
      <aside className="side-rail" aria-label="Điều hướng chính">
        <div className="rail-brand">
          <div className="brand-mark">
            <div className="brand-badge" aria-hidden="true">
              超
            </div>
            <div>
              <div className="brand-title">ChaoBao</div>
              <div className="brand-sub">Bé Học Tiếng Trung</div>
            </div>
          </div>
        </div>

        <nav className="rail-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className="rail-nav-btn"
                aria-current={tab === item.id && !albumOpen ? 'page' : undefined}
                onClick={() => {
                  setAlbumOpen(false);
                  setTab(item.id);
                }}
              >
                <Icon size={21} />
                <span>{item.label}</span>
                {item.id === 'review' && dueCount > 0 && (
                  <span className="rail-badge">{dueCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="rail-footer">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <div className="stat-pill stat-pill--streak" style={{ flex: 1, justifyContent: 'center' }}>
              <Flame size={14} /> {progress.streakDays}
            </div>
            <div className="stat-pill stat-pill--coin" style={{ flex: 1, justifyContent: 'center' }}>
              <Coins size={14} /> {progress.coins}
            </div>
            <div className="stat-pill stat-pill--star" style={{ flex: 1, justifyContent: 'center' }}>
              <Star size={14} fill="currentColor" /> {progress.stars}
            </div>
          </div>

          <button
            type="button"
            className="rail-profile-card"
            onClick={() => setProfileOpen(true)}
          >
            <span style={{ fontSize: '1.65rem' }}>{AVATAR_EMOJI[progress.settings.avatar]}</span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                {progress.settings.childName}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.78)', fontWeight: 600 }}>
                {progress.xp} XP · Cài đặt
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="mobile-topbar">
        <div className="brand-mark">
          <div className="brand-badge" style={{ width: 34, height: 34, fontSize: '1rem' }} aria-hidden="true">
            超
          </div>
          <div className="brand-title">ChaoBao</div>
        </div>

        <div className="stat-pills">
          <span className="stat-pill stat-pill--coin">
            <Coins size={14} /> {progress.coins}
          </span>
          <span className="stat-pill stat-pill--streak">
            <Flame size={14} /> {progress.streakDays}
          </span>
          <span className="stat-pill stat-pill--star">
            <Star size={14} fill="currentColor" /> {progress.stars}
          </span>
          <button
            type="button"
            className="avatar-btn"
            onClick={() => setProfileOpen(true)}
            aria-label="Mở hồ sơ và góc phụ huynh"
          >
            {AVATAR_EMOJI[progress.settings.avatar]}
          </button>
        </div>
      </header>

      {/* Main View */}
      <main className="main-content">
        {albumOpen ? (
          <CardAlbum
            progress={progress}
            onOpenMysteryChest={handleOpenMysteryChest}
            onBuyCard={handleBuyCard}
            onFlagQuizWin={handleFlagQuizWin}
            onBack={() => setAlbumOpen(false)}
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
                onOpenAlbum={() => setAlbumOpen(true)}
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

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottomnav" aria-label="Menu chính trên điện thoại">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className="mobile-nav-btn"
              aria-current={tab === item.id && !albumOpen ? 'page' : undefined}
              onClick={() => {
                setAlbumOpen(false);
                setTab(item.id);
              }}
            >
              <Icon size={22} />
              <span>{item.label}</span>
              {item.id === 'review' && dueCount > 0 && (
                <span className="nav-badge">{dueCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Full-screen Lesson Player */}
      {activeLesson && (
        <LessonPlayer
          lesson={activeLesson}
          settings={progress.settings}
          onFinish={handleLessonFinish}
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
          setAlbumOpen(false);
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
            return { ...next, xp: next.xp + xp, coins: next.coins + coins };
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
            return { ...next, xp: next.xp + xp, coins: next.coins + coins };
          });
          showToast(`Hoàn thành Đề HSK 3! +${xp} XP & +${coins} Xu vàng!`);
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
