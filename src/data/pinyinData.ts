export interface ToneCardData {
  tone: 1 | 2 | 3 | 4 | 5;
  title: string;
  mark: string;
  contour: string;
  samplePinyin: string;
  sampleHanzi: string;
  meaning: string;
  kidTip: string;
  color: string;
  svgPath: string;
}

export interface PinyinCell {
  symbol: string;
  say: string;
  viHint: string;
  example: string;
}

export const TONE_CARDS: ToneCardData[] = [
  {
    tone: 1,
    title: 'Thanh 1',
    mark: 'ā',
    contour: '55',
    samplePinyin: 'mā',
    sampleHanzi: '妈',
    meaning: 'Mẹ',
    kidTip: 'Đọc cao và ngân đều như tiếng còi tàu "a~~~"',
    color: '#E5484D',
    svgPath: 'M10 18 L90 18',
  },
  {
    tone: 2,
    title: 'Thanh 2',
    mark: 'á',
    contour: '35',
    samplePinyin: 'má',
    sampleHanzi: '麻',
    meaning: 'Cây gai / tê',
    kidTip: 'Đi lên giống câu hỏi "Hả?" của tiếng Việt',
    color: '#D98200',
    svgPath: 'M10 42 Q50 30 90 14',
  },
  {
    tone: 3,
    title: 'Thanh 3',
    mark: 'ǎ',
    contour: '214',
    samplePinyin: 'mǎ',
    sampleHanzi: '马',
    meaning: 'Con ngựa',
    kidTip: 'Xuống thấp rồi bật nhẹ lên như tàu lượn',
    color: '#0D9488',
    svgPath: 'M10 38 Q40 58 90 22',
  },
  {
    tone: 4,
    title: 'Thanh 4',
    mark: 'à',
    contour: '51',
    samplePinyin: 'mà',
    sampleHanzi: '骂',
    meaning: 'Mắng',
    kidTip: 'Rơi nhanh, dứt khoát từ cao xuống thấp!',
    color: '#1B7CFF',
    svgPath: 'M10 14 Q48 28 90 54',
  },
  {
    tone: 5,
    title: 'Thanh nhẹ',
    mark: 'a',
    contour: '·',
    samplePinyin: 'māma',
    sampleHanzi: '妈妈',
    meaning: 'Mẹ ơi (chữ sau)',
    kidTip: 'Đọc thật nhẹ, ngắn và thả lỏng miệng',
    color: '#64748B',
    svgPath: 'M34 36 L66 36',
  },
];

export const INITIALS: PinyinCell[] = [
  { symbol: 'b', say: '八', viHint: 'gần "p" nhẹ', example: 'bā (số 8)' },
  { symbol: 'p', say: '怕', viHint: '"p" bật hơi', example: 'pà (sợ)' },
  { symbol: 'm', say: '妈', viHint: 'như "m"', example: 'mā (mẹ)' },
  { symbol: 'f', say: '发', viHint: 'như "ph"', example: 'fā (gửi)' },
  { symbol: 'd', say: '大', viHint: 'như "t" nhẹ', example: 'dà (to)' },
  { symbol: 't', say: '他', viHint: '"th" bật hơi', example: 'tā (anh ấy)' },
  { symbol: 'n', say: '你', viHint: 'như "n"', example: 'nǐ (bạn)' },
  { symbol: 'l', say: '来', viHint: 'như "l"', example: 'lái (đến)' },
  { symbol: 'g', say: '哥', viHint: 'như "c/k"', example: 'gē (anh trai)' },
  { symbol: 'k', say: '口', viHint: '"kh" bật hơi', example: 'kǒu (miệng)' },
  { symbol: 'h', say: '好', viHint: 'như "h/kh" nhẹ', example: 'hǎo (tốt)' },
  { symbol: 'j', say: '家', viHint: 'như "ch" mềm', example: 'jiā (nhà)' },
  { symbol: 'q', say: '七', viHint: '"ch" bật hơi', example: 'qī (số 7)' },
  { symbol: 'x', say: '小', viHint: 'như "x" nhẹ', example: 'xiǎo (nhỏ)' },
  { symbol: 'zh', say: '中', viHint: '"tr" cuộn lưỡi', example: 'zhōng (giữa)' },
  { symbol: 'ch', say: '吃', viHint: '"tr" bật hơi', example: 'chī (ăn)' },
  { symbol: 'sh', say: '书', viHint: '"s" cuộn lưỡi', example: 'shū (sách)' },
  { symbol: 'r', say: '日', viHint: '"r" cuộn lưỡi', example: 'rì (ngày)' },
  { symbol: 'z', say: '早', viHint: '"tx" đầu lưỡi', example: 'zǎo (sớm)' },
  { symbol: 'c', say: '草', viHint: '"tx" bật hơi', example: 'cǎo (cỏ)' },
  { symbol: 's', say: '三', viHint: 'như "x/s" thẳng', example: 'sān (số 3)' },
  { symbol: 'y', say: '一', viHint: 'như "d/gi" nhẹ', example: 'yī (số 1)' },
  { symbol: 'w', say: '五', viHint: 'như "u/qu" nhẹ', example: 'wǔ (số 5)' },
];

