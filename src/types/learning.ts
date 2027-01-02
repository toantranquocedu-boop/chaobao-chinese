export type TabId = 'learn' | 'pinyin' | 'chao' | 'duhoaky' | 'review' | 'discover';

export type AvatarId = 'panda' | 'fox' | 'cat' | 'dragon';

export type LessonKind = 'dialogue' | 'vocab' | 'practice' | 'boss';

export interface VocabItem {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  emoji: string;
  tip: string;
  exampleHanzi: string;
  examplePinyin: string;
  exampleMeaning: string;
  category?: string;
}

export interface DialogueLine {
  speaker: string;
  role: 'chao' | 'kid' | 'mom' | 'teacher' | 'friend';
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export interface GrammarBite {
  title: string;
  pattern: string;
  explanation: string;
  examples: {
    hanzi: string;
    pinyin: string;
    meaning: string;
  }[];
}

export type Exercise =
  | {
      id: string;
      type: 'listen-mcq';
      promptVi: string;
      audioHanzi: string;
      audioPinyin: string;
      options: { hanzi: string; pinyin: string; meaning: string; emoji?: string }[];
      correctIndex: number;
    }
  | {
      id: string;
      type: 'read-match';
      promptVi: string;
      hanzi: string;
      pinyin: string;
      options: { label: string; sub?: string; emoji?: string }[];
      correctIndex: number;
    }
  | {
      id: string;
      type: 'word-order';
      promptVi: string;
      meaningVi: string;
      targetHanzi: string;
      targetPinyin: string;
      tokens: string[];
      distractors?: string[];
    }
  | {
      id: string;
      type: 'speak';
      promptVi: string;
      hanzi: string;
      pinyin: string;
      meaning: string;
    }
  | {
      id: string;
      type: 'write';
      promptVi: string;
      char: string;
      pinyin: string;
      meaning: string;
      hint: string;
    }
  | {
      id: string;
      type: 'fill-blank';
      promptVi: string;
      sentenceBefore: string;
      sentenceAfter: string;
      sentencePinyin: string;
      sentenceMeaning: string;
      options: { hanzi: string; pinyin: string; meaning: string }[];
      correctIndex: number;
      explanationVi: string;
    }
  | {
      id: string;
      type: 'match-pairs';
      promptVi: string;
      pairs: { id: string; hanzi: string; pinyin: string; meaning: string }[];
    };

export interface LessonData {
  id: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  kind: LessonKind;
  durationMin: number;
  xpReward: number;
  dialogue?: DialogueLine[];
  vocabIds: string[];
  grammar?: GrammarBite;
  exercises: Exercise[];
}

export interface UnitData {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  order: number;
  title: string;
  hanziTitle: string;
  pinyinTitle: string;
  description: string;
  emoji: string;
  color: string;
  colorDark: string;
  lessons: LessonData[];
}

export interface SrsEntry {
  vocabId: string;
  level: number; // 0 = learning, 1..4 = familiar -> mastered
  nextReviewAt: number; // epoch ms
  seenCount: number;
  mistakeCount: number;
  lastReviewedAt: number;
}

export type SeasonId = 'winter' | 'tet' | 'midautumn' | 'summer';

export type WearableSlot = 'hat' | 'outfit' | 'bottom' | 'accessory';

export interface EquippedCostume {
  hat?: string;
  outfit?: string;
  bottom?: string;
  accessory?: string;
}

export interface UserSettings {
  childName: string;
  avatar: AvatarId;
  showPinyinDefault: boolean;
  showTranslationDefault: boolean;
  speechRate: number; // 0.7 | 0.88 | 1.0
  soundFx: boolean;
  dailyGoalMin: 5 | 10 | 15 | 20;
  geminiApiKey: string; // Optional user-supplied Gemini API key stored locally only
  aiVoiceAutoSpeak: boolean;
  passcodeEnabled: boolean;
  passcode: string;
  lessonsPerPiece: 2 | 3 | 4 | 5 | 6 | 8;
  activeSeason: SeasonId;
  duplicateThreshold: 5 | 8 | 10 | 12;
  targetHskLevel?: 1 | 2 | 3 | 4 | 5;
}

export interface ExamMistakeEntry {
  id: string;
  source: 'hsk5-synonym' | 'hsk5-mock' | 'hsk5-reading' | 'hsk5-dictation' | 'hsk3-mock';
  prompt: string;
  hanzi?: string;
  pinyin?: string;
  wrongChoice: string;
  correctChoice: string;
  explainVi: string;
  vocabId?: string;
  recordedAt: number;
  count: number;
}

export interface GiftHistoryEntry {
  id: string;
  at: number; // epoch ms
  source: string; // e.g., 'Rương Rồng Vàng', 'Vòng quay Xu', 'Đổi đồ trùng'
  itemName: string;
  detail?: string;
  rarity: 'R' | 'SR' | 'SSR';
  kind: 'wearable' | 'outfit-set' | 'card' | 'piece' | 'coins' | 'backdrop' | 'pet' | 'frame' | 'title' | 'xp' | 'pity' | 'recycle';
}

export interface UserProgress {
  xp: number;
  spendableXp: number;
  stars: number;
  coins: number;
  streakDays: number;
  lastStudyDate: string; // YYYY-MM-DD
  todayMinutes: number;
  todayDate: string; // YYYY-MM-DD
  completedLessons: Record<string, { score: number; stars: number; completedAt: number }>;
  srs: Record<string, SrsEntry>;
  mistakeVocabIds: string[];
  chaoCompletedIds: string[];
  chaoTurnsCount: number;
  placementLevel?: number; // 0 | 1 | 2
  placementScore?: number;
  readStoryIds: string[];
  unlockedCardIds: string[];
  claimedChestIds: string[];
  dailyLessonsCount?: number;
  dailyChaoTurns?: number;
  claimedQuestIds?: string[];
  ownedPieceIds: string[];
  duplicatePieceCount: number;
  duplicateCardCounts?: Record<string, number>;
  claimedDailyMilestones: number[];
  claimedSeasonBonusIds: string[];
  ownedWearableIds: string[];
  equippedCostume: EquippedCostume;
  lessonsTowardPiece: number;
  // Enhanced Boutique & Economy fields
  pityCounter?: number; // 0..4 (guaranteed SSR on 5th box)
  giftHistory?: GiftHistoryEntry[];
  dailySpinDate?: string;
  dailySpinCount?: number;
  ownedBackdropIds?: string[];
  equippedBackdropId?: string;
  ownedPetIds?: string[];
  equippedPetId?: string;
  ownedFrameIds?: string[];
  equippedFrameId?: string;
  ownedTitleIds?: string[];
  activeTitleId?: string;
  economyV2Applied?: boolean;
  starterChests?: number;
  // Smart Exam Mistake Review & HSK 5 Writing/Reading daily tracking
  examMistakes?: ExamMistakeEntry[];
  dailyHsk5Writes?: number;
  dailyHsk5Reads?: number;
  dailySynonymDrills?: number;
  readHsk5Ids?: string[];
  // Du Hoa Ky railway mini-game passport stamps, mistakes & personal high-score board
  duHoaKyStamps?: Record<string, { bestPct: number; tiers: string[]; stampedAt: number }>;
  travelClaimedChests?: string[];
  duHoaKyHighScores?: Record<string, {
    bestPoints: number;
    bestPct: number;
    bestCombo: number;
    bestRank: 'S' | 'A' | 'B' | 'C';
    runs: { points: number; pct: number; combo: number; tier: string; at: number }[];
  }>;
  duHoaKyMistakes?: {
    id: string;
    stationId: string;
    stationName: string;
    prompt: string;
    hanzi?: string;
    pinyin?: string;
    answer: string;
    wrongCount: number;
    lastMissedAt: number;
  }[];
  settings: UserSettings;
}

export interface ChaoOption {
  hanzi: string;
  pinyin: string;
  meaning: string;
  chaoReplyHanzi: string;
  chaoReplyPinyin: string;
  chaoReplyMeaning: string;
}

export interface ChaoStep {
  id: string;
  chaoHanzi: string;
  chaoPinyin: string;
  chaoMeaning: string;
  hintVi: string;
  options: ChaoOption[];
}

export interface ChaoScenario {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  levelLabel: string;
  introHanzi: string;
  introPinyin: string;
  introMeaning: string;
  steps: ChaoStep[];
}

export interface SpeechMatchResult {
  score: number; // 0..100
  transcript: string;
  chars: { char: string; matched: boolean }[];
}

export type ChaoTutorMode = 'chat' | 'reflex' | 'grammar' | 'translate' | 'story';

export interface ChaoWordToken {
  hanzi: string;
  pinyin: string;
  meaning: string;
  vocabId?: string;
  tip?: string;
}

export interface ChaoGrammarIssue {
  wrong: string;
  right: string;
  reasonVi: string;
  category?: 'grammar' | 'word-order' | 'vocab' | 'measure' | 'natural';
}

export interface ChaoAiAnalysis {
  score: number; // 0..100
  praise: string;
  originalHanzi?: string;
  betterHanzi?: string;
  betterPinyin?: string;
  tipVi?: string;
  grammarPattern?: string;
  issues?: ChaoGrammarIssue[];
  hsk5UpgradeHanzi?: string;
  hsk5UpgradePinyin?: string;
  hsk5NoteVi?: string;
  subScores?: {
    grammar: number; // 0..100
    vocab: number; // 0..100
    natural: number; // 0..100
  };
}

export interface ChaoAiReply {
  hanzi: string;
  pinyin: string;
  meaning: string;
  feedbackVi?: string;
  analysis?: ChaoAiAnalysis;
  wordBreakdown?: ChaoWordToken[];
  mode?: ChaoTutorMode;
  modelUsed?: string;
  source: 'gemini' | 'builtin';
  suggestions: { hanzi: string; pinyin: string; meaning: string }[];
}

export interface StoryData {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  levelLabel: string;
  level?: 1 | 2 | 3;
  color: string;
  lines: {
    speaker: string;
    role: DialogueLine['role'];
    hanzi: string;
    pinyin: string;
    meaning: string;
  }[];
  vocabHints?: {
    hanzi: string;
    pinyin: string;
    meaning: string;
    vocabId?: string;
  }[];
  quiz?: {
    promptVi: string;
    options: string[];
    correctIndex: number;
    explainVi: string;
  }[];
  moralVi: string;
}

export interface PictographItem {
  char: string;
  pinyin: string;
  meaning: string;
  emoji: string;
  storyVi: string;
  svgDrawing: string;
  color: string;
}

export interface DailyPhraseItem {
  hanzi: string;
  pinyin: string;
  meaning: string;
  situation: string;
  emoji: string;
}
