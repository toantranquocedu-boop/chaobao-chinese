/**
 * Du Hoa Ky (游华记) — Original ChaoBao Scenic Railway Mini-Game Route
 * 10 iconic stations from Mong Cai (东兴) around China to Lao Cai (河口).
 * Every station features a unique replayable mini-game across 3 HSK tiers.
 */

export type DuHoaKyTier = 'beginner' | 'intermediate' | 'advanced';

export type DuHoaKyGameType =
  | 'memory-match'
  | 'falling-words'
  | 'tone-detective'
  | 'dimsum-order'
  | 'radical-builder'
  | 'pinyin-rush'
  | 'sentence-express'
  | 'word-search'
  | 'panda-duel'
  | 'grand-loop'
  | 'flower-market'
  | 'cloze-lantern'
  | 'speed-sort'
  | 'ice-scramble'
  | 'boss-silkroad';

export type DuHoaKyCategory = 'vocab' | 'listen' | 'sentence' | 'arena' | 'secret';

export interface DuHoaKyStation {
  id: string;
  order: number;
  cityVi: string;
  cityZh: string;
  pinyin: string;
  provinceVi: string;
  highlightVi: string;
  gameType: DuHoaKyGameType;
  category: DuHoaKyCategory;
  gameTitleVi: string;
  gameDescVi: string;
  stampChar: string;
  accent: string;
  xpReward: number;
  coinsReward: number;
  mapX: number; // SVG 0..1000
  mapY: number; // SVG 0..400
  isSecret?: boolean;
  requiredStamps?: number;
  branchFromId?: string;
}

export const DUHOAKY_TIERS: { id: DuHoaKyTier; label: string; sub: string }[] = [
  { id: 'beginner', label: 'Sơ cấp', sub: 'HSK 1–2' },
  { id: 'intermediate', label: 'Trung cấp', sub: 'HSK 3–4' },
  { id: 'advanced', label: 'Cao cấp', sub: 'HSK 5' },
];

export const DUHOAKY_STATIONS: DuHoaKyStation[] = [
  {
    id: 'dhk-dongxing',
    order: 1,
    cityVi: 'Đông Hưng',
    cityZh: '东兴',
    pinyin: 'Dōngxīng',
    provinceVi: 'Cửa khẩu Móng Cái',
    highlightVi: 'Điểm khởi hành xuyên biên giới Việt – Trung',
    gameType: 'memory-match',
    category: 'vocab',
    gameTitleVi: 'Lật thẻ Nhớ Cặp',
    gameDescVi: 'Lật các thẻ vé tàu để nối đúng Chữ Hán với nghĩa tiếng Việt và nghe phát âm.',
    stampChar: '兴',
    accent: '#0f766e',
    xpReward: 40,
    coinsReward: 20,
    mapX: 85,
    mapY: 300,
  },
  {
    id: 'dhk-nanning',
    order: 2,
    cityVi: 'Nam Ninh',
    cityZh: '南宁',
    pinyin: 'Nánníng',
    provinceVi: 'Quảng Tây',
    highlightVi: 'Thành phố xanh mướt ngập tràn cây cối',
    gameType: 'falling-words',
    category: 'vocab',
    gameTitleVi: 'Mưa Từ Vựng',
    gameDescVi: 'Chữ Hán rơi từ trên xuống sân ga — bấm đúng nghĩa thật nhanh để giữ chuỗi combo.',
    stampChar: '宁',
    accent: '#15803d',
    xpReward: 45,
    coinsReward: 22,
    mapX: 195,
    mapY: 255,
  },
  {
    id: 'dhk-guilin',
    order: 3,
    cityVi: 'Quế Lâm',
    cityZh: '桂林',
    pinyin: 'Guìlín',
    provinceVi: 'Quảng Tây',
    highlightVi: 'Non nước hữu tình & núi đá vôi sông Ly',
    gameType: 'tone-detective',
    category: 'listen',
    gameTitleVi: 'Thám tử Thanh điệu',
    gameDescVi: 'Nghe âm thanh và quan sát đường cao độ để bắt chính xác thanh 1, 2, 3 hay 4.',
    stampChar: '桂',
    accent: '#0284c7',
    xpReward: 45,
    coinsReward: 22,
    mapX: 305,
    mapY: 215,
  },
  {
    id: 'dhk-guangzhou',
    order: 4,
    cityVi: 'Quảng Châu',
    cityZh: '广州',
    pinyin: 'Guǎngzhōu',
    provinceVi: 'Quảng Đông',
    highlightVi: 'Thiên đường ẩm thực Dimsum & trà sáng',
    gameType: 'dimsum-order',
    category: 'listen',
    gameTitleVi: 'Gọi món Dimsum',
    gameDescVi: 'Nghe thực khách gọi món và bưng đúng xửng hấp, trà nóng, món ăn lên bàn.',
    stampChar: '广',
    accent: '#b45309',
    xpReward: 50,
    coinsReward: 25,
    mapX: 430,
    mapY: 270,
  },
  {
    id: 'dhk-hangzhou',
    order: 5,
    cityVi: 'Hàng Châu',
    cityZh: '杭州',
    pinyin: 'Hángzhōu',
    provinceVi: 'Chiết Giang',
    highlightVi: 'Tây Hồ thơ mộng & văn hóa trà Long Tỉnh',
    gameType: 'radical-builder',
    category: 'vocab',
    gameTitleVi: 'Ghép Bộ Thủ Chữ Hán',
    gameDescVi: 'Chọn đúng hai mảnh bộ thủ để lắp thành chữ Hán chuẩn theo nghĩa và Pinyin.',
    stampChar: '杭',
    accent: '#0d9488',
    xpReward: 50,
    coinsReward: 25,
    mapX: 595,
    mapY: 230,
  },
  {
    id: 'dhk-shanghai',
    order: 6,
    cityVi: 'Thượng Hải',
    cityZh: '上海',
    pinyin: 'Shànghǎi',
    provinceVi: 'Bến Thượng Hải',
    highlightVi: 'Thành phố hiện đại & tàu đệm từ siêu tốc',
    gameType: 'pinyin-rush',
    category: 'listen',
    gameTitleVi: 'Gõ Pinyin Siêu Tốc',
    gameDescVi: 'Đua đồng hồ 45 giây! Nhìn chữ Hán và gõ thật nhanh phiên âm Pinyin không dấu hoặc có dấu.',
    stampChar: '沪',
    accent: '#2563eb',
    xpReward: 55,
    coinsReward: 28,
    mapX: 740,
    mapY: 165,
  },
  {
    id: 'dhk-beijing',
    order: 7,
    cityVi: 'Bắc Kinh',
    cityZh: '北京',
    pinyin: 'Běijīng',
    provinceVi: 'Thủ đô',
    highlightVi: 'Cố Cung uy nghi & Vạn Lý Trường Thành',
    gameType: 'sentence-express',
    category: 'sentence',
    gameTitleVi: 'Đoàn Tàu Xếp Câu',
    gameDescVi: 'Ghép các toa tàu từ vựng bị xáo trộn thành câu tiếng Trung chuẩn ngữ pháp.',
    stampChar: '京',
    accent: '#b91c1c',
    xpReward: 55,
    coinsReward: 28,
    mapX: 660,
    mapY: 75,
  },
  {
    id: 'dhk-xian',
    order: 8,
    cityVi: 'Tây An',
    cityZh: '西安',
    pinyin: "Xī'ān",
    provinceVi: 'Thiểm Tây',
    highlightVi: 'Điểm đầu Con đường Tơ lụa cổ kính',
    gameType: 'word-search',
    category: 'vocab',
    gameTitleVi: 'Săn Từ Bị Ẩn',
    gameDescVi: 'Tìm các từ vựng tiếng Trung ẩn trong bảng lưới chữ Hán lớn kèm gợi ý nhiều tầng.',
    stampChar: '安',
    accent: '#92400e',
    xpReward: 60,
    coinsReward: 30,
    mapX: 465,
    mapY: 105,
  },
  {
    id: 'dhk-chengdu',
    order: 9,
    cityVi: 'Thành Đô',
    cityZh: '成都',
    pinyin: 'Chéngdū',
    provinceVi: 'Tứ Xuyên',
    highlightVi: 'Quê hương gấu trúc ChaoBao & lẩu cay nồng',
    gameType: 'panda-duel',
    category: 'arena',
    gameTitleVi: 'Đấu Trường 1v1',
    gameDescVi: 'So tài phản xạ 7 câu nhanh với trưởng tàu gấu trúc ChaoBao để giành cúp vàng!',
    stampChar: '蜀',
    accent: '#d97706',
    xpReward: 65,
    coinsReward: 35,
    mapX: 295,
    mapY: 120,
  },
  {
    id: 'dhk-laocai',
    order: 10,
    cityVi: 'Lào Cai',
    cityZh: '河口',
    pinyin: 'Hékǒu',
    provinceVi: 'Cửa khẩu Hà Khẩu',
    highlightVi: 'Ga về đích khép vòng tròn xuyên Trung Hoa',
    gameType: 'grand-loop',
    category: 'arena',
    gameTitleVi: 'Tổng Hợp Về Đích',
    gameDescVi: 'Thử thách cuối hành trình kết hợp nghe, từ vựng và văn hóa để nhận dấu vàng Xuyên Hoa!',
    stampChar: '归',
    accent: '#ca8a04',
    xpReward: 80,
    coinsReward: 45,
    mapX: 145,
    mapY: 170,
  },
];