export const FINALS: PinyinCell[] = [
  { symbol: 'a', say: '啊', viHint: 'a mở rộng', example: 'bā (8)' },
  { symbol: 'o', say: '喔', viHint: 'ô tròn môi', example: 'wǒ (tôi)' },
  { symbol: 'e', say: '鹅', viHint: 'ơ kéo dài', example: 'hē (uống)' },
  { symbol: 'i', say: '衣', viHint: 'i cười nhẹ', example: 'nǐ (bạn)' },
  { symbol: 'u', say: '乌', viHint: 'u chu môi', example: 'shū (sách)' },
  { symbol: 'ü', say: '鱼', viHint: 'uy tròn môi', example: 'yú (cá)' },
  { symbol: 'ai', say: '爱', viHint: 'ai', example: 'ài (yêu)' },
  { symbol: 'ei', say: '杯', viHint: 'ây', example: 'bēi (cốc)' },
  { symbol: 'ao', say: '好', viHint: 'ao', example: 'hǎo (tốt)' },
  { symbol: 'ou', say: '口', viHint: 'âu', example: 'gǒu (chó)' },
  { symbol: 'an', say: '安', viHint: 'an', example: 'sān (3)' },
  { symbol: 'en', say: '门', viHint: 'ân', example: 'rén (người)' },
  { symbol: 'ang', say: '羊', viHint: 'ang', example: 'yáng (cừu)' },
  { symbol: 'eng', say: '风', viHint: 'âng', example: 'fēng (gió)' },
  { symbol: 'ong', say: '红', viHint: 'ung', example: 'hóng (đỏ)' },
];

export interface ToneQuizItem {
  hanzi: string;
  pinyin: string;
  base: string;
  tone: 1 | 2 | 3 | 4;
  meaning: string;
}

export const TONE_QUIZ_ITEMS: ToneQuizItem[] = [
  { hanzi: '妈', pinyin: 'mā', base: 'ma', tone: 1, meaning: 'Mẹ' },
  { hanzi: '麻', pinyin: 'má', base: 'ma', tone: 2, meaning: 'Tê / cây gai' },
  { hanzi: '马', pinyin: 'mǎ', base: 'ma', tone: 3, meaning: 'Con ngựa' },
  { hanzi: '骂', pinyin: 'mà', base: 'ma', tone: 4, meaning: 'Mắng' },
  { hanzi: '一', pinyin: 'yī', base: 'yi', tone: 1, meaning: 'Số 1' },
  { hanzi: '十', pinyin: 'shí', base: 'shi', tone: 2, meaning: 'Số 10' },
  { hanzi: '五', pinyin: 'wǔ', base: 'wu', tone: 3, meaning: 'Số 5' },
  { hanzi: '四', pinyin: 'sì', base: 'si', tone: 4, meaning: 'Số 4' },
  { hanzi: '猫', pinyin: 'māo', base: 'mao', tone: 1, meaning: 'Con mèo' },
  { hanzi: '鱼', pinyin: 'yú', base: 'yu', tone: 2, meaning: 'Con cá' },
  { hanzi: '狗', pinyin: 'gǒu', base: 'gou', tone: 3, meaning: 'Con chó' },
  { hanzi: '兔', pinyin: 'tù', base: 'tu', tone: 4, meaning: 'Con thỏ' },
  { hanzi: '书', pinyin: 'shū', base: 'shu', tone: 1, meaning: 'Quyển sách' },
  { hanzi: '茶', pinyin: 'chá', base: 'cha', tone: 2, meaning: 'Trà' },
  { hanzi: '水', pinyin: 'shuǐ', base: 'shui', tone: 3, meaning: 'Nước' },
  { hanzi: '大', pinyin: 'dà', base: 'da', tone: 4, meaning: 'To lớn' },
];
