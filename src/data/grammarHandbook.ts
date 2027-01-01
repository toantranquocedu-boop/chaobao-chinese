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
  // ==================== HSK 5（上）OFFICIAL GRAMMAR & 词语例释 ====================
  {
    id: 'gh-hsk5-l1',
    level: 5,
    unitTitle: 'HSK 5 · Bài 1 (爱的细节)',
    title: 'Bất ngờ ngoài dự đoán: 居然 & Cách dùng 靠',
    pattern: 'Chủ ngữ + 居然 + Động từ / Tính từ',
    explanation: '居然 nhấn mạnh kết quả xảy ra hoàn toàn ngoài suy đoán của người nói. 靠 biểu thị dựa vào về mặt vật lý hoặc dựa vào nỗ lực, tinh thần.',
    examples: [
      { hanzi: '她居然放弃了这次的机会。', pinyin: 'Tā jūrán fàngqì le zhè cì de jīhuì.', meaning: 'Cô ấy thế mà lại từ bỏ cơ hội lần này.' },
      { hanzi: '靠在我肩膀上睡一会儿吧。', pinyin: 'Kào zài wǒ jiānbǎng shàng shuì yíhuìr ba.', meaning: 'Tựa vào vai anh ngủ một lát nhé.' },
    ],
  },
  {
    id: 'gh-hsk5-l2',
    level: 5,
    unitTitle: 'HSK 5 · Bài 2 (留串钥匙给父母)',
    title: 'Mốc thời gian & thời điểm sát: 以来 · 临 · 立刻',
    pattern: '[Mốc thời gian] + 以来  |  临 + V (+ 前/时)',
    explanation: '以来 tính từ mốc trong quá khứ kéo dài tới nay; 临 chỉ thời điểm ngay sát trước khi làm việc gì (临走前, 临睡前); 立刻 nhấn mạnh sự phản ứng tức thì.',
    examples: [
      { hanzi: '工作以来，我很少回家看父母。', pinyin: 'Gōngzuò yǐlái, wǒ hěn shǎo huíjiā kàn fùmǔ.', meaning: 'Từ khi đi làm đến nay, tôi ít khi về thăm bố mẹ.' },
      { hanzi: '临走时妈妈给我装了一袋水果。', pinyin: 'Lín zǒu shí māma gěi wǒ zhuāng le yí dài shuǐguǒ.', meaning: 'Lúc sắp đi mẹ xếp cho tôi một túi trái cây.' },
    ],
  },
  {
    id: 'gh-hsk5-l3',
    level: 5,
    unitTitle: 'HSK 5 · Bài 3 (人生有选择)',
    title: 'Tách biệt & cấm đoán trang trọng: 各自 · 勿 · 时刻',
    pattern: 'Chủ ngữ số nhiều + 各自 + V  |  请勿 + V',
    explanation: '各自 chỉ mỗi bên tự thực hiện phần của mình; 勿 tương đương 别 / 不要 trên biển báo trang trọng; 时刻 vừa mang nghĩa khoảnh khắc vừa mang nghĩa luôn luôn.',
    examples: [
      { hanzi: '这里挂着“请勿吸烟”的牌子。', pinyin: 'Zhèlǐ guàzhe “qǐng wù xīyān” de páizi.', meaning: 'Ở đây treo biển “Xin đừng hút thuốc”.' },
      { hanzi: '我们要时刻保持平静的心态。', pinyin: 'Wǒmen yào shíkè bǎochí píngjìng de xīntài.', meaning: 'Chúng ta cần luôn giữ tâm thái bình tĩnh.' },
    ],
  },
  {
    id: 'gh-hsk5-l4',
    level: 5,
    unitTitle: 'HSK 5 · Bài 4 (子路背米)',
    title: 'Trái ngược dự đoán: 反而 & Mức độ ……得不行',
    pattern: 'Không những không A，反而 B  |  Tính từ + 得不行',
    explanation: '反而 (fǎn\'ér) đánh dấu kết quả đảo ngược hoàn toàn với lẽ thường; 至今 mang nghĩa “cho đến nay” trong văn viết.',
    examples: [
      { hanzi: '他没生气，反而笑着安慰我。', pinyin: "Tā méi shēngqì, fǎn'ér xiàozhe ānwèi wǒ.", meaning: 'Anh ấy không giận, trái lại còn cười an ủi tôi.' },
      { hanzi: '这个故事至今流传近千年。', pinyin: 'Zhège gùshi zhìjīn liúchuán jìn qiān nián.', meaning: 'Câu chuyện này cho đến nay đã lưu truyền gần nghìn năm.' },
    ],
  },
  {
    id: 'gh-hsk5-l5',
    level: 5,
    unitTitle: 'HSK 5 · Bài 5 (济南的泉水)',
    title: 'Quan hệ hệ quả văn viết: 于 & 从而',
    pattern: 'V + 于 + Thời gian/Nơi chốn  |  Vế 1，从而 + Vế 2',
    explanation: '于 thay cho 在 trong văn viết học thuật/lịch sử (产生于西汉时期); 从而 (cóng\'ér) nối cách làm với kết quả tích cực rút ra.',
    examples: [
      { hanzi: '皮影戏产生于西汉时期。', pinyin: 'Píyǐngxì chǎnshēng yú Xī Hàn shíqī.', meaning: 'Múa rối bóng ra đời vào thời Tây Hán.' },
      { hanzi: '坚持锻炼，从而提高了身体素质。', pinyin: "Jiānchí duànliàn, cóng'ér tígāo le shēntǐ sùzhì.", meaning: 'Kiên trì tập luyện, nhờ đó nâng cao thể chất.' },
    ],
  },
  {
    id: 'gh-hsk5-l6',
    level: 5,
    unitTitle: 'HSK 5 · Bài 6 (除夕的由来)',
    title: 'So sánh ví von: 似的 (shìde) · 说不定 · 纷纷',
    pattern: '像 + Danh từ + 似的  |  Chủ ngữ số nhiều + 纷纷 + V',
    explanation: 'Trong kết cấu ví von ……似的 luôn đọc là shìde; 说不定 nghĩa là “biết đâu chừng”; 纷纷 mô tả đám đông hành động nối tiếp nhau.',
    examples: [
      { hanzi: '方盒子似的楼房代替了平房。', pinyin: 'Fāng hézi shìde lóufáng dàitì le píngfáng.', meaning: 'Những tòa nhà như hộp vuông thay thế nhà trệt.' },
      { hanzi: '这东西以后说不定还会有用处。', pinyin: 'Zhè dōngxi yǐhòu shuōbudìng hái huì yǒu yòngchu.', meaning: 'Thứ này sau này biết đâu vẫn còn có ích.' },
    ],
  },
  {
    id: 'gh-hsk5-l7',
    level: 5,
    unitTitle: 'HSK 5 · Bài 7 (成语故事两则)',
    title: 'Phó từ 分别 (lần lượt) & 便 (liền)',
    pattern: 'Chủ ngữ số nhiều + 分别 + V  |  ……，便……',
    explanation: '分别 chỉ hành động làm riêng rẽ từng đối tượng/phương diện. 便 là từ nối văn viết tương đương 就.',
    examples: [
      { hanzi: '盲人分别摸了大象的不同部位。', pinyin: 'Mángrén fēnbié mō le dàxiàng de bùtóng bùwèi.', meaning: 'Các người mù lần lượt sờ vào các bộ phận khác nhau của voi.' },
    ],
  },
  {
    id: 'gh-hsk5-l8',
    level: 5,
    unitTitle: 'HSK 5 · Bài 8 (“朝三暮四”的古今义)',
    title: 'Lặp lại hành động: V 来 V 去 & Đề xuất 要不',
    pattern: 'Động từ + 来 + Động từ + 去  |  要不，……吧',
    explanation: 'V来V去 diễn tả động tác lặp đi lặp lại nhiều lần (变来变去, 想来想去); 要不 mở đầu gợi ý thay thế mềm mại.',
    examples: [
      { hanzi: '我想来想去，还是决定学中文。', pinyin: 'Wǒ xiǎng lái xiǎng qù, háishì juédìng xué Zhōngwén.', meaning: 'Tôi nghĩ đi nghĩ lại vẫn quyết định học tiếng Trung.' },
    ],
  },
  {
    id: 'gh-hsk5-l9',
    level: 5,
    unitTitle: 'HSK 5 · Bài 9 (别样鲁迅)',
    title: 'Xác định thân phận: 作为 & Quá khứ 曾经',
    pattern: '作为 + Danh từ vai trò，……  |  曾经 + V + 过',
    explanation: '作为 đặt ở đầu câu nêu rõ vai trò/tư cách khi đưa ra nhận xét hay trách nhiệm; 曾经 đánh dấu trải nghiệm đã từng xảy ra.',
    examples: [
      { hanzi: '我曾经针对留学生做过一项调查。', pinyin: 'Wǒ céngjīng zhēnduì liúxuéshēng zuò guo yí xiàng diàochá.', meaning: 'Tôi từng làm một khảo sát hướng đến du học sinh.' },
    ],
  },
  {
    id: 'gh-hsk5-l10',
    level: 5,
    unitTitle: 'HSK 5 · Bài 10 (争论的奇迹)',
    title: 'Chốt lý do cốt lõi: 毕竟 · 逐渐 · 或许',
    pattern: '……，毕竟 + Lý do then chốt',
    explanation: '毕竟 nhấn mạnh sự thật/nguyên nhân căn bản không thể phủ nhận; 逐渐 diễn tả biến đổi từng bước; 或许 là “có lẽ” sắc thái văn viết.',
    examples: [
      { hanzi: '你的人生或许将由此走向精彩。', pinyin: 'Nǐ de rénshēng huòxǔ jiāng yóucǐ zǒuxiàng jīngcǎi.', meaning: 'Cuộc đời bạn có lẽ sẽ từ đây bước sang trang rực rỡ.' },
    ],
  },
  {
    id: 'gh-hsk5-l11',
    level: 5,
    unitTitle: 'HSK 5 · Bài 11 (闹钟的危害)',
    title: 'Trợ từ văn viết 所 & Phó từ mức độ 相当',
    pattern: '所 + Động từ (+ 的 + Danh từ)  |  相当 + Tính từ',
    explanation: '所 đặt trước động từ để danh hóa đối tượng (所吃食物, 所需条件). 相当 mang nghĩa “khá là” hoặc 相当于 (“tương đương với”).',
    examples: [
      { hanzi: '这些液体来自我们每天所吃的食物。', pinyin: 'Zhèxiē yètǐ láizì wǒmen měitiān suǒ chī de shíwù.', meaning: 'Các chất lỏng này đến từ thực phẩm ta ăn mỗi ngày.' },
    ],
  },
  {
    id: 'gh-hsk5-l12',
    level: 5,
    unitTitle: 'HSK 5 · Bài 12 (海外用户玩儿微信)',
    title: 'Liên từ liệt kê: 以及 & Cụm 在……程度上',
    pattern: 'A、B 以及 C  |  在一定 / 很大程度上',
    explanation: '以及 nối danh từ hoặc cụm động từ ngang hàng theo văn phong trang trọng; 程度 thường đi với 介词 在……上.',
    examples: [
      { hanzi: '你不要用筷子敲打碗、盘子以及桌面。', pinyin: 'Nǐ búyào yòng kuàizi qiāodǎ wǎn, pánzi yǐjí zhuōmiàn.', meaning: 'Đừng dùng đũa gõ bát, đĩa cũng như mặt bàn.' },
    ],
  },
  {
    id: 'gh-hsk5-l13',
    level: 5,
    unitTitle: 'HSK 5 · Bài 13 (锯掉生活的“筐底”)',
    title: 'Tăng tiến & phản vấn: 何况 · 何必 · 多亏',
    pattern: '连 A 都……，何况 B 呢？  |  何必……呢？  |  多亏……',
    explanation: '何况 nhấn mạnh cấp độ cao hơn (“huống chi”); 何必 phản vấn rằng không cần thiết; 多亏 cảm tạ yếu tố may mắn.',
    examples: [
      { hanzi: '何必这么费劲儿呢？我来帮你吧。', pinyin: 'Hébì zhème fèijìnr ne? Wǒ lái bāng nǐ ba.', meaning: 'Việc gì phải tốn sức thế? Để tôi giúp bạn.' },
    ],
  },
  {
    id: 'gh-hsk5-l14',
    level: 5,
    unitTitle: 'HSK 5 · Bài 14 (北京的四合院)',
    title: 'Bị động trang trọng: 为……所…… & Đối chiếu 则',
    pattern: 'A……，B 则……  |  为 + Chủ thể + 所 + Động từ',
    explanation: '则 (zé) tạo thế đối chiếu sắc nét trong văn viết (“còn/thì”); 为……所…… tương đương cấu trúc bị động 被 trang trọng.',
    examples: [
      { hanzi: '所谓的“四合院”是指四面房屋围合的院子。', pinyin: 'Suǒwèi de “sìhéyuàn” shì zhǐ sìmiàn fángwū wéihé de yuànzi.', meaning: 'Cái gọi là Tứ hợp viện chỉ sân trong được bốn mặt nhà quây quanh.' },
    ],
  },
  {
    id: 'gh-hsk5-l15',
    level: 5,
    unitTitle: 'HSK 5 · Bài 15 (纸上谈兵)',
    title: 'Tất yếu & lặp lại: 迟早 · 再三',
    pattern: '迟早 + (会/要) + V  |  再三 + Động từ',
    explanation: '迟早 dự báo điều tất yếu sẽ xảy ra sớm hay muộn; 再三 nhấn mạnh hành động khuyên nhủ/cân nhắc lặp đi lặp lại nhiều lần.',
    examples: [
      { hanzi: '我觉得这件事迟早是要解决的。', pinyin: 'Wǒ juéde zhè jiàn shì chízǎo shì yào jiějué de.', meaning: 'Tôi thấy chuyện này sớm muộn gì cũng phải giải quyết.' },
    ],
  },
  {
    id: 'gh-hsk5-l16',
    level: 5,
    unitTitle: 'HSK 5 · Bài 16 (体重与节食)',
    title: 'Khẳng định bắt buộc: 非……不可 & Từ nối 即',
    pattern: '非 + A + 不可  |  A，即 B',
    explanation: '非……不可 nhấn mạnh điều kiện tuyệt đối (“nhất định phải…”); 即 trong văn viết nghĩa là “tức là / chính là”.',
    examples: [
      { hanzi: '液体并不一定非水不可。', pinyin: 'Yètǐ bìng bù yídìng fēi shuǐ bù kě.', meaning: 'Chất lỏng không nhất thiết phải toàn nước lọc.' },
    ],
  },
  {
    id: 'gh-hsk5-l17',
    level: 5,
    unitTitle: 'HSK 5 · Bài 17 (在最美好的时刻离开)',
    title: 'Lựa chọn dứt khoát: 宁可……也……',
    pattern: '宁可 + Phương án A，也（不）+ Phương án B',
    explanation: 'Thể hiện quyết tâm chọn A dù có thiệt thòi, còn hơn để xảy ra B.',
    examples: [
      { hanzi: '我宁可多花时间，也要保证质量。', pinyin: 'Wǒ nìngkě duō huā shíjiān, yě yào bǎozhèng zhìliàng.', meaning: 'Tôi thà tốn thêm thời gian cũng phải đảm bảo chất lượng.' },
    ],
  },
  {
    id: 'gh-hsk5-l18',
    level: 5,
    unitTitle: 'HSK 5 · Bài 18 (抽象艺术美不美？)',
    title: 'Mức độ cao nhất & kết luận: 极其 · 可见 · 哪怕',
    pattern: '极其 + Tính từ  |  Sự kiện，可见 + Kết luận',
    explanation: '极其 nhấn mạnh mức độ cao nhất; 可见 chốt suy luận hợp lý từ dữ kiện phía trước; 哪怕 biểu thị nhượng bộ (“cho dù”).',
    examples: [
      { hanzi: '上海给我留下了极其深刻的印象。', pinyin: 'Shànghǎi gěi wǒ liúxià le jíqí shēnkè de yìnxiàng.', meaning: 'Thượng Hải để lại cho tôi ấn tượng cực kỳ sâu sắc.' },
      { hanzi: '哪怕是一分钟他也不愿意再等了。', pinyin: 'Nǎpà shì yì fēnzhōng tā yě bú yuànyì zài děng le.', meaning: 'Cho dù chỉ một phút anh ấy cũng không muốn đợi thêm nữa.' },
    ],
  },
];
