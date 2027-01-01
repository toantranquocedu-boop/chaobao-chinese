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
  const expectedLen = Math.max(4, accountPasscodes['2026'].length, accountPasscodes['2027'].length);
  const maxLen = expectedLen;

  const findAccountByPin = (code: string): AccountId | null => {
    if (code === accountPasscodes['2026'] || code === '2026') return '2026';
    if (code === accountPasscodes['2027'] || code === '2027') return '2027';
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
      setError('Mật khẩu chưa đúng rồi! Nhập 2026 hoặc 2027 nhé!');
      setShaking(true);
      window.setTimeout(() => {
        setShaking(false);
        setPin('');
      }, 520);
    }
  };

  const pushDigit = (d: string) => {
    if (pin.length >= maxLen) return;
    setError('');
    playChime('tap', soundFx);
    const next = pin + d;
    setPin(next);
    if (next.length === 4 || next.length === expectedLen) {
      if (findAccountByPin(next) || next.length === expectedLen) {
        window.setTimeout(() => checkCode(next), 120);
      }
    }
  };

  const popDigit = () => {
    setError('');
    setPin((p) => p.slice(0, -1));
  };

  return (
    <div className="passcode-overlay">
      <div className={`passcode-card ${shaking ? 'is-shaking' : ''}`}>
        <div className="passcode-badge">
          <Lock size={13} /> CHAOBAO — CHỌN TÀI KHOẢN
        </div>

        <ChaoMascot size={96} mood={error ? 'thinking' : 'happy'} />

        <h1 className="passcode-title">Xin chào!</h1>
        <p className="passcode-sub">
          Nhập <strong>2026</strong> ({accountNames['2026']}) hoặc <strong>2027</strong> ({accountNames['2027']})
        </p>

        {/* PIN Dots */}
        <div className="pin-dots" aria-label={`Đã nhập ${pin.length} trên ${expectedLen} số`}>
          {Array.from({ length: expectedLen }).map((_, i) => (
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
              onClick={() => pushDigit(d)}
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
            onClick={() => pushDigit('0')}
          >
            0
          </button>
          <button
            type="button"
            className="pin-key pin-key--util"
            onClick={popDigit}
            aria-label="Xóa 1 số"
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

        {/* Keyboard fallback input hidden visually but allows direct typing */}
        <input
          type="password"
          inputMode="numeric"
          aria-label="Nhập mật khẩu bằng bàn phím"
          className="sr-only-pin-input"
          value={pin}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, maxLen);
            setPin(digits);
            setError('');
            if (digits.length === expectedLen || findAccountByPin(digits)) {
              checkCode(digits);
            }
          }}
        />
      </div>
    </div>
  );
}
