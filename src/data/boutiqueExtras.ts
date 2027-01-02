export interface RoomBackdropItem {
  id: string;
  name: string;
  hanzi: string;
  pinyin: string;
  rarity: 'R' | 'SR' | 'SSR';
  xpCost: number;
  image: string;
  description: string;
}

export interface CompanionPetItem {
  id: string;
  name: string;
  hanzi: string;
  pinyin: string;
  rarity: 'R' | 'SR' | 'SSR';
  xpCost: number;
  image: string;
  description: string;
}

export interface AvatarFrameItem {
  id: string;
  name: string;
  hanzi: string;
  pinyin: string;
  rarity: 'R' | 'SR' | 'SSR';
  xpCost: number;
  accentColor: string;
  borderStyle: string;
  description: string;
}

export interface ScholarTitleItem {
  id: string;
  name: string;
  hanzi: string;
  pinyin: string;
  rarity: 'R' | 'SR' | 'SSR';
  xpCost: number;
  coinCost?: number;
  color: string;
  description: string;
}

export interface LuckyWheelSegment {
  id: string;
  label: string;
  shortLabel: string;
  kind: 'xp' | 'coins' | 'piece' | 'card' | 'pity' | 'jackpot';
  amount: number;
  rarity: 'R' | 'SR' | 'SSR';
  color: string;
  weight: number;
}

export const PIECE_SALVAGE_COINS = 6;
export const CARD_SALVAGE_COINS: Record<'R' | 'SR' | 'SSR', number> = {
  R: 6,
  SR: 12,
  SSR: 22,
};

export const PITY_SSR_THRESHOLD = 12;
export const MAX_GIFT_HISTORY = 40;
export const FIRST_SPIN_COIN_COST = 150;
export const REGULAR_SPIN_COIN_COST = 260;
export const MAX_DAILY_SPINS = 2;

export const ROOM_BACKDROPS: RoomBackdropItem[] = [
  {
    id: 'backdrop-default',
    name: 'Phòng Cổ Điển ChaoBao',
    hanzi: '经典书斋',
    pinyin: 'jīngdiǎn shūzhāi',
    rarity: 'R',
    xpCost: 0,
    image: '/shop/wardrobe-stage.jpg',
    description: 'Bối cảnh thư phòng mặc định ấm áp với rèm đỏ cung đình.',
  },
  {
    id: 'backdrop-bamboo-moon',
    name: 'Sân Trúc Ánh Trăng',
    hanzi: '竹院明月',
    pinyin: 'zhúyuàn míngyuè',
    rarity: 'SR',
    xpCost: 220,
    image: '/shop/backdrop-bamboo-moon.jpg',
    description: 'Đình gỗ chạm trổ bên hồ cá koi sương khói dưới trăng rằm vàng óng.',
  },
  {
    id: 'backdrop-lantern-market',
    name: 'Phố Đèn Lồng Cổ',
    hanzi: '灯笼古街',
    pinyin: 'dēnglóng gǔjiē',
    rarity: 'SR',
    xpCost: 260,
    image: '/shop/backdrop-lantern-market.jpg',
    description: 'Con phố cổ lung linh đèn lồng đỏ vàng phản chiếu mặt đá ướt mưa.',
  },
  {
    id: 'backdrop-palace-terrace',
    name: 'Sân Điện Hoàng Kim',
    hanzi: '金殿御台',
    pinyin: 'jīndiàn yùtái',
    rarity: 'SSR',
    xpCost: 380,
    image: '/shop/backdrop-palace-terrace.jpg',
    description: 'Bậc thềm cẩm thạch chạm rồng hoàng cung giữa hoàng hôn rực vàng.',
  },
];

