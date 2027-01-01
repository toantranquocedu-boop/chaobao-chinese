import type { Hsk5EssayPrompt } from './hsk5WritingData';

/**
 * 12 additional HSK 5 Writing Part 2 essay prompts (h5e-7 … h5e-18)
 * Combined with h5e-1 … h5e-6 => full 18 official-style essay prompts covering 5上 & 5下.
 */
export const HSK5_EXTRA_ESSAYS: Hsk5EssayPrompt[] = [
  {
    id: 'h5e-7',
    unit: 1,
    lesson: 2,
    titleVi: 'Lần đầu tự nấu bữa cơm gia đình',
    themeVi: 'Gia đình & Đời sống (5上)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '悄悄', pinyin: 'qiāoqiāo', meaning: 'Lặng lẽ' },
      { hanzi: '安慰', pinyin: 'ānwèi', meaning: 'An ủi' },
      { hanzi: '满足', pinyin: 'mǎnzú', meaning: 'Hài lòng, đáp ứng' },
      { hanzi: '感动', pinyin: 'gǎndòng', meaning: 'Cảm động' },
      { hanzi: '微笑', pinyin: 'wēixiào', meaning: 'Mỉm cười' },
    ],
    recommendedConnectors: ['虽然……但是……', '没想到……', '让……'],
    outlineHintsVi: [
      'Mở bài: Một buổi chiều bố mẹ về muộn, bạn lặng lẽ (悄悄) chuẩn bị bữa tối.',
      'Thân bài: Lúc đầu hơi vụng nhưng bố mẹ vẫn an ủi (安慰) và mỉm cười (微笑).',
      'Kết bài: Cả nhà thấy ấm lòng, thỏa mãn (满足) và cảm động (感动).',
    ],
    sampleHanzi:
      '上周五爸妈加班很晚，我决定悄悄给他们做一顿晚饭。虽然我第一次炒菜有点紧张，还差点把米饭煮糊了，但爸妈回来后笑着安慰我说能吃上孩子做的饭已经很幸福。看着他们满足的微笑，我心里既温暖又感动。原来为家人付出一点努力，竟能换来这么珍贵的快乐。',
    samplePinyin:
      'Shàng zhōuwǔ bàmā jiābān hěn wǎn, wǒ juédìng qiāoqiāo gěi tāmen zuò yí dùn wǎnfàn. Suīrán wǒ dì yī cì chǎocài yǒudiǎn jǐnzhāng, hái chàdiǎn bǎ mǐfàn zhǔhú le, dàn bàmā huílái hòu xiàozhe ānwèi wǒ shuō néng chīshàng háizi zuò de fàn yǐjīng hěn xìngfú. Kànzhe tāmen mǎnzú de wēixiào, wǒ xīnlǐ jì wēnnuǎn yòu gǎndòng. Yuánlái wèi jiārén fùchū yìdiǎn nǔlì, jìng néng huànlái zhème zhēnguì de kuàilè.',
    sampleMeaningVi:
      'Thứ sáu tuần trước bố mẹ tăng ca muộn, tôi quyết định lặng lẽ nấu bữa tối. Tuy lần đầu xào nấu hơi run và suýt nấu khê cơm, bố mẹ về vẫn mỉm cười an ủi rằng được ăn cơm con nấu đã rất hạnh phúc. Nhìn nụ cười mãn nguyện của bố mẹ, lòng tôi vừa ấm áp vừa cảm động.',
  },
  {
    id: 'h5e-8',
    unit: 2,
    lesson: 5,
    titleVi: 'Chuyến tham quan bảo tàng đáng nhớ',
    themeVi: 'Văn hóa & Lịch sử (5上)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '优美', pinyin: 'yōuměi', meaning: 'Tao nhã, đẹp đẽ' },
      { hanzi: '从而', pinyin: "cóng'ér", meaning: 'Từ đó mà' },
      { hanzi: '对比', pinyin: 'duìbǐ', meaning: 'So sánh, tương phản' },
      { hanzi: '产生', pinyin: 'chǎnshēng', meaning: 'Nảy sinh' },
      { hanzi: '欣赏', pinyin: 'xīnshǎng', meaning: 'Thưởng thức' },
    ],
    recommendedConnectors: ['不仅……还……', '通过……从而……', '因此'],
    outlineHintsVi: [
      'Mở bài: Kể chuyến thăm bảo tàng ngắm hiện vật tinh xảo, tao nhã (优美).',
      'Thân bài: Qua so sánh (对比) xưa và nay, bạn nảy sinh (产生) hứng thú sâu sắc và biết thưởng thức (欣赏) nghệ thuật.',
      'Kết bài: Nhờ đó (从而) hiểu thêm lịch sử nước nhà.',
    ],
    sampleHanzi:
      '周末我参观了城市历史博物馆，在展厅里欣赏到许多造型优美的古老瓷器。通过把古代作品与现代设计进行对比，我对传统工艺产生了浓厚的兴趣。讲解员生动地介绍了每件文物背后的故事，从而让我更深刻地体会到祖先的智慧。这趟旅行收获实在太大了。',
    samplePinyin:
      "Zhōumò wǒ cānguān le chéngshì lìshǐ bówùguǎn, zài zhǎntīng lǐ xīnshǎng dào xǔduō zàoxíng yōuměi de gǔlǎo cíqì. Tōngguò bǎ gǔdài zuòpǐn yǔ xiàndài shèjì jìnxíng duìbǐ, wǒ duì chuántǒng gōngyì chǎnshēng le nónghòu de xìngqù. Jiǎngjiěyuán shēngdòng de jièshào le měi jiàn wénwù bèihòu de gùshi, cóng'ér ràng wǒ gèng shēnkè de tǐhuì dào zǔxiān de zhìhuì. Zhè tàng lǚxíng shōuhuò shízài tài dà le.",
    sampleMeaningVi:
      'Cuối tuần tôi tham quan bảo tàng lịch sử thành phố và thưởng thức nhiều đồ gốm cổ dáng vẻ tao nhã. Qua việc đối chiếu tác phẩm xưa và thiết kế nay, tôi nảy sinh hứng thú sâu sắc với thủ công truyền thống và cảm nhận rõ trí tuệ cha ông.',
  },
  {
    id: 'h5e-9',
    unit: 3,
    lesson: 8,
    titleVi: 'Bài học từ một lần thất bại',
    themeVi: 'Nhân sinh & Trải nghiệm (5上)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '亲自', pinyin: 'qīnzì', meaning: 'Tự tay, đích thân' },
      { hanzi: '显得', pinyin: 'xiǎnde', meaning: 'Trông có vẻ' },
      { hanzi: '鼓励', pinyin: 'gǔlì', meaning: 'Khích lệ' },
      { hanzi: '终于', pinyin: 'zhōngyú', meaning: 'Cuối cùng cũng' },
      { hanzi: '成长', pinyin: 'chéngzhǎng', meaning: 'Trưởng thành' },
    ],
    recommendedConnectors: ['一开始……后来……', '在……的鼓励下', '原来……'],
    outlineHintsVi: [
      'Mở bài: Lần đầu bạn tự tay (亲自) thực hiện một việc khó nhưng trông có vẻ (显得) lúng túng.',
      'Thân bài: Nhờ lời khích lệ (鼓励) của thầy cô/bạn bè, bạn kiên trì sửa sai.',
      'Kết bài: Cuối cùng (终于) thành công và trưởng thành (成长) hơn.',
    ],
    sampleHanzi:
      '去年我决定亲自策划班级文艺晚会。刚开始因为缺乏经验，现场安排显得有些混乱，我一度非常难过。好在班主任一直耐心地鼓励我，教我把任务分成小步骤去完成。经过两周的不断调整，晚会终于顺利举行并赢得热烈掌声。那次经历让我真正懂得了什么是成长。',
    samplePinyin:
      'Qùnián wǒ juédìng qīnzì cèhuà bānjí wényì wǎnhuì. Gāng kāishǐ yīnwèi quēfá jīngyàn, xiànchǎng ānpái xiǎnde yǒuxiē hùnluàn, wǒ yídù fēicháng nánguò. Hǎozài bānzhǔrèn yìzhí nàixīn de gǔlì wǒ, jiāo wǒ bǎ rènwu fēnchéng xiǎo bùzhòu qù wánchéng. Jīngguò liǎng zhōu de búduàn tiáozhěng, wǎnhuì zhōngyú shùnlì jǔxíng bìng yíngdé rèliè zhǎngshēng. Nà cì jīnglì ràng wǒ zhēnzhèng dǒngde le shénme shì chéngzhǎng.',
    sampleMeaningVi:
      'Năm ngoái tôi tự tay lên kế hoạch đêm văn nghệ của lớp. Lúc đầu thiếu kinh nghiệm nên mọi thứ hơi rối, nhưng nhờ cô chủ nhiệm khích lệ, cuối cùng buổi diễn cũng thành công rực rỡ và giúp tôi hiểu thế nào là trưởng thành.',
  },
  {
    id: 'h5e-10',
    unit: 4,
    lesson: 11,
    titleVi: 'Thói quen ghi chép mỗi ngày',
    themeVi: 'Học tập & Tư duy (5上)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '继续', pinyin: 'jìxù', meaning: 'Tiếp tục' },
      { hanzi: '显示', pinyin: 'xiǎnshì', meaning: 'Cho thấy' },
      { hanzi: '总结', pinyin: 'zǒngjié', meaning: 'Tổng kết' },
      { hanzi: '清晰', pinyin: 'qīngxī', meaning: 'Rõ ràng' },
      { hanzi: '提高', pinyin: 'tígāo', meaning: 'Nâng cao' },
    ],
    recommendedConnectors: ['每次……都……', '结果……', '不仅……而且……'],
    outlineHintsVi: [
      'Mở bài: Thói quen tổng kết (总结) bài học mỗi tối.',
      'Thân bài: Dù bận vẫn tiếp tục (继续), giúp tư duy rõ ràng (清晰).',
      'Kết bài: Kết quả thi cho thấy (显示) thành tích nâng cao (提高) rõ rệt.',
    ],
    sampleHanzi:
      '从这个学期开始，我养成了每天睡前总结错题的习惯。哪怕白天再累，休息十分钟后我也会继续完成笔记本上的记录。慢慢地，我对每个语法点的理解越来越清晰。期末考试成绩显示，我的阅读和写作分数都明显提高了。好习惯确实是通往成功最可靠的桥梁。',
    samplePinyin:
      'Cóng zhège xuéqī kāishǐ, wǒ yǎngchéng le měitiān shuìqián zǒngjié cuòtí de xíguàn. Nǎpà báitiān zài lèi, xiūxi shí fēnzhōng hòu wǒ yě huì jìxù wánchéng bǐjìběn shàng de jìlù. Mànmàn de, wǒ duì měi gè yǔfǎdiǎn de lǐjiě yuèláiyuè qīngxī. Qīmò kǎoshì chéngjì xiǎnshì, wǒ de yuèdú hé xiězuò fēnshù dōu míngxiǎn tígāo le. Hǎo xíguàn quèshí shì tōngwǎng chénggōng zuì kěkào de qiáoliáng.',
    sampleMeaningVi:
      'Từ học kỳ này tôi rèn thói quen tổng kết lỗi sai mỗi tối. Dù mệt vẫn nghỉ chút rồi tiếp tục ghi chép, dần hiểu ngữ pháp rõ ràng hơn và điểm cuối kỳ cho thấy kỹ năng đọc viết tăng rõ rệt.',
  },
  {
    id: 'h5e-11',
    unit: 5,
    lesson: 14,
    titleVi: 'Trận đấu giao hữu đầy kịch tính',
    themeVi: 'Thể thao & Đồng đội (5上)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '激烈', pinyin: 'jīliè', meaning: 'Kịch liệt, sôi nổi' },
      { hanzi: '胜利', pinyin: 'shènglì', meaning: 'Chiến thắng' },
      { hanzi: '配合', pinyin: 'pèihé', meaning: 'Phối hợp' },
      { hanzi: '紧张', pinyin: 'jǐnzhāng', meaning: 'Căng thẳng' },
      { hanzi: '难忘', pinyin: 'nánwàng', meaning: 'Khó quên' },
    ],
    recommendedConnectors: ['虽然……但是……', '只有……才……', '终于……'],
    outlineHintsVi: [
      'Mở bài: Giới thiệu trận bóng đá/bóng rổ diễn ra vô cùng kịch liệt (激烈).',
      'Thân bài: Không khí căng thẳng (紧张), nhưng cả đội phối hợp (配合) ăn ý.',
      'Kết bài: Giành chiến thắng (胜利) khó quên (难忘).',
    ],
    sampleHanzi:
      '上周学校举行了一场激烈的篮球友谊赛。比赛最后五分钟比分依然接近，全场气氛非常紧张。我们没有各自单打，而是不断传球、默契配合。就在哨声响起前，队长投进了关键一球，帮我们赢得了来之不易的胜利。这段并肩作战的记忆真的令人非常难忘。',
    samplePinyin:
      'Shàng zhōu xuéxiào jǔxíng le yì chǎng jīliè de lánqiú yǒuyìsài. Bǐsài zuìhòu wǔ fēnzhōng bǐfēn yīrán jiējìn, quánchǎng qìfēn fēicháng jǐnzhāng. Wǒmen méiyǒu gèzì dāndǎ, ér shì búduàn chuánqiú, mòqì pèihé. Jiù zài shàoshēng xiǎngqǐ qián, duìzhǎng tóujìn le guānjiàn yì qiú, bāng wǒmen yíngdé le láizhībúyì de shènglì. Zhè duàn bìngjiān zuòzhàn de jìyì zhēn de lìng rén fēicháng nánwàng.',
    sampleMeaningVi:
      'Tuần trước trường tổ chức trận bóng rổ giao hữu kịch liệt. Năm phút cuối không khí cực kỳ căng thẳng, nhờ phối hợp ăn ý nên đội giành chiến thắng quý giá và khó quên.',
  },
  {
    id: 'h5e-12',
    unit: 6,
    lesson: 18,
    titleVi: 'Gặp gỡ lại người bạn cũ',
    themeVi: 'Tình bạn & Thời gian (5上)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '暂时', pinyin: 'zànshí', meaning: 'Tạm thời' },
      { hanzi: '忽然', pinyin: 'hūrán', meaning: 'Bỗng nhiên' },
      { hanzi: '询问', pinyin: 'xúnwèn', meaning: 'Hỏi thăm' },
      { hanzi: '改变', pinyin: 'gǎibiàn', meaning: 'Thay đổi' },
      { hanzi: '友谊', pinyin: 'yǒuyì', meaning: 'Tình bạn' },
    ],
    recommendedConnectors: ['没想到……', '即使……也……', '原来……'],
    outlineHintsVi: [
      'Mở bài: Bỗng nhiên (忽然) gặp lại bạn cũ từng tạm thời (暂时) chuyển đi xa.',
      'Thân bài: Hai người vui vẻ hỏi thăm (询问) nhau về cuộc sống và sự thay đổi (改变).',
      'Kết bài: Tình bạn (友谊) chân thành chẳng phai nhạt theo thời gian.',
    ],
    sampleHanzi:
      '昨天我在书店找资料时，忽然看见一个熟悉的背影。走近一看，居然是两年前因搬家而暂时告别的老朋友。我们激动地互相询问对方的学习与近况，发现虽然彼此的身高和性格有些改变，但聊天时依然像从前一样亲切。真正珍贵的友谊，从来不会被距离和时间冲淡。',
    samplePinyin:
      'Zuótiān wǒ zài shūdiàn zhǎo zīliào shí, hūrán kànjiàn yígè shúxī de bèiyǐng. Zǒujìn yíkàn, jūrán shì liǎng nián qián yīn bānjiā ér zànshí gàobié de lǎo péngyou. Wǒmen jīdòng de hùxiāng xúnwèn duìfāng de xuéxí yǔ jìnkuàng, fāxiàn suīrán bǐcǐ de shēngāo hé xìnggé yǒuxiē gǎibiàn, dàn liáotiān shí yīrán xiàng cóngqián yíyàng qīnqiè. Zhēnzhèng zhēnguì de yǒuyì, cónglái búhuì bèi jùlí hé shíjiān chōngdàn.',
    sampleMeaningVi:
      'Hôm qua ở hiệu sách tôi bỗng nhiên gặp lại người bạn cũ từng tạm chia xa hai năm trước. Hai đứa hào hứng hỏi thăm nhau; dù có nhiều thay đổi nhưng tình bạn chân thành vẫn vẹn nguyên như xưa.',
  },
  {
    id: 'h5e-13',
    unit: 7,
    lesson: 19,
    titleVi: 'Tinh thần trách nhiệm trong công sở',
    themeVi: 'Xã hội & Công sở (5下)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '职场', pinyin: 'zhíchǎng', meaning: 'Công sở' },
      { hanzi: '效率', pinyin: 'xiàolǜ', meaning: 'Hiệu suất' },
      { hanzi: '责任', pinyin: 'zérèn', meaning: 'Trách nhiệm' },
      { hanzi: '协调', pinyin: 'xiétiáo', meaning: 'Điều phối' },
      { hanzi: '评价', pinyin: 'píngjià', meaning: 'Đánh giá' },
    ],
    recommendedConnectors: ['不仅……还……', '因此', '只要……就……'],
    outlineHintsVi: [
      'Mở bài: Khi mới bước vào công sở (职场), cần hiểu tầm quan trọng của trách nhiệm (责任).',
      'Thân bài: Biết điều phối (协调) giúp nâng cao hiệu suất (效率) cả nhóm.',
      'Kết bài: Nhờ vậy nhận được đánh giá (评价) tích cực từ mọi người.',
    ],
    sampleHanzi:
      '刚进入职场的人往往渴望尽快展现能力，但其实团队合作更为重要。在完成项目时，我们需要主动承担自己的责任，同时积极与同事沟通协调，这样才能大幅提高整体效率。只要踏实做好每一项工作，最终自然会赢得领导和同事客观而高度的评价。',
    samplePinyin:
      'Gāng jìnrù zhíchǎng de rén wǎngwǎng kěwàng jǐnkuài zhǎnxiàn nénglì, dàn qíshí tuánduì hézuò gèng wéi zhòngyào. Zài wánchéng xiàngmù shí, wǒmen xūyào zhǔdòng chéngdān zìjǐ de zérèn, tóngshí jījí yǔ tóngshì gōutōng xiétiáo, zhèyàng cái néng dàfú tígāo zhěngtǐ xiàolǜ. Zhǐyào tāshí zuòhǎo měi yí xiàng gōngzuò, zuìzhōng zìrán huì yíngdé lǐngdǎo hé tóngshì kèguān ér gāodù de píngjià.',
    sampleMeaningVi:
      'Người mới đi làm thường muốn chứng minh nhanh bản thân, nhưng hợp tác nhóm mới là chìa khóa. Chủ động gánh vác trách nhiệm và điều phối tích cực giúp tăng hiệu suất chung và nhận đánh giá cao từ tập thể.',
  },
  {
    id: 'h5e-14',
    unit: 8,
    lesson: 21,
    titleVi: 'Giữ tâm thái lạc quan khi gặp khó',
    themeVi: 'Tâm lý & Trưởng thành (5下)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '心态', pinyin: 'xīntài', meaning: 'Tâm thái' },
      { hanzi: '克服', pinyin: 'kèfú', meaning: 'Khắc phục' },
      { hanzi: '反省', pinyin: 'fǎnxǐng', meaning: 'Tự suy ngẫm' },
      { hanzi: '乐观', pinyin: 'lèguān', meaning: 'Lạc quan' },
      { hanzi: '成熟', pinyin: 'chéngshú', meaning: 'Trưởng thành' },
    ],
    recommendedConnectors: ['即使……也……', '与其……不如……', '从而'],
    outlineHintsVi: [
      'Mở bài: Ai cũng có lúc gặp trở ngại, điều quyết định là tâm thái (心态).',
      'Thân bài: Biết tự suy ngẫm (反省) và giữ thái độ lạc quan (乐观) để khắc phục (克服) khó khăn.',
      'Kết bài: Mỗi lần vượt qua là một lần trưởng thành (成熟).',
    ],
    sampleHanzi:
      '成长道路上难免会遇到挫折，但真正决定结果的是我们的心态。与其一味抱怨环境，不如冷静下来认真反省自己的不足。只要保持乐观的信念，勇敢寻找解决办法，就能一步步克服眼前的困难。经历过风浪的人，往往会变得比以前更加坚强和成熟。',
    samplePinyin:
      'Chéngzhǎng dàolù shàng nánmiǎn huì yùdào cuòzhé, dàn zhēnzhèng juédìng jiéguǒ de shì wǒmen de xīntài. Yǔqí yíwèi bàoyuàn huánjìng, bùrú lěngjìng xiàlái rènzhēn fǎnxǐng zìjǐ de bùzú. Zhǐyào bǎochí lèguān de xìnniàn, yǒnggǎn xúnzhǎo jiějué bànfǎ, jiù néng yíbùbù kèfú yǎnqián de kùnnan. Jīnglì guo fēnglàng de rén, wǎngwǎng huì biàn de bǐ yǐqián gèngjiā jiānqiáng hé chéngshú.',
    sampleMeaningVi:
      'Trên đường trưởng thành khó tránh vấp ngã, nhưng tâm thái mới quyết định kết quả. Thay vì than trách, hãy bình tĩnh tự suy ngẫm và lạc quan khắc phục để ngày càng chín chắn hơn.',
  },
  {
    id: 'h5e-15',
    unit: 9,
    lesson: 23,
    titleVi: 'Hành động nhỏ bảo vệ Trái Đất',
    themeVi: 'Thiên nhiên & Môi trường (5下)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '环保', pinyin: 'huánbǎo', meaning: 'Bảo vệ môi trường' },
      { hanzi: '污染', pinyin: 'wūrǎn', meaning: 'Ô nhiễm' },
      { hanzi: '节约', pinyin: 'jiéyuē', meaning: 'Tiết kiệm' },
      { hanzi: '回收', pinyin: 'huíshōu', meaning: 'Tái chế' },
      { hanzi: '资源', pinyin: 'zīyuán', meaning: 'Tài nguyên' },
    ],
    recommendedConnectors: ['由于……', '不仅……而且……', '因此'],
    outlineHintsVi: [
      'Mở bài: Nêu vấn đề ô nhiễm (污染) và tài nguyên (资源) có hạn.',
      'Thân bài: Kể các việc bảo vệ môi trường (环保) dễ làm như tiết kiệm điện nước (节约) và tái chế rác (回收).',
      'Kết bài: Kêu gọi mọi người chung tay giữ hành tinh xanh.',
    ],
    sampleHanzi:
      '随着城市不断发展，环境污染和资源短缺问题越来越受到关注。其实环保并不遥远，每个人都可以从身边的小事做起，比如随手关灯节约用电、出门自带水杯，以及把纸张和塑料瓶分类回收再利用。只要大家共同坚持，地球一定能变得越来越美丽。',
    samplePinyin:
      'Suízhe chéngshì búduàn fāzhǎn, huánjìng wūrǎn hé zīyuán duǎnquē wèntí yuèláiyuè shòudào guānzhù. Qíshí huánbǎo bìng bù yáoyuǎn, měi gè rén dōu kěyǐ cóng shēnbiān de xiǎoshì zuòqǐ, bǐrú suíshǒu guāndēng jiéyuē yòngdiàn, chūmén zìdài shuǐbēi, yǐjí bǎ zhǐzhāng hé sùliàopíng fēnlèi huíshōu zài lìyòng. Zhǐyào dàjiā gòngtóng jiānchí, dìqiú yídìng néng biàn de yuèláiyuè měilì.',
    sampleMeaningVi:
      'Khi đô thị phát triển, ô nhiễm và thiếu hụt tài nguyên ngày càng được quan tâm. Bảo vệ môi trường bắt đầu từ việc nhỏ như tiết kiệm điện nước, mang bình cá nhân và phân loại tái chế.',
  },
  {
    id: 'h5e-16',
    unit: 10,
    lesson: 25,
    titleVi: 'Chi tiêu hợp lý và tiết kiệm',
    themeVi: 'Kinh tế & Đời sống (5下)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '消费', pinyin: 'xiāofèi', meaning: 'Tiêu dùng' },
      { hanzi: '预算', pinyin: 'yùsuàn', meaning: 'Ngân sách' },
      { hanzi: '品质', pinyin: 'pǐnzhì', meaning: 'Chất lượng' },
      { hanzi: '节省', pinyin: 'jiéshěng', meaning: 'Tiết kiệm' },
      { hanzi: '信用', pinyin: 'xìnyòng', meaning: 'Chữ tín' },
    ],
    recommendedConnectors: ['相比……', '不仅……还……', '因此'],
    outlineHintsVi: [
      'Mở bài: Nói về thói quen lập ngân sách (预算) trước khi mua sắm.',
      'Thân bài: Tiêu dùng lý trí (消费), chọn sản phẩm chất lượng (品质) giúp tiết kiệm (节省) lâu dài.',
      'Kết bài: Nhấn mạnh giữ chữ tín (信用) trong đời sống.',
    ],
    sampleHanzi:
      '如今我每次购物之前都会先做好预算，养成理性消费的好习惯。相比盲目追求低价，我更看重商品的实际品质，因为耐用的物品反而能节省不少开支。此外，无论是买东西还是借还物品，我们都应该讲信用。懂得管理财务和诚信待人，生活自然会更安心。',
    samplePinyin:
      "Rújīn wǒ měicì gòuwù zhīqián dōu huì xiān zuòhǎo yùsuàn, yǎngchéng lǐxìng xiāofèi de hǎo xíguàn. Xiāngbǐ mángmù zhuīqiú dījià, wǒ gèng kànzhòng shāngpǐn de shíjì pǐnzhì, yīnwèi nàiyòng de wùpǐn fǎn'ér néng jiéshěng bùshǎo kāizhī. Cǐwài, wúlùn shì mǎi dōngxi háishi jièhuán wùpǐn, wǒmen dōu yīnggāi jiǎng xìnyòng. Dǒngde guǎnlǐ cáiwù hé chéngxìn dàirén, shēnghuó zìrán huì gèng ānxīn.",
    sampleMeaningVi:
      'Nay trước khi mua sắm tôi đều lập ngân sách và tiêu dùng lý trí. Coi trọng chất lượng giúp tiết kiệm lâu dài, kết hợp giữ chữ tín giúp cuộc sống an tâm hơn.',
  },
  {
    id: 'h5e-17',
    unit: 11,
    lesson: 27,
    titleVi: 'Lòng bao dung và trí tuệ sống',
    themeVi: 'Văn hóa & Triết lý (5下)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '智慧', pinyin: 'zhìhuì', meaning: 'Trí tuệ' },
      { hanzi: '包容', pinyin: 'bāoróng', meaning: 'Bao dung' },
      { hanzi: '道理', pinyin: 'dàolǐ', meaning: 'Đạo lý' },
      { hanzi: '价值', pinyin: 'jiàzhí', meaning: 'Giá trị' },
      { hanzi: '平衡', pinyin: 'pínghéng', meaning: 'Cân bằng' },
    ],
    recommendedConnectors: ['既……又……', '只有……才……', '从而'],
    outlineHintsVi: [
      'Mở bài: Nêu một đạo lý (道理) ý nghĩa rút ra từ cuộc sống hoặc sách hay.',
      'Thân bài: Người có trí tuệ (智慧) biết bao dung (包容) và giữ sự cân bằng (平衡).',
      'Kết bài: Tạo ra giá trị (价值) tốt đẹp cho bản thân và cộng đồng.',
    ],
    sampleHanzi:
      '读书让我明白了一个深刻的道理：真正的智慧并不只是懂很多知识，更在于学会包容不同的声音。在快节奏的社会里，我们既要追求目标，也要保持内心的平衡。只有学会尊重他人、珍惜当下，才能活出属于自己的人生价值。',
    samplePinyin:
      'Dúshū ràng wǒ míngbai le yígè shēnkè de dàolǐ: zhēnzhèng de zhìhuì bìng bù zhǐshì dǒng hěn duō zhīshi, gèng zàiyú xuéhuì bāoróng bùtóng de shēngyīn. Zài kuàijiézòu de shèhuì lǐ, wǒmen jì yào zhuīqiú mùbiāo, yě yào bǎochí nèixīn de pínghéng. Zhǐyào xuéhuì zūnzhòng tārén, zhēnxī dāngxià, cái néng huóchū shǔyú zìjǐ de rénshēng jiàzhí.',
    sampleMeaningVi:
      'Đọc sách giúp tôi hiểu đạo lý sâu sắc: trí tuệ thật sự còn nằm ở lòng bao dung và sự cân bằng nội tâm giữa nhịp sống vội vã, từ đó tạo nên giá trị riêng cho cuộc đời.',
  },
  {
    id: 'h5e-18',
    unit: 12,
    lesson: 30,
    titleVi: 'Công nghệ và ước mơ tương lai',
    themeVi: 'Công nghệ & Tương lai (5下)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '创新', pinyin: 'chuàngxīn', meaning: 'Đổi mới sáng tạo' },
      { hanzi: '智能', pinyin: 'zhìnéng', meaning: 'Thông minh' },
      { hanzi: '深远', pinyin: 'shēnyuǎn', meaning: 'Sâu rộng' },
      { hanzi: '展望', pinyin: 'zhǎnwàng', meaning: 'Hướng tới tương lai' },
      { hanzi: '实现', pinyin: 'shíxiàn', meaning: 'Thực hiện được' },
    ],
    recommendedConnectors: ['随着……', '不仅……而且……', '因此'],
    outlineHintsVi: [
      'Mở bài: Công nghệ thông minh (智能) tạo ảnh hưởng sâu rộng (深远).',
      'Thân bài: Cần tinh thần đổi mới sáng tạo (创新) để làm chủ tương lai.',
      'Kết bài: Hướng tới tương lai (展望) và nỗ lực thực hiện (实现) ước mơ.',
    ],
    sampleHanzi:
      '随着人工智能技术迅速发展，我们的生活正迎来前所未有的变化。科技不仅带来极大便利，也对教育和医疗产生了深远的影响。为了适应新时代，我们必须培养独立思考与创新能力。展望未来，我相信只要脚踏实地不断学习，就一定能实现心中的梦想。',
    samplePinyin:
      'Suízhe réngōng zhìnéng jìshù xùnsù fāzhǎn, wǒmen de shēnghuó zhèng yínglái qiánsuǒwèiyǒu de biànhuà. Kējì bùjǐn dàilái jídà biànlì, yě duì jiàoyù hé yīliáo chǎnshēng le shēnyuǎn de yǐngxiǎng. Wèile shìyìng xīn shídài, wǒmen bìxū péiyǎng dúlì sīkǎo yǔ chuàngxīn nénglì. Zhǎnwàng wèilái, wǒ xiāngxìn zhǐyào jiǎotàshídì búduàn xuéxí, jiù yídìng néng shíxiàn xīnzhōng de mèngxiǎng.',
    sampleMeaningVi:
      'Cùng sự phát triển nhanh của AI, đời sống đang đổi thay chưa từng có. Công nghệ mang lại tiện lợi và ảnh hưởng sâu rộng; hướng tới tương lai, vững bước học hỏi và sáng tạo sẽ giúp thực hiện ước mơ.',
  },
];
