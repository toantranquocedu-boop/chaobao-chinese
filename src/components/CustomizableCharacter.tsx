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

const SUMMER_IDS = new Set([
  'hat-summer-straw',
  'outfit-summer-aloha',
  'bottom-summer-shorts',
  'acc-summer-shades',
]);

const ASTRO_IDS = new Set([
  'hat-special-astro',
]);

export interface Full3DOutfitSet {
  id: string;
  name: string;
  hanzi: string;
  src: string;
  matchIds: string[];
  defaultEquip: Partial<EquippedCostume>;
}

export const FULL_3D_OUTFIT_SETS: Full3DOutfitSet[] = [
  {
    id: 'default',
    name: 'Xanh Ngọc Cổ Điển',
    hanzi: '经典蓝',
    src: '/shop/boy-3d-default.jpg',
    matchIds: [],
    defaultEquip: {},
  },
  {
    id: 'tet',
    name: 'Lễ Hội Tết Đỏ',
    hanzi: '春节红装',
    src: '/shop/boy-3d-tet.jpg',
    matchIds: Array.from(TET_IDS),
    defaultEquip: { outfit: 'outfit-tet-tang' },
  },
  {
    id: 'midautumn',
    name: 'Trung Thu Hán Phục',
    hanzi: '中秋汉服',
    src: '/shop/boy-3d-hanfu.jpg',
    matchIds: Array.from(HANFU_IDS),
    defaultEquip: { outfit: 'outfit-midautumn-hanfu' },
  },
  {
    id: 'summer',
    name: 'Mùa Hè Biển Xanh',
    hanzi: '夏日海滩',
    src: '/shop/boy-3d-summer.jpg',
    matchIds: Array.from(SUMMER_IDS),
    defaultEquip: { outfit: 'outfit-summer-aloha' },
  },
  {
    id: 'imperial',
    name: 'Hoàng Tử Long Bào',
    hanzi: '皇子龙袍',
    src: '/shop/boy-3d-imperial.jpg',
    matchIds: Array.from(IMPERIAL_IDS),
    defaultEquip: { outfit: 'outfit-dragon-robe' },
  },
  {
    id: 'astro',
    name: 'Phi Hành Gia Nhí',
    hanzi: '小小宇航员',
    src: '/shop/boy-3d-astro.jpg',
    matchIds: Array.from(ASTRO_IDS),
    defaultEquip: { hat: 'hat-special-astro' },
  },
];

/**
 * Selects the matching FULL 3D Pixar / Pop Mart studio figurine portrait based on
 * the child's currently equipped costume pieces — 100% head-to-toe real 3D render.
 */
export function getCharacter3DPortrait(equipped: EquippedCostume): {
  src: string;
  label: string;
} {
  const values = [equipped.hat, equipped.outfit, equipped.bottom, equipped.accessory].filter(
    Boolean
  ) as string[];

  const scored: Array<{ src: string; label: string; score: number }> = [
    {
      src: '/shop/boy-3d-imperial.jpg',
      label: 'Tạo hình 3D Hoàng Tử Long Bào — Vương Miện Long Ngọc & Sáo Ngọc Bích',
      score: values.filter((id) => IMPERIAL_IDS.has(id)).length,
    },
    {
      src: '/shop/boy-3d-tet.jpg',
      label: 'Tạo hình 3D Lễ Hội Tết — Mũ Đầu Lân & Đường Trang Đỏ',
      score: values.filter((id) => TET_IDS.has(id)).length,
    },
    {
      src: '/shop/boy-3d-hanfu.jpg',
      label: 'Tạo hình 3D Trung Thu — Mũ Công Tử, Hán Phục & Đèn Lồng',
      score: values.filter((id) => HANFU_IDS.has(id)).length,
    },
    {
      src: '/shop/boy-3d-summer.jpg',
      label: 'Tạo hình 3D Mùa Hè Biển Xanh — Mũ Cói, Áo Hoa & Giày Trắng',
      score: values.filter((id) => SUMMER_IDS.has(id)).length,
    },
    {
      src: '/shop/boy-3d-astro.jpg',
      label: 'Tạo hình 3D Phi Hành Gia Nhí — Giáp Trắng & Ủng Mặt Trăng',
      score: values.filter((id) => ASTRO_IDS.has(id)).length,
    },
  ];

  scored.sort((a, b) => b.score - a.score);
  if (scored[0].score > 0) {
    return { src: scored[0].src, label: scored[0].label };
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
export function CustomizableCharacter({
  equipped,
  size = 180,
  className = '',
  fullBleed = false,
}: CustomizableCharacterProps) {
  const portrait = getCharacter3DPortrait(equipped);
  const isAvatar = !fullBleed && size <= 72;

  if (fullBleed) {
    return (
      <img
        src={portrait.src}
        alt={portrait.label}
        className={`chao-3d-fullbleed ${className}`.trim()}
        referrerPolicy="no-referrer"
      />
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
