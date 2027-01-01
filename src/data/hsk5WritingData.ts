import { HSK5_EXTRA_ESSAYS } from './hsk5ExtraEssays';

export interface Hsk5EssayKeyword {
  hanzi: string;
  pinyin: string;
  meaning: string;
  vocabId?: string;
}

export interface Hsk5EssayPrompt {
  id: string;
  unit: number;
  lesson: number;
  titleVi: string;
  themeVi: string;
  targetMinChars: number;
  targetMaxChars: number;
  keywords: Hsk5EssayKeyword[];
  recommendedConnectors: string[];
  outlineHintsVi: string[];
  sampleHanzi: string;
  samplePinyin: string;
  sampleMeaningVi: string;
}

export interface Hsk5HanziPracticeItem {
  char: string;
  pinyin: string;
  meaning: string;
  wordExample: string;
  wordPinyin: string;
  radical: string;
  strokes: number;
  unit: number;
  tipVi: string;
  vocabId?: string;
}

export interface Hsk5ReadingWordHint {
  hanzi: string;
  pinyin: string;
  meaning: string;
  vocabId?: string;
}

export interface Hsk5ReadingParagraph {
  id: string;
  hanzi: string;
  pinyin: string;
  meaningVi: string;
}

export interface Hsk5ReadingQuiz {
  promptVi: string;
  options: string[];
  correctIndex: number;
  explainVi: string;
}

export interface Hsk5ReadingPassage {
  id: string;
  unit: number;
  titleZh: string;
  titlePinyin: string;
  titleVi: string;
  emoji: string;
  levelLabel: string;
  paragraphs: Hsk5ReadingParagraph[];
  vocabHints: Hsk5ReadingWordHint[];
  quiz: Hsk5ReadingQuiz[];
  moralVi: string;
}

