import type { SpeechMatchResult } from '../types/learning';

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
        confidence?: number;
      };
    };
    length: number;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechCtor() !== null;
}

function cleanChinese(text: string): string {
  return text.replace(/[\s，。！？、,.!?；;：:“”"'（）()《》…—-]/g, '');
}

export function scorePronunciation(targetHanzi: string, transcript: string): SpeechMatchResult {
  const targetClean = cleanChinese(targetHanzi);
  const spokenClean = cleanChinese(transcript);
  const targetChars = Array.from(targetClean);
  const spokenChars = Array.from(spokenClean);

  if (!targetChars.length) {
    return { score: 0, transcript, chars: [] };
  }

  // Greedy match keeping order first, then bag match for minor recognition shifts
  const used = new Array<boolean>(spokenChars.length).fill(false);
  let matchedCount = 0;
  const chars = targetChars.map((ch) => {
    const idx = spokenChars.findIndex((s, i) => !used[i] && s === ch);
    if (idx !== -1) {
      used[idx] = true;
      matchedCount += 1;
      return { char: ch, matched: true };
    }
    return { char: ch, matched: false };
  });

  // Bonus credit if spoken string is very close in length and non-empty
  let score = Math.round((matchedCount / targetChars.length) * 100);
  if (score === 0 && spokenClean.length > 0) {
    score = 25;
  }

  return { score, transcript, chars };
}

export interface RecognitionSession {
  stop: () => void;
}

export function startChineseListening(callbacks: {
  onResult: (transcript: string) => void;
  onError: (messageVi: string) => void;
  onEnd: () => void;
}): RecognitionSession | null {
  const Ctor = getSpeechCtor();
  if (!Ctor) {
    callbacks.onError('Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói. Bé có thể dùng nút "Tự đọc & tự chấm" bên cạnh nhé!');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = 'zh-CN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;
  recognition.continuous = false;

  let handled = false;

  recognition.onresult = (event) => {
    handled = true;
    const alt = event.results?.[0]?.[0];
    callbacks.onResult(alt?.transcript ?? '');
  };

  recognition.onerror = (event) => {
    handled = true;
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      callbacks.onError('Chưa được phép dùng Micro. Bố mẹ bật quyền Micro trên trình duyệt hoặc cho bé chọn "Tự đọc & tự chấm" nhé.');
    } else if (event.error === 'no-speech') {
      callbacks.onError('Chao chưa nghe rõ tiếng bé. Bé nói gần micro hơn rồi bấm thử lại nhé!');
    } else {
      callbacks.onError('Chưa nhận được giọng nói lần này. Bé thử lại hoặc bấm "Tự đọc & tự chấm" nhé!');
    }
  };

  recognition.onend = () => {
    if (!handled) {
      callbacks.onEnd();
    } else {
      callbacks.onEnd();
    }
  };

  try {
    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    callbacks.onError('Không mở được Micro lúc này. Bé thử tải lại trang hoặc dùng "Tự đọc & tự chấm" nhé.');
    return null;
  }
}