/* =============== GAME 1: MEMORY MATCH =============== */
export interface MemoryPair {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export const MEMORY_PAIRS_BY_TIER: Record<DuHoaKyTier, MemoryPair[]> = {
  beginner: [
    { id: 'm-b1', hanzi: '火车', pinyin: 'huǒchē', meaning: 'Tàu hỏa' },
    { id: 'm-b2', hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'Xin chào' },
    { id: 'm-b3', hanzi: '谢谢', pinyin: 'xièxie', meaning: 'Cảm ơn' },
    { id: 'm-b4', hanzi: '朋友', pinyin: 'péngyou', meaning: 'Bạn bè' },
    { id: 'm-b5', hanzi: '苹果', pinyin: 'píngguǒ', meaning: 'Quả táo' },
    { id: 'm-b6', hanzi: '喜欢', pinyin: 'xǐhuan', meaning: 'Thích' },
  ],
  intermediate: [
    { id: 'm-i1', hanzi: '风景', pinyin: 'fēngjǐng', meaning: 'Phong cảnh' },
    { id: 'm-i2', hanzi: '行李', pinyin: 'xíngli', meaning: 'Hành lý' },
    { id: 'm-i3', hanzi: '旅游', pinyin: 'lǚyóu', meaning: 'Du lịch' },
    { id: 'm-i4', hanzi: '护照', pinyin: 'hùzhào', meaning: 'Hộ chiếu' },
    { id: 'm-i5', hanzi: '习惯', pinyin: 'xíguàn', meaning: 'Thói quen' },
    { id: 'm-i6', hanzi: '努力', pinyin: 'nǔlì', meaning: 'Cố gắng' },
  ],
  advanced: [
    { id: 'm-a1', hanzi: '印象', pinyin: 'yìnxiàng', meaning: 'Ấn tượng' },
    { id: 'm-a2', hanzi: '欣赏', pinyin: 'xīnshǎng', meaning: 'Thưởng thức' },
    { id: 'm-a3', hanzi: '耐心', pinyin: 'nàixīn', meaning: 'Kiên nhẫn' },
    { id: 'm-a4', hanzi: '珍惜', pinyin: 'zhēnxī', meaning: 'Trân trọng' },
    { id: 'm-a5', hanzi: '独特', pinyin: 'dútè', meaning: 'Độc đáo' },
    { id: 'm-a6', hanzi: '收获', pinyin: 'shōuhuò', meaning: 'Thu hoạch' },
  ],
};

/* =============== GAME 2: FALLING WORDS =============== */
export interface FallingWordItem {
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export const FALLING_WORDS_BY_TIER: Record<DuHoaKyTier, FallingWordItem[]> = {
  beginner: [
    { hanzi: '车站', pinyin: 'chēzhàn', meaning: 'Ga tàu' },
    { hanzi: '喝水', pinyin: 'hē shuǐ', meaning: 'Uống nước' },
    { hanzi: '熊猫', pinyin: 'xióngmāo', meaning: 'Gấu trúc' },
    { hanzi: '学校', pinyin: 'xuéxiào', meaning: 'Trường học' },
    { hanzi: '明天', pinyin: 'míngtiān', meaning: 'Ngày mai' },
    { hanzi: '漂亮', pinyin: 'piàoliang', meaning: 'Xinh đẹp' },
    { hanzi: '高兴', pinyin: 'gāoxìng', meaning: 'Vui mừng' },
    { hanzi: '便宜', pinyin: 'piányi', meaning: 'Rẻ' },
  ],
  intermediate: [
    { hanzi: '地图', pinyin: 'dìtú', meaning: 'Bản đồ' },
    { hanzi: '方便', pinyin: 'fāngbiàn', meaning: 'Thuận tiện' },
    { hanzi: '健康', pinyin: 'jiànkāng', meaning: 'Khỏe mạnh' },
    { hanzi: '环境', pinyin: 'huánjìng', meaning: 'Môi trường' },
    { hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'Chuẩn bị' },
    { hanzi: '城市', pinyin: 'chéngshì', meaning: 'Thành phố' },
    { hanzi: '历史', pinyin: 'lìshǐ', meaning: 'Lịch sử' },
    { hanzi: '决定', pinyin: 'juédìng', meaning: 'Quyết định' },
  ],
  advanced: [
    { hanzi: '坚持', pinyin: 'jiānchí', meaning: 'Kiên trì' },
    { hanzi: '安慰', pinyin: 'ānwèi', meaning: 'An ủi' },
    { hanzi: '谦虚', pinyin: 'qiānxū', meaning: 'Khiêm tốn' },
    { hanzi: '忽视', pinyin: 'hūshì', meaning: 'Xem nhẹ' },
    { hanzi: '沟通', pinyin: 'gōutōng', meaning: 'Giao tiếp' },
    { hanzi: '效率', pinyin: 'xiàolǜ', meaning: 'Hiệu suất' },
    { hanzi: '趋势', pinyin: 'qūshì', meaning: 'Xu hướng' },
    { hanzi: '智慧', pinyin: 'zhìhuì', meaning: 'Trí tuệ' },
  ],
};

/* =============== GAME 3: TONE DETECTIVE =============== */
export interface ToneQuestion {
  hanzi: string;
  syllablePlain: string;
  pinyin: string;
  meaning: string;
  tone: 1 | 2 | 3 | 4;
}

export const TONE_QUESTIONS_BY_TIER: Record<DuHoaKyTier, ToneQuestion[]> = {
  beginner: [
    { hanzi: '妈', syllablePlain: 'ma', pinyin: 'mā', meaning: 'Mẹ', tone: 1 },
    { hanzi: '茶', syllablePlain: 'cha', pinyin: 'chá', meaning: 'Trà', tone: 2 },
    { hanzi: '水', syllablePlain: 'shui', pinyin: 'shuǐ', meaning: 'Nước', tone: 3 },
    { hanzi: '大', syllablePlain: 'da', pinyin: 'dà', meaning: 'To lớn', tone: 4 },
    { hanzi: '书', syllablePlain: 'shu', pinyin: 'shū', meaning: 'Sách', tone: 1 },
    { hanzi: '鱼', syllablePlain: 'yu', pinyin: 'yú', meaning: 'Cá', tone: 2 },
    { hanzi: '买', syllablePlain: 'mai', pinyin: 'mǎi', meaning: 'Mua', tone: 3 },
    { hanzi: '去', syllablePlain: 'qu', pinyin: 'qù', meaning: 'Đi', tone: 4 },
  ],
  intermediate: [
    { hanzi: '山', syllablePlain: 'shan', pinyin: 'shān', meaning: 'Núi', tone: 1 },
    { hanzi: '河', syllablePlain: 'he', pinyin: 'hé', meaning: 'Sông', tone: 2 },
    { hanzi: '北', syllablePlain: 'bei', pinyin: 'běi', meaning: 'Phương Bắc', tone: 3 },
    { hanzi: '站', syllablePlain: 'zhan', pinyin: 'zhàn', meaning: 'Nhà ga', tone: 4 },
    { hanzi: '香', syllablePlain: 'xiang', pinyin: 'xiāng', meaning: 'Thơm', tone: 1 },
    { hanzi: '甜', syllablePlain: 'tian', pinyin: 'tián', meaning: 'Ngọt', tone: 2 },
    { hanzi: '海', syllablePlain: 'hai', pinyin: 'hǎi', meaning: 'Biển', tone: 3 },
    { hanzi: '票', syllablePlain: 'piao', pinyin: 'piào', meaning: 'Vé tàu', tone: 4 },
  ],
  advanced: [
    { hanzi: '珍', syllablePlain: 'zhen', pinyin: 'zhēn', meaning: 'Quý giá', tone: 1 },
    { hanzi: '详', syllablePlain: 'xiang', pinyin: 'xiáng', meaning: 'Chi tiết', tone: 2 },
    { hanzi: '暖', syllablePlain: 'nuan', pinyin: 'nuǎn', meaning: 'Ấm áp', tone: 3 },
    { hanzi: '悟', syllablePlain: 'wu', pinyin: 'wù', meaning: 'Ngộ ra', tone: 4 },
    { hanzi: '虚', syllablePlain: 'xu', pinyin: 'xū', meaning: 'Khiêm tốn (谦虚)', tone: 1 },
    { hanzi: '诚', syllablePlain: 'cheng', pinyin: 'chéng', meaning: 'Chân thành', tone: 2 },
    { hanzi: '稳', syllablePlain: 'wen', pinyin: 'wěn', meaning: 'Vững vàng', tone: 3 },
    { hanzi: '信', syllablePlain: 'xin', pinyin: 'xìn', meaning: 'Tin tưởng', tone: 4 },
  ],
};

/* =============== GAME 4: DIMSUM ORDER SPRINT =============== */
export interface DimsumDish {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  emoji: string;
}

export const DIMSUM_MENU: DimsumDish[] = [
  { id: 'baozi', hanzi: '包子', pinyin: 'bāozi', meaning: 'Bánh bao', emoji: '🥟' },
  { id: 'jiaozi', hanzi: '饺子', pinyin: 'jiǎozi', meaning: 'Sủi cảo', emoji: '🥠' },
  { id: 'miantiao', hanzi: '面条', pinyin: 'miàntiáo', meaning: 'Mì sợi', emoji: '🍜' },
  { id: 'mifan', hanzi: '米饭', pinyin: 'mǐfàn', meaning: 'Cơm trắng', emoji: '🍚' },
  { id: 'chaye', hanzi: '热茶', pinyin: 'rèchá', meaning: 'Trà nóng', emoji: '🍵' },
  { id: 'danta', hanzi: '蛋挞', pinyin: 'dàntǎ', meaning: 'Bánh trứng', emoji: '🥧' },
  { id: 'guozhi', hanzi: '果汁', pinyin: 'guǒzhī', meaning: 'Nước ép', emoji: '🧃' },
  { id: 'shuiguo', hanzi: '水果', pinyin: 'shuǐguǒ', meaning: 'Trái cây', emoji: '🍉' },
  { id: 'tang', hanzi: '热汤', pinyin: 'rètāng', meaning: 'Canh nóng', emoji: '🍲' },
];

export interface DimsumOrder {
  orderHanzi: string;
  orderPinyin: string;
  hintVi: string;
  dishIds: string[];
}

export const DIMSUM_ORDERS_BY_TIER: Record<DuHoaKyTier, DimsumOrder[]> = {
  beginner: [
    { orderHanzi: '我要包子和热茶。', orderPinyin: 'Wǒ yào bāozi hé rèchá.', hintVi: '1 bánh bao + 1 trà nóng', dishIds: ['baozi', 'chaye'] },
    { orderHanzi: '请给我面条和果汁。', orderPinyin: 'Qǐng gěi wǒ miàntiáo hé guǒzhī.', hintVi: '1 mì sợi + 1 nước ép', dishIds: ['miantiao', 'guozhi'] },
    { orderHanzi: '我想吃饺子和米饭。', orderPinyin: 'Wǒ xiǎng chī jiǎozi hé mǐfàn.', hintVi: '1 sủi cảo + 1 cơm trắng', dishIds: ['jiaozi', 'mifan'] },
    { orderHanzi: '来一份蛋挞和水果。', orderPinyin: 'Lái yí fèn dàntǎ hé shuǐguǒ.', hintVi: '1 bánh trứng + 1 trái cây', dishIds: ['danta', 'shuiguo'] },
  ],
  intermediate: [
    { orderHanzi: '服务员，我要饺子、热汤和热茶。', orderPinyin: 'Fúwùyuán, wǒ yào jiǎozi, rètāng hé rèchá.', hintVi: 'Sủi cảo, canh nóng và trà nóng', dishIds: ['jiaozi', 'tang', 'chaye'] },
    { orderHanzi: '不吃面条，给我米饭、水果和果汁。', orderPinyin: 'Bù chī miàntiáo, gěi wǒ mǐfàn, shuǐguǒ hé guǒzhī.', hintVi: 'Không lấy mì, lấy cơm, trái cây và nước ép', dishIds: ['mifan', 'shuiguo', 'guozhi'] },
    { orderHanzi: '早茶点包子、蛋挞和热茶吧！', orderPinyin: 'Zǎochá diǎn bāozi, dàntǎ hé rèchá ba!', hintVi: 'Bữa trà sáng: bánh bao, bánh trứng, trà nóng', dishIds: ['baozi', 'danta', 'chaye'] },
    { orderHanzi: '我们先吃饺子、面条，再来一份水果。', orderPinyin: 'Wǒmen xiān chī jiǎozi, miàntiáo, zài lái yí fèn shuǐguǒ.', hintVi: 'Sủi cảo, mì sợi và trái cây', dishIds: ['jiaozi', 'miantiao', 'shuiguo'] },
  ],
  advanced: [
    { orderHanzi: '麻烦上热汤、包子和饺子，不要果汁。', orderPinyin: 'Máfan shàng rètāng, bāozi hé jiǎozi, bú yào guǒzhī.', hintVi: 'Canh nóng, bánh bao, sủi cảo (tránh nước ép)', dishIds: ['tang', 'baozi', 'jiaozi'] },
    { orderHanzi: '今天招待客人，准备热茶、蛋挞、水果和米饭。', orderPinyin: 'Jīntiān zhāodài kèrén, zhǔnbèi rèchá, dàntǎ, shuǐguǒ hé mǐfàn.', hintVi: 'Trà nóng, bánh trứng, trái cây và cơm trắng', dishIds: ['chaye', 'danta', 'shuiguo', 'mifan'] },
    { orderHanzi: '除了蛋挞以外，请把面条、热汤和热茶都端上来。', orderPinyin: 'Chúle dàntǎ yǐwài, qǐng bǎ miàntiáo, rètāng hé rèchá dōu duān shànglái.', hintVi: 'Mì sợi, canh nóng và trà nóng (trừ bánh trứng)', dishIds: ['miantiao', 'tang', 'chaye'] },
    { orderHanzi: '孩子爱吃包子、蛋挞，大人则点饺子和热茶。', orderPinyin: 'Háizi ài chī bāozi, dàntǎ, dàrén zé diǎn jiǎozi hé rèchá.', hintVi: 'Bánh bao, bánh trứng, sủi cảo và trà nóng', dishIds: ['baozi', 'danta', 'jiaozi', 'chaye'] },
  ],
};

/* =============== GAME 5: RADICAL BUILDER =============== */
export interface RadicalPuzzle {
  resultChar: string;
  pinyin: string;
  meaning: string;
  leftPart: string;
  rightPart: string;
  hintVi: string;
}

export const RADICAL_PUZZLES_BY_TIER: Record<DuHoaKyTier, RadicalPuzzle[]> = {
  beginner: [
    { resultChar: '好', pinyin: 'hǎo', meaning: 'Tốt / Đẹp', leftPart: '女', rightPart: '子', hintVi: 'Người mẹ (女) ôm con (子) là điều tốt đẹp!' },
    { resultChar: '明', pinyin: 'míng', meaning: 'Sáng / Ngày mai', leftPart: '日', rightPart: '月', hintVi: 'Mặt trời (日) + Mặt trăng (月) cùng tỏa sáng.' },
    { resultChar: '妈', pinyin: 'mā', meaning: 'Mẹ', leftPart: '女', rightPart: '马', hintVi: 'Bộ nữ (女) bên trái gợi nghĩa người phụ nữ.' },
    { resultChar: '吃', pinyin: 'chī', meaning: 'Ăn', leftPart: '口', rightPart: '乞', hintVi: 'Bộ khẩu (口) — dùng miệng để ăn.' },
    { resultChar: '休', pinyin: 'xiū', meaning: 'Nghỉ ngơi', leftPart: '亻', rightPart: '木', hintVi: 'Người (亻) tựa gốc cây (木) nghỉ mát.' },
    { resultChar: '林', pinyin: 'lín', meaning: 'Rừng cây', leftPart: '木', rightPart: '木', hintVi: 'Hai cái cây (木) đứng cạnh nhau.' },
  ],
  intermediate: [
    { resultChar: '海', pinyin: 'hǎi', meaning: 'Biển cả', leftPart: '氵', rightPart: '每', hintVi: 'Ba giọt nước (氵) chỉ vùng nước mênh mông.' },
    { resultChar: '语', pinyin: 'yǔ', meaning: 'Ngôn ngữ', leftPart: '讠', rightPart: '吾', hintVi: 'Bộ ngôn (讠) liên quan đến lời nói.' },
    { resultChar: '河', pinyin: 'hé', meaning: 'Dòng sông', leftPart: '氵', rightPart: '可', hintVi: 'Bộ thủy (氵) + 可 đọc hé.' },
    { resultChar: '晴', pinyin: 'qíng', meaning: 'Trời nắng', leftPart: '日', rightPart: '青', hintVi: 'Mặt trời (日) ló ra trên nền xanh.' },
    { resultChar: '晚', pinyin: 'wǎn', meaning: 'Buổi tối', leftPart: '日', rightPart: '免', hintVi: 'Ngày (日) dần kết thúc.' },
    { resultChar: '快', pinyin: 'kuài', meaning: 'Nhanh chóng', leftPart: '忄', rightPart: '夬', hintVi: 'Bộ tâm đứng (忄) biểu thị cảm giác nhanh vui.' },
  ],
  advanced: [
    { resultChar: '详', pinyin: 'xiáng', meaning: 'Chi tiết', leftPart: '讠', rightPart: '羊', hintVi: 'Nói năng rõ ràng tỉ mỉ (讠 + 羊).' },
    { resultChar: '珍', pinyin: 'zhēn', meaning: 'Trân quý', leftPart: '王', rightPart: '㐱', hintVi: 'Bộ ngọc (王) chỉ bảo vật quý giá.' },
    { resultChar: '传', pinyin: 'chuán', meaning: 'Lưu truyền', leftPart: '亻', rightPart: '专', hintVi: 'Bộ nhân đứng (亻) + 专.' },
    { resultChar: '谦', pinyin: 'qiān', meaning: 'Khiêm tốn', leftPart: '讠', rightPart: '兼', hintVi: 'Lời nói nhún nhường (讠 + 兼).' },
    { resultChar: '暖', pinyin: 'nuǎn', meaning: 'Ấm áp', leftPart: '日', rightPart: '爰', hintVi: 'Ánh nắng mặt trời (日) ấm áp.' },
    { resultChar: '识', pinyin: 'shí', meaning: 'Nhận thức / Tri thức', leftPart: '讠', rightPart: '只', hintVi: 'Bộ ngôn (讠) + 只.' },
  ],
};

/* =============== GAME 6: PINYIN SPEED RUSH =============== */
export interface PinyinRushItem {
  hanzi: string;
  pinyin: string;
  plain: string;
  meaning: string;
}

export const PINYIN_RUSH_BY_TIER: Record<DuHoaKyTier, PinyinRushItem[]> = {
  beginner: [
    { hanzi: '你好', pinyin: 'nǐ hǎo', plain: 'ni hao', meaning: 'Xin chào' },
    { hanzi: '谢谢', pinyin: 'xièxie', plain: 'xie xie', meaning: 'Cảm ơn' },
    { hanzi: '再见', pinyin: 'zàijiàn', plain: 'zai jian', meaning: 'Tạm biệt' },
    { hanzi: '苹果', pinyin: 'píngguǒ', plain: 'ping guo', meaning: 'Quả táo' },
    { hanzi: '火车', pinyin: 'huǒchē', plain: 'huo che', meaning: 'Tàu hỏa' },
    { hanzi: '中国', pinyin: 'Zhōngguó', plain: 'zhong guo', meaning: 'Trung Quốc' },
    { hanzi: '朋友', pinyin: 'péngyou', plain: 'peng you', meaning: 'Bạn bè' },
    { hanzi: '老师', pinyin: 'lǎoshī', plain: 'lao shi', meaning: 'Thầy/cô giáo' },
  ],
  intermediate: [
    { hanzi: '上海', pinyin: 'Shànghǎi', plain: 'shang hai', meaning: 'Thượng Hải' },
    { hanzi: '旅游', pinyin: 'lǚyóu', plain: 'lv you', meaning: 'Du lịch' },
    { hanzi: '方便', pinyin: 'fāngbiàn', plain: 'fang bian', meaning: 'Thuận tiện' },
    { hanzi: '准备', pinyin: 'zhǔnbèi', plain: 'zhun bei', meaning: 'Chuẩn bị' },
    { hanzi: '努力', pinyin: 'nǔlì', plain: 'nu li', meaning: 'Chăm chỉ' },
    { hanzi: '环境', pinyin: 'huánjìng', plain: 'huan jing', meaning: 'Môi trường' },
    { hanzi: '历史', pinyin: 'lìshǐ', plain: 'li shi', meaning: 'Lịch sử' },
    { hanzi: '文化', pinyin: 'wénhuà', plain: 'wen hua', meaning: 'Văn hóa' },
  ],
  advanced: [
    { hanzi: '印象', pinyin: 'yìnxiàng', plain: 'yin xiang', meaning: 'Ấn tượng' },
    { hanzi: '珍惜', pinyin: 'zhēnxī', plain: 'zhen xi', meaning: 'Trân trọng' },
    { hanzi: '坚持', pinyin: 'jiānchí', plain: 'jian chi', meaning: 'Kiên trì' },
    { hanzi: '谦虚', pinyin: 'qiānxū', plain: 'qian xu', meaning: 'Khiêm tốn' },
    { hanzi: '沟通', pinyin: 'gōutōng', plain: 'gou tong', meaning: 'Giao tiếp' },
    { hanzi: '欣赏', pinyin: 'xīnshǎng', plain: 'xin shang', meaning: 'Thưởng thức' },
    { hanzi: '和谐', pinyin: 'héxié', plain: 'he xie', meaning: 'Hài hòa' },
    { hanzi: '创新', pinyin: 'chuàngxīn', plain: 'chuang xin', meaning: 'Sáng tạo' },
  ],
};

export function normalizePinyinInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ü/g, 'v')
    .replace(/[^a-z]/g, '');
}

