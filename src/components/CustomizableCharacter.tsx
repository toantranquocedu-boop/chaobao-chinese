import type { EquippedCostume, WearableSlot } from '../types/learning';

export interface CustomizableCharacterProps {
  equipped: EquippedCostume;
  size?: number;
  className?: string;
  viewBoxOverride?: string;
  fullBleed?: boolean;
}

const TET_IDS = new Set([
  'hat-tet-lion',
  'outfit-tet-tang',
  'bottom-tet-silk',
  'acc-tet-hongbao',
]);

const HANFU_IDS = new Set([
  'hat-midautumn-bunny',
  'outfit-midautumn-hanfu',
  'bottom-midautumn-cloud',
  'acc-midautumn-lantern',
  'acc-special-lotus',
]);

const IMPERIAL_IDS = new Set([
  'hat-prince-crown',
  'outfit-dragon-robe',
  'bottom-special-royal-shoes',
  'acc-jade-flute',
]);

/**
 * Selects the matching 3D Pixar / Pop Mart studio figurine portrait based on
 * the child's currently equipped festival costume pieces.
 */
export function getCharacter3DPortrait(equipped: EquippedCostume): {
  src: string;
  label: string;
} {
  const values = [equipped.hat, equipped.outfit, equipped.bottom, equipped.accessory].filter(
    Boolean
  ) as string[];

  const imperialScore = values.filter((id) => IMPERIAL_IDS.has(id)).length;
  const tetScore = values.filter((id) => TET_IDS.has(id)).length;
  const hanfuScore = values.filter((id) => HANFU_IDS.has(id)).length;

  if (imperialScore > 0 && imperialScore >= tetScore && imperialScore >= hanfuScore) {
    return {
      src: '/shop/boy-3d-imperial.jpg',
      label: 'Tạo hình 3D Hoàng Tử Long Bào — Vương Miện Long Ngọc & Sáo Ngọc Bích',
    };
  }
  if (tetScore > 0 && tetScore >= hanfuScore) {
    return {
      src: '/shop/boy-3d-tet.jpg',
      label: 'Tạo hình 3D Lễ Hội Tết — Mũ Đầu Lân & Đường Trang Đỏ',
    };
  }
  if (hanfuScore > 0) {
    return {
      src: '/shop/boy-3d-hanfu.jpg',
      label: 'Tạo hình 3D Trung Thu — Mũ Công Tử, Hán Phục & Đèn Lồng',
    };
  }
  return {
    src: '/shop/boy-3d-default.jpg',
    label: 'Tạo hình 3D ChaoBao — Áo Gấm Xanh & Mũ Len Tuyết',
  };
}

/**
 * Studio-rendered 3D Pixar / Pop Mart figurine component used across the header,
 * learning path, mock exam certificates, gift cards, and imperial wardrobe stage.
 */
const FEET_OVERLAY_MAP: Record<string, string> = {
  'bottom-winter-boots': '/shop/overlays/feet-bottom-winter-boots.webp',
};

export function CustomizableCharacter({
  equipped,
  size = 180,
  className = '',
  fullBleed = false,
}: CustomizableCharacterProps) {
  const portrait = getCharacter3DPortrait(equipped);
  const feetOverlay = equipped.bottom ? FEET_OVERLAY_MAP[equipped.bottom] : undefined;
  const isAvatar = !fullBleed && size <= 72;

  if (fullBleed) {
    return (
      <span style={{ position: 'relative', display: 'block', width: '100%', height: '100%' }}>
        <img
          src={portrait.src}
          alt={portrait.label}
          className={`chao-3d-fullbleed ${className}`.trim()}
          referrerPolicy="no-referrer"
        />
        {feetOverlay && (
          <img
            src={feetOverlay}
            alt=""
            aria-hidden="true"
            className="chao-3d-fullbleed chao-3d-overlay"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}
            referrerPolicy="no-referrer"
          />
        )}
      </span>
    );
  }

  return (
    <span
      className={`chao-3d-frame ${isAvatar ? 'is-avatar' : 'is-portrait'} ${className}`.trim()}
      style={{
        width: size,
        height: isAvatar ? size : Math.round(size * 1.28),
      }}
      role="img"
      aria-label={portrait.label}
    >
      <img
        src={portrait.src}
        alt=""
        aria-hidden="true"
        className="chao-3d-img"
        style={{
          objectPosition: isAvatar ? '50% 24%' : '50% 42%',
          transform: isAvatar ? 'scale(1.22)' : 'scale(1)',
        }}
        referrerPolicy="no-referrer"
      />
      {!isAvatar && feetOverlay && (
        <img
          src={feetOverlay}
          alt=""
          aria-hidden="true"
          className="chao-3d-img"
          style={{
            position: 'absolute',
            inset: 0,
            objectPosition: '50% 42%',
            pointerEvents: 'none',
            zIndex: 2,
          }}
          referrerPolicy="no-referrer"
        />
      )}
    </span>
  );
}

const VALID_ITEM_IMAGE_IDS = new Set([
  'hat-winter-beanie',
  'outfit-winter-sweater',
  'bottom-winter-boots',
  'acc-winter-scarf',
  'hat-tet-lion',
  'outfit-tet-tang',
  'bottom-tet-silk',
  'acc-tet-hongbao',
  'hat-midautumn-bunny',
  'outfit-midautumn-hanfu',
  'bottom-midautumn-cloud',
  'acc-midautumn-lantern',
  'hat-summer-straw',
  'outfit-summer-aloha',
  'bottom-summer-shorts',
  'acc-summer-shades',
  'hat-special-santa',
  'hat-special-crown',
  'outfit-special-hero',
  'acc-special-wand',
  'hat-special-astro',
  'hat-special-chef',
  'outfit-special-jade-royal',
  'outfit-special-kungfu',
  'bottom-special-cloud-boots',
  'bottom-special-royal-shoes',
  'acc-special-wings',
  'acc-special-lotus',
  'hat-prince-crown',
  'outfit-dragon-robe',
  'acc-jade-flute',
]);

export function getWearable3DImage(itemId: string): string {
  if (VALID_ITEM_IMAGE_IDS.has(itemId)) {
    return `/shop/items/${itemId}.jpg`;
  }
  return '/shop/items/hat-winter-beanie.jpg';
}

/**
 * Crisp studio-lit 3D collectible product photograph for each wearable item
 * in the Imperial Wardrobe, Shop Boutique, and puzzle piece previews.
 */
export function WearablePreviewIcon({
  itemId,
  size = 96,
}: {
  itemId: string;
  size?: number;
  slot?: WearableSlot;
}) {
  const src = getWearable3DImage(itemId);
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className="wardrobe-3d-item-img"
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}
