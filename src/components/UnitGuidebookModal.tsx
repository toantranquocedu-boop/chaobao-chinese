import { useEffect, useRef } from 'react';
import { BookOpen, Sparkles, Volume2, X } from 'lucide-react';
import { VOCAB_MAP } from '../data/vocab';
import type { UnitData, VocabItem } from '../types/learning';
import { speakChinese } from '../utils/audio';
import { ToneText } from './ToneText';

interface UnitGuidebookModalProps {
  unit: UnitData | null;
  speechRate: number;
  onClose: () => void;
}

export function UnitGuidebookModal({ unit, speechRate, onClose }: UnitGuidebookModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (unit && !dlg.open) {
      dlg.showModal();
    } else if (!unit && dlg.open) {
      dlg.close();
    }
  }, [unit]);

  const unitVocab: VocabItem[] = unit
    ? Array.from(new Set(unit.lessons.flatMap((l) => l.vocabIds)))
        .map((id) => VOCAB_MAP[id])
        .filter((v): v is VocabItem => Boolean(v))
    : [];

  const grammarPoints = unit
    ? unit.lessons
        .map((l) => l.grammar)
        .filter((g): g is NonNullable<typeof g> => Boolean(g))
    : [];

  return (
    <dialog
      ref={dialogRef}
      className="cb-dialog guidebook-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label={unit ? `Sổ tay kiến thức: ${unit.title}` : 'Sổ tay kiến thức'}
    >
      {unit && (
        <div className="guidebook-body">
          <div className="guidebook-header">
            <div>
              <div className="guidebook-kicker">
                PHẦN {unit.level}, CỬA {unit.order} · SỔ TAY HSK {unit.level}
              </div>
              <h2 className="guidebook-title">
                {unit.title}{' '}
                <span className="hanzi" style={{ opacity: 0.88 }}>
                  ({unit.hanziTitle})
                </span>
              </h2>
              <p className="guidebook-sub">{unit.description}</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={onClose}
              aria-label="Đóng sổ tay kiến thức"
            >
              <X size={22} />
            </button>
          </div>

          <div className="guidebook-stats">
            <span>
              <BookOpen size={15} /> {unit.lessons.length} bài học
            </span>
            <span>
              <Sparkles size={15} />{' '}
              {unit.lessons.reduce((sum, l) => sum + l.exercises.length, 0)} bài tập thực hành
            </span>
            <span>{unitVocab.length} từ vựng trọng tâm</span>
          </div>

          {grammarPoints.length > 0 && (
            <section className="guidebook-section">
              <h3 className="guidebook-section-title">Ngữ pháp trọng tâm</h3>
              <div className="guidebook-grammar-list">
                {grammarPoints.map((g, idx) => (
                  <div key={idx} className="guidebook-grammar-card">
                    <div className="guidebook-grammar-head">{g.title}</div>
                    <div className="guidebook-grammar-pattern">{g.pattern}</div>
                    <p className="guidebook-grammar-exp">{g.explanation}</p>
                    <div className="guidebook-examples">
                      {g.examples.map((ex, eIdx) => (
                        <button
                          key={eIdx}
                          type="button"
                          className="guidebook-example-row"
                          onClick={() => speakChinese(ex.hanzi, speechRate)}
                          aria-label={`Nghe câu ví dụ ${ex.hanzi}`}
                        >
                          <div style={{ textAlign: 'left' }}>
                            <div className="hanzi" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                              {ex.hanzi}
                            </div>
                            <div style={{ fontSize: '0.84rem' }}>
                              <ToneText text={ex.pinyin} />
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                              {ex.meaning}
                            </div>
                          </div>
                          <Volume2 size={17} color="#49C0F8" style={{ flexShrink: 0 }} />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="guidebook-section">
            <h3 className="guidebook-section-title">Từ vựng trong cửa này ({unitVocab.length})</h3>
            <div className="guidebook-vocab-grid">
              {unitVocab.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="guidebook-vocab-item"
                  onClick={() => speakChinese(item.hanzi, speechRate)}
                  aria-label={`Nghe phát âm ${item.hanzi} - ${item.meaning}`}
                >
                  <div className="guidebook-vocab-top">
                    <span className="hanzi guidebook-vocab-hanzi">{item.hanzi}</span>
                    <Volume2 size={16} color="#49C0F8" />
                  </div>
                  <div style={{ fontSize: '0.85rem' }}>
                    <ToneText text={item.pinyin} />
                  </div>
                  <div className="guidebook-vocab-meaning">{item.meaning}</div>
                </button>
              ))}
            </div>
          </section>

          <div className="guidebook-footer">
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Đã hiểu, quay lại lộ trình
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