export function isPinyinAnswerCorrect(input: string, item: PinyinRushItem): boolean {
  const user = normalizePinyinInput(input);
  if (!user) return false;
  const targetA = normalizePinyinInput(item.pinyin);
  const targetB = normalizePinyinInput(item.plain);
  const userNoV = user.replace(/u/g, 'v');
  const targetNoV = targetA.replace(/u/g, 'v');
  return user === targetA || user === targetB || userNoV === targetNoV;
}

/* =============== GAME 7: SENTENCE EXPRESS =============== */
export interface SentenceExpressItem {
  tokens: string[];
  target: string;
  pinyin: string;
  meaningVi: string;
}

export const SENTENCE_EXPRESS_BY_TIER: Record<DuHoaKyTier, SentenceExpressItem[]> = {
  beginner: [
    { tokens: ['我', '喜欢', '坐火车'], target: '我喜欢坐火车。', pinyin: 'Wǒ xǐhuan zuò huǒchē.', meaningVi: 'Tớ thích đi tàu hỏa.' },
    { tokens: ['今天', '天气', '很好'], target: '今天天气很好。', pinyin: 'Jīntiān tiānqì hěn hǎo.', meaningVi: 'Hôm nay thời tiết rất đẹp.' },
    { tokens: ['我们', '去', '北京吧'], target: '我们去北京吧！', pinyin: 'Wǒmen qù Běijīng ba!', meaningVi: 'Chúng mình đi Bắc Kinh nhé!' },
    { tokens: ['爸爸', '每天', '喝茶'], target: '爸爸每天喝茶。', pinyin: 'Bàba měitiān hēchá.', meaningVi: 'Bố uống trà mỗi ngày.' },
    { tokens: ['这个', '苹果', '很好吃'], target: '这个苹果很好吃。', pinyin: 'Zhège píngguǒ hěn hǎochī.', meaningVi: 'Quả táo này rất ngon.' },
  ],
  intermediate: [
    { tokens: ['我', '把护照', '放在包里', '了'], target: '我把护照放在包里了。', pinyin: 'Wǒ bǎ hùzhào fàng zài bāo lǐ le.', meaningVi: 'Tớ đã cất hộ chiếu vào trong túi rồi.' },
    { tokens: ['桂林的', '风景', '比我想的', '更美'], target: '桂林的风景比我想的更美。', pinyin: 'Guìlín de fēngjǐng bǐ wǒ xiǎng de gèng měi.', meaningVi: 'Phong cảnh Quế Lâm đẹp hơn tớ tưởng.' },
    { tokens: ['虽然很累', '但是', '大家', '都很开心'], target: '虽然很累但是大家都很开心。', pinyin: 'Suīrán hěn lèi dànshì dàjiā dōu hěn kāixīn.', meaningVi: 'Tuy rất mệt nhưng mọi người đều vui.' },
    { tokens: ['我', '以前', '去过', '长城'], target: '我以前去过长城。', pinyin: 'Wǒ yǐqián qùguo Chángchéng.', meaningVi: 'Trước đây tớ từng đi Trường Thành rồi.' },
    { tokens: ['汉语', '越学', '越有意思'], target: '汉语越学越有意思。', pinyin: 'Hànyǔ yuè xué yuè yǒuyìsi.', meaningVi: 'Tiếng Trung càng học càng thú vị.' },
  ],
  advanced: [
    { tokens: ['这段旅程', '不仅', '开阔了眼界', '还增强了自信'], target: '这段旅程不仅开阔了眼界还增强了自信。', pinyin: 'Zhè duàn lǚchéng bùjǐn kāikuò le yǎnjiè hái zēngqiáng le zìxìn.', meaningVi: 'Hành trình này không chỉ mở rộng tầm mắt mà còn tăng sự tự tin.' },
    { tokens: ['只要', '坚持练习', '表达就会', '越来越自然'], target: '只要坚持练习表达就会越来越自然。', pinyin: 'Zhǐyào jiānchí liànxí biǎodá jiù huì yuèláiyuè zìrán.', meaningVi: 'Chỉ cần kiên trì luyện tập, cách diễn đạt sẽ ngày càng tự nhiên.' },
    { tokens: ['我们应该', '尊重并', '珍惜不同的', '传统文化'], target: '我们应该尊重并珍惜不同的传统文化。', pinyin: 'Wǒmen yīnggāi zūnzhòng bìng zhēnxī bùtóng de chuántǒng wénhuà.', meaningVi: 'Chúng ta nên tôn trọng và trân trọng các nền văn hóa truyền thống khác nhau.' },
    { tokens: ['面对挑战', '保持', '谦虚的态度', '尤为重要'], target: '面对挑战保持谦虚的态度尤为重要。', pinyin: 'Miànduì tiǎozhàn bǎochí qiānxū de tàidu yóuwéi zhòngyào.', meaningVi: 'Đối mặt thử thách, giữ thái độ khiêm tốn là vô cùng quan trọng.' },
    { tokens: ['无论多远', '大家', '都彼此', '鼓励前进'], target: '无论多远大家都彼此鼓励前进。', pinyin: 'Wúlùn duō yuǎn dàjiā dōu bǐcǐ gǔlì qiánjìn.', meaningVi: 'Dù xa đến đâu mọi người đều cổ vũ nhau tiến bước.' },
  ],
};

