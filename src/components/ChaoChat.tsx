import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  MessageSquare,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { CHAO_SCENARIOS } from '../data/chaoScenarios';
import type {
  ChaoAiAnalysis,
  ChaoOption,
  ChaoScenario,
  ChaoTutorMode,
  ChaoWordToken,
  UserProgress,
  UserSettings,
} from '../types/learning';
import {
  askChaoAi,
  checkServerGeminiStatus,
  clearChaoHistory,
  extractWordBreakdown,
  getCachedServerGeminiReady,
  loadChaoHistory,
  MODE_META,
  saveChaoHistory,
  testGeminiApiKey,
} from '../utils/chaoAi';
import type { StoredChaoMessage } from '../utils/chaoAi';
import {
  playChime,
  speakChinese,
  speakPraiseThenChinese,
  speakTutorSequence,
  speakVietnamese,
  stopSpeaking,
  unlockSpeech,
} from '../utils/audio';
import type { SpeechSegment } from '../utils/audio';
import { scorePronunciation, startChineseListening } from '../utils/speech';
import { ChaoAnalysisCard } from './ChaoAnalysisCard';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';

interface ChaoChatProps {
  progress: UserProgress;
  onCompleteScenario: (scenarioId: string) => void;
  onAiTurn: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onSaveWordToReview?: (vocabId: string, hanzi: string) => void;
}

type StudioTab = ChaoTutorMode | 'call' | 'roleplay';
type HskTarget = 'HSK 1–2' | 'HSK 3' | 'HSK 4–5' | 'Giao tiếp + HSK 5';

const BALANCED_PRESETS: Record<
  'daily' | 'hsk5',
  { label: string; hanzi: string; pinyin: string; meaning: string }[]
> = {
  daily: [
    {
      label: 'Thử lỗi 比 + 很',
      hanzi: '飞机比火车很快。',
      pinyin: 'Fēijī bǐ huǒchē hěn kuài.',
      meaning: 'Chao sẽ sửa lỗi dùng 很 trong câu 比',
    },
    {
      label: 'Thử lỗi từ hỏi + 吗',
      hanzi: '你周末想去哪里吗？',
      pinyin: 'Nǐ zhōumò xiǎng qù nǎlǐ ma?',
      meaning: 'Soi lỗi thừa trợ từ 吗 cuối câu hỏi',
    },
    {
      label: 'Giao tiếp với bạn',
      hanzi: '今天我有开心，因为天气很好。',
      pinyin: 'Jīntiān wǒ yǒu kāixīn, yīnwèi tiānqì hěn hǎo.',
      meaning: 'Thử lỗi dịch sát “có vui” thành 有开心',
    },
    {
      label: 'Luyện bổ ngữ 得',
      hanzi: '她说中文说得非常流利。',
      pinyin: 'Tā shuō Zhōngwén shuō de fēicháng liúlì.',
      meaning: 'Kiểm tra mẫu động từ + 得 + trạng thái',
    },
  ],
  hsk5: [
    {
      label: 'Nâng cấp 因为…所以…',
      hanzi: '因为我坚持每天练习，所以我进步很快。',
      pinyin: 'Yīnwèi wǒ jiānchí měitiān liànxí, suǒyǐ wǒ jìnbù hěn kuài.',
      meaning: 'Gợi ý chuyển sang 由于…因此…',
    },
    {
      label: 'Cấu trúc 不仅…而且…',
      hanzi: '学习中文不仅能了解文化，而且能交到更多朋友。',
      pinyin: 'Xuéxí Zhōngwén bùjǐn néng liǎojiě wénhuà, érqiě néng jiāodào gèng duō péngyou.',
      meaning: 'Mẫu câu cộng điểm cao khi thi nói HSK 5',
    },
    {
      label: 'Bày tỏ quan điểm',
      hanzi: '虽然网上学习很方便，但是我还是喜欢和老师面对面交流。',
      pinyin: 'Suīrán wǎngshàng xuéxí hěn fāngbiàn, dànshì wǒ háishi xǐhuan hé lǎoshī miànduìmiàn jiāoliú.',
      meaning: 'Nâng cấp 虽然…但是… lên 尽管…然而…',
    },
    {
      label: 'Sở thích & mục tiêu',
      hanzi: '我喜欢阅读历史故事。',
      pinyin: 'Wǒ xǐhuan yuèdú lìshǐ gùshi.',
      meaning: 'Chao gợi ý viết lại phong cách HSK 5',
    },
  ],
};

const STUDY_MODES: ChaoTutorMode[] = ['chat', 'reflex', 'grammar', 'translate', 'story'];
const SPEED_OPTIONS = [
  { label: '0.75x', value: 0.75 },
  { label: '0.9x', value: 0.9 },
  { label: '1.0x', value: 1.0 },
];

interface SpeechRecognitionLangSession {
  stop: () => void;
}

