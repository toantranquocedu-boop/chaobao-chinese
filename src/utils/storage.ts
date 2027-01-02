import type { ExamMistakeEntry, UserProgress, UserSettings } from '../types/learning';

export type AccountId = '2026' | '2027';

export const ACCOUNT_IDS: AccountId[] = ['2026', '2027'];

const STORAGE_KEY_2026 = 'chaobao-chinese-progress-v1';
const STORAGE_KEY_2027 = 'chaobao-chinese-progress-2027';
const ACTIVE_ACCOUNT_KEY = 'chaobao-active-account-v1';

export function getStorageKey(accountId: AccountId): string {
  return accountId === '2027' ? STORAGE_KEY_2027 : STORAGE_KEY_2026;
}

export function getActiveAccount(): AccountId {
  if (typeof window === 'undefined') return '2026';
  try {
    const saved = window.localStorage.getItem(ACTIVE_ACCOUNT_KEY);
    return saved === '2027' ? '2027' : '2026';
  } catch {
    return '2026';
  }
}

export function setActiveAccount(accountId: AccountId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_ACCOUNT_KEY, accountId);
  } catch {
    // ignore storage errors
  }
}

export function getDefaultPasscode(accountId: AccountId): string {
  return accountId === '2027' ? 'T2027' : 'KN2026';
}

