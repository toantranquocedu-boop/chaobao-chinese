import { useMemo, useState } from 'react';
import { BookMarked, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { VOCAB_LIST, VOCAB_MAP } from '../data/vocab';
import type { UserProgress, VocabItem } from '../types/learning';
import { playChime, speakChinese } from '../utils/audio';
import { ChaoMascot } from './ChaoMascot';
import { ToneText } from './ToneText';

interface ReviewCenterProps {
  progress: UserProgress;
  onRateCard: (vocabId: string, quality: 'again' | 'good' | 'easy') => void;
  onStartQuickLesson: () => void;
}

type ReviewTab = 'cards' | 'mistakes' | 'all';

export function ReviewCenter({ progress, onRateCard, onStartQuickLesson }: ReviewCenterProps) {
  const [tab, setTab] = useState<ReviewTab>('cards');
  const [flipped, setFlipped] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [sessionDone, setSessionDone] = useState(false);

  const dueCards = useMemo<VocabItem[]>(() => {
    const now = Date.now();
    const srsKeys = Object.keys(progress.srs);
    if (srsKeys.length === 0) {
      // Friendly starter deck so child can immediately flip flashcards even before Lesson 1!
      return VOCAB_LIST.slice(0, 8);
    }
    const due = srsKeys
      .map((id) => progress.srs[id])
      .filter((entry) => entry.nextReviewAt <= now)
      .sort((a, b) => a.level - b.level || a.nextReviewAt - b.nextReviewAt)
      .map((entry) => VOCAB_MAP[entry.vocabId])
      .filter((v): v is VocabItem => Boolean(v));
    if (due.length > 0) return due;
    // Allow extra review of learned words sorted by lowest mastery
    return srsKeys
      .map((id) => progress.srs[id])
      .sort((a, b) => a.level - b.level)
      .slice(0, 10)
      .map((entry) => VOCAB_MAP[entry.vocabId])
      .filter((v): v is VocabItem => Boolean(v));
  }, [progress.srs]);

  const [cardIdx, setCardIdx] = useState(0);
  const activeCard = dueCards[cardIdx % Math.max(1, dueCards.length)];

  const mistakeCards = useMemo(
    () =>
      progress.mistakeVocabIds
        .map((id) => VOCAB_MAP[id])
        .filter((v): v is VocabItem => Boolean(v)),
    [progress.mistakeVocabIds]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['Tất cả']);
    VOCAB_LIST.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return Array.from(set);
  }, []);

  const filteredVocab = useMemo(
    () =>
      selectedCategory === 'Tất cả'
        ? VOCAB_LIST
        : VOCAB_LIST.filter((v) => v.category === selectedCategory),
    [selectedCategory]
  );

  const masteredCount = Object.values(progress.srs).filter((e) => e.level >= 3).length;
  const learnedCount = Object.keys(progress.srs).length;

  const handleRate = (quality: 'again' | 'good' | 'easy') => {
    if (!activeCard) return;
    onRateCard(activeCard.id, quality);
    playChime(quality === 'again' ? 'tap' : 'correct', progress.settings.soundFx);
    setFlipped(false);
    if (cardIdx + 1 >= dueCards.length) {
      setSessionDone(true);
    } else {
      setCardIdx((i) => i + 1);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Ôn Tập Thông Minh</h1>
          <p>Thẻ lật 3D lặp lại ngắt quãng — giúp bé nhớ từ lâu mà không bị quên!</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div className="mini-stat" style={{ padding: '8px 14px' }}>
            <strong style={{ fontSize: '1.1rem' }}>{learnedCount}</strong>
            <span>Đã học</span>
          </div>
          <div className="mini-stat" style={{ padding: '8px 14px' }}>
            <strong style={{ fontSize: '1.1rem', color: 'var(--jade-dark)' }}>{masteredCount}</strong>
            <span>Nhớ chắc</span>
          </div>
        </div>
      </div>

      <div className="cb-tablist" role="tablist" aria-label="Chế độ ôn tập">
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={tab === 'cards'}
          onClick={() => {
            setTab('cards');
            setSessionDone(false);
          }}
        >
          Thẻ nhớ hôm nay ({dueCards.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={tab === 'mistakes'}
          onClick={() => setTab('mistakes')}
        >
          Từ hay nhầm ({mistakeCards.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={tab === 'all'}
          onClick={() => setTab('all')}
        >
          <BookMarked size={16} /> Kho từ ({VOCAB_LIST.length})
        </button>
      </div>

      {/* Tab 1: SRS Flashcards */}
      {tab === 'cards' && (
        <div role="tabpanel">
          {sessionDone ? (
            <div className="empty-state">
              <ChaoMascot size={110} mood="cheer" />
              <h2 style={{ margin: '12px 0 6px' }}>Ôn xong đợt thẻ rồi!</h2>
              <p style={{ color: 'var(--ink-muted)', margin: '0 0 18px' }}>
                Hệ thống đã tự lên lịch nhắc bé ôn lại đúng lúc trước khi quên!
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setCardIdx(0);
                    setSessionDone(false);
                    setFlipped(false);
                  }}
                >
                  <RotateCcw size={18} /> Ôn thêm vòng nữa
                </button>
                <button type="button" className="btn btn-soft" onClick={onStartQuickLesson}>
                  <Sparkles size={18} /> Học bài mới
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ textAlign: 'center', marginBottom: 12, fontSize: '0.88rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                Thẻ {cardIdx + 1}/{dueCards.length} · Chạm vào thẻ để lật xem nghĩa!
              </div>

              <div className="flashcard-scene">
                <div
                  className={`flashcard-3d ${flipped ? 'is-flipped' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-label={flipped ? 'Đang xem nghĩa, bấm để quay lại mặt trước' : 'Bấm để lật thẻ xem nghĩa'}
                  onClick={() => setFlipped((f) => !f)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFlipped((f) => !f);
                    }
                  }}
                >
                  {/* Front */}
                  <div className="flashcard-face">
                    <div style={{ fontSize: '2.8rem', marginBottom: 4 }} aria-hidden="true">
                      {activeCard.emoji}
                    </div>
                    <div className="hanzi" style={{ fontSize: '3.6rem', fontWeight: 900, lineHeight: 1.15 }}>
                      {activeCard.hanzi}
                    </div>
                    {progress.settings.showPinyinDefault && (
                      <div style={{ fontSize: '1.28rem', marginTop: 6 }}>
                        <ToneText text={activeCard.pinyin} />
                      </div>
                    )}
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      style={{ marginTop: 18 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(activeCard.hanzi, progress.settings.speechRate);
                      }}
                    >
                      <Volume2 size={16} /> Nghe phát âm
                    </button>
                  </div>

                  {/* Back */}
                  <div className="flashcard-face flashcard-face--back">
                    <div className="hanzi" style={{ fontSize: '2.2rem', fontWeight: 900 }}>
                      {activeCard.hanzi}
                    </div>
                    <div style={{ fontSize: '1.15rem', marginBottom: 6 }}>
                      <ToneText text={activeCard.pinyin} />
                    </div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--brand-dark)', marginBottom: 12 }}>
                      {activeCard.meaning}
                    </div>
                    <div className="vocab-tip-box" style={{ marginTop: 0, width: '100%' }}>
                      💡 {activeCard.tip}
                    </div>
                    <div style={{ marginTop: 10, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                      <strong className="hanzi">{activeCard.exampleHanzi}</strong> — {activeCard.exampleMeaning}
                    </div>
                  </div>
                </div>
              </div>

              {flipped ? (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-coral" onClick={() => handleRate('again')}>
                    Chưa nhớ 😅
                  </button>
                  <button type="button" className="btn btn-sun" onClick={() => handleRate('good')}>
                    Hơi nhớ 🙂
                  </button>
                  <button type="button" className="btn btn-jade" onClick={() => handleRate('easy')}>
                    Nhớ chắc! 🌟
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setFlipped(true)}>
                    Xem nghĩa tiếng Việt
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Mistakes */}
      {tab === 'mistakes' && (
        <div role="tabpanel">
          {mistakeCards.length === 0 ? (
            <div className="empty-state">
              <ChaoMascot size={92} mood="cheer" />
              <h2 style={{ margin: '10px 0 6px' }}>Không có từ hay nhầm nào!</h2>
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                Trí nhớ của {progress.settings.childName} siêu đỉnh luôn!
              </p>
            </div>
          ) : (
            <div className="option-grid">
              {mistakeCards.map((item) => (
                <div key={item.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div className="hanzi" style={{ fontSize: '1.8rem', fontWeight: 800 }}>
                      {item.emoji} {item.hanzi}
                    </div>
                    <ToneText text={item.pinyin} />
                    <div style={{ fontWeight: 700, marginTop: 2 }}>{item.meaning}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-soft btn-icon"
                      onClick={() => speakChinese(item.hanzi, progress.settings.speechRate)}
                      aria-label={`Nghe từ ${item.hanzi}`}
                    >
                      <Volume2 size={18} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-jade btn-sm"
                      onClick={() => onRateCard(item.id, 'good')}
                    >
                      Nhớ rồi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: All Vocab Browser */}
      {tab === 'all' && (
        <div role="tabpanel">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className="toggle-chip"
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="option-grid">
            {filteredVocab.map((v) => {
              const srs = progress.srs[v.id];
              return (
                <button
                  key={v.id}
                  type="button"
                  className="card"
                  style={{
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    textAlign: 'left',
                    border: srs && srs.level >= 3 ? '2px solid #8ce0b3' : undefined,
                  }}
                  onClick={() => speakChinese(v.hanzi, progress.settings.speechRate)}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '1.5rem' }}>{v.emoji}</span>
                      <span className="hanzi" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                        {v.hanzi}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.88rem' }}>
                      <ToneText text={v.pinyin} />
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                      {v.meaning}
                    </div>
                  </div>
                  <Volume2 size={18} color="var(--brand)" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