export const HSK5_ESSAY_PROMPTS: Hsk5EssayPrompt[] = [
  {
    id: 'h5e-1',
    unit: 1,
    lesson: 1,
    titleVi: 'Chi tiết nhỏ làm nên hạnh phúc',
    themeVi: 'Gia đình & Yêu thương (Đơn vị 1)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '细节', pinyin: 'xìjié', meaning: 'Chi tiết nhỏ', vocabId: 'h5v-xijie' },
      { hanzi: '居然', pinyin: 'jūrán', meaning: 'Không ngờ lại', vocabId: 'h5v-juran' },
      { hanzi: '安慰', pinyin: 'ānwèi', meaning: 'An ủi', vocabId: 'h5v-anwei' },
      { hanzi: '恩爱', pinyin: "ēn'ài", meaning: 'Ân ái, gắn bó', vocabId: 'h5v-enai' },
      { hanzi: '幸福', pinyin: 'xìngfú', meaning: 'Hạnh phúc' },
    ],
    recommendedConnectors: ['不仅……而且……', '虽然……但是……', '原来……'],
    outlineHintsVi: [
      'Mở bài: Giới thiệu ông bà hoặc bố mẹ luôn sống hòa thuận, ân ái (恩爱).',
      'Thân bài: Kể 1 hành động nhỏ bất ngờ (细节, 居然) khi người kia mệt hoặc buồn và được an ủi (安慰).',
      'Kết bài: Rút ra cảm nhận hạnh phúc (幸福) đến từ những điều giản dị hằng ngày.',
    ],
    sampleHanzi:
      '我的爷爷奶奶结婚五十年了，一直非常恩爱。以前我以为他们靠的是一些大事，后来才发现，真正让他们幸福的是生活中的小细节。有一次奶奶感冒发烧，爷爷居然半夜起来悄悄给她熬汤，还轻声安慰她别担心。看着这一幕，我突然明白，爱不在宏大的誓言里，而在每一天的关心与陪伴中。',
    samplePinyin:
      "Wǒ de yéye nǎinai jiéhūn wǔshí nián le, yìzhí fēicháng ēn'ài. Yǐqián wǒ yǐwéi tāmen kào de shì yìxiē dàshì, hòulái cái fāxiàn, zhēnzhèng ràng tāmen xìngfú de shì shēnghuó zhōng de xiǎo xìjié. Yǒu yícì nǎinai gǎnmào fāshāo, yéye jūrán bànyè qǐlái qiāoqiāo gěi tā áo tāng, hái qīngshēng ānwèi tā bié dānxīn. Kànzhe zhè yímù, wǒ tūrán míngbai, ài bú zài hóngdà de shìyán lǐ, ér zài měi yìtiān de guānxīn yǔ péibàn zhōng.",
    sampleMeaningVi:
      'Ông bà tôi kết hôn 50 năm rồi, vẫn luôn rất ân ái. Trước đây tôi tưởng họ nhờ những chuyện lớn lao, sau mới phát hiện điều thật sự giúp họ hạnh phúc chính là những chi tiết nhỏ trong cuộc sống. Có lần bà bị cảm sốt, ông không ngờ lại dậy lúc nửa đêm lặng lẽ nấu canh cho bà, còn khẽ an ủi bà đừng lo. Nhìn cảnh ấy, tôi chợt hiểu tình yêu không nằm ở lời thề lớn lao mà ở sự quan tâm đồng hành mỗi ngày.',
  },
  {
    id: 'h5e-2',
    unit: 2,
    lesson: 4,
    titleVi: 'Giữ gìn nét đẹp truyền thống',
    themeVi: 'Văn hóa & Phong tục (Đơn vị 2)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '流传', pinyin: 'liúchuán', meaning: 'Lưu truyền', vocabId: 'h5v-liuchuan' },
      { hanzi: '反而', pinyin: "fǎn'ér", meaning: 'Trái lại', vocabId: 'h5v-faner' },
      { hanzi: '开阔', pinyin: 'kāikuò', meaning: 'Mở rộng', vocabId: 'h5v-kaikuo' },
      { hanzi: '至今', pinyin: 'zhìjīn', meaning: 'Cho đến nay', vocabId: 'h5v-zhijin' },
      { hanzi: '珍惜', pinyin: 'zhēnxī', meaning: 'Trân trọng' },
    ],
    recommendedConnectors: ['不仅……还……', '因此', '从而'],
    outlineHintsVi: [
      'Mở bài: Giới thiệu một phong tục hay câu chuyện dân gian đã lưu truyền đến nay (流传, 至今).',
      'Thân bài: Kể trải nghiệm tìm hiểu; ban đầu tưởng nhàm chán nhưng trái lại (反而) thấy cực kỳ thú vị và giúp mở rộng tầm mắt (开阔).',
      'Kết bài: Khẳng định cần biết trân trọng (珍惜) văn hóa truyền thống.',
    ],
    sampleHanzi:
      '去年春节，爷爷给我讲了一个至今已流传几百年的民间故事。起初我觉得老故事没什么意思，没想到听完后反而深深被它吸引。通过了解这些传统习俗，我不仅开阔了眼界，也更懂得家人的用心。传统文化就像一条温暖的河，值得我们永远珍惜和传承。',
    samplePinyin:
      "Qùnián chūnjié, yéye gěi wǒ jiǎng le yígè zhìjīn yǐ liúchuán jǐbǎi nián de mínjiān gùshi. Qǐchū wǒ juéde lǎo gùshi méi shénme yìsi, méi xiǎngdào tīngwán hòu fǎn'ér shēnshēn bèi tā xīyǐn. Tōngguò liǎojiě zhèxiē chuántǒng xísú, wǒ bùjǐn kāikuò le yǎnjiè, yě gèng dǒngde jiārén de yòngxīn. Chuántǒng wénhuà jiù xiàng yì tiáo wēnnuǎn de hé, zhídé wǒmen yǒngyuǎn zhēnxī hé chuánchéng.",
    sampleMeaningVi:
      'Tết năm ngoái, ông kể cho tôi nghe một câu chuyện dân gian đã lưu truyền đến nay mấy trăm năm. Lúc đầu tôi tưởng chuyện cũ chẳng có gì hay, không ngờ nghe xong trái lại bị cuốn hút sâu sắc. Nhờ tìm hiểu những phong tục truyền thống ấy, tôi không chỉ mở rộng tầm mắt mà còn hiểu hơn tấm lòng của gia đình. Văn hóa truyền thống giống như dòng sông ấm áp, đáng để chúng ta mãi trân trọng và gìn giữ.',
  },
  {
    id: 'h5e-3',
    unit: 3,
    lesson: 7,
    titleVi: 'Thử thách giúp ta trưởng thành',
    themeVi: 'Nhân sinh & Trải nghiệm (Đơn vị 3)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '谦虚', pinyin: 'qiānxū', meaning: 'Khiêm tốn', vocabId: 'h5v-qianxu' },
      { hanzi: '鼓舞', pinyin: 'gǔwǔ', meaning: 'Cổ vũ, khích lệ' },
      { hanzi: '彼此', pinyin: 'bǐcǐ', meaning: 'Lẫn nhau', vocabId: 'h5v-bici' },
      { hanzi: '坚持', pinyin: 'jiānchí', meaning: 'Kiên trì' },
      { hanzi: '进步', pinyin: 'jìnbù', meaning: 'Tiến bộ' },
    ],
    recommendedConnectors: ['无论……都……', '只要……就……', '因为……所以……'],
    outlineHintsVi: [
      'Mở bài: Nêu một lần bạn hoặc nhóm cùng chuẩn bị cuộc thi khó khăn.',
      'Thân bài: Mọi người luôn khiêm tốn học hỏi (谦虚), cổ vũ lẫn nhau (鼓舞, 彼此) và kiên trì tập luyện (坚持).',
      'Kết bài: Nhờ đó ai cũng tiến bộ rõ rệt (进步).',
    ],
    sampleHanzi:
      '上个月我们班参加了汉语演讲比赛。准备的时候，大家经常因为紧张而忘词，但是我们没有放弃，而是互相鼓舞、彼此提醒。班长虽然汉语最好，却一直保持谦虚的态度，耐心地帮助每一个同学。因为我们坚持每天练习，最后大家不仅取得了好成绩，还获得了明显的进步。',
    samplePinyin:
      'Shàng ge yuè wǒmen bān cānjiā le Hànyǔ yǎnjiǎng bǐsài. Zhǔnbèi de shíhou, dàjiā jīngcháng yīnwèi jǐnzhāng ér wàngcí, dànshì wǒmen méiyǒu fàngqì, ér shì hùxiāng gǔwǔ, bǐcǐ tíxǐng. Bānzhǎng suīrán Hànyǔ zuì hǎo, què yìzhí bǎochí qiānxū de tàidù, nàixīn de bāngzhù měi yígè tóngxué. Yīnwèi wǒmen jiānchí měitiān liànxí, zuìhòu dàjiā bùjǐn qǔdé le hǎo chéngjì, hái huòdé le míngxiǎn de jìnbù.',
    sampleMeaningVi:
      'Tháng trước lớp tôi tham gia cuộc thi hùng biện tiếng Trung. Lúc chuẩn bị mọi người hay quên lời vì run, nhưng chúng tôi không bỏ cuộc mà luôn cổ vũ lẫn nhau, nhắc nhở nhau. Lớp trưởng dù giỏi tiếng Trung nhất vẫn luôn giữ thái độ khiêm tốn, kiên nhẫn giúp đỡ từng bạn. Nhờ kiên trì luyện tập mỗi ngày, cuối cùng cả lớp không chỉ đạt thành tích tốt mà còn tiến bộ rõ rệt.',
  },
  {
    id: 'h5e-4',
    unit: 4,
    lesson: 10,
    titleVi: 'Thói quen đọc sách trước khi ngủ',
    themeVi: 'Học tập & Tư duy (Đơn vị 4)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '持续', pinyin: 'chíxù', meaning: 'Kéo dài liên tục', vocabId: 'h5v-chixu' },
      { hanzi: '偶尔', pinyin: "ǒu'ěr", meaning: 'Thỉnh thoảng', vocabId: 'h5v-ouer' },
      { hanzi: '效率', pinyin: 'xiàolǜ', meaning: 'Hiệu suất' },
      { hanzi: '放松', pinyin: 'fàngsōng', meaning: 'Thư giãn' },
      { hanzi: '习惯', pinyin: 'xíguàn', meaning: 'Thói quen' },
    ],
    recommendedConnectors: ['以前……现在……', '虽然……但是……', '从而'],
    outlineHintsVi: [
      'Mở bài: Nêu thói quen (习惯) đọc sách 20 phút mỗi tối của bạn.',
      'Thân bài: Dù thỉnh thoảng (偶尔) mệt hoặc bận, bạn vẫn duy trì liên tục (持续), giúp đầu óc thư giãn (放松).',
      'Kết bài: Nhờ đó việc học ban ngày tăng hiệu suất (效率).',
    ],
    sampleHanzi:
      '我养成了每天晚上看二十分钟书的习惯。虽然偶尔因为作业太多觉得很累，但我还是让这个习惯持续了整整半年。睡前不看手机而翻翻纸质书，不仅能让紧张的心情慢慢放松下来，还帮我睡眠更香。结果我白天上课精神特别好，学习效率也提高了许多。',
    samplePinyin:
      "Wǒ yǎngchéng le měitiān wǎnshang kàn èrshí fēnzhōng shū de xíguàn. Suīrán ǒu'ěr yīnwèi zuòyè tài duō juéde hěn lèi, dàn wǒ háishi ràng zhège xíguàn chíxù le zhěngzhěng bànnián. Shuìqián bú kàn shǒujī ér fānfan zhǐzhìshū, bùjǐn néng ràng jǐnzhāng de xīnqíng mànmàn fàngsōng xiàlái, hái bāng wǒ shuìmián gèng xiāng. Jiéguǒ wǒ báitiān shàngkè jīngshén tèbié hǎo, xuéxí xiàolǜ yě tígāo le xǔduō.",
    sampleMeaningVi:
      'Tôi đã rèn được thói quen đọc sách 20 phút mỗi tối. Dù thỉnh thoảng vì bài tập nhiều nên rất mệt, tôi vẫn duy trì thói quen này liên tục suốt nửa năm. Trước khi ngủ không xem điện thoại mà lật vài trang sách giấy giúp tâm trạng dần thư giãn và ngủ ngon hơn. Nhờ vậy ban ngày lên lớp tinh thần rất tốt, hiệu suất học tập cũng tăng lên nhiều.',
  },
  {
    id: 'h5e-5',
    unit: 5,
    lesson: 13,
    titleVi: 'Công nghệ trong cuộc sống hiện đại',
    themeVi: 'Khoa học & Công nghệ (Đơn vị 5)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '软件', pinyin: 'ruǎnjiàn', meaning: 'Phần mềm', vocabId: 'h5v-ruanjian' },
      { hanzi: '通常', pinyin: 'tōngcháng', meaning: 'Thông thường', vocabId: 'h5v-tongchang' },
      { hanzi: '满足', pinyin: 'mǎnzú', meaning: 'Đáp ứng', vocabId: 'h5v-manzu' },
      { hanzi: '强烈', pinyin: 'qiángliè', meaning: 'Mạnh mẽ' },
      { hanzi: '发达', pinyin: 'fādá', meaning: 'Phát triển' },
    ],
    recommendedConnectors: ['随着……', '不仅……而且……', '因此'],
    outlineHintsVi: [
      'Mở bài: Nói về công nghệ ngày càng phát triển (发达), nhiều phần mềm học tập (软件) ra đời.',
      'Thân bài: Thông thường (通常) học sinh dùng nó để đáp ứng (满足) nhu cầu tự học mọi lúc.',
      'Kết bài: Thể hiện mong muốn mạnh mẽ (强烈) được tận dụng công nghệ đúng cách.',
    ],
    sampleHanzi:
      '随着科技越来越发达，各种学习软件走进了我们的生活。通常我每天放学后都会打开中文学习软件听课文、练汉字，它几乎能满足我对听、说、读、写的所有需要。老师也对我们提出了强烈的要求：使用电子产品必须控制时间。因此我会合理安排，让科技真正成为学习的好帮手。',
    samplePinyin:
      'Suízhe kējì yuèláiyuè fādá, gèzhǒng xuéxí ruǎnjiàn zǒujìn le wǒmen de shēnghuó. Tōngcháng wǒ měitiān fàngxué hòu dōu huì dǎkāi Zhōngwén xuéxí ruǎnjiàn tīng kèwén, liàn Hànzì, tā jīhū néng mǎnzú wǒ duì tīng, shuō, dú, xiě de suǒyǒu xūyào. Lǎoshī yě duì wǒmen tíchū le qiángliè de yāoqiú: shǐyòng diànzǐ chǎnpǐn bìxū kòngzhì shíjiān. Yīncǐ wǒ huì hélǐ ānpái, ràng kējì zhēnzhèng chéngwéi xuéxí de hǎo bāngshǒu.',
    sampleMeaningVi:
      'Khi công nghệ ngày càng phát triển, đủ loại phần mềm học tập đã bước vào đời sống chúng ta. Thông thường mỗi ngày tan học tôi đều mở phần mềm học tiếng Trung nghe bài khóa, luyện Hán tự, nó gần như đáp ứng mọi nhu cầu nghe, nói, đọc, viết của tôi. Thầy cô cũng nhắc mạnh mẽ rằng dùng thiết bị điện tử phải kiểm soát thời gian. Vì vậy tôi sẽ sắp xếp hợp lý để công nghệ thật sự là trợ thủ đắc lực.',
  },
  {
    id: 'h5e-6',
    unit: 6,
    lesson: 17,
    titleVi: 'Đừng coi thường giấc ngủ và sức khỏe',
    themeVi: 'Sức khỏe & Lối sống (Đơn vị 6)',
    targetMinChars: 75,
    targetMaxChars: 130,
    keywords: [
      { hanzi: '忽视', pinyin: 'hūshì', meaning: 'Xem nhẹ, lơ là', vocabId: 'h5v-hushi' },
      { hanzi: '目前', pinyin: 'mùqián', meaning: 'Hiện nay', vocabId: 'h5v-muqian' },
      { hanzi: '舒适', pinyin: 'shūshì', meaning: 'Thoải mái, dễ chịu' },
      { hanzi: '危及', pinyin: 'wēijí', meaning: 'Gây nguy hại' },
      { hanzi: '坚持', pinyin: 'jiānchí', meaning: 'Kiên trì' },
    ],
    recommendedConnectors: ['如果……就……', '否则', '因此'],
    outlineHintsVi: [
      'Mở bài: Nêu thực trạng hiện nay (目前) nhiều bạn thức khuya, xem nhẹ (忽视) sức khỏe.',
      'Thân bài: Nếu kéo dài sẽ gây nguy hại (危及) đến cơ thể; hãy tạo môi trường ngủ thoải mái (舒适).',
      'Kết bài: Khuyên mọi người kiên trì (坚持) tập thể dục và ngủ đúng giờ.',
    ],
    sampleHanzi:
      '目前不少学生为了复习功课常常熬夜，忽视了睡眠的重要性。其实如果长期休息不够，不仅白天注意力下降，还会危及身体健康。妈妈帮我把卧室整理得非常安静舒适，并且提醒我十点半之前必须上床。只要我们坚持早睡早起、每天运动，学习和身体就都能保持最好的状态。',
    samplePinyin:
      'Mùqián bùshǎo xuésheng wèile fùxí gōngkè chángcháng áoyè, hūshì le shuìmián de zhòngyàoxìng. Qíshí rúguǒ chángqī xiūxi búgòu, bùjǐn báitiān zhùyìlì xiàjiàng, hái huì wēijí shēntǐ jiànkāng. Māma bāng wǒ bǎ wòshì zhěnglǐ de fēicháng ānjìng shūshì, bìngqiě tíxǐng wǒ shí diǎn bàn zhīqián bìxū shàngchuáng. Zhǐyào wǒmen jiānchí zǎoshuì zǎoqǐ, měitiān yùndòng, xuéxí hé shēntǐ jiù dōu néng bǎochí zuì hǎo de zhuàngtài.',
    sampleMeaningVi:
      'Hiện nay không ít học sinh vì ôn bài mà hay thức khuya, xem nhẹ tầm quan trọng của giấc ngủ. Thực ra nếu lâu dài nghỉ ngơi không đủ thì không chỉ giảm tập trung ban ngày mà còn gây nguy hại sức khỏe. Mẹ giúp tôi dọn phòng ngủ thật yên tĩnh thoải mái và nhắc trước 10 rưỡi phải đi ngủ. Chỉ cần kiên trì ngủ sớm dậy sớm, vận động mỗi ngày thì việc học lẫn cơ thể đều ở trạng thái tốt nhất.',
  },
  ...HSK5_EXTRA_ESSAYS,
];