/* =============== GAME 8: WORD SEARCH (6x6) =============== */
export interface WordSearchWord {
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export const WORD_SEARCH_BY_TIER: Record<DuHoaKyTier, WordSearchWord[]> = {
  beginner: [
    { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'Xin chào' },
    { hanzi: '火车', pinyin: 'huǒchē', meaning: 'Tàu hỏa' },
    { hanzi: '熊猫', pinyin: 'xióngmāo', meaning: 'Gấu trúc' },
    { hanzi: '喝茶', pinyin: 'hēchá', meaning: 'Uống trà' },
  ],
  intermediate: [
    { hanzi: '风景', pinyin: 'fēngjǐng', meaning: 'Phong cảnh' },
    { hanzi: '护照', pinyin: 'hùzhào', meaning: 'Hộ chiếu' },
    { hanzi: '健康', pinyin: 'jiànkāng', meaning: 'Khỏe mạnh' },
    { hanzi: '努力', pinyin: 'nǔlì', meaning: 'Cố gắng' },
  ],
  advanced: [
    { hanzi: '珍惜', pinyin: 'zhēnxī', meaning: 'Trân trọng' },
    { hanzi: '谦虚', pinyin: 'qiānxū', meaning: 'Khiêm tốn' },
    { hanzi: '沟通', pinyin: 'gōutōng', meaning: 'Giao tiếp' },
    { hanzi: '智慧', pinyin: 'zhìhuì', meaning: 'Trí tuệ' },
  ],
};

export interface WordSearchGrid {
  size: number;
  cells: string[]; // row-major 36 chars
  placements: Record<string, number[]>; // hanzi -> cell indices
}

const FILLER_CHARS = '山河日月星风花雪天大地人心中学习书画音城北南东西古今快长高远爱笑走飞光明和美安福春秋冬夏';

export function buildWordSearchGrid(words: WordSearchWord[]): WordSearchGrid {
  const size = 6;
  const cells = Array.from({ length: size * size }, () => '');
  const placements: Record<string, number[]> = {};

  // Deterministic clean placement across distinct rows/columns so words never collide
  const layoutSlots: { row: number; col: number; dir: 'h' | 'v' }[] = [
    { row: 0, col: 1, dir: 'h' },
    { row: 2, col: 0, dir: 'h' },
    { row: 4, col: 2, dir: 'h' },
    { row: 1, col: 5, dir: 'v' },
  ];

  words.forEach((w, idx) => {
    const slot = layoutSlots[idx % layoutSlots.length];
    const chars = Array.from(w.hanzi);
    const idxs: number[] = [];
    chars.forEach((ch, step) => {
      const r = slot.dir === 'h' ? slot.row : Math.min(size - 1, slot.row + step);
      const c = slot.dir === 'h' ? Math.min(size - 1, slot.col + step) : slot.col;
      const pos = r * size + c;
      cells[pos] = ch;
      idxs.push(pos);
    });
    placements[w.hanzi] = idxs;
  });

  // Fill remaining cells deterministically
  let k = 0;
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i]) {
      cells[i] = FILLER_CHARS[(i * 7 + k * 3) % FILLER_CHARS.length];
      k++;
    }
  }
  return { size, cells, placements };
}

