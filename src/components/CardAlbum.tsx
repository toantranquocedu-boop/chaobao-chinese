import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Flag,
  Gamepad2,
  Gift,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  CARD_COST_BY_RARITY,
  CULTURE_CARDS,
  FLAG_CARDS,
  MYSTERY_CHEST_COST,
  REWARD_CARDS,
} from '../data/rewardCards';
import type { CardRarity, RewardCardData } from '../data/rewardCards';
import type { UserProgress } from '../types/learning';
import { pickRandomPraiseVi, playChime, speakChinese, speakVietnamese } from '../utils/audio';
import { RewardCard } from './RewardCard';
import { ToneText } from './ToneText';

interface CardAlbumProps {
  progress: UserProgress;
  onOpenMysteryChest: () => void;
  onBuyCard: (card: RewardCardData) => void;
  onFlagQuizWin: () => void;
  onBack?: () => void;
}

type AlbumTab = 'flags' | 'culture' | 'all' | 'quiz';

const CONTINENTS = ['Tất cả', 'Châu Á', 'Châu Âu', 'Châu Mỹ', 'Châu Phi', 'Châu Đại Dương'] as const;
const PAGE_SIZE = 24;

function stripVi(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function pickQuizRound(poolAll: boolean, excludeId?: string) {
  const sourcePool = poolAll
    ? FLAG_CARDS
    : FLAG_CARDS.filter((c) => c.rarity === 'SSR' || c.rarity === 'SR');
  const pool = sourcePool.filter((c) => c.id !== excludeId);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractors = sourcePool
    .filter((c) => c.id !== target.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, options };
}

export function CardAlbum({
  progress,
  onOpenMysteryChest,
  onBuyCard,
  onFlagQuizWin,
  onBack,
}: CardAlbumProps) {
  const [tab, setTab] = useState<AlbumTab>('flags');
  const [rarityFilter, setRarityFilter] = useState<'all' | CardRarity>('all');
  const [continentFilter, setContinentFilter] = useState<string>('Tất cả');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Quiz state
  const [quizAllWorld, setQuizAllWorld] = useState(false);
  const [quiz, setQuiz] = useState(() => pickQuizRound(false));
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);

  const unlockedSet = useMemo(
    () => new Set(progress.unlockedCardIds),
    [progress.unlockedCardIds]
  );
  const ownedCount = REWARD_CARDS.filter((c) => unlockedSet.has(c.id)).length;
  const flagOwnedCount = FLAG_CARDS.filter((c) => unlockedSet.has(c.id)).length;
  const pct = Math.round((ownedCount / REWARD_CARDS.length) * 100);
  const canAffordChest = progress.coins >= MYSTERY_CHEST_COST;

  const continentCounts = useMemo(() => {
    const map: Record<string, number> = { 'Tất cả': FLAG_CARDS.length };
    FLAG_CARDS.forEach((c) => {
      if (c.continentVi) map[c.continentVi] = (map[c.continentVi] ?? 0) + 1;
    });
    return map;
  }, []);

  const filteredCards = useMemo(() => {
    let list =
      tab === 'flags' ? FLAG_CARDS : tab === 'culture' ? CULTURE_CARDS : REWARD_CARDS;
    if (tab !== 'culture' && continentFilter !== 'Tất cả') {
      list = list.filter((c) => c.continentVi === continentFilter);
    }
    if (rarityFilter !== 'all') {
      list = list.filter((c) => c.rarity === rarityFilter);
    }
    const q = stripVi(query.trim());
    if (q) {
      list = list.filter(
        (c) =>
          stripVi(c.name).includes(q) ||
          stripVi(c.pinyin).includes(q) ||
          c.hanzi.includes(query.trim()) ||
          stripVi(c.capitalVi ?? '').includes(q) ||
          stripVi(c.continentVi ?? '').includes(q)
      );
    }
    // Unlocked cards appear first so Khôi Nguyên immediately sees his prized collection!
    return [...list].sort((a, b) => Number(unlockedSet.has(b.id)) - Number(unlockedSet.has(a.id)));
  }, [tab, continentFilter, rarityFilter, query, unlockedSet]);

  const renderedCards = filteredCards.slice(0, visibleCount);
  const remaining = Math.max(0, filteredCards.length - renderedCards.length);

  const handleQuizPick = (opt: RewardCardData) => {
    if (pickedId) return;
    setPickedId(opt.id);
    if (opt.id === quiz.target.id) {
      setCombo((c) => c + 1);
      playChime('correct', progress.settings.soundFx);
      const praise = `${pickRandomPraiseVi(progress.settings.childName)} Đây là cờ ${quiz.target.name}!`;
      speakVietnamese(praise, () => {
        window.setTimeout(() => speakChinese(quiz.target.hanzi, progress.settings.speechRate), 160);
      });
      onFlagQuizWin();
    } else {
      setCombo(0);
      playChime('wrong', progress.settings.soundFx);
      speakChinese(quiz.target.hanzi, progress.settings.speechRate);
    }
  };

  return (
    <div>
      {onBack && (
        <button type="button" className="btn btn-soft btn-sm" style={{ marginBottom: 14 }} onClick={onBack}>
          <ArrowLeft size={16} /> Quay lại lộ trình
        </button>
      )}

      {/* Gorgeous Purple-Gold Album Header */}
      <section className="album-hero">
        <div style={{ flex: '1 1 360px' }}>
          <div className="album-badge">
            <Sparkles size={14} /> BỘ SƯU TẬP CỦA {progress.settings.childName.toUpperCase()}
          </div>
          <h1>Album Đủ {FLAG_CARDS.length} Lá Cờ Thế Giới &amp; Thẻ 3D</h1>
          <p>
            Đủ <strong>{FLAG_CARDS.length} quốc gia trên toàn thế giới</strong> (vector SVG siêu nét) +{' '}
            <strong>{CULTURE_CARDS.length} thẻ văn hóa 3D</strong>! Đổi trực tiếp đúng lá cờ bé thích
            hoặc mở <strong>Rương Bí Ẩn</strong>.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
            <div className="album-progress-wrap">
              <progress className="cb-progress" value={pct} max={100} aria-label="Tiến độ sưu tập thẻ" />
              <span>
                {ownedCount}/{REWARD_CARDS.length} thẻ
              </span>
            </div>
            <button
              type="button"
              className="btn btn-sun"
              disabled={!canAffordChest}
              onClick={onOpenMysteryChest}
            >
              <Gift size={18} />
              {canAffordChest
                ? `Mở Rương Bí Ẩn (${MYSTERY_CHEST_COST} Xu)`
                : `Cần ${MYSTERY_CHEST_COST} Xu (Có ${progress.coins})`}
            </button>
          </div>
        </div>
        <div className="album-hero-coin" aria-label={`Số xu hiện có: ${progress.coins}`}>
          <Coins size={32} color="#FDE047" style={{ margin: '0 auto 4px', display: 'block' }} />
          <strong>{progress.coins}</strong>
          <small>Xu vàng</small>
        </div>
      </section>

      {/* Transparent Coin Earning & Card Pricing Table */}
      <section className="coin-economy-strip" aria-label="Cách kiếm Xu và bảng giá đổi thẻ">
        <div className="economy-box">
          <strong>Cách kiếm Xu vàng:</strong>
          <div className="economy-chips">
            <span>📖 Học bài: <b>+15–25 Xu</b></span>
            <span>🤖 Chat AI Chao: <b>+2 Xu/lượt</b></span>
            <span>🎯 Đoán đúng cờ: <b>+5 Xu</b></span>
            <span>🎁 Rương chủ đề: <b>+25 Xu</b></span>
          </div>
        </div>
        <div className="economy-box">
          <strong>Bảng giá đổi thẻ trực tiếp:</strong>
          <div className="economy-chips">
            <span className="price-tag price-tag--r">★ R: <b>{CARD_COST_BY_RARITY.R} Xu</b></span>
            <span className="price-tag price-tag--sr">★★ SR: <b>{CARD_COST_BY_RARITY.SR} Xu</b></span>
            <span className="price-tag price-tag--ssr">★★★ SSR: <b>{CARD_COST_BY_RARITY.SSR} Xu</b></span>
            <span className="price-tag price-tag--chest">🎁 Rương: <b>{MYSTERY_CHEST_COST} Xu</b></span>
          </div>
        </div>
      </section>

      {/* Category Tabs */}
      <div className="cb-tablist" role="tablist" aria-label="Chọn bộ sưu tập thẻ">
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={tab === 'flags'}
          onClick={() => {
            setTab('flags');
            setVisibleCount(PAGE_SIZE);
          }}
        >
          <Flag size={16} /> Cờ Thế Giới ({flagOwnedCount}/{FLAG_CARDS.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={tab === 'culture'}
          onClick={() => {
            setTab('culture');
            setVisibleCount(PAGE_SIZE);
          }}
        >
          Thẻ Văn Hóa 3D ({CULTURE_CARDS.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={tab === 'all'}
          onClick={() => {
            setTab('all');
            setVisibleCount(PAGE_SIZE);
          }}
        >
          Tất cả ({ownedCount}/{REWARD_CARDS.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={tab === 'quiz'}
          onClick={() => {
            setTab('quiz');
            setPickedId(null);
          }}
        >
          <Gamepad2 size={16} /> Đố Vui Cờ (+5 Xu)
        </button>
      </div>

      {/* Tab: Flag Quiz Game */}
      {tab === 'quiz' ? (
        <div role="tabpanel" className="card flag-quiz-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="toggle-chip"
                aria-pressed={!quizAllWorld}
                onClick={() => {
                  setQuizAllWorld(false);
                  setQuiz(pickQuizRound(false));
                  setPickedId(null);
                }}
              >
                Cờ phổ biến
              </button>
              <button
                type="button"
                className="toggle-chip"
                aria-pressed={quizAllWorld}
                onClick={() => {
                  setQuizAllWorld(true);
                  setQuiz(pickQuizRound(true));
                  setPickedId(null);
                }}
              >
                Cả 195 nước!
              </button>
            </div>
            <span style={{ fontWeight: 800, color: '#ea580c' }}>
              Chuỗi đúng: {combo} 🔥
            </span>
          </div>
          <p style={{ margin: '0 0 12px', fontWeight: 700, color: 'var(--ink-muted)' }}>
            Lá cờ này là của nước nào vậy {progress.settings.childName}?
          </p>

          <div className="flag-quiz-stage">
            <div className="flag-emblem-frame flag-emblem-frame--quiz">
              <img
                src={quiz.target.image}
                alt="Lá cờ bí ẩn"
                className="flag-svg-art"
              />
              <div className="flag-wave-sheen" aria-hidden="true" />
            </div>
          </div>

          <button
            type="button"
            className="btn btn-soft btn-sm"
            style={{ marginBottom: 14 }}
            onClick={() => speakChinese(quiz.target.hanzi, progress.settings.speechRate)}
          >
            <Volume2 size={16} /> Nghe gợi ý tiếng Trung
          </button>

          <div className="option-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {quiz.options.map((opt) => {
              const isRight = pickedId !== null && opt.id === quiz.target.id;
              const isWrong = pickedId === opt.id && opt.id !== quiz.target.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={pickedId !== null}
                  onClick={() => handleQuizPick(opt)}
                  className={`option-card ${isRight ? 'option-card--correct' : isWrong ? 'option-card--wrong' : ''}`}
                >
                  <span className="hanzi" style={{ fontSize: '1.35rem', fontWeight: 900 }}>
                    {opt.hanzi}
                  </span>
                  <ToneText text={opt.pinyin} />
                  <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                    {opt.name}
                  </span>
                </button>
              );
            })}
          </div>

          {pickedId && (
            <div style={{ marginTop: 18 }}>
              <p
                style={{
                  fontWeight: 800,
                  color: pickedId === quiz.target.id ? 'var(--jade-dark)' : 'var(--coral-dark)',
                  marginBottom: 10,
                }}
              >
                {pickedId === quiz.target.id
                  ? `🎉 Chính xác! ${quiz.target.name} (${quiz.target.hanzi}) — Cộng +5 Xu vàng!`
                  : `Đáp án đúng là ${quiz.target.name} (${quiz.target.hanzi} · ${quiz.target.pinyin}).`}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setQuiz(pickQuizRound(quizAllWorld, quiz.target.id));
                  setPickedId(null);
                }}
              >
                <RotateCcw size={17} /> Câu cờ tiếp theo
              </button>
            </div>
          )}
        </div>
      ) : (
        <div role="tabpanel">
          {/* Search Bar + Filters */}
          <div className="album-search-bar">
            <Search size={18} color="var(--ink-muted)" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Tìm nhanh tên nước, thủ đô, tiếng Trung (VD: Nga, Nhật, 法国, Tokyo)..."
              aria-label="Tìm kiếm lá cờ hoặc thẻ"
            />
            {query && (
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ width: 32, height: 32 }}
                onClick={() => setQuery('')}
                aria-label="Xóa tìm kiếm"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {tab !== 'culture' && (
            <div className="filter-pill-row" aria-label="Lọc theo châu lục">
              {CONTINENTS.map((cont) => (
                <button
                  key={cont}
                  type="button"
                  className="toggle-chip"
                  aria-pressed={continentFilter === cont}
                  onClick={() => {
                    setContinentFilter(cont);
                    setVisibleCount(PAGE_SIZE);
                  }}
                >
                  {cont} ({continentCounts[cont] ?? 0})
                </button>
              ))}
            </div>
          )}

          <div className="filter-pill-row" aria-label="Lọc theo độ hiếm">
            {[
              { id: 'all' as const, label: `Mọi độ hiếm (${filteredCards.length})` },
              { id: 'SSR' as const, label: '★★★ Huyền thoại (800 Xu)' },
              { id: 'SR' as const, label: '★★ Siêu hiếm (420 Xu)' },
              { id: 'R' as const, label: '★ Quý hiếm (200 Xu)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className="toggle-chip"
                aria-pressed={rarityFilter === item.id}
                onClick={() => {
                  setRarityFilter(item.id);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filteredCards.length === 0 ? (
            <div className="empty-state">
              <p style={{ margin: '0 0 10px', fontWeight: 700, color: 'var(--ink-muted)' }}>
                Không tìm thấy nước nào khớp &ldquo;{query}&rdquo;.
              </p>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => { setQuery(''); setContinentFilter('Tất cả'); setRarityFilter('all'); }}>
                Hiện lại toàn bộ
              </button>
            </div>
          ) : (
            <>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 12 }}>
                Đang hiển thị {renderedCards.length}/{filteredCards.length} thẻ (thẻ đã mở được xếp lên đầu)
              </div>

              <div className="album-grid">
                {renderedCards.map((card) => (
                  <RewardCard
                    key={card.id}
                    card={card}
                    unlocked={unlockedSet.has(card.id)}
                    userCoins={progress.coins}
                    speechRate={progress.settings.speechRate}
                    onBuyCard={onBuyCard}
                  />
                ))}
              </div>

              {remaining > 0 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Xem thêm {Math.min(PAGE_SIZE, remaining)} lá cờ ({remaining} còn lại)
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft"
                    onClick={() => setVisibleCount(filteredCards.length)}
                  >
                    Hiện tất cả ({filteredCards.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