function listenWithLang(
  lang: 'zh-CN' | 'vi-VN',
  callbacks: {
    onInterim?: (text: string) => void;
    onResult: (text: string) => void;
    onError: (msg: string, code?: string) => void;
    onEnd: () => void;
  }
): SpeechRecognitionLangSession | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult:
        | ((e: {
            resultIndex?: number;
            results: ArrayLike<{ isFinal?: boolean; [j: number]: { transcript: string } }>;
          }) => void)
        | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
    webkitSpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult:
        | ((e: {
            resultIndex?: number;
            results: ArrayLike<{ isFinal?: boolean; [j: number]: { transcript: string } }>;
          }) => void)
        | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) {
    callbacks.onError(
      'Trình duyệt chưa hỗ trợ Micro trực tiếp. Anh có thể gõ tin nhắn hoặc mở bằng Chrome/Edge nhé!',
      'unsupported'
    );
    return null;
  }
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  let finalSent = false;
  let lastInterim = '';

  rec.onresult = (e) => {
    let interimText = '';
    let finalText = '';
    for (let i = 0; i < e.results.length; i += 1) {
      const res = e.results[i];
      const txt = res?.[0]?.transcript ?? '';
      if (res?.isFinal) {
        finalText += txt;
      } else {
        interimText += txt;
      }
    }
    if (interimText.trim()) {
      lastInterim = interimText.trim();
      callbacks.onInterim?.(lastInterim);
    }
    if (finalText.trim() && !finalSent) {
      finalSent = true;
      callbacks.onResult(finalText.trim());
    }
  };
  rec.onerror = (e) => {
    if (e.error === 'aborted') return;
    if (e.error === 'not-allowed') {
      callbacks.onError(
        'Chưa bật quyền Micro. Bấm biểu tượng ổ khóa trên thanh địa chỉ để cho phép Micro nhé.',
        e.error
      );
    } else if (e.error === 'no-speech') {
      callbacks.onError('Chao vẫn đang lắng nghe... Bé nói gần hơn chút nhé!', e.error);
    } else {
      callbacks.onError('Chưa nhận diện được giọng nói lần này. Bé thử bấm lại nhé!', e.error);
    }
  };
  rec.onend = () => {
    if (!finalSent && lastInterim.trim()) {
      finalSent = true;
      callbacks.onResult(lastInterim.trim());
    }
    callbacks.onEnd();
  };
  try {
    rec.start();
    return {
      stop: () => {
        try {
          rec.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    callbacks.onError('Không mở được Micro lúc này.', 'start-failed');
    return null;
  }
}

function makeWelcomeMessage(childName: string, hasGeminiKey: boolean): StoredChaoMessage {
  const hanzi = `你好，${childName}！我是你的AI老师超宝！`;
  return {
    id: 'welcome-1',
    sender: 'chao',
    hanzi,
    pinyin: `Nǐ hǎo, ${childName}! Wǒ shì nǐ de AI lǎoshī Chāobǎo!`,
    meaning: `Xin chào ${childName}! Tớ là gia sư AI ChaoBao. Chạm từng từ bên dưới câu nói để xem nghĩa, nghe phát âm chậm và lưu vào Ôn tập nhé!`,
    wordBreakdown: extractWordBreakdown(hanzi, 8),
    source: hasGeminiKey ? 'gemini' : 'builtin',
    mode: 'chat',
  };
}

function isStudyMode(tab: StudioTab): tab is ChaoTutorMode {
  return STUDY_MODES.includes(tab as ChaoTutorMode);
}

export function ChaoChat({
  progress,
  onCompleteScenario,
  onAiTurn,
  onUpdateSettings,
  onSaveWordToReview,
}: ChaoChatProps) {
  const childName = progress.settings.childName;
  const showPinyin = progress.settings.showPinyinDefault;
  const speechRate = progress.settings.speechRate;
  const dailyTurns = progress.dailyChaoTurns ?? 0;

  const [cloudGeminiActive, setCloudGeminiActive] = useState<boolean>(() =>
    getCachedServerGeminiReady()
  );
  const hasLocalKey = Boolean(progress.settings.geminiApiKey.trim());
  const hasGeminiKey = hasLocalKey || cloudGeminiActive;

  const [studioTab, setStudioTab] = useState<StudioTab>('chat');
  const [hskTarget, setHskTarget] = useState<HskTarget>('Giao tiếp + HSK 5');
  const [coachPresetTab, setCoachPresetTab] = useState<'daily' | 'hsk5'>('daily');
  const [focusedAnalysisMsgId, setFocusedAnalysisMsgId] = useState<string | null>(null);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [heroBroken, setHeroBroken] = useState(false);
  const [peekedMsgIds, setPeekedMsgIds] = useState<string[]>([]);
  const [selectedWord, setSelectedWord] = useState<{ msgId: string; word: ChaoWordToken } | null>(
    null
  );
  const [savedWordIds, setSavedWordIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void checkServerGeminiStatus().then((active) => {
      if (!cancelled) setCloudGeminiActive(active);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // --- Persistent AI Chat State ---
  const [chatMessages, setChatMessages] = useState<StoredChaoMessage[]>(() => {
    const saved = loadChaoHistory();
    return saved.length > 0 ? saved : [makeWelcomeMessage(childName, hasGeminiKey)];
  });

  useEffect(() => {
    saveChaoHistory(chatMessages);
  }, [chatMessages]);

  const activeStudyMode: ChaoTutorMode = isStudyMode(studioTab) ? studioTab : 'chat';
  const [suggestions, setSuggestions] = useState(MODE_META.chat.starters);
  const [inputText, setInputText] = useState('');
  const [micLang, setMicLang] = useState<'zh-CN' | 'vi-VN'>('zh-CN');
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [micNotice, setMicNotice] = useState('');
  const [handsFreeChat, setHandsFreeChat] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const handsFreeRef = useRef(false);
  const noSpeechRetriesRef = useRef(0);
  const chatAutoListenTimerRef = useRef<number | null>(null);

  // --- Live Voice Call 2.0 State ---
  const [callActive, setCallActive] = useState(false);
  const [autoCallLoop, setAutoCallLoop] = useState(true);
  const [callStatus, setCallStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>(
    'idle'
  );
  const [callTurns, setCallTurns] = useState(0);
  const [callScores, setCallScores] = useState<number[]>([]);
  const [callRecap, setCallRecap] = useState<{ turns: number; avgScore: number } | null>(null);
  const [callPeekPinyin, setCallPeekPinyin] = useState(false);
  const callActiveRef = useRef(false);
  const autoCallLoopRef = useRef(true);
  const autoListenTimerRef = useRef<number | null>(null);
  const [lastCallReply, setLastCallReply] = useState<StoredChaoMessage>({
    id: 'call-init',
    sender: 'chao',
    hanzi: `你好，${childName}！准备好了吗？`,
    pinyin: `Nǐ hǎo, ${childName}! Zhǔnbèi hǎo le ma?`,
    meaning: `Chào ${childName}! Sẵn sàng gọi thoại luyện nói trực tiếp với Chao chưa nào?`,
  });
  const [lastHeardText, setLastHeardText] = useState('');

  // --- Roleplay State ---
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'HSK 1' | 'HSK 2' | 'HSK 3'>('ALL');
  const [scenario, setScenario] = useState<ChaoScenario | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [roleMessages, setRoleMessages] = useState<StoredChaoMessage[]>([]);
  const [roleDone, setRoleDone] = useState(false);
  const [roleNote, setRoleNote] = useState('');

  // --- Optional Gemini Key Modal ---
  const keyDialogRef = useRef<HTMLDialogElement | null>(null);
  const [keyDraft, setKeyDraft] = useState(progress.settings.geminiApiKey);
  const [keyTesting, setKeyTesting] = useState(false);
  const [keyStatus, setKeyStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const micSessionRef = useRef<{ stop: () => void } | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isStudyMode(studioTab)) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [chatMessages, isThinking, studioTab]);

  useEffect(() => {
    autoCallLoopRef.current = autoCallLoop;
  }, [autoCallLoop]);

  useEffect(() => {
    handsFreeRef.current = handsFreeChat;
  }, [handsFreeChat]);

  useEffect(() => {
    return () => {
      callActiveRef.current = false;
      handsFreeRef.current = false;
      if (autoListenTimerRef.current !== null) window.clearTimeout(autoListenTimerRef.current);
      if (chatAutoListenTimerRef.current !== null) {
        window.clearTimeout(chatAutoListenTimerRef.current);
      }
      micSessionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const filteredScenarios = useMemo(() => {
    if (roleFilter === 'ALL') return CHAO_SCENARIOS;
    return CHAO_SCENARIOS.filter((s) => s.levelLabel.toUpperCase().includes(roleFilter));
  }, [roleFilter]);

  const toggleGlobalPinyin = () => {
    const next = !showPinyin;
    onUpdateSettings({ showPinyinDefault: next });
    setPeekedMsgIds([]);
    setCallPeekPinyin(false);
  };

  const handleSwitchTab = (nextTab: StudioTab) => {
    if (studioTab === 'call' && nextTab !== 'call') {
      endCall(false);
    }
    setStudioTab(nextTab);
    setSelectedWord(null);
    setMicNotice('');
    if (isStudyMode(nextTab)) {
      setSuggestions(MODE_META[nextTab].starters);
    }
  };

  const handleResetChat = () => {
    stopSpeaking();
    clearChaoHistory();
    setSelectedWord(null);
    setPeekedMsgIds([]);
    setChatMessages([makeWelcomeMessage(childName, hasGeminiKey)]);
    setSuggestions(MODE_META[activeStudyMode].starters);
  };

  const handleSelectWord = (msgId: string, word: ChaoWordToken) => {
    unlockSpeech();
    setSelectedWord({ msgId, word });
    speakChinese(word.hanzi, Math.max(0.65, speechRate * 0.8));
  };

  const handleSaveWord = (word: ChaoWordToken) => {
    if (!onSaveWordToReview) return;
    const id = word.vocabId ?? `chao-${word.hanzi}`;
    onSaveWordToReview(id, word.hanzi);
    setSavedWordIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const buildTutorSegments = (
    replyHanzi: string,
    analysis?: ChaoAiAnalysis,
    kidSaid?: string
  ): SpeechSegment[] => {
    const segs: SpeechSegment[] = [];
    if (analysis?.praise) segs.push({ lang: 'vi', text: analysis.praise });
    const cleanKid = (kidSaid ?? '').replace(/[\s，。！？,.!?]/g, '');
    const cleanBetter = (analysis?.betterHanzi ?? '').replace(/[\s，。！？,.!?]/g, '');
    const cleanReply = replyHanzi.replace(/[\s，。！？,.!?]/g, '');
    const shouldReadCorrection =
      Boolean(analysis?.betterHanzi) &&
      cleanBetter !== cleanKid &&
      cleanBetter !== cleanReply &&
      (analysis?.score ?? 100) < 90;

    if (shouldReadCorrection && analysis?.betterHanzi) {
      segs.push({ lang: 'vi', text: 'Con nghe câu chuẩn hơn nhé.' });
      segs.push({ lang: 'zh', text: analysis.betterHanzi });
    }
    segs.push({ lang: 'zh', text: replyHanzi });
    return segs;
  };

  const speakTutorReply = (
    replyHanzi: string,
    analysis?: ChaoAiAnalysis,
    kidSaid?: string,
    onDone?: () => void
  ) => {
    setIsSpeaking(true);
    setCallStatus((prev) => (prev === 'thinking' || prev === 'speaking' ? 'speaking' : prev));
    speakTutorSequence(buildTutorSegments(replyHanzi, analysis, kidSaid), speechRate, () => {
      setIsSpeaking(false);
      onDone?.();
    });
  };

  const clearChatAutoTimer = () => {
    if (chatAutoListenTimerRef.current !== null) {
      window.clearTimeout(chatAutoListenTimerRef.current);
      chatAutoListenTimerRef.current = null;
    }
  };

  const startChatListening = () => {
    clearChatAutoTimer();
    setMicNotice('');
    setLiveTranscript('');
    stopSpeaking();
    setIsListening(true);
    micSessionRef.current = listenWithLang(micLang, {
      onInterim: (txt) => setLiveTranscript(txt),
      onResult: (text) => {
        noSpeechRetriesRef.current = 0;
        setLiveTranscript('');
        setIsListening(false);
        if (text.trim()) {
          void sendToAi(text);
        } else if (handsFreeRef.current) {
          chatAutoListenTimerRef.current = window.setTimeout(startChatListening, 450);
        }
      },
      onError: (msg, code) => {
        setLiveTranscript('');
        setIsListening(false);
        setMicNotice(msg);
        if (code === 'no-speech' && handsFreeRef.current && noSpeechRetriesRef.current < 3) {
          noSpeechRetriesRef.current += 1;
          chatAutoListenTimerRef.current = window.setTimeout(startChatListening, 650);
        } else if (code === 'not-allowed' || code === 'unsupported') {
          handsFreeRef.current = false;
          setHandsFreeChat(false);
        }
      },
      onEnd: () => setIsListening(false),
    });
  };

  const scheduleChatAutoListen = () => {
    clearChatAutoTimer();
    if (!handsFreeRef.current) return;
    chatAutoListenTimerRef.current = window.setTimeout(() => {
      if (handsFreeRef.current) startChatListening();
    }, 450);
  };

  const toggleHandsFreeChat = () => {
    unlockSpeech();
    noSpeechRetriesRef.current = 0;
    if (handsFreeChat) {
      handsFreeRef.current = false;
      setHandsFreeChat(false);
      setLiveTranscript('');
      clearChatAutoTimer();
      micSessionRef.current?.stop();
      setIsListening(false);
      stopSpeaking();
    } else {
      handsFreeRef.current = true;
      setHandsFreeChat(true);
      startChatListening();
    }
  };

  const clearAutoListenTimer = () => {
    if (autoListenTimerRef.current !== null) {
      window.clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
  };

  const beginCallListening = () => {
    if (!callActiveRef.current) return;
    clearAutoListenTimer();
    setMicNotice('');
    setLiveTranscript('');
    stopSpeaking();
    setCallStatus('listening');
    micSessionRef.current = listenWithLang(micLang, {
      onInterim: (txt) => setLiveTranscript(txt),
      onResult: (text) => {
        noSpeechRetriesRef.current = 0;
        setLiveTranscript('');
        if (text.trim()) {
          void sendToAi(text, '', '', true);
        } else {
          setCallStatus('idle');
          scheduleAutoListen();
        }
      },
      onError: (msg, code) => {
        setLiveTranscript('');
        setCallStatus('idle');
        setMicNotice(msg);
        if (
          code === 'no-speech' &&
          callActiveRef.current &&
          autoCallLoopRef.current &&
          noSpeechRetriesRef.current < 3
        ) {
          noSpeechRetriesRef.current += 1;
          scheduleAutoListen();
        }
      },
      onEnd: () => setCallStatus((prev) => (prev === 'listening' ? 'idle' : prev)),
    });
  };

  const scheduleAutoListen = () => {
    clearAutoListenTimer();
    if (!callActiveRef.current || !autoCallLoopRef.current) return;
    autoListenTimerRef.current = window.setTimeout(() => {
      if (callActiveRef.current && autoCallLoopRef.current) beginCallListening();
    }, 550);
  };

  const sendToAi = async (
    rawText: string,
    displayPinyin = '',
    displayMeaning = '',
    fromCall = false
  ) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    unlockSpeech();
    clearAutoListenTimer();
    setMicNotice('');
    setInputText('');

    const kidMsg: StoredChaoMessage = {
      id: `kid-${Date.now()}`,
      sender: 'kid',
      hanzi: trimmed,
      pinyin: displayPinyin,
      meaning: displayMeaning,
      mode: activeStudyMode,
    };

    if (fromCall) {
      setLastHeardText(trimmed);
      setCallStatus('thinking');
      setCallPeekPinyin(false);
    } else {
      setChatMessages((prev) => [...prev, kidMsg]);
      setIsThinking(true);
    }

    const history = [...chatMessages, kidMsg].map((m) => ({
      sender: m.sender,
      hanzi: m.hanzi,
    }));

    const reply = await askChaoAi({
      userText: trimmed,
      childName,
      history,
      mode: fromCall ? 'chat' : activeStudyMode,
      hskLevel: hskTarget,
      apiKey: progress.settings.geminiApiKey,
    });

    onAiTurn();
    playChime('correct', progress.settings.soundFx);

    const breakdown =
      reply.wordBreakdown && reply.wordBreakdown.length > 0
        ? reply.wordBreakdown
        : extractWordBreakdown(reply.hanzi, 8);

    const chaoMsg: StoredChaoMessage = {
      id: `chao-${Date.now() + 1}`,
      sender: 'chao',
      hanzi: reply.hanzi,
      pinyin: reply.pinyin,
      meaning: reply.meaning,
      feedbackVi: reply.feedbackVi,
      analysis: reply.analysis,
      wordBreakdown: breakdown,
      source: reply.source,
      mode: fromCall ? 'chat' : activeStudyMode,
    };

    if (fromCall) {
      setLastCallReply(chaoMsg);
      setCallTurns((n) => n + 1);
      if (reply.analysis?.score) {
        setCallScores((prev) => [...prev, reply.analysis!.score]);
      }
      setSuggestions(reply.suggestions);
      speakTutorReply(reply.hanzi, reply.analysis, trimmed, () => {
        setCallStatus('idle');
        scheduleAutoListen();
      });
    } else {
      setIsThinking(false);
      setChatMessages((prev) => [...prev, chaoMsg]);
      if (chaoMsg.analysis) {
        setFocusedAnalysisMsgId(chaoMsg.id);
      }
      setSuggestions(reply.suggestions);
      if (progress.settings.aiVoiceAutoSpeak || handsFreeRef.current) {
        speakTutorReply(reply.hanzi, reply.analysis, trimmed, () => {
          scheduleChatAutoListen();
        });
      }
    }
  };

  const toggleChatMic = () => {
    unlockSpeech();
    clearChatAutoTimer();
    if (isListening) {
      micSessionRef.current?.stop();
      setIsListening(false);
      return;
    }
    startChatListening();
  };

  const startCall = () => {
    unlockSpeech();
    setCallRecap(null);
    setCallTurns(0);
    setCallScores([]);
    callActiveRef.current = true;
    setCallActive(true);
    setCallStatus('speaking');
    setMicNotice('');
    setIsSpeaking(true);
    speakChinese(lastCallReply.hanzi, speechRate, () => {
      setIsSpeaking(false);
      setCallStatus('idle');
      scheduleAutoListen();
    });
  };

  const endCall = (showSummary = true) => {
    const hadTurns = callTurns > 0;
    if (showSummary && hadTurns) {
      const avg =
        callScores.length > 0
          ? Math.round(callScores.reduce((a, b) => a + b, 0) / callScores.length)
          : 85;
      setCallRecap({ turns: callTurns, avgScore: avg });
    }
    callActiveRef.current = false;
    clearAutoListenTimer();
    micSessionRef.current?.stop();
    stopSpeaking();
    setCallActive(false);
    setCallStatus('idle');
    setIsSpeaking(false);
  };

  const toggleCallMic = () => {
    unlockSpeech();
    clearAutoListenTimer();
    if (callStatus === 'listening') {
      micSessionRef.current?.stop();
      setCallStatus('idle');
      return;
    }
    beginCallListening();
  };

  // --- Roleplay Handlers ---
  const startScenario = (s: ChaoScenario) => {
    setScenario(s);
    setStepIdx(0);
    setRoleDone(false);
    setRoleNote('');
    const first = s.steps[0];
    setRoleMessages([
      { id: 'r0', sender: 'chao', hanzi: s.introHanzi, pinyin: s.introPinyin, meaning: s.introMeaning },
      { id: 'r1', sender: 'chao', hanzi: first.chaoHanzi, pinyin: first.chaoPinyin, meaning: first.chaoMeaning },
    ]);
    speakChinese(first.chaoHanzi, speechRate);
  };

  const handlePickOption = (opt: ChaoOption) => {
    if (!scenario) return;
    unlockSpeech();
    playChime('correct', progress.settings.soundFx);
    setRoleNote('');
    const nextStepIdx = stepIdx + 1;
    setRoleMessages((prev) => [
      ...prev,
      { id: `rk-${Date.now()}`, sender: 'kid', hanzi: opt.hanzi, pinyin: opt.pinyin, meaning: opt.meaning },
      {
        id: `rc-${Date.now() + 1}`,
        sender: 'chao',
        hanzi: opt.chaoReplyHanzi,
        pinyin: opt.chaoReplyPinyin,
        meaning: opt.chaoReplyMeaning,
      },
    ]);
    speakChinese(opt.chaoReplyHanzi, speechRate, () => {
      if (nextStepIdx < scenario.steps.length) {
        const nextStep = scenario.steps[nextStepIdx];
        setRoleMessages((prev) => [
          ...prev,
          {
            id: `rn-${Date.now()}`,
            sender: 'chao',
            hanzi: nextStep.chaoHanzi,
            pinyin: nextStep.chaoPinyin,
            meaning: nextStep.chaoMeaning,
          },
        ]);
        speakChinese(nextStep.chaoHanzi, speechRate);
        setStepIdx(nextStepIdx);
      } else {
        setRoleDone(true);
        playChime('complete', progress.settings.soundFx);
        speakVietnamese(`Hoan hô ${childName}! Con đã hoàn thành đoạn hội thoại thật giỏi!`);
        onCompleteScenario(scenario.id);
      }
    });
  };

  const handleRoleVoice = () => {
    if (!scenario) return;
    const step = scenario.steps[stepIdx];
    if (!step) return;
    if (isListening) {
      micSessionRef.current?.stop();
      setIsListening(false);
      return;
    }
    setRoleNote('');
    setIsListening(true);
    micSessionRef.current = startChineseListening({
      onResult: (transcript) => {
        setIsListening(false);
        let bestOpt = step.options[0];
        let bestScore = -1;
        for (const opt of step.options) {
          const r = scorePronunciation(opt.hanzi, transcript);
          if (r.score > bestScore) {
            bestScore = r.score;
            bestOpt = opt;
          }
        }
        setRoleNote(`Chao nghe ${childName} nói "${transcript}" (${bestScore}/100 điểm)`);
        handlePickOption(bestOpt);
      },
      onError: (msg) => {
        setIsListening(false);
        setRoleNote(msg);
      },
      onEnd: () => setIsListening(false),
    });
  };

  const analyzedTurns = useMemo(
    () => chatMessages.filter((m) => m.sender === 'chao' && Boolean(m.analysis)),
    [chatMessages]
  );
  const activeAnalysisMsg = useMemo(() => {
    if (focusedAnalysisMsgId) {
      const hit = analyzedTurns.find((m) => m.id === focusedAnalysisMsgId);
      if (hit) return hit;
    }
    return analyzedTurns[analyzedTurns.length - 1] ?? null;
  }, [analyzedTurns, focusedAnalysisMsgId]);
  const grammarIssueHistory = useMemo(
    () => analyzedTurns.filter((m) => (m.analysis?.issues?.length ?? 0) > 0 || Boolean(m.analysis?.betterHanzi)).slice(-4).reverse(),
    [analyzedTurns]
  );
  const sessionAvgScore = useMemo(() => {
    if (analyzedTurns.length === 0) return null;
    const sum = analyzedTurns.reduce((acc, m) => acc + (m.analysis?.score ?? 0), 0);
    return Math.round(sum / analyzedTurns.length);
  }, [analyzedTurns]);

  const goalTurns = Math.min(dailyTurns, 5);
  const activeModeInfo = MODE_META[activeStudyMode];

  const tabItems: { id: StudioTab; label: string; icon: typeof Sparkles }[] = [
    { id: 'chat', label: 'Trò chuyện', icon: MessageSquare },
    { id: 'reflex', label: 'Phản xạ', icon: Zap },
    { id: 'grammar', label: 'Ngữ pháp', icon: Sparkles },
    { id: 'translate', label: 'Từ điển', icon: Languages },
    { id: 'story', label: 'Kể chuyện', icon: BookOpen },
    { id: 'call', label: 'Gọi thoại', icon: PhoneCall },
    { id: 'roleplay', label: 'Đóng vai', icon: CheckCircle2 },
  ];

  return (
    <div className="chao-studio-root">
      {/* HERO HEADER */}
      <section className="chao-studio-hero">
        {!heroBroken && (
          <img
            src="/chao/chao-studio-hero.jpg"
            alt=""
            className="chao-studio-hero-bg"
            onError={() => setHeroBroken(true)}
          />
        )}
        <div className="chao-studio-hero-scrim" aria-hidden="true" />

        <div className="chao-studio-hero-inner">
          <div className="chao-studio-identity">
            <div className="chao-studio-avatar-wrap">
              {!avatarBroken ? (
                <img
                  src="/chao/chao-3d-avatar.jpg"
                  alt="Gia sư AI ChaoBao 3D"
                  className="chao-studio-avatar-img"
                  onError={() => setAvatarBroken(true)}
                />
              ) : (
                <ChaoMascot size={68} mood="happy" />
              )}
            </div>
            <div>
              <div className="chao-studio-kicker">
                {hskTarget} · Lượt hôm nay: {goalTurns}/5 · Lưu tự động
              </div>
              <h1 className="chao-studio-title">Gia Sư AI ChaoBao</h1>
              <p className="chao-studio-sub">
                {hasGeminiKey
                  ? 'Sẵn sàng đối thoại tiếng Trung, sửa ngữ pháp HSK 2–3 và chấm phát âm trực tiếp.'
                  : 'Chế độ AI nội bộ miễn phí · Đầy đủ 5 chế độ học, tra từ và sửa câu mẫu.'}
              </p>
            </div>
          </div>

          <div className="chao-studio-hero-actions">
            <button
              type="button"
              className={`chao-pinyin-btn ${showPinyin ? 'is-on' : 'is-off'}`}
              aria-pressed={showPinyin}
              onClick={toggleGlobalPinyin}
              title="Bật hoặc tắt hiển thị Pinyin toàn ứng dụng"
            >
              {showPinyin ? <Eye size={15} /> : <EyeOff size={15} />}
              Pinyin: {showPinyin ? 'BẬT' : 'TẮT'}
            </button>
            <button
              type="button"
              className="chao-hero-sec-btn"
              onClick={handleResetChat}
              title="Bắt đầu cuộc trò chuyện mới"
            >
              <RotateCcw size={14} /> Mới
            </button>
            <button
              type="button"
              className="chao-hero-sec-btn"
              onClick={() => {
                setKeyDraft(progress.settings.geminiApiKey);
                keyDialogRef.current?.showModal();
              }}
              aria-label="Cài đặt khóa Gemini AI"
              title="Cài đặt khóa Gemini AI (tùy chọn)"
            >
              <KeyRound size={14} />
            </button>
          </div>
        </div>

        {/* HSK Level & Speed Controls */}
        <div className="chao-studio-toolbar">
          <div className="chao-studio-control-group">
            <span className="chao-studio-ctrl-label">Cấp độ</span>
            {(['HSK 1–2', 'HSK 3', 'HSK 4–5', 'Giao tiếp + HSK 5'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`chao-ctrl-btn ${hskTarget === lvl ? 'is-active' : ''}`}
                aria-pressed={hskTarget === lvl}
                onClick={() => setHskTarget(lvl)}
              >
                {lvl}
              </button>
            ))}
          </div>
          <div className="chao-studio-control-group">
            <span className="chao-studio-ctrl-label">Tốc độ</span>
            {SPEED_OPTIONS.map((sp) => {
              const isCurrent = Math.abs(speechRate - sp.value) < 0.06;
              return (
                <button
                  key={sp.label}
                  type="button"
                  className={`chao-ctrl-btn ${isCurrent ? 'is-active' : ''}`}
                  aria-pressed={isCurrent}
                  onClick={() => onUpdateSettings({ speechRate: sp.value })}
                >
                  {sp.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* UNIFIED 7-TAB NAVIGATION */}
      <nav className="chao-mode-strip" role="tablist" aria-label="Chế độ học cùng AI ChaoBao">
        {tabItems.map((item) => {
          const Icon = item.icon;
          const active = studioTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`chao-mode-tab ${active ? 'is-active' : ''}`}
              onClick={() => handleSwitchTab(item.id)}
            >
              <Icon size={15} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB GROUP 1: 5 STUDY/CHAT MODES — SPACIOUS 2-COLUMN DESKTOP/TABLET STUDIO */}
      {isStudyMode(studioTab) && (
        <div role="tabpanel" className="chao-studio-workspace">
          <div className="chao-studio-panel">
            <div className="chao-mode-banner">
              <strong>{activeModeInfo.label}</strong>
              <span>{activeModeInfo.description}</span>
            </div>

          <div className="chao-studio-messages">
            {chatMessages.map((m) => {
              const isKid = m.sender === 'kid';
              const isPeeked = peekedMsgIds.includes(m.id);
              const canShowMsgPinyin = Boolean(m.pinyin) && (showPinyin || isKid || isPeeked);
              const canOfferPeek = Boolean(m.pinyin) && !showPinyin && !isKid && !isPeeked;

              return (
                <div key={m.id} className={`chao-msg-row ${isKid ? 'is-kid' : 'is-chao'}`}>
                  <div className="chao-msg-avatar" aria-hidden="true">
                    {isKid ? (
                      <span>🧒</span>
                    ) : !avatarBroken ? (
                      <img
                        src="/chao/chao-3d-avatar.jpg"
                        alt=""
                        className="chao-msg-avatar-img"
                        onError={() => setAvatarBroken(true)}
                      />
                    ) : (
                      <span>🐼</span>
                    )}
                  </div>

                  <div className={`chao-msg-bubble ${isKid ? 'is-kid' : 'is-chao'}`}>
                    <div className="chao-msg-head">
                      <span className="chao-msg-speaker">
                        {isKid ? childName : 'ChaoBao'}
                        {!isKid && (
                          <span className="chao-msg-meta">
                            · {m.source === 'gemini' ? 'Gemini AI' : 'AI nội bộ'}
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        className="chao-speak-btn"
                        aria-label="Nghe câu này"
                        onClick={() => speakChinese(m.hanzi, speechRate)}
                      >
                        <Volume2 size={15} />
                      </button>
                    </div>

                    <div
                      className="chao-msg-hanzi hanzi"
                      onClick={() => speakChinese(m.hanzi, speechRate)}
                    >
                      {m.hanzi}
                    </div>

                    {canShowMsgPinyin && (
                      <div className="chao-msg-pinyin dialogue-pinyin">
                        <ToneText text={m.pinyin} />
                      </div>
                    )}

                    {canOfferPeek && (
                      <button
                        type="button"
                        className="chao-peek-btn"
                        onClick={() => setPeekedMsgIds((prev) => [...prev, m.id])}
                      >
                        <Eye size={13} /> Chạm xem Pinyin
                      </button>
                    )}

                    {m.meaning && <div className="chao-msg-vi">{m.meaning}</div>}

                    {/* Interactive Word-by-Word Chips */}
                    {!isKid && m.wordBreakdown && m.wordBreakdown.length > 0 && (
                      <div className="chao-word-strip" aria-label="Từ vựng trong câu">
                        {m.wordBreakdown.map((w, idx) => {
                          const isSelected =
                            selectedWord?.msgId === m.id && selectedWord.word.hanzi === w.hanzi;
                          return (
                            <button
                              key={`${m.id}-${w.hanzi}-${idx}`}
                              type="button"
                              className={`chao-word-chip ${isSelected ? 'is-selected' : ''}`}
                              onClick={() => handleSelectWord(m.id, w)}
                            >
                              <span className="hanzi">{w.hanzi}</span>
                              {showPinyin && (
                                <span className="chao-word-chip-py">
                                  <ToneText text={w.pinyin} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Expanded Inline Word Lookup Card */}
                    {selectedWord?.msgId === m.id && (
                      <div className="chao-lookup-card">
                        <div className="chao-lookup-main">
                          <div className="chao-lookup-top">
                            <span className="hanzi chao-lookup-hanzi">
                              {selectedWord.word.hanzi}
                            </span>
                            {showPinyin && (
                              <span className="chao-lookup-py">
                                <ToneText text={selectedWord.word.pinyin} />
                              </span>
                            )}
                            <button
                              type="button"
                              className="chao-mini-action"
                              onClick={() =>
                                speakChinese(selectedWord.word.hanzi, Math.max(0.65, speechRate * 0.8))
                              }
                            >
                              <Volume2 size={13} /> Nghe
                            </button>
                          </div>
                          <div className="chao-lookup-vi">{selectedWord.word.meaning}</div>
                          {selectedWord.word.tip && (
                            <div className="chao-lookup-tip">{selectedWord.word.tip}</div>
                          )}
                        </div>
                        <div className="chao-lookup-actions">
                          {onSaveWordToReview && (
                            <button
                              type="button"
                              className={`chao-save-btn ${
                                savedWordIds.includes(
                                  selectedWord.word.vocabId ?? `chao-${selectedWord.word.hanzi}`
                                )
                                  ? 'is-saved'
                                  : ''
                              }`}
                              onClick={() => handleSaveWord(selectedWord.word)}
                            >
                              {savedWordIds.includes(
                                selectedWord.word.vocabId ?? `chao-${selectedWord.word.hanzi}`
                              ) ? (
                                <>
                                  <Check size={14} /> Đã lưu
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus size={14} /> Lưu Ôn tập
                                </>
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            className="chao-speak-btn"
                            aria-label="Đóng thẻ từ vựng"
                            onClick={() => setSelectedWord(null)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Rubric Analysis & Shadowing Card */}
                    {m.analysis && (
                      <ChaoAnalysisCard
                        analysis={m.analysis}
                        showPinyin={showPinyin}
                        speechRate={speechRate}
                      />
                    )}

                    {m.feedbackVi && <div className="chao-msg-note">{m.feedbackVi}</div>}
                  </div>
                </div>
              );
            })}

            {isThinking && (
              <div className="chao-msg-row is-chao">
                <div className="chao-msg-avatar" aria-hidden="true">
                  <span>🐼</span>
                </div>
                <div className="chao-msg-bubble is-chao">
                  <div className="chao-thinking-text">
                    ChaoBao đang phân tích và soạn câu trả lời cho {childName}...
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* COMPOSER */}
          <div className="chao-composer">
            <div className="chao-composer-top">
              <button
                type="button"
                className={`chao-handsfree-btn ${handsFreeChat ? 'is-live' : ''}`}
                onClick={toggleHandsFreeChat}
              >
                {handsFreeChat ? <MicOff size={15} /> : <PhoneCall size={15} />}
                {handsFreeChat ? 'Dừng trò chuyện rảnh tay' : 'Nói chuyện rảnh tay'}
              </button>
              <span className="chao-composer-hint">
                {handsFreeChat
                  ? isListening
                    ? 'Đang nghe bé nói...'
                    : isThinking
                      ? 'Đang chấm điểm & phản hồi...'
                      : isSpeaking
                        ? 'Chao đang đọc mẫu...'
                        : 'Đang chờ lượt tiếp theo...'
                  : 'Chạm bong bóng để nghe lại · Chạm từ vựng để tra & lưu'}
              </span>
            </div>

            <div className="chao-suggestions" aria-label="Câu gợi ý nhanh">
              {suggestions.map((s, idx) => (
                <button
                  key={`${s.hanzi}-${idx}`}
                  type="button"
                  className="chao-suggest-btn"
                  onClick={() => void sendToAi(s.hanzi, s.pinyin, s.meaning)}
                >
                  <span className="hanzi chao-suggest-zh">{s.hanzi}</span>
                  {showPinyin && s.pinyin && (
                    <span className="chao-suggest-py dialogue-pinyin">
                      <ToneText text={s.pinyin} />
                    </span>
                  )}
                  {s.meaning && <span className="chao-suggest-vi">{s.meaning}</span>}
                </button>
              ))}
            </div>

            {liveTranscript && (
              <div className="chao-live-transcript">Đang nghe: &ldquo;{liveTranscript}&rdquo;</div>
            )}

            {micNotice && <div className="chao-mic-notice">{micNotice}</div>}

            <div className="chao-input-row">
              <button
                type="button"
                className="chao-lang-btn"
                onClick={() => setMicLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
                title="Đổi ngôn ngữ micro"
              >
                {micLang === 'zh-CN' ? '中文' : 'Tiếng Việt'}
              </button>

              <button
                type="button"
                className={`chao-mic-circle ${isListening ? 'is-listening' : ''}`}
                onClick={toggleChatMic}
                aria-label={isListening ? 'Dừng ghi âm' : 'Bấm để nói'}
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>

              <input
                type="text"
                className="chao-text-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && inputText.trim()) {
                    void sendToAi(inputText);
                  }
                }}
                placeholder={activeModeInfo.placeholder}
                aria-label="Nhập câu hỏi hoặc câu tiếng Trung gửi cho AI ChaoBao"
              />

              <button
                type="button"
                className="chao-send-btn"
                disabled={!inputText.trim() || isThinking}
                onClick={() => void sendToAi(inputText)}
                aria-label="Gửi tin nhắn"
              >
                <Send size={17} />
              </button>
            </div>

            <div className="chao-composer-foot">
              <button
                type="button"
                className="chao-foot-action"
                onClick={() => {
                  unlockSpeech();
                  speakPraiseThenChinese(
                    `Chào ${childName}! Loa đã sẵn sàng rồi nhé!`,
                    `你好，${childName}！`,
                    speechRate
                  );
                }}
              >
                <Volume2 size={13} /> Thử loa AI
              </button>
              <label className="chao-foot-toggle">
                <input
                  type="checkbox"
                  checked={progress.settings.aiVoiceAutoSpeak}
                  onChange={(e) => onUpdateSettings({ aiVoiceAutoSpeak: e.target.checked })}
                />
                Tự đọc trả lời
              </label>
            </div>
          </div>
          </div>

          {/* RIGHT COLUMN: DEDICATED LIVE GRAMMAR & HSK 5 COACH SIDEBAR */}
          <aside className="chao-coach-sidebar" aria-label="Bảng sửa ngữ pháp trực tiếp và gợi ý HSK 5">
            <div className="chao-coach-card">
              <div className="chao-coach-head">
                <div>
                  <span className="chao-coach-kicker">Phân tích trực tiếp</span>
                  <h2>Sửa ngữ pháp &amp; Nâng cấp HSK 5</h2>
                </div>
                {sessionAvgScore !== null && (
                  <div className="chao-coach-avg">
                    <strong>{sessionAvgScore}</strong>
                    <span>TB phiên</span>
                  </div>
                )}
              </div>

              {activeAnalysisMsg?.analysis ? (
                <>
                  {activeAnalysisMsg.analysis.originalHanzi && (
                    <div className="chao-coach-orig">
                      <span>Câu bạn vừa nói:</span>
                      <div className="hanzi">{activeAnalysisMsg.analysis.originalHanzi}</div>
                    </div>
                  )}
                  <ChaoAnalysisCard
                    analysis={activeAnalysisMsg.analysis}
                    showPinyin={showPinyin}
                    speechRate={speechRate}
                    compact
                  />
                </>
              ) : (
                <div className="chao-coach-empty">
                  Gửi một câu tiếng Trung (hoặc bấm câu mẫu bên dưới) để Chao phân tích ngữ pháp trực tiếp, chỉ lỗi từng cụm và gợi ý cách nói chuẩn HSK 5.
                </div>
              )}
            </div>

            {grammarIssueHistory.length > 0 && (
              <div className="chao-coach-card">
                <div className="chao-coach-subhead">Sổ lỗi vừa sửa ({grammarIssueHistory.length})</div>
                <div className="chao-coach-history">
                  {grammarIssueHistory.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`chao-coach-hist-item ${activeAnalysisMsg?.id === item.id ? 'is-active' : ''}`}
                      onClick={() => setFocusedAnalysisMsgId(item.id)}
                    >
                      <span className="hanzi">{item.analysis?.betterHanzi || item.analysis?.originalHanzi}</span>
                      <small>{item.analysis?.issues?.[0]?.reasonVi || item.analysis?.tipVi}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="chao-coach-card">
              <div className="chao-coach-preset-tabs" role="tablist" aria-label="Chọn nhóm câu mẫu luyện tập">
                <button
                  type="button"
                  role="tab"
                  aria-selected={coachPresetTab === 'daily'}
                  className={`chao-ctrl-btn ${coachPresetTab === 'daily' ? 'is-active' : ''}`}
                  onClick={() => setCoachPresetTab('daily')}
                >
                  Giao tiếp hằng ngày
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={coachPresetTab === 'hsk5'}
                  className={`chao-ctrl-btn ${coachPresetTab === 'hsk5' ? 'is-active' : ''}`}
                  onClick={() => setCoachPresetTab('hsk5')}
                >
                  Ôn thi HSK 5
                </button>
              </div>
              <div className="chao-coach-presets">
                {BALANCED_PRESETS[coachPresetTab].map((p) => (
                  <button
                    key={p.hanzi}
                    type="button"
                    className="chao-coach-preset-btn"
                    onClick={() => void sendToAi(p.hanzi, p.pinyin, p.meaning)}
                  >
                    <strong>{p.label}</strong>
                    <span className="hanzi">{p.hanzi}</span>
                    <small>{p.meaning}</small>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: VOICE CALL 2.0 */}
      {studioTab === 'call' && (
        <div role="tabpanel" className="chao-call-stage">
          <div className="chao-call-top-meta">
            <span>{hskTarget} · Lượt gọi: {callTurns}</span>
            <button
              type="button"
              className="chao-ctrl-btn"
              aria-pressed={autoCallLoop}
              onClick={() => setAutoCallLoop((v) => !v)}
            >
              Tự nghe tiếp: {autoCallLoop ? 'BẬT' : 'TẮT'}
            </button>
          </div>

          <div
            className={`chao-call-ring ${
              callStatus === 'speaking'
                ? 'is-speaking'
                : callStatus === 'listening'
                  ? 'is-listening'
                  : callStatus === 'thinking'
                    ? 'is-thinking'
                    : ''
            }`}
          >
            {!avatarBroken ? (
              <img
                src="/chao/chao-3d-avatar.jpg"
                alt="AI ChaoBao"
                className="chao-call-avatar-img"
                onError={() => setAvatarBroken(true)}
              />
            ) : (
              <ChaoMascot
                size={130}
                mood={
                  callStatus === 'speaking'
                    ? 'cheer'
                    : callStatus === 'listening'
                      ? 'happy'
                      : callStatus === 'thinking'
                        ? 'thinking'
                        : 'idle'
                }
              />
            )}
          </div>

          {(callStatus === 'speaking' || callStatus === 'listening') && (
            <div className="waveform" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => (
                <span key={n} style={{ animationDelay: `${n * 0.12}s` }} />
              ))}
            </div>
          )}

          {callRecap && !callActive && (
            <div className="chao-call-recap">
              <div className="chao-call-recap-title">Tổng kết cuộc gọi</div>
              <div className="chao-call-recap-stats">
                <div>
                  <strong>{callRecap.turns}</strong>
                  <span>Lượt nói</span>
                </div>
                <div>
                  <strong>{callRecap.avgScore}/100</strong>
                  <span>Điểm TB</span>
                </div>
              </div>
              <div className="chao-call-recap-actions">
                <button type="button" className="chao-mini-action is-primary" onClick={startCall}>
                  Gọi tiếp
                </button>
                <button
                  type="button"
                  className="chao-mini-action"
                  onClick={() => handleSwitchTab('chat')}
                >
                  Về trò chuyện
                </button>
              </div>
            </div>
          )}

          <div className="chao-call-subtitle">
            <div className="hanzi chao-call-hanzi">{lastCallReply.hanzi}</div>
            {(showPinyin || callPeekPinyin) && lastCallReply.pinyin && (
              <div className="chao-call-pinyin dialogue-pinyin">
                <ToneText text={lastCallReply.pinyin} />
              </div>
            )}
            {!showPinyin && !callPeekPinyin && lastCallReply.pinyin && (
              <button
                type="button"
                className="chao-peek-btn"
                onClick={() => setCallPeekPinyin(true)}
              >
                <Eye size={13} /> Chạm xem Pinyin
              </button>
            )}
            <div className="chao-call-vi">{lastCallReply.meaning}</div>

            <div className="chao-call-sub-actions">
              <button
                type="button"
                className="chao-mini-action"
                onClick={() => {
                  unlockSpeech();
                  speakTutorReply(lastCallReply.hanzi, lastCallReply.analysis, lastHeardText);
                }}
              >
                <Volume2 size={14} /> Nghe lại
              </button>
              <button
                type="button"
                className="chao-mini-action"
                onClick={() =>
                  speakChinese(lastCallReply.hanzi, Math.max(0.65, speechRate * 0.8))
                }
              >
                Chậm hơn
              </button>
            </div>

            {lastHeardText && (
              <div className="chao-call-heard">
                {childName} vừa nói: &ldquo;{lastHeardText}&rdquo;
              </div>
            )}

            {liveTranscript && (
              <div className="chao-live-transcript">Đang nghe: &ldquo;{liveTranscript}&rdquo;</div>
            )}

            {lastCallReply.analysis && (
              <ChaoAnalysisCard
                analysis={lastCallReply.analysis}
                showPinyin={showPinyin || callPeekPinyin}
                speechRate={speechRate}
                compact
              />
            )}
          </div>

          {micNotice && <div className="chao-mic-notice">{micNotice}</div>}

          <div className="chao-call-controls">
            {!callActive ? (
              <button type="button" className="chao-call-start-btn" onClick={startCall}>
                <PhoneCall size={20} /> Bắt đầu gọi thoại với ChaoBao
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="chao-lang-btn"
                  onClick={() => setMicLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
                >
                  {micLang === 'zh-CN' ? '中文' : 'Tiếng Việt'}
                </button>
                <button
                  type="button"
                  className={`chao-call-mic-btn ${callStatus === 'listening' ? 'is-listening' : ''}`}
                  onClick={toggleCallMic}
                  aria-label="Nói chuyện với AI ChaoBao"
                >
                  {callStatus === 'listening' ? <MicOff size={28} /> : <Mic size={28} />}
                </button>
                <button
                  type="button"
                  className="chao-call-end-btn"
                  onClick={() => endCall(true)}
                >
                  <PhoneOff size={17} /> Kết thúc
                </button>
              </>
            )}
          </div>

          <p className="chao-call-hint">
            {callStatus === 'listening'
              ? 'Chao đang lắng nghe... Bé nói thật rõ nhé!'
              : callStatus === 'thinking'
                ? 'Chao đang chấm điểm & nghĩ câu trả lời...'
                : callStatus === 'speaking'
                  ? 'Chao đang nói chuyện với bé...'
                  : 'Bấm Bắt đầu để luyện phản xạ nói 1-1 như gọi điện cho gia sư.'}
          </p>
        </div>
      )}

      {/* TAB 3: ROLEPLAY (10 HSK 1-3 SCENARIOS) */}
      {studioTab === 'roleplay' && (
        <div role="tabpanel" className="chao-roleplay-wrap">
          {!scenario ? (
            <>
              <div className="chao-role-filters">
                <div className="chao-role-filter-group">
                  {(['ALL', 'HSK 1', 'HSK 2', 'HSK 3'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      className={`chao-ctrl-btn ${roleFilter === lvl ? 'is-active' : ''}`}
                      onClick={() => setRoleFilter(lvl)}
                    >
                      {lvl === 'ALL' ? `Tất cả (${CHAO_SCENARIOS.length})` : lvl}
                    </button>
                  ))}
                </div>
                <span className="chao-role-progress">
                  Hoàn thành: {progress.chaoCompletedIds.length}/{CHAO_SCENARIOS.length}
                </span>
              </div>

              <div className="chao-role-grid">
                {filteredScenarios.map((s) => {
                  const isCompleted = progress.chaoCompletedIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`chao-role-card ${isCompleted ? 'is-done' : ''}`}
                      onClick={() => startScenario(s)}
                    >
                      <div className="chao-role-card-head">
                        <span className="chao-role-emoji" aria-hidden="true">
                          {s.emoji}
                        </span>
                        <span className={`chao-role-level ${isCompleted ? 'is-done' : ''}`}>
                          {isCompleted ? (
                            <>
                              <CheckCircle2 size={14} /> Đã xong
                            </>
                          ) : (
                            s.levelLabel
                          )}
                        </span>
                      </div>
                      <strong className="chao-role-title">{s.title}</strong>
                      <span className="chao-role-sub">{s.subtitle}</span>
                      <span className="chao-role-cta">Bắt đầu đóng vai ›</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="chao-studio-panel">
              <div className="chao-role-active-head">
                <button
                  type="button"
                  className="chao-mini-action"
                  onClick={() => setScenario(null)}
                >
                  <ArrowLeft size={15} /> Đổi tình huống
                </button>
                <strong>
                  {scenario.emoji} {scenario.title}
                </strong>
                <span className="chao-role-level">{scenario.levelLabel}</span>
              </div>

              <div className="chao-studio-messages">
                {roleMessages.map((m) => {
                  const isKid = m.sender === 'kid';
                  return (
                    <div key={m.id} className={`chao-msg-row ${isKid ? 'is-kid' : 'is-chao'}`}>
                      <div className="chao-msg-avatar" aria-hidden="true">
                        {isKid ? <span>🧒</span> : <span>🐼</span>}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(m.hanzi, speechRate)}
                        className={`chao-msg-bubble chao-msg-bubble--btn ${isKid ? 'is-kid' : 'is-chao'}`}
                      >
                        <div className="chao-msg-head">
                          <span className="chao-msg-speaker">
                            {isKid ? childName : 'ChaoBao'}
                          </span>
                          <Volume2 size={14} />
                        </div>
                        <div className="chao-msg-hanzi hanzi">{m.hanzi}</div>
                        {showPinyin && m.pinyin && (
                          <div className="chao-msg-pinyin dialogue-pinyin">
                            <ToneText text={m.pinyin} />
                          </div>
                        )}
                        <div className="chao-msg-vi">{m.meaning}</div>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="chao-composer">
                {roleDone ? (
                  <div className="chao-role-done">
                    <ChaoMascot size={68} mood="cheer" />
                    <div className="chao-role-done-text">
                      Giỏi quá! {childName} hoàn thành đóng vai (+20 XP)
                    </div>
                    <button
                      type="button"
                      className="chao-call-start-btn"
                      onClick={() => setScenario(null)}
                    >
                      Chọn tình huống khác
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="chao-composer-top">
                      <span className="chao-composer-hint">
                        {scenario.steps[stepIdx]?.hintVi}
                      </span>
                      <button
                        type="button"
                        className={`chao-handsfree-btn ${isListening ? 'is-live' : ''}`}
                        onClick={handleRoleVoice}
                      >
                        {isListening ? <MicOff size={15} /> : <Mic size={15} />}
                        {isListening ? 'Đang nghe...' : 'Nói bằng micro'}
                      </button>
                    </div>
                    {roleNote && <div className="chao-mic-notice">{roleNote}</div>}
                    <div className="chao-role-options">
                      {scenario.steps[stepIdx]?.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className="chao-role-opt-btn"
                          onClick={() => handlePickOption(opt)}
                        >
                          <div className="hanzi chao-role-opt-zh">{opt.hanzi}</div>
                          {showPinyin && opt.pinyin && (
                            <div className="chao-role-opt-py dialogue-pinyin">
                              <ToneText text={opt.pinyin} />
                            </div>
                          )}
                          <div className="chao-role-opt-vi">{opt.meaning}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Optional Gemini API Key Dialog */}
      <dialog
        ref={keyDialogRef}
        className="cb-dialog"
        aria-labelledby="gemini-key-title"
        onClose={() => {
          if (keyDialogRef.current) keyDialogRef.current.returnValue = '';
        }}
      >
        <div className="dialog-head">
          <h1 id="gemini-key-title">Kết nối Gemini AI Live (Tùy chọn)</h1>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => keyDialogRef.current?.close()}
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        </div>
        <div className="dialog-body">
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
            Nếu máy chủ chưa gắn sẵn khóa, anh có thể dán khóa Gemini miễn phí để dùng trên trình duyệt này.
          </p>
          <div>
            <label
              htmlFor="gemini-key-input"
              style={{ display: 'block', fontWeight: 800, fontSize: '0.86rem', marginBottom: 6 }}
            >
              Gemini API Key
            </label>
            <input
              id="gemini-key-input"
              type="password"
              value={keyDraft}
              onChange={(e) => {
                setKeyDraft(e.target.value);
                setKeyStatus(null);
              }}
              placeholder="AIzaSy..."
              className="chao-text-input"
              style={{ width: '100%' }}
            />
          </div>
          {keyStatus && (
            <div className={`chao-shadow-result ${keyStatus.ok ? 'is-pass' : 'is-warn'}`}>
              {keyStatus.message}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="chao-mini-action"
              disabled={keyTesting || !keyDraft.trim()}
              onClick={async () => {
                setKeyTesting(true);
                setKeyStatus(null);
                const result = await testGeminiApiKey(keyDraft);
                setKeyTesting(false);
                setKeyStatus(result);
              }}
            >
              {keyTesting ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}
            </button>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="chao-mini-action"
                onClick={() => {
                  setKeyDraft('');
                  setKeyStatus(null);
                  onUpdateSettings({ geminiApiKey: '' });
                  keyDialogRef.current?.close();
                }}
              >
                Tắt Key
              </button>
              <button
                type="button"
                className="chao-mini-action is-primary"
                onClick={() => {
                  onUpdateSettings({ geminiApiKey: keyDraft.trim() });
                  keyDialogRef.current?.close();
                }}
              >
                Lưu &amp; Bật
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