export const COMPANION_PETS: CompanionPetItem[] = [
  {
    id: 'pet-red-panda',
    name: 'Gấu Trúc Đỏ Học Giả',
    hanzi: '小熊猫学士',
    pinyin: 'xiǎo xióngmāo xuéshì',
    rarity: 'SR',
    xpCost: 260,
    image: '/shop/pet-red-panda.jpg',
    description: 'Bạn đồng hành mặc áo gấm xanh, đeo túi cuộn thư chăm chỉ.',
  },
  {
    id: 'pet-golden-crane',
    name: 'Hạc Vàng Đón Gió',
    hanzi: '金羽仙鹤',
    pinyin: 'jīnyǔ xiānhè',
    rarity: 'SR',
    xpCost: 300,
    image: '/shop/pet-golden-crane.jpg',
    description: 'Chú hạc trắng điểm cánh vàng tượng trưng cho trí tuệ và thanh lịch.',
  },
  {
    id: 'pet-jade-dragon',
    name: 'Rồng Ngọc Nhỏ',
    hanzi: '翡翠小龙',
    pinyin: 'fěicuì xiǎolóng',
    rarity: 'SSR',
    xpCost: 420,
    image: '/shop/pet-jade-dragon.jpg',
    description: 'Bé rồng ngọc bích sừng vàng ôm ngọc sáng bảo vệ học bá nhí.',
  },
];

export const AVATAR_FRAMES: AvatarFrameItem[] = [
  {
    id: 'frame-obsidian',
    name: 'Viền Đá Đen Mặc Định',
    hanzi: '墨玉框',
    pinyin: 'mòyù kuàng',
    rarity: 'R',
    xpCost: 0,
    accentColor: '#94a3b8',
    borderStyle: 'frame-obsidian',
    description: 'Khung tròn đá đen thanh lịch mặc định của ChaoBao.',
  },
  {
    id: 'frame-jade',
    name: 'Khung Ngọc Bích',
    hanzi: '翡翠边框',
    pinyin: 'fěicuì biānkuàng',
    rarity: 'R',
    xpCost: 100,
    accentColor: '#34d399',
    borderStyle: 'frame-jade',
    description: 'Sắc xanh ngọc bích dịu mắt tỏa sáng trên thanh đầu trang.',
  },
  {
    id: 'frame-lantern',
    name: 'Khung Hồng Đăng',
    hanzi: '红灯喜框',
    pinyin: 'hóngdēng xǐkuàng',
    rarity: 'SR',
    xpCost: 165,
    accentColor: '#f87171',
    borderStyle: 'frame-lantern',
    description: 'Viền đỏ chu sa lễ hội điểm chỉ vàng may mắn.',
  },
  {
    id: 'frame-amber',
    name: 'Khung Hổ Phách',
    hanzi: '琥珀金环',
    pinyin: 'hǔpò jīnhuán',
    rarity: 'SR',
    xpCost: 195,
    accentColor: '#f59e0b',
    borderStyle: 'frame-amber',
    description: 'Hào quang hổ phách ấm áp tôn nổi tạo hình 3D của bé.',
  },
  {
    id: 'frame-azure',
    name: 'Khung Lam Cầm Đế Vương',
    hanzi: '沧浪御环',
    pinyin: 'cānglàng yùhuán',
    rarity: 'SR',
    xpCost: 225,
    accentColor: '#38bdf8',
    borderStyle: 'frame-azure',
    description: 'Sắc xanh lam hoàng gia điểm ánh sao lấp lánh.',
  },
  {
    id: 'frame-dragon-gold',
    name: 'Khung Long Kim Chí Tôn',
    hanzi: '金龙至尊',
    pinyin: 'jīnlóng zhìzūn',
    rarity: 'SSR',
    xpCost: 340,
    accentColor: '#e8c468',
    borderStyle: 'frame-dragon-gold',
    description: 'Khung kép vàng ròng cung đình dành riêng cho Học Bá HSK.',
  },
];

