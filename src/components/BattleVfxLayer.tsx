import type { BossVfxKind, SkillId } from '../utils/monsterBattle';

export type ActiveBattleVfx = SkillId | BossVfxKind | null;

const RADIAL_16 = Array.from({ length: 16 }, (_, i) => i * 22.5);
const PETAL_COUNT = Array.from({ length: 16 }, (_, i) => i);
const METEOR_COUNT = Array.from({ length: 6 }, (_, i) => i);
const EMBER_COUNT = Array.from({ length: 12 }, (_, i) => i);
const FEATHER_COUNT = Array.from({ length: 10 }, (_, i) => i);

export function BattleVfxLayer({ activeFx }: { activeFx: ActiveBattleVfx }) {
  if (!activeFx) return null;
  const isBossFx = activeFx.startsWith('boss-');
  const isBossUlt = activeFx.endsWith('-ult');

  return (
    <div className={`ml-fx is-${activeFx} ${isBossUlt ? 'is-ult-flash' : ''}`} aria-hidden="true">
      {/* Screen tint aura matching skill element */}
      <div className={`bv-screen-wash is-${activeFx}`} />

      {/* Universal 16-spark radial explosion on player hits */}
      {!isBossFx && (
        <div className={`bv-radial-sparks is-${activeFx}`}>
          {RADIAL_16.map((deg, i) => (
            <span
              key={deg}
              style={
                {
                  '--ang': `${deg}deg`,
                  '--len': `${110 + (i % 3) * 38}px`,
                  '--sd': `${(i % 4) * 0.03}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* 1. KIẾM ÁNH SÁNG — Twin luminous crescent slashes + star flare */}
      {activeFx === 'slash' && (
        <div className="bv-scene">
          <div className="bv-flare is-cyan" />
          <svg viewBox="0 0 460 320" className="bv-svg-wide">
            <defs>
              <linearGradient id="bvSlashG1" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
                <stop offset="45%" stopColor="#38bdf8" stopOpacity="1" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
              </linearGradient>
              <linearGradient id="bvSlashG2" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fde047" stopOpacity="0" />
                <stop offset="50%" stopColor="#7dd3fc" stopOpacity="1" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path className="bv-crescent c0" d="M24 274 Q210 100 436 28 Q232 146 38 290 Z" fill="url(#bvSlashG1)" />
            <path className="bv-crescent c1" d="M40 34 Q238 148 424 282 Q216 176 26 52 Z" fill="url(#bvSlashG2)" />
            <path className="bv-crescent c2" d="M18 164 Q230 112 444 156 Q230 144 18 176 Z" fill="#f0f9ff" opacity="0.92" />
          </svg>
          <div className="bv-ground-ring is-cyan" />
          <div className="bv-ground-ring is-cyan is-d2" />
        </div>
      )}

      {/* 2. KIẾM VŨ ANH ĐÀO — Swirling sakura vortex + rose-gold blade */}
      {activeFx === 'sakura' && (
        <div className="bv-scene">
          <div className="bv-flare is-pink" />
          <svg viewBox="0 0 460 320" className="bv-svg-wide">
            <defs>
              <linearGradient id="bvSakuraArc" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#ec4899" stopOpacity="0.1" />
                <stop offset="55%" stopColor="#f472b6" stopOpacity="1" />
                <stop offset="100%" stopColor="#fff1f2" stopOpacity="1" />
              </linearGradient>
            </defs>
            <ellipse className="bv-orbit-ribbon r0" cx="230" cy="160" rx="176" ry="52" fill="none" stroke="url(#bvSakuraArc)" strokeWidth="14" strokeLinecap="round" transform="rotate(-18 230 160)" />
            <ellipse className="bv-orbit-ribbon r1" cx="230" cy="160" rx="158" ry="44" fill="none" stroke="#fbcfe8" strokeWidth="7" strokeLinecap="round" transform="rotate(14 230 160)" />
          </svg>
          <div className="bv-petals">
            {PETAL_COUNT.map((i) => (
              <span
                key={i}
                style={
                  {
                    '--px': `${(i - 7.5) * 28}px`,
                    '--py': `${-150 - (i % 4) * 32}px`,
                    '--pd': `${(i % 6) * 0.06}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <div className="bv-ground-ring is-pink" />
        </div>
      )}

      {/* 3. BĂNG TIỄN HÀN NGUYỆT — Converging crystalline icicles + aurora ring */}
      {activeFx === 'ice' && (
        <div className="bv-scene">
          <div className="bv-flare is-ice" />
          <svg viewBox="0 0 420 320" className="bv-svg-wide">
            <defs>
              <linearGradient id="bvIceG" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0284c7" stopOpacity="0.15" />
                <stop offset="68%" stopColor="#67e8f9" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
              </linearGradient>
            </defs>
            <polygon className="bv-ice-spear s0" points="8,76 168,144 152,162" fill="url(#bvIceG)" stroke="#ecfeff" strokeWidth="2" />
            <polygon className="bv-ice-spear s1" points="412,76 252,144 268,162" fill="url(#bvIceG)" stroke="#ecfeff" strokeWidth="2" />
            <polygon className="bv-ice-spear s2" points="22,236 174,174 162,154" fill="url(#bvIceG)" stroke="#ecfeff" strokeWidth="2" />
            <polygon className="bv-ice-spear s3" points="398,236 246,174 258,154" fill="url(#bvIceG)" stroke="#ecfeff" strokeWidth="2" />
            <polygon className="bv-ice-spear s4" points="210,8 224,132 196,132" fill="url(#bvIceG)" stroke="#ecfeff" strokeWidth="2" />
          </svg>
          <div className="bv-frost-crystal" />
          <div className="bv-ground-ring is-ice" />
          <div className="bv-ground-ring is-ice is-d2" />
        </div>
      )}

      {/* 4. KHIÊN NGỌC BÍCH — Luminous emerald-gold dome + rising heal motes */}
      {activeFx === 'shield' && (
        <div className="bv-scene">
          <div className="bv-jade-dome" />
          <div className="bv-jade-ring" />
          <div className="bv-embers is-heal">
            {EMBER_COUNT.map((i) => (
              <span
                key={i}
                style={
                  {
                    '--ex': `${(i - 5.5) * 26}px`,
                    '--ed': `${(i % 5) * 0.07}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* 5. LÔI ĐÌNH THIÊN PHẠT — Tempest clouds + dual glowing lightning bolts */}
      {activeFx === 'thunder' && (
        <div className="bv-scene">
          <div className="bv-storm-top" />
          <div className="bv-bolt-flash" />
          <svg viewBox="0 0 460 360" className="bv-svg-tall">
            <defs>
              <filter id="bvGlowThunder">
                <feGaussianBlur stdDeviation="5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g filter="url(#bvGlowThunder)">
              <path pathLength="1" className="bv-bolt-path b0" d="M230 -8 L194 92 L248 108 L178 228 L226 242 L158 358" fill="none" stroke="#c084fc" strokeWidth="18" strokeLinejoin="round" />
              <path pathLength="1" className="bv-bolt-path b0" d="M230 -8 L194 92 L248 108 L178 228 L226 242 L158 358" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinejoin="round" />
              <path pathLength="1" className="bv-bolt-path b1" d="M108 -6 L146 98 L106 118 L172 232" fill="none" stroke="#fde047" strokeWidth="6" strokeLinejoin="round" />
              <path pathLength="1" className="bv-bolt-path b2" d="M352 -6 L306 102 L346 126 L272 248" fill="none" stroke="#7dd3fc" strokeWidth="6" strokeLinejoin="round" />
            </g>
          </svg>
          <div className="bv-plasma-pillar" />
          <div className="bv-ground-ring is-purple" />
          <div className="bv-ground-ring is-gold is-d2" />
        </div>
      )}

      {/* 6. HỎA LONG TRẢM — Erupting 3-layer magma column + vortex rings + embers */}
      {activeFx === 'dragon' && (
        <div className="bv-scene">
          <div className="bv-flare is-fire" />
          <div className="bv-magma-pillar" />
          <div className="bv-magma-pillar is-core" />
          <div className="bv-vortex-ring v0" />
          <div className="bv-vortex-ring v1" />
          <div className="bv-vortex-ring v2" />
          <div className="bv-embers is-fire">
            {EMBER_COUNT.map((i) => (
              <span
                key={i}
                style={
                  {
                    '--ex': `${(i - 5.5) * 30}px`,
                    '--ed': `${(i % 5) * 0.05}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* 7. SAO BĂNG CỬU THIÊN — 6 rainbow-gold blazing meteors + starbursts */}
      {activeFx === 'starfall' && (
        <div className="bv-scene">
          <div className="bv-cosmos-dim" />
          <div className="bv-meteors">
            {METEOR_COUNT.map((i) => (
              <div
                key={i}
                className="bv-meteor"
                style={
                  {
                    '--mx': `${14 + i * 14}%`,
                    '--md': `${i * 0.09}s`,
                    '--mc': i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#a855f7' : '#38bdf8',
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <div className="bv-flare is-indigo" />
          <div className="bv-ground-ring is-gold" />
          <div className="bv-ground-ring is-purple is-d2" />
        </div>
      )}

      {/* 8. PHƯỢNG HOÀNG TÁI SINH — Radiant sun + flapping twin wings + feathers */}
      {activeFx === 'phoenix' && (
        <div className="bv-scene">
          <div className="bv-flare is-gold" />
          <svg viewBox="0 0 500 300" className="bv-svg-wide">
            <defs>
              <linearGradient id="bvPhxL" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ec4899" />
                <stop offset="50%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#fffbeb" />
              </linearGradient>
              <linearGradient id="bvPhxR" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ec4899" />
                <stop offset="50%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#fffbeb" />
              </linearGradient>
            </defs>
            <path className="bv-phx-wing is-l" d="M250 184 Q164 84 12 24 Q74 114 134 140 Q60 148 24 196 Q138 192 250 220 Z" fill="url(#bvPhxL)" stroke="#fef08a" strokeWidth="3.5" />
            <path className="bv-phx-wing is-r" d="M250 184 Q336 84 488 24 Q426 114 366 140 Q440 148 476 196 Q362 192 250 220 Z" fill="url(#bvPhxR)" stroke="#fef08a" strokeWidth="3.5" />
            <circle cx="250" cy="176" r="28" fill="#ffffff" opacity="0.94" />
          </svg>
          <div className="bv-feathers">
            {FEATHER_COUNT.map((i) => (
              <span
                key={i}
                style={
                  {
                    '--ex': `${(i - 4.5) * 38}px`,
                    '--ed': `${(i % 5) * 0.06}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <div className="bv-ground-ring is-pink" />
          <div className="bv-ground-ring is-gold is-d2" />
        </div>
      )}

      {/* === BOSS COUNTER-SKILLS & ULTIMATE ATTACKS === */}
      {isBossFx && (
        <div className={`bv-boss-fx is-${activeFx}`}>
          <div className={`bv-danger-edge ${isBossUlt ? 'is-ult' : ''}`} />
          {isBossUlt && <div className="bv-ult-banner-glow" />}

          {(activeFx === 'boss-water' || activeFx === 'boss-water-ult') && (
            <>
              <div className={`bv-boss-wave is-water ${isBossUlt ? 'is-ult' : ''}`} />
              <div className="bv-ground-ring is-ice" />
              {isBossUlt && (
                <div className="bv-boss-spikes">
                  <span /><span /><span /><span /><span />
                </div>
              )}
            </>
          )}

          {(activeFx === 'boss-fire' || activeFx === 'boss-fire-ult') && (
            <>
              <div className={`bv-boss-fireball ${isBossUlt ? 'is-ult' : ''}`} />
              {isBossUlt && (
                <div className="bv-meteors is-boss">
                  {METEOR_COUNT.slice(0, 5).map((i) => (
                    <div
                      key={i}
                      className="bv-meteor"
                      style={
                        {
                          '--mx': `${16 + i * 16}%`,
                          '--md': `${i * 0.08}s`,
                          '--mc': '#ef4444',
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              )}
              <div className="bv-ground-ring is-crimson" />
            </>
          )}

          {(activeFx === 'boss-thunder' || activeFx === 'boss-thunder-ult') && (
            <>
              <div className="bv-storm-top" />
              <div className="bv-boss-orb is-purple" />
              {isBossUlt && <div className="bv-boss-laser is-purple" />}
              <div className="bv-ground-ring is-purple" />
            </>
          )}

          {(activeFx === 'boss-shadow' || activeFx === 'boss-shadow-ult') && (
            <>
              <svg viewBox="0 0 420 300" className="bv-svg-wide">
                <path pathLength="1" className="bv-claw-slash s0" d="M68 26 Q158 140 248 272" fill="none" stroke="#ef4444" strokeWidth="20" strokeLinecap="round" />
                <path pathLength="1" className="bv-claw-slash s0" d="M68 26 Q158 140 248 272" fill="none" stroke="#fef2f2" strokeWidth="6" strokeLinecap="round" />
                <path pathLength="1" className="bv-claw-slash s1" d="M142 18 Q216 132 294 260" fill="none" stroke="#dc2626" strokeWidth="18" strokeLinecap="round" />
                <path pathLength="1" className="bv-claw-slash s2" d="M214 24 Q282 128 344 248" fill="none" stroke="#991b1b" strokeWidth="16" strokeLinecap="round" />
              </svg>
              {isBossUlt && <div className="bv-boss-laser is-shadow" />}
              <div className="bv-ground-ring is-crimson" />
            </>
          )}
        </div>
      )}
    </div>
  );
}
