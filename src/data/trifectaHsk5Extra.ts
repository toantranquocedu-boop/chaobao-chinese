import type { GradedReadingItem, LingoPack } from './trifectaHubData';

/**
 * Brand-new HSK 5 graded reading articles (independent from Hsk5ReadingStudio & STORIES)
 * and HSK 5 rapid-reflex speaking packs for Tri thức → Tinh hoa.
 */
export const GRADED_READINGS_HSK5_EXTRA: GradedReadingItem[] = [
  {
    id: 'cb-r5a',
    level: 5,
    titleVi: 'Nghệ thuật lắng nghe',
    titleZh: '倾听的艺术',
    emoji: '🎧',
    summaryVi: 'Bài đọc HSK 5 về giao tiếp sâu sắc, thấu hiểu và rút ngắn khoảng cách.',
    sentences: [
      { zh: '在日常交流中，人们往往更急于表达自己的看法，却忽视了倾听的力量。', pinyin: 'Zài rìcháng jiāoliú zhōng, rénmen wǎngwǎng gèng jíyú biǎodá zìjǐ de kànfǎ, què hūshì le qīngtīng de lìliàng.', vi: 'Trong giao tiếp hằng ngày, người ta thường vội bày tỏ quan điểm mình mà bỏ quên sức mạnh của việc lắng nghe.' },
      { zh: '真正的倾听并非沉默不语，而是用心理解对方话语背后的情绪与需求。', pinyin: 'Zhēnzhèng de qīngtīng bìng fēi chénmò bù yǔ, érshì yòngxīn lǐjiě duìfāng huàyǔ bèihòu de qíngxù yǔ xūqiú.', vi: 'Lắng nghe thực sự không phải im lặng không nói, mà là tận tâm thấu hiểu cảm xúc và nhu cầu sau lời nói đối phương.' },
      { zh: '当你愿意放下成见、耐心听完别人说话时，彼此之间的信任就会自然建立起来。', pinyin: 'Dāng nǐ yuànyì fàngxià chéngjiàn, nàixīn tīngwán biérén shuōhuà shí, bǐcǐ zhījiān de xìnrèn jiù huì zìrán jiànlì qǐlái.', vi: 'Khi bạn sẵn lòng gác định kiến và kiên nhẫn nghe hết lời người khác, niềm tin giữa đôi bên sẽ tự nhiên hình thành.' },
      { zh: '因此，与其费尽心思争辩谁对谁错，不如先学会安静而真诚地倾听。', pinyin: 'Yīncǐ, yǔqí fèijìn xīnsi zhēngbiàn shéi duì shéi cuò, bùrú xiān xuéhuì ānjìng ér zhēnchéng de qīngtīng.', vi: 'Vì vậy, thay vì tốn sức tranh cãi ai đúng ai sai, chi bằng học cách lắng nghe lặng lẽ và chân thành trước.' },
    ],
    glossary: [
      { hanzi: '倾听', pinyin: 'qīngtīng', hanViet: 'KHUYNH THÍNH', meaning: 'Lắng nghe chăm chú' },
      { hanzi: '忽视', pinyin: 'hūshì', hanViet: 'HỐT THỊ', meaning: 'Xem nhẹ, lơ là' },
      { hanzi: '成见', pinyin: 'chéngjiàn', hanViet: 'THÀNH KIẾN', meaning: 'Định kiến có sẵn' },
      { hanzi: '争辩', pinyin: 'zhēngbiàn', hanViet: 'TRANH BIỆN', meaning: 'Tranh cãi, biện luận' },
    ],
    quiz: [
      {
        questionVi: 'Theo bài đọc, lắng nghe thực sự được hiểu là gì?',
        options: ['Tận tâm hiểu cảm xúc và nhu cầu sau lời nói', 'Im lặng hoàn toàn không phản hồi', 'Vội vàng ngắt lời để nêu quan điểm'],
        correctIndex: 0,
        explainVi: 'Câu 2 nêu rõ: 并非沉默不语，而是用心理解对方话语背后的情绪与需求.',
      },
      {
        questionVi: 'Cặp liên từ “与其……不如……” ở câu cuối nhấn mạnh lời khuyên nào?',
        options: ['Nên học lắng nghe chân thành thay vì tranh cãi đúng sai', 'Nên tranh cãi để tìm ra người thắng', 'Nên tránh nói chuyện với mọi người'],
        correctIndex: 0,
        explainVi: '与其 A，不如 B mang nghĩa “thay vì A, chi bằng B”.',
      },
    ],
  },
  {
    id: 'cb-r5b',
    level: 5,
    titleVi: 'Phía sau sự bận rộn',
    titleZh: '忙碌的背后',
    emoji: '⏳',
    summaryVi: 'Bài đọc HSK 5 về quản lý thời gian, phân biệt bận hiệu quả và bận theo thói quen.',
    sentences: [
      { zh: '如今，很多人把“很忙”当成努力的证明，却很少停下来思考自己在忙什么。', pinyin: 'Rújīn, hěn duō rén bǎ “hěn máng” dàngchéng nǔlì de zhèngmíng, què hěn shǎo tíng xiàlái sīkǎo zìjǐ zài máng shénme.', vi: 'Ngày nay nhiều người xem “rất bận” là bằng chứng của nỗ lực, nhưng hiếm khi dừng lại nghĩ mình đang bận vì điều gì.' },
      { zh: '如果每天只顾着处理紧急却不重要的小事，时间很快就会被消耗殆尽。', pinyin: 'Rúguǒ měitiān zhǐ gùzhe chǔlǐ jǐnjí què bú zhòngyào de xiǎoshì, shíjiān hěn kuài jiù huì bèi xiāohào dàijìn.', vi: 'Nếu mỗi ngày chỉ mải giải quyết việc gấp nhưng kém quan trọng, thời gian sẽ nhanh chóng cạn kiệt.' },
      { zh: '真正高效的人懂得先分清轻重缓急，把有限的精力投入到最有价值的目标上。', pinyin: 'Zhēnzhèng gāoxiào de rén dǒngde xiān fēnqīng qīngzhòng huǎnjí, bǎ yǒuxiàn de jīnglì tóurù dào zuì yǒu jiàzhí de mùbiāo shàng.', vi: 'Người thực sự hiệu quả hiểu cách phân rõ nặng nhẹ trước sau, dồn sức lực hữu hạn vào mục tiêu giá trị nhất.' },
      { zh: '学会合理留白与反思，生活才会既有节奏感，又充满前行的动力。', pinyin: 'Xuéhuì hélǐ liúbái yǔ fǎnsī, shēnghuó cái huì jì yǒu jiézòugǎn, yòu chōngmǎn qiánxíng de dònglì.', vi: 'Biết chừa khoảng nghỉ hợp lý và tự soi xét, cuộc sống mới vừa có nhịp điệu vừa đầy động lực tiến lên.' },
    ],
    glossary: [
      { hanzi: '紧急', pinyin: 'jǐnjí', hanViet: 'KHẨN CẤP', meaning: 'Khẩn cấp, gấp rút' },
      { hanzi: '轻重缓急', pinyin: 'qīngzhòng huǎnjí', hanViet: 'KHINH TRỌNG HOÃN CẤP', meaning: 'Thứ tự nặng nhẹ gấp chậm' },
      { hanzi: '精力', pinyin: 'jīnglì', hanViet: 'TINH LỰC', meaning: 'Sức lực, tâm trí' },
      { hanzi: '反思', pinyin: 'fǎnsī', hanViet: 'PHẢN TƯ', meaning: 'Suy ngẫm lại bản thân' },
    ],
    quiz: [
      {
        questionVi: 'Người hiệu quả thực sự có thói quen nào?',
        options: ['Phân rõ việc chính phụ, tập trung mục tiêu giá trị nhất', 'Làm tất cả việc vặt cùng lúc không nghỉ', 'Càng bận kín lịch càng tốt'],
        correctIndex: 0,
        explainVi: 'Câu 3: 先分清轻重缓急，把有限的精力投入到最有价值的目标上.',
      },
      {
        questionVi: 'Tác giả khuyên thêm điều gì ở câu kết để cuộc sống bền vững?',
        options: ['Biết nghỉ ngơi hợp lý và tự phản tư', 'Cắt giảm toàn bộ thời gian ngủ', 'Chỉ làm theo kế hoạch của người khác'],
        correctIndex: 0,
        explainVi: 'Câu 4: 学会合理留白与反思.',
      },
    ],
  },
  {
    id: 'cb-r5c',
    level: 5,
    titleVi: 'Thành phố xanh từ thói quen nhỏ',
    titleZh: '绿色城市与小习惯',
    emoji: '🌿',
    summaryVi: 'Bài đọc HSK 5 chủ đề sinh thái, công nghệ và trách nhiệm công dân hiện đại.',
    sentences: [
      { zh: '提起保护环境，很多人觉得那是政府和大企业才能完成的大事。', pinyin: 'Tíqǐ bǎohù huánjìng, hěn duō rén juéde nà shì zhèngfǔ hé dà qǐyè cái néng wánchéng de dàshì.', vi: 'Nhắc tới bảo vệ môi trường, nhiều người nghĩ đó là chuyện lớn chỉ chính phủ và doanh nghiệp lớn mới làm được.' },
      { zh: '然而事实上，城市能否变得更宜居，与每位居民日常的小习惯密切相关。', pinyin: 'Rán\'ér shìshí shàng, chéngshì néngfǒu biàn de gèng yíjū, yǔ měi wèi jūmín rìcháng de xiǎo xíguàn mìqiè xiāngguān.', vi: 'Thế nhưng thực tế, thành phố có đáng sống hơn không lại gắn mật thiết với thói quen nhỏ của từng cư dân.' },
      { zh: '例如少拿一个塑料袋、短途出行选择骑车，坚持下来就能显著减少浪费与污染。', pinyin: 'Lìrú shǎo ná yígè sùliàodài, duǎntú chūxíng xuǎnzé qíchē, jiānchí xiàlái jiù néng xiǎnzhù jiǎnshǎo làngfèi yǔ wūrǎn.', vi: 'Ví như bớt lấy một túi nilon, quãng đường ngắn chọn đạp xe, kiên trì sẽ giảm rõ rệt lãng phí và ô nhiễm.' },
      { zh: '只要人人都迈出一小步，绿色、可持续的未来就会一步步成为现实。', pinyin: 'Zhǐyào rénrén dōu màichū yì xiǎo bù, lǜsè, kě chíxù de wèilái jiù huì yíbùbù chéngwéi xiànshí.', vi: 'Chỉ cần mỗi người bước một bước nhỏ, tương lai xanh và bền vững sẽ từng bước trở thành hiện thực.' },
    ],
    glossary: [
      { hanzi: '宜居', pinyin: 'yíjū', hanViet: 'NGHI CƯ', meaning: 'Đáng sống, dễ chịu để ở' },
      { hanzi: '居民', pinyin: 'jūmín', hanViet: 'CƯ DÂN', meaning: 'Cư dân địa phương' },
      { hanzi: '显著', pinyin: 'xiǎnzhù', hanViet: 'HIỂN TRỨ', meaning: 'Rõ rệt, nổi bật' },
      { hanzi: '可持续', pinyin: 'kě chíxù', hanViet: 'KHẢ TRÌ TỤC', meaning: 'Bền vững' },
    ],
    quiz: [
      {
        questionVi: 'Quan điểm chính của đoạn văn là gì?',
        options: ['Thói quen nhỏ của từng người quyết định môi trường xanh', 'Người dân bình thường không thể góp sức bảo vệ môi trường', 'Chỉ cần giảm dùng túi nilon là đủ hết ô nhiễm'],
        correctIndex: 0,
        explainVi: 'Câu 2 & 4 nhấn mạnh sự thay đổi lớn bắt đầu từ thói quen nhỏ của mỗi cư dân.',
      },
      {
        questionVi: 'Từ “显著” trong câu 3 có nghĩa gần nhất với từ nào?',
        options: ['明显 (Rõ rệt)', '模糊 (Mơ hồ)', '偶然 (Tình cờ)'],
        correctIndex: 0,
        explainVi: '显著 (hiển trứ) = nổi bật, rõ rệt, đồng nghĩa gần với 明显.',
      },
    ],
  },
];