export const SCHOLAR_TITLES: ScholarTitleItem[] = [
  {
    id: 'title-rookie',
    name: 'Tân Binh Hán Ngữ',
    hanzi: '汉语新星',
    pinyin: 'Hànyǔ xīnxīng',
    rarity: 'R',
    xpCost: 0,
    color: '#cbd5e1',
    description: 'Danh hiệu khởi đầu cho bé Khôi Nguyên chăm chỉ.',
  },
  {
    id: 'title-hsk2',
    name: 'Tiểu Học Giả HSK 2',
    hanzi: '小小学士',
    pinyin: 'xiǎoxiǎo xuéshì',
    rarity: 'R',
    xpCost: 110,
    color: '#6ee7b7',
    description: 'Dành cho bé yêu thích khám phá từ vựng và truyện ngắn HSK 2.',
  },
  {
    id: 'title-reflex',
    name: 'Chiến Thần Phản Xạ',
    hanzi: '快手达人',
    pinyin: 'kuàishǒu dárén',
    rarity: 'SR',
    xpCost: 175,
    color: '#7dd3fc',
    description: 'Tôn vinh tốc độ ghép từ và luyện nghe nhanh nhạy.',
  },
  {
    id: 'title-grammar',
    name: 'Bậc Thầy Ngữ Pháp',
    hanzi: '语法小将',
    pinyin: 'yǔfǎ xiǎojiàng',
    rarity: 'SR',
    xpCost: 215,
    color: '#fbbf24',
    description: 'Chinh phục vững vàng cấu trúc 把, 被, 越来越.',
  },
  {
    id: 'title-hsk3',
    name: 'Học Bá HSK 3',
    hanzi: '三级学霸',
    pinyin: 'sānjí xuébà',
    rarity: 'SSR',
    xpCost: 320,
    color: '#f5db94',
    description: 'Danh hiệu rực rỡ cho thủ khoa phòng thi thử HSK 3.',
  },
  {
    id: 'title-prince',
    name: 'Hoàng Tử Ngôn Ngữ',
    hanzi: '语言小王子',
    pinyin: 'yǔyán xiǎo wángzǐ',
    rarity: 'SSR',
    xpCost: 400,
    color: '#fde68a',
    description: 'Danh hiệu cao quý nhất tại Gian hàng ChaoBao Atelier.',
  },
];

export const LUCKY_WHEEL_SEGMENTS: LuckyWheelSegment[] = [
  { id: 'w-piece-r', label: '1 Mảnh ghép lễ hội', shortLabel: 'Mảnh R', kind: 'piece', amount: 1, rarity: 'R', color: '#183029', weight: 24 },
  { id: 'w-card-r', label: '1 Thẻ Sưu Tập R', shortLabel: 'Thẻ R', kind: 'card', amount: 1, rarity: 'R', color: '#1b2b34', weight: 22 },
  { id: 'w-coin-30', label: 'Túi +30 Xu vàng', shortLabel: '+30 Xu', kind: 'coins', amount: 30, rarity: 'R', color: '#2b2214', weight: 16 },
  { id: 'w-piece-sr', label: '1 Mảnh ghép hiếm SR', shortLabel: 'Mảnh SR', kind: 'piece', amount: 1, rarity: 'SR', color: '#17252c', weight: 14 },
  { id: 'w-card-sr', label: '1 Thẻ Siêu Hiếm SR', shortLabel: 'Thẻ SR', kind: 'card', amount: 1, rarity: 'SR', color: '#222634', weight: 10 },
  { id: 'w-pity', label: '+1 Mốc Bảo đảm SSR', shortLabel: '+1 Mốc SSR', kind: 'pity', amount: 1, rarity: 'SR', color: '#331c20', weight: 7 },
  { id: 'w-piece-ssr', label: '1 Mảnh ghép SSR', shortLabel: 'Mảnh SSR', kind: 'piece', amount: 1, rarity: 'SSR', color: '#2e2412', weight: 4 },
  { id: 'w-card-ssr', label: '1 Thẻ Huyền Thoại SSR', shortLabel: 'Thẻ SSR', kind: 'card', amount: 1, rarity: 'SSR', color: '#3b280e', weight: 3 },
];

export const BACKDROP_MAP = Object.fromEntries(ROOM_BACKDROPS.map((b) => [b.id, b]));
export const PET_MAP = Object.fromEntries(COMPANION_PETS.map((p) => [p.id, p]));
export const FRAME_MAP = Object.fromEntries(AVATAR_FRAMES.map((f) => [f.id, f]));
export const TITLE_MAP = Object.fromEntries(SCHOLAR_TITLES.map((t) => [t.id, t]));
