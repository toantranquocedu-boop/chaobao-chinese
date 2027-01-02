import { useEffect, useRef, useState } from 'react';
import {
  BookText,
  Check,
  Coins,
  Compass,
  Flame,
  Gift,
  Lock,
  PhoneCall,
  Play,
  Sparkles,
  Star,
  Store,
  Trophy,
  X,
} from 'lucide-react';
import { ALL_LESSONS, UNITS } from '../data/curriculum';
import { REWARD_CARDS } from '../data/rewardCards';
import { SEASON_EVENT_MAP } from '../data/seasonalOutfits';
import type { LessonData, UnitData, UserProgress } from '../types/learning';
import { getPathNodePlacement, getUnitMasteryStars } from '../utils/hskCurriculumUtils';
import { getHsk5SeriesTag, getHsk5UnitImage } from '../data/hsk5Visuals';
import { getSeasonProgress } from '../utils/rewardSystem';
import { CustomizableCharacter } from './CustomizableCharacter';
import { DailyQuestsCard } from './DailyQuestsCard';
import type { Hsk5MasteryTab } from './Hsk5MasteryModal';
import { UnitGuidebookModal } from './UnitGuidebookModal';

interface LearningPathProps {
  progress: UserProgress;
  onStartLesson: (lesson: LessonData) => void;
  onOpenPinyin: () => void;
  onOpenChaoAi: () => void;
  onOpenPlacement: () => void;
  onOpenAlbum: () => void;
  onOpenSeasonalEvent: () => void;
  onOpenShop: () => void;
  onOpenAiLesson: () => void;
  onOpenHsk3Mock: () => void;
  onOpenHsk5Mastery: (tab?: Hsk5MasteryTab) => void;
  onChangeTargetHsk?: (level: 1 | 2 | 3 | 4 | 5) => void;
  onClaimChest: (chestId: string, preferredCardId?: string) => void;
  onClaimQuest: (questId: string, coins: number) => void;
  onClaimDailyCardChest: () => void;
}

type LevelFilter = 'hsk23' | 1 | 2 | 3 | 4 | 5 | 'all';

const DUO_UNIT_PALETTE = [
  { bg: 'linear-gradient(135deg, #C85086 0%, #9E3368 100%)', border: '#75224B', soft: 'rgba(200, 80, 134, 0.18)' }, // Royal Rose
  { bg: 'linear-gradient(135deg, #1E9E6E 0%, #147652 100%)', border: '#0D5238', soft: 'rgba(30, 158, 110, 0.18)' }, // Imperial Jade
  { bg: 'linear-gradient(135deg, #1F87C8 0%, #145F94 100%)', border: '#0E436A', soft: 'rgba(31, 135, 200, 0.18)' }, // Celestial Sapphire
  { bg: 'linear-gradient(135deg, #8B57C7 0%, #64399B 100%)', border: '#462671', soft: 'rgba(139, 87, 199, 0.18)' }, // Velvet Amethyst
  { bg: 'linear-gradient(135deg, #C98A2B 0%, #9A6418 100%)', border: '#70470E', soft: 'rgba(201, 138, 43, 0.18)' }, // Brushed Gold
  { bg: 'linear-gradient(135deg, #C94D4D 0%, #973131 100%)', border: '#6E2020', soft: 'rgba(201, 77, 77, 0.18)' }, // Lacquer Crimson
];

