import type { SeasonId, WearableSlot } from '../types/learning';

export interface WearableItem {
  id: string;
  name: string;
  hanzi: string;
  pinyin: string;
  slot: WearableSlot;
  seasonId: SeasonId | 'special';
  xpCost: number;
  rarity: 'R' | 'SR' | 'SSR';
  accent: string;
  description: string;
}

export interface SeasonPuzzlePiece {
  id: string;
  seasonId: SeasonId;
  order: number;
  title: string;
  hanzi: string;
  pinyin: string;
  wearableId: string;
  slot: WearableSlot;
  bgGradient: string;
}

export interface SeasonEventData {
  id: SeasonId;
  title: string;
  subtitle: string;
  hanzi: string;
  pinyin: string;
  bannerGradient: string;
  accentColor: string;
  daysLeftLabel: string;
  bonusXp: number;
  bonusCardId: string;
  pieces: SeasonPuzzlePiece[];
}

export const WEARABLE_ITEMS: WearableItem[] = [
  // WINTER / CHRISTMAS SET (Mùa Đông & Giáng Sinh)
  {
    id: 'hat-winter-beanie',
    name: 'Mũ Len Tuyết Xanh',
    hanzi: '毛线帽',
    pinyin: 'máoxiàn mào',
    slot: 'hat',
    seasonId: 'winter',
    xpCost: 45,
    rarity: 'R',
    accent: '#49C0F8',
    description: 'Mũ len quả bông ấm áp đi trượt tuyết cùng ChaoBao.',
  },
  {
    id: 'outfit-winter-sweater',
    name: 'Áo Len Bông Tuyết',
    hanzi: '雪花毛衣',
    pinyin: 'xuěhuā máoyī',
    slot: 'outfit',
    seasonId: 'winter',
    xpCost: 60,
    rarity: 'SR',
    accent: '#E11D48',
    description: 'Áo len đỏ họa tiết bông tuyết trắng cực nổi bật.',
  },
  {
    id: 'bottom-winter-boots',
    name: 'Quần Tuyết & Ủng Xanh',
    hanzi: '雪地靴',
    pinyin: 'xuědì xuē',
    slot: 'bottom',
    seasonId: 'winter',
    xpCost: 50,
    rarity: 'R',
    accent: '#1CB0F6',
    description: 'Quần trượt tuyết dày dặn kèm đôi ủng chống trượt.',
  },
  {
    id: 'acc-winter-scarf',
    name: 'Khăn Choàng Băng Giá',
    hanzi: '蓝围巾',
    pinyin: 'lán wéijīn',
    slot: 'accessory',
    seasonId: 'winter',
    xpCost: 55,
    rarity: 'SR',
    accent: '#38BDF8',
    description: 'Khăn choàng cổ xanh ngọc giống chú gấu Falstaff.',
  },

  // TET / LUNAR NEW YEAR SET (Tết Nguyên Đán · 春节)
  {
    id: 'hat-tet-lion',
    name: 'Mũ Đầu Lân May Mắn',
    hanzi: '舞狮帽',
    pinyin: 'wǔshī mào',
    slot: 'hat',
    seasonId: 'tet',
    xpCost: 75,
    rarity: 'SSR',
    accent: '#EF4444',
    description: 'Mũ múa lân đỏ vàng rực rỡ mang lại may mắn đầu năm.',
  },
  {
    id: 'outfit-tet-tang',
    name: 'Áo Đường Trang Đỏ',
    hanzi: '红唐装',
    pinyin: 'hóng tángzhuāng',
    slot: 'outfit',
    seasonId: 'tet',
    xpCost: 70,
    rarity: 'SR',
    accent: '#DC2626',
    description: 'Trang phục cổ truyền đỏ thắm cài khuy vàng ngày Tết.',
  },
  {
    id: 'bottom-tet-silk',
    name: 'Quần Lụa & Hài Gấm',
    hanzi: '绣花鞋',
    pinyin: 'xiùhuā xié',
    slot: 'bottom',
    seasonId: 'tet',
    xpCost: 55,
    rarity: 'R',
    accent: '#F59E0B',
    description: 'Quần lụa đen viền vàng cùng đôi hài gấm chúc Tết.',
  },
  {
    id: 'acc-tet-hongbao',
    name: 'Bao Lì Xì Chữ Phúc',
    hanzi: '大红包',
    pinyin: 'dà hóngbāo',
    slot: 'accessory',
    seasonId: 'tet',
    xpCost: 65,
    rarity: 'SR',
    accent: '#FBBF24',
    description: 'Cầm bao lì xì đỏ chót (红包) chúc mọi người năm mới vui vẻ!',
  },

  // MID-AUTUMN SET (Trung Thu · 中秋节)
  {
    id: 'hat-midautumn-bunny',
    name: 'Mũ Tai Thỏ Cung Trăng',
    hanzi: '玉兔帽',
    pinyin: 'yùtù mào',
    slot: 'hat',
    seasonId: 'midautumn',
    xpCost: 60,
    rarity: 'SR',
    accent: '#A855F7',
    description: 'Mũ tai thỏ ngọc dễ thương cho đêm hội trông trăng.',
  },
  {
    id: 'outfit-midautumn-hanfu',
    name: 'Áo Hán Phục Ánh Trăng',
    hanzi: '月亮汉服',
    pinyin: 'yuèliang hànfú',
    slot: 'outfit',
    seasonId: 'midautumn',
    xpCost: 80,
    rarity: 'SSR',
    accent: '#6366F1',
    description: 'Hán phục xanh tím lấp lánh ánh sao đêm Trung Thu.',
  },
  {
    id: 'bottom-midautumn-cloud',
    name: 'Quần Mây & Giày Trăng',
    hanzi: '云朵鞋',
    pinyin: 'yúnduǒ xié',
    slot: 'bottom',
    seasonId: 'midautumn',
    xpCost: 50,
    rarity: 'R',
    accent: '#818CF8',
    description: 'Bước đi nhẹ bẫng như trên mây rước đèn.',
  },
  {
    id: 'acc-midautumn-lantern',
    name: 'Đèn Lồng Sao Vàng',
    hanzi: '红灯笼',
    pinyin: 'hóng dēnglong',
    slot: 'accessory',
    seasonId: 'midautumn',
    xpCost: 65,
    rarity: 'SR',
    accent: '#FB923C',
    description: 'Chiếc đèn lồng lung linh tỏa sáng đêm rằm tháng Tám.',
  },

  // SUMMER BEACH SET (Mùa Hè Biển Xanh · 夏天)
  {
    id: 'hat-summer-straw',
    name: 'Mũ Cói Nắng Vàng',
    hanzi: '草帽',
    pinyin: 'cǎomào',
    slot: 'hat',
    seasonId: 'summer',
    xpCost: 45,
    rarity: 'R',
    accent: '#FACC15',
    description: 'Mũ cói rộng vành thắt ruy-băng xanh mát mẻ.',
  },
  {
    id: 'outfit-summer-aloha',
    name: 'Áo Sơ Mi Biển Xanh',
    hanzi: '花衬衫',
    pinyin: 'huā chènshān',
    slot: 'outfit',
    seasonId: 'summer',
    xpCost: 55,
    rarity: 'R',
    accent: '#14B8A6',
    description: 'Áo mùa hè họa tiết sóng biển năng động.',
  },
  {
    id: 'bottom-summer-shorts',
    name: 'Quần Short & Dép Biển',
    hanzi: '短裤',
    pinyin: 'duǎnkù',
    slot: 'bottom',
    seasonId: 'summer',
    xpCost: 40,
    rarity: 'R',
    accent: '#0EA5E9',
    description: 'Trang phục thoải mái chạy nhảy trên bãi cát.',
  },
  {
    id: 'acc-summer-shades',
    name: 'Kính Râm Siêu Ngầu',
    hanzi: '太阳镜',
    pinyin: 'tàiyángjìng',
    slot: 'accessory',
    seasonId: 'summer',
    xpCost: 50,
    rarity: 'SR',
    accent: '#F97316',
    description: 'Kính mát chống nắng cực sành điệu cho bé.',
  },

  // SPECIAL SHOP EXCLUSIVES (Chỉ có tại Gian Hàng Ảo)
  {
    id: 'hat-special-santa',
    name: 'Mũ Ông Già Noel',
    hanzi: '圣诞帽',
    pinyin: 'shèngdàn mào',
    slot: 'hat',
    seasonId: 'special',
    xpCost: 65,
    rarity: 'SR',
    accent: '#EF4444',
    description: 'Mũ Noel viền bông trắng phiên bản đặc biệt mùa đông.',
  },
  {
    id: 'hat-special-crown',
    name: 'Vương Miện Học Giả HSK',
    hanzi: '学霸皇冠',
    pinyin: 'xuébà huángguān',
    slot: 'hat',
    seasonId: 'special',
    xpCost: 110,
    rarity: 'SSR',
    accent: '#FFC800',
    description: 'Vương miện vàng dành riêng cho cao thủ tiếng Trung!',
  },
  {
    id: 'outfit-special-hero',
    name: 'Áo Choàng Siêu Nhân Rồng',
    hanzi: '神龙披风',
    pinyin: 'shénlóng pīfēng',
    slot: 'outfit',
    seasonId: 'special',
    xpCost: 120,
    rarity: 'SSR',
    accent: '#8B5CF6',
    description: 'Bộ trang phục siêu anh hùng có áo choàng bay cực oách.',
  },
  {
    id: 'acc-special-wand',
    name: 'Gậy Ngôi Sao Phép Thuật',
    hanzi: '星星魔法棒',
    pinyin: 'xīngxing mófǎbàng',
    slot: 'accessory',
    seasonId: 'special',
    xpCost: 90,
    rarity: 'SSR',
    accent: '#F472B6',
    description: 'Cây gậy ngôi sao phát sáng mỗi khi bé đọc đúng tiếng Trung.',
  },
];

