/**
 * HSK 5+ High-Difficulty Challenge Bank ("Chuyên sâu · Chuẩn đề HSK 5+")
 * Focused on the hardest exam skills:
 *   1. 病句辨析 — subtle grammar/collocation error spotting
 *   2. 成语运用 — 4-character idioms in formal context
 *   3. 阅读推断 — dense no-Pinyin paragraph inference
 *   4. 排列顺序 — multi-sentence discourse cohesion ordering
 */

export type Hsk5ChallengeKind = 'error' | 'idiom' | 'inference';

export interface Hsk5ChallengeMcq {
  id: string;
  kind: Hsk5ChallengeKind;
  levelTag: 'HSK 5+' | 'HSK 5-6';
  promptVi: string;
  passageHanzi?: string;
  passagePinyin?: string;
  options: string[];
  correctIndex: number;
  explainVi: string;
}

export interface Hsk5ParagraphOrder {
  id: string;
  titleVi: string;
  levelTag: 'HSK 5+' | 'HSK 5-6';
  sentences: string[]; // correct logical order
  pinyinList: string[];
  hintVi: string;
  explainVi: string;
}

export const HSK5_CHALLENGE_MCQ: Hsk5ChallengeMcq[] = [
  // ==================== 1. BẮT LỖI CÂU BỆNH (病句辨析 · 6 câu) ====================
  {
    id: 'h5c-err-1',
    kind: 'error',
    levelTag: 'HSK 5+',
    promptVi: 'Câu nào dưới đây MẮC LỖI NGỮ PHÁP (病句)?',
    options: [
      '通过这次社会实践，使我学到了很多书本上没有的知识。',
      '这次社会实践让我学到了很多书本上没有的知识。',
      '我通过这次社会实践学到了很多书本上没有的知识。',
      '参加社会实践以后，我的沟通能力得到了明显提升。',
    ],
    correctIndex: 0,
    explainVi: 'Lỗi thiếu chủ ngữ (成分残缺): “通过……” và “使……” dùng cùng lúc làm mất chủ ngữ câu. Cần bỏ 通过 hoặc bỏ 使.',
  },
  {
    id: 'h5c-err-2',
    kind: 'error',
    levelTag: 'HSK 5+',
    promptVi: 'Câu nào mắc lỗi KẾT HỢP TỪ KHÔNG ĐÚNG (搭配不当)?',
    options: [
      '我们需要不断改进工作方法，提高工作效率。',
      '这场演出充分展示了青少年积极向上的精神面貌。',
      '他的建议非常宝贵，极大地增加了我们的学习水平。',
      '大家应当珍惜时间，养成良好的阅读习惯。',
    ],
    correctIndex: 2,
    explainVi: '“水平” (trình độ) chỉ đi với 提高 (nâng cao), KHÔNG đi với 增加 (tăng số lượng).',
  },
  {
    id: 'h5c-err-3',
    kind: 'error',
    levelTag: 'HSK 5-6',
    promptVi: 'Chọn câu có cách diễn đạt ĐÚNG NGỮ PHÁP (không thừa từ):',
    options: [
      '大约有二十个人左右参加了昨天的研讨会。',
      '为了避免不再发生类似错误，他特意写了备忘录。',
      '能否保持冷静，是解决这场危机的关键因素。',
      '他是因为感冒发烧的原因，才没来参加考试的。',
    ],
    correctIndex: 2,
    explainVi: 'A lặp “大约…左右”; B phủ định kép sai “避免不再”; D thừa “因为…的原因”. Câu C “能否……是……关键” chuẩn mực.',
  },
  {
    id: 'h5c-err-4',
    kind: 'error',
    levelTag: 'HSK 5-6',
    promptVi: 'Câu nào bị SAI TRẬT TỰ TỪ (语序不当)?',
    options: [
      '他不仅精通英语，而且日语也说得非常流利。',
      '不仅他精通英语，而且日语也说得非常流利。',
      '由于气候异常，今年南方不少地区出现了干旱。',
      '把这些复杂的数据整理清楚，至少需要三天时间。',
    ],
    correctIndex: 1,
    explainVi: 'Hai vế cùng chủ ngữ 他 → chủ ngữ phải đứng TRƯỚC liên từ 不仅 (“他不仅……” giống câu A).',
  },
  {
    id: 'h5c-err-5',
    kind: 'error',
    levelTag: 'HSK 5+',
    promptVi: 'Phát hiện câu mắc lỗi LẪN CẤU TRÚC (句式杂糅):',
    options: [
      '这本书的作者是一位年轻的植物学家写的。',
      '这本书是一位年轻的植物学家写的。',
      '这本书的作者是一位年轻的植物学家。',
      '这位年轻的植物学家写了一本非常有趣的书。',
    ],
    correctIndex: 0,
    explainVi: 'Trộn 2 mẫu câu “这本书的作者是……” và “这本书是……写的” vào làm một → phải chọn 1 trong 2.',
  },
  {
    id: 'h5c-err-6',
    kind: 'error',
    levelTag: 'HSK 5-6',
    promptVi: 'Chọn câu DÙNG LIÊN TỪ SAI (关联词误用):',
    options: [
      '只有从根本上改变观念，才能真正解决问题。',
      '哪怕前面困难重重，我们也要坚持走下去。',
      '只要他提前做好充分准备，考试才有可能通过。',
      '尽管外界质疑声不断，团队依然按计划推进项目。',
    ],
    correctIndex: 2,
    explainVi: '“只要” phải đi với “就” (điều kiện đủ); còn đi với “才” (điều kiện cần) phải dùng “只有”.',
  },

  // ==================== 2. THÀNH NGỮ 4 CHỮ HSK 5 (成语运用 · 6 câu) ====================
  {
    id: 'h5c-id-1',
    kind: 'idiom',
    levelTag: 'HSK 5+',
    promptVi: 'Chọn thành ngữ phù hợp nhất điền vào chỗ trống:',
    passageHanzi: '学习外语最忌讳急于求成，必须打好基础，___。',
    passagePinyin: 'Xuéxí wàiyǔ zuì jìhuì jíyúqiúchéng, bìxū dǎ hǎo jīchǔ, ___.',
    options: ['循序渐进', '画蛇添足', '半途而废', '适得其反'],
    correctIndex: 0,
    explainVi: '循序渐进 (tuần tự tiến lên từng bước) đối lập chuẩn với 急于求成 (nóng vội cầu thành).',
  },
  {
    id: 'h5c-id-2',
    kind: 'idiom',
    levelTag: 'HSK 5+',
    promptVi: 'Hoàn thành câu văn trang trọng sau bằng thành ngữ đúng:',
    passageHanzi: '这幅山水画原本已经很完美了，再多加几朵云反而显得___。',
    passagePinyin: 'Zhè fú shānshuǐhuà yuánběn yǐjīng hěn wánměi le, zài duō jiā jǐ duǒ yún fǎn’ér xiǎnde ___.',
    options: ['精益求精', '画蛇添足', '胸有成竹', '实事求是'],
    correctIndex: 1,
    explainVi: '画蛇添足 (vẽ rắn thêm chân) = làm thừa thãi khiến tổng thể mất đẹp.',
  },
  {
    id: 'h5c-id-3',
    kind: 'idiom',
    levelTag: 'HSK 5-6',
    promptVi: 'Chọn thành ngữ diễn tả sự giúp đỡ đúng lúc khó khăn:',
    passageHanzi: '正当公司资金链即将断裂时，这笔投资无异于___。',
    passagePinyin: 'Zhèngdāng gōngsī zījīnliàn jíjiāng duànliè shí, zhè bǐ tóuzī wúyì yú ___.',
    options: ['一举两得', '雪中送炭', '耳目一新', '潜移默化'],
    correctIndex: 1,
    explainVi: '雪中送炭 (giữa trời tuyết gửi than sưởi) = giúp đỡ cực kỳ kịp lúc khi người khác gặp hoạn nạn.',
  },
  {
    id: 'h5c-id-4',
    kind: 'idiom',
    levelTag: 'HSK 5-6',
    promptVi: 'Từ nào điền vào chỗ trống nói về ảnh hưởng âm thầm lâu dài?',
    passageHanzi: '家庭教育对孩子性格的形成往往有着___的影响。',
    passagePinyin: 'Jiātíng jiàoyù duì háizi xìnggé de xíngchéng wǎngwǎng yǒu zhe ___ de yǐngxiǎng.',
    options: ['潜移默化', '半途而废', '适得其反', '胸有成竹'],
    correctIndex: 0,
    explainVi: '潜移默化 (tiềm di mặc hóa) = tác động âm thầm, từng ngày mà sâu sắc.',
  },
  {
    id: 'h5c-id-5',
    kind: 'idiom',
    levelTag: 'HSK 5+',
    promptVi: 'Chọn thành ngữ khen tinh thần không ngừng hoàn thiện chất lượng:',
    passageHanzi: '老工匠几十年来始终___，把每件作品都打磨到极致。',
    passagePinyin: 'Lǎo gōngjiàng jǐshí nián lái shǐzhōng ___, bǎ měi jiàn zuòpǐn dōu dǎmó dào jízhì.',
    options: ['画蛇添足', '适得其反', '精益求精', '急于求成'],
    correctIndex: 2,
    explainVi: '精益求精 = tinh tế rồi lại muốn hoàn hảo hơn nữa, rất hay gặp trong văn nghị luận HSK 5.',
  },
  {
    id: 'h5c-id-6',
    kind: 'idiom',
    levelTag: 'HSK 5-6',
    promptVi: 'Câu nào mô tả việc quá ép buộc dẫn đến kết quả ngược lại?',
    passageHanzi: '教育孩子如果不顾及兴趣，一味强求，往往会___。',
    passagePinyin: 'Jiàoyù háizi rúguǒ bú gùjí xìngqù, yíwèi qiángqiú, wǎngwǎng huì ___.',
    options: ['一举两得', '耳目一新', '雪中送炭', '适得其反'],
    correctIndex: 3,
    explainVi: '适得其反 = kết quả hoàn toàn trái ngược với mong muốn ban đầu.',
  },

  // ==================== 3. ĐỌC HIỂU SUY LUẬN KHÔNG PINYIN (阅读推断 · 4 câu) ====================
  {
    id: 'h5c-inf-1',
    kind: 'inference',
    levelTag: 'HSK 5+',
    promptVi: 'Đọc đoạn văn ngắn và suy ra ý chính tác giả muốn nhấn mạnh:',
    passageHanzi: '很多人总喜欢把计划列得满满当当，结果往往因为任务太重而半途而废。其实，与其追求一天完成十件事，不如每天踏实做好两件关键的事。',
    passagePinyin: 'Hěn duō rén zǒng xǐhuan bǎ jìhuà liè de mǎnmǎn dāngdāng, jiéguǒ wǎngwǎng yīnwèi rènwu tài zhòng ér bàntúérfèi. Qíshí, yǔqí zhuīqiú yì tiān wánchéng shí jiàn shì, bùrú měitiān tāshi zuòhǎo liǎng jiàn guānjiàn de shì.',
    options: [
      'Không nên lập kế hoạch làm việc trong ngày',
      'Tập trung làm chắc việc cốt lõi hiệu quả hơn ôm đồm quá nhiều',
      'Càng nhiều nhiệm vụ thì càng dễ thành công',
      'Chỉ nên nghỉ ngơi mà không cần làm việc',
    ],
    correctIndex: 1,
    explainVi: 'Cấu trúc “与其……不如……” (thay vì… chi bằng…) nhấn mạnh: tập trung làm chắc 2 việc quan trọng tốt hơn ôm đồm.',
  },
  {
    id: 'h5c-inf-2',
    kind: 'inference',
    levelTag: 'HSK 5-6',
    promptVi: 'Dựa vào đoạn văn, có thể suy ra điều gì về “thất bại”?',
    passageHanzi: '科学家很少把实验失败看作终点。在他们眼中，每一次失败至少排除了一种错误路径，从而让真正的答案距离自己更近了一步。',
    passagePinyin: 'Kēxuéjiā hěn shǎo bǎ shíyàn shībài kànzuò zhōngdiǎn. Zài tāmen yǎnzhōng, měi yí cì shībài zhìshǎo páichú le yì zhǒng cuòwù lùjìng, cóng’ér ràng zhēnzhèng de dá’àn jùlí zìjǐ gèng jìn le yí bù.',
    options: [
      'Thất bại giúp loại trừ hướng sai để tiến gần hơn tới đáp án đúng',
      'Nhà khoa học không bao giờ làm sai thí nghiệm',
      'Thí nghiệm thất bại thì nên bỏ ngay dự án',
      'Kết quả đúng hoàn toàn nhờ may mắn',
    ],
    correctIndex: 0,
    explainVi: 'Chìa khóa đọc hiểu: “排除了一种错误路径，从而让真正的答案距离自己更近了一步”.',
  },
  {
    id: 'h5c-inf-3',
    kind: 'inference',
    levelTag: 'HSK 5-6',
    promptVi: 'Từ “断舍离” trong ngữ cảnh dưới đây mang thông điệp gì?',
    passageHanzi: '定期清理不再使用的物品，不仅能让居住环境宽敞整洁，更能帮我们分清“真正需要”与“一时冲动”，减少不必要的焦虑。',
    passagePinyin: 'Dìngqī qīnglǐ bú zài shǐyòng de wùpǐn, bùjǐn néng ràng jūzhù huánjìng kuānchǎng zhěngjié, gèng néng bāng wǒmen fēnqīng “zhēnzhèng xūyào” yǔ “yìshí chōngdòng”, jiǎnshǎo bú bìyào de jiāolǜ.',
    options: [
      'Nên mua sắm thật nhiều đồ dự trữ để phòng khi cần',
      'Dọn bớt đồ thừa giúp không gian gọn gàng và tâm trí bớt lo âu',
      'Chỉ người giàu mới cần sắp xếp lại nhà cửa',
      'Việc giữ lại mọi món đồ cũ mang lại cảm giác an toàn hơn',
    ],
    correctIndex: 1,
    explainVi: 'Mệnh đề sau “更能……” nâng ý lên lợi ích tinh thần: phân biệt nhu cầu thật và giảm lo âu (减少不必要的焦虑).',
  },
  {
    id: 'h5c-inf-4',
    kind: 'inference',
    levelTag: 'HSK 5+',
    promptVi: 'Thái độ của tác giả đối với công nghệ AI là gì?',
    passageHanzi: '人工智能确实极大地提升了信息检索效率，但深度思考、审美判断以及人与人之间的真诚共情，依然是机器无法替代的宝贵能力。',
    passagePinyin: 'Réngōng zhìnéng quèshí jídà de tíshēng le xìnxī jiǎnsuǒ xiàolǜ, dàn shēndù sīkǎo, shěnměi pànduàn yǐjí rén yǔ rén zhījiān de zhēnchéng gòngqíng, yīrán shì jīqì wúfǎ tìdài de bǎoguì nénglì.',
    options: [
      'Phủ nhận hoàn toàn mọi lợi ích của AI',
      'Cho rằng AI sẽ thay thế tất cả năng lực con người',
      'Khách quan: công nhận hiệu suất của AI nhưng khẳng định tư duy sâu và sự đồng cảm vẫn là của con người',
      'Khuyên mọi người ngừng tìm kiếm thông tin trên mạng',
    ],
    correctIndex: 2,
    explainVi: 'Cấu trúc cân bằng “确实……但……依然……” thể hiện góc nhìn khách quan chuẩn văn nghị luận HSK 5.',
  },
];

