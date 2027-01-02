import type { GradedReadingItem, LingoPack } from './trifectaHubData';

/**
 * 8 brand-new graded readings (2× HSK 2, 2× HSK 3, 2× HSK 4, 2× HSK 5)
 * and 4 new rapid-reflex topic packs (HSK 2–5) for Tri thức → Tinh hoa.
 */
export const GRADED_READINGS_PACK: GradedReadingItem[] = [
  // === HSK 2 (2 bài) ===
  {
    id: 'cb-r2a',
    level: 2,
    titleVi: 'Buổi sáng ở công viên',
    titleZh: '公园的早上',
    emoji: '🌳',
    summaryVi: 'Bài đọc HSK 2 về thói quen tập thể dục buổi sáng, thời tiết và giờ giấc.',
    sentences: [
      { zh: '每天早上六点半，我和爷爷都去公园散步。', pinyin: 'Měitiān zǎoshang liù diǎn bàn, wǒ hé yéye dōu qù gōngyuán sànbù.', vi: 'Mỗi sáng sáu giờ rưỡi, cháu và ông nội đều ra công viên đi dạo.' },
      { zh: '早上的空气很新鲜，很多老人在打太极拳。', pinyin: 'Zǎoshang de kōngqì hěn xīnxiān, hěn duō lǎorén zài dǎ tàijíquán.', vi: 'Không khí buổi sáng rất trong lành, nhiều ông bà đang tập thái cực quyền.' },
      { zh: '我喜欢在湖边跑步，跑二十分钟就出汗了。', pinyin: 'Wǒ xǐhuan zài húbiān pǎobù, pǎo èrshí fēnzhōng jiù chūhàn le.', vi: 'Tớ thích chạy bộ bên bờ hồ, chạy hai mươi phút là ra mồ hôi rồi.' },
      { zh: '回家以前，爷爷买两杯热豆浆和包子当早饭。', pinyin: 'Huíjiā yǐqián, yéye mǎi liǎng bēi rè dòujiāng hé bāozi dāng zǎofàn.', vi: 'Trước khi về nhà, ông mua hai ly sữa đậu nành nóng và bánh bao làm bữa sáng.' },
    ],
    glossary: [
      { hanzi: '散步', pinyin: 'sànbù', hanViet: 'TÁN BỘ', meaning: 'Đi dạo bộ' },
      { hanzi: '新鲜', pinyin: 'xīnxiān', hanViet: 'TÂN TIÊN', meaning: 'Trong lành, tươi mới' },
      { hanzi: '跑步', pinyin: 'pǎobù', hanViet: 'BÀO BỘ', meaning: 'Chạy bộ' },
      { hanzi: '早饭', pinyin: 'zǎofàn', hanViet: 'TẢO PHẠN', meaning: 'Bữa sáng' },
    ],
    quiz: [
      {
        questionVi: 'Hai ông cháu ra công viên lúc mấy giờ mỗi sáng?',
        options: ['Sáu giờ rưỡi', 'Bảy giờ kém mười lăm', 'Tám giờ đúng'],
        correctIndex: 0,
        explainVi: 'Câu 1 nêu rõ: 每天早上六点半 (6 giờ 30 sáng).',
      },
      {
        questionVi: 'Trước khi về nhà, ông nội mua gì ăn sáng?',
        options: ['Sữa đậu nành nóng và bánh bao', 'Mì xào và trà đá', 'Bánh ngọt và cà phê'],
        correctIndex: 0,
        explainVi: 'Câu 4: 买两杯热豆浆和包子当早饭.',
      },
    ],
  },
  {
    id: 'cb-r2b',
    level: 2,
    titleVi: 'Đi siêu thị cùng mẹ',
    titleZh: '跟妈妈去超市',
    emoji: '🛒',
    summaryVi: 'Bài đọc HSK 2 luyện từ vựng mua sắm, số lượng, giá cả và hoa quả.',
    sentences: [
      { zh: '星期天下午，妈妈带我去家附近的超市买东西。', pinyin: 'Xīngqītiān xiàwǔ, māma dài wǒ qù jiā fùjìn de chāoshì mǎi dōngxi.', vi: 'Chiều Chủ nhật, mẹ dẫn tớ tới siêu thị gần nhà mua đồ.' },
      { zh: '我们买了两斤红苹果、一盒牛奶和一些青菜。', pinyin: 'Wǒmen mǎi le liǎng jīn hóng píngguǒ, yì hé niúnǎi hé yìxiē qīngcài.', vi: 'Hai mẹ con mua hai cân táo đỏ, một hộp sữa bò và ít rau xanh.' },
      { zh: '今天西瓜正在打折，一个才十五块钱！', pinyin: 'Jīntiān xīguā zhèngzài dǎzhé, yígè cái shíwǔ kuài qián!', vi: 'Hôm nay dưa hấu đang giảm giá, một quả chỉ có 15 tệ thôi!' },
      { zh: '结账的时候，我主动帮妈妈提着购物袋走回家。', pinyin: 'Jiézhàng de shíhou, wǒ zhǔdòng bāng māma tízhe gòuwùdài zǒu huíjiā.', vi: 'Lúc tính tiền, tớ chủ động xách túi đồ giúp mẹ đi bộ về nhà.' },
    ],
    glossary: [
      { hanzi: '附近', pinyin: 'fùjìn', hanViet: 'PHỤ CẬN', meaning: 'Gần đây, xung quanh' },
      { hanzi: '超市', pinyin: 'chāoshì', hanViet: 'SIÊU THỊ', meaning: 'Siêu thị' },
      { hanzi: '打折', pinyin: 'dǎzhé', hanViet: 'ĐẢ CHIẾT', meaning: 'Giảm giá' },
      { hanzi: '结账', pinyin: 'jiézhàng', hanViet: 'KẾT TRƯỚNG', meaning: 'Thanh toán, tính tiền' },
    ],
    quiz: [
      {
        questionVi: 'Một quả dưa hấu giảm giá có giá bao nhiêu?',
        options: ['15 tệ', '25 tệ', '10 tệ'],
        correctIndex: 0,
        explainVi: 'Câu 3: 一个才十五块钱 (15 tệ).',
      },
      {
        questionVi: 'Bạn nhỏ đã giúp mẹ làm gì sau khi tính tiền?',
        options: ['Chủ động xách túi đồ về nhà', 'Chạy đi mua thêm kẹo', 'Ngồi đợi ngoài cửa'],
        correctIndex: 0,
        explainVi: 'Câu 4: 我主动帮妈妈提着购物袋走回家.',
      },
    ],
  },

  // === HSK 3 (2 bài) ===
  {
    id: 'cb-r3a',
    level: 3,
    titleVi: 'Lần đầu làm bánh sủi cảo',
    titleZh: '第一次包饺子',
    emoji: '🥟',
    summaryVi: 'Bài đọc HSK 3 về trải nghiệm nấu ăn gia đình và cấu trúc 先……然后…….',
    sentences: [
      { zh: '春节前一天，全家人在厨房里一起包饺子。', pinyin: 'Chūnjié qián yì tiān, quánjiā rén zài chúfáng lǐ yìqǐ bāo jiǎozi.', vi: 'Một ngày trước Tết Nguyên đán, cả nhà quây quần trong bếp cùng gói sủi cảo.' },
      { zh: '妈妈先教我怎么放馅，然后教我把边轻轻捏紧。', pinyin: 'Māma xiān jiāo wǒ zěnme fàng xiàn, ránhòu jiāo wǒ bǎ biān qīngqīng niējǐn.', vi: 'Mẹ dạy tớ cách đặt nhân trước, sau đó dạy nhẹ nhàng bấm chặt mép bánh.' },
      { zh: '刚开始我包得不太好看，有的饺子站不起来，大家都笑了。', pinyin: 'Gāng kāishǐ wǒ bāo de bú tài hǎokàn, yǒude jiǎozi zhàn bu qǐlái, dàjiā dōu xiào le.', vi: 'Ban đầu tớ gói chưa đẹp lắm, có chiếc không đứng vững được, cả nhà đều cười vui.' },
      { zh: '可是吃着自己亲手包的饺子，我觉得特别香！', pinyin: 'Kěshì chīzhe zìjǐ qīnshǒu bāo de jiǎozi, wǒ juéde tèbié xiāng!', vi: 'Thế nhưng ăn chiếc sủi cảo tự tay mình gói, tớ thấy thơm ngon đặc biệt!' },
    ],
    glossary: [
      { hanzi: '厨房', pinyin: 'chúfáng', hanViet: 'TRÙ PHÒNG', meaning: 'Nhà bếp' },
      { hanzi: '轻轻', pinyin: 'qīngqīng', hanViet: 'KHINH KHINH', meaning: 'Nhẹ nhàng' },
      { hanzi: '亲手', pinyin: 'qīnshǒu', hanViet: 'THÂN THỦ', meaning: 'Tự tay làm' },
      { hanzi: '特别', pinyin: 'tèbié', hanViet: 'ĐẶC BIỆT', meaning: 'Đặc biệt, vô cùng' },
    ],
    quiz: [
      {
        questionVi: 'Cả nhà cùng gói sủi cảo vào dịp nào?',
        options: ['Một ngày trước Tết Nguyên đán', 'Ngày khai giảng năm học mới', 'Dịp Trung thu'],
        correctIndex: 0,
        explainVi: 'Câu 1: 春节前一天 (một ngày trước Tết).',
      },
      {
        questionVi: 'Cảm giác của bạn nhỏ khi ăn sủi cảo tự gói là gì?',
        options: ['Thấy thơm ngon đặc biệt', 'Chê mặn không ăn được', 'Quên không ăn'],
        correctIndex: 0,
        explainVi: 'Câu 4: 我觉得特别香.',
      },
    ],
  },
  {
    id: 'cb-r3b',
    level: 3,
    titleVi: 'Thư viện yên tĩnh ngày mưa',
    titleZh: '下雨天的图书馆',
    emoji: '📚',
    summaryVi: 'Bài đọc HSK 3 luyện kể chuyện, thời tiết và từ vựng học tập.',
    sentences: [
      { zh: '周六下午突然刮起风下起雨，我和同学走进了市图书馆。', pinyin: 'Zhōuliù xiàwǔ tūrán guāqǐ fēng xiàqǐ yǔ, wǒ hé tóngxué zǒujìn le shì túshūguǎn.', vi: 'Chiều thứ Bảy trời bất ngờ nổi gió rồi đổ mưa, tớ và bạn học bước vào thư viện thành phố.' },
      { zh: '里面非常安静，只有翻书的声音和轻轻的脚步声。', pinyin: 'Lǐmiàn fēicháng ānjìng, zhǐyǒu fānshū de shēngyīn hé qīngqīng de jiǎobùshēng.', vi: 'Bên trong vô cùng yên tĩnh, chỉ có tiếng lật sách và bước chân khẽ.' },
      { zh: '我借了一本有趣的科学书，坐在窗边认真地记笔记。', pinyin: 'Wǒ jiè le yì běn yǒuqù de kēxué shū, zuò zài chuāngbiān rènzhēn de jì bǐjì.', vi: 'Tớ mượn một quyển sách khoa học thú vị, ngồi bên cửa sổ chăm chú ghi chép.' },
      { zh: '走出图书馆时雨已经停了，太阳出来了，空气特别清爽！', pinyin: 'Zǒuchū túshūguǎn shí yǔ yǐjīng tíng le, tàiyáng chūlái le, kōngqì tèbié qīngshuǎng!', vi: 'Lúc bước ra khỏi thư viện trời đã tạnh mưa, mặt trời ló dạng, không khí mát trong cực kỳ!' },
    ],
    glossary: [
      { hanzi: '图书馆', pinyin: 'túshūguǎn', hanViet: 'ĐỒ THƯ QUÁN', meaning: 'Thư viện' },
      { hanzi: '安静', pinyin: 'ānjìng', hanViet: 'AN TĨNH', meaning: 'Yên tĩnh' },
      { hanzi: '认真', pinyin: 'rènzhēn', hanViet: 'NHẬN CHÂN', meaning: 'Chăm chỉ, nghiêm túc' },
      { hanzi: '清爽', pinyin: 'qīngshuǎng', hanViet: 'THANH SẢNG', meaning: 'Mát mẻ, dễ chịu' },
    ],
    quiz: [
      {
        questionVi: 'Bạn nhỏ làm gì bên cửa sổ thư viện?',
        options: ['Đọc sách khoa học và ghi chép', 'Chơi game trên điện thoại', 'Gọi điện cho bạn'],
        correctIndex: 0,
        explainVi: 'Câu 3: 借了一本有趣的科学书，坐在窗边认真地记笔记.',
      },
      {
        questionVi: 'Khi bước ra khỏi thư viện, thời tiết ra sao?',
        options: ['Mưa tạnh, có nắng và không khí mát trong', 'Mưa to hơn lúc đầu', 'Trời chuyển sang có tuyết'],
        correctIndex: 0,
        explainVi: 'Câu 4: 雨已经停了，太阳出来了，空气特别清爽.',
      },
    ],
  },

  // === HSK 4 (2 bài) ===
  {
    id: 'cb-r4a',
    level: 4,
    titleVi: 'Thư tay của người bà',
    titleZh: '奶奶的手写信',
    emoji: '✉️',
    summaryVi: 'Bài đọc HSK 4 so sánh liên lạc hiện đại với nét đẹp chậm rãi của thư tay.',
    sentences: [
      { zh: '在手机和网络十分发达的今天，很少有人再花时间写信了。', pinyin: 'Zài shǒujī hé wǎngluò shífēn fādá de jīntiān, hěn shǎo yǒu rén zài huā shíjiān xiěxìn le.', vi: 'Giữa thời đại điện thoại và Internet phát triển mạnh hôm nay, hiếm ai còn dành thời gian viết thư tay.' },
      { zh: '然而每次过生日，我都会收到奶奶寄来的一封手写信。', pinyin: 'Rán\'ér měicì guò shēngrì, wǒ dōu huì shōudào nǎinai jìlái de yì fēng shǒuxiěxìn.', vi: 'Thế nhưng mỗi dịp sinh nhật, tớ đều nhận được một bức thư tay do bà nội gửi đến.' },
      { zh: '信纸上整齐的字迹虽然有些颤抖，却装满了对我的关心与鼓励。', pinyin: 'Xìnzhǐ shàng zhěngqí de zìjì suīrán yǒuxiē chàndǒu, què zhuāngmǎn le duì wǒ de guānxīn yǔ gǔlì.', vi: 'Nét chữ ngay ngắn trên giấy tuy hơi run, nhưng chứa đầy sự quan tâm và khích lệ dành cho tớ.' },
      { zh: '这些温暖的信被我小心翼翼地收在盒子里，成为最珍贵的回忆。', pinyin: 'Zhèxiē wēnnuǎn de xìn bèi wǒ xiǎoxīn yìyì de shōu zài hézi lǐ, chéngwéi zuì zhēnguì de huíyì.', vi: 'Những bức thư ấm áp ấy được tớ nâng niu cất trong hộp, trở thành kỷ niệm quý giá nhất.' },
    ],
    glossary: [
      { hanzi: '发达', pinyin: 'fādá', hanViet: 'PHÁT ĐẠT', meaning: 'Phát triển mạnh' },
      { hanzi: '鼓励', pinyin: 'gǔlì', hanViet: 'CỔ LỆ', meaning: 'Động viên, khích lệ' },
      { hanzi: '珍贵', pinyin: 'zhēnguì', hanViet: 'TRÂN QUÝ', meaning: 'Quý giá' },
      { hanzi: '回忆', pinyin: 'huíyì', hanViet: 'HỒI ỨC', meaning: 'Kỷ niệm, ký ức' },
    ],
    quiz: [
      {
        questionVi: 'Mỗi dịp sinh nhật, nhân vật chính nhận được gì từ bà nội?',
        options: ['Một bức thư viết tay', 'Một chiếc máy tính bảng', 'Một chuyến du lịch'],
        correctIndex: 0,
        explainVi: 'Câu 2: 我都会收到奶奶寄来的一封手写信.',
      },
      {
        questionVi: 'Nhân vật chính giữ gìn những bức thư ấy như thế nào?',
        options: ['Cất cẩn thận trong hộp làm kỷ niệm quý', 'Chụp ảnh rồi vứt bỏ', 'Tặng lại cho bạn thân'],
        correctIndex: 0,
        explainVi: 'Câu 4: 小心翼翼地收在盒子里，成为最珍贵的回忆.',
      },
    ],
  },
  {
    id: 'cb-r4b',
    level: 4,
    titleVi: 'Thất bại là bước đệm',
    titleZh: '失败也是经验',
    emoji: '🚀',
    summaryVi: 'Bài đọc HSK 4 chủ đề nghị lực, tinh thần học hỏi và phát triển bản thân.',
    sentences: [
      { zh: '小李为了参加学校的演讲比赛，提前一个月就开始准备稿子。', pinyin: 'Xiǎo Lǐ wèile cānjiā xuéxiào de yǎnjiǎng bǐsài, tíqián yígè yuè jiù kāishǐ zhǔnbèi gǎozi.', vi: 'Để tham gia cuộc thi hùng biện của trường, Tiểu Lý đã chuẩn bị bài nói trước một tháng.' },
      { zh: '可是上台时因为太紧张，他不小心忘了一段内容，结果没有拿到第一名。', pinyin: 'Kěshì shàngtái shí yīnwèi tài jǐnzhāng, tā bù xiǎoxīn wàng le yí duàn nèiróng, jiéguǒ méiyǒu nádào dì-yī míng.', vi: 'Nhưng lúc lên sân khấu vì quá hồi hộp, cậu vô tình quên mất một đoạn nên không giành được giải Nhất.' },
      { zh: '比赛后他并没有放弃，而是认真总结经验，每天对着镜子练习发音。', pinyin: 'Bǐsài hòu tā bìng méiyǒu fàngqì, érshì rènzhēn zǒngjié jīngyàn, měitiān duìzhe jìngzi liànxí fāyīn.', vi: 'Sau cuộc thi cậu không bỏ cuộc, mà nghiêm túc rút kinh nghiệm, mỗi ngày đứng trước gương luyện phát âm.' },
      { zh: '他相信，只要保持信心和努力，下一次一定能表现得更出色！', pinyin: 'Tā xiāngxìn, zhǐyào bǎochí xìnxīn hé nǔlì, xià yí cì yídìng néng biǎoxiàn de gèng chūsè!', vi: 'Cậu tin rằng chỉ cần giữ vững tự tin và nỗ lực, lần sau chắc chắn sẽ thể hiện xuất sắc hơn!' },
    ],
    glossary: [
      { hanzi: '放弃', pinyin: 'fàngqì', hanViet: 'PHÓNG KHÍ', meaning: 'Bỏ cuộc, từ bỏ' },
      { hanzi: '总结', pinyin: 'zǒngjié', hanViet: 'TỔNG KẾT', meaning: 'Tổng kết, rút ra' },
      { hanzi: '信心', pinyin: 'xìnxīn', hanViet: 'TÍN TÂM', meaning: 'Sự tự tin' },
      { hanzi: '出色', pinyin: 'chūsè', hanViet: 'XUẤT SẮC', meaning: 'Xuất sắc, nổi bật' },
    ],
    quiz: [
      {
        questionVi: 'Vì sao Tiểu Lý không giành giải Nhất ở lần thi này?',
        options: ['Quá hồi hộp nên quên mất một đoạn bài nói', 'Đến muộn giờ thi', 'Bị mất bài viết trên xe buýt'],
        correctIndex: 0,
        explainVi: 'Câu 2: 因为太紧张，他不小心忘了一段内容.',
      },
      {
        questionVi: 'Sau cuộc thi, thái độ của Tiểu Lý ra sao?',
        options: ['Rút kinh nghiệm và kiên trì luyện tập mỗi ngày', 'Buồn bã không muốn thi nữa', 'Đổ lỗi cho ban giám khảo'],
        correctIndex: 0,
        explainVi: 'Câu 3: 认真总结经验，每天对着镜子练习发音.',
      },
    ],
  },

  // === HSK 5 (2 bài) ===
  {
    id: 'cb-r5d',
    level: 5,
    titleVi: 'Giá trị của việc đọc sâu',
    titleZh: '深度阅读的价值',
    emoji: '📖',
    summaryVi: 'Bài đọc HSK 5 phân tích khác biệt giữa đọc lướt ngắn hạn và đọc sâu dài hạn.',
    sentences: [
      { zh: '碎片化信息虽然让人感觉获取知识很快，却容易削弱独立思考的能力。', pinyin: 'Suìpiànhuà xìnxī suīrán ràng rén gǎnjué huòqǔ zhīshi hěn kuài, què róngyì xuēruò dúlì sīkǎo de nénglì.', vi: 'Thông tin rời rạc tuy khiến người ta thấy tiếp nhận nhanh, nhưng lại dễ làm suy yếu tư duy độc lập.' },
      { zh: '相比之下，深度阅读要求读者放慢节奏，理清作者的逻辑与论证过程。', pinyin: 'Xiāngbǐ zhīxià, shēndù yuèdú yāoqiú dúzhě fàngmàn jiézòu, lǐqīng zuòzhě de luóji yǔ lùnzhèng guòchéng.', vi: 'Ngược lại, đọc sâu đòi hỏi người đọc chậm lại, nắm rõ lập luận và mạch logic của tác giả.' },
      { zh: '在反复琢磨与做笔记的过程中，零散的观点才会逐渐形成完整的知识体系。', pinyin: 'Zài fǎnfù zuómó yǔ zuò bǐjì de guòchéng zhōng, língsǎn de guāndiǎn cái huì zhújiàn xíngchéng wánzhěng de zhīshi tǐxì.', vi: 'Trong quá trình suy ngẫm lặp lại và ghi chép, các quan điểm rời rạc mới dần kết thành hệ thống tri thức hoàn chỉnh.' },
      { zh: '坚持每天留出半小时安静阅读，往往会给人生带来意想不到的长远回报。', pinyin: 'Jiānchí měitiān liúchū bàn xiǎoshí ānjìng yuèdú, wǎngwǎng huì gěi rénshēng dàilái yìxiǎngbúdào de chángyuǎn huíbào.', vi: 'Kiên trì dành nửa giờ mỗi ngày đọc sách tĩnh lặng thường mang lại thành quả lâu dài bất ngờ cho cuộc đời.' },
    ],
    glossary: [
      { hanzi: '削弱', pinyin: 'xuēruò', hanViet: 'TƯỚC NHƯỢC', meaning: 'Làm suy yếu' },
      { hanzi: '逻辑', pinyin: 'luóji', hanViet: 'LA TẬP', meaning: 'Tư duy logic' },
      { hanzi: '体系', pinyin: 'tǐxì', hanViet: 'THỂ HỆ', meaning: 'Hệ thống' },
      { hanzi: '长远', pinyin: 'chángyuǎn', hanViet: 'TRƯỜNG VIỄN', meaning: 'Lâu dài, xa rộng' },
    ],
    quiz: [
      {
        questionVi: 'Nhược điểm của thông tin rời rạc được nêu ở câu 1 là gì?',
        options: ['Dễ làm suy yếu khả năng tư duy độc lập', 'Khiến người đọc mệt mắt ngay lập tức', 'Không thể đọc trên điện thoại'],
        correctIndex: 0,
        explainVi: 'Câu 1: 却容易削弱独立思考的能力.',
      },
      {
        questionVi: 'Điều gì giúp biến các ý rời rạc thành hệ thống tri thức?',
        options: ['Suy ngẫm lặp lại và ghi chép cẩn thận', 'Đọc lướt thật nhanh nhiều bài cùng lúc', 'Chỉ xem tiêu đề bài viết'],
        correctIndex: 0,
        explainVi: 'Câu 3: 在反复琢磨与做笔记的过程中……形成完整的知识体系.',
      },
    ],
  },
  {
    id: 'cb-r5e',
    level: 5,
    titleVi: 'Trí tuệ nhân tạo và giáo dục',
    titleZh: '人工智能与学习方式',
    emoji: '🤖',
    summaryVi: 'Bài đọc HSK 5 chủ đề công nghệ, phương pháp học cá nhân hóa và vai trò con người.',
    sentences: [
      { zh: '近年来，人工智能技术不断进步，正在深刻改变人们学习外语的方式。', pinyin: 'Jìnnián lái, réngōng zhìnéng jìshù búduàn jìnbù, zhèngzài shēnkè gǎibiàn rénmen xuéxí wàiyǔ de fāngshì.', vi: 'Những năm gần đây công nghệ trí tuệ nhân tạo tiến bộ không ngừng, đang thay đổi sâu sắc cách con người học ngoại ngữ.' },
      { zh: '借助智能工具，学习者可以根据自身节奏定制练习，并及时发现薄弱环节。', pinyin: 'Jièzhù zhìnéng gōngjù, xuéxízhě kěyǐ gēnjù zìshēn jiézòu dìngzhì liànxí, bìng jíshí fāxiàn bóruò huánjié.', vi: 'Nhờ công cụ thông minh, người học có thể tự chọn bài theo nhịp riêng và sớm phát hiện điểm còn yếu.' },
      { zh: '然而再先进的软件也只是辅助手段，无法代替真正的热情与持续实践。', pinyin: 'Rán\'ér zài xiānjìn de ruǎnjiàn yě zhǐshì fǔzhù shǒuduàn, wúfǎ dàitì zhēnzhèng de rèqíng yǔ chíxù shíjiàn.', vi: 'Thế nhưng phần mềm hiện đại đến đâu cũng chỉ là công cụ hỗ trợ, không thể thay thế đam mê thực sự và rèn luyện bền bỉ.' },
      { zh: '只有把科技优势与主动探索结合起来，才能在学习之路上走得既稳又远。', pinyin: 'Zhǐyǒu bǎ kējì yōushì yǔ zhǔdòng tànsuǒ jiéhé qǐlái, cái néng zài xuéxí zhī lù shàng zǒu de jì wěn yòu yuǎn.', vi: 'Chỉ khi kết hợp lợi thế công nghệ với tinh thần chủ động khám phá, ta mới tiến vừa vững vừa xa trên con đường học vấn.' },
    ],
    glossary: [
      { hanzi: '借助', pinyin: 'jièzhù', hanViet: 'TÁ TRỢ', meaning: 'Nhờ vào, tận dụng' },
      { hanzi: '薄弱', pinyin: 'bóruò', hanViet: 'BẠC NHƯỢC', meaning: 'Mỏng yếu, còn yếu' },
      { hanzi: '辅助', pinyin: 'fǔzhù', hanViet: 'PHỤ TRỢ', meaning: 'Hỗ trợ' },
      { hanzi: '优势', pinyin: 'yōushì', hanViet: 'ƯU THẾ', meaning: 'Lợi thế, điểm mạnh' },
    ],
    quiz: [
      {
        questionVi: 'Công cụ thông minh giúp ích trực tiếp gì cho người học ngoại ngữ?',
        options: ['Tùy chỉnh bài theo nhịp riêng và phát hiện điểm yếu', 'Học thay con người mà không cần luyện tập', 'Xóa bỏ hoàn toàn việc đọc sách'],
        correctIndex: 0,
        explainVi: 'Câu 2: 可以根据自身节奏定制练习，并及时发现薄弱环节.',
      },
      {
        questionVi: 'Tác giả nhấn mạnh yếu tố không thể thay thế bởi phần mềm là gì?',
        options: ['Đam mê thực sự và rèn luyện bền bỉ', 'Giá tiền của thiết bị', 'Số lượng ứng dụng đã cài'],
        correctIndex: 0,
        explainVi: 'Câu 3: 无法代替真正的热情与持续实践.',
      },
    ],
  },
];