export const HSK5_KEY_HANZI: Hsk5HanziPracticeItem[] = [
  { char: '爱', pinyin: 'ài', meaning: 'Yêu thương', wordExample: '恩爱', wordPinyin: "ēn'ài", radical: '爫', strokes: 10, unit: 1, tipVi: 'Nhớ bộ 友 ở phần dưới, ở giữa có bộ 冖.' },
  { char: '慰', pinyin: 'wèi', meaning: 'An ủi', wordExample: '安慰', wordPinyin: 'ānwèi', radical: '心', strokes: 15, unit: 1, tipVi: 'Trên là 尉 (quan lại), dưới là 心 (tấm lòng).' },
  { char: '详', pinyin: 'xiáng', meaning: 'Chi tiết', wordExample: '详细', wordPinyin: 'xiángxì', radical: '讠', strokes: 8, unit: 1, tipVi: 'Bộ ngôn 讠 bên trái + chữ 羊 (dê) bên phải.' },
  { char: '节', pinyin: 'jié', meaning: 'Chi tiết / Ngày lễ', wordExample: '细节', wordPinyin: 'xìjié', radical: '艹', strokes: 5, unit: 1, tipVi: 'Bộ thảo 艹 phía trên, dưới là 卩.' },
  { char: '传', pinyin: 'chuán', meaning: 'Lưu truyền', wordExample: '流传', wordPinyin: 'liúchuán', radical: '亻', strokes: 6, unit: 2, tipVi: 'Bộ nhân đứng 亻 + chữ 专 (chuyên).' },
  { char: '反', pinyin: 'fǎn', meaning: 'Ngược lại', wordExample: '反而', wordPinyin: "fǎn'ér", radical: '又', strokes: 4, unit: 2, tipVi: 'Viết phẩy trên trước, rồi phẩy trái, rồi 又.' },
  { char: '珍', pinyin: 'zhēn', meaning: 'Quý báu', wordExample: '珍惜', wordPinyin: 'zhēnxī', radical: '王', strokes: 9, unit: 2, tipVi: 'Bộ ngọc 王 bên trái, nhớ 3 nét phẩy 彡 ở góc phải dưới.' },
  { char: '惜', pinyin: 'xī', meaning: 'Tiếc, trân trọng', wordExample: '珍惜', wordPinyin: 'zhēnxī', radical: '忄', strokes: 11, unit: 2, tipVi: 'Bộ tâm đứng 忄 + chữ 昔 (ngày xưa).' },
  { char: '谦', pinyin: 'qiān', meaning: 'Khiêm tốn', wordExample: '谦虚', wordPinyin: 'qiānxū', radical: '讠', strokes: 12, unit: 3, tipVi: 'Bộ ngôn 讠 + chữ 兼 (kiêm).' },
  { char: '虚', pinyin: 'xū', meaning: 'Khiêm nhường / Trống', wordExample: '谦虚', wordPinyin: 'qiānxū', radical: '虍', strokes: 11, unit: 3, tipVi: 'Bộ hổ 虍 bọc ngoài chữ 业 ở bên trong.' },
  { char: '彼', pinyin: 'bǐ', meaning: 'Kia, lẫn nhau', wordExample: '彼此', wordPinyin: 'bǐcǐ', radical: '彳', strokes: 8, unit: 3, tipVi: 'Bộ xích 彳 (hai nét phẩy) + 皮 (da).' },
  { char: '鼓', pinyin: 'gǔ', meaning: 'Đánh trống, cổ vũ', wordExample: '鼓舞', wordPinyin: 'gǔwǔ', radical: '鼓', strokes: 13, unit: 3, tipVi: 'Trái là 士+豆, phải là 支 (nhánh).' },
  { char: '持', pinyin: 'chí', meaning: 'Giữ, duy trì', wordExample: '持续', wordPinyin: 'chíxù', radical: '扌', strokes: 9, unit: 4, tipVi: 'Bộ thủ 扌 + chữ 寺 (chùa).' },
  { char: '续', pinyin: 'xù', meaning: 'Tiếp tục', wordExample: '继续', wordPinyin: 'jìxù', radical: '纟', strokes: 11, unit: 4, tipVi: 'Bộ mịch 纟 + chữ 卖 (bán).' },
  { char: '偶', pinyin: 'ǒu', meaning: 'Ngẫu nhiên', wordExample: '偶尔', wordPinyin: "ǒu'ěr", radical: '亻', strokes: 11, unit: 4, tipVi: 'Bộ nhân đứng 亻 + chữ 禺 (góc).' },
  { char: '率', pinyin: 'lǜ', meaning: 'Tỷ lệ, hiệu suất', wordExample: '效率', wordPinyin: 'xiàolǜ', radical: '玄', strokes: 11, unit: 4, tipVi: 'Chú ý hai cặp chấm nhỏ đối xứng hai bên phần giữa.' },
  { char: '满', pinyin: 'mǎn', meaning: 'Đầy, đáp ứng', wordExample: '满足', wordPinyin: 'mǎnzú', radical: '氵', strokes: 13, unit: 5, tipVi: 'Bộ thủy 氵 bên trái, phải trên 艹 dưới 两.' },
  { char: '强', pinyin: 'qiáng', meaning: 'Mạnh mẽ', wordExample: '强烈', wordPinyin: 'qiángliè', radical: '弓', strokes: 12, unit: 5, tipVi: 'Bộ cung 弓 bên trái, phải là 口 trên 虫.' },
  { char: '烈', pinyin: 'liè', meaning: 'Mãnh liệt', wordExample: '激烈', wordPinyin: 'jīliè', radical: '灬', strokes: 10, unit: 5, tipVi: 'Trên là 列 (hàng), dưới là 4 chấm hỏa 灬.' },
  { char: '发', pinyin: 'fā', meaning: 'Phát triển', wordExample: '发达', wordPinyin: 'fādá', radical: '又', strokes: 5, unit: 5, tipVi: 'Đừng quên nét chấm ở góc trên bên phải.' },
  { char: '忽', pinyin: 'hū', meaning: 'Lơ là, bỗng nhiên', wordExample: '忽视', wordPinyin: 'hūshì', radical: '心', strokes: 8, unit: 6, tipVi: 'Trên là 勿 (chớ), dưới là 心 (tâm).' },
  { char: '视', pinyin: 'shì', meaning: 'Nhìn nhận', wordExample: '轻视', wordPinyin: 'qīngshì', radical: '见', strokes: 8, unit: 6, tipVi: 'Bộ thị 礻 (1 chấm, không phải 衤) + 见.' },
  { char: '舒', pinyin: 'shū', meaning: 'Thoải mái', wordExample: '舒适', wordPinyin: 'shūshì', radical: '舌', strokes: 12, unit: 6, tipVi: 'Trái là 舍 (nhà), phải là 予 (trao).' },
  { char: '适', pinyin: 'shì', meaning: 'Phù hợp, dễ chịu', wordExample: '合适', wordPinyin: 'héshì', radical: '辶', strokes: 9, unit: 6, tipVi: 'Viết 舌 trước, viết bộ quay xước 辶 sau cùng.' },
];

