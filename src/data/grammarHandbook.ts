export interface GrammarHandbookEntry {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  unitTitle: string;
  title: string;
  pattern: string;
  explanation: string;
  examples: { hanzi: string; pinyin: string; meaning: string }[];
}

export const EXTRA_GRAMMAR_HANDBOOK: GrammarHandbookEntry[] = [
  {
    id: 'gh-hsk1-shi',
    level: 1,
    unitTitle: 'HSK 1 · Cơ bản',
    title: 'Câu giới thiệu với 是 (là)',
    pattern: 'Chủ ngữ + 是 + Danh từ',
    explanation: 'Dùng để giới thiệu tên, nghề nghiệp hoặc đồ vật. Phủ định thêm 不 trước 是 → 不是 (không phải).',
    examples: [
      { hanzi: '我是学生。', pinyin: 'Wǒ shì xuésheng.', meaning: 'Tớ là học sinh.' },
      { hanzi: '这不是猫，是狗。', pinyin: 'Zhè bú shì māo, shì gǒu.', meaning: 'Đây không phải mèo, mà là chó.' },
    ],
  },
  {
    id: 'gh-hsk1-you',
    level: 1,
    unitTitle: 'HSK 1 · Sở hữu',
    title: 'Diễn tả có / không có với 有 & 没有',
    pattern: 'Chủ ngữ + 有 / 没有 + Danh từ',
    explanation: 'Chú ý: phủ định của 有 luôn là 没有 (KHÔNG nói 不有).',
    examples: [
      { hanzi: '我有一只小狗。', pinyin: 'Wǒ yǒu yì zhī xiǎo gǒu.', meaning: 'Tớ có một chú cún con.' },
      { hanzi: '我没有哥哥。', pinyin: 'Wǒ méiyǒu gēge.', meaning: 'Tớ không có anh trai.' },
    ],
  },
  {
    id: 'gh-hsk1-zai',
    level: 1,
    unitTitle: 'HSK 1 · Vị trí',
    title: 'Nói vị trí với 在 (ở tại)',
    pattern: 'Người / Vật + 在 + Nơi chốn',
    explanation: 'Dùng để hỏi và trả lời ai đó đang ở đâu.',
    examples: [
      { hanzi: '妈妈在家里。', pinyin: 'Māma zài jiā lǐ.', meaning: 'Mẹ đang ở nhà.' },
      { hanzi: '书在桌子上。', pinyin: 'Shū zài zhuōzi shang.', meaning: 'Quyển sách ở trên bàn.' },
    ],
  },
  {
    id: 'gh-hsk2-le',
    level: 2,
    unitTitle: 'HSK 2 · Thời gian',
    title: 'Hành động đã xong với 了',
    pattern: 'Chủ ngữ + Động từ + 了 (+ Tân ngữ)',
    explanation: 'Đặt 了 sau động từ hoặc cuối câu để nhấn mạnh việc đã hoàn thành hoặc có thay đổi.',
    examples: [
      { hanzi: '我吃了苹果。', pinyin: 'Wǒ chī le píngguǒ.', meaning: 'Tớ đã ăn táo rồi.' },
      { hanzi: '今天下雨了。', pinyin: 'Jīntiān xiàyǔ le.', meaning: 'Hôm nay trời mưa rồi.' },
    ],
  },
  {
    id: 'gh-hsk2-huineng',
    level: 2,
    unitTitle: 'HSK 2 · Khả năng',
    title: 'Phân biệt 会 (biết làm) và 可以 (được phép)',
    pattern: 'Chủ ngữ + 会 / 可以 + Động từ',
    explanation: '会 là kỹ năng học được (biết nói tiếng Trung); 可以 là được phép làm điều gì.',
    examples: [
      { hanzi: '我会说中文！', pinyin: 'Wǒ huì shuō Zhōngwén!', meaning: 'Tớ biết nói tiếng Trung!' },
      { hanzi: '我可以喝水吗？', pinyin: 'Wǒ kěyǐ hē shuǐ ma?', meaning: 'Con có thể uống nước không ạ?' },
    ],
  },
  {
    id: 'gh-hsk2-tai',
    level: 2,
    unitTitle: 'HSK 2 · Cảm thán',
    title: 'Câu khen cảm thán 太……了！',
    pattern: '太 + Tính từ + 了！',
    explanation: 'Rất hay dùng để khen ngợi nhiệt tình hoặc nói điều gì đó quá mức.',
    examples: [
      { hanzi: '你太棒了！', pinyin: 'Nǐ tài bàng le!', meaning: 'Cậu giỏi quá đi!' },
      { hanzi: '今天太热了！', pinyin: 'Jīntiān tài rè le!', meaning: 'Hôm nay trời nóng quá!' },
    ],
  },
  {
    id: 'gh-hsk3-yinwei',
    level: 3,
    unitTitle: 'HSK 3 · Câu ghép',
    title: 'Nguyên nhân & kết quả: 因为……所以……',
    pattern: '因为 + Nguyên nhân，所以 + Kết quả',
    explanation: 'Cặp từ nối kinh điển của HSK 3 mang nghĩa “Vì… cho nên…”.',
    examples: [
      { hanzi: '因为下雨，所以我没去踢球。', pinyin: 'Yīnwèi xiàyǔ, suǒyǐ wǒ méi qù tīqiú.', meaning: 'Vì trời mưa nên tớ không đi đá bóng.' },
    ],
  },
  {
    id: 'gh-hsk3-suiran',
    level: 3,
    unitTitle: 'HSK 3 · Câu ghép',
    title: 'Tương phản: 虽然……但是……',
    pattern: '虽然 + Vế 1，但是 + Vế 2',
    explanation: 'Mang nghĩa “Tuy… nhưng…”, giúp bé nói câu dài cực kỳ tự nhiên.',
    examples: [
      { hanzi: '虽然汉字有点难，但是我喜欢学！', pinyin: 'Suīrán Hànzì yǒudiǎn nán, dànshì wǒ xǐhuan xué!', meaning: 'Tuy chữ Hán hơi khó nhưng tớ thích học!' },
    ],
  },
  {
    id: 'gh-hsk3-bi',
    level: 3,
    unitTitle: 'HSK 3 · So sánh',
    title: 'Câu so sánh hơn với 比',
    pattern: 'A + 比 + B + Tính từ (+ 更)',
    explanation: 'Lưu ý quan trọng HSK 3: KHÔNG đặt 很 trước tính từ sau 比 (nói 更快, KHÔNG nói 很快).',
    examples: [
      { hanzi: '飞机比火车更快。', pinyin: 'Fēijī bǐ huǒchē gèng kuài.', meaning: 'Máy bay nhanh hơn tàu hỏa.' },
      { hanzi: '哥哥比我高。', pinyin: 'Gēge bǐ wǒ gāo.', meaning: 'Anh trai cao hơn tớ.' },
    ],
  },
  {
    id: 'gh-hsk3-yibian',
    level: 3,
    unitTitle: 'HSK 3 · Song song',
    title: 'Hai việc cùng lúc: 一边……一边……',
    pattern: '一边 + Hành động 1，一边 + Hành động 2',
    explanation: 'Dùng khi làm hai việc đồng thời (“vừa… vừa…”).',
    examples: [
      { hanzi: '我一边听音乐，一边画画。', pinyin: 'Wǒ yìbiān tīng yīnyuè, yìbiān huàhuà.', meaning: 'Tớ vừa nghe nhạc vừa vẽ tranh.' },
    ],
  },
  {
    id: 'gh-hsk3-xianranhou',
    level: 3,
    unitTitle: 'HSK 3 · Trình tự',
    title: 'Kể theo thứ tự: 先……然后……',
    pattern: '先 + Việc 1，然后 + Việc 2',
    explanation: 'Giúp bé kể chuyện mạch lạc: “Trước tiên…, sau đó…”.',
    examples: [
      { hanzi: '我先写作业，然后看动画片。', pinyin: 'Wǒ xiān xiě zuòyè, ránhòu kàn dònghuàpiàn.', meaning: 'Tớ làm bài tập trước, sau đó xem hoạt hình.' },
    ],
  },
  {
    id: 'gh-hsk2-de-degree',
    level: 2,
    unitTitle: 'HSK 2 · Bổ ngữ mức độ',
    title: 'Khen/đánh giá hành động với 得',
    pattern: 'Động từ + 得 + 很 / 非常 + Tính từ',
    explanation: 'Đặt 得 ngay sau động từ để miêu tả mức độ thực hiện hành động (nói giỏi, chạy nhanh, viết đẹp).',
    examples: [
      { hanzi: '他篮球打得很好。', pinyin: 'Tā lánqiú dǎ de hěn hǎo.', meaning: 'Cậu ấy chơi bóng rổ rất giỏi.' },
      { hanzi: '你写字写得真漂亮！', pinyin: 'Nǐ xiězì xiě de zhēn piàoliang!', meaning: 'Cậu viết chữ đẹp thật đấy!' },
    ],
  },
  {
    id: 'gh-hsk2-jiuyao',
    level: 2,
    unitTitle: 'HSK 2 · Tương lai gần',
    title: 'Việc sắp diễn ra: 就要……了',
    pattern: 'Chủ ngữ + 就要 + Động từ / Sự việc + 了',
    explanation: 'Dùng khi một sự kiện sắp xảy ra ngay trước mắt (“sắp… rồi”).',
    examples: [
      { hanzi: '下星期就要考试了。', pinyin: 'Xià xīngqī jiùyào kǎoshì le.', meaning: 'Tuần sau là sắp đến kỳ thi rồi.' },
      { hanzi: '新年就要到了！', pinyin: 'Xīnnián jiùyào dào le!', meaning: 'Năm mới sắp đến rồi!' },
    ],
  },
  {
    id: 'gh-hsk2-guo',
    level: 2,
    unitTitle: 'HSK 2 · Trải nghiệm',
    title: 'Đã từng làm gì: Động từ + 过',
    pattern: 'Chủ ngữ + Động từ + 过 + Tân ngữ',
    explanation: 'Nhấn mạnh trải nghiệm đã từng có trong quá khứ (chưa từng thì dùng 没 + V + 过).',
    examples: [
      { hanzi: '我喝过中国绿茶。', pinyin: 'Wǒ hē guo Zhōngguó lǜchá.', meaning: 'Tớ đã từng uống trà xanh Trung Quốc.' },
    ],
  },
  {
    id: 'gh-hsk3-bei',
    level: 3,
    unitTitle: 'HSK 3 · Bị động',
    title: 'Câu bị động chữ 被 (HSK 3 Bài 20)',
    pattern: 'Đối tượng + 被 + Người làm + Động từ + Kết quả',
    explanation: 'Dùng để nói một người/vật chịu tác động từ bên ngoài. Luôn có thành phần kết quả ở cuối câu (了, 干净, 解决…).',
    examples: [
      { hanzi: '房间被我们打扫干净了。', pinyin: 'Fángjiān bèi wǒmen dǎsǎo gānjìng le.', meaning: 'Căn phòng đã được chúng tớ dọn sạch sẽ rồi.' },
      { hanzi: '我被他影响了。', pinyin: 'Wǒ bèi tā yǐngxiǎng le.', meaning: 'Tớ đã chịu ảnh hưởng từ cậu ấy.' },
    ],
  },
  {
    id: 'gh-hsk3-existence-zhe',
    level: 3,
    unitTitle: 'HSK 3 · Tồn tại',
    title: 'Miêu tả đồ vật đặt sẵn: Nơi chốn + V + 着',
    pattern: 'Nơi chốn + Động từ + 着 + Số lượng + Danh từ',
    explanation: 'Mô tả trạng thái đồ vật đang nằm, đặt hoặc treo sẵn tại một vị trí.',
    examples: [
      { hanzi: '桌子上放着很多饮料。', pinyin: 'Zhuōzi shang fàngzhe hěn duō yǐnliào.', meaning: 'Trên bàn đang đặt rất nhiều đồ uống.' },
    ],
  },
  {
    id: 'gh-hsk3-yijiu',
    level: 3,
    unitTitle: 'HSK 3 · Trình tự nhanh',
    title: 'Hễ… là… ngay: 一……就……',
    pattern: '一 + Hành động 1，就 + Hành động 2',
    explanation: 'Diễn tả hành động thứ hai xảy ra liền ngay sau hành động thứ nhất.',
    examples: [
      { hanzi: '我一回家就开始复习中文。', pinyin: 'Wǒ yì huíjiā jiù kāishǐ fùxí Zhōngwén.', meaning: 'Vừa về đến nhà là tớ bắt đầu ôn tiếng Trung ngay.' },
    ],
  },
  {
    id: 'gh-hsk4-ba',
    level: 4,
    unitTitle: 'HSK 4 · Nâng cao',
    title: 'Câu chữ 把 (tác động lên đồ vật)',
    pattern: 'Chủ ngữ + 把 + Tân ngữ + Động từ + Kết quả',
    explanation: 'Nhấn mạnh mình đã làm gì khiến đồ vật thay đổi vị trí hoặc trạng thái.',
    examples: [
      { hanzi: '请把书放在桌子上。', pinyin: 'Qǐng bǎ shū fàng zài zhuōzi shang.', meaning: 'Hãy đặt sách lên bàn nhé.' },
      { hanzi: '我把作业写完了！', pinyin: 'Wǒ bǎ zuòyè xiě wán le!', meaning: 'Tớ làm xong hết bài tập rồi!' },
    ],
  },
  {
    id: 'gh-hsk4-yuelaiyue',
    level: 4,
    unitTitle: 'HSK 4 · Biến đổi',
    title: 'Càng ngày càng: 越来越……',
    pattern: 'Chủ ngữ + 越来越 + Tính từ / Động từ cảm xúc',
    explanation: 'Diễn tả mức độ tăng dần theo thời gian. Lưu ý: KHÔNG thêm 很 sau 越来越.',
    examples: [
      { hanzi: '你的中文越来越好了！', pinyin: 'Nǐ de Zhōngwén yuèláiyuè hǎo le!', meaning: 'Tiếng Trung của cậu càng ngày càng giỏi rồi!' },
    ],
  },
];
