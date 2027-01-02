import { useEffect, useRef, useState } from 'react';
import { Copy, Download, KeyRound, Link2, Lock, Trash2, Upload, X } from 'lucide-react';
import { ALL_LESSONS } from '../data/curriculum';
import { SEASON_EVENTS } from '../data/seasonalOutfits';
import type { AvatarId, SeasonId, UserProgress, UserSettings } from '../types/learning';
import { decodeProgressSyncCode, encodeProgressSyncCode, getStorageKey } from '../utils/storage';
import type { AccountId } from '../utils/storage';

interface ProfileModalProps {
  open: boolean;
  accountId: AccountId;
  progress: UserProgress;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetProgress: () => void;
  onRestoreProgress: (incoming: UserProgress, targetAccount: AccountId) => void;
  onLockNow: () => void;
  onOpenAiTab: () => void;
}

export const AVATAR_EMOJI: Record<AvatarId, string> = {
  panda: '🐼',
  fox: '🦊',
  cat: '🐱',
  dragon: '🐲',
};

export function ProfileModal({
  open,
  accountId,
  progress,
  onClose,
  onUpdateSettings,
  onResetProgress,
  onRestoreProgress,
  onLockNow,
  onOpenAiTab,
}: ProfileModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const confirmRef = useRef<HTMLDialogElement | null>(null);
  const [syncInput, setSyncInput] = useState('');
  const [syncNote, setSyncNote] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const completedCount = Object.keys(progress.completedLessons).length;
  const learnedWords = Object.keys(progress.srs).length;
  const badges = [
    { icon: '👋', label: 'Bài đầu tiên', unlocked: completedCount >= 1 },
    { icon: '🔥', label: 'Chuỗi 3 ngày', unlocked: progress.streakDays >= 3 },
    { icon: '🤖', label: 'Bạn thân CHAO', unlocked: progress.chaoTurnsCount >= 3 || progress.chaoCompletedIds.length >= 1 },
    { icon: '📚', label: '10 từ vựng', unlocked: learnedWords >= 10 },
    { icon: '📖', label: 'Mọt truyện', unlocked: progress.readStoryIds.length >= 1 },
  ];

  return (
    <>
      <dialog
        ref={dialogRef}
        className="cb-dialog"
        aria-labelledby="profile-dialog-title"
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = '';
          onClose();
        }}
      >
        <div className="dialog-head">
          <h1 id="profile-dialog-title">Hồ sơ & Góc Phụ Huynh</h1>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => dialogRef.current?.close()}
            aria-label="Đóng cửa sổ"
          >
            <X size={22} />
          </button>
        </div>

        <div className="dialog-body">
          {/* Stats */}
          <div className="stats-grid">
            <div className="mini-stat">
              <strong>{progress.streakDays}</strong>
              <span>Ngày liên tiếp</span>
            </div>
            <div className="mini-stat">
              <strong>{progress.stars}</strong>
              <span>Tổng sao</span>
            </div>
            <div className="mini-stat">
              <strong>
                {completedCount}/{ALL_LESSONS.length}
              </strong>
              <span>Bài đã xong</span>
            </div>
            <div className="mini-stat">
              <strong>{learnedWords}</strong>
              <span>Từ đã học</span>
            </div>
          </div>

          {/* Achievement Badges */}
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: 8 }}>
              Huy hiệu của {progress.settings.childName}
            </div>
            <div className="badges-grid">
              {badges.map((b) => (
                <div
                  key={b.label}
                  className={`badge-tile ${b.unlocked ? 'badge-tile--unlocked' : ''}`}
                >
                  <span>{b.icon}</span>
                  <strong>{b.label}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Child name & avatar */}
          <div>
            <label htmlFor="child-name-input" style={{ display: 'block', fontWeight: 800, fontSize: '0.9rem', marginBottom: 6 }}>
              Tên của bé
            </label>
            <input
              id="child-name-input"
              type="text"
              value={progress.settings.childName}
              maxLength={24}
              onChange={(e) => onUpdateSettings({ childName: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 14,
                border: '2px solid var(--border)',
                background: 'var(--surface-soft)',
                color: 'var(--ink)',
                fontSize: '0.98rem',
                fontWeight: 700,
              }}
            />
          </div>

          <div>
            <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: 8 }}>
              Chọn bạn đồng hành
            </div>
            <div className="avatar-picker">
              {(Object.keys(AVATAR_EMOJI) as AvatarId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  className="avatar-choice"
                  aria-pressed={progress.settings.avatar === id}
                  onClick={() => onUpdateSettings({ avatar: id })}
                  aria-label={`Chọn nhân vật ${id}`}
                >
                  {AVATAR_EMOJI[id]}
                </button>
              ))}
            </div>
          </div>

          {/* Seasonal Puzzle & Festival Reward Settings (Duolingo-style) */}
          <div className="parent-reward-settings-box">
            <div className="parent-reward-settings-title">
              🎁 Cài đặt mảnh ghép trang phục &amp; Lễ hội
            </div>

            <div className="setting-row">
              <div>
                <strong>Số bài học tặng 1 mảnh ghép</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Cứ hoàn thành đủ số bài này sẽ rơi 1 mảnh trang phục cho bé
                </div>
              </div>
              <select
                aria-label="Số bài học tặng 1 mảnh ghép"
                value={progress.settings.lessonsPerPiece}
                onChange={(e) =>
                  onUpdateSettings({
                    lessonsPerPiece: Number(e.target.value) as 2 | 3 | 4 | 5 | 6 | 8,
                  })
                }
                className="parent-dark-select"
              >
                <option value={2}>Mỗi 2 bài học</option>
                <option value={3}>Mỗi 3 bài học</option>
                <option value={4}>Mỗi 4 bài học (mặc định)</option>
                <option value={5}>Mỗi 5 bài học</option>
                <option value={6}>Mỗi 6 bài học</option>
                <option value={8}>Mỗi 8 bài học</option>
              </select>
            </div>

            <div className="setting-row">
              <div>
                <strong>Chủ đề mùa &amp; lễ hội hiện tại</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Đổi sự kiện mảnh ghép trang phục đang mở cho bé
                </div>
              </div>
              <select
                aria-label="Chủ đề mùa và lễ hội hiện tại"
                value={progress.settings.activeSeason}
                onChange={(e) =>
                  onUpdateSettings({
                    activeSeason: e.target.value as SeasonId,
                  })
                }
                className="parent-dark-select"
              >
                {SEASON_EVENTS.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="setting-row">
              <div>
                <strong>Số mảnh trùng lặp đổi 1 thẻ</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Mặc định: 8 mảnh trùng ghép thành 1 Thẻ Bộ Sưu Tập
                </div>
              </div>
              <select
                aria-label="Số mảnh trùng lặp đổi 1 thẻ"
                value={progress.settings.duplicateThreshold}
                onChange={(e) =>
                  onUpdateSettings({
                    duplicateThreshold: Number(e.target.value) as 5 | 8 | 10 | 12,
                  })
                }
                className="parent-dark-select"
              >
                <option value={5}>5 mảnh trùng → 1 thẻ</option>
                <option value={8}>8 mảnh trùng → 1 thẻ (mặc định)</option>
                <option value={10}>10 mảnh trùng → 1 thẻ</option>
                <option value={12}>12 mảnh trùng → 1 thẻ</option>
              </select>
            </div>
          </div>

          {/* Settings */}
          <div>
            <div className="setting-row">
              <div>
                <strong>Mục tiêu học mỗi ngày</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Nhắc vòng tròn tiến độ ở trang chủ
                </div>
              </div>
              <select
                aria-label="Mục tiêu học mỗi ngày"
                value={progress.settings.dailyGoalMin}
                onChange={(e) =>
                  onUpdateSettings({
                    dailyGoalMin: Number(e.target.value) as 5 | 10 | 15 | 20,
                  })
                }
                className="parent-dark-select"
              >
                <option value={5}>5 phút / ngày</option>
                <option value={10}>10 phút / ngày</option>
                <option value={15}>15 phút / ngày</option>
                <option value={20}>20 phút / ngày</option>
              </select>
            </div>

            <div className="setting-row">
              <div>
                <strong>Tốc độ giọng đọc tiếng Trung</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Chọn chậm hơn nếu bé mới bắt đầu nghe
                </div>
              </div>
              <select
                aria-label="Tốc độ giọng đọc tiếng Trung"
                value={progress.settings.speechRate}
                onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
                className="parent-dark-select"
              >
                <option value={0.7}>Chậm (0.7x)</option>
                <option value={0.88}>Vừa cho bé (0.88x)</option>
                <option value={1.0}>Tự nhiên (1.0x)</option>
              </select>
            </div>

            <div className="setting-row">
              <div>
                <strong>Hiện Pinyin mặc định</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Bé vẫn bật/tắt nhanh ngay trong mỗi bài
                </div>
              </div>
              <input
                type="checkbox"
                checked={progress.settings.showPinyinDefault}
                onChange={(e) => onUpdateSettings({ showPinyinDefault: e.target.checked })}
                style={{ width: 22, height: 22, accentColor: 'var(--brand)' }}
                aria-label="Hiện Pinyin mặc định"
              />
            </div>

            <div className="setting-row">
              <div>
                <strong>Âm thanh khen thưởng</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Tiếng chuông vui khi bé làm đúng
                </div>
              </div>
              <input
                type="checkbox"
                checked={progress.settings.soundFx}
                onChange={(e) => onUpdateSettings({ soundFx: e.target.checked })}
                style={{ width: 22, height: 22, accentColor: 'var(--brand)' }}
                aria-label="Âm thanh khen thưởng"
              />
            </div>

            <div className="setting-row">
              <div>
                <strong>Khóa mật khẩu vào app</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Mặc định: <code>{accountId === '2027' ? 'T2027' : 'KN2026'}</code> (anh có thể đổi bên cạnh)
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="text"
                  maxLength={8}
                  value={progress.settings.passcode}
                  onChange={(e) =>
                    onUpdateSettings({
                      passcode: e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 8) || (accountId === '2027' ? 'T2027' : 'KN2026'),
                    })
                  }
                  aria-label="Đổi mật khẩu đăng nhập"
                  style={{
                    width: 78,
                    padding: '6px 8px',
                    borderRadius: 10,
                    border: '2px solid var(--border)',
                    background: 'var(--surface-soft)',
                    color: 'var(--ink)',
                    fontWeight: 800,
                    textAlign: 'center',
                  }}
                />
                <input
                  type="checkbox"
                  checked={progress.settings.passcodeEnabled}
                  onChange={(e) => onUpdateSettings({ passcodeEnabled: e.target.checked })}
                  style={{ width: 22, height: 22, accentColor: 'var(--brand)' }}
                  aria-label="Bật khóa mật khẩu"
                />
              </div>
            </div>

            <div className="setting-row">
              <div>
                <strong>Gemini AI Key (Google AI Studio)</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  {progress.settings.geminiApiKey.trim()
                    ? '✅ Đang bật Gemini AI Live'
                    : 'Chưa gắn key — đang dùng AI tích hợp miễn phí'}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => {
                  dialogRef.current?.close();
                  onOpenAiTab();
                }}
              >
                <KeyRound size={14} /> Gắn Key AI
              </button>
            </div>
          </div>

          {/* 1-Tap Cross-Browser Sync (Zalo <-> Chrome/Safari/PC) */}
          <div
            style={{
              background: 'var(--surface-soft)',
              border: '2px solid var(--border)',
              borderRadius: 16,
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div>
              <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--brand)' }}>
                🔄 Chuyển điểm &amp; thẻ giữa Zalo / Chrome / Máy khác
              </strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Mỗi trình duyệt (Zalo, Chrome, Safari) lưu riêng một kho. Bấm Copy Link ở máy đang có thẻ → mở bên trình duyệt kia là gộp đủ điểm &amp; thẻ!
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={async () => {
                  const code = encodeProgressSyncCode(progress, accountId);
                  const url = `${window.location.origin}/#sync=${encodeURIComponent(code)}`;
                  try {
                    await navigator.clipboard.writeText(url);
                    setSyncNote(`✅ Đã copy Link TK ${accountId} (${progress.unlockedCardIds.length} thẻ & ${progress.xp} XP)!`);
                  } catch {
                    setSyncInput(url);
                    setSyncNote('📋 Anh nhấn giữ ô bên dưới để copy Link chuyển dữ liệu nhé.');
                  }
                }}
              >
                <Link2 size={14} /> Copy Link Đồng Bộ ({progress.unlockedCardIds.length} thẻ)
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={async () => {
                  const code = encodeProgressSyncCode(progress, accountId);
                  try {
                    await navigator.clipboard.writeText(code);
                    setSyncNote('✅ Đã copy Mã Đồng Bộ! Sang trình duyệt khác dán vào ô dưới rồi bấm Khôi phục.');
                  } catch {
                    setSyncInput(code);
                    setSyncNote('📋 Anh nhấn giữ ô bên dưới để copy Mã nhé.');
                  }
                }}
              >
                <Copy size={14} /> Copy Mã
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="text"
                value={syncInput}
                onChange={(e) => {
                  setSyncInput(e.target.value);
                  setSyncNote('');
                }}
                placeholder="Dán Link hoặc Mã CB2:... / CB1:... vào đây..."
                aria-label="Dán mã hoặc link đồng bộ dữ liệu"
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: '1.5px solid var(--border)',
                  fontSize: '0.82rem',
                  background: 'var(--bg-canvas)',
                  color: 'var(--ink)',
                }}
              />
              <button
                type="button"
                className="btn btn-jade btn-sm"
                disabled={!syncInput.trim()}
                onClick={() => {
                  const decoded = decodeProgressSyncCode(syncInput);
                  if (!decoded) {
                    setSyncNote('⚠️ Mã/Link chưa đúng định dạng. Anh copy lại từ đúng tài khoản nhé.');
                    return;
                  }
                  onRestoreProgress(decoded.progress, decoded.accountId);
                  setSyncInput('');
                  setSyncNote(`🎉 Đã gộp xong ${decoded.progress.unlockedCardIds.length} thẻ & ${decoded.progress.xp} XP!`);
                }}
              >
                Khôi phục
              </button>
            </div>
            {syncNote && (
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-dark)' }}>
                {syncNote}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => {
                dialogRef.current?.close();
                onLockNow();
              }}
            >
              <Lock size={14} /> Khóa màn hình ngay
            </button>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => {
                const payload = { accountId, data: progress };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `chaobao-tk${accountId}-${progress.settings.childName.toLowerCase().replace(/\s+/g, '-')}-backup.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              <Download size={14} /> Sao lưu tiến độ
            </button>
            <label className="btn btn-soft btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Khôi phục file
              <input
                type="file"
                accept="application/json"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    try {
                      const raw = JSON.parse(String(reader.result));
                      const targetAcc: AccountId = raw?.accountId === '2027' ? '2027' : raw?.accountId === '2026' ? '2026' : accountId;
                      const data = raw?.data && typeof raw.data === 'object' ? raw.data : raw;
                      if (data && typeof data === 'object' && data.settings) {
                        window.localStorage.setItem(getStorageKey(targetAcc), JSON.stringify(data));
                        window.localStorage.setItem('chaobao-active-account-v1', targetAcc);
                        window.location.reload();
                      }
                    } catch {
                      // invalid file ignored
                    }
                  };
                  reader.readAsText(file);
                }}
              />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6 }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              style={{ color: 'var(--coral-dark)', borderColor: '#f8c1bc' }}
              onClick={() => confirmRef.current?.showModal()}
            >
              <Trash2 size={15} /> Đặt lại tiến độ
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => dialogRef.current?.close()}
            >
              Xong
            </button>
          </div>
        </div>
      </dialog>

      {/* Safe Confirmation Dialog (modern-web-guidance: autofocus safe Cancel button) */}
      <dialog
        ref={confirmRef}
        className="cb-dialog"
        style={{ maxWidth: 400 }}
        aria-labelledby="reset-confirm-title"
        onClose={(e) => {
          const val = e.currentTarget.returnValue;
          e.currentTarget.returnValue = '';
          if (val === 'reset') {
            onResetProgress();
            dialogRef.current?.close();
          }
        }}
      >
        <div className="dialog-head">
          <h1 id="reset-confirm-title">Xóa toàn bộ tiến độ học?</h1>
        </div>
        <div className="dialog-body">
          <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
            Tất cả sao, chuỗi ngày học và từ vựng đã lưu của bé trên máy này sẽ quay về từ đầu.
          </p>
          <form method="dialog" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="submit" value="cancel" className="btn btn-soft btn-sm" autoFocus>
              Giữ lại
            </button>
            <button type="submit" value="reset" className="btn btn-coral btn-sm">
              Đặt lại
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