export const WEARABLE_MAP: Record<string, WearableItem> = Object.fromEntries(
  WEARABLE_ITEMS.map((item) => [item.id, item])
);

export const SEASON_EVENTS: SeasonEventData[] = [
  {
    id: 'winter',
    title: 'Chuyến nghịch tuyết của ChaoBao',
    subtitle: 'Thu thập 4 mảnh trang phục mùa đông tuyết trắng',
    hanzi: '冬日滑雪季',
    pinyin: 'Dōngrì huáxuě jì',
    bannerGradient: 'linear-gradient(180deg, #1E98FF 0%, #1577E6 100%)',
    accentColor: '#49C0F8',
    daysLeftLabel: 'Mùa Đông · 12 ngày',
    bonusXp: 100,
    bonusCardId: 'panda-hero',
    pieces: [
      {
        id: 'p-winter-1',
        seasonId: 'winter',
        order: 1,
        title: 'Mảnh Mũ Len',
        hanzi: '毛线帽',
        pinyin: 'máoxiàn mào',
        wearableId: 'hat-winter-beanie',
        slot: 'hat',
        bgGradient: 'linear-gradient(135deg, #38BDF8, #2563EB)',
      },
      {
        id: 'p-winter-2',
        seasonId: 'winter',
        order: 2,
        title: 'Mảnh Áo Tuyết',
        hanzi: '雪花毛衣',
        pinyin: 'xuěhuā máoyī',
        wearableId: 'outfit-winter-sweater',
        slot: 'outfit',
        bgGradient: 'linear-gradient(135deg, #F43F5E, #BE123C)',
      },
      {
        id: 'p-winter-3',
        seasonId: 'winter',
        order: 3,
        title: 'Mảnh Ủng Tuyết',
        hanzi: '雪地靴',
        pinyin: 'xuědì xuē',
        wearableId: 'bottom-winter-boots',
        slot: 'bottom',
        bgGradient: 'linear-gradient(135deg, #0EA5E9, #0369A1)',
      },
      {
        id: 'p-winter-4',
        seasonId: 'winter',
        order: 4,
        title: 'Mảnh Khăn Xanh',
        hanzi: '蓝围巾',
        pinyin: 'lán wéijīn',
        wearableId: 'acc-winter-scarf',
        slot: 'accessory',
        bgGradient: 'linear-gradient(135deg, #2DD4BF, #0284C7)',
      },
    ],
  },
  {
    id: 'tet',
    title: 'Lễ hội Tết Rồng Vàng',
    subtitle: 'Ghép trọn bộ Đường Trang & Mũ Lân đón Xuân',
    hanzi: '春节大联欢',
    pinyin: 'Chūnjié dà liánhuān',
    bannerGradient: 'linear-gradient(180deg, #E11D48 0%, #9F1239 100%)',
    accentColor: '#FFC800',
    daysLeftLabel: 'Lễ hội Tết · 15 ngày',
    bonusXp: 120,
    bonusCardId: 'golden-dragon',
    pieces: [
      {
        id: 'p-tet-1',
        seasonId: 'tet',
        order: 1,
        title: 'Mảnh Mũ Lân',
        hanzi: '舞狮帽',
        pinyin: 'wǔshī mào',
        wearableId: 'hat-tet-lion',
        slot: 'hat',
        bgGradient: 'linear-gradient(135deg, #F97316, #DC2626)',
      },
      {
        id: 'p-tet-2',
        seasonId: 'tet',
        order: 2,
        title: 'Mảnh Đường Trang',
        hanzi: '红唐装',
        pinyin: 'hóng tángzhuāng',
        wearableId: 'outfit-tet-tang',
        slot: 'outfit',
        bgGradient: 'linear-gradient(135deg, #EF4444, #991B1B)',
      },
      {
        id: 'p-tet-3',
        seasonId: 'tet',
        order: 3,
        title: 'Mảnh Hài Gấm',
        hanzi: '绣花鞋',
        pinyin: 'xiùhuā xié',
        wearableId: 'bottom-tet-silk',
        slot: 'bottom',
        bgGradient: 'linear-gradient(135deg, #F59E0B, #B45309)',
      },
      {
        id: 'p-tet-4',
        seasonId: 'tet',
        order: 4,
        title: 'Mảnh Bao Lì Xì',
        hanzi: '大红包',
        pinyin: 'dà hóngbāo',
        wearableId: 'acc-tet-hongbao',
        slot: 'accessory',
        bgGradient: 'linear-gradient(135deg, #FACC15, #DC2626)',
      },
    ],
  },
  {
    id: 'midautumn',
    title: 'Đêm hội Rước Đèn Trăng Rằm',
    subtitle: 'Thu thập bộ Hán Phục Ánh Trăng & Đèn Lồng',
    hanzi: '中秋赏月会',
    pinyin: 'Zhōngqiū shǎngyuè huì',
    bannerGradient: 'linear-gradient(180deg, #6366F1 0%, #3730A3 100%)',
    accentColor: '#CE82FF',
    daysLeftLabel: 'Trung Thu · 10 ngày',
    bonusXp: 110,
    bonusCardId: 'lantern-city',
    pieces: [
      {
        id: 'p-midautumn-1',
        seasonId: 'midautumn',
        order: 1,
        title: 'Mảnh Tai Thỏ',
        hanzi: '玉兔帽',
        pinyin: 'yùtù mào',
        wearableId: 'hat-midautumn-bunny',
        slot: 'hat',
        bgGradient: 'linear-gradient(135deg, #C084FC, #7E22CE)',
      },
      {
        id: 'p-midautumn-2',
        seasonId: 'midautumn',
        order: 2,
        title: 'Mảnh Hán Phục',
        hanzi: '月亮汉服',
        pinyin: 'yuèliang hànfú',
        wearableId: 'outfit-midautumn-hanfu',
        slot: 'outfit',
        bgGradient: 'linear-gradient(135deg, #818CF8, #4338CA)',
      },
      {
        id: 'p-midautumn-3',
        seasonId: 'midautumn',
        order: 3,
        title: 'Mảnh Giày Mây',
        hanzi: '云朵鞋',
        pinyin: 'yúnduǒ xié',
        wearableId: 'bottom-midautumn-cloud',
        slot: 'bottom',
        bgGradient: 'linear-gradient(135deg, #60A5FA, #4F46E5)',
      },
      {
        id: 'p-midautumn-4',
        seasonId: 'midautumn',
        order: 4,
        title: 'Mảnh Đèn Lồng',
        hanzi: '红灯笼',
        pinyin: 'hóng dēnglong',
        wearableId: 'acc-midautumn-lantern',
        slot: 'accessory',
        bgGradient: 'linear-gradient(135deg, #FB923C, #EA580C)',
      },
    ],
  },
  {
    id: 'summer',
    title: 'Kỳ nghỉ Mùa Hè Biển Xanh',
    subtitle: 'Ghép trọn bộ đi biển cực mát cho nhân vật của bé',
    hanzi: '夏日海滩派对',
    pinyin: 'Xiàrì hǎitān pàiduì',
    bannerGradient: 'linear-gradient(180deg, #0EA5E9 0%, #0D9488 100%)',
    accentColor: '#2DD4BF',
    daysLeftLabel: 'Mùa Hè · 14 ngày',
    bonusXp: 100,
    bonusCardId: 'lucky-cat',
    pieces: [
      {
        id: 'p-summer-1',
        seasonId: 'summer',
        order: 1,
        title: 'Mảnh Mũ Cói',
        hanzi: '草帽',
        pinyin: 'cǎomào',
        wearableId: 'hat-summer-straw',
        slot: 'hat',
        bgGradient: 'linear-gradient(135deg, #FDE047, #CA8A04)',
      },
      {
        id: 'p-summer-2',
        seasonId: 'summer',
        order: 2,
        title: 'Mảnh Áo Biển',
        hanzi: '花衬衫',
        pinyin: 'huā chènshān',
        wearableId: 'outfit-summer-aloha',
        slot: 'outfit',
        bgGradient: 'linear-gradient(135deg, #2DD4BF, #0F766E)',
      },
      {
        id: 'p-summer-3',
        seasonId: 'summer',
        order: 3,
        title: 'Mảnh Quần Short',
        hanzi: '短裤',
        pinyin: 'duǎnkù',
        wearableId: 'bottom-summer-shorts',
        slot: 'bottom',
        bgGradient: 'linear-gradient(135deg, #38BDF8, #0284C7)',
      },
      {
        id: 'p-summer-4',
        seasonId: 'summer',
        order: 4,
        title: 'Mảnh Kính Râm',
        hanzi: '太阳镜',
        pinyin: 'tàiyángjìng',
        wearableId: 'acc-summer-shades',
        slot: 'accessory',
        bgGradient: 'linear-gradient(135deg, #FB923C, #D97706)',
      },
    ],
  },
];

export const SEASON_EVENT_MAP: Record<SeasonId, SeasonEventData> = Object.fromEntries(
  SEASON_EVENTS.map((e) => [e.id, e])
) as Record<SeasonId, SeasonEventData>;

export const SLOT_LABELS: Record<WearableSlot, string> = {
  hat: 'Mũ & Nón',
  outfit: 'Áo & Trang phục',
  bottom: 'Quần & Giày',
  accessory: 'Phụ kiện',
};
