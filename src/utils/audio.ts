let audioCtx: AudioContext | null = null;
let cachedZhVoice: SpeechSynthesisVoice | null = null;
let cachedViVoice: SpeechSynthesisVoice | null = null;
let speechUnlocked = false;
let pendingSpeakTimer: number | null = null;
let safetyTimer: number | null = null;
let playSeq = 0;

// Shared HTMLAudioElement so mobile/desktop browsers keep autoplay unlocked across async fetches
let sharedAudio: HTMLAudioElement | null = null;
const ttsUrlCache = new Map<string, string>();
const ttsInflightCache = new Map<string, Promise<string | null>>();

// 1-sample silent WAV to unlock HTMLAudioElement inside a user gesture
const SILENT_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

// Keep references alive so Chromium does not garbage-collect utterances before onend fires
const activeUtterances = new Set<SpeechSynthesisUtterance>();

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function clearTimers(): void {
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✨⭐🌟🎉🎁🔥📊💡⚠️✅❌🎯🙈👁]/gu, '')
    .replace(/[*_`#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanVietnameseOnly(text: string): string {
  return cleanTextForSpeech(text)
    .replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/["'“”‘’]/g, '')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export interface SpeechSegment {
  lang: 'vi' | 'zh';
  text: string;
  gender?: 'female' | 'male';
}

function pickMandarinVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedZhVoice;
  const preferred = [
    (v: SpeechSynthesisVoice) =>
      v.lang === 'zh-CN' && /xiaoxiao|tingting|meijia|huihui|yaoyao/i.test(v.name),
    (v: SpeechSynthesisVoice) =>
      v.lang === 'zh-CN' && /google/i.test(v.name),
    (v: SpeechSynthesisVoice) => v.lang === 'zh-CN',
    (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith('zh-cn'),
    (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith('zh'),
  ];
  for (const matcher of preferred) {
    const found = voices.find(matcher);
    if (found) {
      cachedZhVoice = found;
      return found;
    }
  }
  return null;
}

function pickVietnameseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedViVoice;
  const preferred = [
    (v: SpeechSynthesisVoice) =>
      v.lang.toLowerCase() === 'vi-vn' && /hoaimy|google|linh|mai|namminh/i.test(v.name),
    (v: SpeechSynthesisVoice) => v.lang.toLowerCase() === 'vi-vn',
    (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith('vi'),
  ];
  for (const matcher of preferred) {
    const found = voices.find(matcher);
    if (found) {
      cachedViVoice = found;
      return found;
    }
  }
  return null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedZhVoice = null;
    cachedViVoice = null;
    pickMandarinVoice();
    pickVietnameseVoice();
  });
}

export function hasVoiceFor(langPrefix: 'zh' | 'vi'): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return true;
  return voices.some((v) => v.lang.toLowerCase().startsWith(langPrefix));
}

export function unlockSpeech(): void {
  if (typeof window === 'undefined') return;
  try {
    getAudioCtx();
    const audio = getSharedAudio();
    if (audio && !speechUnlocked) {
      audio.src = SILENT_WAV;
      audio.volume = 0.01;
      void audio.play().catch(() => {
        // ignore
      });
    }
    if ('speechSynthesis' in window && !speechUnlocked) {
      const synth = window.speechSynthesis;
      if (synth.paused) synth.resume();
    }
    speechUnlocked = true;
  } catch {
    // ignore
  }
}

export function stopSpeaking(): void {
  playSeq += 1;
  clearTimers();
  if (sharedAudio) {
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
      sharedAudio.onended = null;
      sharedAudio.onerror = null;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  activeUtterances.clear();
}

async function fetchTtsUrl(
  text: string,
  lang: 'zh' | 'vi',
  rate = 1.0,
  gender: 'female' | 'male' = 'female'
): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const normRate = rate <= 0.78 ? 0.78 : rate >= 0.96 ? 1.0 : 0.9;
  const key = `neural2::${lang}::${gender}::${normRate}::${text}`;
  const cached = ttsUrlCache.get(key);
  if (cached) return cached;

  const inflight = ttsInflightCache.get(key);
  if (inflight) return inflight;

  const url = `/api/tts?v=neural2&lang=${lang}&gender=${gender}&rate=${normRate}&text=${encodeURIComponent(text)}`;
  const task = fetch(url, { method: 'GET' })
    .then(async (res) => {
      if (!res.ok) return null;
      const blob = await res.blob();
      if (!blob || blob.size < 100) return null;
      const objUrl = URL.createObjectURL(blob);
      ttsUrlCache.set(key, objUrl);
      return objUrl;
    })
    .catch(() => null)
    .finally(() => {
      ttsInflightCache.delete(key);
    });

  ttsInflightCache.set(key, task);
  return task;
}

function playWavUrl(
  objUrl: string,
  playbackRate: number,
  seq: number,
  onEnd?: () => void
): Promise<boolean> {
  return new Promise((resolve) => {
    const audio = getSharedAudio();
    if (!audio || seq !== playSeq) {
      resolve(false);
      return;
    }

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (seq === playSeq) {
        audio.onended = null;
        audio.onerror = null;
      }
      resolve(ok);
      if (ok && seq === playSeq) onEnd?.();
    };

    try {
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.src = objUrl;
      audio.volume = 1;
      audio.playbackRate = Math.min(1.35, Math.max(0.6, playbackRate));
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.catch(() => finish(false));
      }
    } catch {
      finish(false);
    }
  });
}

function fallbackBrowserSpeak(
  text: string,
  lang: 'zh-CN' | 'vi-VN',
  rate: number,
  seq: number,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || seq !== playSeq) {
    onEnd?.();
    return;
  }
  try {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (safetyTimer !== null) {
        window.clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      if (seq === playSeq) onEnd?.();
    };

    const synth = window.speechSynthesis;
    const doSpeak = () => {
      if (seq !== playSeq) {
        finish();
        return;
      }
      if (synth.paused) synth.resume();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = Math.min(1.25, Math.max(0.55, rate));
      utter.pitch = lang === 'vi-VN' ? 1.06 : 1.05;
      utter.volume = 1;
      const voice = lang === 'vi-VN' ? pickVietnameseVoice() : pickMandarinVoice();
      if (voice) utter.voice = voice;

      activeUtterances.add(utter);
      utter.onend = () => {
        activeUtterances.delete(utter);
        finish();
      };
      utter.onerror = () => {
        activeUtterances.delete(utter);
        finish();
      };

      const estMs = Math.max(2500, text.length * (lang === 'vi-VN' ? 130 : 380) + 1500);
      safetyTimer = window.setTimeout(() => {
        activeUtterances.delete(utter);
        finish();
      }, estMs);

      synth.speak(utter);
    };

    if (synth.speaking || synth.pending) {
      synth.cancel();
      pendingSpeakTimer = window.setTimeout(doSpeak, 60);
    } else {
      doSpeak();
    }
  } catch {
    onEnd?.();
  }
}

export function speakChinese(
  text: string,
  rate = 0.9,
  onEnd?: () => void,
  gender: 'female' | 'male' = 'female'
): boolean {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    onEnd?.();
    return false;
  }

  stopSpeaking();
  const mySeq = playSeq;
  const normRate = rate <= 0.78 ? 0.78 : rate >= 0.96 ? 1.0 : 0.9;

  void (async () => {
    const objUrl = await fetchTtsUrl(cleaned, 'zh', normRate, gender);
    if (mySeq !== playSeq) return;
    if (objUrl) {
      // Neural MP3 is synthesized directly at normRate via SSML — keep playbackRate=1.0 to avoid pitch/robotic artifacts
      const ok = await playWavUrl(objUrl, 1.0, mySeq, onEnd);
      if (ok) return;
    }
    if (mySeq !== playSeq) return;
    fallbackBrowserSpeak(cleaned, 'zh-CN', rate, mySeq, onEnd);
  })();

  return true;
}

export function speakVietnamese(
  text: string,
  onEnd?: () => void,
  rate = 1.0,
  gender: 'female' | 'male' = 'female'
): boolean {
  const cleaned = cleanVietnameseOnly(text);
  if (!cleaned) {
    onEnd?.();
    return false;
  }

  stopSpeaking();
  const mySeq = playSeq;

  void (async () => {
    const objUrl = await fetchTtsUrl(cleaned, 'vi', rate, gender);
    if (mySeq !== playSeq) return;
    if (objUrl) {
      const ok = await playWavUrl(objUrl, 1.0, mySeq, onEnd);
      if (ok) return;
    }
    if (mySeq !== playSeq) return;
    fallbackBrowserSpeak(cleaned, 'vi-VN', rate, mySeq, onEnd);
  })();

  return true;
}

/**
 * Plays a strictly separated sequence of Vietnamese and Mandarin segments.
 * Every Vietnamese segment uses the vi-VN voice (Hanzi stripped);
 * every Mandarin segment uses the native zh-CN neural voice.
 */
export function speakTutorSequence(
  segments: SpeechSegment[],
  zhRate = 0.9,
  onEnd?: () => void
): void {
  const cleaned = segments
    .map((s) => ({
      lang: s.lang,
      gender: s.gender ?? 'female',
      text: s.lang === 'vi' ? cleanVietnameseOnly(s.text) : cleanTextForSpeech(s.text),
    }))
    .filter((s) => s.text.length > 0);

  if (!cleaned.length) {
    onEnd?.();
    return;
  }

  stopSpeaking();
  const mySeq = playSeq;
  const normZhRate = zhRate <= 0.78 ? 0.78 : zhRate >= 0.96 ? 1.0 : 0.9;

  void (async () => {
    // Pre-fetch ALL clips in parallel so transitions between vi & zh have zero gap
    const urls = await Promise.all(
      cleaned.map((s) => fetchTtsUrl(s.text, s.lang, s.lang === 'vi' ? 1.0 : normZhRate, s.gender))
    );
    if (mySeq !== playSeq) return;

    for (let i = 0; i < cleaned.length; i += 1) {
      if (mySeq !== playSeq) return;
      const seg = cleaned[i];
      const url = urls[i];

      if (url) {
        const ok = await playWavUrl(url, 1.0, mySeq);
        if (mySeq !== playSeq) return;
        if (ok) continue;
      }

      if (mySeq !== playSeq) return;
      await new Promise<void>((resolve) => {
        fallbackBrowserSpeak(
          seg.text,
          seg.lang === 'vi' ? 'vi-VN' : 'zh-CN',
          seg.lang === 'vi' ? 1.0 : zhRate,
          mySeq,
          resolve
        );
      });
    }

    if (mySeq === playSeq) onEnd?.();
  })();
}

export function pickRandomPraiseVi(childName = 'Khôi Nguyên'): string {
  const list = [
    `Giỏi quá ${childName} ơi!`,
    `Tuyệt vời! ${childName} làm đúng rồi!`,
    `Hoan hô ${childName}! Quá đỉnh luôn!`,
    `${childName} thông minh quá đi!`,
    `Xuất sắc luôn ${childName} ơi!`,
    `Đúng rồi! Chao khen ${childName} nhé!`,
  ];
  return list[Math.floor(Math.random() * list.length)];
}

export function speakPraiseThenChinese(
  praiseVi: string,
  chineseText: string,
  zhRate = 0.9,
  onEnd?: () => void
): void {
  speakTutorSequence(
    [
      { lang: 'vi', text: praiseVi },
      { lang: 'zh', text: chineseText },
    ],
    zhRate,
    onEnd
  );
}

export function playChime(
  kind: 'correct' | 'wrong' | 'complete' | 'tap',
  enabled = true
): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playTone = (
    freq: number,
    startOffset: number,
    dur: number,
    vol = 0.08,
    type: OscillatorType = 'sine'
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(vol, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + dur + 0.02);
  };

  if (kind === 'tap') {
    playTone(540, 0, 0.06, 0.04, 'triangle');
  } else if (kind === 'correct') {
    playTone(523.25, 0, 0.14, 0.08, 'triangle');
    playTone(659.25, 0.09, 0.16, 0.08, 'triangle');
    playTone(783.99, 0.18, 0.24, 0.09, 'triangle');
  } else if (kind === 'wrong') {
    playTone(280, 0, 0.16, 0.06, 'sine');
    playTone(220, 0.12, 0.22, 0.06, 'sine');
  } else if (kind === 'complete') {
    playTone(523.25, 0, 0.15, 0.08, 'triangle');
    playTone(659.25, 0.11, 0.15, 0.08, 'triangle');
    playTone(783.99, 0.22, 0.16, 0.09, 'triangle');
    playTone(1046.5, 0.34, 0.38, 0.1, 'triangle');
  }
}

export function playWheelTick(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.03);
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.04);
}

export function playUnboxingChime(rarity: 'R' | 'SR' | 'SSR', enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const tone = (freq: number, start: number, dur: number, vol: number, type: OscillatorType = 'triangle') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(0.001, now + start);
    gain.gain.exponentialRampToValueAtTime(vol, now + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.03);
  };

  if (rarity === 'SSR') {
    tone(523.25, 0, 0.18, 0.09);
    tone(659.25, 0.09, 0.18, 0.09);
    tone(783.99, 0.18, 0.2, 0.1);
    tone(1046.5, 0.28, 0.26, 0.11);
    tone(1318.5, 0.39, 0.45, 0.11, 'sine');
    tone(1567.98, 0.48, 0.52, 0.08, 'sine');
  } else if (rarity === 'SR') {
    tone(493.88, 0, 0.16, 0.08);
    tone(659.25, 0.1, 0.18, 0.085);
    tone(987.77, 0.22, 0.35, 0.095, 'sine');
  } else {
    tone(523.25, 0, 0.14, 0.075);
    tone(783.99, 0.1, 0.24, 0.075);
  }
}

export function playDuHoaKySfx(
  kind: 'whistle' | 'combo' | 'tick' | 'wrong' | 'unlock' | 'record',
  enabled = true,
  comboLevel = 1
): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const tone = (
    freq: number,
    start: number,
    dur: number,
    vol: number,
    type: OscillatorType = 'triangle',
    endFreq?: number
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + start + dur);
    }
    gain.gain.setValueAtTime(0.001, now + start);
    gain.gain.exponentialRampToValueAtTime(vol, now + start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.03);
  };

  if (kind === 'whistle') {
    // Warm twin-tone vintage steam train whistle
    tone(523.25, 0, 0.28, 0.065, 'sine', 540);
    tone(659.25, 0, 0.28, 0.045, 'triangle', 672);
    tone(523.25, 0.34, 0.42, 0.07, 'sine', 512);
    tone(659.25, 0.34, 0.42, 0.05, 'triangle', 645);
  } else if (kind === 'combo') {
    const semis = Math.min(10, Math.max(0, comboLevel - 1));
    const root = 523.25 * Math.pow(2, semis / 12);
    tone(root, 0, 0.12, 0.075, 'triangle');
    tone(root * 1.25, 0.07, 0.18, 0.08, 'triangle');
    if (comboLevel >= 3) {
      tone(root * 1.5, 0.14, 0.22, 0.085, 'sine');
    }
  } else if (kind === 'tick') {
    tone(880, 0, 0.045, 0.03, 'square', 660);
  } else if (kind === 'wrong') {
    tone(220, 0, 0.16, 0.07, 'sawtooth', 165);
    tone(185, 0.11, 0.2, 0.06, 'sine', 135);
  } else if (kind === 'unlock') {
    tone(587.33, 0, 0.14, 0.08, 'triangle');
    tone(739.99, 0.1, 0.14, 0.085, 'triangle');
    tone(880, 0.2, 0.18, 0.09, 'triangle');
    tone(1174.66, 0.3, 0.36, 0.1, 'sine');
  } else if (kind === 'record') {
    tone(523.25, 0, 0.12, 0.08, 'triangle');
    tone(659.25, 0.09, 0.12, 0.08, 'triangle');
    tone(783.99, 0.18, 0.14, 0.085, 'triangle');
    tone(1046.5, 0.27, 0.2, 0.095, 'triangle');
    tone(1318.5, 0.38, 0.42, 0.1, 'sine');
  }
}
