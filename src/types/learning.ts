export type TabId = 'learn' | 'pinyin' | 'chao' | 'review' | 'discover';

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
  lessonsPerPiece: 1 | 2 | 3 | 4;
  activeSeason: SeasonId;
  duplicateThreshold: 3 | 5 | 8;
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
  claimedDailyMilestones: number[];
  claimedSeasonBonusIds: string[];
  ownedWearableIds: string[];
  equippedCostume: EquippedCostume;
  lessonsTowardPiece: number;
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

export interface ChaoAiAnalysis {
  score: number; // 0..100
  praise: string;
  betterHanzi?: string;
  betterPinyin?: string;
  tipVi?: string;
}

export interface ChaoAiReply {
  hanzi: string;
  pinyin: string;
  meaning: string;
  feedbackVi?: string;
  analysis?: ChaoAiAnalysis;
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
  color: string;
  lines: {
    speaker: string;
    role: DialogueLine['role'];
    hanzi: string;
    pinyin: string;
    meaning: string;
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