export const HSK5_READINGS: Hsk5ReadingPassage[] = [
  {
    id: 'h5r-1',
    unit: 1,
    titleZh: '爱情里的细节',
    titlePinyin: 'Àiqíng lǐ de xìjié',
    titleVi: 'Những chi tiết nhỏ trong tình yêu',
    emoji: '💌',
    levelLabel: 'HSK 5 · Đơn vị 1',
    paragraphs: [
      {
        id: 'h5r-1-p1',
        hanzi: '一对老夫妻结婚四十年了，从来没为任何事吵过架。邻居们都非常好奇，想知道他们维持恩爱生活的秘密。',
        pinyin: "Yí duì lǎo fūqī jiéhūn sìshí nián le, cónglái méi wèi rènhé shì chǎo guo jià. Línjūmen dōu fēicháng hàoqí, xiǎng zhīdào tāmen wéichí ēn'ài shēnghuó de mìmì.",
        meaningVi: 'Một cặp vợ chồng già kết hôn bốn mươi năm rồi, chưa từng cãi nhau vì bất kỳ chuyện gì. Hàng xóm ai cũng rất tò mò, muốn biết bí quyết giữ cuộc sống ân ái của họ.',
      },
      {
        id: 'h5r-1-p2',
        hanzi: '老先生笑着说，其实没有什么大道理，全靠平日里的细节。每次太太出门前，他都会检查天气预报，悄悄在包里放一把伞。',
        pinyin: 'Lǎo xiānsheng xiàozhe shuō, qíshí méiyǒu shénme dà dàolǐ, quán kào píngrì lǐ de xìjié. Měicì tàitai chūmén qián, tā dōu huì jiǎnchá tiānqì yùbào, qiāoqiāo zài bāo lǐ fàng yì bǎ sǎn.',
        meaningVi: 'Ông cụ cười nói thực ra chẳng có đạo lý lớn lao nào, tất cả đều nhờ chi tiết hằng ngày. Mỗi lần bà ra ngoài, ông đều xem dự báo thời tiết rồi lặng lẽ bỏ một chiếc ô vào túi.',
      },
      {
        id: 'h5r-1-p3',
        hanzi: '而每当他加班疲惫时，太太总是用温柔的话语安慰他，为他煮一碗热腾腾的面条。真正的幸福，居然就藏在这些不起眼的小事里。',
        pinyin: 'Ér měidāng tā jiābān píbèi shí, tàitai zǒngshì yòng wēnróu de huàyǔ ānwèi tā, wèi tā zhǔ yì wǎn rèténgténg de miàntiáo. Zhēnzhèng de xìngfú, jūrán jiù cáng zài zhèxiē bù qǐyǎn de xiǎoshì lǐ.',
        meaningVi: 'Còn mỗi khi ông tăng ca mệt mỏi, bà luôn dùng lời nói dịu dàng an ủi và nấu một bát mì nóng hổi. Hạnh phúc thật sự không ngờ lại ẩn trong những việc nhỏ bé bình thường như thế.',
      },
    ],
    vocabHints: [
      { hanzi: '从来', pinyin: 'cónglái', meaning: 'Từ trước đến nay' },
      { hanzi: '好奇', pinyin: 'hàoqí', meaning: 'Tò mò' },
      { hanzi: '维持', pinyin: 'wéichí', meaning: 'Duy trì' },
      { hanzi: '恩爱', pinyin: "ēn'ài", meaning: 'Ân ái, gắn bó', vocabId: 'h5v-enai' },
      { hanzi: '秘密', pinyin: 'mìmì', meaning: 'Bí mật' },
      { hanzi: '细节', pinyin: 'xìjié', meaning: 'Chi tiết nhỏ', vocabId: 'h5v-xijie' },
      { hanzi: '悄悄', pinyin: 'qiāoqiāo', meaning: 'Lặng lẽ, khẽ khàng' },
      { hanzi: '温柔', pinyin: 'wēnróu', meaning: 'Dịu dàng' },
      { hanzi: '安慰', pinyin: 'ānwèi', meaning: 'An ủi', vocabId: 'h5v-anwei' },
      { hanzi: '幸福', pinyin: 'xìngfú', meaning: 'Hạnh phúc' },
      { hanzi: '居然', pinyin: 'jūrán', meaning: 'Không ngờ lại', vocabId: 'h5v-juran' },
      { hanzi: '不起眼', pinyin: 'bù qǐyǎn', meaning: 'Bình thường, không nổi bật' },
    ],
    quiz: [
      {
        promptVi: 'Điều gì khiến hàng xóm cảm thấy tò mò về cặp vợ chồng già?',
        options: [
          'Họ kết hôn 40 năm mà chưa từng cãi nhau',
          'Họ đi du lịch vòng quanh thế giới mỗi năm',
          'Họ mới chuyển đến khu phố tuần trước',
        ],
        correctIndex: 0,
        explainVi: 'Đoạn 1 nêu rõ: 从来没为任何事吵过架 nên hàng xóm đều 非常好奇.',
      },
      {
        promptVi: 'Mỗi khi vợ sắp ra ngoài, ông cụ thường làm gì?',
        options: [
          'Gọi xe taxi giúp bà',
          'Xem dự báo thời tiết rồi lặng lẽ đặt ô vào túi bà',
          'Đi mua hoa tặng bà',
        ],
        correctIndex: 1,
        explainVi: 'Đoạn 2: 他都会检查天气预报，悄悄在包里放一把伞.',
      },
      {
        promptVi: 'Thông điệp chính của bài đọc là gì?',
        options: [
          'Hạnh phúc thật sự nằm trong những chi tiết quan tâm nhỏ hằng ngày',
          'Chỉ cần có thật nhiều tiền là gia đình sẽ hạnh phúc',
          'Nên giữ bí mật mọi việc với hàng xóm',
        ],
        correctIndex: 0,
        explainVi: 'Đoạn cuối kết luận: 真正的幸福，居然就藏在这些不起眼的小事里.',
      },
    ],
    moralVi: 'Sự quan tâm nhỏ mỗi ngày chính là nền tảng bền vững nhất của gia đình hạnh phúc.',
  },
  {
    id: 'h5r-2',
    unit: 2,
    titleZh: '古老的皮影戏',
    titlePinyin: 'Gǔlǎo de píyǐngxì',
    titleVi: 'Nghệ thuật múa rối bóng cổ xưa',
    emoji: '🏮',
    levelLabel: 'HSK 5 · Đơn vị 2',
    paragraphs: [
      {
        id: 'h5r-2-p1',
        hanzi: '皮影戏是中国古老的民间艺术，产生于两千多年前的西汉时期，至今仍然在许多地方流传。',
        pinyin: 'Píyǐngxì shì Zhōngguó gǔlǎo de mínjiān yìshù, chǎnshēng yú liǎngqiān duō nián qián de Xī Hàn shíqī, zhìjīn réngrán zài xǔduō dìfang liúchuán.',
        meaningVi: 'Múa rối bóng là nghệ thuật dân gian cổ xưa của Trung Quốc, ra đời vào thời Tây Hán hơn hai nghìn năm trước và đến nay vẫn lưu truyền ở nhiều nơi.',
      },
      {
        id: 'h5r-2-p2',
        hanzi: '表演时，艺人在白色幕布后面操作精致的皮影人物，配合优美的音乐和唱腔，在灯光下讲述动人的历史故事。',
        pinyin: 'Biǎoyǎn shí, yìrén zài báisè mùbù hòumiàn cāozuò jīngzhì de píyǐng rénwù, pèihé yōuměi de yīnyuè hé chàngqiāng, zài dēngguāng xià jiǎngshù dòngrén de lìshǐ gùshi.',
        meaningVi: 'Khi biểu diễn, nghệ nhân điều khiển các nhân vật rối da tinh xảo phía sau màn vải trắng, kết hợp âm nhạc du dương để kể lại những câu chuyện lịch sử cảm động.',
      },
      {
        id: 'h5r-2-p3',
        hanzi: '虽然现代电影十分普及，但不少年轻人反而更喜欢看现场皮影戏，因为这不仅能开阔眼界，还能感受独特的文化魅力。',
        pinyin: "Suīrán xiàndài diànyǐng shífēn pǔjí, dàn bùshǎo niánqīngrén fǎn'ér gèng xǐhuan kàn xiànchǎng píyǐngxì, yīnwèi zhè bùjǐn néng kāikuò yǎnjiè, hái néng gǎnshòu dútè de wénhuà mèilì.",
        meaningVi: 'Dù phim hiện đại rất phổ biến, không ít bạn trẻ trái lại càng thích xem múa rối bóng trực tiếp, vì điều đó vừa mở rộng tầm mắt vừa cảm nhận sức hút văn hóa độc đáo.',
      },
    ],
    vocabHints: [
      { hanzi: '产生', pinyin: 'chǎnshēng', meaning: 'Ra đời, nảy sinh' },
      { hanzi: '至今', pinyin: 'zhìjīn', meaning: 'Cho đến nay', vocabId: 'h5v-zhijin' },
      { hanzi: '流传', pinyin: 'liúchuán', meaning: 'Lưu truyền', vocabId: 'h5v-liuchuan' },
      { hanzi: '表演', pinyin: 'biǎoyǎn', meaning: 'Biểu diễn' },
      { hanzi: '精致', pinyin: 'jīngzhì', meaning: 'Tinh xảo' },
      { hanzi: '优美', pinyin: 'yōuměi', meaning: 'Du dương, tao nhã' },
      { hanzi: '普及', pinyin: 'pǔjí', meaning: 'Phổ cập, phổ biến' },
      { hanzi: '反而', pinyin: "fǎn'ér", meaning: 'Trái lại', vocabId: 'h5v-faner' },
      { hanzi: '开阔', pinyin: 'kāikuò', meaning: 'Mở rộng', vocabId: 'h5v-kaikuo' },
      { hanzi: '独特', pinyin: 'dútè', meaning: 'Độc đáo' },
      { hanzi: '魅力', pinyin: 'mèilì', meaning: 'Sức hút, quyến rũ' },
    ],
    quiz: [
      {
        promptVi: 'Múa rối bóng (皮影戏) ra đời vào thời kỳ nào?',
        options: ['Thời Tây Hán (hơn 2.000 năm trước)', 'Thời hiện đại', 'Mới khoảng 50 năm trước'],
        correctIndex: 0,
        explainVi: 'Đoạn 1: 产生于两千多年前的西汉时期.',
      },
      {
        promptVi: 'Nghệ nhân điều khiển nhân vật múa rối bóng ở đâu?',
        options: ['Trên khán đài cùng khán giả', 'Phía sau màn vải trắng dưới ánh đèn', 'Ngoài trời không cần đèn'],
        correctIndex: 1,
        explainVi: 'Đoạn 2: 艺人在白色幕布后面操作精致的皮影人物.',
      },
      {
        promptVi: 'Vì sao nhiều bạn trẻ ngày nay vẫn yêu thích múa rối bóng?',
        options: [
          'Vì không có rạp chiếu phim nào mở cửa',
          'Vì vừa mở rộng tầm mắt vừa cảm nhận sức hút văn hóa độc đáo',
          'Vì giá vé luôn miễn phí',
        ],
        correctIndex: 1,
        explainVi: 'Đoạn 3: 这不仅能开阔眼界，还能感受独特的文化魅力.',
      },
    ],
    moralVi: 'Càng hiểu nét đẹp truyền thống, ta càng mở rộng tầm nhìn và trân trọng cội nguồn văn hóa.',
  },
  {
    id: 'h5r-3',
    unit: 3,
    titleZh: '学会彼此欣赏',
    titlePinyin: 'Xuéhuì bǐcǐ xīnshǎng',
    titleVi: 'Học cách trân trọng nhau',
    emoji: '🤝',
    levelLabel: 'HSK 5 · Đơn vị 3',
    paragraphs: [
      {
        id: 'h5r-3-p1',
        hanzi: '每个人都有自己的优点和缺点。如果总是盯着别人的不足，关系就会变得越来越紧张。',
        pinyin: 'Měi gè rén dōu yǒu zìjǐ de yōudiǎn hé quēdiǎn. Rúguǒ zǒngshì dīngzhe biérén de bùzú, guānxì jiù huì biàn de yuèláiyuè jǐnzhāng.',
        meaningVi: 'Mỗi người đều có ưu điểm và khuyết điểm riêng. Nếu cứ mãi chăm chú vào thiếu sót của người khác, mối quan hệ sẽ ngày càng căng thẳng.',
      },
      {
        id: 'h5r-3-p2',
        hanzi: '优秀的团队懂得互相鼓舞、彼此信任。遇到困难时，大家先谦虚地听取不同意见，再一起寻找最合适的办法。',
        pinyin: 'Yōuxiù de tuánduì dǒngde hùxiāng gǔwǔ, bǐcǐ xìnrèn. Yùdào kùnnan shí, dàjiā xiān qiānxū de tīngqǔ bùtóng yìjiàn, zài yìqǐ xúnzhǎo zuì héshì de bànfǎ.',
        meaningVi: 'Một tập thể xuất sắc biết cổ vũ và tin tưởng lẫn nhau. Khi gặp khó khăn, mọi người khiêm tốn lắng nghe ý kiến khác nhau rồi cùng tìm giải pháp phù hợp nhất.',
      },
      {
        id: 'h5r-3-p3',
        hanzi: '当你学会真诚地欣赏同伴时，不仅能赢得更多友谊，也能从别人身上发现值得学习的地方。',
        pinyin: 'Dāng nǐ xuéhuì zhēnchéng de xīnshǎng tóngbàn shí, bùjǐn néng yíngdé gèng duō yǒuyì, yě néng cóng biérén shēnshàng fāxiàn zhídé xuéxí de dìfang.',
        meaningVi: 'Khi học cách chân thành trân trọng bạn đồng hành, bạn không chỉ có thêm nhiều tình bạn mà còn tìm thấy những điều đáng học hỏi từ người khác.',
      },
    ],
    vocabHints: [
      { hanzi: '优点', pinyin: 'yōudiǎn', meaning: 'Ưu điểm' },
      { hanzi: '缺点', pinyin: 'quēdiǎn', meaning: 'Khuyết điểm' },
      { hanzi: '紧张', pinyin: 'jǐnzhāng', meaning: 'Căng thẳng' },
      { hanzi: '优秀', pinyin: 'yōuxiù', meaning: 'Xuất sắc' },
      { hanzi: '鼓舞', pinyin: 'gǔwǔ', meaning: 'Cổ vũ, khích lệ' },
      { hanzi: '彼此', pinyin: 'bǐcǐ', meaning: 'Lẫn nhau', vocabId: 'h5v-bici' },
      { hanzi: '信任', pinyin: 'xìnrèn', meaning: 'Tin tưởng' },
      { hanzi: '谦虚', pinyin: 'qiānxū', meaning: 'Khiêm tốn', vocabId: 'h5v-qianxu' },
      { hanzi: '听取', pinyin: 'tīngqǔ', meaning: 'Lắng nghe, tiếp thu' },
      { hanzi: '真诚', pinyin: 'zhēnchéng', meaning: 'Chân thành' },
      { hanzi: '欣赏', pinyin: 'xīnshǎng', meaning: 'Trân trọng, thưởng thức' },
    ],
    quiz: [
      {
        promptVi: 'Điều gì xảy ra nếu ta luôn chỉ nhìn vào thiếu sót của người khác?',
        options: [
          'Mối quan hệ trở nên ngày càng căng thẳng',
          'Mọi người sẽ lập tức giỏi hơn',
          'Nhóm sẽ làm việc nhanh gấp đôi',
        ],
        correctIndex: 0,
        explainVi: 'Đoạn 1: 如果总是盯着别人的不足，关系就会变得越来越紧张.',
      },
      {
        promptVi: 'Tập thể xuất sắc làm gì khi gặp khó khăn?',
        options: [
          'Đổ lỗi cho người khác',
          'Khiêm tốn nghe ý kiến khác nhau rồi cùng tìm cách giải quyết',
          'Dừng lại và bỏ cuộc',
        ],
        correctIndex: 1,
        explainVi: 'Đoạn 2: 大家先谦虚地听取不同意见，再一起寻找最合适的办法.',
      },
    ],
    moralVi: 'Sự khiêm tốn và lòng tin tưởng lẫn nhau là chìa khóa xây dựng tình bạn đẹp.',
  },
  {
    id: 'h5r-4',
    unit: 4,
    titleZh: '时间管理的秘诀',
    titlePinyin: 'Shíjiān guǎnlǐ de mìjué',
    titleVi: 'Bí quyết quản lý thời gian',
    emoji: '⏳',
    levelLabel: 'HSK 5 · Đơn vị 4',
    paragraphs: [
      {
        id: 'h5r-4-p1',
        hanzi: '很多人常常抱怨时间不够用，但其实每天每个人拥有的时间都是完全一样的。真正拉开差距的，是如何使用时间。',
        pinyin: 'Hěn duō rén chángcháng bàoyuàn shíjiān búgòu yòng, dàn qíshí měitiān měi gè rén yōngyǒu de shíjiān dōu shì wánquán yíyàng de. Zhēnzhèng lākāi chājù de, shì rúhé shǐyòng shíjiān.',
        meaningVi: 'Nhiều người hay than không đủ thời gian, nhưng thực ra mỗi ngày ai cũng có quỹ thời gian y hệt nhau. Điều tạo nên khác biệt thật sự là cách sử dụng thời gian.',
      },
      {
        id: 'h5r-4-p2',
        hanzi: '学会区分重要与紧急的事情，把精力集中在最关键的任务上，就能持续保持较高的学习效率。',
        pinyin: 'Xuéhuì qūfēn zhòngyào yǔ jǐnjí de shìqing, bǎ jīnglì jízhōng zài zuì guānjiàn de rènwu shàng, jiù néng chíxù bǎochí jiào gāo de xuéxí xiàolǜ.',
        meaningVi: 'Học cách phân biệt việc quan trọng và việc gấp, dồn sức vào nhiệm vụ then chốt sẽ giúp duy trì liên tục hiệu suất học tập cao.',
      },
      {
        id: 'h5r-4-p3',
        hanzi: '同时，也别忘了在专注工作后适当放松一下。偶尔休息十分钟，反而能让我们重新充满力量。',
        pinyin: "Tóngshí, yě bié wàng le zài zhuānzhù gōngzuò hòu shìdàng fàngsōng yíxià. Ǒu'ěr xiūxi shí fēnzhōng, fǎn'ér néng ràng wǒmen chóngxīn chōngmǎn lìliàng.",
        meaningVi: 'Đồng thời đừng quên thư giãn hợp lý sau khi tập trung làm việc. Thỉnh thoảng nghỉ mười phút trái lại giúp ta tràn đầy năng lượng trở lại.',
      },
    ],
    vocabHints: [
      { hanzi: '抱怨', pinyin: 'bàoyuàn', meaning: 'Phàn nàn, than phiền' },
      { hanzi: '拥有', pinyin: 'yōngyǒu', meaning: 'Sở hữu' },
      { hanzi: '差距', pinyin: 'chājù', meaning: 'Khoảng cách, khác biệt' },
      { hanzi: '区分', pinyin: 'qūfēn', meaning: 'Phân biệt' },
      { hanzi: '紧急', pinyin: 'jǐnjí', meaning: 'Khẩn cấp' },
      { hanzi: '持续', pinyin: 'chíxù', meaning: 'Kéo dài liên tục', vocabId: 'h5v-chixu' },
      { hanzi: '效率', pinyin: 'xiàolǜ', meaning: 'Hiệu suất' },
      { hanzi: '专注', pinyin: 'zhuānzhù', meaning: 'Tập trung' },
      { hanzi: '放松', pinyin: 'fàngsōng', meaning: 'Thư giãn' },
      { hanzi: '偶尔', pinyin: "ǒu'ěr", meaning: 'Thỉnh thoảng', vocabId: 'h5v-ouer' },
    ],
    quiz: [
      {
        promptVi: 'Theo bài đọc, điều gì thực sự tạo ra sự khác biệt giữa mọi người?',
        options: [
          'Cách mỗi người sử dụng thời gian',
          'Số giờ mỗi ngày của người giàu nhiều hơn',
          'Không bao giờ được phép nghỉ ngơi',
        ],
        correctIndex: 0,
        explainVi: 'Đoạn 1: 真正拉开差距的，是如何使用时间.',
      },
      {
        promptVi: 'Vì sao nên thỉnh thoảng nghỉ ngơi 10 phút?',
        options: [
          'Để quên hết bài vừa học',
          'Để nạp lại năng lượng và học tập hiệu quả hơn',
          'Vì bài đọc khuyên bỏ học giữa chừng',
        ],
        correctIndex: 1,
        explainVi: 'Đoạn 3: 偶尔休息十分钟，反而能让我们重新充满力量.',
      },
    ],
    moralVi: 'Làm việc thông minh, biết nghỉ đúng lúc sẽ giúp đi đường dài bền bỉ.',
  },
  {
    id: 'h5r-5',
    unit: 5,
    titleZh: '智能生活与理性选择',
    titlePinyin: 'Zhìnéng shēnghuó yǔ lǐxìng xuǎnzé',
    titleVi: 'Đời sống thông minh & lựa chọn lý trí',
    emoji: '💡',
    levelLabel: 'HSK 5 · Đơn vị 5',
    paragraphs: [
      {
        id: 'h5r-5-p1',
        hanzi: '随着信息科技迅速发展，各类应用软件已经深入人们的日常。无论是查询资料还是在线学习，都非常方便。',
        pinyin: 'Suízhe xìnxī kējì xùnsù fāzhǎn, gèlèi yìngyòng ruǎnjiàn yǐjīng shēnrù rénmen de rìcháng. Wúlùn shì cháxún zīliào háishi zàixiàn xuéxí, dōu fēicháng fāngbiàn.',
        meaningVi: 'Khi công nghệ thông tin phát triển nhanh chóng, các loại phần mềm ứng dụng đã đi sâu vào đời sống hằng ngày. Dù tra cứu tài liệu hay học trực tuyến đều vô cùng tiện lợi.',
      },
      {
        id: 'h5r-5-p2',
        hanzi: '然而，便利的同时也带来新的挑战。如果缺乏自制力，人们通常容易花过多时间浏览娱乐消息，结果影响了正常生活。',
        pinyin: 'Ránér, biànlì de tóngshí yě dàilái xīn de tiǎozhàn. Rúguǒ quēfá zìzhìlì, rénmen tōngcháng róngyì huā guòduō shíjiān liúlǎn yúlè xiāoxi, jiéguǒ yǐngxiǎng le zhèngcháng shēnghuó.',
        meaningVi: 'Tuy nhiên, sự tiện lợi cũng mang theo thách thức mới. Nếu thiếu tính tự chủ, thông thường người ta dễ tốn quá nhiều thời gian lướt tin giải trí, ảnh hưởng nếp sống bình thường.',
      },
      {
        id: 'h5r-5-p3',
        hanzi: '因此，我们既要拥抱先进技术来满足学习需求，也要理性安排屏幕时间，做到科技为我所用。',
        pinyin: 'Yīncǐ, wǒmen jì yào yōngbào xiānjìn jìshù lái mǎnzú xuéxí xūqiú, yě yào lǐxìng ānpái píngmù shíjiān, zuòdào kējì wèi wǒ suǒ yòng.',
        meaningVi: 'Vì thế, chúng ta vừa đón nhận công nghệ tiên tiến để đáp ứng nhu cầu học tập, vừa phải sắp xếp lý trí thời gian dùng màn hình để làm chủ công nghệ.',
      },
    ],
    vocabHints: [
      { hanzi: '迅速', pinyin: 'xùnsù', meaning: 'Nhanh chóng' },
      { hanzi: '发展', pinyin: 'fāzhǎn', meaning: 'Phát triển' },
      { hanzi: '软件', pinyin: 'ruǎnjiàn', meaning: 'Phần mềm', vocabId: 'h5v-ruanjian' },
      { hanzi: '然而', pinyin: 'ránér', meaning: 'Tuy nhiên' },
      { hanzi: '挑战', pinyin: 'tiǎozhàn', meaning: 'Thử thách' },
      { hanzi: '自制力', pinyin: 'zìzhìlì', meaning: 'Tính tự chủ' },
      { hanzi: '通常', pinyin: 'tōngcháng', meaning: 'Thông thường', vocabId: 'h5v-tongchang' },
      { hanzi: '浏览', pinyin: 'liúlǎn', meaning: 'Lướt xem' },
      { hanzi: '满足', pinyin: 'mǎnzú', meaning: 'Đáp ứng', vocabId: 'h5v-manzu' },
      { hanzi: '理性', pinyin: 'lǐxìng', meaning: 'Lý trí' },
    ],
    quiz: [
      {
        promptVi: 'Điều gì dễ xảy ra nếu thiếu tính tự chủ khi dùng ứng dụng?',
        options: [
          'Tốn quá nhiều thời gian lướt tin giải trí, ảnh hưởng cuộc sống',
          'Học nhanh hơn gấp ba lần',
          'Máy tính sẽ tự động tắt',
        ],
        correctIndex: 0,
        explainVi: 'Đoạn 2: 容易花过多时间浏览娱乐消息，结果影响了正常生活.',
      },
      {
        promptVi: 'Câu “科技为我所用” khuyên chúng ta thái độ nào?',
        options: [
          'Hoàn toàn tránh xa máy tính',
          'Làm chủ công nghệ, dùng hợp lý cho học tập và cuộc sống',
          'Dùng điện thoại suốt cả ngày',
        ],
        correctIndex: 1,
        explainVi: 'Đoạn 3: 既要拥抱先进技术来满足学习需求，也要理性安排屏幕时间.',
      },
    ],
    moralVi: 'Biết làm chủ thời gian dùng thiết bị giúp công nghệ phục vụ ước mơ của bạn.',
  },
  {
    id: 'h5r-6',
    unit: 6,
    titleZh: '科学喝水与健康',
    titlePinyin: 'Kēxué hēshuǐ yǔ jiànkāng',
    titleVi: 'Uống nước khoa học & Sức khỏe',
    emoji: '💧',
    levelLabel: 'HSK 5 · Đơn vị 6',
    paragraphs: [
      {
        id: 'h5r-6-p1',
        hanzi: '目前大家都很关注养生，网上经常流传“每天必须喝八杯水”的说法。其实每个人的体质和运动量不同，需要的水分也不一样。',
        pinyin: 'Mùqián dàjiā dōu hěn guānzhù yǎngshēng, wǎngshàng jīngcháng liúchuán “měitiān bìxū hē bā bēi shuǐ” de shuōfǎ. Qíshí měi gè rén de tǐzhì hé yùndòngliàng bùtóng, xūyào de shuǐfèn yě bù yíyàng.',
        meaningVi: 'Hiện nay ai cũng rất quan tâm giữ gìn sức khỏe, trên mạng hay truyền quan niệm “mỗi ngày bắt buộc uống tám cốc nước”. Thực ra thể chất và lượng vận động mỗi người khác nhau nên nhu cầu nước cũng khác.',
      },
      {
        id: 'h5r-6-p2',
        hanzi: '如果过量饮水，不仅不能让身体更舒适，个别情况下反而容易引起水肿，甚至危及健康。',
        pinyin: "Rúguǒ guòliàng yǐnshuǐ, bùjǐn bù néng ràng shēntǐ gèng shūshì, gèbié qíngkuàng xià fǎn'ér róngyì yǐnqǐ shuǐzhǒng, shènzhì wēijí jiànkāng.",
        meaningVi: 'Nếu uống nước quá mức, không những chẳng giúp cơ thể dễ chịu hơn mà trong một số trường hợp trái lại dễ gây phù nề, thậm chí nguy hại sức khỏe.',
      },
      {
        id: 'h5r-6-p3',
        hanzi: '因此，我们既不能忽视补水，也不要盲目跟风。根据口渴感觉少量多次饮水，才是最科学的方法。',
        pinyin: 'Yīncǐ, wǒmen jì bù néng hūshì bǔshuǐ, yě búyào mángmù gēnfēng. Gēnjù kǒukě gǎnjué shǎoliàng duōcì yǐnshuǐ, cái shì zuì kēxué de fāngfǎ.',
        meaningVi: 'Vì vậy ta không thể xem nhẹ việc bổ sung nước, cũng đừng mù quáng chạy theo trào lưu. Uống lượng vừa đủ chia nhiều lần theo cảm giác khát mới là cách khoa học nhất.',
      },
    ],
    vocabHints: [
      { hanzi: '目前', pinyin: 'mùqián', meaning: 'Hiện nay', vocabId: 'h5v-muqian' },
      { hanzi: '关注', pinyin: 'guānzhù', meaning: 'Quan tâm' },
      { hanzi: '养生', pinyin: 'yǎngshēng', meaning: 'Dưỡng sinh, giữ sức khỏe' },
      { hanzi: '过量', pinyin: 'guòliàng', meaning: 'Quá liều lượng' },
      { hanzi: '舒适', pinyin: 'shūshì', meaning: 'Thoải mái, dễ chịu' },
      { hanzi: '水肿', pinyin: 'shuǐzhǒng', meaning: 'Phù nề' },
      { hanzi: '危及', pinyin: 'wēijí', meaning: 'Gây nguy hại' },
      { hanzi: '忽视', pinyin: 'hūshì', meaning: 'Xem nhẹ, lơ là', vocabId: 'h5v-hushi' },
      { hanzi: '盲目', pinyin: 'mángmù', meaning: 'Mù quáng' },
      { hanzi: '少量多次', pinyin: 'shǎoliàng duōcì', meaning: 'Uống ít chia nhiều lần' },
    ],
    quiz: [
      {
        promptVi: 'Tại sao không nên áp dụng cứng nhắc quy tắc “8 cốc nước mỗi ngày”?',
        options: [
          'Vì thể chất và lượng vận động mỗi người khác nhau',
          'Vì uống nước luôn có hại',
          'Vì trái cây không chứa nước',
        ],
        correctIndex: 0,
        explainVi: 'Đoạn 1: 其实每个人的体质和运动量不同，需要的水分也不一样.',
      },
      {
        promptVi: 'Cách uống nước khoa học nhất theo bài đọc là gì?',
        options: [
          'Uống thật nhiều một lúc vào buổi tối',
          'Uống lượng nhỏ chia nhiều lần theo nhu cầu của cơ thể',
          'Chỉ uống khi tập thể dục nặng',
        ],
        correctIndex: 1,
        explainVi: 'Đoạn 3: 根据口渴感觉少量多次饮水，才是最科学的方法.',
      },
    ],
    moralVi: 'Lắng nghe cơ thể và giữ thói quen cân bằng mới là bí quyết sống khỏe.',
  },
];
