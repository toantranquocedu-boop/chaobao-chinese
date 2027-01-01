/**
 * Du Hoa Ky Expansion:
 * - 5 Secret Bonus Stations (Ga 11..15) unlocked by collecting passport stamps
 * - Full 3-tier game datasets (HSK 1–2, HSK 3–4, HSK 5) for all 5 new games
 * - 15 Cultural Postcards (story, landmark, local food, fun fact, travel Chinese phrase)
 * - Rank / Benchmark / Mistake key helpers
 */

import {
  DUHOAKY_STATIONS,
  type ArenaQuestion,
  type DuHoaKyStation,
  type DuHoaKyTier,
} from './duHoaKyData';

export const DUHOAKY_SECRET_STATIONS: DuHoaKyStation[] = [
  {
    id: 'dhk-kunming',
    order: 11,
    cityVi: 'Côn Minh',
    cityZh: '昆明',
    pinyin: 'Kūnmíng',
    provinceVi: 'Vân Nam · Bí mật',
    highlightVi: 'Thành phố mùa xuân ngập tràn hoa nở quanh năm',
    gameType: 'flower-market',
    category: 'secret',
    gameTitleVi: 'Chợ Hoa Đồng – Trái Nghĩa',
    gameDescVi: 'Nối nhanh cặp từ trái nghĩa hoặc đồng nghĩa để gom hoa Xuân Thành và giữ chuỗi combo.',
    stampChar: '春',
    accent: '#db2777',
    xpReward: 65,
    coinsReward: 32,
    mapX: 260,
    mapY: 316,
    isSecret: true,
    requiredStamps: 3,
    branchFromId: 'dhk-nanning',
  },
  {
    id: 'dhk-lijiang',
    order: 12,
    cityVi: 'Lệ Giang',
    cityZh: '丽江',
    pinyin: 'Lìjiāng',
    provinceVi: 'Vân Nam · Bí mật',
    highlightVi: 'Cổ trấn ánh đèn lồng soi bóng tuyết sơn Ngọc Long',
    gameType: 'cloze-lantern',
    category: 'secret',
    gameTitleVi: 'Đèn Lồng Điền Chỗ Trống',
    gameDescVi: 'Thắp sáng dãy lồng đèn cổ trấn bằng cách chọn đúng từ còn thiếu trong câu ngữ cảnh.',
    stampChar: '丽',
    accent: '#be123c',
    xpReward: 70,
    coinsReward: 35,
    mapX: 90,
    mapY: 74,
    isSecret: true,
    requiredStamps: 5,
    branchFromId: 'dhk-laocai',
  },
  {
    id: 'dhk-chongqing',
    order: 13,
    cityVi: 'Trùng Khánh',
    cityZh: '重庆',
    pinyin: 'Chóngqìng',
    provinceVi: 'Tây Nam · Bí mật',
    highlightVi: 'Thành phố 8D với tàu điện lao xuyên qua tòa nhà',
    gameType: 'speed-sort',
    category: 'secret',
    gameTitleVi: 'Phân Loại Tàu Điện 8D',
    gameDescVi: 'Phân làn nhanh mỗi từ vào đúng toa: Danh từ, Động từ hay Tính từ trước khi hết giờ!',
    stampChar: '渝',
    accent: '#ea580c',
    xpReward: 75,
    coinsReward: 38,
    mapX: 388,
    mapY: 174,
    isSecret: true,
    requiredStamps: 6,
    branchFromId: 'dhk-chengdu',
  },
  {
    id: 'dhk-harbin',
    order: 14,
    cityVi: 'Cáp Nhĩ Tân',
    cityZh: '哈尔滨',
    pinyin: "Hā'ěrbīn",
    provinceVi: 'Hắc Long Giang · Bí mật',
    highlightVi: 'Lâu đài băng đăng lung linh phương Bắc',
    gameType: 'ice-scramble',
    category: 'secret',
    gameTitleVi: 'Ghép Khối Băng 4 Chữ',
    gameDescVi: 'Sắp xếp 4 khối băng chữ Hán thành cụm từ / thành ngữ chuẩn xác trước khi tuyết tan.',
    stampChar: '冰',
    accent: '#0891b2',
    xpReward: 80,
    coinsReward: 42,
    mapX: 868,
    mapY: 82,
    isSecret: true,
    requiredStamps: 8,
    branchFromId: 'dhk-beijing',
  },
  {
    id: 'dhk-dunhuang',
    order: 15,
    cityVi: 'Đôn Hoàng',
    cityZh: '敦煌',
    pinyin: 'Dūnhuáng',
    provinceVi: 'Cam Túc · Trùm cuối',
    highlightVi: 'Ốc đảo Con Đường Tơ Lụa & hang đá Mạc Cao',
    gameType: 'boss-silkroad',
    category: 'secret',
    gameTitleVi: 'Trùm Tơ Lụa 10 Câu',
    gameDescVi: 'Đại chiến 10 câu liên hoàn tốc độ với 3 tim máu — vượt qua để nhận huy hiệu Huyền Thoại!',
    stampChar: '丝',
    accent: '#b45309',
    xpReward: 120,
    coinsReward: 65,
    mapX: 215,
    mapY: 48,
    isSecret: true,
    requiredStamps: 10,
    branchFromId: 'dhk-xian',
  },
];

export const ALL_DUHOAKY_STATIONS: DuHoaKyStation[] = [
  ...DUHOAKY_STATIONS,
  ...DUHOAKY_SECRET_STATIONS,
];

export function isStationUnlocked(station: DuHoaKyStation, mainStampedCount: number): boolean {
  if (!station.isSecret) return true;
  return mainStampedCount >= (station.requiredStamps ?? 0);
}

export function computeRankFromPct(pct: number): 'S' | 'A' | 'B' | 'C' {
  if (pct >= 95) return 'S';
  if (pct >= 80) return 'A';
  if (pct >= 60) return 'B';
  return 'C';
}

export function getStationGoldBenchmark(station: DuHoaKyStation, tier: DuHoaKyTier): number {
  const tierMul = tier === 'advanced' ? 1.3 : tier === 'intermediate' ? 1.15 : 1;
  const base = station.isSecret ? 950 : 750;
  return Math.round(base * tierMul);
}

export function createMistakeKey(stationId: string, prompt: string, answer: string): string {
  const norm = `${stationId}::${prompt}::${answer}`
    .toLowerCase()
    .replace(/\s+/g, '')
    .slice(0, 120);
  return norm;
}

/* ==================== GAME 11: FLOWER MARKET (SYNONYM / ANTONYM) ==================== */
export interface FlowerPair {
  id: string;
  mode: 'antonym' | 'synonym';
  leftZh: string;
  leftPy: string;
  leftVi: string;
  rightZh: string;
  rightPy: string;
  rightVi: string;
}

