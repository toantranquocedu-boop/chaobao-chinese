import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  BookMarked,
  BookOpenText,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Landmark,
  Mic,
  Play,
  Search,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { UNITS } from '../data/curriculum';
import { DAILY_PHRASES, PICTOGRAPHS, STORIES } from '../data/discoverData';
import { EXTRA_GRAMMAR_HANDBOOK } from '../data/grammarHandbook';
import { HSK5_VOL2_GRAMMAR } from '../data/hsk5Vol2MasteryData';
import { CULTURE_KNOWLEDGE } from '../data/knowledgeData';
import { VOCAB_LIST, VOCAB_MAP, getVocabHskLevel } from '../data/vocab';
import type { StoryData, UserProgress } from '../types/learning';
import { playChime, speakChinese, stopSpeaking } from '../utils/audio';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';
import { TrifectaHub } from './TrifectaHub';
import discoverScene from '../assets/images/hsk5_scene_beijing.webp';

interface DiscoverTabProps {
  progress: UserProgress;
  onStoryRead: (storyId: string) => void;
  onSaveWordToReview?: (vocabId: string, hanzi: string) => void;
  onStoryQuizReward?: (storyId: string, score: number, total: number) => void;
  onTrifectaReadingComplete?: (readingId: string, titleVi: string) => void;
}

type DiscoverSubTab =
  | 'trifecta'
  | 'grammar'
  | 'wordbook'
  | 'culture'
  | 'stories'
  | 'pictographs'
  | 'phrases';

