import { WORLD_FLAG_CARDS } from './worldFlags';

export type CardRarity = 'SSR' | 'SR' | 'R';
export type CardCategory = 'culture' | 'flag';

export const CARD_COST_BY_RARITY: Record<CardRarity, number> = {
  R: 60,
  SR: 110,
  SSR: 180,
};

export const MYSTERY_CHEST_COST = 100;

export interface RewardCardData {
  id: string;
  name: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  rarity: CardRarity;
  category: CardCategory;
  cost: number;
  image: string;
  unitId?: string;
  funFactVi: string;
  gradient: string;
  accent: string;
  capitalVi?: string;
  continentVi?: string;
  helloLocal?: string;
}

export const CULTURE_CARDS: RewardCardData[] = [
  {
    id: 'panda-hero',
    name: 'Gấu Trúc Siêu Nhân',
    hanzi: '熊猫超人',
    pinyin: 'xióngmāo chāorén',
    meaning: 'Gấu trúc siêu anh hùng',
    rarity: 'SSR',
    category: 'culture',
    cost: 180,
    image: '/cards/panda-hero.jpg',
    unitId: 'u1',
    funFactVi: 'Gấu trúc là quốc bảo của Trung Quốc — rất thích ăn lá tre và luôn mỉm cười hiền hòa!',
    gradient: 'linear-gradient(145deg, #2b58ff 0%, #6d28d9 52%, #f59e0b 100%)',
    accent: '#FFD166',
  },
  {
    id: 'golden-dragon',
    name: 'Rồng Vàng Bé Nhỏ',
    hanzi: '小金龙',
    pinyin: 'xiǎo jīnlóng',
    meaning: 'Chú rồng vàng may mắn',
    rarity: 'SSR',
    category: 'culture',
    cost: 180,
    image: '/cards/golden-dragon.jpg',
    unitId: 'u7',
    funFactVi: 'Người Trung Quốc coi rồng là biểu tượng của sự thông minh, dũng cảm và may mắn!',
    gradient: 'linear-gradient(145deg, #7c3aed 0%, #1d4ed8 45%, #fbbf24 100%)',
    accent: '#FFE066',
  },
  {
    id: 'monkey-king',
    name: 'Tôn Ngộ Không Nhí',
    hanzi: '小悟空',
    pinyin: 'xiǎo Wùkōng',
    meaning: 'Chú khỉ Tề Thiên',
    rarity: 'SR',
    category: 'culture',
    cost: 110,
    image: '/cards/monkey-king.jpg',
    unitId: 'u3',
    funFactVi: 'Tôn Ngộ Không có thể cưỡi mây Cân Đẩu Vân bay một phát xa tít mù khơi!',
    gradient: 'linear-gradient(145deg, #f97316 0%, #c026d3 60%, #4f46e5 100%)',
    accent: '#FDE047',
  },
  {
    id: 'lucky-cat',
    name: 'Mèo Thần Tài',
    hanzi: '招财猫',
    pinyin: 'zhāocái māo',
    meaning: 'Chú mèo gọi may mắn',
    rarity: 'SR',
    category: 'culture',
    cost: 110,
    image: '/cards/lucky-cat.jpg',
    unitId: 'u4',
    funFactVi: 'Chú mèo giơ tay vẫy chào như lời chúc một ngày học giỏi và gặp thật nhiều niềm vui!',
    gradient: 'linear-gradient(145deg, #ec4899 0%, #8b5cf6 58%, #f59e0b 100%)',
    accent: '#FCD34D',
  },
  {
    id: 'lantern-city',
    name: 'Phố Đèn Lồng',
    hanzi: '灯笼街',
    pinyin: 'dēnglong jiē',
    meaning: 'Con phố đèn lồng lung linh',
    rarity: 'R',
    category: 'culture',
    cost: 60,
    image: '/cards/lantern-city.jpg',
    unitId: 'u2',
    funFactVi: 'Vào Tết Nguyên Tiêu, trẻ em mang đèn lồng đỏ đi dạo phố ngắm trăng sáng rực rỡ!',
    gradient: 'linear-gradient(145deg, #1e3a8a 0%, #6d28d9 60%, #ef4444 100%)',
    accent: '#FDBA74',
  },
  {
    id: 'great-wall',
    name: 'Vạn Lý Trường Thành',
    hanzi: '长城',
    pinyin: 'Chángchéng',
    meaning: 'Bức tường dài kỳ vĩ',
    rarity: 'R',
    category: 'culture',
    cost: 60,
    image: '/cards/great-wall.jpg',
    unitId: 'u5',
    funFactVi: 'Vạn Lý Trường Thành uốn lượn qua núi xanh như con rồng khổng lồ bảo vệ đất nước!',
    gradient: 'linear-gradient(145deg, #0ea5e9 0%, #2563eb 55%, #16a34a 100%)',
    accent: '#A7F3D0',
  },
];

export const FLAG_CARDS: RewardCardData[] = WORLD_FLAG_CARDS.map((card) => ({
  ...card,
  cost: CARD_COST_BY_RARITY[card.rarity],
}));

export const REWARD_CARDS: RewardCardData[] = [...CULTURE_CARDS, ...FLAG_CARDS];

export const REWARD_CARD_MAP: Record<string, RewardCardData> = Object.fromEntries(
  REWARD_CARDS.map((c) => [c.id, c])
);
