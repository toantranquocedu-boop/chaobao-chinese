import type { EquippedCostume } from '../types/learning';

interface CustomizableCharacterProps {
  equipped: EquippedCostume;
  size?: number;
  className?: string;
}

/**
 * Interactive layered SVG Base Character ("1 nhân vật ban đầu") that equips
 * seasonal hats, outfits, bottoms/shoes, and festival accessories cleanly.
 */
export function CustomizableCharacter({
  equipped,
  size = 180,
  className = '',
}: CustomizableCharacterProps) {
  const { hat, outfit, bottom, accessory } = equipped;

  return (
    <svg
      width={size}
      height={Math.round(size * 1.18)}
      viewBox="0 0 180 212"
      fill="none"
      className={className}
      role="img"
      aria-label="Nhân vật của bé"
    >
      {/* Ground spotlight shadow */}
      <ellipse cx="90" cy="198" rx="46" ry="9" fill="#0B1418" opacity="0.6" />

      {/* Back cape for Superhero Dragon Outfit */}
      {outfit === 'outfit-special-hero' && (
        <path
          d="M52 108L34 178C56 186 124 186 146 178L128 108H52Z"
          fill="#7C3AED"
          stroke="#C4B5FD"
          strokeWidth="2.5"
        />
      )}

      {/* === LEGS & BOTTOM SLOT === */}
      {bottom === 'bottom-winter-boots' ? (
        <g>
          <rect x="64" y="148" width="21" height="30" rx="9" fill="#1D4ED8" />
          <rect x="95" y="148" width="21" height="30" rx="9" fill="#1D4ED8" />
          <rect x="59" y="170" width="28" height="20" rx="8" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2.5" />
          <rect x="93" y="170" width="28" height="20" rx="8" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2.5" />
          <rect x="61" y="170" width="24" height="5" rx="2.5" fill="#F8FAFC" />
          <rect x="95" y="170" width="24" height="5" rx="2.5" fill="#F8FAFC" />
        </g>
      ) : bottom === 'bottom-tet-silk' ? (
        <g>
          <rect x="64" y="148" width="21" height="30" rx="9" fill="#1E293B" />
          <rect x="95" y="148" width="21" height="30" rx="9" fill="#1E293B" />
          <rect x="60" y="173" width="27" height="17" rx="8" fill="#DC2626" stroke="#FBBF24" strokeWidth="2" />
          <rect x="93" y="173" width="27" height="17" rx="8" fill="#DC2626" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="74" cy="181" r="3" fill="#FDE047" />
          <circle cx="106" cy="181" r="3" fill="#FDE047" />
        </g>
      ) : bottom === 'bottom-midautumn-cloud' ? (
        <g>
          <rect x="64" y="148" width="21" height="30" rx="9" fill="#4338CA" />
          <rect x="95" y="148" width="21" height="30" rx="9" fill="#4338CA" />
          <rect x="59" y="173" width="28" height="17" rx="8.5" fill="#E0E7FF" stroke="#818CF8" strokeWidth="2" />
          <rect x="93" y="173" width="28" height="17" rx="8.5" fill="#E0E7FF" stroke="#818CF8" strokeWidth="2" />
        </g>
      ) : bottom === 'bottom-summer-shorts' ? (
        <g>
          <rect x="63" y="146" width="22" height="18" rx="7" fill="#0EA5E9" />
          <rect x="95" y="146" width="22" height="18" rx="7" fill="#0EA5E9" />
          <rect x="67" y="162" width="14" height="18" rx="6" fill="#FFD7B5" />
          <rect x="99" y="162" width="14" height="18" rx="6" fill="#FFD7B5" />
          <rect x="62" y="178" width="24" height="11" rx="5.5" fill="#F97316" />
          <rect x="94" y="178" width="24" height="11" rx="5.5" fill="#F97316" />
        </g>
      ) : (
        /* Default starter pants & sneakers */
        <g>
          <rect x="65" y="148" width="20" height="29" rx="9" fill="#334E5E" />
          <rect x="95" y="148" width="20" height="29" rx="9" fill="#334E5E" />
          <rect x="61" y="174" width="26" height="16" rx="8" fill="#526D7C" />
          <rect x="93" y="174" width="26" height="16" rx="8" fill="#526D7C" />
        </g>
      )}

      {/* === ARMS === */}
      <path d="M56 112L38 138" stroke="#FFD7B5" strokeWidth="14" strokeLinecap="round" />
      <path d="M124 112L142 138" stroke="#FFD7B5" strokeWidth="14" strokeLinecap="round" />

      {/* === TORSO & OUTFIT SLOT === */}
      {outfit === 'outfit-winter-sweater' ? (
        <g>
          <path d="M54 112C54 101 66 96 90 96C114 96 126 101 126 112L129 152C129 157 124 160 118 160H62C56 160 51 157 51 152L54 112Z" fill="#E11D48" />
          <path d="M56 112L40 135" stroke="#E11D48" strokeWidth="15" strokeLinecap="round" />
          <path d="M124 112L140 135" stroke="#E11D48" strokeWidth="15" strokeLinecap="round" />
          {/* White snowflake pattern */}
          <path d="M90 114V142M76 128H104M80 118L100 138M100 118L80 138" stroke="#FFE4E6" strokeWidth="3" strokeLinecap="round" />
          <rect x="52" y="150" width="76" height="8" rx="4" fill="#F8FAFC" />
        </g>
      ) : outfit === 'outfit-tet-tang' ? (
        <g>
          <path d="M54 112C54 101 66 96 90 96C114 96 126 101 126 112L129 153C129 158 124 161 118 161H62C56 161 51 158 51 153L54 112Z" fill="#DC2626" />
          <path d="M56 112L40 135" stroke="#DC2626" strokeWidth="15" strokeLinecap="round" />
          <path d="M124 112L140 135" stroke="#DC2626" strokeWidth="15" strokeLinecap="round" />
          {/* Gold Mandarin collar & frog buttons */}
          <rect x="74" y="96" width="32" height="9" rx="4" fill="#FBBF24" />
          <line x1="90" y1="105" x2="90" y2="158" stroke="#FDE047" strokeWidth="2.5" />
          <rect x="82" y="114" width="16" height="4" rx="2" fill="#FDE047" />
          <rect x="82" y="128" width="16" height="4" rx="2" fill="#FDE047" />
          <rect x="82" y="142" width="16" height="4" rx="2" fill="#FDE047" />
        </g>
      ) : outfit === 'outfit-midautumn-hanfu' ? (
        <g>
          <path d="M54 112C54 101 66 96 90 96C114 96 126 101 126 112L132 155C132 159 127 162 121 162H59C53 162 48 159 48 155L54 112Z" fill="#4F46E5" />
          <path d="M56 112L38 136" stroke="#6366F1" strokeWidth="16" strokeLinecap="round" />
          <path d="M124 112L142 136" stroke="#6366F1" strokeWidth="16" strokeLinecap="round" />
          {/* Crossed Hanfu lapel & moon sash */}
          <path d="M68 100L106 132" stroke="#C7D2FE" strokeWidth="5" strokeLinecap="round" />
          <path d="M112 100L74 132" stroke="#A5B4FC" strokeWidth="5" strokeLinecap="round" />
          <rect x="53" y="135" width="74" height="9" rx="4.5" fill="#FBBF24" />
          <circle cx="90" cy="139.5" r="5" fill="#FEF08A" />
        </g>
      ) : outfit === 'outfit-summer-aloha' ? (
        <g>
          <path d="M54 112C54 101 66 96 90 96C114 96 126 101 126 112L128 152C128 157 123 160 117 160H63C57 160 52 157 52 152L54 112Z" fill="#14B8A6" />
          <circle cx="72" cy="122" r="6" fill="#FDE047" />
          <circle cx="107" cy="134" r="7" fill="#FB7185" />
          <circle cx="78" cy="146" r="5" fill="#99F6E4" />
          <path d="M74 99L90 114L106 99" fill="#CCFBF1" />
        </g>
      ) : outfit === 'outfit-special-hero' ? (
        <g>
          <path d="M54 112C54 101 66 96 90 96C114 96 126 101 126 112L128 153C128 158 123 160 117 160H63C57 160 52 158 52 153L54 112Z" fill="#5B21B6" />
          <path d="M56 112L40 135" stroke="#6D28D9" strokeWidth="15" strokeLinecap="round" />
          <path d="M124 112L140 135" stroke="#6D28D9" strokeWidth="15" strokeLinecap="round" />
          {/* Golden star emblem */}
          <polygon
            points="90,113 94,123 105,123 96,130 99,140 90,134 81,140 84,130 75,123 86,123"
            fill="#FFC800"
          />
          <rect x="53" y="146" width="74" height="7" rx="3.5" fill="#FFC800" />
        </g>
      ) : (
        /* Default starter ChaoBao tee */
        <g>
          <path d="M54 112C54 101 66 96 90 96C114 96 126 101 126 112L128 152C128 157 123 160 117 160H63C57 160 52 157 52 152L54 112Z" fill="#2A8FD8" />
          <circle cx="90" cy="128" r="11" fill="#49C0F8" opacity="0.45" />
          <path d="M84 128L89 133L97 123" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* === HEAD & BASE CHARACTER FACE === */}
      {/* Ears */}
      <circle cx="51" cy="68" r="9" fill="#FFCCA3" />
      <circle cx="129" cy="68" r="9" fill="#FFCCA3" />
      {/* Face oval */}
      <circle cx="90" cy="66" r="38" fill="#FFD7B5" />
      {/* Friendly dark hair tuft */}
      <path
        d="M53 60C53 36 70 25 90 25C110 25 127 36 127 60C119 49 107 43 90 44C74 44 61 50 53 60Z"
        fill="#23323B"
      />
      {/* Expressive eyes */}
      <circle cx="76" cy="68" r="5" fill="#18242A" />
      <circle cx="104" cy="68" r="5" fill="#18242A" />
      <circle cx="77.8" cy="66.2" r="1.8" fill="#FFFFFF" />
      <circle cx="105.8" cy="66.2" r="1.8" fill="#FFFFFF" />
      {/* Rosy cheeks */}
      <ellipse cx="66" cy="76" rx="5.5" ry="3.2" fill="#FF85B3" opacity="0.55" />
      <ellipse cx="114" cy="76" rx="5.5" ry="3.2" fill="#FF85B3" opacity="0.55" />
      {/* Cheerful smile */}
      <path d="M80 80C84 86 96 86 100 80" stroke="#18242A" strokeWidth="3.2" strokeLinecap="round" />

      {/* === ACCESSORY SLOT === */}
      {accessory === 'acc-winter-scarf' && (
        <g>
          <rect x="61" y="95" width="58" height="14" rx="7" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
          <path d="M104 106L114 134" stroke="#38BDF8" strokeWidth="13" strokeLinecap="round" />
          <path d="M104 106L114 134" stroke="#BAE6FD" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
        </g>
      )}
      {accessory === 'acc-tet-hongbao' && (
        <g transform="translate(130, 122) rotate(12)">
          <rect x="0" y="0" width="24" height="32" rx="5" fill="#EF4444" stroke="#FDE047" strokeWidth="2" />
          <path d="M0 9L12 16L24 9" stroke="#FDE047" strokeWidth="2" />
          <circle cx="12" cy="18" r="5" fill="#FDE047" />
        </g>
      )}
      {accessory === 'acc-midautumn-lantern' && (
        <g transform="translate(132, 118)">
          <line x1="12" y1="-10" x2="12" y2="2" stroke="#FDE047" strokeWidth="2.5" />
          <ellipse cx="12" cy="16" rx="14" ry="13" fill="#FB923C" stroke="#FEF08A" strokeWidth="2" />
          <rect x="6" y="2" width="12" height="4" rx="2" fill="#FACC15" />
          <rect x="6" y="27" width="12" height="4" rx="2" fill="#FACC15" />
          <line x1="12" y1="31" x2="12" y2="41" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {accessory === 'acc-summer-shades' && (
        <g>
          <rect x="62" y="61" width="24" height="14" rx="6" fill="#0F172A" stroke="#F97316" strokeWidth="2.5" />
          <rect x="94" y="61" width="24" height="14" rx="6" fill="#0F172A" stroke="#F97316" strokeWidth="2.5" />
          <line x1="86" y1="67" x2="94" y2="67" stroke="#F97316" strokeWidth="3" />
          <line x1="66" y1="66" x2="73" y2="66" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="98" y1="66" x2="105" y2="66" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {accessory === 'acc-special-wand' && (
        <g transform="translate(134, 102) rotate(16)">
          <line x1="10" y1="16" x2="10" y2="52" stroke="#F472B6" strokeWidth="4.5" strokeLinecap="round" />
          <polygon
            points="10,0 13,8 22,8 15,13 17,21 10,16 3,21 5,13 -2,8 7,8"
            fill="#FFC800"
            stroke="#FEF08A"
            strokeWidth="1.5"
          />
        </g>
      )}

      {/* === HAT SLOT === */}
      {hat === 'hat-winter-beanie' && (
        <g>
          <path d="M51 48C54 20 72 13 90 13C108 13 126 20 129 48H51Z" fill="#1CB0F6" />
          <rect x="48" y="42" width="84" height="13" rx="6.5" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="2" />
          <circle cx="90" cy="11" r="9" fill="#F8FAFC" stroke="#BAE6FD" strokeWidth="2" />
        </g>
      )}
      {hat === 'hat-special-santa' && (
        <g>
          <path d="M52 47C56 20 82 10 116 18C124 20 129 29 133 38L126 47H52Z" fill="#EF4444" />
          <rect x="48" y="42" width="84" height="13" rx="6.5" fill="#FFFFFF" />
          <circle cx="134" cy="36" r="8.5" fill="#FFFFFF" />
        </g>
      )}
      {hat === 'hat-tet-lion' && (
        <g>
          <path d="M49 48C52 16 70 10 90 10C110 10 128 16 131 48H49Z" fill="#DC2626" stroke="#FACC15" strokeWidth="2.5" />
          <circle cx="62" cy="19" r="9" fill="#FACC15" />
          <circle cx="118" cy="19" r="9" fill="#FACC15" />
          <circle cx="76" cy="32" r="6" fill="#FFFFFF" />
          <circle cx="104" cy="32" r="6" fill="#FFFFFF" />
          <circle cx="76" cy="32" r="3" fill="#111827" />
          <circle cx="104" cy="32" r="3" fill="#111827" />
          <circle cx="90" cy="16" r="6" fill="#FDE047" />
        </g>
      )}
      {hat === 'hat-midautumn-bunny' && (
        <g>
          <ellipse cx="72" cy="17" rx="9" ry="20" transform="rotate(-10 72 17)" fill="#F3E8FF" stroke="#A855F7" strokeWidth="2.5" />
          <ellipse cx="108" cy="17" rx="9" ry="20" transform="rotate(10 108 17)" fill="#F3E8FF" stroke="#A855F7" strokeWidth="2.5" />
          <ellipse cx="72" cy="19" rx="4.5" ry="12" transform="rotate(-10 72 19)" fill="#F472B6" />
          <ellipse cx="108" cy="19" rx="4.5" ry="12" transform="rotate(10 108 19)" fill="#F472B6" />
          <path d="M52 47C56 28 72 24 90 24C108 24 124 28 128 47H52Z" fill="#A855F7" />
        </g>
      )}
      {hat === 'hat-summer-straw' && (
        <g>
          <ellipse cx="90" cy="46" rx="52" ry="10" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <path d="M60 44C62 24 74 18 90 18C106 18 118 24 120 44H60Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <rect x="60" y="37" width="60" height="7" rx="3" fill="#0EA5E9" />
        </g>
      )}
      {hat === 'hat-special-crown' && (
        <g>
          <path
            d="M58 45L64 17L79 31L90 12L101 31L116 17L122 45H58Z"
            fill="#FFC800"
            stroke="#FEF08A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="90" cy="34" r="4.5" fill="#EF4444" />
          <circle cx="72" cy="36" r="3.5" fill="#49C0F8" />
          <circle cx="108" cy="36" r="3.5" fill="#58CC02" />
        </g>
      )}
    </svg>
  );
}

/**
 * Clean bespoke vector badge preview for individual wearable items & puzzle tiles.
 */
export function WearablePreviewIcon({ itemId, size = 56 }: { itemId: string; size?: number }) {
  const miniEquipped: EquippedCostume = {};
  if (itemId.startsWith('hat-')) miniEquipped.hat = itemId;
  else if (itemId.startsWith('outfit-')) miniEquipped.outfit = itemId;
  else if (itemId.startsWith('bottom-')) miniEquipped.bottom = itemId;
  else if (itemId.startsWith('acc-')) miniEquipped.accessory = itemId;

  return <CustomizableCharacter equipped={miniEquipped} size={size} />;
}