export const FLOWER_PAIRS_BY_TIER: Record<DuHoaKyTier, FlowerPair[]> = {
  beginner: [
    { id: 'fb1', mode: 'antonym', leftZh: '大', leftPy: 'dà', leftVi: 'to / lớn', rightZh: '小', rightPy: 'xiǎo', rightVi: 'nhỏ' },
    { id: 'fb2', mode: 'antonym', leftZh: '冷', leftPy: 'lěng', leftVi: 'lạnh', rightZh: '热', rightPy: 'rè', rightVi: 'nóng' },
    { id: 'fb3', mode: 'antonym', leftZh: '多', leftPy: 'duō', leftVi: 'nhiều', rightZh: '少', rightPy: 'shǎo', rightVi: 'ít' },
    { id: 'fb4', mode: 'antonym', leftZh: '快', leftPy: 'kuài', leftVi: 'nhanh', rightZh: '慢', rightPy: 'màn', rightVi: 'chậm' },
    { id: 'fb5', mode: 'antonym', leftZh: '高', leftPy: 'gāo', leftVi: 'cao', rightZh: '矮', rightPy: 'ǎi', rightVi: 'thấp' },
    { id: 'fb6', mode: 'antonym', leftZh: '早', leftPy: 'zǎo', leftVi: 'sớm', rightZh: '晚', rightPy: 'wǎn', rightVi: 'muộn' },
  ],
  intermediate: [
    { id: 'fi1', mode: 'antonym', leftZh: '容易', leftPy: 'róngyì', leftVi: 'dễ dàng', rightZh: '困难', rightPy: 'kùnnan', rightVi: 'khó khăn' },
    { id: 'fi2', mode: 'antonym', leftZh: '安静', leftPy: 'ānjìng', leftVi: 'yên tĩnh', rightZh: '热闹', rightPy: 'rènao', rightVi: 'náo nhiệt' },
    { id: 'fi3', mode: 'antonym', leftZh: '便宜', leftPy: 'piányi', leftVi: 'rẻ', rightZh: '贵', rightPy: 'guì', rightVi: 'đắt' },
    { id: 'fi4', mode: 'synonym', leftZh: '开始', leftPy: 'kāishǐ', leftVi: 'bắt đầu', rightZh: '起步', rightPy: 'qǐbù', rightVi: 'khởi đầu' },
    { id: 'fi5', mode: 'antonym', leftZh: '安全', leftPy: 'ānquán', leftVi: 'an toàn', rightZh: '危险', rightPy: 'wēixiǎn', rightVi: 'nguy hiểm' },
    { id: 'fi6', mode: 'synonym', leftZh: '帮助', leftPy: 'bāngzhù', leftVi: 'giúp đỡ', rightZh: '帮忙', rightPy: 'bāngmáng', rightVi: 'hỗ trợ' },
  ],
  advanced: [
    { id: 'fa1', mode: 'antonym', leftZh: '谦虚', leftPy: 'qiānxū', leftVi: 'khiêm tốn', rightZh: '骄傲', rightPy: 'jiāo\'ào', rightVi: 'kiêu ngạo' },
    { id: 'fa2', mode: 'antonym', leftZh: '乐观', leftPy: 'lèguān', leftVi: 'lạc quan', rightZh: '悲观', rightPy: 'bēiguān', rightVi: 'bi quan' },
    { id: 'fa3', mode: 'synonym', leftZh: '珍惜', leftPy: 'zhēnxī', leftVi: 'trân trọng', rightZh: '爱惜', rightPy: 'àixī', rightVi: 'quý trọng' },
    { id: 'fa4', mode: 'antonym', leftZh: '粗糙', leftPy: 'cūcāo', leftVi: 'thô ráp', rightZh: '细腻', rightPy: 'xìnì', rightVi: 'tinh tế' },
    { id: 'fa5', mode: 'synonym', leftZh: '显然', leftPy: 'xiǎnrán', leftVi: 'rõ ràng', rightZh: '明显', rightPy: 'míngxiǎn', rightVi: 'hiển nhiên' },
    { id: 'fa6', mode: 'antonym', leftZh: '节约', leftPy: 'jiéyuē', leftVi: 'tiết kiệm', rightZh: '浪费', rightPy: 'làngfèi', rightVi: 'lãng phí' },
  ],
};

/* ==================== GAME 12: LANTERN CLOZE (CONTEXT FILL-IN-THE-BLANK) ==================== */
export interface LanternClozeItem {
  id: string;
  before: string;
  after: string;
  pinyin: string;
  meaningVi: string;
  options: string[];
  correctIndex: number;
  explainVi: string;
}