/* =============== GAME 9 & 10: PANDA DUEL 1v1 & GRAND LOOP QUIZ =============== */
export interface ArenaQuestion {
  promptVi: string;
  hanzi?: string;
  pinyin?: string;
  audioText?: string;
  options: string[];
  correctIndex: number;
  explainVi: string;
}

export const PANDA_DUEL_BY_TIER: Record<DuHoaKyTier, ArenaQuestion[]> = {
  beginner: [
    { promptVi: '“火车站” nghĩa là gì?', hanzi: '火车站', pinyin: 'huǒchēzhàn', audioText: '火车站', options: ['Ga tàu hỏa', 'Sân bay', 'Bến xe đạp', 'Siêu thị'], correctIndex: 0, explainVi: '火车 là tàu hỏa, 站 là trạm/nhà ga.' },
    { promptVi: 'Khi muốn cảm ơn lịch sự, em nói?', options: ['谢谢你！', '对不起！', '再见！', '没关系！'], correctIndex: 0, explainVi: '谢谢你 = Cảm ơn bạn.' },
    { promptVi: '“熊猫” là con vật nào?', hanzi: '熊猫', pinyin: 'xióngmāo', audioText: '熊猫', options: ['Gấu trúc', 'Con mèo', 'Con cá', 'Con chó'], correctIndex: 0, explainVi: '熊猫 chính là bạn ChaoBao gấu trúc!' },
    { promptVi: 'Đọc số “八十” bằng tiếng Việt?', hanzi: '八十', pinyin: 'bāshí', options: ['80', '18', '8', '100'], correctIndex: 0, explainVi: '八 (8) × 十 (10) = 80.' },
    { promptVi: 'Đáp lại lời xin lỗi “对不起” là?', options: ['没关系', '不客气', '再见', '谢谢'], correctIndex: 0, explainVi: '没关系 = Không sao đâu.' },
    { promptVi: '“喝水” có nghĩa là?', hanzi: '喝水', pinyin: 'hē shuǐ', audioText: '喝水', options: ['Uống nước', 'Ăn cơm', 'Đi ngủ', 'Đọc sách'], correctIndex: 0, explainVi: '喝 = uống, 水 = nước.' },
    { promptVi: '“明天见” dùng khi nào?', hanzi: '明天见', pinyin: 'míngtiān jiàn', options: ['Chào tạm biệt hẹn ngày mai', 'Chúc ăn ngon miệng', 'Hỏi đường đi', 'Hỏi giá tiền'], correctIndex: 0, explainVi: '明天见 = Ngày mai gặp lại nhé.' },
  ],
  intermediate: [
    { promptVi: 'Cặp từ nào diễn tả “càng … càng …”? ', options: ['越……越……', '虽然……但是……', '因为……所以……', '不仅……而且……'], correctIndex: 0, explainVi: 'Ví dụ: 越学越有意思 (càng học càng thú vị).' },
    { promptVi: '“护照” nghĩa là gì khi đi qua cửa khẩu?', hanzi: '护照', pinyin: 'hùzhào', audioText: '护照', options: ['Hộ chiếu', 'Vé tàu', 'Bản đồ', 'Hành lý'], correctIndex: 0, explainVi: '护照 (hùzhào) là giấy tờ xuất nhập cảnh.' },
    { promptVi: 'Chọn câu đúng ngữ pháp chữ 比:', options: ['桂林比这里更漂亮。', '桂林比这里很漂亮。', '桂林这里比漂亮。', '桂林漂亮比这里。'], correctIndex: 0, explainVi: 'Trong câu so sánh chữ 比 không dùng 很.' },
    { promptVi: '“风景” nghĩa là?', hanzi: '风景', pinyin: 'fēngjǐng', audioText: '风景', options: ['Phong cảnh', 'Thời tiết', 'Thành phố', 'Phương tiện'], correctIndex: 0, explainVi: '风景 dùng miêu tả cảnh đẹp thiên nhiên.' },
    { promptVi: 'Muốn nói “tớ đã ăn xong cơm rồi” dùng bổ ngữ nào?', options: ['我吃完饭了。', '我吃好去。', '我饭完吃了。', '我把吃完了。'], correctIndex: 0, explainVi: 'Động từ + 完 chỉ hành động hoàn tất.' },
    { promptVi: '“习惯” có nghĩa là?', hanzi: '习惯', pinyin: 'xíguàn', options: ['Thói quen / Quen với', 'Sức khỏe', 'Hy vọng', 'Lịch sự'], correctIndex: 0, explainVi: 'Ví dụ: 好习惯 (thói quen tốt).' },
    { promptVi: '“方便” dùng để miêu tả điều gì?', hanzi: '方便', pinyin: 'fāngbiàn', options: ['Thuận tiện', 'Ngon miệng', 'Đắt đỏ', 'Nguy hiểm'], correctIndex: 0, explainVi: '交通很方便 = Giao thông rất thuận tiện.' },
  ],
  advanced: [
    { promptVi: 'Phân biệt từ: “……三分钟” (kéo dài không ngắt quãng) dùng?', options: ['持续', '继续', '连续', '陆续'], correctIndex: 0, explainVi: '持续 nhấn mạnh duy trì liên tục trong một khoảng thời gian.' },
    { promptVi: '“谦虚” trái nghĩa với từ nào?', hanzi: '谦虚', pinyin: 'qiānxū', options: ['骄傲 (kiêu ngạo)', '认真 (chăm chỉ)', '勇敢 (dũng cảm)', '温和 (ôn hòa)'], correctIndex: 0, explainVi: '谦虚 = khiêm tốn; 骄傲 = kiêu ngạo.' },
    { promptVi: 'Cụm từ cố định “开阔眼界” nghĩa là?', hanzi: '开阔眼界', pinyin: 'kāikuò yǎnjiè', options: ['Mở rộng tầm mắt', 'Đóng cửa nghỉ ngơi', 'Tiết kiệm thời gian', 'Chăm sóc sức khỏe'], correctIndex: 0, explainVi: 'Rất hay dùng trong bài văn HSK 5 về du lịch và đọc sách.' },
    { promptVi: 'Chọn phó từ nghĩa “không ngờ / trái lại”:', options: ['反而', '从而', '然而', '而且'], correctIndex: 0, explainVi: '反而 (fǎn\'ér) chỉ kết quả ngược lại với dự đoán.' },
    { promptVi: '“沟通” dùng khi nói về việc?', hanzi: '沟通', pinyin: 'gōutōng', options: ['Giao tiếp, trao đổi', 'Nấu ăn', 'Trồng cây', 'Mua sắm'], correctIndex: 0, explainVi: 'Ví dụ: 多沟通才能互相理解.' },
    { promptVi: 'Chọn câu chuẩn HSK 5 dùng “否则”:', options: ['快出发吧，否则会误车。', '虽然下雨，否则我去了。', '因为努力，否则成功了。', '不仅便宜，否则好吃。'], correctIndex: 0, explainVi: '否则 = nếu không thì (cảnh báo hậu quả).' },
    { promptVi: '“珍惜” đi tự nhiên nhất với danh từ nào?', hanzi: '珍惜', pinyin: 'zhēnxī', options: ['时间和友谊 (thời gian & tình bạn)', '空气和水龙头', '椅子和桌子', '窗户和门'], correctIndex: 0, explainVi: '珍惜 luôn dùng cho điều quý giá trừu tượng: thời gian, cơ hội, tình bạn.' },
  ],
};

