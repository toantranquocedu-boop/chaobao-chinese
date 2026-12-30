export type MascotMood = 'idle' | 'happy' | 'cheer' | 'thinking' | 'encourage';

interface ChaoMascotProps {
  size?: number;
  mood?: MascotMood;
  className?: string;
}

/**
 * ChaoBao (超宝) — Friendly panda-scholar mascot inspired by SuperChinese's CHAO.
 */
export function ChaoMascot({ size = 76, mood = 'idle', className = '' }: ChaoMascotProps) {
  const isHappy = mood === 'happy' || mood === 'cheer';
  const isThinking = mood === 'thinking';
  const animClass = mood === 'cheer' ? 'mascot-cheer' : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label="Linh vật ChaoBao"
      className={`${animClass} ${className}`.trim()}
      style={{ flexShrink: 0 }}
    >
      {/* Ears */}
      <circle cx="28" cy="28" r="15" fill="#10243E" />
      <circle cx="28" cy="28" r="7" fill="#4BA0FF" opacity="0.55" />
      <circle cx="92" cy="28" r="15" fill="#10243E" />
      <circle cx="92" cy="28" r="7" fill="#4BA0FF" opacity="0.55" />

      {/* SuperChinese-style scholar cap badge / tuft */}
      <path d="M48 16 C56 6 66 6 73 16" stroke="#FFB020" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="12" r="5" fill="#FFB020" />

      {/* Blue Hoodie / Head Rim */}
      <ellipse cx="60" cy="68" rx="44" ry="40" fill="#1B7CFF" />
      <ellipse cx="60" cy="71" rx="38" ry="34" fill="#FFFFFF" />

      {/* Eye patches */}
      <ellipse cx="42" cy="62" rx="12.5" ry="11" transform="rotate(-12 42 62)" fill="#10243E" />
      <ellipse cx="78" cy="62" rx="12.5" ry="11" transform="rotate(12 78 62)" fill="#10243E" />

      {/* Eyes */}
      {isHappy ? (
        <>
          <path d="M35 63 Q42 54 49 63" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <path d="M71 63 Q78 54 85 63" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="43" cy="61" r="5.2" fill="#FFFFFF" />
          <circle cx="44.5" cy="60" r="2.2" fill="#10243E" />
          <circle cx="77" cy="61" r="5.2" fill="#FFFFFF" />
          <circle cx="78.5" cy="60" r="2.2" fill="#10243E" />
        </>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="32" cy="76" rx="7" ry="4.5" fill="#FF9494" opacity="0.55" />
      <ellipse cx="88" cy="76" rx="7" ry="4.5" fill="#FF9494" opacity="0.55" />

      {/* Nose */}
      <ellipse cx="60" cy="72" rx="5.5" ry="3.8" fill="#10243E" />

      {/* Mouth */}
      {mood === 'cheer' ? (
        <path d="M49 80 Q60 95 71 80 Z" fill="#F04438" stroke="#10243E" strokeWidth="2.4" strokeLinejoin="round" />
      ) : mood === 'happy' ? (
        <path d="M50 79 Q60 89 70 79" stroke="#10243E" strokeWidth="3.2" strokeLinecap="round" />
      ) : isThinking ? (
        <path d="M53 83 Q60 80 67 83" stroke="#10243E" strokeWidth="3" strokeLinecap="round" />
      ) : mood === 'encourage' ? (
        <path d="M52 81 Q60 87 68 81" stroke="#10243E" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M52 79 Q60 86 68 79" stroke="#10243E" strokeWidth="3" strokeLinecap="round" />
      )}

      {/* Little sparkle badge when cheering */}
      {mood === 'cheer' && (
        <>
          <path d="M16 48 L19 41 L22 48 L29 51 L22 54 L19 61 L16 54 L9 51 Z" fill="#FFB020" />
          <path d="M102 45 L104.5 39 L107 45 L113 47.5 L107 50 L104.5 56 L102 50 L96 47.5 Z" fill="#16B364" />
        </>
      )}

      {/* Collar bow */}
      <rect x="44" y="101" width="32" height="10" rx="5" fill="#0C58C8" />
      <circle cx="60" cy="106" r="5" fill="#FFB020" />
    </svg>
  );
}
