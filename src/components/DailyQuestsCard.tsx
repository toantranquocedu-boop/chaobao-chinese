import { CheckCircle2, Coins, Gift, Sparkles } from 'lucide-react';
import type { UserProgress } from '../types/learning';

interface DailyQuestsCardProps {
  progress: UserProgress;
  onClaimQuest: (questId: string, coins: number) => void;
  onClaimDailyCardChest: () => void;
  onOpenChaoAi: () => void;
  onStartNextLesson: () => void;
}

export function DailyQuestsCard({
  progress,
  onClaimQuest,
  onClaimDailyCardChest,
  onOpenChaoAi,
  onStartNextLesson,
}: DailyQuestsCardProps) {
  const claimed = progress.claimedQuestIds ?? [];
  const lessonsToday = progress.dailyLessonsCount ?? 0;
  const chaoToday = progress.dailyChaoTurns ?? 0;
  const minToday = Math.round(progress.todayMinutes);
  const goalMin = progress.settings.dailyGoalMin;

  const quests = [
    {
      id: 'q-lesson',
      emoji: '🎓',
      title: 'Hoàn thành 1 bài học hôm nay',
      cur: Math.min(1, lessonsToday),
      target: 1,
      coins: 20,
      actionLabel: 'Học ngay',
      onAction: onStartNextLesson,
    },
    {
      id: 'q-chao',
      emoji: '🤖',
      title: 'Trò chuyện 2 lượt cùng AI Chao',
      cur: Math.min(2, chaoToday),
      target: 2,
      coins: 15,
      actionLabel: 'Nói chuyện',
      onAction: onOpenChaoAi,
    },
    {
      id: 'q-goal',
      emoji: '⏱️',
      title: `Học đủ mục tiêu ${goalMin} phút`,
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
      className="card"
      aria-label="Nhiệm vụ hàng ngày tặng thẻ"
      style={{
        marginBottom: 18,
        padding: 18,
        border: '2px solid #fbbf24',
        background: 'linear-gradient(135deg, #fffbeb 0%, #ffffff 55%, #eef2ff 100%)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 14,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#92400e', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={18} color="#d97706" /> Nhiệm vụ hàng ngày ({doneCount}/{quests.length})
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
            Làm xong 3 nhiệm vụ → Mở miễn phí <strong>1 Rương Thẻ Quà</strong> + <strong>+20 Xu</strong>!
          </p>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${chestReady ? 'btn-sun' : 'btn-soft'}`}
          disabled={!chestReady && !chestClaimed}
          style={chestClaimed ? { color: 'var(--jade-dark)', borderColor: '#86efac' } : undefined}
          onClick={onClaimDailyCardChest}
        >
          {chestClaimed ? (
            <>
              <CheckCircle2 size={15} /> Đã nhận rương hôm nay
            </>
          ) : chestReady ? (
            <>
              <Gift size={16} /> Mở Rương Thẻ Quà Ngay!
            </>
          ) : (
            <>
              <Gift size={15} /> Rương thẻ ({doneCount}/3)
            </>
          )}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {quests.map((q) => {
          const isDone = q.cur >= q.target;
          const isClaimed = claimed.includes(q.id);
          const pct = Math.min(100, Math.round((q.cur / q.target) * 100));

          return (
            <div
              key={q.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                borderRadius: 14,
                background: isClaimed ? '#f0fdf4' : '#ffffff',
                border: `1.5px solid ${isClaimed ? '#86efac' : isDone ? '#fbbf24' : 'var(--border)'}`,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '1.45rem' }} aria-hidden="true">
                {q.emoji}
              </span>
              <div style={{ flex: 1, minWidth: 160 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--ink)' }}>{q.title}</strong>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: isDone ? 'var(--jade-dark)' : 'var(--ink-muted)' }}>
                    {q.cur}/{q.target}
                  </span>
                </div>
                <progress
                  className="cb-progress"
                  value={pct}
                  max={100}
                  style={{ marginTop: 6, height: 8 }}
                  aria-label={q.title}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {isClaimed ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 800, color: 'var(--jade-dark)' }}>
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
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={q.onAction}
                  >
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