// Deterministic snowflake dots & crystalline stars across the winter background
const SNOW_PARTICLES = [
  { left: '4%', top: '8%', size: 5, kind: 'flake', delay: '0s' },
  { left: '12%', top: '24%', size: 4, kind: 'dot', delay: '1.2s' },
  { left: '18%', top: '14%', size: 6, kind: 'flake', delay: '0.4s' },
  { left: '26%', top: '34%', size: 4, kind: 'dot', delay: '2.1s' },
  { left: '34%', top: '20%', size: 5, kind: 'dot', delay: '0.9s' },
  { left: '42%', top: '42%', size: 4, kind: 'dot', delay: '1.6s' },
  { left: '56%', top: '18%', size: 6, kind: 'flake', delay: '0.7s' },
  { left: '64%', top: '32%', size: 4, kind: 'dot', delay: '2.5s' },
  { left: '72%', top: '12%', size: 5, kind: 'dot', delay: '1.1s' },
  { left: '80%', top: '28%', size: 6, kind: 'flake', delay: '0.3s' },
  { left: '88%', top: '16%', size: 4, kind: 'dot', delay: '1.9s' },
  { left: '94%', top: '38%', size: 5, kind: 'flake', delay: '0.6s' },
  { left: '8%', top: '56%', size: 6, kind: 'flake', delay: '1.4s' },
  { left: '19%', top: '68%', size: 4, kind: 'dot', delay: '0.2s' },
  { left: '31%', top: '76%', size: 6, kind: 'flake', delay: '2.0s' },
  { left: '48%', top: '62%', size: 4, kind: 'dot', delay: '0.8s' },
  { left: '62%', top: '72%', size: 5, kind: 'dot', delay: '1.7s' },
  { left: '76%', top: '58%', size: 4, kind: 'dot', delay: '0.5s' },
  { left: '85%', top: '78%', size: 6, kind: 'flake', delay: '1.3s' },
  { left: '92%', top: '66%', size: 4, kind: 'dot', delay: '2.3s' },
];

function BannerSnowCaps() {
  return (
    <div className="duo-snow-caps" aria-hidden="true">
      {/* Left snow drift */}
      <svg className="snow-drift snow-drift--left" viewBox="0 0 210 26" fill="none">
        <path
          d="M4 22C2 12 14 4 36 4C54 4 64 8 82 6C102 3 122 3 144 6C166 9 190 5 204 14C209 17 206 23 196 23H14C7 23 5 24 4 22Z"
          fill="#EBF6FF"
        />
        <path
          d="M12 22C24 18 46 21 70 19C98 17 130 22 162 19C182 17 196 20 202 22H12Z"
          fill="#CBE7FA"
        />
      </svg>
      {/* Center-right snow drift */}
      <svg className="snow-drift snow-drift--mid" viewBox="0 0 140 24" fill="none">
        <path
          d="M6 21C4 13 18 6 38 6C56 6 70 2 92 5C114 8 130 11 135 19C137 22 132 23 124 23H14C8 23 6 22 6 21Z"
          fill="#EBF6FF"
        />
        <path
          d="M14 22C34 18 64 21 96 19C112 18 124 20 132 22H14Z"
          fill="#CBE7FA"
        />
      </svg>
      {/* Right corner overhanging snow cap */}
      <svg className="snow-drift snow-drift--right" viewBox="0 0 64 34" fill="none">
        <path
          d="M4 12C10 4 26 2 42 5C54 7 62 15 62 26C62 31 58 33 55 30C51 26 48 18 36 16C24 14 10 17 4 12Z"
          fill="#EBF6FF"
        />
        <path
          d="M16 14C28 13 42 15 50 22C54 26 57 30 59 30C56 32 52 27 46 22C37 16 24 16 16 14Z"
          fill="#CBE7FA"
        />
      </svg>
    </div>
  );
}

function SegmentedNodeRing() {
  return (
    <svg className="duo-node-ring" viewBox="0 0 104 104" aria-hidden="true">
      <circle
        cx="52"
        cy="52"
        r="46"
        fill="none"
        stroke="#394B55"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeDasharray="34 14"
        transform="rotate(-90 52 52)"
      />
    </svg>
  );
}

const COMPANION_ART = [
  '/chao/chao-3d-avatar.jpg',
  '/cards/panda-hero.jpg',
  '/cards/lucky-cat.jpg',
  '/cards/golden-dragon.jpg',
];

function WinterCompanionFigure({ variant, stars }: { variant: number; stars: number }) {
  const imgSrc = COMPANION_ART[Math.abs(variant) % COMPANION_ART.length];
  return (
    <div className={`duo-side-char ${variant % 2 === 0 ? 'duo-side-char--left' : 'duo-side-char--right'}`} aria-hidden="true">
      <div
        style={{
          width: 82,
          height: 82,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '4px solid #ffffff',
          boxShadow: '0 10px 24px rgba(15, 23, 42, 0.16), 0 0 0 2px rgba(2, 132, 199, 0.2)',
          background: '#ffffff',
          margin: '0 auto',
        }}
      >
        <img
          src={imgSrc}
          alt=""
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
            display: 'block',
          }}
        />
      </div>

      {/* 3-Star Unit Mastery Row */}
      <div className="duo-char-stars" style={{ marginTop: 8 }}>
        {[1, 2, 3].map((s) => (
          <Star
            key={s}
            size={16}
            className={s <= stars ? 'duo-char-star is-lit' : 'duo-char-star'}
            fill="currentColor"
          />
        ))}
      </div>
    </div>
  );
}

