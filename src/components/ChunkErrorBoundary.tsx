import { Component, type ReactNode } from 'react';

interface State {
  hasError: boolean;
  isChunkError: boolean;
  message: string;
}

const RELOAD_GUARD_KEY = 'chaobao-chunk-reload-v1';

export function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? `${err.name} ${err.message}` : String(err ?? '');
  return /ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed|Failed to fetch/i.test(
    msg
  );
}

export function tryOnceAutoReload(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) ?? '0');
    const now = Date.now();
    // Allow auto-reload at most once per 30 seconds to avoid infinite loops
    if (now - last > 30_000) {
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

export class ChunkErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, isChunkError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    const chunkErr = isChunkLoadError(error);
    return {
      hasError: true,
      isChunkError: chunkErr,
      message: error instanceof Error ? error.message : String(error ?? 'Lỗi không xác định'),
    };
  }

  componentDidCatch(error: unknown) {
    if (isChunkLoadError(error)) {
      tryOnceAutoReload();
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div
        role="alert"
        style={{
          maxWidth: 460,
          margin: '48px auto',
          padding: '24px 20px',
          borderRadius: 18,
          background: '#ffffff',
          border: '2px solid #cbd5e1',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
          textAlign: 'center',
          color: '#0f172a',
        }}
      >
        <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800 }}>
          {this.state.isChunkError
            ? 'Ứng dụng vừa có bản cập nhật mới'
            : 'Không tải được mục này'}
        </h3>
        <p style={{ margin: '0 0 16px', fontSize: '0.88rem', color: '#475569', lineHeight: 1.5 }}>
          {this.state.isChunkError
            ? 'Bấm tải lại để mở phiên bản mới nhất của ChaoBao nhé (dữ liệu học và thẻ của bé vẫn giữ nguyên).'
            : this.state.message}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 22px',
            borderRadius: 12,
            border: 'none',
            background: '#0284c7',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '0.92rem',
            cursor: 'pointer',
          }}
        >
          Tải lại trang
        </button>
      </div>
    );
  }
}