export const HSK5_PARAGRAPH_ORDERS: Hsk5ParagraphOrder[] = [
  {
    id: 'h5p-1',
    titleVi: 'Bí quyết học từ vựng bền vững',
    levelTag: 'HSK 5+',
    sentences: [
      '许多人背单词时总喜欢死记硬背，但过几天就忘了大半。',
      '其实，把生词放进具体的例句和对话中记忆，效果会好得多。',
      '此外，利用碎片时间定期复习，也是对抗遗忘的关键方法。',
      '只要坚持这样做，词汇量就能稳步提升并真正灵活运用。',
    ],
    pinyinList: [
      'Xǔduō rén bèi dāncí shí zǒng xǐhuan sǐjì yìngbèi, dàn guò jǐ tiān jiù wàng le dàbàn.',
      'Qíshí, bǎ shēngcí fàngjìn jùtǐ de lìjù hé duìhuà zhōng jìyì, xiàoguǒ huì hǎo de duō.',
      'Cǐwài, lìyòng suìpiàn shíjiān dìngqī fùxí, yě shì duìkàng yíwàng de guānjiàn fāngfǎ.',
      'Zhǐyào jiānchí zhèyàng zuò, cíhuìliàng jiù néng wěnbù tíshēng bìng zhēnzhèng línghuó yùnyòng.',
    ],
    hintVi: 'Nhìn mạch chuyển ý: Nêu vấn đề → 其实 (giải pháp 1) → 此外 (giải pháp 2) → 只要 (kết quả).',
    explainVi: 'Trình tự chuẩn bài nghị luận ngắn: nêu thực trạng sai lầm → giải pháp thực tế → bổ sung bằng 此外 → kết luận bằng 只要.',
  },
  {
    id: 'h5p-2',
    titleVi: 'Thói quen đọc sách trước khi ngủ',
    levelTag: 'HSK 5+',
    sentences: [
      '睡前刷手机不仅伤眼睛，还会让大脑长时间处于兴奋状态。',
      '因此，专家建议人们提前半小时放下电子产品。',
      '相反，翻阅几页轻松的纸质书，更容易帮助身心慢慢放松。',
      '久而久之，睡眠质量自然会得到显著的改善。',
    ],
    pinyinList: [
      'Shuìqián shuā shǒujī bùjǐn shāng yǎnjing, hái huì ràng dànǎo chángshíjiān chǔyú xīngfèn zhuàngtài.',
      'Yīncǐ, zhuānjiā jiànyì rénmen tíqián bàn xiǎoshí fàngxià diànzǐ chǎnpǐn.',
      'Xiāngfǎn, fānyuè jǐ yè qīngsōng de zhǐzhìshū, gèng róngyì bāngzhù shēnxīn mànmàn fàngsōng.',
      'Jiǔ’érjiǔzhī, shuìmián zhìliàng zìrán huì dédào xiǎnzhù de gǎishàn.',
    ],
    hintVi: 'Chú ý chuỗi liên từ: Thực trạng → 因此 (lời khuyên) → 相反 (lựa chọn ngược lại) → 久而久之 (kết quả lâu dài).',
    explainVi: 'Mạch nhân-quả rõ ràng: tác hại lướt điện thoại → lời khuyên đặt máy xuống → phương án thay thế bằng sách giấy → cải thiện giấc ngủ.',
  },
  {
    id: 'h5p-3',
    titleVi: 'Tình bạn & Sự lắng nghe',
    levelTag: 'HSK 5-6',
    sentences: [
      '人们常常以为，擅长表达才是沟通中最重要的本领。',
      '然而，真正令人感到信任的，往往是愿意耐心倾听的人。',
      '因为只有听懂对方真正的想法，回应才能说到心坎里。',
      '所以，学会安静地倾听，是建立深厚友谊的第一步。',
    ],
    pinyinList: [
      'Rénmen chángcháng yǐwéi, shàncháng biǎodá cái shì gōutōng zhōng zuì zhòngyào de běnlǐng.',
      'Rán’ér, zhēnzhèng lìngrén gǎndào xìnrèn de, wǎngwǎng shì yuànyì nàixīn qīngtīng de rén.',
      'Yīnwèi zhǐyǒu tīngdǒng duìfāng zhēnzhèng de xiǎngfǎ, huíyìng cái néng shuōdào xīnkǎn lǐ.',
      'Suǒyǐ, xuéhuì ānjìng de qīngtīng, shì jiànlì shēnhòu yǒuyì de dì yī bù.',
    ],
    hintVi: 'Bám vào cặp từ chuyển ý: 常常以为 → 然而 (bẻ lái) → 因为 (giải thích lý do) → 所以 (chốt bài).',
    explainVi: 'Cấu trúc phản đề kinh điển HSK 5–6: nêu quan niệm phổ biến → bẻ lái bằng 然而 → giải thích bằng 因为 → đúc kết bằng 所以.',
  },
  {
    id: 'h5p-4',
    titleVi: 'Hành trình thích nghi ở thành phố mới',
    levelTag: 'HSK 5+',
    sentences: [
      '刚搬到这座陌生城市时，我连地铁换乘路线都常常搞错。',
      '起初，面对快节奏的生活，心里难免有些孤独和紧张。',
      '渐渐地，我在社区活动中认识了几位非常热心的邻居。',
      '如今，这里已经不再只是工作地，而是我充满归属感的家。',
    ],
    pinyinList: [
      'Gāng bāndào zhè zuò mòshēng chéngshì shí, wǒ lián dìtiě huànchéng lùxiàn dōu chángcháng gǎocuò.',
      'Qǐchū, miànduì kuàijiézòu de shēnghuó, xīnlǐ nánmiǎn yǒuxiē gūdú hé jǐnzhāng.',
      'Jiànjiàn de, wǒ zài shèqū huódòng zhōng rènshi le jǐ wèi fēicháng rèxīn de línjū.',
      'Rújīn, zhèlǐ yǐjīng bú zài zhǐshì gōngzuòdì, érshì wǒ chōngmǎn guīshǔgǎn de jiā.',
    ],
    hintVi: 'Theo trục thời gian: 刚搬到 → 起初 → 渐渐地 → 如今.',
    explainVi: 'Dấu hiệu thời gian tăng tiến giúp xếp đúng ngay lập tức: mới đến → ban đầu → dần dần → ngày nay.',
  },
  {
    id: 'h5p-5',
    titleVi: 'Giá trị của việc tự đặt mục tiêu nhỏ',
    levelTag: 'HSK 5-6',
    sentences: [
      '宏伟的梦想固然令人振奋，但如果缺乏清晰路径就容易落空。',
      '最有效的做法，是先把大目标拆解成一个个可执行的小步骤。',
      '每完成一步，大脑都会获得成就感，进而产生继续前进的动力。',
      '这样积累下去，看似遥远的终点也会在不知不觉中被抵达。',
    ],
    pinyinList: [
      'Hóngwěi de mèngxiǎng gùrán lìngrén zhènfèn, dàn rúguǒ quēfá qīngxī lùjìng jiù róngyì luòkōng.',
      'Zuì yǒuxiào de zuòfǎ, shì xiān bǎ dà mùbiāo chāijiě chéng yí gè gè kě zhíxíng de xiǎo bùzhòu.',
      'Měi wánchéng yí bù, dànǎo dōu huì huòdé chéngjiùgǎn, jìn’ér chǎnshēng jìxù qiánjìn de dònglì.',
      'Zhèyàng jīlěi xiàqù, kànsì yáoyuǎn de zhōngdiǎn yě huì zài bùzhībùjué zhōng bèi dǐdá.',
    ],
    hintVi: 'Nhìn mạch logic: 固然…但 (vấn đề) → 先… (cách làm) → 每完成一步 (cơ chế) → 这样 (tổng kết).',
    explainVi: 'Từ 拆解小步骤 (chia nhỏ bước) nối tiếp liền mạch sang 每完成一步 (mỗi bước hoàn thành) rồi chốt bằng 这样积累下去.',
  },
  {
    id: 'h5p-6',
    titleVi: 'Lối sống xanh trong đời sống hiện đại',
    levelTag: 'HSK 5+',
    sentences: [
      '随着城市规模不断扩大，资源消耗和垃圾处理压力日益突出。',
      '面对这一挑战，政府一方面完善了垃圾分类制度，一方面推广新能源。',
      '与此同时，普通市民也开始自觉选择步行、骑行或公共交通出行。',
      '只有社会各方共同参与，绿色可持续发展才能真正落到实处。',
    ],
    pinyinList: [
      'Suízhe chéngshì guīmó búduàn kuòdà, zīyuán xiāohào hé lājī chǔlǐ yālì rìyì tūchū.',
      'Miànduì zhè yì tiǎozhàn, zhèngfǔ yìfāngmiàn wánshàn le lājī fēnlèi zhìdù, yìfāngmiàn tuīguǎng xīn néngyuán.',
      'Yǔcǐtóngshí, pǔtōng shìmín yě kāishǐ zìjué xuǎnzé bùxíng, qíxíng huò gōnggòng jiāotōng chūxíng.',
      'Zhǐyǒu shèhuì gèfāng gòngtóng cānyù, lǜsè kěchíxù fāzhǎn cái néng zhēnzhèng luòdào shíchù.',
    ],
    hintVi: 'Chú ý đối ứng: 压力突出 → 面对这一挑战 (chính phủ) → 与此同时 (người dân) → 只有…才 (cả xã hội).',
    explainVi: '“这一挑战” bắt buộc trỏ lại câu nói về áp lực tài nguyên & rác thải; sau đó tách 2 phía chính phủ / người dân rồi gộp bằng 各方.',
  },
];
