import { useEffect, useRef, useState } from 'react';
import type HanziWriterType from 'hanzi-writer';
import { Eraser, Eye, RotateCcw, Sparkles } from 'lucide-react';

interface HanziTracerProps {
  char: string;
  onComplete: () => void;
}

/**
 * Interactive 米字格 Hanzi Writing Pad:
 * - Tries HanziWriter animated stroke-order quiz (true stroke guidance).
 * - Automatically falls back to smooth offline HTML5 Canvas freehand tracing over a crisp KaiTi guide.
 */
export function HanziTracer({ char, onComplete }: HanziTracerProps) {
  const writerContainerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriterType | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [mode, setMode] = useState<'loading' | 'writer' | 'canvas'>('loading');
  const [strokeCount, setStrokeCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const mountWriter = async () => {
      try {
        const mod = await import('hanzi-writer');
        if (cancelled || !writerContainerRef.current) return;
        writerContainerRef.current.innerHTML = '';
        const size = Math.min(284, Math.floor(window.innerWidth * 0.78));
        const writer = mod.default.create(writerContainerRef.current, char, {
          width: size,
          height: size,
          padding: 16,
          showOutline: true,
          showCharacter: false,
          strokeAnimationSpeed: 1,
          delayBetweenStrokes: 260,
          strokeColor: '#10243E',
          outlineColor: 'rgba(27, 124, 255, 0.22)',
          drawingColor: '#1B7CFF',
          drawingWidth: 18,
          showHintAfterMisses: 2,
          highlightOnComplete: true,
          onLoadCharDataSuccess: () => {
            if (cancelled) return;
            setMode('writer');
            writer.quiz({
              onCorrectStroke: (data) => {
                setStrokeCount(data.strokeNum + 1);
              },
              onComplete: () => {
                setDone(true);
                onComplete();
              },
            });
          },
          onLoadCharDataError: () => {
            if (cancelled) return;
            setMode('canvas');
          },
        });
        writerRef.current = writer;
      } catch {
        if (!cancelled) setMode('canvas');
      }
    };

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        setMode((prev) => (prev === 'loading' ? 'canvas' : prev));
      }
    }, 3500);

    void mountWriter();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      writerRef.current = null;
    };
  }, [char, onComplete]);

  // Freehand canvas fallback drawing
  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const p = getPoint(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1B7CFF';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.1, p.y + 0.1);
    ctx.stroke();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPoint(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setStrokeCount((c) => {
      const next = c + 1;
      if (next >= 2 && !done) {
        setDone(true);
        onComplete();
      }
      return next;
    });
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
    setDone(false);
  };

  const animateDemo = () => {
    if (mode === 'writer' && writerRef.current) {
      writerRef.current.animateCharacter({
        onComplete: () => {
          writerRef.current?.quiz({
            onCorrectStroke: (data) => setStrokeCount(data.strokeNum + 1),
            onComplete: () => {
              setDone(true);
              onComplete();
            },
          });
        },
      });
    }
  };

  const resetWriter = () => {
    setDone(false);
    setStrokeCount(0);
    writerRef.current?.quiz({
      onCorrectStroke: (data) => setStrokeCount(data.strokeNum + 1),
      onComplete: () => {
        setDone(true);
        onComplete();
      },
    });
  };

  return (
    <div className="tracer-wrap">
      <div className="mizi-box" aria-label={`Ô tập viết chữ ${char}`}>
        <div
          ref={writerContainerRef}
          style={{
            position: 'absolute',
            inset: 0,
            display: mode === 'writer' ? 'grid' : 'none',
            placeItems: 'center',
            zIndex: 2,
          }}
        />
        {mode !== 'writer' && (
          <>
            <div className="mizi-guide-char" aria-hidden="true">
              {char}
            </div>
            <canvas
              ref={canvasRef}
              width={320}
              height={320}
              className="mizi-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          </>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {mode === 'writer' ? (
          <>
            <button type="button" className="btn btn-soft btn-sm" onClick={animateDemo}>
              <Eye size={16} /> Xem nét mẫu
            </button>
            <button type="button" className="btn btn-soft btn-sm" onClick={resetWriter}>
              <RotateCcw size={16} /> Viết lại
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-soft btn-sm" onClick={clearCanvas}>
            <Eraser size={16} /> Xóa viết lại
          </button>
        )}
      </div>

      <p style={{ margin: 0, fontSize: '0.86rem', color: done ? 'var(--jade-dark)' : 'var(--ink-muted)', fontWeight: 700 }}>
        {done ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={16} /> Tuyệt quá! Bé đã viết xong chữ "{char}"!
          </span>
        ) : mode === 'writer' ? (
          `Bé tô theo nét mờ nhé (${strokeCount} nét đúng)`
        ) : mode === 'loading' ? (
          'Đang tải nét viết mẫu...'
        ) : (
          'Dùng ngón tay hoặc chuột tô theo nét chữ mờ nhé!'
        )}
      </p>
    </div>
  );
}