export const LINGOHUT_PACKS_HSK5_EXTRA: LingoPack[] = [
  {
    id: 'lh-hsk5-biz',
    titleVi: 'Công sở & Đàm phán (HSK 5)',
    emoji: '💼',
    color: '#0F766E',
    phrases: [
      { id: 'lh-b1', zh: '我们从全局出发来评估', pinyin: 'Wǒmen cóng quánjú chūfā lái pínggū', vi: 'Chúng tôi đánh giá dựa trên toàn cục' },
      { id: 'lh-b2', zh: '这方案符合双方利益', pinyin: 'Zhè fāng\'àn fúhé shuāngfāng lìyì', vi: 'Phương án này phù hợp lợi ích đôi bên' },
      { id: 'lh-b3', zh: '请尽快落实这项细节', pinyin: 'Qǐng jǐnkuài luòshí zhè xiàng xìjié', vi: 'Vui lòng sớm triển khai chi tiết này' },
      { id: 'lh-b4', zh: '我们需要提高执行效率', pinyin: 'Wǒmen xūyào tígāo zhíxíng xiàolǜ', vi: 'Chúng ta cần nâng cao hiệu suất thực thi' },
      { id: 'lh-b5', zh: '我愿意主动承担责任', pinyin: 'Wǒ yuànyì zhǔdòng chéngdān zérèn', vi: 'Tôi sẵn sàng chủ động gánh vác trách nhiệm' },
      { id: 'lh-b6', zh: '感谢贵团队的密切配合', pinyin: 'Gǎnxiè guì tuánduì de mìqiè pèihé', vi: 'Cảm ơn sự phối hợp chặt chẽ của quý nhóm' },
    ],
  },
  {
    id: 'lh-hsk5-arg',
    titleVi: 'Lập luận & Thuyết trình (HSK 5)',
    emoji: '🎙️',
    color: '#6D28D9',
    phrases: [
      { id: 'lh-r1', zh: '事实上并非如此', pinyin: 'Shìshí shàng bìng fēi rúcǐ', vi: 'Trên thực tế không phải như vậy' },
      { id: 'lh-r2', zh: '由此可见规划的重要性', pinyin: 'Yóucǐ kějiàn guīhuà de zhòngyào xìng', vi: 'Từ đó thấy rõ tầm quan trọng của kế hoạch' },
      { id: 'lh-r3', zh: '与其抱怨不如行动', pinyin: 'Yǔqí bàoyuàn bùrú xíngdòng', vi: 'Thay vì than vãn chi bằng hành động' },
      { id: 'lh-r4', zh: '这会产生深远的影响', pinyin: 'Zhè huì chǎnshēng shēnyuǎn de yǐngxiǎng', vi: 'Điều này sẽ tạo ảnh hưởng sâu rộng' },
      { id: 'lh-r5', zh: '总之坚持终会有收获', pinyin: 'Zǒngzhī jiānchí zhōng huì yǒu shōuhuò', vi: 'Tóm lại kiên trì ắt sẽ có thành quả' },
      { id: 'lh-r6', zh: '我们不妨换个角度思考', pinyin: 'Wǒmen bùfáng huàn gè jiǎodù sīkǎo', vi: 'Ta thử đổi góc nhìn khác xem sao' },
    ],
  },
];
