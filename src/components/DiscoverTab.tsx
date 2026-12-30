import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpenText,
  CheckCircle2,
  Landmark,
  Play,
  Search,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { UNITS } from '../data/curriculum';
import { DAILY_PHRASES, PICTOGRAPHS, STORIES } from '../data/discoverData';
import { EXTRA_GRAMMAR_HANDBOOK } from '../data/grammarHandbook';
import { CULTURE_KNOWLEDGE } from '../data/knowledgeData';
import { VOCAB_LIST } from '../data/vocab';
import type { StoryData, UserProgress } from '../types/learning';
import { playChime, speakChinese, stopSpeaking } from '../utils/audio';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';

interface DiscoverTabProps {
  progress: UserProgress;
  onStoryRead: (storyId: string) => void;
}

type DiscoverSubTab =
  | 'grammar'
  | 'wordbook'
  | 'culture'
  | 'stories'
  | 'pictographs'
  | 'phrases';

function stripDiacritics(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function DiscoverTab({ progress, onStoryRead }: DiscoverTabProps) {
  const [subTab, setSubTab] = useState<DiscoverSubTab>('grammar');
  const [activeStory, setActiveStory] = useState<StoryData | null>(null);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [grammarLevel, setGrammarLevel] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [grammarQuery, setGrammarQuery] = useState('');
  const [wordQuery, setWordQuery] = useState('');
  const [wordStatus, setWordStatus] = useState<'all' | 'learned' | 'new'>('all');

  useEffect(() => {
    return () => stopSpeaking();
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
    }[] = [...EXTRA_GRAMMAR_HANDBOOK];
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
      if (grammarLevel !== 'all') {
        if (grammarLevel === 4) {
          if (g.level < 4) return false;
        } else if (g.level !== grammarLevel) {
          return false;
        }
      }
      if (!q) return true;
      const hay = stripDiacritics(`${g.title} ${g.pattern} ${g.explanation} ${g.unitTitle}`);
      return hay.includes(q) || g.pattern.includes(grammarQuery.trim());
    });
  }, [allGrammar, grammarLevel, grammarQuery]);

  const filteredWords = useMemo(() => {
    const q = stripDiacritics(wordQuery.trim());
    return VOCAB_LIST.filter((w) => {
      const srs = progress.srs[w.id];
      const learned = Boolean(srs);
      if (wordStatus === 'learned' && !learned) return false;
      if (wordStatus === 'new' && learned) return false;
      if (!q) return true;
      const hay = stripDiacritics(`${w.pinyin} ${w.meaning} ${w.category ?? ''}`);
      return hay.includes(q) || w.hanzi.includes(wordQuery.trim());
    });
  }, [wordQuery, wordStatus, progress.srs]);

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
      speakChinese(line.hanzi, progress.settings.speechRate, () => {
        window.setTimeout(next, 350);
      });
    };
    next();
  };

  if (activeStory) {
    const isRead = progress.readStoryIds.includes(activeStory.id);
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={() => {
              stopSpeaking();
              setPlayingIdx(null);
              setActiveStory(null);
            }}
          >
            <ArrowLeft size={16} /> Về Kho Tri Thức
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            {playingIdx !== null ? (
              <button
                type="button"
                className="btn btn-coral btn-sm"
                onClick={() => {
                  stopSpeaking();
                  setPlayingIdx(null);
                }}
              >
                <Square size={15} fill="currentColor" /> Dừng đọc
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => playStoryKaraoke(activeStory)}
              >
                <Play size={15} fill="currentColor" /> Đọc toàn bộ truyện
              </button>
            )}
          </div>
        </div>

        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <span style={{ fontSize: '2.4rem' }}>{activeStory.emoji}</span>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
                {activeStory.title}
              </h2>
              <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                Chạm từng câu để nghe & đọc theo kiểu Karaoke!
              </span>
            </div>
          </div>

          <div className="dialogue-list">
            {activeStory.lines.map((line, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setPlayingIdx(i);
                  speakChinese(line.hanzi, progress.settings.speechRate, () => setPlayingIdx(null));
                }}
                className={`dialogue-bubble ${playingIdx === i ? 'dialogue-bubble--active' : ''}`}
                style={{ width: '100%' }}
              >
                <div className="dialogue-speaker">
                  <span>{line.speaker}</span>
                  <Volume2 size={16} color="var(--brand)" />
                </div>
                <div className="dialogue-hanzi hanzi">{line.hanzi}</div>
                <div className="dialogue-pinyin">
                  <ToneText text={line.pinyin} />
                </div>
                <div className="dialogue-vi">{line.meaning}</div>
              </button>
            ))}
          </div>

          <div className="vocab-tip-box" style={{ marginTop: 18 }}>
            🌟 Bài học nhỏ: {activeStory.moralVi}
          </div>

          {!isRead && (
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
      <div className="section-header">
        <div>
          <h1>Kho Tri Thức Tiếng Trung</h1>
          <p>
            Sổ tay Ngữ pháp ({allGrammar.length} mẫu), Từ điển ({VOCAB_LIST.length} từ), Văn hóa &amp; Thành ngữ, Truyện đọc và Chữ tượng hình!
          </p>
        </div>
        <ChaoMascot size={62} mood="happy" />
      </div>

      <div className="cb-tablist" role="tablist" aria-label="Mục Kho Tri Thức">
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

      {/* 1. GRAMMAR HANDBOOK */}
      {subTab === 'grammar' && (
        <div role="tabpanel">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
            <input
              type="search"
              className="ai-text-input"
              value={grammarQuery}
              onChange={(e) => setGrammarQuery(e.target.value)}
              placeholder="Tìm cấu trúc (vd: 因为, 比, 的, 吗...)"
              style={{ flex: 1, minWidth: 200 }}
              aria-label="Tìm mẫu ngữ pháp"
            />
            {([
              ['all', 'Tất cả'],
              [1, 'HSK 1'],
              [2, 'HSK 2'],
              [3, 'HSK 3'],
              [4, 'HSK 4–5'],
            ] as const).map(([val, label]) => (
              <button
                key={String(val)}
                type="button"
                className="toggle-chip"
                aria-pressed={grammarLevel === val}
                onClick={() => setGrammarLevel(val)}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredGrammar.map((g) => (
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
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
            <input
              type="search"
              className="ai-text-input"
              value={wordQuery}
              onChange={(e) => setWordQuery(e.target.value)}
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
                onClick={() => setWordStatus(val)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="option-grid">
            {filteredWords.slice(0, 60).map((w) => {
              const srs = progress.srs[w.id];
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
          {filteredWords.length > 60 && (
            <p style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: 12 }}>
              Đang hiển thị 60/{filteredWords.length} từ — bé gõ ô tìm kiếm để lọc nhanh hơn nhé!
            </p>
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
        <div role="tabpanel" className="scenario-grid">
          {STORIES.map((story) => {
            const read = progress.readStoryIds.includes(story.id);
            return (
              <button
                key={story.id}
                type="button"
                className="scenario-card"
                style={{ borderTop: `5px solid ${story.color}` }}
                onClick={() => setActiveStory(story)}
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
                <span style={{ marginTop: 'auto', fontSize: '0.82rem', fontWeight: 800, color: story.color }}>
                  Nghe & đọc ngay ›
                </span>
              </button>
            );
          })}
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
