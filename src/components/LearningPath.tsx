import { useState } from 'react';
import {
  BookOpen,
  Check,
  Coins,
  Compass,
  Flame,
  Gift,
  MessageSquare,
  PhoneCall,
  Play,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { ALL_LESSONS, UNITS } from '../data/curriculum';
import { REWARD_CARDS } from '../data/rewardCards';
import { ChaoMascot } from './ChaoMascot';
import { DailyQuestsCard } from './DailyQuestsCard';
import { ToneText } from './ToneText';
import type { LessonData, LessonKind, UserProgress } from '../types/learning';

interface LearningPathProps {
  progress: UserProgress;
  onStartLesson: (lesson: LessonData) => void;
  onOpenPinyin: () => void;
  onOpenChaoAi: () => void;
  onOpenPlacement: () => void;
  onOpenAlbum: () => void;
  onOpenAiLesson: () => void;
  onOpenHsk3Mock: () => void;
  onClaimChest: (chestId: string, preferredCardId?: string) => void;
  onClaimQuest: (questId: string, coins: number) => void;
  onClaimDailyCardChest: () => void;
}

const KIND_META: Record<LessonKind, { label: string; icon: typeof BookOpen }> = {
  dialogue: { label: 'Hội thoại', icon: MessageSquare },
  vocab: { label: 'Từ vựng', icon: BookOpen },
  practice: { label: 'Thực hành', icon: Sparkles },
  boss: { label: 'Thử thách', icon: Trophy },
};

const NODE_OFFSETS = ['offset-left', 'offset-center', 'offset-right', 'offset-center'];

export function LearningPath({
  progress,
  onStartLesson,
  onOpenPinyin,
  onOpenChaoAi,
  onOpenPlacement,
  onOpenAlbum,
  onOpenAiLesson,
  onOpenHsk3Mock,
  onClaimChest,
  onClaimQuest,
  onClaimDailyCardChest,
}: LearningPathProps) {
  const [levelFilter, setLevelFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');
  const goalMin = progress.settings.dailyGoalMin;
  const pct = Math.min(100, Math.round((progress.todayMinutes / goalMin) * 100));
  const completedCount = Object.keys(progress.completedLessons).length;
  const nextLesson =
    ALL_LESSONS.find((l) => !progress.completedLessons[l.id]) ?? ALL_LESSONS[0];

  const level1Units = UNITS.filter((u) => u.level === 1);
  const level2Units = UNITS.filter((u) => u.level === 2);
  const level3Units = UNITS.filter((u) => u.level === 3);
  const level4Units = UNITS.filter((u) => u.level === 4);
  const level5Units = UNITS.filter((u) => u.level === 5);

  const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const todayJs = new Date().getDay(); // 0=Sun..6=Sat
  const todayIdx = todayJs === 0 ? 6 : todayJs - 1;

  const unlockedCards = REWARD_CARDS.filter((c) => progress.unlockedCardIds.includes(c.id));
  const previewCards = ['flag-vn', 'panda-hero', 'flag-cn']
    .map((id) => REWARD_CARDS.find((c) => c.id === id))
    .filter((c): c is (typeof REWARD_CARDS)[number] => Boolean(c));

  const renderUnit = (unit: (typeof UNITS)[number]) => {
    const doneInUnit = unit.lessons.filter((l) => progress.completedLessons[l.id]).length;
    const chestId = `chest-${unit.id}`;
    const chestClaimed = progress.claimedChestIds.includes(chestId);
    // Unit 1 chest is unlocked right away as a welcome gift for Khôi Nguyên!
    const chestReady = !chestClaimed && (unit.id === 'u1' || doneInUnit >= unit.lessons.length);
    const preferredCard = REWARD_CARDS.find((c) => c.unitId === unit.id);

    return (
      <section key={unit.id} className="unit-block" aria-labelledby={`unit-title-${unit.id}`}>
        <div
          className="unit-banner"
          style={{
            background: `linear-gradient(135deg, ${unit.color} 0%, ${unit.colorDark} 100%)`,
          }}
        >
          <div className="unit-banner-info">
            <div className="unit-emoji" aria-hidden="true">
              {unit.emoji}
            </div>
            <div>
              <h2 id={`unit-title-${unit.id}`}>
                Chủ đề {unit.order}: {unit.title}{' '}
                <span className="hanzi" style={{ opacity: 0.92, fontWeight: 700 }}>
                  ({unit.hanziTitle})
                </span>
              </h2>
              <p>{unit.description}</p>
            </div>
          </div>
          <div className="unit-progress-wrap">
            <div className="unit-progress-pill">
              {doneInUnit}/{unit.lessons.length} bài
            </div>
            <progress
              className="cb-progress unit-mini-progress"
              value={Math.round((doneInUnit / Math.max(1, unit.lessons.length)) * 100)}
              max={100}
              aria-label={`Tiến độ chủ đề ${unit.order}`}
            />
          </div>
        </div>

        {/* SuperChinese-style Winding S-Curve Path */}
        <div className="winding-path">
          <div className="winding-rail" aria-hidden="true" />

          {unit.lessons.map((lesson, idx) => {
            const record = progress.completedLessons[lesson.id];
            const isDone = Boolean(record);
            const isNext = nextLesson?.id === lesson.id && !isDone;
            const kind = KIND_META[lesson.kind];
            const KindIcon = kind.icon;
            const offsetClass = NODE_OFFSETS[idx % NODE_OFFSETS.length];

            return (
              <div key={lesson.id} className={`winding-step ${offsetClass}`}>
                <button
                  type="button"
                  onClick={() => onStartLesson(lesson)}
                  className={`path-orb ${isDone ? 'path-orb--done' : ''} ${isNext ? 'path-orb--next' : ''}`}
                  style={{
                    ['--orb-color' as string]: isDone ? '#16B364' : unit.color,
                    ['--orb-dark' as string]: isDone ? '#0C8A4B' : unit.colorDark,
                  }}
                  aria-label={`${lesson.title} (${kind.label})`}
                >
                  {isNext && <span className="path-orb-halo" aria-hidden="true" />}
                  {isDone ? <Check size={28} strokeWidth={3.5} /> : <KindIcon size={25} />}
                </button>
                <div className="path-label-card" onClick={() => onStartLesson(lesson)}>
                  <div className="lesson-node-kind">
                    {kind.label} · {lesson.durationMin} phút
                  </div>
                  <div className="lesson-node-title">{lesson.title}</div>
                  <div className="lesson-node-sub">
                    {isDone ? (
                      <span className="star-row" aria-label={`Đạt ${record.stars} trên 3 sao`}>
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            size={13}
                            fill={s <= record.stars ? 'currentColor' : 'none'}
                          />
                        ))}
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        +{lesson.xpReward} XP · <Coins size={12} color="#D97706" /> +15 Xu
                      </span>
                    )}
                    {isNext && (
                      <span className="next-tag">Học ngay!</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Treasure Chest Reward Node at end of every Unit! */}
          <div className="winding-step offset-center">
            <button
              type="button"
              disabled={!chestReady && !chestClaimed}
              onClick={() => {
                if (chestReady) {
                  onClaimChest(chestId, preferredCard?.id);
                } else {
                  onOpenAlbum();
                }
              }}
              className={`chest-node-btn ${chestReady ? 'is-ready' : ''} ${chestClaimed ? 'is-claimed' : ''}`}
              aria-label={
                chestReady
                  ? `Mở rương quà Chủ đề ${unit.order}`
                  : chestClaimed
                    ? `Đã mở rương Chủ đề ${unit.order}`
                    : `Hoàn thành Chủ đề ${unit.order} để mở rương quà`
              }
            >
              <span className="chest-node-emoji" aria-hidden="true">
                {chestClaimed ? '✅' : chestReady ? '🎁' : '🔒'}
              </span>
              <span className="chest-node-text">
                {chestClaimed
                  ? 'Đã nhận thẻ quà!'
                  : chestReady
                    ? unit.id === 'u1'
                      ? 'Quà chào mừng! Bấm mở ngay ✨'
                      : 'Mở rương nhận thẻ quý!'
                    : `Xong ${unit.lessons.length} bài để mở rương`}
              </span>
            </button>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div>
      {/* SuperChinese Royal Indigo-Purple-Gold Hero */}
      <section className="hero-goal" aria-label="Mục tiêu học hôm nay">
        <div className="hero-goal-left">
          <ChaoMascot size={86} mood={pct >= 100 ? 'cheer' : 'happy'} />
          <div>
            <h1>Chào {progress.settings.childName}! Hôm nay mình săn thẻ quà nhé</h1>
            <p>
              {completedCount === ALL_LESSONS.length
                ? 'Khôi Nguyên đã chinh phục hết lộ trình! Ôn bài và sưu tầm đủ thẻ SSR nhé.'
                : `Bài tiếp theo: ${nextLesson.title} (${nextLesson.durationMin} phút)`}
            </p>
            <div className="hero-stats">
              <span className="hero-chip">
                <Flame size={14} /> {progress.streakDays} ngày
              </span>
              <span className="hero-chip">
                <Star size={14} fill="currentColor" /> {progress.stars} sao
              </span>
              <span className="hero-chip hero-chip--gold">
                <Coins size={14} /> {progress.coins} Xu
              </span>
              <span className="hero-chip">
                <Trophy size={14} /> {unlockedCards.length}/{REWARD_CARDS.length} thẻ
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sun"
                onClick={() => onStartLesson(nextLesson)}
              >
                <Play size={18} fill="currentColor" />
                {completedCount === 0 ? 'Bắt đầu bài đầu tiên' : 'Học bài tiếp theo'}
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.35)' }}
                onClick={onOpenAlbum}
              >
                <Gift size={18} /> Album Thẻ ({unlockedCards.length}/{REWARD_CARDS.length})
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
                onClick={onOpenPinyin}
              >
                Pinyin
              </button>
            </div>
          </div>
        </div>

        {/* Mini Fanned Collectible Cards Preview + Daily Goal Ring */}
        <div className="hero-goal-right">
          <button
            type="button"
            className="hero-card-fan"
            onClick={onOpenAlbum}
            aria-label="Mở bộ sưu tập thẻ tặng"
          >
            {previewCards.map((c, idx) => (
              <img
                key={c.id}
                src={c.image}
                alt={c.name}
                className={`fan-card fan-card--${idx}`}
              />
            ))}
            <span className="fan-label">✨ Thẻ quà</span>
          </button>

          <div className="progress-ring-wrapper">
            <progress
              className="progress-ring"
              value={pct}
              max={100}
              aria-label={`Mục tiêu hôm nay ${Math.round(progress.todayMinutes)} trên ${goalMin} phút`}
              style={{ ['--value' as string]: pct }}
            />
            <div className="progress-ring-content" aria-hidden="true">
              <strong style={{ fontSize: '1.04rem', fontWeight: 800 }}>
                {Math.min(goalMin, Math.round(progress.todayMinutes))}/{goalMin}
              </strong>
              <span style={{ fontSize: '0.68rem', opacity: 0.9, fontWeight: 700 }}>phút</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Entry Cards */}
      <div className="quick-ai-grid">
        <button type="button" className="quick-ai-card quick-ai-card--gift" onClick={onOpenAlbum}>
          <div className="quick-ai-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
            <Gift size={22} />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '0.96rem', color: 'var(--ink)' }}>
              Thẻ Cờ Thế Giới &amp; Thẻ Quà ({unlockedCards.length}/{REWARD_CARDS.length})
            </strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              195 lá cờ sắc nét · Đổi trực tiếp bằng Xu vàng
            </span>
          </div>
        </button>

        <button type="button" className="quick-ai-card" onClick={onOpenChaoAi}>
          <div className="quick-ai-icon" style={{ background: 'linear-gradient(135deg, #4f46e5, #1b7cff)' }}>
            <PhoneCall size={22} />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '0.96rem', color: 'var(--ink)' }}>
              Gọi thoại &amp; Chat AI CHAO
            </strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              Nói tiếng Trung trực tiếp cùng {progress.settings.childName}
            </span>
          </div>
        </button>

        <button type="button" className="quick-ai-card" onClick={onOpenPlacement}>
          <div className="quick-ai-icon" style={{ background: 'linear-gradient(135deg, #9333ea, #6d28d9)' }}>
            <Compass size={22} />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '0.96rem', color: 'var(--ink)' }}>
              AI Kiểm tra trình độ
            </strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              {progress.placementLevel !== undefined
                ? `Đã xếp: Cấp ${progress.placementLevel} (${progress.placementScore}%)`
                : '5 câu nhanh chọn đúng cấp học'}
            </span>
          </div>
        </button>

        <button type="button" className="quick-ai-card" onClick={onOpenAiLesson} style={{ borderColor: '#c4b5fd', background: 'linear-gradient(135deg, #faf5ff 0%, #eef2ff 100%)' }}>
          <div className="quick-ai-icon" style={{ background: 'linear-gradient(135deg, #ec4899, #7c3aed)' }}>
            <Sparkles size={22} />
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '0.96rem', color: 'var(--ink)' }}>
              AI Tạo Bài Học Vô Hạn
            </strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              Chọn chủ đề bé mê → soạn bài mới tinh!
            </span>
          </div>
        </button>
      </div>

      {/* Daily Quests for Free Collectible Card Chest */}
      <DailyQuestsCard
        progress={progress}
        onClaimQuest={onClaimQuest}
        onClaimDailyCardChest={onClaimDailyCardChest}
        onOpenChaoAi={onOpenChaoAi}
        onStartNextLesson={() => onStartLesson(nextLesson)}
      />

      {/* Color-coded Pinyin tone legend */}
      <div className="tone-legend" aria-label="Bảng màu 4 thanh điệu tiếng Trung">
        <span style={{ color: 'var(--ink)' }}>Màu thanh điệu:</span>
        <span className="tone-dot">
          <i style={{ background: 'var(--tone-1)' }} />
          <ToneText text="ā" /> ngang cao
        </span>
        <span className="tone-dot">
          <i style={{ background: 'var(--tone-2)' }} />
          <ToneText text="á" /> đi lên
        </span>
        <span className="tone-dot">
          <i style={{ background: 'var(--tone-3)' }} />
          <ToneText text="ǎ" /> xuống-lên
        </span>
        <span className="tone-dot">
          <i style={{ background: 'var(--tone-4)' }} />
          <ToneText text="à" /> đi xuống
        </span>
      </div>

      {/* 7-Day Streak Check-in Bar (SuperChinese style) */}
      <div className="streak-week-card" aria-label="Điểm danh học 7 ngày trong tuần">
        <div className="streak-week-head">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800 }}>
            <Flame size={18} color="#ea580c" /> Chuỗi học tập: {progress.streakDays} ngày
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
            {progress.todayMinutes > 0
              ? `Hôm nay đã học ${Math.round(progress.todayMinutes)} phút`
              : 'Học 1 bài để thắp sáng ngọn lửa hôm nay!'}
          </span>
        </div>
        <div className="streak-days-row">
          {dayLabels.map((lbl, idx) => {
            const diffFromToday = todayIdx - idx;
            const isToday = idx === todayIdx;
            const active =
              diffFromToday >= 0 &&
              diffFromToday < progress.streakDays &&
              progress.streakDays > 0;
            return (
              <div
                key={lbl}
                className={`streak-day ${active ? 'is-active' : ''} ${isToday ? 'is-today' : ''}`}
              >
                <span className="streak-day-dot">{active ? '🔥' : isToday ? '★' : ''}</span>
                <small>{lbl}</small>
              </div>
            );
          })}
        </div>
      </div>

      {/* Level Filter Tabs (HSK 1 → HSK 5) */}
      <div className="cb-tablist" role="tablist" aria-label="Chọn cấp độ lộ trình học">
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={levelFilter === 'all'}
          onClick={() => setLevelFilter('all')}
        >
          Tất cả ({UNITS.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={levelFilter === 1}
          onClick={() => setLevelFilter(1)}
        >
          HSK 1 ({level1Units.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={levelFilter === 2}
          onClick={() => setLevelFilter(2)}
        >
          HSK 2 ({level2Units.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={levelFilter === 3}
          onClick={() => setLevelFilter(3)}
        >
          HSK 3 ({level3Units.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={levelFilter === 4}
          onClick={() => setLevelFilter(4)}
        >
          HSK 4 ({level4Units.length})
        </button>
        <button
          type="button"
          role="tab"
          className="cb-tab"
          aria-selected={levelFilter === 5}
          onClick={() => setLevelFilter(5)}
        >
          HSK 5 ({level5Units.length})
        </button>
      </div>

      {/* Level 1 */}
      {(levelFilter === 'all' || levelFilter === 1) && (
        <>
          <div className="level-divider">
            <span>
              Cấp 1 · HSK 1 ({level1Units.length} chủ đề · {level1Units.reduce((s, u) => s + u.lessons.length, 0)} bài)
            </span>
            <hr />
          </div>
          {level1Units.map(renderUnit)}
        </>
      )}

      {/* Level 2 */}
      {(levelFilter === 'all' || levelFilter === 2) && (
        <>
          <div className="level-divider">
            <span>
              Cấp 2 · HSK 2 ({level2Units.length} chủ đề · {level2Units.reduce((s, u) => s + u.lessons.length, 0)} bài)
            </span>
            <hr />
          </div>
          {level2Units.map(renderUnit)}
        </>
      )}

      {/* Level 3 */}
      {(levelFilter === 'all' || levelFilter === 3) && (
        <>
          <div className="level-divider">
            <span>
              Cấp 3 · HSK 3 ({level3Units.length} chủ đề · {level3Units.reduce((s, u) => s + u.lessons.length, 0)} bài)
            </span>
            <hr />
          </div>
          <div
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              flexWrap: 'wrap',
              padding: '16px 18px',
              marginBottom: 18,
              background: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)',
              border: '2px solid #f59e0b',
            }}
          >
            <div style={{ minWidth: 220, flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: '1.02rem', color: '#92400e', marginBottom: 4 }}>
                🎯 Đề Thi Thử HSK 3 Mini (6 câu)
              </div>
              <div style={{ fontSize: '0.84rem', color: '#78350f', fontWeight: 600 }}>
                Không Pinyin mặc định · Có nút gợi ý Pinyin khi cần · Nhận +40 XP &amp; +30 Xu vàng
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sun"
              style={{ whiteSpace: 'nowrap' }}
              onClick={onOpenHsk3Mock}
            >
              <Trophy size={17} /> Thử sức HSK 3 ngay
            </button>
          </div>
          {level3Units.map(renderUnit)}
        </>
      )}

      {/* Level 4 */}
      {(levelFilter === 'all' || levelFilter === 4) && (
        <>
          <div className="level-divider">
            <span>
              Cấp 4 · HSK 4 ({level4Units.length} chủ đề · {level4Units.reduce((s, u) => s + u.lessons.length, 0)} bài)
            </span>
            <hr />
          </div>
          {level4Units.map(renderUnit)}
        </>
      )}

      {/* Level 5 */}
      {(levelFilter === 'all' || levelFilter === 5) && (
        <>
          <div className="level-divider">
            <span>
              Cấp 5 · HSK 5 ({level5Units.length} chủ đề · {level5Units.reduce((s, u) => s + u.lessons.length, 0)} bài)
            </span>
            <hr />
          </div>
          {level5Units.map(renderUnit)}
        </>
      )}

      {/* Endless AI Lesson CTA */}
      <div className="card" style={{ textAlign: 'center', padding: 24, background: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)', color: '#fff', border: '2px solid #fbbf24' }}>
        <div style={{ fontSize: '1.18rem', fontWeight: 800, color: '#fef08a', marginBottom: 6 }}>
          ✨ Học mãi không hết bài với Gemini AI!
        </div>
        <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'rgba(255,255,255,0.88)' }}>
          Ngoài {UNITS.length} chủ đề cố định (HSK 1 → HSK 5), {progress.settings.childName} có thể nhờ AI CHAO soạn thêm bài học mới bất kỳ chủ đề nào bé mê!
        </p>
        <button type="button" className="btn btn-sun" onClick={onOpenAiLesson}>
          <Sparkles size={18} /> Tạo bài học mới ngay!
        </button>
      </div>
    </div>
  );
}
