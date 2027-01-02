import { useState } from 'react';
import { Delete, Lock, Unlock } from 'lucide-react';
import { playChime, speakVietnamese } from '../utils/audio';
import type { AccountId } from '../utils/storage';
import { ChaoMascot } from './ChaoMascot';

interface PasscodeGateProps {
  accountPasscodes: Record<AccountId, string>;
  accountNames: Record<AccountId, string>;
  soundFx: boolean;
  onUnlock: (accountId: AccountId, remember: boolean) => void;
}

export function PasscodeGate({
  accountPasscodes,
  accountNames,
  soundFx,
  onUnlock,
}: PasscodeGateProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const [remember, setRemember] = useState(true);
  const findAccountByPin = (code: string): AccountId | null => {
    const norm = code.trim().toUpperCase();
    const p26 = (accountPasscodes['2026'] || 'KN2026').trim().toUpperCase();
    const p27 = (accountPasscodes['2027'] || 'T2027').trim().toUpperCase();
    if (norm === p26 || norm === 'KN2026') return '2026';
    if (norm === p27 || norm === 'T2027') return '2027';
    return null;
  };

  const checkCode = (code: string) => {
    const matched = findAccountByPin(code);
    if (matched) {
      playChime('complete', soundFx);
      speakVietnamese(`Chào mừng ${accountNames[matched]} vào lớp học tiếng Trung ChaoBao!`);
      onUnlock(matched, remember);
    } else {
      playChime('wrong', soundFx);
      setError('Mật khẩu chưa đúng rồi! Thử lại nhé!');
      setShaking(true);
      window.setTimeout(() => {
        setShaking(false);
        setPin('');
      }, 520);
    }
  };

  const pushChar = (ch: string) => {
    if (pin.length >= 8) return;
    setError('');
    playChime('tap', soundFx);
    const next = pin + ch;
    setPin(next);
    if (findAccountByPin(next)) {
      window.setTimeout(() => checkCode(next), 120);
    }
  };

  const maxLen = Math.max(6, accountPasscodes['2026'].length, accountPasscodes['2027'].length);

  const popDigit = () => {
    setError('');
    setPin((p) => p.slice(0, -1));
  };

  return (
    <div className="passcode-overlay">
      <div className={`passcode-card ${shaking ? 'is-shaking' : ''}`}>
        <div className="passcode-badge">
          <Lock size={13} /> CHAOBAO — ĐĂNG NHẬP
        </div>

        <ChaoMascot size={96} mood={error ? 'thinking' : 'happy'} />

        <h1 className="passcode-title">Xin chào!</h1>
        <p className="passcode-sub">
          Nhập mật khẩu để vào học ChaoBao nhé
        </p>

        {/* PIN Input (supports letters & digits) */}
        <input
          type="password"
          autoComplete="off"
          aria-label="Nhập mật khẩu"
          placeholder="Nhập mật khẩu..."
          value={pin}
          onChange={(e) => {
            const val = e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, maxLen);
            setPin(val);
            setError('');
            if (findAccountByPin(val)) {
              window.setTimeout(() => checkCode(val), 120);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && pin.trim()) checkCode(pin);
          }}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: 14,
            border: '2px solid var(--border)',
            textAlign: 'center',
            fontSize: '1.15rem',
            fontWeight: 800,
            letterSpacing: '0.18em',
            marginBottom: 10,
            background: '#fff',
            color: '#1e293b',
          }}
        />

        {/* PIN Dots */}
        <div className="pin-dots" aria-label={`Đã nhập ${pin.length} ký tự`}>
          {Array.from({ length: Math.max(4, pin.length) }).map((_, i) => (
            <span
              key={i}
              className={`pin-dot ${i < pin.length ? 'is-filled' : ''} ${error ? 'is-error' : ''}`}
            />
          ))}
        </div>

        {error && <div className="pin-error">{error}</div>}

        {/* Tactile Kid-Friendly Keypad */}
        <div className="pin-keypad" role="group" aria-label="Bàn phím số mật khẩu">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              className="pin-key"
              onClick={() => pushChar(d)}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            className="pin-key pin-key--util"
            onClick={() => {
              setPin('');
              setError('');
            }}
          >
            Xóa
          </button>
          <button
            type="button"
            className="pin-key"
            onClick={() => pushChar('0')}
          >
            0
          </button>
          <button
            type="button"
            className="pin-key pin-key--util"
            onClick={popDigit}
            aria-label="Xóa 1 ký tự"
          >
            <Delete size={22} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14, alignItems: 'center' }}>
          <label className="pin-remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Ghi nhớ đăng nhập trên máy này
          </label>
          <button
            type="button"
            className="btn btn-sun"
            style={{ width: '100%' }}
            disabled={pin.length === 0}
            onClick={() => checkCode(pin)}
          >
            <Unlock size={18} /> Mở khóa vào học
          </button>
        </div>
      </div>
    </div>
  );
}