export const LANTERN_CLOZE_BY_TIER: Record<DuHoaKyTier, LanternClozeItem[]> = {
  beginner: [
    { id: 'lb1', before: '晚上古镇的灯笼很', after: '。', pinyin: 'Wǎnshang gǔzhèn de dēnglong hěn ___.', meaningVi: 'Buổi tối đèn lồng cổ trấn rất đẹp.', options: ['漂亮', '喝水', '睡觉', '昨天'], correctIndex: 0, explainVi: '漂亮 (piàoliang) = đẹp đẽ.' },
    { id: 'lb2', before: '我想去丽江', after: '雪山。', pinyin: 'Wǒ xiǎng qù Lìjiāng ___ xuěshān.', meaningVi: 'Tớ muốn đi Lệ Giang ngắm núi tuyết.', options: ['看', '吃', '听', '读'], correctIndex: 0, explainVi: '看雪山 = ngắm/xem núi tuyết.' },
    { id: 'lb3', before: '这里的天气不冷也', after: '热。', pinyin: 'Zhèlǐ de tiānqì bù lěng yě ___ rè.', meaningVi: 'Thời tiết ở đây không lạnh cũng không nóng.', options: ['不', '很', '是', '有'], correctIndex: 0, explainVi: 'Mẫu “不 A 也不 B” = không A cũng không B.' },
    { id: 'lb4', before: '请给我一', after: '热茶。', pinyin: 'Qǐng gěi wǒ yì ___ rè chá.', meaningVi: 'Cho tôi một ly trà nóng nhé.', options: ['杯', '本', '只', '条'], correctIndex: 0, explainVi: '一杯茶 dùng lượng từ 杯 (bēi) cho đồ uống.' },
    { id: 'lb5', before: '我们明天上午', after: '点出发。', pinyin: 'Wǒmen míngtiān shàngwǔ ___ diǎn chūfā.', meaningVi: 'Sáng mai 8 giờ chúng ta khởi hành.', options: ['八', '谁', '哪', '忙'], correctIndex: 0, explainVi: '八点 = 8 giờ.' },
    { id: 'lb6', before: '谢谢你的', after: '！', pinyin: 'Xièxie nǐ de ___!', meaningVi: 'Cảm ơn món quà của bạn!', options: ['礼物', '天气', '火车', '椅子'], correctIndex: 0, explainVi: '礼物 (lǐwù) = món quà.' },
  ],
  intermediate: [
    { id: 'li1', before: '虽然路上有点累，', after: '风景非常迷人。', pinyin: 'Suīrán lùshang yǒudiǎn lèi, ___ fēngjǐng fēicháng mírén.', meaningVi: 'Tuy đi đường hơi mệt, nhưng phong cảnh vô cùng mê hoặc.', options: ['但是', '因为', '所以', '如果'], correctIndex: 0, explainVi: 'Cặp liên từ kinh điển 虽然……但是……' },
    { id: 'li2', before: '她一边走，', after: '拍照留念。', pinyin: 'Tā yìbiān zǒu, ___ pāizhào liúniàn.', meaningVi: 'Bạn ấy vừa đi vừa chụp ảnh lưu niệm.', options: ['一边', '或者', '而且', '还是'], correctIndex: 0, explainVi: '一边……一边…… diễn tả hai hành động song song.' },
    { id: 'li3', before: '游客们对古镇的建筑', after: '了浓厚的兴趣。', pinyin: 'Yóukèmen duì gǔzhèn de jiànzhù ___ le nónghòu de xìngqù.', meaningVi: 'Du khách nảy sinh hứng thú sâu sắc với kiến trúc cổ trấn.', options: ['产生', '发生', '发现', '出现'], correctIndex: 0, explainVi: '产生兴趣 là cụm kết hợp cố định.' },
    { id: 'li4', before: '只有早点出发，', after: '能赶上日出。', pinyin: 'Zhǐyǒu zǎodiǎn chūfā, ___ néng gǎnshàng rìchū.', meaningVi: 'Chỉ khi xuất phát sớm mới kịp đón bình minh.', options: ['才', '就', '再', '却'], correctIndex: 0, explainVi: '只有……才…… (chỉ có... mới...).' },
    { id: 'li5', before: '请把这张照片', after: '给爷爷奶奶。', pinyin: 'Qǐng bǎ zhè zhāng zhàopiàn ___ gěi yéye nǎinai.', meaningVi: 'Hãy gửi bức ảnh này cho ông bà nhé.', options: ['发', '坐', '穿', '跑'], correctIndex: 0, explainVi: '发给 = gửi cho (ảnh, tin nhắn).' },
    { id: 'li6', before: '夜晚的小桥', after: '白天更加安静。', pinyin: 'Yèwǎn de xiǎoqiáo ___ báitiān gèngjiā ānjìng.', meaningVi: 'Cây cầu nhỏ ban đêm yên tĩnh hơn cả ban ngày.', options: ['比', '跟', '离', '向'], correctIndex: 0, explainVi: 'A 比 B 更加 + tính từ (so sánh hơn).' },
  ],
  advanced: [
    { id: 'la1', before: '这座古镇', after: '了数百年的历史变迁。', pinyin: 'Zhè zuò gǔzhèn ___ le shùbǎi nián de lìshǐ biànqiān.', meaningVi: 'Cổ trấn này đã chứng kiến hàng trăm năm biến thiên lịch sử.', options: ['见证', '证明', '保证', '象征'], correctIndex: 0, explainVi: '见证历史 = chứng kiến lịch sử.' },
    { id: 'la2', before: '尽管天气转凉，游客的热情', after: '丝毫不减。', pinyin: 'Jǐnguǎn tiānqì zhuǎnliáng, yóukè de rèqíng ___ sīháo bù jiǎn.', meaningVi: 'Dẫu thời tiết trở lạnh, sự hào hứng của du khách vẫn không hề giảm.', options: ['依然', '偶然', '居然', '突然'], correctIndex: 0, explainVi: '依然 = vẫn như cũ, không thay đổi.' },
    { id: 'la3', before: '保护传统文化与现代旅游', after: '矛盾，反而可以互补。', pinyin: 'Bǎohù chuántǒng wénhuà yǔ xiàndài lǚyóu ___ máodùn, fǎn\'ér kěyǐ hùbǔ.', meaningVi: 'Bảo tồn văn hóa truyền thống và du lịch hiện đại chẳng hề mâu thuẫn, trái lại có thể bổ sung nhau.', options: ['并非', '除非', '究竟', '既然'], correctIndex: 0, explainVi: '并非 = tuyệt đối không phải là.' },
    { id: 'la4', before: '每一盏灯笼都', after: '着当地人对美好生活的期盼。', pinyin: 'Měi yì zhǎn dēnglong dōu ___ zhe dāngdìrén duì měihǎo shēnghuó de qīpàn.', meaningVi: 'Mỗi chiếc đèn lồng đều gửi gắm kỳ vọng về cuộc sống tốt đẹp của người dân địa phương.', options: ['寄托', '托运', '依赖', '反映'], correctIndex: 0, explainVi: '寄托着期盼/希望 = gửi gắm mong ước.' },
    { id: 'la5', before: '只有深入了解当地习俗，', after: '真正体会旅行的意义。', pinyin: 'Zhǐyǒu shēnrù liǎojiě dāngdì xísú, ___ zhēnzhèng tǐhuì lǚxíng de yìyì.', meaningVi: 'Chỉ khi hiểu sâu phong tục địa phương mới cảm nhận trọn vẹn ý nghĩa chuyến đi.', options: ['才能', '否则', '以便', '免得'], correctIndex: 0, explainVi: '只有……才能…… chuẩn HSK 5.' },
    { id: 'la6', before: '小河边传来一阵阵', after: '的民谣歌声。', pinyin: 'Xiǎohébiān chuánlái yí zhènzhèn ___ de mínyáo gēshēng.', meaningVi: 'Bên dòng sông nhỏ vang lên từng đợt tiếng hát dân ca du dương.', options: ['悠扬', '焦急', '严厉', '粗心'], correctIndex: 0, explainVi: '悠扬 (yōuyáng) = ngân nga du dương (âm nhạc).' },
  ],
};

/* ==================== GAME 13: SPEED SORT (PARTS OF SPEECH) ==================== */
export type WordPos = 'noun' | 'verb' | 'adj';

export interface SpeedSortItem {
  hanzi: string;
  pinyin: string;
  meaning: string;
  pos: WordPos;
}