export function getDefaultChildName(accountId: AccountId): string {
  return accountId === '2027' ? 'Tài khoản 2027' : 'Khôi Nguyên';
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEFAULT_SETTINGS: UserSettings = {
  childName: 'Khôi Nguyên',
  avatar: 'panda',
  showPinyinDefault: true,
  showTranslationDefault: true,
  speechRate: 0.88,
  soundFx: true,
  dailyGoalMin: 15,
  geminiApiKey: '',
  aiVoiceAutoSpeak: true,
  passcodeEnabled: true,
  passcode: 'KN2026',
  lessonsPerPiece: 6,
  activeSeason: 'winter',
  duplicateThreshold: 10,
  targetHskLevel: 5,
};

export function createInitialProgress(accountId: AccountId = '2026'): UserProgress {
  return {
    xp: 40,
    spendableXp: 0,
    stars: 0,
    coins: 40,
    streakDays: 0,
    lastStudyDate: '',
    todayMinutes: 0,
    todayDate: getTodayKey(),
    completedLessons: {},
    srs: {},
    mistakeVocabIds: [],
    chaoCompletedIds: [],
    chaoTurnsCount: 0,
    readStoryIds: [],
    unlockedCardIds: ['panda-hero', 'flag-vn'],
    claimedChestIds: [],
    dailyLessonsCount: 0,
    dailyChaoTurns: 0,
    claimedQuestIds: [],
    ownedPieceIds: ['p-winter-1'],
    duplicatePieceCount: 0,
    claimedDailyMilestones: [],
    claimedSeasonBonusIds: [],
    ownedWearableIds: ['hat-winter-beanie'],
    equippedCostume: { hat: 'hat-winter-beanie' },
    lessonsTowardPiece: 0,
    pityCounter: 0,
    giftHistory: [],
    duplicateCardCounts: {},
    dailySpinDate: getTodayKey(),
    dailySpinCount: 0,
    ownedBackdropIds: ['backdrop-default'],
    equippedBackdropId: 'backdrop-default',
    ownedPetIds: [],
    equippedPetId: undefined,
    ownedFrameIds: ['frame-obsidian'],
    equippedFrameId: 'frame-obsidian',
    ownedTitleIds: ['title-rookie'],
    activeTitleId: 'title-rookie',
    economyV2Applied: true,
    examMistakes: [],
    dailyHsk5Writes: 0,
    dailyHsk5Reads: 0,
    dailySynonymDrills: 0,
    readHsk5Ids: [],
    settings: {
      ...DEFAULT_SETTINGS,
      childName: getDefaultChildName(accountId),
      passcode: getDefaultPasscode(accountId),
    },
  };
}

const KN2026_RESET_FLAG_KEY = 'chaobao-reset-kn2026-v3-20chests';

export function loadProgress(accountId: AccountId = getActiveAccount()): UserProgress {
  if (typeof window === 'undefined') return createInitialProgress(accountId);
  try {
    // One-time full reset strictly for account '2026' (KN2026) with 20 starter treasure chests.
    // Account '2027' (T2027) is strictly untouched.
    if (accountId === '2026' && !window.localStorage.getItem(KN2026_RESET_FLAG_KEY)) {
      window.localStorage.setItem(KN2026_RESET_FLAG_KEY, '1');
      window.localStorage.removeItem('chaobao-dhk-bonus-trains-v1');
      window.localStorage.removeItem('chaobao-dhk-train-skin-v1');
      window.localStorage.removeItem('chaobao-battle-daily-v1-khôi-nguyên');
      window.localStorage.removeItem('chaobao-battle-daily-v1-default');
      const fresh: UserProgress = {
        ...createInitialProgress('2026'),
        xp: 0,
        spendableXp: 0,
        coins: 40,
        starterChests: 20,
      };
      window.localStorage.setItem(getStorageKey('2026'), JSON.stringify(fresh));
      return fresh;
    }

    const raw = window.localStorage.getItem(getStorageKey(accountId));
    if (!raw) return createInitialProgress(accountId);
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const today = getTodayKey();
    const sameDay = parsed.todayDate === today;
    const rawName = parsed.settings?.childName?.trim();
    const fallbackName = getDefaultChildName(accountId);
    // Migrate previous default placeholder "Bé An" to account default
    const childName = !rawName || rawName === 'Bé An' ? fallbackName : rawName;
    const base = createInitialProgress(accountId);
    const rawSpendable =
      typeof parsed.spendableXp === 'number' && parsed.spendableXp > 0
        ? parsed.spendableXp
        : 0;
    const rawCoins = typeof parsed.coins === 'number' ? parsed.coins : base.coins;
    return {
      ...base,
      ...parsed,
      xp: typeof parsed.xp === 'number' ? parsed.xp : base.xp,
      spendableXp: 0,
      coins: rawCoins + rawSpendable,
      todayDate: today,
      todayMinutes: sameDay ? (parsed.todayMinutes ?? 0) : 0,
      completedLessons: parsed.completedLessons ?? {},
      srs: parsed.srs ?? {},
      mistakeVocabIds: Array.isArray(parsed.mistakeVocabIds) ? parsed.mistakeVocabIds : [],
      chaoCompletedIds: Array.isArray(parsed.chaoCompletedIds) ? parsed.chaoCompletedIds : [],
      chaoTurnsCount: parsed.chaoTurnsCount ?? 0,
      readStoryIds: Array.isArray(parsed.readStoryIds) ? parsed.readStoryIds : [],
      unlockedCardIds:
        Array.isArray(parsed.unlockedCardIds) && parsed.unlockedCardIds.length > 0
          ? Array.from(new Set([...parsed.unlockedCardIds, 'flag-vn']))
          : ['panda-hero', 'flag-vn'],
      claimedChestIds: Array.isArray(parsed.claimedChestIds) ? parsed.claimedChestIds : [],
      dailyLessonsCount: sameDay ? (parsed.dailyLessonsCount ?? 0) : 0,
      dailyChaoTurns: sameDay ? (parsed.dailyChaoTurns ?? 0) : 0,
      claimedQuestIds: sameDay && Array.isArray(parsed.claimedQuestIds) ? parsed.claimedQuestIds : [],
      ownedPieceIds: Array.isArray(parsed.ownedPieceIds) ? parsed.ownedPieceIds : base.ownedPieceIds,
      duplicatePieceCount:
        typeof parsed.duplicatePieceCount === 'number' ? parsed.duplicatePieceCount : 0,
      claimedDailyMilestones:
        sameDay && Array.isArray(parsed.claimedDailyMilestones)
          ? parsed.claimedDailyMilestones
          : [],
      claimedSeasonBonusIds: Array.isArray(parsed.claimedSeasonBonusIds)
        ? parsed.claimedSeasonBonusIds
        : [],
      ownedWearableIds: Array.isArray(parsed.ownedWearableIds)
        ? parsed.ownedWearableIds
        : base.ownedWearableIds,
      equippedCostume: parsed.equippedCostume ?? base.equippedCostume,
      lessonsTowardPiece:
        typeof parsed.lessonsTowardPiece === 'number' ? parsed.lessonsTowardPiece : 0,
      pityCounter: typeof parsed.pityCounter === 'number' ? parsed.pityCounter : 0,
      giftHistory: Array.isArray(parsed.giftHistory) ? parsed.giftHistory.slice(0, 40) : [],
      duplicateCardCounts:
        parsed.duplicateCardCounts && typeof parsed.duplicateCardCounts === 'object'
          ? parsed.duplicateCardCounts
          : {},
      dailySpinDate: parsed.dailySpinDate === today ? today : today,
      dailySpinCount: parsed.dailySpinDate === today ? (parsed.dailySpinCount ?? 0) : 0,
      ownedBackdropIds:
        Array.isArray(parsed.ownedBackdropIds) && parsed.ownedBackdropIds.length > 0
          ? Array.from(new Set(['backdrop-default', ...parsed.ownedBackdropIds]))
          : ['backdrop-default'],
      equippedBackdropId: parsed.equippedBackdropId ?? 'backdrop-default',
      ownedPetIds: Array.isArray(parsed.ownedPetIds) ? parsed.ownedPetIds : [],
      equippedPetId: parsed.equippedPetId,
      ownedFrameIds:
        Array.isArray(parsed.ownedFrameIds) && parsed.ownedFrameIds.length > 0
          ? Array.from(new Set(['frame-obsidian', ...parsed.ownedFrameIds]))
          : ['frame-obsidian'],
      equippedFrameId: parsed.equippedFrameId ?? 'frame-obsidian',
      ownedTitleIds:
        Array.isArray(parsed.ownedTitleIds) && parsed.ownedTitleIds.length > 0
          ? Array.from(new Set(['title-rookie', ...parsed.ownedTitleIds]))
          : ['title-rookie'],
      activeTitleId: parsed.activeTitleId ?? 'title-rookie',
      economyV2Applied: true,
      examMistakes: Array.isArray(parsed.examMistakes) ? parsed.examMistakes.slice(0, 60) : [],
      dailyHsk5Writes: sameDay ? (parsed.dailyHsk5Writes ?? 0) : 0,
      dailyHsk5Reads: sameDay ? (parsed.dailyHsk5Reads ?? 0) : 0,
      dailySynonymDrills: sameDay ? (parsed.dailySynonymDrills ?? 0) : 0,
      readHsk5Ids: Array.isArray(parsed.readHsk5Ids) ? parsed.readHsk5Ids : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
        childName,
        lessonsPerPiece:
          !parsed.economyV2Applied && (parsed.settings?.lessonsPerPiece ?? 2) <= 2
            ? 4
            : (parsed.settings?.lessonsPerPiece ?? DEFAULT_SETTINGS.lessonsPerPiece),
        duplicateThreshold:
          !parsed.economyV2Applied && (parsed.settings?.duplicateThreshold ?? 5) <= 5
            ? 8
            : (parsed.settings?.duplicateThreshold ?? DEFAULT_SETTINGS.duplicateThreshold),
        dailyGoalMin:
          !parsed.economyV2Applied && (parsed.settings?.dailyGoalMin ?? 10) < 15
            ? 15
            : (parsed.settings?.dailyGoalMin ?? DEFAULT_SETTINGS.dailyGoalMin),
        targetHskLevel: parsed.settings?.targetHskLevel ?? DEFAULT_SETTINGS.targetHskLevel,
        passcode:
          accountId === '2027' && (!parsed.settings?.passcode || parsed.settings.passcode === '2027')
            ? 'T2027'
            : accountId === '2026' && (!parsed.settings?.passcode || parsed.settings.passcode === '2026')
              ? 'KN2026'
              : (parsed.settings?.passcode || getDefaultPasscode(accountId)),
      },
    };
  } catch {
    return createInitialProgress(accountId);
  }
}

