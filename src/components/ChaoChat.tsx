import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { CHAO_SCENARIOS } from '../data/chaoScenarios';
import type {
  ChaoAiAnalysis,
  ChaoOption,
  ChaoScenario,
  UserProgress,
  UserSettings,
} from '../types/learning';
import { askChaoAi, checkServerGeminiStatus, getCachedServerGeminiReady, testGeminiApiKey } from '../utils/chaoAi';
import { playChime, speakChinese, speakPraiseThenChinese, speakTutorSequence, speakVietnamese, stopSpeaking, unlockSpeech } from '../utils/audio';
import type { SpeechSegment } from '../utils/audio';
import { scorePronunciation, startChineseListening } from '../utils/speech';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';

interface ChaoChatProps {
  progress: UserProgress;
  onCompleteScenario: (scenarioId: string) => void;
  onAiTurn: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
}

type ChaoMode = 'chat' | 'call' | 'roleplay';

interface LiveMessage {
  id: string;
  sender: 'chao' | 'kid';
  hanzi: string;
  pinyin: string;
  meaning: string;
  feedbackVi?: string;
  analysis?: ChaoAiAnalysis;
  source?: 'gemini' | 'builtin';
}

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
      onresult: ((e: { resultIndex?: number; results: ArrayLike<{ isFinal?: boolean; [j: number]: { transcript: string } }> }) => void) | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
    webkitSpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { resultIndex?: number; results: ArrayLike<{ isFinal?: boolean; [j: number]: { transcript: string } }> }) => void) | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) {
    callbacks.onError('Trình duyệt chưa hỗ trợ Micro trực tiếp. Anh có thể gõ tin nhắn hoặc mở bằng Chrome/Edge nhé!', 'unsupported');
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
      callbacks.onError('Chưa bật quyền Micro. Anh bấm biểu tượng ổ khóa trên thanh địa chỉ để cho phép Micro nhé.', e.error);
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

export function ChaoChat({
  progress,
  onCompleteScenario,
  onAiTurn,
  onUpdateSettings,
}: ChaoChatProps) {
  const childName = progress.settings.childName;
  const [cloudGeminiActive, setCloudGeminiActive] = useState<boolean>(() =>
    getCachedServerGeminiReady()
  );
  const [checkingCloud, setCheckingCloud] = useState<boolean>(() => !getCachedServerGeminiReady());
  const hasLocalKey = Boolean(progress.settings.geminiApiKey.trim());
  const hasGeminiKey = hasLocalKey || cloudGeminiActive;
  const [mode, setMode] = useState<ChaoMode>('chat');
  const [hskTarget, setHskTarget] = useState<'HSK 1' | 'HSK 2' | 'HSK 2→3' | 'HSK 4–5'>('HSK 2→3');
  const [preferredModel, setPreferredModel] = useState<'auto' | 'DeepSeek-V4-Flash' | 'Qwen3-32B-FP8' | 'gemini'>(() => {
    try {
      const saved = window.localStorage.getItem('chaobao-ai-model-v1');
      if (saved === 'DeepSeek-V4-Flash' || saved === 'Qwen3-32B-FP8' || saved === 'gemini') return saved;
    } catch {
      // ignore
    }
    return 'auto';
  });
  const [hideChatPinyin, setHideChatPinyin] = useState(false);
  const [peekedMsgIds, setPeekedMsgIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void checkServerGeminiStatus().then((active) => {
      if (!cancelled) {
        setCloudGeminiActive(active);
        setCheckingCloud(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // --- Free-form AI Chat State ---
  const [chatMessages, setChatMessages] = useState<LiveMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'chao',
      hanzi: `你好，${childName}！我是你的AI老师超宝！`,
      pinyin: `Nǐ hǎo, ${childName}! Wǒ shì nǐ de AI lǎoshī Chāobǎo!`,
      meaning: `Xin chào ${childName}! Tớ là gia sư AI ChaoBao của cậu! Cậu có thể bấm Micro nói tiếng Trung/Việt hoặc hỏi "con mèo tiếng Trung là gì?" nhé!`,
      source: hasGeminiKey ? 'gemini' : 'builtin',
    },
  ]);
  const [suggestions, setSuggestions] = useState([
    { hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Xin chào Chao!' },
    { hanzi: 'Con mèo tiếng Trung là gì?', pinyin: '', meaning: 'Hỏi từ vựng nhanh' },
    { hanzi: '我喜欢熊猫！', pinyin: 'Wǒ xǐhuan xióngmāo!', meaning: 'Tớ thích gấu trúc!' },
  ]);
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

  // --- Live Voice Call State ---
  const [callActive, setCallActive] = useState(false);
  const [autoCallLoop, setAutoCallLoop] = useState(true);
  const [callStatus, setCallStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const callActiveRef = useRef(false);
  const autoCallLoopRef = useRef(true);
  const autoListenTimerRef = useRef<number | null>(null);
  const [lastCallReply, setLastCallReply] = useState<LiveMessage>({
    id: 'call-init',
    sender: 'chao',
    hanzi: `你好，${childName}！准备好了吗？`,
    pinyin: `Nǐ hǎo, ${childName}! Zhǔnbèi hǎo le ma?`,
    meaning: `Chào ${childName}! Sẵn sàng gọi thoại luyện nói với Chao chưa nào?`,
  });
  const [lastHeardText, setLastHeardText] = useState('');

  // --- Roleplay State ---
  const [scenario, setScenario] = useState<ChaoScenario | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [roleMessages, setRoleMessages] = useState<LiveMessage[]>([]);
  const [roleDone, setRoleDone] = useState(false);
  const [roleNote, setRoleNote] = useState('');

  // --- Gemini Key Dialog ---
  const keyDialogRef = useRef<HTMLDialogElement | null>(null);
  const [keyDraft, setKeyDraft] = useState(progress.settings.geminiApiKey);
  const [keyTesting, setKeyTesting] = useState(false);
  const [keyStatus, setKeyStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const micSessionRef = useRef<{ stop: () => void } | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatMessages, isThinking]);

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
      if (autoListenTimerRef.current !== null) {
        window.clearTimeout(autoListenTimerRef.current);
      }
      if (chatAutoListenTimerRef.current !== null) {
        window.clearTimeout(chatAutoListenTimerRef.current);
      }
      micSessionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const buildTutorSegments = (
    replyHanzi: string,
    analysis?: ChaoAiAnalysis,
    kidSaid?: string
  ): SpeechSegment[] => {
    const segs: SpeechSegment[] = [];
    if (analysis?.praise) {
      segs.push({ lang: 'vi', text: analysis.praise });
    }
    const cleanKid = (kidSaid ?? '').replace(/[\s，。！？,.!?]/g, '');
    const cleanBetter = (analysis?.betterHanzi ?? '').replace(/[\s，。！？,.!?]/g, '');
    const cleanReply = replyHanzi.replace(/[\s，。！？,.!?]/g, '');
    const shouldReadCorrection =
      Boolean(analysis?.betterHanzi) &&
      cleanBetter !== cleanKid &&
      cleanBetter !== cleanReply &&
      (analysis?.score ?? 100) < 90;

    if (shouldReadCorrection && analysis?.betterHanzi) {
      segs.push({ lang: 'vi', text: 'Con nghe câu nói chuẩn tiếng Trung nhé.' });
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
    const finish = () => {
      setIsSpeaking(false);
      onDone?.();
    };
    speakTutorSequence(
      buildTutorSegments(replyHanzi, analysis, kidSaid),
      progress.settings.speechRate,
      finish
    );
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
      if (handsFreeRef.current) {
        startChatListening();
      }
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

  const speakReply = (text: string, onDone?: () => void, praiseVi?: string) => {
    setIsSpeaking(true);
    setCallStatus((prev) => (prev === 'thinking' || prev === 'speaking' ? 'speaking' : prev));
    const finish = () => {
      setIsSpeaking(false);
      onDone?.();
    };
    if (praiseVi) {
      speakPraiseThenChinese(praiseVi, text, progress.settings.speechRate, finish);
    } else {
      speakChinese(text, progress.settings.speechRate, finish);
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
        if (code === 'no-speech' && callActiveRef.current && autoCallLoopRef.current && noSpeechRetriesRef.current < 3) {
          noSpeechRetriesRef.current += 1;
          scheduleAutoListen();
        }
      },
      onEnd: () => {
        setCallStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      },
    });
  };

  const scheduleAutoListen = () => {
    clearAutoListenTimer();
    if (!callActiveRef.current || !autoCallLoopRef.current) return;
    autoListenTimerRef.current = window.setTimeout(() => {
      if (callActiveRef.current && autoCallLoopRef.current) {
        beginCallListening();
      }
    }, 550);
  };

  const sendToAi = async (rawText: string, displayPinyin = '', displayMeaning = '', fromCall = false) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    unlockSpeech();
    clearAutoListenTimer();
    setMicNotice('');
    setInputText('');

    const kidMsg: LiveMessage = {
      id: `kid-${Date.now()}`,
      sender: 'kid',
      hanzi: trimmed,
      pinyin: displayPinyin,
      meaning: displayMeaning,
    };

    if (fromCall) {
      setLastHeardText(trimmed);
      setCallStatus('thinking');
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
      hskLevel: hskTarget,
      preferredModel,
      apiKey: progress.settings.geminiApiKey,
    });

    onAiTurn();
    playChime('correct', progress.settings.soundFx);

    const chaoMsg: LiveMessage = {
      id: `chao-${Date.now() + 1}`,
      sender: 'chao',
      hanzi: reply.hanzi,
      pinyin: reply.pinyin,
      meaning: reply.meaning,
      feedbackVi: reply.feedbackVi,
      analysis: reply.analysis,
      source: reply.source,
    };

    if (fromCall) {
      setLastCallReply(chaoMsg);
      setSuggestions(reply.suggestions);
      speakTutorReply(reply.hanzi, reply.analysis, trimmed, () => {
        setCallStatus('idle');
        scheduleAutoListen();
      });
    } else {
      setIsThinking(false);
      setChatMessages((prev) => [...prev, chaoMsg]);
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
    callActiveRef.current = true;
    setCallActive(true);
    setCallStatus('speaking');
    setMicNotice('');
    speakReply(lastCallReply.hanzi, () => {
      setCallStatus('idle');
      scheduleAutoListen();
    });
  };

  const endCall = () => {
    callActiveRef.current = false;
    clearAutoListenTimer();
    micSessionRef.current?.stop();
    stopSpeaking();
    setCallActive(false);
    setCallStatus('idle');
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
    speakChinese(first.chaoHanzi, progress.settings.speechRate);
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
    speakChinese(opt.chaoReplyHanzi, progress.settings.speechRate, () => {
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
        speakChinese(nextStep.chaoHanzi, progress.settings.speechRate);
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
        setRoleNote(`Chao nghe ${childName} nói "${transcript}" (${bestScore}/100 điểm)!`);
        handlePickOption(bestOpt);
      },
      onError: (msg) => {
        setIsListening(false);
        setRoleNote(msg);
      },
      onEnd: () => setIsListening(false),
    });
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Gia Sư AI CHAO — Giao Tiếp Trực Tiếp</h1>
          <p>
            Trò chuyện & gọi thoại tiếng Trung trực tiếp cùng {childName}!{' '}
            <strong style={{ color: hasGeminiKey ? 'var(--jade-dark)' : 'var(--brand-dark)' }}>
              {cloudGeminiActive && !hasLocalKey
                ? 'Đang bật Gemini AI Live (Cloud · dùng mọi máy!)'
                : hasLocalKey
                  ? 'Đang bật Gemini AI Live (máy này)'
                  : checkingCloud
                    ? 'Đang kết nối Gemini AI...'
                    : 'AI tích hợp sẵn (miễn phí)'}
            </strong>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => {
              setKeyDraft(progress.settings.geminiApiKey);
              keyDialogRef.current?.showModal();
            }}
          >
            <KeyRound size={15} /> {hasGeminiKey ? 'Cài đặt Gemini AI' : 'Nâng cấp Gemini AI'}
          </button>
        </div>
      </div>

      {/* HSK Target Level & Cai Pinyin Bridge Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ink-muted)' }}>
            Cấp độ AI:
          </span>
          {(['HSK 1', 'HSK 2', 'HSK 2→3', 'HSK 4–5'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className="toggle-chip"
              aria-pressed={hskTarget === lvl}
              onClick={() => setHskTarget(lvl)}
            >
              {lvl === 'HSK 2→3' ? '⭐ HSK 2→3' : lvl}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="toggle-chip"
          aria-pressed={hideChatPinyin}
          onClick={() => {
            setHideChatPinyin((v) => !v);
            setPeekedMsgIds([]);
          }}
        >
          {hideChatPinyin ? '🙈 Đang ẩn Pinyin (chạm để xem)' : '👁 Hiện Pinyin'}
        </button>
      </div>

      {/* AI Model Selector (supports single Viettel AI key or Gemini+Viettel failover) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ink-muted)' }}>
          Model AI:
        </span>
        {([
          ['auto', '⚡ Tự động'],
          ['DeepSeek-V4-Flash', '🧠 DeepSeek V4 Flash'],
          ['Qwen3-32B-FP8', '🇨🇳 Qwen3-32B'],
          ['gemini', '✨ Gemini Flash'],
        ] as const).map(([val, label]) => (
          <button
            key={val}
            type="button"
            className="toggle-chip"
            aria-pressed={preferredModel === val}
            onClick={() => {
              setPreferredModel(val);
              try {
                window.localStorage.setItem('chaobao-ai-model-v1', val);
              } catch {
                // ignore
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Mode Tabs */}
      <div className="cb-tablist" role="tablist" aria-label="Chế độ học cùng AI Chao">
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={mode === 'chat'}
          onClick={() => {
            endCall();
            setMode('chat');
          }}
        >
          <Sparkles size={16} /> Trò chuyện AI tự do
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={mode === 'call'}
          onClick={() => setMode('call')}
        >
          <PhoneCall size={16} /> Gọi thoại trực tiếp
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={mode === 'roleplay'}
          onClick={() => {
            endCall();
            setMode('roleplay');
          }}
        >
          Đóng vai theo tình huống
        </button>
      </div>

      {/* TAB 1: FREE-FORM AI CHAT */}
      {mode === 'chat' && (
        <div role="tabpanel" className="chat-panel">
          <div className="chat-messages">
            {chatMessages.map((m) => {
              const isKid = m.sender === 'kid';
              return (
                <div key={m.id} className={`dialogue-row ${isKid ? 'dialogue-row--right' : ''}`}>
                  <div className="dialogue-avatar" aria-hidden="true">
                    {isKid ? '🧒' : '🐼'}
                  </div>
                  <div
                    className={`dialogue-bubble ${isKid ? 'dialogue-bubble--right' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => speakChinese(m.hanzi, progress.settings.speechRate)}
                  >
                    <div className="dialogue-speaker">
                      <span>
                        {isKid ? childName : 'AI ChaoBao'}{' '}
                        {!isKid && (
                          <span className="ai-source-pill">
                            {m.source === 'gemini' ? 'Gemini AI' : 'AI sẵn'}
                          </span>
                        )}
                      </span>
                      <Volume2 size={15} color="var(--brand)" />
                    </div>
                    <div className="dialogue-hanzi hanzi" style={{ fontSize: '1.22rem' }}>
                      {m.hanzi}
                    </div>
                    {m.pinyin && (!hideChatPinyin || isKid || peekedMsgIds.includes(m.id)) && (
                      <div className="dialogue-pinyin">
                        <ToneText text={m.pinyin} />
                      </div>
                    )}
                    {m.pinyin && hideChatPinyin && !isKid && !peekedMsgIds.includes(m.id) && (
                      <button
                        type="button"
                        className="toggle-chip"
                        style={{ marginTop: 4, fontSize: '0.72rem', padding: '3px 8px' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPeekedMsgIds((prev) => [...prev, m.id]);
                        }}
                      >
                        Chạm xem Pinyin gợi ý
                      </button>
                    )}
                    {m.meaning && <div className="dialogue-vi">{m.meaning}</div>}
                    {m.analysis && (
                      <div
                        className="ai-analysis-card"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="ai-analysis-head">
                          <span>📊 Phân tích câu trả lời</span>
                          <span className="ai-score-badge">{m.analysis.score}/100</span>
                        </div>
                        <div className="ai-analysis-praise">✨ {m.analysis.praise}</div>
                        {m.analysis.betterHanzi && (
                          <button
                            type="button"
                            className="ai-better-row"
                            onClick={() => speakChinese(m.analysis!.betterHanzi!, progress.settings.speechRate)}
                          >
                            <div>
                              <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', display: 'block', fontWeight: 700 }}>
                                Cách nói chuẩn / tự nhiên hơn:
                              </span>
                              <strong className="hanzi" style={{ fontSize: '1.04rem' }}>
                                {m.analysis.betterHanzi}
                              </strong>
                              {m.analysis.betterPinyin && (
                                <span style={{ marginLeft: 6, fontSize: '0.82rem' }}>
                                  <ToneText text={m.analysis.betterPinyin} />
                                </span>
                              )}
                            </div>
                            <Volume2 size={15} color="var(--brand)" />
                          </button>
                        )}
                        {m.analysis.tipVi && (
                          <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: 4 }}>
                            {m.analysis.tipVi}
                          </div>
                        )}
                      </div>
                    )}
                    {m.feedbackVi && (
                      <div className="ai-feedback-note">{m.feedbackVi}</div>
                    )}
                  </div>
                </div>
              );
            })}
            {isThinking && (
              <div className="dialogue-row">
                <div className="dialogue-avatar" aria-hidden="true">
                  🐼
                </div>
                <div className="dialogue-bubble">
                  <div style={{ fontWeight: 700, color: 'var(--brand-dark)', fontSize: '0.9rem' }}>
                    ChaoBao đang nghĩ câu trả lời cho {childName}...
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="chat-composer">
            {/* Hands-Free Automatic Conversation Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${handsFreeChat ? 'btn-coral' : 'btn-jade'}`}
                onClick={toggleHandsFreeChat}
              >
                {handsFreeChat ? <MicOff size={15} /> : <PhoneCall size={15} />}
                {handsFreeChat ? 'Dừng trò chuyện tự động' : 'Bắt đầu nói chuyện tự động (rảnh tay)'}
              </button>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: handsFreeChat ? 'var(--jade-dark)' : 'var(--ink-soft)' }}>
                {handsFreeChat
                  ? isListening
                    ? '🟢 Đang nghe bé nói...'
                    : isThinking
                      ? '🧠 AI đang chấm & nghĩ câu trả lời...'
                      : isSpeaking
                        ? '🔊 AI đang khen/sửa & hỏi tiếp...'
                        : '🔄 Tự động nghe lượt tiếp theo...'
                  : 'Nói 1 lần → AI nhận xét tiếng Việt → sửa mẫu tiếng Trung chuẩn → tự nghe tiếp!'}
              </span>
            </div>

            {/* Quick Suggestion Chips */}
            <div className="chat-suggestions" aria-label="Câu gợi ý nhanh">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="toggle-chip"
                  style={{ textAlign: 'left' }}
                  onClick={() => void sendToAi(s.hanzi, s.pinyin, s.meaning)}
                >
                  <span className="hanzi">{s.hanzi}</span>
                  {s.meaning && (
                    <span style={{ fontWeight: 500, color: 'var(--ink-muted)', marginLeft: 5 }}>
                      ({s.meaning})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {liveTranscript && (
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--jade-dark)', background: 'var(--jade-soft)', padding: '8px 12px', borderRadius: 12, marginTop: 8 }}>
                🎙️ Đang nghe: &ldquo;{liveTranscript}&rdquo;
              </div>
            )}

            {micNotice && (
              <div style={{ fontSize: '0.82rem', color: '#9a5b00', background: 'var(--sun-soft)', padding: '8px 12px', borderRadius: 12, marginTop: 8, fontWeight: 600 }}>
                {micNotice}
              </div>
            )}

            <div className="ai-input-row">
              <button
                type="button"
                className="toggle-chip"
                aria-pressed={micLang === 'zh-CN'}
                title="Đổi ngôn ngữ nhận diện micro (Tiếng Trung / Tiếng Việt)"
                onClick={() => setMicLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
              >
                {micLang === 'zh-CN' ? '🇨🇳 Trung' : '🇻🇳 Việt'}
              </button>

              <button
                type="button"
                className={`btn btn-icon ${isListening ? 'btn-coral' : 'btn-primary'}`}
                onClick={toggleChatMic}
                aria-label={isListening ? 'Dừng nói' : 'Bấm để nói chuyện với AI Chao'}
              >
                {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              </button>

              <input
                type="text"
                className="ai-text-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && inputText.trim()) {
                    void sendToAi(inputText);
                  }
                }}
                placeholder={`Nói/gõ tiếng Trung hoặc hỏi "con mèo tiếng Trung là gì?"...`}
                aria-label="Nhập câu hỏi hoặc câu tiếng Trung gửi cho AI Chao"
              />

              <button
                type="button"
                className="btn btn-primary btn-icon"
                disabled={!inputText.trim() || isThinking}
                onClick={() => void sendToAi(inputText)}
                aria-label="Gửi tin nhắn cho AI Chao"
              >
                <Send size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: '0.76rem', color: 'var(--ink-soft)', fontWeight: 600, gap: 8, flexWrap: 'wrap' }}>
              <span>
                {isListening
                  ? `Đang nghe (${micLang === 'zh-CN' ? 'tiếng Trung' : 'tiếng Việt'})...`
                  : isSpeaking
                    ? '🔊 ChaoBao đang đọc to...'
                    : 'Chạm bong bóng bất kỳ để nghe phát âm chuẩn!'}
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="toggle-chip"
                  style={{ fontSize: '0.72rem', padding: '3px 8px' }}
                  onClick={() => {
                    unlockSpeech();
                    speakPraiseThenChinese(
                      `Chào ${childName}! Loa đã sẵn sàng rồi nhé!`,
                      `你好，${childName}！`,
                      progress.settings.speechRate
                    );
                  }}
                >
                  <Volume2 size={13} /> Thử loa AI
                </button>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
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
        </div>
      )}

      {/* TAB 2: LIVE VOICE CALL */}
      {mode === 'call' && (
        <div role="tabpanel" className="voice-call-stage">
          <div className={`call-mascot-ring ${callStatus === 'speaking' ? 'is-speaking' : ''} ${callStatus === 'listening' ? 'is-listening' : ''}`}>
            <ChaoMascot
              size={146}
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
          </div>

          {(callStatus === 'speaking' || callStatus === 'listening') && (
            <div className="waveform" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => (
                <span key={n} style={{ animationDelay: `${n * 0.12}s` }} />
              ))}
            </div>
          )}

          <div className="call-subtitle-card">
            <div className="hanzi" style={{ fontSize: 'clamp(1.4rem, 4vw, 2rem)', fontWeight: 900 }}>
              {lastCallReply.hanzi}
            </div>
            <div style={{ fontSize: '1.08rem', margin: '4px 0' }}>
              <ToneText text={lastCallReply.pinyin} />
            </div>
            <div style={{ fontSize: '0.94rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
              {lastCallReply.meaning}
            </div>
            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => {
                  unlockSpeech();
                  speakTutorReply(lastCallReply.hanzi, lastCallReply.analysis, lastHeardText);
                }}
              >
                <Volume2 size={15} /> Nghe lại Chao nói
              </button>
              <button
                type="button"
                className="toggle-chip"
                aria-pressed={autoCallLoop}
                onClick={() => setAutoCallLoop((v) => !v)}
              >
                {autoCallLoop ? '🔄 Tự nghe tiếp: BẬT' : '⏸ Tự nghe tiếp: TẮT'}
              </button>
            </div>
            {lastHeardText && (
              <div style={{ marginTop: 10, fontSize: '0.84rem', color: 'var(--brand-dark)', fontWeight: 700 }}>
                {childName} vừa nói: &ldquo;{lastHeardText}&rdquo;
              </div>
            )}
            {lastCallReply.analysis && (
              <div className="ai-analysis-card" style={{ textAlign: 'left', marginTop: 12 }}>
                <div className="ai-analysis-head">
                  <span>📊 Phân tích câu trả lời</span>
                  <span className="ai-score-badge">{lastCallReply.analysis.score}/100</span>
                </div>
                <div className="ai-analysis-praise">✨ {lastCallReply.analysis.praise}</div>
                {lastCallReply.analysis.tipVi && (
                  <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: 4 }}>
                    {lastCallReply.analysis.tipVi}
                  </div>
                )}
              </div>
            )}
          </div>

          {micNotice && (
            <div style={{ fontSize: '0.84rem', color: '#9a5b00', background: 'var(--sun-soft)', padding: '8px 14px', borderRadius: 14, maxWidth: 460 }}>
              {micNotice}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
            {!callActive ? (
              <button type="button" className="btn btn-jade btn-lg" onClick={startCall}>
                <PhoneCall size={22} /> Bắt đầu gọi thoại với Chao
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="toggle-chip"
                  aria-pressed={micLang === 'zh-CN'}
                  onClick={() => setMicLang((l) => (l === 'zh-CN' ? 'vi-VN' : 'zh-CN'))}
                >
                  Nói bằng: {micLang === 'zh-CN' ? '🇨🇳 Tiếng Trung' : '🇻🇳 Tiếng Việt'}
                </button>
                <button
                  type="button"
                  className={`mic-btn ${callStatus === 'listening' ? 'mic-btn--listening' : ''}`}
                  onClick={toggleCallMic}
                  aria-label="Nói chuyện với AI Chao"
                >
                  {callStatus === 'listening' ? <MicOff size={34} /> : <Mic size={34} />}
                </button>
                <button type="button" className="btn btn-coral btn-sm" onClick={endCall}>
                  Kết thúc
                </button>
              </>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
            {callStatus === 'listening'
              ? 'Chao đang lắng nghe... Bé nói thật to nhé!'
              : callStatus === 'thinking'
                ? 'Chao đang nghĩ câu trả lời...'
                : callStatus === 'speaking'
                  ? 'Chao đang nói chuyện với bé...'
                  : 'Bấm micro để nói từng câu trực tiếp giống gọi điện cho gia sư AI!'}
          </p>
        </div>
      )}

      {/* TAB 3: ROLEPLAY SCENARIOS */}
      {mode === 'roleplay' && (
        <div role="tabpanel">
          {!scenario ? (
            <div className="scenario-grid">
              {CHAO_SCENARIOS.map((s) => {
                const isCompleted = progress.chaoCompletedIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    className="scenario-card"
                    style={{ borderTop: `5px solid ${s.color}` }}
                    onClick={() => startScenario(s)}
                  >
                    <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '2.2rem' }}>{s.emoji}</span>
                      {isCompleted ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 800, color: 'var(--jade-dark)', background: 'var(--jade-soft)', padding: '4px 9px', borderRadius: 999 }}>
                          <CheckCircle2 size={14} /> Đã xong
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: s.color }}>
                          {s.levelLabel}
                        </span>
                      )}
                    </div>
                    <strong style={{ fontSize: '1.08rem', color: 'var(--ink)' }}>{s.title}</strong>
                    <span style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{s.subtitle}</span>
                    <span style={{ marginTop: 'auto', fontSize: '0.82rem', fontWeight: 800, color: s.color }}>
                      Bắt đầu đóng vai ›
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => setScenario(null)}>
                  <ArrowLeft size={16} /> Đổi chủ đề
                </button>
                <strong style={{ fontSize: '1.08rem' }}>
                  {scenario.emoji} {scenario.title}
                </strong>
              </div>

              <div className="chat-panel">
                <div className="chat-messages">
                  {roleMessages.map((m) => {
                    const isKid = m.sender === 'kid';
                    return (
                      <div key={m.id} className={`dialogue-row ${isKid ? 'dialogue-row--right' : ''}`}>
                        <div className="dialogue-avatar" aria-hidden="true">
                          {isKid ? '🧒' : '🐼'}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakChinese(m.hanzi, progress.settings.speechRate)}
                          className={`dialogue-bubble ${isKid ? 'dialogue-bubble--right' : ''}`}
                        >
                          <div className="dialogue-speaker">
                            <span>{isKid ? childName : 'ChaoBao'}</span>
                            <Volume2 size={15} color="var(--brand)" />
                          </div>
                          <div className="dialogue-hanzi hanzi" style={{ fontSize: '1.22rem' }}>
                            {m.hanzi}
                          </div>
                          {progress.settings.showPinyinDefault && (
                            <div className="dialogue-pinyin">
                              <ToneText text={m.pinyin} />
                            </div>
                          )}
                          <div className="dialogue-vi">{m.meaning}</div>
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="chat-composer">
                  {roleDone ? (
                    <div style={{ textAlign: 'center', padding: '8px 0' }}>
                      <ChaoMascot size={68} mood="cheer" />
                      <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--jade-dark)', margin: '6px 0 10px' }}>
                        <Sparkles size={18} style={{ verticalAlign: '-3px' }} /> Giỏi quá! {childName} hoàn thành đóng vai (+20 XP)!
                      </div>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => setScenario(null)}>
                        Chọn tình huống khác
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                          {scenario.steps[stepIdx]?.hintVi}
                        </span>
                        <button
                          type="button"
                          className={`btn btn-sm ${isListening ? 'btn-coral' : 'btn-primary'}`}
                          onClick={handleRoleVoice}
                        >
                          {isListening ? <MicOff size={15} /> : <Mic size={15} />}
                          {isListening ? 'Đang nghe...' : 'Nói bằng micro'}
                        </button>
                      </div>
                      {roleNote && (
                        <div style={{ marginTop: 8, fontSize: '0.82rem', fontWeight: 600, color: 'var(--brand-dark)' }}>
                          {roleNote}
                        </div>
                      )}
                      <div className="chat-option-list">
                        {scenario.steps[stepIdx]?.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className="chat-option-btn"
                            onClick={() => handlePickOption(opt)}
                          >
                            <div className="hanzi" style={{ fontSize: '1.12rem', fontWeight: 800 }}>
                              {opt.hanzi}
                            </div>
                            <div style={{ fontSize: '0.8rem' }}>
                              <ToneText text={opt.pinyin} />
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                              {opt.meaning}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Optional Gemini API Key Modal */}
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
            Dán <strong>API Key miễn phí của Google AI Studio</strong> vào đây để <strong>bé {childName}</strong> trò chuyện mở không giới hạn với AI CHAO: AI hỏi → bé trả lời → AI <strong>chấm điểm &amp; phân tích sửa lỗi</strong> ngay lập tức!
          </p>
          <ol style={{ margin: 0, paddingLeft: 20, fontSize: '0.84rem', color: 'var(--ink)', lineHeight: 1.6 }}>
            <li>
              Mở{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--brand)', fontWeight: 700 }}
              >
                aistudio.google.com/apikey
              </a>{' '}
              (đăng nhập Gmail, hoàn toàn miễn phí).
            </li>
            <li>Bấm <strong>Create API key</strong> → copy chuỗi bắt đầu bằng <code>AIza...</code></li>
            <li>Dán vào ô dưới đây → bấm <strong>Kiểm tra kết nối Key</strong> → <strong>Lưu &amp; Bật</strong>!</li>
          </ol>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--jade-dark)', fontWeight: 700 }}>
            🔒 Key chỉ lưu trên trình duyệt máy anh (<code>localStorage</code>), không gửi tới máy chủ trung gian nào.
          </p>
          <div>
            <label htmlFor="gemini-key-input" style={{ display: 'block', fontWeight: 800, fontSize: '0.86rem', marginBottom: 6 }}>
              Gemini API Key (miễn phí từ AI Studio)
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
              className="ai-text-input"
              style={{ width: '100%' }}
            />
          </div>
          {keyStatus && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                fontSize: '0.84rem',
                fontWeight: 700,
                background: keyStatus.ok ? 'var(--jade-soft)' : 'var(--coral-soft)',
                color: keyStatus.ok ? 'var(--jade-dark)' : 'var(--coral-dark)',
              }}
            >
              {keyStatus.ok ? '✅ ' : '⚠️ '}
              {keyStatus.message}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              disabled={keyTesting || !keyDraft.trim()}
              onClick={async () => {
                setKeyTesting(true);
                setKeyStatus(null);
                const result = await testGeminiApiKey(keyDraft);
                setKeyTesting(false);
                setKeyStatus(result);
              }}
            >
              {keyTesting ? 'Đang kiểm tra...' : 'Kiểm tra kết nối Key'}
            </button>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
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
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onUpdateSettings({ geminiApiKey: keyDraft.trim() });
                  keyDialogRef.current?.close();
                }}
              >
                Lưu &amp; Bật Gemini Live
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