export const LINGOHUT_PACKS_EXTRA: LingoPack[] = [
  {
    id: 'lh-hsk2-life',
    titleVi: 'Đời sống & Hẹn gặp (HSK 2)',
    emoji: '🏡',
    color: '#0891B2',
    phrases: [
      { id: 'lh-l1', zh: '你今天有空吗？', pinyin: 'Nǐ jīntiān yǒukòng ma?', vi: 'Hôm nay bạn có rảnh không?' },
      { id: 'lh-l2', zh: '我们几点见面？', pinyin: 'Wǒmen jǐ diǎn jiànmiàn?', vi: 'Chúng mình gặp nhau lúc mấy giờ?' },
      { id: 'lh-l3', zh: '我马上就出门', pinyin: 'Wǒ mǎshàng jiù chūmén', vi: 'Tớ ra khỏi nhà ngay đây' },
      { id: 'lh-l4', zh: '今天天气真不错', pinyin: 'Jīntiān tiānqì zhēn búcuò', vi: 'Thời tiết hôm nay thật dễ chịu' },
      { id: 'lh-l5', zh: '周末去玩儿吧', pinyin: 'Zhōumò qù wánr ba', vi: 'Cuối tuần đi chơi nhé' },
      { id: 'lh-l6', zh: '记得早点休息', pinyin: 'Jìde zǎodiǎn xiūxi', vi: 'Nhớ nghỉ ngơi sớm nhé' },
    ],
  },
  {
    id: 'lh-hsk3-feel',
    titleVi: 'Cảm xúc & Lời khuyên (HSK 3)',
    emoji: '💛',
    color: '#D97706',
    phrases: [
      { id: 'lh-c1', zh: '别太担心，没关系', pinyin: 'Bié tài dānxīn, méiguānxi', vi: 'Đừng lo quá, không sao đâu' },
      { id: 'lh-c2', zh: '我为你的进步高兴', pinyin: 'Wǒ wèi nǐ de jìnbù gāoxìng', vi: 'Tớ mừng vì sự tiến bộ của cậu' },
      { id: 'lh-c3', zh: '慢慢来，别着急', pinyin: 'Mànmàn lái, bié zháojí', vi: 'Cứ từ từ thôi, đừng vội' },
      { id: 'lh-c4', zh: '我觉得这个主意不错', pinyin: 'Wǒ juéde zhège zhǔyi búcuò', vi: 'Tớ thấy ý kiến này hay đấy' },
      { id: 'lh-c5', zh: '下次我们再一起去', pinyin: 'Xià cì wǒmen zài yìqǐ qù', vi: 'Lần sau chúng mình lại đi cùng nhé' },
      { id: 'lh-c6', zh: '谢谢你一直支持我', pinyin: 'Xièxie nǐ yìzhí zhīchí wǒ', vi: 'Cảm ơn cậu luôn ủng hộ tớ' },
    ],
  },
  {
    id: 'lh-hsk4-tech',
    titleVi: 'Công nghệ & Môi trường (HSK 4)',
    emoji: '🌍',
    color: '#059669',
    phrases: [
      { id: 'lh-t1', zh: '请养成节约用电的习惯', pinyin: 'Qǐng yǎngchéng jiéyuē yòngdiàn de xíguàn', vi: 'Hãy rèn thói quen tiết kiệm điện' },
      { id: 'lh-t2', zh: '垃圾分类非常重要', pinyin: 'Lājī fēnlèi fēicháng zhòngyào', vi: 'Phân loại rác rất quan trọng' },
      { id: 'lh-t3', zh: '网络让交流更方便', pinyin: 'Wǎngluò ràng jiāoliú gèng fāngbiàn', vi: 'Internet giúp giao tiếp tiện lợi hơn' },
      { id: 'lh-t4', zh: '我们应该保护生态环境', pinyin: 'Wǒmen yīnggāi bǎohù shēngtài huánjìng', vi: 'Chúng ta nên bảo vệ môi trường sinh thái' },
      { id: 'lh-t5', zh: '这个软件操作很简单', pinyin: 'Zhège ruǎnjiàn cāozuò hěn jiǎndān', vi: 'Phần mềm này thao tác rất đơn giản' },
      { id: 'lh-t6', zh: '低碳生活从我做起', pinyin: 'Dītàn shēnghuó cóng wǒ zuòqǐ', vi: 'Sống xanh ít các-bon bắt đầu từ tôi' },
    ],
  },
  {
    id: 'lh-hsk5-cult',
    titleVi: 'Văn hóa & Thành ngữ (HSK 5)',
    emoji: '🏮',
    color: '#BE123C',
    phrases: [
      { id: 'lh-u1', zh: '这真是一举两得', pinyin: 'Zhè zhēn shì yì jǔ liǎng dé', vi: 'Đây đúng là một công đôi việc' },
      { id: 'lh-u2', zh: '百闻不如一见', pinyin: 'Bǎi wén bùrú yí jiàn', vi: 'Trăm nghe không bằng một thấy' },
      { id: 'lh-u3', zh: '传统风俗值得传承', pinyin: 'Chuántǒng fēngsú zhíde chuánchéng', vi: 'Phong tục truyền thống đáng được gìn giữ' },
      { id: 'lh-u4', zh: '千里之行始于足下', pinyin: 'Qiānlǐ zhī xíng shǐ yú zúxià', vi: 'Hành trình ngàn dặm khởi đầu từ bước chân' },
      { id: 'lh-u5', zh: '文化交流增进理解', pinyin: 'Wénhuà jiāoliú zēngjìn lǐjiě', vi: 'Giao lưu văn hóa tăng cường sự thấu hiểu' },
      { id: 'lh-u6', zh: '坚持不懈才能成功', pinyin: 'Jiānchí búxiè cái néng chénggōng', vi: 'Kiên trì không ngừng mới có thể thành công' },
    ],
  },
];