export function saveProgress(progress: UserProgress, accountId: AccountId = getActiveAccount()): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(accountId), JSON.stringify(progress));
  } catch {
    // Storage quota or private mode
  }
}

export function touchStreak(progress: UserProgress, addMinutes = 0): UserProgress {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  let streak = progress.streakDays;
  if (progress.lastStudyDate === today) {
    streak = Math.max(1, streak);
  } else if (progress.lastStudyDate === yesterday) {
    streak += 1;
  } else {
    streak = 1;
  }
  const todayMinutes =
    progress.todayDate === today ? progress.todayMinutes + addMinutes : addMinutes;
  return {
    ...progress,
    streakDays: streak,
    lastStudyDate: today,
    todayDate: today,
    todayMinutes: Math.round(todayMinutes * 10) / 10,
  };
}

export function scheduleSrsReview(
  current: UserProgress,
  vocabId: string,
  quality: 'again' | 'good' | 'easy'
): UserProgress {
  const now = Date.now();
  const prev = current.srs[vocabId] ?? {
    vocabId,
    level: 0,
    nextReviewAt: now,
    seenCount: 0,
    mistakeCount: 0,
    lastReviewedAt: now,
  };

  let nextLevel = prev.level;
  let intervalMs = 1000 * 60 * 10;
  let mistakeCount = prev.mistakeCount;
  let mistakes = [...current.mistakeVocabIds];

  if (quality === 'again') {
    nextLevel = 0;
    intervalMs = 1000 * 60 * 2;
    mistakeCount += 1;
    if (!mistakes.includes(vocabId)) mistakes.push(vocabId);
  } else if (quality === 'good') {
    nextLevel = Math.min(4, prev.level + 1);
    const days = [0.25, 1, 3, 7, 14][nextLevel];
    intervalMs = 1000 * 60 * 60 * 24 * days;
    mistakes = mistakes.filter((id) => id !== vocabId);
  } else {
    nextLevel = Math.min(4, prev.level + 2);
    const days = [1, 3, 7, 14, 30][nextLevel];
    intervalMs = 1000 * 60 * 60 * 24 * days;
    mistakes = mistakes.filter((id) => id !== vocabId);
  }

  return {
    ...current,
    srs: {
      ...current.srs,
      [vocabId]: {
        vocabId,
        level: nextLevel,
        nextReviewAt: now + intervalMs,
        seenCount: prev.seenCount + 1,
        mistakeCount,
        lastReviewedAt: now,
      },
    },
    mistakeVocabIds: mistakes,
  };
}

