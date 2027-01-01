import { CheckCircle2, Coins, Gift, Sparkles } from 'lucide-react';
import type { UserProgress } from '../types/learning';
import type { Hsk5MasteryTab } from './Hsk5MasteryModal';

interface DailyQuestsCardProps {
  progress: UserProgress;
  onClaimQuest: (questId: string, coins: number) => void;
  onClaimDailyCardChest: () => void;
  onOpenChaoAi: () => void;
  onStartNextLesson: () => void;
  onChangeTargetHsk?: (level: 1 | 2 | 3 | 4 | 5) => void;
  onOpenHsk5Mastery?: (tab?: Hsk5MasteryTab) => void;
}

const HSK_LEVEL_TARGETS: Record<
  1 | 2 | 3 | 4 | 5,
  { label: string; lessons: number; minutes: number; chaoTurns: number; desc: string }
> = {
  1: { label: 'HSK 1', lessons: 2, minutes: 10, chaoTurns: 4, desc: 'Làm quen Pinyin & hội thoại cơ bản' },
  2: { label: 'HSK 2', lessons: 3, minutes: 12, chaoTurns: 5, desc: 'Tăng phản xạ nghe nói đời sống' },
  3: { label: 'HSK 3', lessons: 3, minutes: 15, chaoTurns: 6, desc: 'Mở rộng mẫu câu & đọc hiểu ngắn' },
  4: { label: 'HSK 4', lessons: 3, minutes: 18, chaoTurns: 6, desc: 'Nâng cấp từ nối & giao tiếp dài' },
  5: { label: 'HSK 5', lessons: 2, minutes: 20, chaoTurns: 5, desc: 'Phân biệt từ · Đọc hiểu · Viết 80 chữ' },
};