export const SPEED_SORT_BY_TIER: Record<DuHoaKyTier, SpeedSortItem[]> = {
  beginner: [
    { hanzi: '火车', pinyin: 'huǒchē', meaning: 'tàu hỏa', pos: 'noun' },
    { hanzi: '学习', pinyin: 'xuéxí', meaning: 'học tập', pos: 'verb' },
    { hanzi: '开心', pinyin: 'kāixīn', meaning: 'vui vẻ', pos: 'adj' },
    { hanzi: '朋友', pinyin: 'péngyou', meaning: 'bạn bè', pos: 'noun' },
    { hanzi: '跑步', pinyin: 'pǎobù', meaning: 'chạy bộ', pos: 'verb' },
    { hanzi: '漂亮', pinyin: 'piàoliang', meaning: 'đẹp', pos: 'adj' },
    { hanzi: '苹果', pinyin: 'píngguǒ', meaning: 'quả táo', pos: 'noun' },
    { hanzi: '唱歌', pinyin: 'chànggē', meaning: 'ca hát', pos: 'verb' },
    { hanzi: '好吃', pinyin: 'hǎochī', meaning: 'ngon', pos: 'adj' },
    { hanzi: '老师', pinyin: 'lǎoshī', meaning: 'thầy/cô giáo', pos: 'noun' },
  ],
  intermediate: [
    { hanzi: '文化', pinyin: 'wénhuà', meaning: 'văn hóa', pos: 'noun' },
    { hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', pos: 'verb' },
    { hanzi: '丰富', pinyin: 'fēngfù', meaning: 'phong phú', pos: 'adj' },
    { hanzi: '机会', pinyin: 'jīhuì', meaning: 'cơ hội', pos: 'noun' },
    { hanzi: '选择', pinyin: 'xuǎnzé', meaning: 'lựa chọn', pos: 'verb' },
    { hanzi: '认真', pinyin: 'rènzhēn', meaning: 'nghiêm túc', pos: 'adj' },
    { hanzi: '经验', pinyin: 'jīngyàn', meaning: 'kinh nghiệm', pos: 'noun' },
    { hanzi: '坚持', pinyin: 'jiānchí', meaning: 'kiên trì', pos: 'verb' },
    { hanzi: '热情', pinyin: 'rèqíng', meaning: 'nhiệt tình', pos: 'adj' },
    { hanzi: '地图', pinyin: 'dìtú', meaning: 'bản đồ', pos: 'noun' },
  ],
  advanced: [
    { hanzi: '效率', pinyin: 'xiàolǜ', meaning: 'hiệu suất', pos: 'noun' },
    { hanzi: '克服', pinyin: 'kèfú', meaning: 'khắc phục', pos: 'verb' },
    { hanzi: '宝贵', pinyin: 'bǎoguì', meaning: 'quý báu', pos: 'adj' },
    { hanzi: '原则', pinyin: 'yuánzé', meaning: 'nguyên tắc', pos: 'noun' },
    { hanzi: '承担', pinyin: 'chéngdān', meaning: 'đảm nhận', pos: 'verb' },
    { hanzi: '冷静', pinyin: 'lěngjìng', meaning: 'bình tĩnh', pos: 'adj' },
    { hanzi: '氛围', pinyin: 'fēnwéi', meaning: 'bầu không khí', pos: 'noun' },
    { hanzi: '珍惜', pinyin: 'zhēnxī', meaning: 'trân quý', pos: 'verb' },
    { hanzi: '独特', pinyin: 'dútè', meaning: 'độc đáo', pos: 'adj' },
    { hanzi: '趋势', pinyin: 'qūshì', meaning: 'xu hướng', pos: 'noun' },
  ],
};

/* ==================== GAME 14: ICE SCRAMBLE (4-CHAR PHRASES & IDIOMS) ==================== */
export interface IceScrambleItem {
  id: string;
  chars: [string, string, string, string];
  pinyin: string;
  meaningVi: string;
  hintVi: string;
}

export const ICE_SCRAMBLE_BY_TIER: Record<DuHoaKyTier, IceScrambleItem[]> = {
  beginner: [
    { id: 'ib1', chars: ['一', '路', '平', '安'], pinyin: 'yílù píng\'ān', meaningVi: 'Thượng lộ bình an', hintVi: 'Câu chúc khi lên tàu đi xa' },
    { id: 'ib2', chars: ['非', '常', '高', '兴'], pinyin: 'fēicháng gāoxìng', meaningVi: 'Vô cùng vui vẻ', hintVi: 'Diễn tả niềm vui lớn' },
    { id: 'ib3', chars: ['好', '好', '学', '习'], pinyin: 'hǎohao xuéxí', meaningVi: 'Học hành chăm chỉ', hintVi: 'Lời khuyên mỗi ngày đến lớp' },
    { id: 'ib4', chars: ['身', '体', '健', '康'], pinyin: 'shēntǐ jiànkāng', meaningVi: 'Cơ thể khỏe mạnh', hintVi: 'Lời chúc ý nghĩa cho gia đình' },
    { id: 'ib5', chars: ['春', '夏', '秋', '冬'], pinyin: 'chūn xià qiū dōng', meaningVi: 'Xuân hạ thu đông', hintVi: 'Bốn mùa trong năm theo thứ tự' },
  ],
  intermediate: [
    { id: 'ii1', chars: ['一', '心', '一', '意'], pinyin: 'yìxīn yíyì', meaningVi: 'Một lòng một dạ', hintVi: 'Tập trung toàn tâm vào một việc' },
    { id: 'ii2', chars: ['半', '途', '而', '废'], pinyin: 'bàntú ér fèi', meaningVi: 'Bỏ cuộc giữa chừng', hintVi: 'Điều không nên làm khi học HSK' },
    { id: 'ii3', chars: ['独', '一', '无', '二'], pinyin: 'dúyī wú\'èr', meaningVi: 'Độc nhất vô nhị', hintVi: 'Chỉ có một, không có cái thứ hai' },
    { id: 'ii4', chars: ['山', '清', '水', '秀'], pinyin: 'shānqīng shuǐxiù', meaningVi: 'Non xanh nước biếc', hintVi: 'Miêu tả cảnh đẹp thiên nhiên' },
    { id: 'ii5', chars: ['心', '想', '事', '成'], pinyin: 'xīnxiǎng shìchéng', meaningVi: 'Cầu được ước thấy', hintVi: 'Câu chúc Tết quen thuộc' },
  ],
  advanced: [
    { id: 'ia1', chars: ['一', '举', '两', '得'], pinyin: 'yìjǔ liǎngdé', meaningVi: 'Một công đôi việc', hintVi: 'Làm một việc đạt hai lợi ích' },
    { id: 'ia2', chars: ['持', '之', '以', '恒'], pinyin: 'chízhī yǐhéng', meaningVi: 'Kiên trì bền bỉ', hintVi: 'Bí quyết chinh phục HSK 5' },
    { id: 'ia3', chars: ['受', '益', '匪', '浅'], pinyin: 'shòuyì fěiqiǎn', meaningVi: 'Thu hoạch lợi ích lớn', hintVi: 'Học được rất nhiều điều hay' },
    { id: 'ia4', chars: ['循', '序', '渐', '进'], pinyin: 'xúnxù jiànjìn', meaningVi: 'Tiến bộ tuần tự từng bước', hintVi: 'Học theo lộ trình từ dễ đến khó' },
    { id: 'ia5', chars: ['千', '里', '之', '行'], pinyin: 'qiānlǐ zhī xíng', meaningVi: 'Hành trình vạn dặm', hintVi: 'Bắt đầu từ bước chân đầu tiên (始于足下)' },
  ],
};

/* ==================== GAME 15: SILK ROAD BOSS (10-QUESTION GAUNTLET) ==================== */
export const SILKROAD_BOSS_BY_TIER: Record<DuHoaKyTier, ArenaQuestion[]> = {
  beginner: [
    { promptVi: 'Cửa 1/10: “丝绸之路” nghĩa là gì?', hanzi: '丝绸之路', pinyin: 'sīchóu zhī lù', audioText: '丝绸之路', options: ['Con đường Tơ lụa', 'Cầu gỗ qua sông', 'Chợ đêm ăn vặt', 'Sân ga hiện đại'], correctIndex: 0, explainVi: '丝绸 = lụa là, 之路 = con đường.' },
    { promptVi: 'Cửa 2/10: Chữ nào chỉ sa mạc mênh mông?', hanzi: '沙漠', pinyin: 'shāmò', options: ['沙漠', '雪山', '大海', '森林'], correctIndex: 0, explainVi: '沙 có bộ thủy (cát bên nước), 漠 là hoang mạc.' },
    { promptVi: 'Cửa 3/10: Đáp án đúng cho “你喜欢旅行吗？”:', options: ['我很喜欢！', '十点了。', '谢谢你。', '不客气。'], correctIndex: 0, explainVi: 'Hỏi “có thích không?” → trả lời “Tôi rất thích!”.' },
    { promptVi: 'Cửa 4/10: “骑骆驼” nghĩa là gì?', hanzi: '骑骆驼', pinyin: 'qí luòtuo', audioText: '骑骆驼', options: ['Cưỡi lạc đà', 'Đi tàu điện', 'Đạp xe đạp', 'Ngủ trong lều'], correctIndex: 0, explainVi: '骆驼 (luòtuo) = lạc đà.' },
    { promptVi: 'Cửa 5/10: Đọc giờ “下午三点半”:', hanzi: '下午三点半', pinyin: 'xiàwǔ sān diǎn bàn', options: ['3 giờ 30 chiều', '3 giờ sáng', '6 giờ 30 tối', '12 giờ trưa'], correctIndex: 0, explainVi: '下午 = buổi chiều, 三点半 = 3h30.' },
    { promptVi: 'Cửa 6/10: Trái nghĩa với “白天” (ban ngày) là?', options: ['晚上', '早上', '中午', '明天'], correctIndex: 0, explainVi: '晚上 / 夜晚 = buổi tối/ban đêm.' },
    { promptVi: 'Cửa 7/10: Đúng thanh điệu của “敦煌” (Đôn Hoàng):', options: ['Dūnhuáng (1-2)', 'Dùnhuǎng (4-3)', 'Dúnhuàng (2-4)', 'Dǔnhuāng (3-1)'], correctIndex: 0, explainVi: '敦 (dūn - thanh 1), 煌 (huáng - thanh 2).' },
    { promptVi: 'Cửa 8/10: Chọn lượng từ đúng cho “一___照片”:', options: ['张', '碗', '本', '杯'], correctIndex: 0, explainVi: '一张照片 = một tấm ảnh.' },
    { promptVi: 'Cửa 9/10: “我们拍张照吧！” nghĩa là?', hanzi: '我们拍张照吧！', pinyin: 'Wǒmen pāi zhāng zhào ba!', audioText: '我们拍张照吧！', options: ['Chúng mình chụp một tấm ảnh nhé!', 'Chúng mình ăn cơm thôi!', 'Mau lên tàu nào!', 'Mở sách ra đọc nhé!'], correctIndex: 0, explainVi: '拍照 = chụp ảnh.' },
    { promptVi: 'Cửa 10/10 (TRÙM): Tổng số ga chính thức từ Đông Hưng đến Hà Khẩu?', options: ['10 ga chính + 5 ga bí mật', '5 ga', '7 ga', '20 ga'], correctIndex: 0, explainVi: 'Chúc mừng em đã khám phá trọn bộ 15 ga Du Hoa Ký!' },
  ],
  intermediate: [
    { promptVi: 'Cửa 1/10: Đôn Hoàng nổi tiếng với kỳ quan nào?', hanzi: '莫高窟', pinyin: 'Mògāokū', options: ['Hang đá Mạc Cao (莫高窟)', 'Vạn Lý Trường Thành', 'Tây Hồ', 'Tháp Minh Châu'], correctIndex: 0, explainVi: '莫高窟 lưu giữ hàng nghìn bức bích họa tuyệt đẹp.' },
    { promptVi: 'Cửa 2/10: Chọn cặp liên từ nghĩa “cho dù... cũng...”:', options: ['即使……也……', '因为……所以……', '不仅……而且……', '虽然……但是……'], correctIndex: 0, explainVi: '即使 = cho dù (giả thiết).' },
    { promptVi: 'Cửa 3/10: “保护文物” nghĩa là?', hanzi: '保护文物', pinyin: 'bǎohù wénwù', audioText: '保护文物', options: ['Bảo vệ di sản/cổ vật văn hóa', 'Bán vé tàu', 'Nấu món cay', 'Sửa đường ray'], correctIndex: 0, explainVi: '文物 (wénwù) = di vật văn hóa lịch sử.' },
    { promptVi: 'Cửa 4/10: Điền bổ ngữ kết quả: “我终于听___了这个故事。”', options: ['懂', '走', '买', '穿'], correctIndex: 0, explainVi: '听懂 = nghe hiểu.' },
    { promptVi: 'Cửa 5/10: “难忘的旅行” dùng lượng từ nào đúng nhất?', options: ['一次难忘的旅行', '一只难忘的旅行', '一位难忘的旅行', '一把难忘的旅行'], correctIndex: 0, explainVi: '一次 = một lần/chuyến.' },
    { promptVi: 'Cửa 6/10: Từ nào đồng nghĩa với “特别”?', options: ['非常', '一般', '大概', '终于'], correctIndex: 0, explainVi: '特别 ≈ 非常 (rất, vô cùng).' },
    { promptVi: 'Cửa 7/10: “随着交通发展” nghĩa là?', hanzi: '随着交通发展', pinyin: 'suízhe jiāotōng fāzhǎn', options: ['Cùng với sự phát triển giao thông', 'Trước khi tàu đến', 'Nếu trời không mưa', 'Bởi vì đi bộ chậm'], correctIndex: 0, explainVi: '随着 = đi cùng/theo đà.' },
    { promptVi: 'Cửa 8/10: Trái nghĩa với “勇敢” (dũng cảm) là?', options: ['胆小', '聪明', '努力', '礼貌'], correctIndex: 0, explainVi: '胆小 (dǎnxiǎo) = nhút nhát.' },
    { promptVi: 'Cửa 9/10: Câu nào dùng “被” đúng ngữ pháp?', options: ['美丽的风景被我拍下来了。', '我被拍风景下来了。', '风景拍我被下来了。', '被我风景拍了。'], correctIndex: 0, explainVi: 'Tân ngữ chịu tác động đứng trước 被.' },
    { promptVi: 'Cửa 10/10 (TRÙM): Tinh thần “锲而不舍” của người đi Con đường Tơ lụa nghĩa là?', options: ['Kiên trì không bỏ cuộc', 'Ngại khó bỏ về', 'Thích ngủ nướng', 'Đi đường tắt'], correctIndex: 0, explainVi: 'Tuyệt vời! Em đã vượt ải Trùm Đôn Hoàng!' },
  ],
  advanced: [
    { promptVi: 'Cửa 1/10: “千年古道焕发新生” nghĩa là?', hanzi: '焕发新生', pinyin: 'huànfā xīnshēng', options: ['Con đường cổ nghìn năm bừng sức sống mới', 'Đoàn tàu bị dừng lại', 'Bão cát che lấp ốc đảo', 'Sách lịch sử bị thất lạc'], correctIndex: 0, explainVi: '焕发新生 = bừng lên sức sống mới.' },
    { promptVi: 'Cửa 2/10: Phân biệt “持续” vs “继续” trong “沙尘暴___了两个小时。”:', options: ['持续', '继续', '陆续', '连续'], correctIndex: 0, explainVi: '持续 diễn tả trạng thái kéo dài liên tục.' },
    { promptVi: 'Cửa 3/10: “为了防止沙化，人们种植了防风林。” — “防止” nghĩa là?', hanzi: '防止', pinyin: 'fángzhǐ', options: ['Phòng chống, ngăn ngừa', 'Ủng hộ', 'Khuyến khích', 'Tham khảo'], correctIndex: 0, explainVi: '防止 = ngăn chặn trước khi xảy ra.' },
    { promptVi: 'Cửa 4/10: Thành ngữ mô tả bức tranh bích họa sống động như thật:', options: ['栩栩如生', '画蛇添足', '守株待兔', '盲人摸象'], correctIndex: 0, explainVi: '栩栩如生 (xǔxǔ rú shēng) = sống động như thật.' },
    { promptVi: 'Cửa 5/10: “与其抱怨困难，___主动寻找办法。”:', options: ['不如', '否则', '哪怕', '除非'], correctIndex: 0, explainVi: '与其 A 不如 B = thà B còn hơn A.' },
    { promptVi: 'Cửa 6/10: “值得” đi đúng với cấu trúc nào?', options: ['这座博物馆十分值得参观。', '博物馆值得很我去。', '我十分值得博物馆。', '参观博物馆值得被。'], correctIndex: 0, explainVi: '值得 + động từ/cụm V (đáng để làm gì).' },
    { promptVi: 'Cửa 7/10: Từ nào mang nghĩa “vô cùng quý giá, đáng lưu truyền”?', options: ['珍贵', '匆忙', '犹豫', '疲劳'], correctIndex: 0, explainVi: '珍贵 (zhēnguì) = quý báu, trân quý.' },
    { promptVi: 'Cửa 8/10: “交流” khác “沟通” ở sắc thái nào?', options: ['沟通 nhấn mạnh thấu hiểu sâu hai chiều', '交流 chỉ dùng khi ăn uống', '沟通 chỉ dùng cho viết thư', 'Hai từ hoàn toàn trái nghĩa'], correctIndex: 0, explainVi: '沟通 nhấn mạnh sự kết nối, thấu hiểu gỡ bỏ khoảng cách.' },
    { promptVi: 'Cửa 9/10: “丝路精神” nhấn mạnh phẩm chất nào?', options: ['Hợp tác mở cửa, cùng nhau học hỏi', 'Đóng cửa tách biệt', 'Bỏ cuộc giữa chừng', 'Làm việc vội vàng'], correctIndex: 0, explainVi: 'Tinh thần Con đường Tơ lụa là giao lưu, học hỏi lẫn nhau.' },
    { promptVi: 'Cửa 10/10 (TRÙM): “满载而归” chúc người hoàn thành chuyến tàu điều gì?', options: ['Trở về với đầy ắp tri thức và thành quả', 'Quên hành lý trên tàu', 'Đổi chuyến giữa đường', 'Ở lại ga không về'], correctIndex: 0, explainVi: '满载而归 (mǎnzài ér guī) = gặt hái trọn vẹn!' },
  ],
};

/* ==================== CULTURAL POSTCARDS FOR ALL 15 STATIONS ==================== */
export interface DuHoaKyPostcard {
  stationId: string;
  headlineVi: string;
  storyVi: string;
  landmarkVi: string;
  foodVi: string;
  funFactVi: string;
  phraseZh: string;
  phrasePinyin: string;
  phraseVi: string;
}

export const DUHOAKY_POSTCARDS: Record<string, DuHoaKyPostcard> = {
  'dhk-dongxing': {
    stationId: 'dhk-dongxing',
    headlineVi: 'Tiếng còi tàu mở hành trình biên giới',
    storyVi: 'Nằm sát bên cầu Bắc Luân nối Móng Cái (Việt Nam), Đông Hưng là nơi du khách đóng dấu đầu tiên và lắng nghe hai thứ tiếng vang lên thân thương.',
    landmarkVi: 'Cầu Bắc Luân & Cột mốc biên giới',
    foodVi: 'Phở cuốn biên giới & hải sản tươi',
    funFactVi: 'Cầu đi bộ qua biên giới chỉ dài khoảng 111 mét, đi vài phút đã sang đất bạn!',
    phraseZh: '你好！我要出发去旅行了。',
    phrasePinyin: 'Nǐ hǎo! Wǒ yào chūfā qù lǚxíng le.',
    phraseVi: 'Xin chào! Tớ chuẩn bị lên đường du lịch rồi.',
  },
  'dhk-nanning': {
    stationId: 'dhk-nanning',
    headlineVi: 'Thành phố xanh giữa lòng Quảng Tây',
    storyVi: 'Nam Ninh được mệnh danh là “Lục Thành” vì bốn mùa đường phố đều rợp bóng cây xanh và hương hoa nhài dịu nhẹ buổi chiều tà.',
    landmarkVi: 'Công viên Thanh Tú Sơn',
    foodVi: 'Mì Lão Hữu (老友粉) chua cay đậm vị',
    funFactVi: 'Mỗi mùa thu, Nam Ninh tổ chức hội chợ ASEAN rực rỡ sắc màu các nước Đông Nam Á.',
    phraseZh: '这里的树真多，空气很好！',
    phrasePinyin: 'Zhèlǐ de shù zhēn duō, kōngqì hěn hǎo!',
    phraseVi: 'Cây ở đây nhiều quá, không khí trong lành thật!',
  },
  'dhk-guilin': {
    stationId: 'dhk-guilin',
    headlineVi: 'Non nước đẹp nhất thiên hạ',
    storyVi: 'Những ngọn núi đá vôi sừng sững soi bóng xuống dòng sông Ly xanh biếc khiến cảnh vật Quế Lâm trông hệt một bức tranh thủy mặc.',
    landmarkVi: 'Sông Ly & Núi Vòi Voi',
    foodVi: 'Bún Quế Lâm (桂林米粉)',
    funFactVi: 'Phong cảnh sông Ly ở Dương Sóc từng được in lên mặt sau tờ tiền 20 Nhân dân tệ!',
    phraseZh: '桂林山水甲天下！',
    phrasePinyin: 'Guìlín shānshuǐ jiǎ tiānxià!',
    phraseVi: 'Non nước Quế Lâm đẹp nhất thiên hạ!',
  },
  'dhk-guangzhou': {
    stationId: 'dhk-guangzhou',
    headlineVi: 'Buổi sáng rộn ràng hương trà Dimsum',
    storyVi: 'Người Quảng Châu có văn hóa “ẩm trà” (饮茶) — cả gia đình quây quần bên tách trà nóng và những xửng hấp há cảo, xíu mại nghi ngút khói.',
    landmarkVi: 'Tháp Quảng Châu & Đảo Sa Diện',
    foodVi: 'Há cảo tôm, bánh bao xá xíu & trà cúc',
    funFactVi: 'Biệt danh của Quảng Châu là “Dương Thành” (Thành phố Năm con dê) gắn với truyền thuyết cổ.',
    phraseZh: '请给我一笼虾饺和一壶茶。',
    phrasePinyin: 'Qǐng gěi wǒ yì lóng xiājiǎo hé yì hú chá.',
    phraseVi: 'Cho tôi một xửng há cảo tôm và một ấm trà nhé.',
  },
  'dhk-hangzhou': {
    stationId: 'dhk-hangzhou',
    headlineVi: 'Tây Hồ thơ mộng & hương trà Long Tỉnh',
    storyVi: 'Dưới làn sương sớm, mặt hồ Tây phẳng lặng ôm trọn cầu Đoạn, xa xa là những đồi chè Long Tỉnh xanh mướt trải dài theo sườn núi.',
    landmarkVi: 'Tây Hồ & Chùa Linh Ẩn',
    foodVi: 'Trà Long Tỉnh & bánh định thắng',
    funFactVi: 'Người xưa có câu ví von: “Trên có thiên đàng, dưới có Tô – Hàng”.',
    phraseZh: '西湖的风景真像一幅画！',
    phrasePinyin: 'Xīhú de fēngjǐng zhēn xiàng yì fú huà!',
    phraseVi: 'Phong cảnh Tây Hồ đẹp tựa một bức tranh!',
  },
  'dhk-shanghai': {
    stationId: 'dhk-shanghai',
    headlineVi: 'Nhịp sống hiện đại bên sông Hoàng Phố',
    storyVi: 'Thượng Hải là sự giao thoa kỳ diệu giữa những tòa nhà cổ kính ở Bến Thượng Hải và đoàn tàu đệm từ Maglev lao nhanh như chớp.',
    landmarkVi: 'Bến Thượng Hải & Tháp Minh Châu Phương Đông',
    foodVi: 'Tiểu long bao (小笼包) nóng hổi',
    funFactVi: 'Tàu đệm từ Thượng Hải từng đạt tốc độ vận hành thương mại 431 km/h!',
    phraseZh: '这趟列车开得真快啊！',
    phrasePinyin: 'Zhè tàng lièchē kāi de zhēn kuài a!',
    phraseVi: 'Chuyến tàu này chạy nhanh thật đấy!',
  },
  'dhk-beijing': {
    stationId: 'dhk-beijing',
    headlineVi: 'Dấu ấn nghìn năm tại cố đô Bắc Kinh',
    storyVi: 'Từ mái ngói vàng rực của Cố Cung đến bậc đá quanh co trên Vạn Lý Trường Thành, mỗi góc phố Bắc Kinh đều kể một câu chuyện lịch sử.',
    landmarkVi: 'Cố Cung & Vạn Lý Trường Thành',
    foodVi: 'Vịt quay Bắc Kinh & kẹo hồ lô',
    funFactVi: 'Tử Cấm Thành có hơn 8.700 gian phòng gỗ cổ được xây không dùng đến một chiếc đinh sắt!',
    phraseZh: '不到长城非好汉！',
    phrasePinyin: 'Bú dào Chángchéng fēi hǎohàn!',
    phraseVi: 'Chưa đến Trường Thành chưa phải hảo hán!',
  },
  'dhk-xian': {
    stationId: 'dhk-xian',
    headlineVi: 'Điểm khởi đầu Con đường Tơ lụa',
    storyVi: 'Tây An từng là kinh đô sầm uất của 13 triều đại, nơi đoàn lạc đà chở gấm vóc và gia vị bắt đầu hành trình kỳ vĩ sang phương Tây.',
    landmarkVi: 'Đội quân đất nung & Tường thành cổ',
    foodVi: 'Bánh kẹp thịt Roujiamo & mì Biangbiang',
    funFactVi: 'Chữ “biáng” trong món mì Tây An là một trong những chữ Hán phức tạp nhất từng được sáng tạo!',
    phraseZh: '西安的历史非常悠久。',
    phrasePinyin: 'Xī\'ān de lìshǐ fēicháng yōujiǔ.',
    phraseVi: 'Lịch sử của Tây An vô cùng lâu đời.',
  },
  'dhk-chengdu': {
    stationId: 'dhk-chengdu',
    headlineVi: 'Quê hương gấu trúc ChaoBao đáng yêu',
    storyVi: 'Tại Thành Đô, nhịp sống chậm rãi bên ấm trà và những chú gấu trúc mũm mĩm nhai tre luôn khiến trái tim mọi du khách tan chảy.',
    landmarkVi: 'Trung tâm bảo tồn gấu trúc & Ngõ Khoan Trách',
    foodVi: 'Lẩu Tứ Xuyên & bánh đậu đỏ',
    funFactVi: 'Gấu trúc lớn dành hơn 10 tiếng mỗi ngày chỉ để ăn măng tre và ngủ trưa!',
    phraseZh: '大熊猫太可爱了！',
    phrasePinyin: 'Dà xióngmāo tài kě\'ài le!',
    phraseVi: 'Gấu trúc lớn đáng yêu quá trời!',
  },
  'dhk-laocai': {
    stationId: 'dhk-laocai',
    headlineVi: 'Khép vòng tròn xuyên Hoa rực rỡ',
    storyVi: 'Qua cửa khẩu Hà Khẩu – Lào Cai, chuyến tàu Du Hoa Ký trở về quê nhà với cuốn hộ chiếu đầy ắp dấu mộc và bao kỷ niệm tiếng Trung đáng nhớ.',
    landmarkVi: 'Cửa khẩu Hà Khẩu & Sông Hồng',
    foodVi: 'Thắng cố, xôi ngũ sắc & hạt dẻ nướng',
    funFactVi: 'Cầu sắt Hồ Kiều nối Lào Cai và Hà Khẩu đã đứng vững hơn một thế kỷ bên dòng sông Nậm Thi.',
    phraseZh: '一路平安，后会有期！',
    phrasePinyin: 'Yílù píng\'ān, hòuhuì yǒuqī!',
    phraseVi: 'Thượng lộ bình an, hẹn ngày tái ngộ!',
  },
  'dhk-kunming': {
    stationId: 'dhk-kunming',
    headlineVi: 'Ga bí mật: Mùa xuân bất tận Vân Nam',
    storyVi: 'Nhờ khí hậu ôn hòa quanh năm, Côn Minh được gọi là Xuân Thành với những chợ hoa lớn nhất châu Á rực rỡ sắc hồng, vàng, tím.',
    landmarkVi: 'Hồ Điền Trì & Rừng đá Thạch Lâm',
    foodVi: 'Bún qua cầu (过桥米线)',
    funFactVi: 'Mỗi mùa đông, hàng chục nghìn chú hải âu đỏ mỏ bay từ Siberia về Côn Minh trú rét.',
    phraseZh: '昆明四季如春，鲜花真美。',
    phrasePinyin: 'Kūnmíng sìjì rú chūn, xiānhuā zhēn měi.',
    phraseVi: 'Côn Minh bốn mùa như xuân, hoa tươi đẹp thật.',
  },
  'dhk-lijiang': {
    stationId: 'dhk-lijiang',
    headlineVi: 'Ga bí mật: Đêm đèn lồng soi tuyết sơn',
    storyVi: 'Cổ trấn Lệ Giang nổi tiếng với hệ thống kênh nước trong vắt chảy len lỏi qua từng con ngõ đá cuội dưới chân núi tuyết Ngọc Long hùng vĩ.',
    landmarkVi: 'Cổ trấn Lệ Giang & Núi tuyết Ngọc Long',
    foodVi: 'Bánh hoa tươi nướng & trà Phổ Nhĩ',
    funFactVi: 'Chữ viết Đông Ba của người Nạp Tây ở Lệ Giang là chữ tượng hình cổ vẫn còn được dùng đến nay!',
    phraseZh: '古镇的夜晚安静又浪漫。',
    phrasePinyin: 'Gǔzhèn de yèwǎn ānjìng yòu làngmàn.',
    phraseVi: 'Màn đêm ở cổ trấn vừa yên bình vừa lãng mạn.',
  },
  'dhk-chongqing': {
    stationId: 'dhk-chongqing',
    headlineVi: 'Ga bí mật: Thành phố 8D tàu điện xuyên nhà',
    storyVi: 'Trùng Khánh được xây trên sườn núi dốc bên hai con sông lớn — đến tầng 1 ở cửa trước nhưng lại là tầng 12 ở cửa sau!',
    landmarkVi: 'Ga Lý Tử Bá & Hồng Nhai Động',
    foodVi: 'Mì nhỏ Trùng Khánh (重庆小面)',
    funFactVi: 'Tuyến tàu điện số 2 tại ga Lý Tử Bá chạy thẳng xuyên qua tầng 6–8 của một khu chung cư!',
    phraseZh: '重庆的轻轨居然穿过楼房！',
    phrasePinyin: 'Chóngqìng de qīngguǐ jūrán chuānguò lóufáng!',
    phraseVi: 'Tàu điện Trùng Khánh còn chạy xuyên qua tòa nhà nữa!',
  },
  'dhk-harbin': {
    stationId: 'dhk-harbin',
    headlineVi: 'Ga bí mật: Thế giới băng đăng cổ tích',
    storyVi: 'Mỗi mùa đông, Cáp Nhĩ Tân biến thành vương quốc pha lê với những tòa lâu đài băng cao hàng chục mét phát sáng rực rỡ giữa trời tuyết trắng.',
    landmarkVi: 'Thế giới Băng Tuyết & Phố Trung Ương',
    foodVi: 'Kem que Madier ăn giữa trời âm độ',
    funFactVi: 'Nhiệt độ mùa đông ở đây có lúc xuống dưới -25°C nên kem bán ngoài trời chẳng cần tủ đông!',
    phraseZh: '冰灯城堡闪闪发光，真神奇！',
    phrasePinyin: 'Bīngdēng chéngbǎo shǎnshǎn fāguāng, zhēn shénqí!',
    phraseVi: 'Lâu đài băng đèn lấp lánh ánh sáng, kỳ diệu quá!',
  },
  'dhk-dunhuang': {
    stationId: 'dhk-dunhuang',
    headlineVi: 'Ga trùm cuối: Ốc đảo Con Đường Tơ Lụa',
    storyVi: 'Giữa biển cát vàng mênh mông, hồ Nguyệt Nha hình lưỡi liềm vẫn long lanh nghìn năm bên cạnh kho tàng nghệ thuật bích họa hang đá Mạc Cao.',
    landmarkVi: 'Hồ Nguyệt Nha & Hang đá Mạc Cao',
    foodVi: 'Nước mơ Lì Pí & thịt cừu nướng gia vị',
    funFactVi: 'Hang đá Mạc Cao là di sản văn hóa thế giới lưu giữ nghệ thuật kéo dài hơn 1.000 năm.',
    phraseZh: '读万卷书，行万里路！',
    phrasePinyin: 'Dú wànjuàn shū, xíng wànlǐ lù!',
    phraseVi: 'Đọc vạn quyển sách, đi vạn dặm đường!',
  },
};