/**
 * Automatically records an error from HSK 5 synonym drills, mock exams, or reading quizzes,
 * deduplicating by id and linking vocabId into mistakeVocabIds / SRS so ReviewCenter suggests it.
 */
export function recordExamMistake(
  current: UserProgress,
  entry: Omit<ExamMistakeEntry, 'recordedAt' | 'count'>
): UserProgress {
  const now = Date.now();
  const prevList = current.examMistakes ?? [];
  const existingIdx = prevList.findIndex((m) => m.id === entry.id);
  let nextList: ExamMistakeEntry[];
  if (existingIdx >= 0) {
    const prev = prevList[existingIdx];
    const updated: ExamMistakeEntry = {
      ...prev,
      ...entry,
      recordedAt: now,
      count: prev.count + 1,
    };
    nextList = [updated, ...prevList.filter((_, i) => i !== existingIdx)].slice(0, 60);
  } else {
    nextList = [{ ...entry, recordedAt: now, count: 1 }, ...prevList].slice(0, 60);
  }

  let next: UserProgress = { ...current, examMistakes: nextList };
  if (entry.vocabId) {
    next = scheduleSrsReview(next, entry.vocabId, 'again');
  }
  return next;
}

export function resolveExamMistake(current: UserProgress, mistakeId: string): UserProgress {
  const prevList = current.examMistakes ?? [];
  const target = prevList.find((m) => m.id === mistakeId);
  const nextList = prevList.filter((m) => m.id !== mistakeId);
  let next: UserProgress = { ...current, examMistakes: nextList };
  if (target?.vocabId) {
    next = scheduleSrsReview(next, target.vocabId, 'good');
  }
  return next;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
  const bin = atob(b64 + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeProgressSyncCode(
  progress: UserProgress,
  accountId: AccountId = '2026'
): string {
  const payload = {
    accountId,
    data: {
      ...progress,
      settings: {
        ...progress.settings,
        geminiApiKey: '', // Never put local API key inside shareable sync code/URL
      },
    },
  };
  return 'CB2:' + toBase64Url(JSON.stringify(payload));
}

export interface DecodedSyncPayload {
  accountId: AccountId;
  progress: UserProgress;
}

export function decodeProgressSyncCode(raw: string): DecodedSyncPayload | null {
  try {
    let token = raw.trim();
    if (!token) return null;
    const hashIdx = token.indexOf('#sync=');
    if (hashIdx !== -1) {
      token = decodeURIComponent(token.slice(hashIdx + 6).split('&')[0]);
    }
    let isV2 = false;
    if (token.startsWith('CB2:')) {
      token = token.slice(4);
      isV2 = true;
    } else if (token.startsWith('CB1:')) {
      token = token.slice(4);
    }
    const jsonText = token.startsWith('{') ? token : fromBase64Url(token);
    const outer = JSON.parse(jsonText) as { accountId?: string; data?: Partial<UserProgress> } & Partial<UserProgress>;
    let accountId: AccountId = '2026';
    let parsed: Partial<UserProgress>;
    if ((isV2 || outer.data) && outer.data && typeof outer.data === 'object') {
      accountId = outer.accountId === '2027' ? '2027' : '2026';
      parsed = outer.data;
    } else {
      accountId = outer.accountId === '2027' ? '2027' : '2026';
      parsed = outer;
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.unlockedCardIds)) {
      return null;
    }
    const base = createInitialProgress(accountId);
    const progress: UserProgress = {
      ...base,
      ...parsed,
      spendableXp: 0,
      coins:
        (typeof parsed.coins === 'number' ? parsed.coins : base.coins) +
        (typeof parsed.spendableXp === 'number' && parsed.spendableXp > 0 ? parsed.spendableXp : 0),
      completedLessons: parsed.completedLessons ?? {},
      srs: parsed.srs ?? {},
      mistakeVocabIds: Array.isArray(parsed.mistakeVocabIds) ? parsed.mistakeVocabIds : [],
      chaoCompletedIds: Array.isArray(parsed.chaoCompletedIds) ? parsed.chaoCompletedIds : [],
      readStoryIds: Array.isArray(parsed.readStoryIds) ? parsed.readStoryIds : [],
      unlockedCardIds: Array.from(new Set([...parsed.unlockedCardIds, 'flag-vn', 'panda-hero'])),
      claimedChestIds: Array.isArray(parsed.claimedChestIds) ? parsed.claimedChestIds : [],
      dailyLessonsCount: parsed.dailyLessonsCount ?? 0,
      dailyChaoTurns: parsed.dailyChaoTurns ?? 0,
      claimedQuestIds: Array.isArray(parsed.claimedQuestIds) ? parsed.claimedQuestIds : [],
      ownedPieceIds: Array.isArray(parsed.ownedPieceIds) ? parsed.ownedPieceIds : base.ownedPieceIds,
      duplicatePieceCount:
        typeof parsed.duplicatePieceCount === 'number' ? parsed.duplicatePieceCount : 0,
      claimedDailyMilestones: Array.isArray(parsed.claimedDailyMilestones)
        ? parsed.claimedDailyMilestones
        : [],
      claimedSeasonBonusIds: Array.isArray(parsed.claimedSeasonBonusIds)
        ? parsed.claimedSeasonBonusIds
        : [],
      ownedWearableIds: Array.isArray(parsed.ownedWearableIds)
        ? parsed.ownedWearableIds
        : base.ownedWearableIds,
      equippedCostume: parsed.equippedCostume ?? base.equippedCostume,
      lessonsTowardPiece:
        typeof parsed.lessonsTowardPiece === 'number' ? parsed.lessonsTowardPiece : 0,
      settings: {
        ...base.settings,
        ...(parsed.settings ?? {}),
      },
    };
    return { accountId, progress };
  } catch {
    return null;
  }
}

export function mergeProgress(current: UserProgress, incoming: UserProgress): UserProgress {
  const mergedLessons: UserProgress['completedLessons'] = { ...current.completedLessons };
  for (const [id, rec] of Object.entries(incoming.completedLessons)) {
    const prev = mergedLessons[id];
    mergedLessons[id] = prev
      ? {
          score: Math.max(prev.score, rec.score),
          stars: Math.max(prev.stars, rec.stars),
          completedAt: Math.max(prev.completedAt, rec.completedAt),
        }
      : rec;
  }

  const mergedSrs: UserProgress['srs'] = { ...current.srs };
  for (const [id, rec] of Object.entries(incoming.srs)) {
    const prev = mergedSrs[id];
    mergedSrs[id] = !prev || rec.lastReviewedAt >= prev.lastReviewedAt ? rec : prev;
  }

  return {
    ...current,
    xp: Math.max(current.xp, incoming.xp),
    spendableXp: 0,
    stars: Math.max(current.stars, incoming.stars),
    coins: Math.max(current.coins, incoming.coins),
    streakDays: Math.max(current.streakDays, incoming.streakDays),
    lastStudyDate:
      current.lastStudyDate >= incoming.lastStudyDate ? current.lastStudyDate : incoming.lastStudyDate,
    todayDate: getTodayKey(),
    todayMinutes: Math.max(current.todayMinutes, incoming.todayMinutes),
    dailyLessonsCount: Math.max(current.dailyLessonsCount ?? 0, incoming.dailyLessonsCount ?? 0),
    dailyChaoTurns: Math.max(current.dailyChaoTurns ?? 0, incoming.dailyChaoTurns ?? 0),
    claimedQuestIds: Array.from(new Set([...(current.claimedQuestIds ?? []), ...(incoming.claimedQuestIds ?? [])])),
    ownedPieceIds: Array.from(new Set([...current.ownedPieceIds, ...incoming.ownedPieceIds])),
    duplicatePieceCount: Math.max(current.duplicatePieceCount, incoming.duplicatePieceCount),
    claimedDailyMilestones: Array.from(
      new Set([...current.claimedDailyMilestones, ...incoming.claimedDailyMilestones])
    ),
    claimedSeasonBonusIds: Array.from(
      new Set([...current.claimedSeasonBonusIds, ...incoming.claimedSeasonBonusIds])
    ),
    ownedWearableIds: Array.from(
      new Set([...current.ownedWearableIds, ...incoming.ownedWearableIds])
    ),
    equippedCostume: { ...current.equippedCostume, ...incoming.equippedCostume },
    lessonsTowardPiece: Math.max(current.lessonsTowardPiece, incoming.lessonsTowardPiece),
    pityCounter: Math.max(current.pityCounter ?? 0, incoming.pityCounter ?? 0),
    giftHistory: [...(current.giftHistory ?? []), ...(incoming.giftHistory ?? [])]
      .sort((a, b) => b.at - a.at)
      .filter((item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx)
      .slice(0, 40),
    duplicateCardCounts: { ...(current.duplicateCardCounts ?? {}), ...(incoming.duplicateCardCounts ?? {}) },
    ownedBackdropIds: Array.from(
      new Set(['backdrop-default', ...(current.ownedBackdropIds ?? []), ...(incoming.ownedBackdropIds ?? [])])
    ),
    equippedBackdropId: incoming.equippedBackdropId ?? current.equippedBackdropId ?? 'backdrop-default',
    ownedPetIds: Array.from(new Set([...(current.ownedPetIds ?? []), ...(incoming.ownedPetIds ?? [])])),
    equippedPetId: incoming.equippedPetId ?? current.equippedPetId,
    ownedFrameIds: Array.from(
      new Set(['frame-obsidian', ...(current.ownedFrameIds ?? []), ...(incoming.ownedFrameIds ?? [])])
    ),
    equippedFrameId: incoming.equippedFrameId ?? current.equippedFrameId ?? 'frame-obsidian',
    ownedTitleIds: Array.from(
      new Set(['title-rookie', ...(current.ownedTitleIds ?? []), ...(incoming.ownedTitleIds ?? [])])
    ),
    activeTitleId: incoming.activeTitleId ?? current.activeTitleId ?? 'title-rookie',
    completedLessons: mergedLessons,
    srs: mergedSrs,
    mistakeVocabIds: Array.from(new Set([...current.mistakeVocabIds, ...incoming.mistakeVocabIds])),
    chaoCompletedIds: Array.from(new Set([...current.chaoCompletedIds, ...incoming.chaoCompletedIds])),
    chaoTurnsCount: Math.max(current.chaoTurnsCount, incoming.chaoTurnsCount),
    readStoryIds: Array.from(new Set([...current.readStoryIds, ...incoming.readStoryIds])),
    unlockedCardIds: Array.from(new Set([...current.unlockedCardIds, ...incoming.unlockedCardIds])),
    claimedChestIds: Array.from(new Set([...current.claimedChestIds, ...incoming.claimedChestIds])),
    placementLevel: incoming.placementLevel ?? current.placementLevel,
    placementScore: Math.max(current.placementScore ?? 0, incoming.placementScore ?? 0) || undefined,
    examMistakes: [...(current.examMistakes ?? []), ...(incoming.examMistakes ?? [])]
      .sort((a, b) => b.recordedAt - a.recordedAt)
      .filter((item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx)
      .slice(0, 60),
    readHsk5Ids: Array.from(new Set([...(current.readHsk5Ids ?? []), ...(incoming.readHsk5Ids ?? [])])),
    settings: {
      ...current.settings,
      ...incoming.settings,
      geminiApiKey: current.settings.geminiApiKey || incoming.settings.geminiApiKey || '',
    },
  };
}