export function LearningPath({
  progress,
  onStartLesson,
  onOpenPinyin,
  onOpenChaoAi,
  onOpenPlacement,
  onOpenAlbum,
  onOpenSeasonalEvent,
  onOpenShop,
  onOpenAiLesson,
  onOpenHsk3Mock,
  onOpenHsk5Mastery,
  onChangeTargetHsk,
  onClaimChest,
  onClaimQuest,
  onClaimDailyCardChest,
}: LearningPathProps) {
  // Default to HSK 2-3 so expanded HSK 2-3 curriculum is immediately showcased
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('hsk23');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [guidebookUnit, setGuidebookUnit] = useState<UnitData | null>(null);
  const [questsOpen, setQuestsOpen] = useState(false);
  const questsDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = questsDialogRef.current;
    if (!dlg) return;
    if (questsOpen && !dlg.open) {
      dlg.showModal();
    } else if (!questsOpen && dlg.open) {
      dlg.close();
    }
  }, [questsOpen]);

  const filteredUnits = UNITS.filter((u) => {
    if (levelFilter === 'all') return true;
    if (levelFilter === 'hsk23') return u.level === 2 || u.level === 3;
    return u.level === levelFilter;
  });

  const visibleLessons = filteredUnits.flatMap((u) => u.lessons);
  const activeLesson =
    visibleLessons.find((l) => !progress.completedLessons[l.id]) ??
    visibleLessons[0] ??
    ALL_LESSONS[0];

  const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const todayJs = new Date().getDay();
  const todayIdx = todayJs === 0 ? 6 : todayJs - 1;

  const totalExercisesInView = visibleLessons.reduce((sum, l) => sum + l.exercises.length, 0);

  const filterTabs: { id: LevelFilter; label: string }[] = [
    { id: 'hsk23', label: 'HSK 2–3' },
    { id: 1, label: 'HSK 1' },
    { id: 2, label: 'HSK 2' },
    { id: 3, label: 'HSK 3' },
    { id: 4, label: 'HSK 4' },
    { id: 5, label: 'HSK 5' },
    { id: 'all', label: 'Tất cả' },
  ];

  return (
    <div className="winter-path-stage">
      {/* Subtle snowy winter sky layer */}
      <div className="snow-layer" aria-hidden="true">
        {SNOW_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`snow-particle snow-particle--${p.kind}`}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      <div className="winter-path-container">
        {/* Compact Course Filter + HSK 2-3 Mock Exam Bar */}
        <div className="winter-course-bar">
          <div className="winter-filter-row" role="tablist" aria-label="Chọn cấp độ HSK">
            {filterTabs.map((t) => (
              <button
                key={String(t.id)}
                type="button"
                role="tab"
                className="winter-filter-tab"
                aria-selected={levelFilter === t.id}
                onClick={() => {
                  setLevelFilter(t.id);
                  setSelectedLessonId(null);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="winter-quick-actions">
            <button
              type="button"
              className="winter-mini-action winter-mini-action--gold"
              onClick={onOpenHsk3Mock}
            >
              <Trophy size={14} /> Thi thử HSK 2–3
            </button>
            <button
              type="button"
              className="winter-mini-action winter-mini-action--sky"
              onClick={onOpenShop}
            >
              <Store size={14} /> Boutique &amp; Giỏ quà ({progress.spendableXp} XP)
            </button>
            <button
              type="button"
              className="winter-mini-action"
              onClick={() => setQuestsOpen(true)}
            >
              <Flame size={14} color="#E8C468" /> Nhiệm vụ
            </button>
            <button
              type="button"
              className="winter-mini-action"
              onClick={onOpenAiLesson}
            >
              <Sparkles size={14} /> AI soạn bài
            </button>
          </div>
        </div>

        {/* Luxury Editorial Course Overview Strip */}
        <section className="lux-path-summary" aria-label="Tổng quan lộ trình học">
          <div className="lux-path-summary-left">
            <div className="lux-path-char-frame">
              <CustomizableCharacter size={56} equipped={progress.equippedCostume} />
            </div>
            <div>
              <div className="lux-path-kicker">
                {levelFilter === 'hsk23'
                  ? 'CHƯƠNG TRÌNH TRỌNG TÂM · HSK 2–3'
                  : levelFilter === 'all'
                    ? 'TOÀN BỘ LỘ TRÌNH · HSK 1–5'
                    : `LỘ TRÌNH CHUYÊN SÂU · HSK ${levelFilter}`}
              </div>
              <h1 className="lux-path-heading">
                {filteredUnits.length} cửa · {visibleLessons.length} bài học · {totalExercisesInView} bài tập
              </h1>
              <div className="lux-path-sub">
                Nghe hiểu · Ghép câu · Luyện nói · Tập viết chữ Hán · Tặng +5 XP mỗi câu đúng
              </div>
            </div>
          </div>

          <div className="lux-path-summary-actions">
            <button
              type="button"
              className="lux-gold-cta"
              onClick={() => onStartLesson(activeLesson)}
            >
              <Play size={15} fill="currentColor" /> Học bài tiếp theo
            </button>
          </div>
        </section>

        {/* Featured HSK 5 Standard Course Mastery Hub Banner */}
        {levelFilter === 5 && (
          <section className="hsk5-hero-banner" aria-label="Trung tâm tinh thông HSK 5 chuẩn">
            <div className="hsk5-hero-copy">
              <div className="hsk5-kicker">HSK 标准教程 5（上 &amp; 下） · TRỌN BỘ TẬP 1 &amp; TẬP 2</div>
              <h2 className="hsk5-hero-heading">Phòng Luyện Thi &amp; Tinh Thông HSK 5</h2>
              <p className="hsk5-hero-desc">
                Đầy đủ 12 đơn vị chuẩn / 36 bài học (5上 &amp; 5下), 18 đề Q99 + 2 đề tranh Q100, nghe chép chính tả từng chữ,
                31 cặp <strong>词语辨析</strong>, Thi máy CBT 100 câu và 19 đề thi thử chuẩn HSK 5.
              </p>
            </div>
            <div className="hsk5-hero-actions">
              <button
                type="button"
                className="hsk5-primary-btn"
                onClick={() => onOpenHsk5Mastery('writing')}
              >
                <Sparkles size={15} /> Viết &amp; Chấm bài văn
              </button>
              <button
                type="button"
                className="hsk5-secondary-btn"
                onClick={() => onOpenHsk5Mastery('reading')}
              >
                <BookText size={15} /> Đọc hiểu bấm dịch (6)
              </button>
              <button
                type="button"
                className="hsk5-secondary-btn"
                onClick={() => onOpenHsk5Mastery('dictation')}
              >
                Chép chính tả (18)
              </button>
              <button
                type="button"
                className="hsk5-secondary-btn"
                onClick={() => onOpenHsk5Mastery('synonyms')}
              >
                31 Cặp Phân biệt từ
              </button>
              <button
                type="button"
                className="hsk5-secondary-btn"
                onClick={() => onOpenHsk5Mastery('cbt')}
              >
                🖥️ Thi máy 100 câu (115p)
              </button>
              <button
                type="button"
                className="hsk5-secondary-btn"
                onClick={() => onOpenHsk5Mastery('exams')}
              >
                <Trophy size={15} /> 19 Đề thi thử (tới 120p)
              </button>
              <button
                type="button"
                className="hsk5-secondary-btn"
                onClick={() => onOpenHsk5Mastery('challenge')}
              >
                <Flame size={15} /> Chuyên sâu HSK 5+ (Khó)
              </button>
              <button
                type="button"
                className="hsk5-secondary-btn"
                onClick={() => onOpenHsk5Mastery('topics')}
              >
                Mở rộng &amp; Cụm từ
              </button>
            </div>
          </section>
        )}

        {/* Unit Sections on Winding S-Curve */}
        {filteredUnits.map((unit, unitIdx) => {
          const palette = DUO_UNIT_PALETTE[unitIdx % DUO_UNIT_PALETTE.length];
          const doneInUnit = unit.lessons.filter((l) => progress.completedLessons[l.id]).length;
          const masteryStars = getUnitMasteryStars(unit, progress.completedLessons);
          const chestId = `chest-${unit.id}`;
          const chestClaimed = progress.claimedChestIds.includes(chestId);
          const chestReady =
            !chestClaimed && (unit.id === 'u1' || doneInUnit >= unit.lessons.length);
          const preferredCard = REWARD_CARDS.find((c) => c.unitId === unit.id);

          return (
            <section
              key={unit.id}
              className="duo-unit-section"
              aria-labelledby={`duo-unit-title-${unit.id}`}
            >
              {/* Snow-Capped Colored Unit Banner (upgraded full-bleed scenic edition for HSK 5!) */}
              <div
                className={`duo-unit-banner ${unit.level === 5 ? 'duo-unit-banner--hsk5' : ''}`}
                style={{
                  background: palette.bg,
                  borderBottomColor: palette.border,
                  ...(unit.level === 5 && getHsk5UnitImage(unit.id)
                    ? {
                        ['--h5-banner-color' as string]: unit.color,
                        ['--h5-banner-img' as string]: `url(${getHsk5UnitImage(unit.id)!})`,
                      }
                    : {}),
                }}
              >
                <BannerSnowCaps />
                <div className="duo-unit-banner-text">
                  <div className="duo-unit-kicker">
                    {unit.level === 5 && (() => {
                      const tag = getHsk5SeriesTag(unit.id);
                      return (
                        <span className={`hsk5-series-pill is-${tag.tone}`}>
                          {tag.label}
                        </span>
                      );
                    })()}
                    PHẦN {unit.level}, CỬA {unit.order} · HSK {unit.level} ({unit.lessons.length} BÀI ·{' '}
                    {unit.lessons.reduce((s, l) => s + l.exercises.length, 0)} BÀI TẬP)
                  </div>
                  <h2 id={`duo-unit-title-${unit.id}`} className="duo-unit-title">
                    {unit.title}{' '}
                    <span className="hanzi" style={{ opacity: 0.94, fontWeight: 700 }}>
                      · {unit.hanziTitle}
                    </span>
                  </h2>
                </div>

                <button
                  type="button"
                  className="duo-guidebook-btn"
                  onClick={() => setGuidebookUnit(unit)}
                  aria-label={`Mở sổ tay kiến thức Cửa ${unit.order}: ${unit.title}`}
                  title="Sổ tay từ vựng & ngữ pháp"
                >
                  <BookText size={23} strokeWidth={2.3} />
                </button>
              </div>

              {/* Winding Path Canvas for this Unit */}
              <div className="duo-path-canvas">
                {/* Floating Left Seasonal Puzzle Badge on the very first visible unit (mirrors Duolingo Falstaff snow badge) */}
                {unitIdx === 0 && (() => {
                  const activeSeason = SEASON_EVENT_MAP[progress.settings.activeSeason];
                  const seasonStat = getSeasonProgress(
                    progress.settings.activeSeason,
                    progress.ownedPieceIds
                  );
                  return (
                    <button
                      type="button"
                      className="duo-quest-badge duo-quest-badge--seasonal"
                      onClick={onOpenSeasonalEvent}
                      aria-label={`Mở sự kiện mảnh ghép: ${activeSeason.title} (${seasonStat.collected}/${seasonStat.total} mảnh)`}
                    >
                      <span className="duo-quest-avatar duo-quest-avatar--char" aria-hidden="true">
                        <CustomizableCharacter size={44} equipped={progress.equippedCostume} />
                      </span>
                      <span className="duo-quest-pill">
                        {seasonStat.collected}/{seasonStat.total} mảnh
                      </span>
                    </button>
                  );
                })()}

                {/* Flanking dark-tinted character figure with 3-star unit mastery */}
                <WinterCompanionFigure variant={unitIdx} stars={masteryStars} />

                {/* Stepping-Stone Nodes */}
                <div className="duo-path-nodes">
                  {unit.lessons.map((lesson, lessonIdx) => {
                    const record = progress.completedLessons[lesson.id];
                    const isDone = Boolean(record);
                    const isCurrent = activeLesson?.id === lesson.id;
                    const isSelected = selectedLessonId === lesson.id;
                    const placement = getPathNodePlacement(lessonIdx);

                    const nodeVariant = isCurrent
                      ? 'duo-node--active'
                      : isDone
                        ? 'duo-node--done'
                        : 'duo-node--upcoming';

                    return (
                      <div
                        key={lesson.id}
                        className="duo-node-slot"
                        style={{ ['--node-x' as string]: `${placement.xOffset}px` }}
                      >
                        <div className="duo-node-wrap">
                          {isCurrent && <SegmentedNodeRing />}

                          <button
                            type="button"
                            className={`duo-node ${nodeVariant} ${isSelected ? 'is-selected' : ''}`}
                            style={{
                              ['--duo-bg' as string]: palette.bg,
                              ['--duo-border' as string]: palette.border,
                            }}
                            aria-expanded={isSelected}
                            aria-label={`${lesson.title} (${lesson.exercises.length} bài tập)${isCurrent ? ' - Bài hiện tại' : isDone ? ' - Đã hoàn thành' : ''}`}
                            onClick={() =>
                              setSelectedLessonId((prev) => (prev === lesson.id ? null : lesson.id))
                            }
                          >
                            {isCurrent ? (
                              <Star size={30} fill="currentColor" strokeWidth={2.2} />
                            ) : isDone ? (
                              <Check size={28} strokeWidth={3.6} />
                            ) : (
                              <Lock size={23} strokeWidth={2.4} />
                            )}
                          </button>

                          {isDone && (
                            <div className="duo-done-stars" aria-hidden="true">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  size={11}
                                  fill={s <= record.stars ? '#FFC800' : 'none'}
                                  color={s <= record.stars ? '#FFC800' : '#4C6270'}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Floating Duolingo Lesson Launch Popover */}
                        {isSelected && (
                          <div
                            className="duo-node-popover"
                            role="region"
                            aria-label={`Chi tiết bài học: ${lesson.title}`}
                            style={{
                              ['--duo-bg' as string]: palette.bg,
                              ['--duo-border' as string]: palette.border,
                            }}
                          >
                            <div className="duo-popover-arrow" aria-hidden="true" />
                            <div className="duo-popover-head">
                              <span className="duo-popover-kicker">
                                BÀI {lesson.order}/{unit.lessons.length} · HSK {unit.level}
                              </span>
                              <button
                                type="button"
                                className="duo-popover-close"
                                onClick={() => setSelectedLessonId(null)}
                                aria-label="Đóng thẻ bài học"
                              >
                                <X size={16} />
                              </button>
                            </div>
                            <h3 className="duo-popover-title">{lesson.title}</h3>
                            <p className="duo-popover-sub">
                              {lesson.subtitle} · <strong>{lesson.exercises.length} bài tập</strong> ·{' '}
                              {lesson.durationMin} phút
                            </p>
                            {(() => {
                              const counts = { listen: 0, read: 0, fill: 0, wo: 0, write: 0, speak: 0, pair: 0 };
                              for (const ex of lesson.exercises) {
                                if (ex.type === 'listen-mcq') counts.listen += 1;
                                else if (ex.type === 'read-match') counts.read += 1;
                                else if (ex.type === 'fill-blank') counts.fill += 1;
                                else if (ex.type === 'word-order') counts.wo += 1;
                                else if (ex.type === 'write') counts.write += 1;
                                else if (ex.type === 'speak') counts.speak += 1;
                                else if (ex.type === 'match-pairs') counts.pair += 1;
                              }
                              const pills = [
                                counts.listen > 0 ? `🎧 Nghe ${counts.listen}` : '',
                                counts.read > 0 ? `📖 Đọc ${counts.read}` : '',
                                counts.fill > 0 ? `📝 Điền ${counts.fill}` : '',
                                counts.wo > 0 ? `🧩 Xếp ${counts.wo}` : '',
                                counts.write > 0 ? `✍️ Viết ${counts.write}` : '',
                                counts.speak > 0 ? `🎤 Nói ${counts.speak}` : '',
                                counts.pair > 0 ? `🔗 Ghép ${counts.pair}` : '',
                              ].filter(Boolean);
                              return (
                                <div
                                  style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 5,
                                    margin: '8px 0 10px',
                                  }}
                                >
                                  {pills.map((label) => (
                                    <span
                                      key={label}
                                      style={{
                                        fontSize: '0.72rem',
                                        fontWeight: 700,
                                        padding: '2px 8px',
                                        borderRadius: 999,
                                        background: '#f1f5f9',
                                        border: '1px solid #cbd5e1',
                                        color: '#0f172a',
                                      }}
                                    >
                                      {label}
                                    </span>
                                  ))}
                                </div>
                              );
                            })()}
                            <button
                              type="button"
                              className="duo-popover-cta"
                              onClick={() => {
                                setSelectedLessonId(null);
                                onStartLesson(lesson);
                              }}
                            >
                              <Play size={16} fill="currentColor" />
                              BẮT ĐẦU +{lesson.xpReward} XP
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Treasure Chest Stepping-Stone at the bottom of each unit */}
                  <div
                    className="duo-node-slot"
                    style={{
                      ['--node-x' as string]: `${getPathNodePlacement(unit.lessons.length).xOffset}px`,
                    }}
                  >
                    <button
                      type="button"
                      className={`duo-chest-node ${chestReady ? 'is-ready' : ''} ${chestClaimed ? 'is-claimed' : ''}`}
                      onClick={() => {
                        if (chestReady) {
                          onClaimChest(chestId, preferredCard?.id);
                        } else {
                          onOpenAlbum();
                        }
                      }}
                      aria-label={
                        chestReady
                          ? `Mở rương quà Cửa ${unit.order}`
                          : chestClaimed
                            ? `Đã nhận rương Cửa ${unit.order}`
                            : `Xem rương quà Cửa ${unit.order} (${doneInUnit}/${unit.lessons.length} bài)`
                      }
                    >
                      <Gift size={25} />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {/* Compact Footer Summary Banner */}
        <div className="winter-bottom-summary">
          <div>
            <strong>
              {filteredUnits.length} cửa · {visibleLessons.length} bài học · {totalExercisesInView} bài tập thực hành
            </strong>
            <p>Chạm vào bất kỳ nút tròn nào trên đường đi để mở bài học hoặc bấm biểu tượng sổ tay ở góc phải thanh màu.</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sun btn-sm" onClick={onOpenHsk3Mock}>
              <Trophy size={15} /> Đề HSK 2–3 (15 câu)
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAiLesson}>
              <Sparkles size={15} /> Tạo bài học AI
            </button>
          </div>
        </div>
      </div>

      {/* Unit Guidebook Modal (Vocabulary + Grammar) */}
      {guidebookUnit && (
        <UnitGuidebookModal
          unit={guidebookUnit}
          speechRate={progress.settings.speechRate}
          onClose={() => setGuidebookUnit(null)}
        />
      )}

      {/* Daily Quests & Streak Dialog triggered by left "X ngày" badge */}
      <dialog
        ref={questsDialogRef}
        className="cb-dialog"
        onCancel={(e) => {
          e.preventDefault();
          setQuestsOpen(false);
        }}
        onClick={(e) => {
          if (e.target === questsDialogRef.current) setQuestsOpen(false);
        }}
        aria-label="Nhiệm vụ hàng ngày và chuỗi học tập"
      >
        {questsOpen && (
          <div style={{ padding: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Flame size={20} color="#FF9600" /> Chuỗi {progress.streakDays} ngày &amp; Nhiệm vụ
            </h2>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => setQuestsOpen(false)}
              aria-label="Đóng nhiệm vụ hàng ngày"
            >
              <X size={20} />
            </button>
          </div>

          <div className="streak-days-row" style={{ marginBottom: 16 }}>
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

          <DailyQuestsCard
            progress={progress}
            onClaimQuest={onClaimQuest}
            onClaimDailyCardChest={onClaimDailyCardChest}
            onOpenChaoAi={() => {
              setQuestsOpen(false);
              onOpenChaoAi();
            }}
            onStartNextLesson={() => {
              setQuestsOpen(false);
              onStartLesson(activeLesson);
            }}
            onChangeTargetHsk={onChangeTargetHsk}
            onOpenHsk5Mastery={(nextTab) => {
              setQuestsOpen(false);
              onOpenHsk5Mastery(nextTab);
            }}
          />

          <div className="winter-modal-shortcuts">
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => {
                setQuestsOpen(false);
                onOpenPlacement();
              }}
            >
              <Compass size={15} /> Kiểm tra trình độ
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => {
                setQuestsOpen(false);
                onOpenChaoAi();
              }}
            >
              <PhoneCall size={15} /> Chat AI Chao
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => {
                setQuestsOpen(false);
                onOpenPinyin();
              }}
            >
              Pinyin 4 thanh
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => {
                setQuestsOpen(false);
                onOpenAlbum();
              }}
            >
              <Coins size={15} /> Album Thẻ Quà
            </button>
          </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