interface LookupWord {
  hanzi: string;
  pinyin: string;
  meaning: string;
  vocabId?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function stripDiacritics(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Splits a Chinese sentence into clickable tokens using story vocab hints
 * sorted longest-first so multi-character HSK 2-3 words stay intact.
 */
function tokenizeSentence(
  sentence: string,
  hints: LookupWord[]
): ({ text: string; word?: LookupWord })[] {
  if (hints.length === 0) return [{ text: sentence }];
  const sorted = [...hints].sort((a, b) => b.hanzi.length - a.hanzi.length);
  const result: { text: string; word?: LookupWord }[] = [];
  let i = 0;
  let plain = '';

  while (i < sentence.length) {
    let matched: LookupWord | undefined;
    for (const h of sorted) {
      if (h.hanzi.length > 0 && sentence.startsWith(h.hanzi, i)) {
        matched = h;
        break;
      }
    }
    if (matched) {
      if (plain) {
        result.push({ text: plain });
        plain = '';
      }
      result.push({ text: matched.hanzi, word: matched });
      i += matched.hanzi.length;
    } else {
      plain += sentence[i];
      i += 1;
    }
  }
  if (plain) result.push({ text: plain });
  return result;
}

export function DiscoverTab({
  progress,
  onStoryRead,
  onSaveWordToReview,
  onStoryQuizReward,
  onTrifectaReadingComplete,
}: DiscoverTabProps) {
  const [subTab, setSubTab] = useState<DiscoverSubTab>('trifecta');
  const [storyLevelFilter, setStoryLevelFilter] = useState<'all' | 2 | 3>('all');
  const [activeStory, setActiveStory] = useState<StoryData | null>(null);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [showPinyin, setShowPinyin] = useState(progress.settings.showPinyinDefault);
  const [slowMode, setSlowMode] = useState(false);
  const [selectedWord, setSelectedWord] = useState<LookupWord | null>(null);
  const [savedWordIds, setSavedWordIds] = useState<Record<string, boolean>>({});
  const [recordingIdx, setRecordingIdx] = useState<number | null>(null);
  const [shadowFeedback, setShadowFeedback] = useState<{ idx: number; ok: boolean; text: string } | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [grammarLevel, setGrammarLevel] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');
  const [grammarQuery, setGrammarQuery] = useState('');
  const [grammarLimit, setGrammarLimit] = useState(12);
  const [wordQuery, setWordQuery] = useState('');
  const [wordLevel, setWordLevel] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');
  const [wordStatus, setWordStatus] = useState<'all' | 'learned' | 'new'>('all');
  const [wordLimit, setWordLimit] = useState(36);
  const recRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    setShowPinyin(progress.settings.showPinyinDefault);
  }, [progress.settings.showPinyinDefault]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recRef.current?.stop();
    };
  }, []);

  const allGrammar = useMemo(() => {
    const items: {
      id: string;
      level: number;
      unitTitle: string;
      title: string;
      pattern: string;
      explanation: string;
      examples: { hanzi: string; pinyin: string; meaning: string }[];
    }[] = [...EXTRA_GRAMMAR_HANDBOOK, ...HSK5_VOL2_GRAMMAR];
    for (const unit of UNITS) {
      for (const lesson of unit.lessons) {
        if (lesson.grammar) {
          const exists = items.some((x) => x.pattern === lesson.grammar!.pattern);
          if (!exists) {
            items.push({
              id: lesson.id,
              level: unit.level,
              unitTitle: `HSK ${unit.level} · ${unit.title}`,
              title: lesson.grammar.title,
              pattern: lesson.grammar.pattern,
              explanation: lesson.grammar.explanation,
              examples: lesson.grammar.examples,
            });
          }
        }
      }
    }
    return items.sort((a, b) => a.level - b.level);
  }, []);

  const filteredGrammar = useMemo(() => {
    const q = stripDiacritics(grammarQuery.trim());
    return allGrammar.filter((g) => {
      if (grammarLevel !== 'all' && g.level !== grammarLevel) {
        return false;
      }
      if (!q) return true;
      const hay = stripDiacritics(`${g.title} ${g.pattern} ${g.explanation} ${g.unitTitle}`);
      return hay.includes(q) || g.pattern.includes(grammarQuery.trim());
    });
  }, [allGrammar, grammarLevel, grammarQuery]);

  const filteredWords = useMemo(() => {
    const q = stripDiacritics(wordQuery.trim());
    return VOCAB_LIST.filter((w) => {
      if (wordLevel !== 'all' && getVocabHskLevel(w) !== wordLevel) return false;
      const srs = progress.srs[w.id];
      const learned = Boolean(srs);
      if (wordStatus === 'learned' && !learned) return false;
      if (wordStatus === 'new' && learned) return false;
      if (!q) return true;
      const hay = stripDiacritics(`${w.pinyin} ${w.meaning} ${w.category ?? ''}`);
      return hay.includes(q) || w.hanzi.includes(wordQuery.trim());
    });
  }, [wordQuery, wordLevel, wordStatus, progress.srs]);

  const wordLevelCounts = useMemo(() => {
    const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const w of VOCAB_LIST) {
      counts[getVocabHskLevel(w)] += 1;
    }
    return counts;
  }, []);

  const filteredStories = useMemo(() => {
    if (storyLevelFilter === 'all') return STORIES;
    return STORIES.filter((s) => s.level === storyLevelFilter);
  }, [storyLevelFilter]);

  const activeWordHints = useMemo<LookupWord[]>(() => {
    if (!activeStory) return [];
    const merged: LookupWord[] = [...(activeStory.vocabHints ?? [])];
    const seen = new Set(merged.map((w) => w.hanzi));
    for (const v of VOCAB_LIST) {
      if (v.hanzi.length >= 2 && !seen.has(v.hanzi)) {
        if (activeStory.lines.some((line) => line.hanzi.includes(v.hanzi))) {
          merged.push({
            hanzi: v.hanzi,
            pinyin: v.pinyin,
            meaning: v.meaning,
            vocabId: v.id,
          });
          seen.add(v.hanzi);
        }
      }
    }
    return merged;
  }, [activeStory]);

  const playRate = slowMode ? Math.max(0.65, progress.settings.speechRate - 0.2) : progress.settings.speechRate;

  const playStoryKaraoke = (story: StoryData) => {
    stopSpeaking();
    let i = 0;
    const next = () => {
      if (i >= story.lines.length) {
        setPlayingIdx(null);
        if (!progress.readStoryIds.includes(story.id)) {
          onStoryRead(story.id);
          playChime('complete', progress.settings.soundFx);
        }
        return;
      }
      setPlayingIdx(i);
      const line = story.lines[i];
      i += 1;
      speakChinese(line.hanzi, playRate, () => {
        window.setTimeout(next, 350);
      });
    };
    next();
  };

  const openStory = (story: StoryData) => {
    stopSpeaking();
    setPlayingIdx(null);
    setSelectedWord(null);
    setShadowFeedback(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setActiveStory(story);
  };

  const handleShadowRecord = (idx: number, targetHanzi: string) => {
    stopSpeaking();
    if (recordingIdx === idx) {
      recRef.current?.stop();
      setRecordingIdx(null);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      speakChinese(targetHanzi, playRate);
      setShadowFeedback({
        idx,
        ok: true,
        text: 'Trình duyệt chưa hỗ trợ thu âm — bé nghe lại và đọc to theo mẫu nhé!',
      });
      return;
    }

    try {
      const rec = new SR();
      rec.lang = 'zh-CN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recRef.current = rec;
      setRecordingIdx(idx);
      setShadowFeedback(null);

      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript ?? '';
        const cleanTarget = targetHanzi.replace(/[。！？，,.!?\s]/g, '');
        const cleanSpoken = spoken.replace(/[。！？，,.!?\s]/g, '');
        let matched = 0;
        for (const ch of cleanTarget) {
          if (cleanSpoken.includes(ch)) matched += 1;
        }
        const ratio = cleanTarget.length > 0 ? matched / cleanTarget.length : 0;
        const ok = ratio >= 0.45;
        playChime(ok ? 'correct' : 'wrong', progress.settings.soundFx);
        setShadowFeedback({
          idx,
          ok,
          text: ok
            ? `Đọc rất tốt! Bé nói: "${spoken}"`
            : `Bé thử nghe chậm và đọc lại nhé! Máy nghe: "${spoken}"`,
        });
      };

      rec.onerror = () => {
        setRecordingIdx(null);
        setShadowFeedback({
          idx,
          ok: false,
          text: 'Chưa nghe rõ giọng bé — bé bấm thử lại hoặc nghe chậm nhé.',
        });
      };

      rec.onend = () => {
        setRecordingIdx(null);
      };

      rec.start();
    } catch {
      setRecordingIdx(null);
    }
  };

  const handleSaveWord = (word: LookupWord) => {
    const resolvedId =
      word.vocabId && VOCAB_MAP[word.vocabId]
        ? word.vocabId
        : VOCAB_LIST.find((v) => v.hanzi === word.hanzi)?.id;
    if (resolvedId) {
      onSaveWordToReview?.(resolvedId, word.hanzi);
      setSavedWordIds((prev) => ({ ...prev, [word.hanzi]: true }));
      playChime('correct', progress.settings.soundFx);
    } else {
      setSavedWordIds((prev) => ({ ...prev, [word.hanzi]: true }));
    }
  };

  if (activeStory) {
    const isRead = progress.readStoryIds.includes(activeStory.id);
    const quiz = activeStory.quiz ?? [];
    const allAnswered = quiz.length > 0 && quiz.every((_, idx) => quizAnswers[idx] !== undefined);
    const quizScore = quiz.reduce(
      (sum, item, idx) => sum + (quizAnswers[idx] === item.correctIndex ? 1 : 0),
      0
    );

    return (
      <div className="story-reader-shell">
        <div className="story-reader-topbar">
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => {
              stopSpeaking();
              recRef.current?.stop();
              setPlayingIdx(null);
              setRecordingIdx(null);
              setActiveStory(null);
            }}
          >
            <ArrowLeft size={16} /> Về Kho Truyện
          </button>

          <div className="story-reader-controls">
            <button
              type="button"
              className="story-ctrl-btn"
              aria-pressed={showPinyin}
              onClick={() => setShowPinyin((v) => !v)}
            >
              {showPinyin ? <Eye size={14} /> : <EyeOff size={14} />}
              {showPinyin ? 'Ẩn Pinyin' : 'Hiện Pinyin'}
            </button>
            <button
              type="button"
              className="story-ctrl-btn"
              aria-pressed={slowMode}
              onClick={() => setSlowMode((v) => !v)}
            >
              {slowMode ? 'Chậm 0.7x' : 'Chuẩn 1x'}
            </button>
            {playingIdx !== null ? (
              <button
                type="button"
                className="btn btn-coral btn-sm"
                onClick={() => {
                  stopSpeaking();
                  setPlayingIdx(null);
                }}
              >
                <Square size={14} fill="currentColor" /> Dừng
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => playStoryKaraoke(activeStory)}
              >
                <Play size={14} fill="currentColor" /> Đọc toàn bộ
              </button>
            )}
          </div>
        </div>

        <div className="card story-reader-card">
          <div className="story-reader-head">
            <span className="story-reader-emoji">{activeStory.emoji}</span>
            <div>
              <div className="story-reader-kicker">{activeStory.levelLabel}</div>
              <h2 className="story-reader-title">{activeStory.title}</h2>
              <p className="story-reader-sub">
                Chạm vào từ gạch chân vàng để xem nghĩa &amp; lưu vào Ôn tập · Bấm micro để đọc theo giọng mẫu!
              </p>
            </div>
          </div>

          {selectedWord && (
            <div className="story-lookup-card" role="region" aria-label={`Tra từ ${selectedWord.hanzi}`}>
              <div className="story-lookup-main">
                <div>
                  <div className="story-lookup-hanzi hanzi">{selectedWord.hanzi}</div>
                  <div className="story-lookup-pinyin">
                    <ToneText text={selectedWord.pinyin} />
                  </div>
                  <div className="story-lookup-meaning">{selectedWord.meaning}</div>
                </div>
                <div className="story-lookup-actions">
                  <button
                    type="button"
                    className="story-ctrl-btn"
                    onClick={() => speakChinese(selectedWord.hanzi, playRate)}
                  >
                    <Volume2 size={14} /> Nghe
                  </button>
                  <button
                    type="button"
                    className={`story-save-btn ${savedWordIds[selectedWord.hanzi] ? 'is-saved' : ''}`}
                    onClick={() => handleSaveWord(selectedWord)}
                  >
                    {savedWordIds[selectedWord.hanzi] ? (
                      <>
                        <Check size={14} /> Đã lưu
                      </>
                    ) : (
                      <>
                        <BookmarkPlus size={14} /> Lưu Ôn tập
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="story-lookup-close"
                    aria-label="Đóng thẻ tra từ"
                    onClick={() => setSelectedWord(null)}
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="dialogue-list">
            {activeStory.lines.map((line, i) => {
              const tokens = tokenizeSentence(line.hanzi, activeWordHints);
              const fb = shadowFeedback?.idx === i ? shadowFeedback : null;
              return (
                <div
                  key={i}
                  className={`dialogue-bubble story-line-card ${playingIdx === i ? 'dialogue-bubble--active' : ''}`}
                >
                  <div className="dialogue-speaker">
                    <span>{line.speaker}</span>
                    <div className="story-line-actions">
                      <button
                        type="button"
                        className="story-mini-btn"
                        aria-label={`Nghe câu ${i + 1}`}
                        onClick={() => {
                          setPlayingIdx(i);
                          speakChinese(line.hanzi, playRate, () => setPlayingIdx(null));
                        }}
                      >
                        <Volume2 size={14} /> Nghe mẫu
                      </button>
                      <button
                        type="button"
                        className={`story-mini-btn ${recordingIdx === i ? 'is-recording' : ''}`}
                        aria-label={`Đọc theo câu ${i + 1}`}
                        onClick={() => handleShadowRecord(i, line.hanzi)}
                      >
                        <Mic size={14} /> {recordingIdx === i ? 'Đang nghe…' : 'Đọc theo'}
                      </button>
                    </div>
                  </div>
                  <div className="dialogue-hanzi hanzi story-tokenized-line">
                    {tokens.map((tok, tIdx) =>
                      tok.word ? (
                        <button
                          key={tIdx}
                          type="button"
                          className={`story-word-chip ${selectedWord?.hanzi === tok.word.hanzi ? 'is-active' : ''}`}
                          onClick={() => {
                            setSelectedWord(tok.word!);
                            speakChinese(tok.word!.hanzi, playRate);
                          }}
                        >
                          {tok.text}
                        </button>
                      ) : (
                        <span key={tIdx}>{tok.text}</span>
                      )
                    )}
                  </div>
                  {showPinyin && (
                    <div className="dialogue-pinyin">
                      <ToneText text={line.pinyin} />
                    </div>
                  )}
                  <div className="dialogue-vi">{line.meaning}</div>
                  {fb && (
                    <div className={`story-shadow-fb ${fb.ok ? 'is-ok' : 'is-retry'}`}>
                      {fb.text}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="vocab-tip-box" style={{ marginTop: 18 }}>
            Bài học nhỏ: {activeStory.moralVi}
          </div>

          {quiz.length > 0 && (
            <section className="story-quiz-section" aria-label="Câu hỏi đọc hiểu cuối truyện">
              <div className="story-quiz-head">
                <div>
                  <div className="story-reader-kicker">THỬ THÁCH ĐỌC HIỂU</div>
                  <h3 className="story-quiz-title">Trả lời {quiz.length} câu hỏi nhận +40 XP &amp; +1 mảnh ghép!</h3>
                </div>
              </div>

              <div className="story-quiz-list">
                {quiz.map((item, qIdx) => {
                  const chosen = quizAnswers[qIdx];
                  return (
                    <div key={qIdx} className="story-quiz-item">
                      <div className="story-quiz-q">
                        Câu {qIdx + 1}: {item.promptVi}
                      </div>
                      <div className="story-quiz-opts">
                        {item.options.map((opt, oIdx) => {
                          const isSelected = chosen === oIdx;
                          const isRight = quizSubmitted && oIdx === item.correctIndex;
                          const isWrong = quizSubmitted && isSelected && oIdx !== item.correctIndex;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={quizSubmitted}
                              className={`story-quiz-opt ${isSelected ? 'is-selected' : ''} ${isRight ? 'is-right' : ''} ${isWrong ? 'is-wrong' : ''}`}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                              }
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <div className="story-quiz-explain">{item.explainVi}</div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="story-quiz-foot">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    className="lux-gold-cta"
                    disabled={!allAnswered}
                    onClick={() => {
                      setQuizSubmitted(true);
                      playChime('complete', progress.settings.soundFx);
                      if (onStoryQuizReward) {
                        onStoryQuizReward(activeStory.id, quizScore, quiz.length);
                      } else if (!isRead) {
                        onStoryRead(activeStory.id);
                      }
                    }}
                  >
                    <Sparkles size={16} /> Chấm điểm &amp; nhận thưởng (+40 XP · +1 mảnh ghép)
                  </button>
                ) : (
                  <div className="story-quiz-result">
                    Bé trả lời đúng <strong>{quizScore}/{quiz.length}</strong> câu!{' '}
                    {quizScore === quiz.length ? 'Xuất sắc quá!' : 'Bé xem lại giải thích phía trên nhé!'}
                  </div>
                )}
              </div>
            </section>
          )}

          {quiz.length === 0 && !isRead && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button
                type="button"
                className="btn btn-jade"
                onClick={() => {
                  onStoryRead(activeStory.id);
                  playChime('complete', progress.settings.soundFx);
                }}
              >
                <Sparkles size={18} /> Đã đọc xong! Nhận +15 XP
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className="section-header cb-scenic-hero"
        style={{
          ['--cb-hero-color' as string]: '#312e81',
          ['--cb-hero-img' as string]: `url(${discoverScene})`,
        }}
      >
        <div>
          <div className="cb-scenic-kicker">KHO TRI THỨC &amp; TỪ ĐIỂN CHIẾT TỰ · HSK 2–5</div>
          <h1>Kho Tri Thức Tiếng Trung</h1>
          <p>
            Đọc hiểu HSK 2–5, Ngữ pháp ({allGrammar.length} mẫu), Từ điển Hán–Việt ({VOCAB_LIST.length} từ), Truyện ngắn &amp; Văn hóa!
          </p>
        </div>
        <ChaoMascot size={64} mood="happy" />
      </div>

      <div className="cb-tablist" role="tablist" aria-label="Mục Kho Tri Thức">
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={subTab === 'trifecta'}
          onClick={() => setSubTab('trifecta')}
        >
          <Sparkles size={16} /> Tinh hoa
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={subTab === 'grammar'}
          onClick={() => setSubTab('grammar')}
        >
          <BookMarked size={16} /> Ngữ pháp ({allGrammar.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={subTab === 'wordbook'}
          onClick={() => setSubTab('wordbook')}
        >
          <Search size={16} /> Từ điển ({VOCAB_LIST.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={subTab === 'culture'}
          onClick={() => setSubTab('culture')}
        >
          <Landmark size={16} /> Văn hóa &amp; Thành ngữ ({CULTURE_KNOWLEDGE.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={subTab === 'stories'}
          onClick={() => setSubTab('stories')}
        >
          <BookOpenText size={16} /> Truyện ngắn ({STORIES.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={subTab === 'pictographs'}
          onClick={() => setSubTab('pictographs')}
        >
          Chữ tượng hình ({PICTOGRAPHS.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={subTab === 'phrases'}
          onClick={() => setSubTab('phrases')}
        >
          Câu nói hay ({DAILY_PHRASES.length})
        </button>
      </div>

      {/* 0. TRIFECTA 3-IN-1 HUB */}
      {subTab === 'trifecta' && (
        <div role="tabpanel">
          <TrifectaHub
            speechRate={progress.settings.speechRate}
            soundFx={progress.settings.soundFx}
            defaultShowPinyin={progress.settings.showPinyinDefault}
            onSaveWordToReview={onSaveWordToReview}
            onReadingComplete={onTrifectaReadingComplete}
          />
        </div>
      )}

      {/* 1. GRAMMAR HANDBOOK */}
      {subTab === 'grammar' && (
        <div role="tabpanel">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
            <input
              type="search"
              className="ai-text-input"
              value={grammarQuery}
              onChange={(e) => {
                setGrammarQuery(e.target.value);
                setGrammarLimit(12);
              }}
              placeholder="Tìm cấu trúc (vd: 因为, 比, 的, 吗...)"
              style={{ flex: 1, minWidth: 200 }}
              aria-label="Tìm mẫu ngữ pháp"
            />
            {([
              ['all', 'Tất cả'],
              [2, 'HSK 2'],
              [3, 'HSK 3'],
              [4, 'HSK 4'],
              [5, 'HSK 5'],
            ] as const).map(([val, label]) => (
              <button
                key={String(val)}
                type="button"
                className="toggle-chip"
                aria-pressed={grammarLevel === val}
                onClick={() => {
                  setGrammarLevel(val);
                  setGrammarLimit(12);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredGrammar.slice(0, grammarLimit).map((g) => (
              <div key={g.id} className="card" style={{ padding: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="lesson-step-badge" style={{ margin: 0 }}>
                    {g.unitTitle}
                  </span>
                </div>
                <h2 style={{ margin: '0 0 8px', fontSize: '1.08rem', fontWeight: 800 }}>
                  {g.title}
                </h2>
                <div
                  style={{
                    background: 'var(--brand-soft)',
                    border: '1.5px solid #c7d2fe',
                    borderRadius: 12,
                    padding: '10px 14px',
                    fontWeight: 800,
                    color: 'var(--brand-dark)',
                    fontSize: '1.02rem',
                    marginBottom: 8,
                  }}
                >
                  {g.pattern}
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                  {g.explanation}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {g.examples.map((ex, i) => (
                    <button
                      key={i}
                      type="button"
                      className="vocab-example-box"
                      style={{ marginTop: 0, textAlign: 'left', cursor: 'pointer', width: '100%' }}
                      onClick={() => speakChinese(ex.hanzi, progress.settings.speechRate)}
                    >
                      <div>
                        <div className="hanzi" style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--ink)' }}>
                          {ex.hanzi}
                        </div>
                        <div style={{ fontSize: '0.84rem' }}>
                          <ToneText text={ex.pinyin} />
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                          {ex.meaning}
                        </div>
                      </div>
                      <Volume2 size={18} color="var(--brand)" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {filteredGrammar.length > grammarLimit && (
              <div style={{ textAlign: 'center', marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => setGrammarLimit((n) => n + 12)}
                >
                  Xem thêm mẫu ngữ pháp ({Math.min(grammarLimit, filteredGrammar.length)}/{filteredGrammar.length})
                </button>
              </div>
            )}
            {filteredGrammar.length === 0 && (
              <div className="card" style={{ textAlign: 'center', padding: 24, color: 'var(--ink-muted)' }}>
                Không tìm thấy mẫu ngữ pháp nào khớp &ldquo;{grammarQuery}&rdquo;.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. WORDBOOK / DICTIONARY */}
      {subTab === 'wordbook' && (
        <div role="tabpanel">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
            <input
              type="search"
              className="ai-text-input"
              value={wordQuery}
              onChange={(e) => {
                setWordQuery(e.target.value);
                setWordLimit(80);
              }}
              placeholder="Tìm từ vựng (chữ Hán, Pinyin hoặc nghĩa tiếng Việt)..."
              style={{ flex: 1, minWidth: 220 }}
              aria-label="Tìm từ vựng trong kho tri thức"
            />
            {([
              ['all', `Tất cả (${VOCAB_LIST.length})`],
              ['learned', `Đã học (${Object.keys(progress.srs).length})`],
              ['new', 'Chưa học'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className="toggle-chip"
                aria-pressed={wordStatus === val}
                onClick={() => {
                  setWordStatus(val);
                  setWordLimit(80);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
            {([
              ['all', `Mọi cấp (${VOCAB_LIST.length})`],
              [2, `HSK 2 (${wordLevelCounts[2]})`],
              [3, `HSK 3 (${wordLevelCounts[3]})`],
              [4, `HSK 4 (${wordLevelCounts[4]})`],
              [5, `HSK 5 (${wordLevelCounts[5]})`],
            ] as const).map(([val, label]) => (
              <button
                key={String(val)}
                type="button"
                className="toggle-chip"
                aria-pressed={wordLevel === val}
                onClick={() => {
                  setWordLevel(val);
                  setWordLimit(80);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="option-grid">
            {filteredWords.slice(0, wordLimit).map((w) => {
              const srs = progress.srs[w.id];
              const lvl = getVocabHskLevel(w);
              return (
                <button
                  key={w.id}
                  type="button"
                  className="card"
                  style={{
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  onClick={() => speakChinese(w.hanzi, progress.settings.speechRate)}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '1.25rem' }}>{w.emoji}</span>
                      <span className="hanzi" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                        {w.hanzi}
                      </span>
                      <span style={{ fontSize: '0.68rem', fontWeight: 800, padding: '2px 7px', borderRadius: 999, background: lvl >= 5 ? '#fef3c7' : lvl === 4 ? '#e0f2fe' : '#f1f5f9', color: lvl >= 5 ? '#92400e' : lvl === 4 ? '#0369a1' : '#334155' }}>
                        HSK {lvl}
                      </span>
                      {srs && (
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '2px 7px', borderRadius: 999, background: srs.level >= 2 ? 'var(--jade-soft)' : 'var(--brand-soft)', color: srs.level >= 2 ? 'var(--jade-dark)' : 'var(--brand-dark)' }}>
                          {srs.level >= 2 ? 'Đã thuộc' : 'Đang ôn'}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.88rem' }}>
                      <ToneText text={w.pinyin} /> · <strong>{w.meaning}</strong>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                      {w.tip}
                    </div>
                  </div>
                  <Volume2 size={18} color="var(--brand)" style={{ flexShrink: 0 }} />
                </button>
              );
            })}
          </div>
          {filteredWords.length > wordLimit && (
            <div style={{ textAlign: 'center', marginTop: 14 }}>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setWordLimit((n) => n + 100)}
              >
                Xem thêm từ vựng ({wordLimit}/{filteredWords.length})
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. CULTURE & IDIOMS */}
      {subTab === 'culture' && (
        <div role="tabpanel" className="scenario-grid">
          {CULTURE_KNOWLEDGE.map((item) => (
            <button
              key={item.id}
              type="button"
              className="scenario-card"
              style={{ borderTop: `5px solid ${item.color}`, textAlign: 'left' }}
              onClick={() => speakChinese(item.hanzi, progress.settings.speechRate)}
            >
              <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '2.2rem' }}>{item.emoji}</span>
                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: item.color, background: '#f8fafc', padding: '3px 8px', borderRadius: 999, border: `1px solid ${item.color}` }}>
                  {item.category === 'culture' ? 'Văn hóa' : 'Thành ngữ'}
                </span>
              </div>
              <strong style={{ fontSize: '1.02rem', color: 'var(--ink)' }}>{item.title}</strong>
              <div className="hanzi" style={{ fontSize: '1.22rem', fontWeight: 800, color: item.color }}>
                {item.hanzi}
              </div>
              <div style={{ fontSize: '0.84rem' }}>
                <ToneText text={item.pinyin} /> · <em>{item.meaning}</em>
              </div>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-muted)', lineHeight: 1.45 }}>
                {item.summaryVi}
              </p>
              <div style={{ marginTop: 'auto', fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Volume2 size={14} /> Chạm nghe phát âm · {item.exampleVi}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 4. STORIES */}
      {subTab === 'stories' && (
        <div role="tabpanel">
          <div className="story-filter-bar" role="group" aria-label="Lọc cấp độ truyện ngắn">
            {([
              ['all', `Tất cả (${STORIES.length})`],
              [2, `HSK 2 (${STORIES.filter((s) => s.level === 2).length})`],
              [3, `HSK 3 (${STORIES.filter((s) => s.level === 3).length})`],
            ] as const).map(([val, label]) => (
              <button
                key={String(val)}
                type="button"
                className="boutique-tier-btn"
                aria-pressed={storyLevelFilter === val}
                onClick={() => setStoryLevelFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="scenario-grid">
            {filteredStories.map((story) => {
              const read = progress.readStoryIds.includes(story.id);
              return (
                <button
                  key={story.id}
                  type="button"
                  className="scenario-card"
                  style={{ borderTop: `5px solid ${story.color}` }}
                  onClick={() => openStory(story)}
                >
                  <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '2.3rem' }}>{story.emoji}</span>
                    {read ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', fontWeight: 800, color: 'var(--jade-dark)', background: 'var(--jade-soft)', padding: '4px 9px', borderRadius: 999 }}>
                        <CheckCircle2 size={14} /> Đã đọc
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', fontWeight: 800, color: story.color }}>
                        {story.levelLabel}
                      </span>
                    )}
                  </div>
                  <strong style={{ fontSize: '1.08rem' }}>{story.title}</strong>
                  <span style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{story.subtitle}</span>
                  <span style={{ marginTop: 'auto', fontSize: '0.8rem', fontWeight: 700, color: story.color }}>
                    {story.quiz && story.quiz.length > 0
                      ? 'Chạm tra từ · Đọc mẫu · +40 XP & 1 mảnh ›'
                      : 'Nghe & đọc ngay ›'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. PICTOGRAPHS */}
      {subTab === 'pictographs' && (
        <div role="tabpanel" className="option-grid">
          {PICTOGRAPHS.map((p) => (
            <button
              key={p.char}
              type="button"
              className="card"
              style={{ textAlign: 'center', borderTop: `5px solid ${p.color}`, cursor: 'pointer' }}
              onClick={() => speakChinese(p.char, progress.settings.speechRate)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 8 }}>
                <svg width="78" height="72" viewBox="0 0 100 84" aria-hidden="true">
                  <path
                    d={p.svgDrawing}
                    stroke={p.color}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
                <span style={{ fontSize: '1.4rem', color: 'var(--ink-soft)', fontWeight: 800 }}>→</span>
                <span className="hanzi-kai" style={{ fontSize: '3.4rem', fontWeight: 700, color: 'var(--ink)', lineHeight: 1 }}>
                  {p.char}
                </span>
              </div>
              <div style={{ fontSize: '1.1rem' }}>
                <ToneText text={p.pinyin} /> · <strong>{p.meaning}</strong> {p.emoji}
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                {p.storyVi}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* 6. DAILY PHRASES */}
      {subTab === 'phrases' && (
        <div role="tabpanel" className="option-grid">
          {DAILY_PHRASES.map((ph, idx) => (
            <button
              key={idx}
              type="button"
              className="card"
              style={{
                padding: 15,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                textAlign: 'left',
              }}
              onClick={() => speakChinese(ph.hanzi, progress.settings.speechRate)}
            >
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--brand-dark)', marginBottom: 2 }}>
                  {ph.emoji} {ph.situation}
                </div>
                <div className="hanzi" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                  {ph.hanzi}
                </div>
                <div style={{ fontSize: '0.88rem' }}>
                  <ToneText text={ph.pinyin} />
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                  {ph.meaning}
                </div>
              </div>
              <Volume2 size={20} color="var(--brand)" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
