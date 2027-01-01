export type TrickyToneTier = 'hsk13' | 'hsk5' | 'sandhi';

export interface TrickyToneOption {
  hanzi: string;
  pinyin: string;
  toneLabel: string; // e.g. '3' or '4' or '2 + 4'
  meaningVi: string;
}

export interface TrickyToneQuestion {
  id: string;
  tier: TrickyToneTier;
  categoryLabel: string;
  focusTag: string; // e.g. 'Thanh 3 vs 4', 'zh vs z', 'Biến điệu 不'
  audioText: string;
  promptVi: string;
  options: [TrickyToneOption, TrickyToneOption, ...TrickyToneOption[]];
  correctIndex: number;
  tipVi: string;
}

/**
 * Curated minimal pairs, confusing initials, and tone sandhi drills tailored
 * for Vietnamese learners balancing daily communication (HSK 1–3) and HSK 5.
 */
export const TRICKY_TONE_QUESTIONS: TrickyToneQuestion[] = [
  // ================= HSK 1–3: Minimal Tone Pairs & Initials =================
  {
    id: 'tt-mai-buy',
    tier: 'hsk13',
    categoryLabel: 'Cặp thanh điệu',
    focusTag: 'Thanh 3 vs 4',
    audioText: '买',
    promptVi: 'Nghe kỹ và chọn đúng chữ mang thanh điệu vừa đọc:',
    options: [
      { hanzi: '买', pinyin: 'mǎi', toneLabel: 'Thanh 3', meaningVi: 'Mua' },
      { hanzi: '卖', pinyin: 'mài', toneLabel: 'Thanh 4', meaningVi: 'Bán' },
    ],
    correctIndex: 0,
    tipVi: '买 (mǎi, thanh 3) đi xuống rồi nhích lên như gật đầu “mua”; 卖 (mài, thanh 4) rơi dứt khoát xuống.',
  },
  {
    id: 'tt-mai-sell',
    tier: 'hsk13',
    categoryLabel: 'Cặp thanh điệu',
    focusTag: 'Thanh 3 vs 4',
    audioText: '卖',
    promptVi: 'Từ bạn vừa nghe là “mua” hay “bán”?',
    options: [
      { hanzi: '买', pinyin: 'mǎi', toneLabel: 'Thanh 3', meaningVi: 'Mua' },
      { hanzi: '卖', pinyin: 'mài', toneLabel: 'Thanh 4', meaningVi: 'Bán' },
    ],
    correctIndex: 1,
    tipVi: 'Nhớ mẹo: 卖 có bộ 十 trên đầu giống dấu cộng khi người bán thu tiền.',
  },
  {
    id: 'tt-shui-water',
    tier: 'hsk13',
    categoryLabel: 'Cặp thanh điệu',
    focusTag: 'Thanh 3 vs 4',
    audioText: '水',
    promptVi: 'Nghe phát âm và phân biệt thanh 3 hay thanh 4:',
    options: [
      { hanzi: '水', pinyin: 'shuǐ', toneLabel: 'Thanh 3', meaningVi: 'Nước' },
      { hanzi: '睡', pinyin: 'shuì', toneLabel: 'Thanh 4', meaningVi: 'Ngủ' },
    ],
    correctIndex: 0,
    tipVi: '水 (shuǐ) là âm trầm sâu thanh 3; 睡 (shuì) đọc rơi mạnh thanh 4.',
  },
  {
    id: 'tt-yanjing-eye',
    tier: 'hsk13',
    categoryLabel: 'Từ gần âm',
    focusTag: 'Thanh nhẹ vs 4',
    audioText: '眼镜',
    promptVi: 'Cụm từ vừa đọc là “đôi mắt” hay “kính mắt”?',
    options: [
      { hanzi: '眼睛', pinyin: 'yǎnjing', toneLabel: '3 + nhẹ', meaningVi: 'Đôi mắt' },
      { hanzi: '眼镜', pinyin: 'yǎnjìng', toneLabel: '3 + 4', meaningVi: 'Kính mắt' },
    ],
    correctIndex: 1,
    tipVi: '眼镜 (yǎnjìng) có âm sau đọc nặng thanh 4; 眼睛 (yǎnjing) âm sau đọc nhẹ và ngắn.',
  },
  {
    id: 'tt-si-ten',
    tier: 'hsk13',
    categoryLabel: 'Âm đầu khó',
    focusTag: 's vs sh',
    audioText: '十',
    promptVi: 'Phân biệt âm uốn lưỡi sh và âm thẳng lưỡi s:',
    options: [
      { hanzi: '四', pinyin: 'sì', toneLabel: 's · Thanh 4', meaningVi: 'Số 4' },
      { hanzi: '十', pinyin: 'shí', toneLabel: 'sh · Thanh 2', meaningVi: 'Số 10' },
    ],
    correctIndex: 1,
    tipVi: '十 (shí): cong đầu lưỡi + kéo giọng lên (thanh 2). 四 (sì): đặt lưỡi sau răng + hạ giọng mạnh (thanh 4).',
  },
  {
    id: 'tt-wen-ask',
    tier: 'hsk13',
    categoryLabel: 'Cặp thanh điệu',
    focusTag: 'Thanh 2 vs 4',
    audioText: '问',
    promptVi: 'Nghe kỹ để phân biệt thanh 2 và thanh 4:',
    options: [
      { hanzi: '文', pinyin: 'wén', toneLabel: 'Thanh 2', meaningVi: 'Văn chương / chữ' },
      { hanzi: '问', pinyin: 'wèn', toneLabel: 'Thanh 4', meaningVi: 'Hỏi' },
      { hanzi: '吻', pinyin: 'wěn', toneLabel: 'Thanh 3', meaningVi: 'Hôn' },
    ],
    correctIndex: 1,
    tipVi: '问 (wèn) có bộ 口 (miệng) bên trong 门, đọc rơi nhanh dứt khoát thanh 4.',
  },
  {
    id: 'tt-shu-book',
    tier: 'hsk13',
    categoryLabel: 'Cặp thanh điệu',
    focusTag: 'Thanh 1 vs 4',
    audioText: '树',
    promptVi: 'Từ bạn vừa nghe là “quyển sách” hay “cái cây”?',
    options: [
      { hanzi: '书', pinyin: 'shū', toneLabel: 'Thanh 1', meaningVi: 'Sách' },
      { hanzi: '树', pinyin: 'shù', toneLabel: 'Thanh 4', meaningVi: 'Cái cây' },
    ],
    correctIndex: 1,
    tipVi: '书 (shū, thanh 1) ngân ngang đều; 树 (shù, thanh 4) rơi mạnh xuống.',
  },
  {
    id: 'tt-zhao-find',
    tier: 'hsk13',
    categoryLabel: 'Âm đầu khó',
    focusTag: 'zh vs z',
    audioText: '早',
    promptVi: 'Phân biệt âm đầu z (thẳng lưỡi) và zh (uốn lưỡi):',
    options: [
      { hanzi: '早', pinyin: 'zǎo', toneLabel: 'z · Thanh 3', meaningVi: 'Sớm' },
      { hanzi: '找', pinyin: 'zhǎo', toneLabel: 'zh · Thanh 3', meaningVi: 'Tìm kiếm' },
    ],
    correctIndex: 0,
    tipVi: '早 (zǎo) không uốn lưỡi, đầu lưỡi chạm mặt sau răng; 找 (zhǎo) cuộn đầu lưỡi lên vòm miệng.',
  },

  // ================= HSK 5: Confusing High-Frequency Academic Pairs =================
  {
    id: 'tt-lianxi',
    tier: 'hsk5',
    categoryLabel: 'HSK 5 gần âm',
    focusTag: '2+4 vs 4+2',
    audioText: '联系',
    promptVi: 'Phân biệt cặp từ HSK 5 rất hay nhầm khi nghe:',
    options: [
      { hanzi: '联系', pinyin: 'liánxì', toneLabel: '2 + 4', meaningVi: 'Liên hệ / liên lạc' },
      { hanzi: '练习', pinyin: 'liànxí', toneLabel: '4 + 2', meaningVi: 'Luyện tập' },
    ],
    correctIndex: 0,
    tipVi: '联系 (liánxì): đi lên rồi đi xuống (2+4). 练习 (liànxí): đi xuống rồi đi lên (4+2).',
  },
  {
    id: 'tt-lianxi-practice',
    tier: 'hsk5',
    categoryLabel: 'HSK 5 gần âm',
    focusTag: '4+2 vs 2+4',
    audioText: '练习',
    promptVi: 'Nghe kỹ giai điệu 4+2 hay 2+4:',
    options: [
      { hanzi: '联系', pinyin: 'liánxì', toneLabel: '2 + 4', meaningVi: 'Liên hệ / liên lạc' },
      { hanzi: '练习', pinyin: 'liànxí', toneLabel: '4 + 2', meaningVi: 'Luyện tập' },
    ],
    correctIndex: 1,
    tipVi: 'Mẹo nghe: nếu chữ đầu rơi dứt khoát (liàn) thì là 练习 (luyện tập).',
  },
  {
    id: 'tt-yingxiang',
    tier: 'hsk5',
    categoryLabel: 'HSK 5 gần âm',
    focusTag: '3+3 vs 2+3',
    audioText: '营养',
    promptVi: 'Từ HSK 5 nào vừa được phát âm?',
    options: [
      { hanzi: '影响', pinyin: 'yǐngxiǎng', toneLabel: '3 + 3 → 2 + 3', meaningVi: 'Ảnh hưởng' },
      { hanzi: '营养', pinyin: 'yíngyǎng', toneLabel: '2 + 3', meaningVi: 'Dinh dưỡng' },
    ],
    correctIndex: 1,
    tipVi: 'Chú ý phụ âm giữa: 影响 có âm x + iang; 营养 là y + ang. Khi nói nhanh cả hai đều có giai điệu giống 2+3!',
  },
  {
    id: 'tt-shishi',
    tier: 'hsk5',
    categoryLabel: 'HSK 5 gần âm',
    focusTag: '4+2 vs 2+1',
    audioText: '事实',
    promptVi: 'Chọn đúng cặp chữ Hán HSK 5 theo thanh điệu nghe được:',
    options: [
      { hanzi: '事实', pinyin: 'shìshí', toneLabel: '4 + 2', meaningVi: 'Sự thật' },
      { hanzi: '实施', pinyin: 'shíshī', toneLabel: '2 + 1', meaningVi: 'Thực hiện / thi hành' },
      { hanzi: '暂时', pinyin: 'zànshí', toneLabel: '4 + 2', meaningVi: 'Tạm thời' },
    ],
    correctIndex: 0,
    tipVi: '事实 (shìshí, 4+2) âm đầu rơi rồi lên; 实施 (shíshī, 2+1) âm đầu lên rồi ngang cao.',
  },
  {
    id: 'tt-zhishi',
    tier: 'hsk5',
    categoryLabel: 'HSK 5 gần âm',
    focusTag: '1+nhẹ vs 1+2',
    audioText: '支持',
    promptVi: 'Nghe phân biệt thanh điệu giữa các từ khóa HSK 5:',
    options: [
      { hanzi: '知识', pinyin: 'zhīshi', toneLabel: '1 + nhẹ', meaningVi: 'Kiến thức' },
      { hanzi: '支持', pinyin: 'zhīchí', toneLabel: '1 + 2', meaningVi: 'Ủng hộ' },
      { hanzi: '指示', pinyin: 'zhǐshì', toneLabel: '3 + 4', meaningVi: 'Chỉ thị' },
    ],
    correctIndex: 1,
    tipVi: '支持 (zhīchí): âm đầu ngang (1), âm sau bật hơi ch + đi lên (2).',
  },
  {
    id: 'tt-shixian',
    tier: 'hsk5',
    categoryLabel: 'HSK 5 gần âm',
    focusTag: '2+4 vs 1+4 vs 4+4',
    audioText: '实现',
    promptVi: 'Nghe âm thanh và chọn đúng từ HSK 5:',
    options: [
      { hanzi: '实现', pinyin: 'shíxiàn', toneLabel: '2 + 4', meaningVi: 'Hiện thực hóa' },
      { hanzi: '期限', pinyin: 'qīxiàn', toneLabel: '1 + 4', meaningVi: 'Thời hạn' },
      { hanzi: '视线', pinyin: 'shìxiàn', toneLabel: '4 + 4', meaningVi: 'Tầm nhìn / đường ngắm' },
    ],
    correctIndex: 0,
    tipVi: '实现 (shíxiàn) có âm đầu shí đi lên nhẹ (thanh 2) rồi rơi mạnh xuống xiàn (thanh 4).',
  },
  {
    id: 'tt-jieshou',
    tier: 'hsk5',
    categoryLabel: 'HSK 5 gần âm',
    focusTag: '1+4 vs 4+4 vs 2+4',
    audioText: '接受',
    promptVi: 'Nghe kỹ thanh điệu âm thứ hai để phân biệt:',
    options: [
      { hanzi: '接受', pinyin: 'jiēshòu', toneLabel: '1 + 4', meaningVi: 'Tiếp nhận / chấp nhận' },
      { hanzi: '教授', pinyin: 'jiàoshòu', toneLabel: '4 + 4', meaningVi: 'Giáo sư' },
      { hanzi: '结束', pinyin: 'jiéshù', toneLabel: '2 + 4', meaningVi: 'Kết thúc' },
    ],
    correctIndex: 0,
    tipVi: '接受 (jiēshòu): 1+4 (ngang → rơi). 结束 (jiéshù): 2+4 (lên → rơi). 教授 (jiàoshòu): 4+4 (rơi → rơi).',
  },
  {
    id: 'tt-daoli',
    tier: 'hsk5',
    categoryLabel: 'HSK 5 gần âm',
    focusTag: '4+3 vs 4+4',
    audioText: '道理',
    promptVi: 'Từ HSK 5 vừa nghe là từ nào?',
    options: [
      { hanzi: '道理', pinyin: 'dàolǐ', toneLabel: '4 + 3', meaningVi: 'Đạo lý / lẽ phải' },
      { hanzi: '动力', pinyin: 'dònglì', toneLabel: '4 + 4', meaningVi: 'Động lực' },
      { hanzi: '地理', pinyin: 'dìlǐ', toneLabel: '4 + 3', meaningVi: 'Địa lý' },
    ],
    correctIndex: 0,
    tipVi: 'Chú ý nguyên âm: 道理 (dàolǐ, vần ao) vs 地理 (dìlǐ, vần i) vs 动力 (dònglì, vần ong).',
  },

  // ================= Tone Sandhi Rules (Biến điệu 一 / 不 / 3+3) =================
  {
    id: 'tt-bu-shi',
    tier: 'sandhi',
    categoryLabel: 'Biến điệu 不',
    focusTag: '不 + thanh 4 → bú',
    audioText: '不是',
    promptVi: 'Chữ 不 trong “不是” thực tế đọc thành thanh mấy?',
    options: [
      { hanzi: 'bú shì', pinyin: 'bú shì', toneLabel: 'Thanh 2 + 4', meaningVi: 'Đổi 不 thành bú khi đứng trước thanh 4' },
      { hanzi: 'bù shì', pinyin: 'bù shì', toneLabel: 'Thanh 4 + 4', meaningVi: 'Giữ nguyên thanh 4' },
      { hanzi: 'bū shì', pinyin: 'bū shì', toneLabel: 'Thanh 1 + 4', meaningVi: 'Đổi thành thanh 1' },
    ],
    correctIndex: 0,
    tipVi: 'Quy tắc vàng: 不 vốn là thanh 4, nhưng khi đứng trước chữ thanh 4 khác (是, 去, 对, 错) sẽ biến thành thanh 2 (bú).',
  },
  {
    id: 'tt-yi-ding',
    tier: 'sandhi',
    categoryLabel: 'Biến điệu 一',
    focusTag: '一 + thanh 4 → yí',
    audioText: '一定',
    promptVi: 'Trong “一定” (nhất định), chữ 一 phát âm chuẩn là gì?',
    options: [
      { hanzi: 'yí dìng', pinyin: 'yí dìng', toneLabel: 'Thanh 2 + 4', meaningVi: 'Biến thành thanh 2 trước thanh 4' },
      { hanzi: 'yì dìng', pinyin: 'yì dìng', toneLabel: 'Thanh 4 + 4', meaningVi: 'Biến thành thanh 4' },
      { hanzi: 'yī dìng', pinyin: 'yī dìng', toneLabel: 'Thanh 1 + 4', meaningVi: 'Giữ nguyên thanh 1' },
    ],
    correctIndex: 0,
    tipVi: 'Quy tắc biến điệu 一: đứng trước thanh 4 → đọc yí (thanh 2). Đứng trước thanh 1, 2, 3 → đọc yì (thanh 4).',
  },
  {
    id: 'tt-yi-qi',
    tier: 'sandhi',
    categoryLabel: 'Biến điệu 一',
    focusTag: '一 + thanh 3 → yì',
    audioText: '一起',
    promptVi: 'Trong “一起” (cùng nhau), chữ 一 phát âm chuẩn là gì?',
    options: [
      { hanzi: 'yì qǐ', pinyin: 'yì qǐ', toneLabel: 'Thanh 4 + 3', meaningVi: 'Biến thành thanh 4 trước thanh 3' },
      { hanzi: 'yí qǐ', pinyin: 'yí qǐ', toneLabel: 'Thanh 2 + 3', meaningVi: 'Biến thành thanh 2' },
      { hanzi: 'yī qǐ', pinyin: 'yī qǐ', toneLabel: 'Thanh 1 + 3', meaningVi: 'Giữ nguyên thanh 1' },
    ],
    correctIndex: 0,
    tipVi: 'Trước thanh 1, 2 hoặc 3 (như 一天, 一年, 一起), 一 đổi sang thanh 4: yì tiān, yì nián, yì qǐ.',
  },
  {
    id: 'tt-nihao-sandhi',
    tier: 'sandhi',
    categoryLabel: 'Biến điệu 3+3',
    focusTag: '3 + 3 → 2 + 3',
    audioText: '可以',
    promptVi: 'Khi đọc liền hai chữ thanh 3 như “可以” (kě + yǐ), thanh điệu thực tế là?',
    options: [
      { hanzi: 'ké yǐ', pinyin: 'ké yǐ', toneLabel: '2 + 3', meaningVi: 'Chữ đầu chuyển sang thanh 2 cho mượt' },
      { hanzi: 'kě yǐ', pinyin: 'kě yǐ', toneLabel: '3 + 3 nặng', meaningVi: 'Cả hai đều hạ sâu hết cỡ' },
      { hanzi: 'kè yǐ', pinyin: 'kè yǐ', toneLabel: '4 + 3', meaningVi: 'Chữ đầu chuyển sang thanh 4' },
    ],
    correctIndex: 0,
    tipVi: 'Khi 2 thanh 3 đứng cạnh nhau, chữ đầu đọc như thanh 2 (nói nhẹ hơn một chút). Pinyin vẫn viết chuẩn kěyǐ.',
  },
];