export const GRAND_LOOP_BY_TIER: Record<DuHoaKyTier, ArenaQuestion[]> = {
  beginner: [
    { promptVi: 'Ga khởi hành chuyến tàu ở biên giới Việt – Trung là?', hanzi: '东兴 · 芒街', pinyin: 'Dōngxīng · Mángjiē', options: ['Đông Hưng / Móng Cái', 'Bắc Kinh', 'Thượng Hải', 'Thâm Quyến'], correctIndex: 0, explainVi: 'Chuyến tàu Du Hoa Ký khởi hành từ Móng Cái – Đông Hưng.' },
    { promptVi: '“请给我一碗面条” nghĩa là gì?', hanzi: '请给我一碗面条。', pinyin: 'Qǐng gěi wǒ yì wǎn miàntiáo.', audioText: '请给我一碗面条。', options: ['Cho tôi một bát mì nhé', 'Cho tôi hai ly trà', 'Tính tiền giúp tôi', 'Chỗ này bao nhiêu tiền'], correctIndex: 0, explainVi: '一碗面条 = một bát mì.' },
    { promptVi: 'Ga quê hương của gấu trúc ChaoBao là?', hanzi: '成都', pinyin: 'Chéngdū', options: ['Thành Đô (Tứ Xuyên)', 'Quảng Châu', 'Hàng Châu', 'Tây An'], correctIndex: 0, explainVi: 'Thành Đô nổi tiếng với loài gấu trúc dễ thương!' },
    { promptVi: 'Chữ “明” (sáng) ghép từ hai bộ nào?', options: ['日 + 月', '木 + 木', '女 + 子', '口 + 水'], correctIndex: 0, explainVi: 'Mặt trời 日 và Mặt trăng 月 tạo nên chữ 明.' },
    { promptVi: 'Đi tàu về đích tại cửa khẩu phía Bắc Việt Nam là?', hanzi: '河口 · 老街', pinyin: 'Hékǒu · Lǎojiē', options: ['Hà Khẩu / Lào Cai', 'Hải Phòng', 'Đà Nẵng', 'Cần Thơ'], correctIndex: 0, explainVi: 'Hành trình khép vòng tại Hà Khẩu – Lào Cai.' },
    { promptVi: '“一路顺风” dùng để chúc ai điều gì?', hanzi: '一路顺风！', pinyin: 'Yílù shùnfēng!', audioText: '一路顺风！', options: ['Thượng lộ bình an', 'Chúc ngủ ngon', 'Chúc mừng năm mới', 'Chúc ăn ngon'], correctIndex: 0, explainVi: 'Câu chúc kinh điển mỗi khi lên đường đi xa!' },
  ],
  intermediate: [
    { promptVi: 'Tại Quế Lâm, cảnh sắc nổi tiếng được khen là “桂林山水甲天下” nghĩa là?', hanzi: '桂林山水甲天下', pinyin: 'Guìlín shānshuǐ jiǎ tiānxià', options: ['Non nước Quế Lâm đẹp nhất thiên hạ', 'Quế Lâm có nhiều tàu điện', 'Thức ăn Quế Lâm rất cay', 'Quế Lâm mùa đông rất lạnh'], correctIndex: 0, explainVi: '山水 = non nước; 甲天下 = đứng đầu thiên hạ.' },
    { promptVi: 'Khi hỏi đường ra ga, câu nào lịch sự nhất?', options: ['请问，火车站怎么走？', '火车站在哪快说！', '给我去火车站！', '走火车站吗？'], correctIndex: 0, explainVi: '请问 + địa điểm + 怎么走? là mẫu chuẩn HSK 2–3.' },
    { promptVi: 'Chọn câu đúng nghĩa “Mỗi khi mệt thì nghỉ ngơi một chút”:', options: ['累了就休息一下。', '休息就累了。', '因为休息所以累。', '把休息累一下。'], correctIndex: 0, explainVi: '……了就…… biểu thị điều kiện nối tiếp tự nhiên.' },
    { promptVi: 'Thành phố nổi tiếng với Tây Hồ và trà Long Tỉnh là?', hanzi: '杭州', pinyin: 'Hángzhōu', options: ['Hàng Châu', 'Tây An', 'Nam Ninh', 'Lào Cai'], correctIndex: 0, explainVi: 'Tây Hồ (西湖) là biểu tượng thơ mộng của Hàng Châu.' },
    { promptVi: '“我把作业写完了” dùng chữ 把 để nhấn mạnh điều gì?', options: ['Kết quả xử lý tác động lên bài tập (đã viết xong)', 'Thời gian làm bài', 'Địa điểm làm bài', 'Giá tiền quyển vở'], correctIndex: 0, explainVi: 'Câu chữ 把 luôn có kết quả rõ ràng sau động từ.' },
    { promptVi: 'Khởi đầu Con đường Tơ lụa cổ kính là thành phố?', hanzi: '西安', pinyin: "Xī'ān", options: ['Tây An', 'Quảng Châu', 'Đông Hưng', 'Nam Ninh'], correctIndex: 0, explainVi: 'Tây An là cố đô nổi tiếng giàu lịch sử.' },
  ],
  advanced: [
    { promptVi: 'Thành ngữ nào mô tả trải nghiệm thực tế đáng giá hơn chỉ đọc sách?', options: ['读万卷书，行万里路', '一举两得', '半途而废', '马马虎虎'], correctIndex: 0, explainVi: 'Đọc vạn quyển sách, đi vạn dặm đường.' },
    { promptVi: 'Chọn từ nối phù hợp: “她不仅普通话标准，___对历史文化很有研究。”', options: ['而且', '否则', '尽管', '除非'], correctIndex: 0, explainVi: '不仅……而且…… biểu thị tầng tiến.' },
    { promptVi: '“这次环游让我受益匪浅” nghĩa là?', hanzi: '受益匪浅', pinyin: 'shòuyì fěiqiǎn', options: ['Thu hoạch được rất nhiều lợi ích sâu sắc', 'Bị trễ tàu giữa đường', 'Quên mang hộ chiếu', 'Tiêu hết tiền tiêu vặt'], correctIndex: 0, explainVi: '受益匪浅 = thu được lợi ích không nhỏ (thành ngữ HSK 5).' },
    { promptVi: 'Phân biệt “偶尔” và “偶然” trong “我们___在车站遇见老朋友。”:', options: ['偶然 (tình cờ ngẫu nhiên)', '偶尔 (thỉnh thoảng lặp lại)', '突然 (đột ngột)', '必然 (tất yếu)'], correctIndex: 0, explainVi: 'Gặp gỡ tình cờ ngoài ý muốn dùng 偶然.' },
    { promptVi: 'Chọn câu diễn đạt chuẩn phong cách HSK 5:', options: ['在旅途中，学会冷静应对变化十分重要。', '在旅途中，冷静很重要被变化。', '因为旅途，所以很比冷静。', '把变化冷静十分重要。'], correctIndex: 0, explainVi: 'Cấu trúc 在……中，……十分重要 rất tự nhiên.' },
    { promptVi: '“一路平安，后会有期！” mang sắc thái nào?', hanzi: '后会有期', pinyin: 'hòuhuì yǒuqī', options: ['Chúc thượng lộ bình an, hẹn ngày tái ngộ!', 'Đừng bao giờ gặp lại nữa', 'Hãy quay về ngay', 'Hôm nay trời mưa rồi'], correctIndex: 0, explainVi: '后会有期 = sẽ có ngày gặp lại (lời chào tạm biệt tao nhã).' },
  ],
};