export function DailyQuestsCard({
  progress,
  onClaimQuest,
  onClaimDailyCardChest,
  onOpenChaoAi,
  onStartNextLesson,
  onChangeTargetHsk,
  onOpenHsk5Mastery,
}: DailyQuestsCardProps) {
  const claimed = progress.claimedQuestIds ?? [];
  const targetLevel = (progress.settings.targetHskLevel ?? 5) as 1 | 2 | 3 | 4 | 5;
  const cfg = HSK_LEVEL_TARGETS[targetLevel];

  const lessonsToday = progress.dailyLessonsCount ?? 0;
  const chaoToday = progress.dailyChaoTurns ?? 0;
  const synToday = progress.dailySynonymDrills ?? 0;
  const readsToday = progress.dailyHsk5Reads ?? 0;
  const writesToday = progress.dailyHsk5Writes ?? 0;
  const minToday = Math.round(progress.todayMinutes);
  const goalMin = Math.max(progress.settings.dailyGoalMin, cfg.minutes);

  const quests =
    targetLevel === 5
      ? [
          {
            id: 'q-h5-syn',
            emoji: '⚖️',
            title: 'Luyện 4 câu phân biệt từ gần nghĩa HSK 5',
            cur: Math.min(4, synToday),
            target: 4,
            coins: 20,
            actionLabel: 'Luyện ngay',
            onAction: () => (onOpenHsk5Mastery ? onOpenHsk5Mastery('synonyms') : onStartNextLesson()),
          },
          {
            id: 'q-h5-read',
            emoji: '📖',
            title: 'Đọc hiểu 1 bài đọc HSK 5 (bấm dịch từ)',
            cur: Math.min(1, readsToday),
            target: 1,
            coins: 20,
            actionLabel: 'Đọc ngay',
            onAction: () => (onOpenHsk5Mastery ? onOpenHsk5Mastery('reading') : onStartNextLesson()),
          },
          {
            id: 'q-h5-write',
            emoji: '✍️',
            title: 'Chấm 1 bài văn HSK 5 hoặc tô 3 chữ Hán',
            cur: Math.min(1, writesToday),
            target: 1,
            coins: 25,
            actionLabel: 'Viết bài',
            onAction: () => (onOpenHsk5Mastery ? onOpenHsk5Mastery('writing') : onStartNextLesson()),
          },
        ]
      : [
          {
            id: `q-lesson-h${targetLevel}`,
            emoji: '🎓',
            title: `Hoàn thành ${cfg.lessons} bài học mục tiêu ${cfg.label}`,
            cur: Math.min(cfg.lessons, lessonsToday),
            target: cfg.lessons,
            coins: 20,
            actionLabel: 'Học ngay',
            onAction: onStartNextLesson,
          },
          {
            id: `q-chao-h${targetLevel}`,
            emoji: '🤖',
            title: `Trò chuyện ${cfg.chaoTurns} lượt cùng AI Chao`,
            cur: Math.min(cfg.chaoTurns, chaoToday),
            target: cfg.chaoTurns,
            coins: 15,
            actionLabel: 'Nói chuyện',
            onAction: onOpenChaoAi,
          },
          {
            id: `q-goal-h${targetLevel}`,
            emoji: '⏱️',
            title: `Học đủ mục tiêu ${goalMin} phút (${cfg.label})`,
            cur: Math.min(goalMin, minToday),
            target: goalMin,
            coins: 25,
            actionLabel: 'Học tiếp',
            onAction: onStartNextLesson,
          },
        ];

  const doneCount = quests.filter((q) => q.cur >= q.target).length;
  const chestClaimed = claimed.includes('q-daily-chest');
  const chestReady = doneCount >= quests.length && !chestClaimed;

  return (
    <section
      className="card daily-quests-card"
      aria-label="Nhiệm vụ hàng ngày theo cấp HSK"
    >
      <div className="dq-header">
        <div>
          <h2 className="dq-title">
            <Sparkles size={18} color="#FFB84D" /> Mục tiêu ngày · {cfg.label} ({doneCount}/{quests.length})
          </h2>
          <p className="dq-sub">
            {cfg.desc} — xong cả 3 nhận <strong>1 Rương Thẻ Quà</strong> + <strong>+15 Xu</strong>!
          </p>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${chestReady ? 'btn-sun' : 'btn-soft'}`}
          disabled={!chestReady && !chestClaimed}
          onClick={onClaimDailyCardChest}
        >
          {chestClaimed ? (
            <>
              <CheckCircle2 size={15} /> Đã nhận rương hôm nay
            </>
          ) : chestReady ? (
            <>
              <Gift size={16} /> Mở Rương Thẻ Quà!
            </>
          ) : (
            <>
              <Gift size={15} /> Rương thẻ ({doneCount}/3)
            </>
          )}
        </button>
      </div>

      {/* HSK 1-5 Level Goal Selector */}
      {onChangeTargetHsk && (
        <div className="dq-level-bar" role="group" aria-label="Chọn cấp độ mục tiêu hàng ngày">
          <span className="dq-level-label">Mục tiêu cấp:</span>
          {([1, 2, 3, 4, 5] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              className={`dq-level-btn ${targetLevel === lv ? 'is-active' : ''}`}
              aria-pressed={targetLevel === lv}
              onClick={() => onChangeTargetHsk(lv)}
            >
              HSK {lv}
            </button>
          ))}
        </div>
      )}

      <div className="dq-list">
        {quests.map((q) => {
          const isDone = q.cur >= q.target;
          const isClaimed = claimed.includes(q.id);
          const pct = Math.min(100, Math.round((q.cur / q.target) * 100));

          return (
            <div
              key={q.id}
              className={`dq-item ${isClaimed ? 'is-claimed' : isDone ? 'is-ready' : ''}`}
            >
              <span className="dq-emoji" aria-hidden="true">
                {q.emoji}
              </span>
              <div className="dq-main">
                <div className="dq-row-top">
                  <strong>{q.title}</strong>
                  <span className={`dq-count ${isDone ? 'is-done' : ''}`}>
                    {q.cur}/{q.target}
                  </span>
                </div>
                <progress className="cb-progress dq-progress" value={pct} max={100} aria-label={q.title} />
              </div>

              <div>
                {isClaimed ? (
                  <span className="dq-claimed-tag">
                    <CheckCircle2 size={15} /> Đã nhận
                  </span>
                ) : isDone ? (
                  <button
                    type="button"
                    className="btn btn-jade btn-sm"
                    onClick={() => onClaimQuest(q.id, q.coins)}
                  >
                    <Coins size={14} /> Nhận +{q.coins} Xu
                  </button>
                ) : (
                  <button type="button" className="btn btn-soft btn-sm" onClick={q.onAction}>
                    {q.actionLabel}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
