import { WORLD_FLAG_CARDS } from './worldFlags';

export type CardRarity = 'SSR' | 'SR' | 'R';
export type CardCategory = 'culture' | 'flag';

export const CARD_COST_BY_RARITY: Record<CardRarity, number> = {
  R: 120,
  SR: 240,
  SSR: 420,
};

export const MYSTERY_CHEST_COST = 220;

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
    cost: 420,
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
    cost: 420,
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
    cost: 240,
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
    cost: 240,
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
    cost: 120,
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
    cost: 120,
    image: '/cards/great-wall.jpg',
    unitId: 'u5',
    funFactVi: 'Vạn Lý Trường Thành uốn lượn qua núi xanh như con rồng khổng lồ bảo vệ đất nước!',
    gradient: 'linear-gradient(145deg, #0ea5e9 0%, #2563eb 55%, #16a34a 100%)',
    accent: '#A7F3D0',
  },
  // 8 NEW RARE MYTHICAL & IMPERIAL CARDS (4 SSR + 3 SR + 1 R)
  {
    id: 'shadow-dragon-card',
    name: 'Ám Diệm Thần Long',
    hanzi: '暗焰神龙',
    pinyin: 'ànyàn shénlóng',
    meaning: 'Thần Long Hoàng Cung',
    rarity: 'SSR',
    category: 'culture',
    cost: 420,
    image: '/battle/monster-shadow-dragon.webp',
    funFactVi: 'Thẻ Huyền Thoại dành cho dũng sĩ từng đánh bại Trùm Cuối Ám Diệm Thần Long!',
    gradient: 'linear-gradient(145deg, #18181b 0%, #7f1d1d 48%, #f59e0b 100%)',
    accent: '#FDE047',
  },
  {
    id: 'black-tortoise-card',
    name: 'Huyền Vũ Vương',
    hanzi: '玄武王',
    pinyin: 'Xuánwǔ Wáng',
    meaning: 'Cổ Thú Trấn Hải',
    rarity: 'SSR',
    category: 'culture',
    cost: 420,
    image: '/battle/monster-black-tortoise.webp',
    funFactVi: 'Huyền Vũ là một trong Tứ Tượng cổ đại Trung Hoa, biểu tượng của trí tuệ và trường thọ!',
    gradient: 'linear-gradient(145deg, #0f172a 0%, #0f766e 52%, #fde047 100%)',
    accent: '#5EEAD4',
  },
  {
    id: 'fire-phoenix-card',
    name: 'Hỏa Chu Tước',
    hanzi: '火朱雀',
    pinyin: 'huǒ Zhūquè',
    meaning: 'Phượng Hoàng Lửa Thiêng',
    rarity: 'SSR',
    category: 'culture',
    cost: 420,
    image: '/battle/monster-fire-phoenix.webp',
    funFactVi: 'Chu Tước trấn giữ phương Nam, mang ngọn lửa rực sáng sưởi ấm và soi đường học tập!',
    gradient: 'linear-gradient(145deg, #4c0519 0%, #be185d 48%, #fbbf24 100%)',
    accent: '#FBCFE8',
  },
  {
    id: 'imperial-terrace-card',
    name: 'Điện Vàng Hoàng Kim',
    hanzi: '金殿御台',
    pinyin: 'jīndiàn yùtái',
    meaning: 'Cung Điện Hoàng Hôn',
    rarity: 'SSR',
    category: 'culture',
    cost: 420,
    image: '/shop/backdrop-palace-terrace.jpg',
    funFactVi: 'Bậc thềm cẩm thạch chạm rồng vàng của Tử Cấm Thành dưới ánh hoàng hôn rực rỡ!',
    gradient: 'linear-gradient(145deg, #78350f 0%, #b45309 45%, #fde047 100%)',
    accent: '#FEF08A',
  },
  {
    id: 'thunder-qilin-card',
    name: 'Lôi Điện Lân',
    hanzi: '雷电麟',
    pinyin: 'léidiàn lín',
    meaning: 'Kỳ Lân Sấm Sét',
    rarity: 'SR',
    category: 'culture',
    cost: 240,
    image: '/battle/monster-thunder-qilin.webp',
    funFactVi: 'Kỳ Lân là thần thú hiền lành mang đến điềm lành và sự thông minh xuất chúng!',
    gradient: 'linear-gradient(145deg, #312e81 0%, #7c3aed 55%, #38bdf8 100%)',
    accent: '#DDD6FE',
  },
  {
    id: 'frost-tiger-card',
    name: 'Hàn Băng Hổ',
    hanzi: '寒冰虎',
    pinyin: 'hánbīng hǔ',
    meaning: 'Bạch Hổ Bắc Cực',
    rarity: 'SR',
    category: 'culture',
    cost: 240,
    image: '/battle/monster-frost-tiger.webp',
    funFactVi: 'Bạch Hổ tượng trưng cho lòng dũng cảm, kiên trì và tinh thần không bỏ cuộc!',
    gradient: 'linear-gradient(145deg, #082f49 0%, #0284c7 52%, #a5f3fc 100%)',
    accent: '#BAE6FD',
  },
  {
    id: 'golden-crane-card',
    name: 'Kim Hạc Thần Sứ',
    hanzi: '金鹤神使',
    pinyin: 'jīnhè shénshǐ',
    meaning: 'Hạc Vàng Tiên Giới',
    rarity: 'SR',
    category: 'culture',
    cost: 240,
    image: '/battle/monster-stone-golem.webp',
    funFactVi: 'Tiên hạc trong tranh cổ Trung Hoa là biểu tượng của thanh cao và trí tuệ sáng suốt!',
    gradient: 'linear-gradient(145deg, #164e63 0%, #0891b2 50%, #fde047 100%)',
    accent: '#FEF08A',
  },
  {
    id: 'fire-fox-card',
    name: 'Xích Viêm Hồ',
    hanzi: '赤炎狐',
    pinyin: 'chìyán hú',
    meaning: 'Tiểu Hồ Ly Lửa',
    rarity: 'R',
    category: 'culture',
    cost: 120,
    image: '/battle/monster-fire-fox.webp',
    funFactVi: 'Chú hồ ly đỏ thông minh lanh lợi luôn thử thách tốc độ nhớ chữ Hán của bé!',
    gradient: 'linear-gradient(145deg, #7c2d12 0%, #ea580c 55%, #fde047 100%)',
    accent: '#FED7AA',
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
