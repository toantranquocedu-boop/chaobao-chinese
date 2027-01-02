import type { UnitData, VocabItem } from '../types/learning';

/**
 * HSK 2 & HSK 3 Mega Expansion Pack (u49–u54):
 * - 36 brand-new authentic HSK 2–3 vocabulary entries (prefixed h2m- / h3m-, zero collisions)
 * - 6 complete thematic units:
 *     u49 (HSK 2): Di chuyển & Giao thông hằng ngày
 *     u50 (HSK 2): Ngân hàng, Bưu điện & Dịch vụ
 *     u51 (HSK 2): Thời tiết bốn mùa & Kỳ nghỉ
 *     u52 (HSK 3): Phương pháp học & Thư viện
 *     u53 (HSK 3): Giao tiếp công sở & Làm việc nhóm
 *     u54 (HSK 3): Thói quen tốt, Mục tiêu & Trưởng thành
 * - Each unit contains 3 handcrafted core lessons with dialogues, grammar notes & multi-skill drills,
 *   then auto-expanded by enrichHsk23Unit to 10 structured lessons (10–12 exercises/lesson).
 */
export const HSK23_MEGA_VOCAB: VocabItem[] = [
  // === u49 (HSK 2): Transport ===
  { id: 'h2m-chezhan', hanzi: '车站', pinyin: 'chēzhàn', meaning: 'Bến xe / Nhà ga', emoji: '🚏', tip: '车 (xe) + 站 (trạm dừng) = trạm xe buýt hoặc ga tàu.', exampleHanzi: '我们在车站前面等你。', examplePinyin: 'Wǒmen zài chēzhàn qiánmiàn děng nǐ.', exampleMeaning: 'Chúng tớ đợi cậu ở phía trước bến xe.', category: 'HSK 2 Giao thông' },
  { id: 'h2m-shangche', hanzi: '上车', pinyin: 'shàngchē', meaning: 'Lên xe', emoji: '🚌', tip: 'Động từ ly hợp: 上 (lên) + 车 (xe). Trái nghĩa: 下车.', exampleHanzi: '快上车吧，我们要出发了！', examplePinyin: 'Kuài shàngchē ba, wǒmen yào chūfā le!', exampleMeaning: 'Mau lên xe đi, chúng ta sắp xuất phát rồi!', category: 'HSK 2 Giao thông' },
  { id: 'h2m-xiache', hanzi: '下车', pinyin: 'xiàchē', meaning: 'Xuống xe', emoji: '🚶', tip: 'Dùng khi tới trạm muốn bước xuống: 下一站下车 (trạm sau xuống xe).', exampleHanzi: '下一站我就准备下车了。', examplePinyin: 'Xià yí zhàn wǒ jiù zhǔnbèi xiàchē le.', exampleMeaning: 'Trạm kế tiếp là tớ chuẩn bị xuống xe rồi.', category: 'HSK 2 Giao thông' },
  { id: 'h2m-zhuanche', hanzi: '转车', pinyin: 'zhuǎnchē', meaning: 'Đổi tuyến xe / Chuyển tàu', emoji: '🔄', tip: 'Đi đường dài cần đổi tàu điện ngầm hoặc xe buýt thì nói 转车.', exampleHanzi: '去机场要在这里转车。', examplePinyin: 'Qù jīchǎng yào zài zhèlǐ zhuǎnchē.', exampleMeaning: 'Đi sân bay phải chuyển tuyến ở chỗ này.', category: 'HSK 2 Giao thông' },
  { id: 'h2m-duche', hanzi: '堵车', pinyin: 'dǔchē', meaning: 'Tắc đường / Kẹt xe', emoji: '🚗', tip: 'Khi đến muộn vì giao thông, hãy nói: 路上堵车了!', exampleHanzi: '今天早上路上特别堵车。', examplePinyin: 'Jīntiān zǎoshang lùshang tèbié dǔchē.', exampleMeaning: 'Sáng nay trên đường đặc biệt kẹt xe.', category: 'HSK 2 Giao thông' },
  { id: 'h2m-lukou', hanzi: '路口', pinyin: 'lùkǒu', meaning: 'Ngã tư / Giao lộ', emoji: '🚦', tip: '路 (đường) + 口 (miệng/lối giao) = ngã rẽ trên đường.', exampleHanzi: '在前面的路口往左拐。', examplePinyin: 'Zài qiánmiàn de lùkǒu wǎng zuǒ guǎi.', exampleMeaning: 'Ở ngã tư phía trước rẽ sang trái.', category: 'HSK 2 Giao thông' },

  // === u50 (HSK 2): Services ===
  { id: 'h2m-yinhang', hanzi: '银行', pinyin: 'yínháng', meaning: 'Ngân hàng', emoji: '🏦', tip: '银 (bạc/tiền) + 行 (hiệu) — nơi gửi, rút và đổi tiền.', exampleHanzi: '学校旁边有一家大银行。', examplePinyin: 'Xuéxiào pángbiān yǒu yì jiā dà yínháng.', exampleMeaning: 'Bên cạnh trường học có một ngân hàng lớn.', category: 'HSK 2 Dịch vụ' },
  { id: 'h2m-youju', hanzi: '邮局', pinyin: 'yóujú', meaning: 'Bưu điện', emoji: '📮', tip: 'Muốn gửi thư hoặc bưu kiện thì tìm đến 邮局.', exampleHanzi: '爸爸去邮局寄一个包裹。', examplePinyin: 'Bàba qù yóujú jì yígè bāoguǒ.', exampleMeaning: 'Bố đến bưu điện gửi một kiện hàng.', category: 'HSK 2 Dịch vụ' },
  { id: 'h2m-huanqian', hanzi: '换钱', pinyin: 'huànqián', meaning: 'Đổi tiền', emoji: '💱', tip: '换 (đổi) + 钱 (tiền). Rất hay dùng khi đi du lịch nước ngoài.', exampleHanzi: '我想去银行换钱。', examplePinyin: 'Wǒ xiǎng qù yínháng huànqián.', exampleMeaning: 'Tớ muốn ra ngân hàng đổi tiền.', category: 'HSK 2 Dịch vụ' },
  { id: 'h2m-paidui', hanzi: '排队', pinyin: 'páiduì', meaning: 'Xếp hàng', emoji: '🧍', tip: '排 (xếp) + 队 (hàng ngũ) — thói quen văn minh nơi công cộng.', exampleHanzi: '大家都在门口认真排队。', examplePinyin: 'Dàjiā dōu zài ménkǒu rènzhēn páiduì.', exampleMeaning: 'Mọi người đều nghiêm túc xếp hàng trước cửa.', category: 'HSK 2 Dịch vụ' },
  { id: 'h2m-dizhi', hanzi: '地址', pinyin: 'dìzhǐ', meaning: 'Địa chỉ', emoji: '📍', tip: 'Khi đặt hàng hoặc gửi thư, luôn cần ghi rõ 地址.', exampleHanzi: '请把你的家地址写下来。', examplePinyin: 'Qǐng bǎ nǐ de jiā dìzhǐ xiě xiàlái.', exampleMeaning: 'Xin hãy viết địa chỉ nhà của cậu xuống.', category: 'HSK 2 Dịch vụ' },
  { id: 'h2m-shuaka', hanzi: '刷卡', pinyin: 'shuākǎ', meaning: 'Quẹt thẻ thanh toán', emoji: '💳', tip: '刷 (quẹt) + 卡 (thẻ). Mua sắm siêu tiện không cần tiền mặt.', exampleHanzi: '请问这里可以刷卡吗？', examplePinyin: 'Qǐngwèn zhèlǐ kěyǐ shuākǎ ma?', exampleMeaning: 'Xin hỏi ở đây có quẹt thẻ được không ạ?', category: 'HSK 2 Dịch vụ' },

  // === u51 (HSK 2): Seasons & Holidays ===
  { id: 'h2m-xiaxue', hanzi: '下雪', pinyin: 'xiàxuě', meaning: 'Tuyết rơi', emoji: '❄️', tip: 'Giống 下雨 (mưa rơi), 下雪 dùng động từ 下 cho hiện tượng rơi từ trời.', exampleHanzi: '冬天北京常常下雪。', examplePinyin: 'Dōngtiān Běijīng chángcháng xiàxuě.', exampleMeaning: 'Mùa đông ở Bắc Kinh thường xuyên có tuyết rơi.', category: 'HSK 2 Bốn mùa' },
  { id: 'h2m-yintian', hanzi: '阴天', pinyin: 'yīntiān', meaning: 'Trời âm u / nhiều mây', emoji: '☁️', tip: 'Trái nghĩa với 晴天 (trời nắng đẹp).', exampleHanzi: '今天是阴天，有点儿冷。', examplePinyin: 'Jīntiān shì yīntiān, yǒudiǎnr lěng.', exampleMeaning: 'Hôm nay trời âm u, hơi lạnh một chút.', category: 'HSK 2 Bốn mùa' },
  { id: 'h2m-nuanhuo', hanzi: '暖和', pinyin: 'nuǎnhuo', meaning: 'Ấm áp', emoji: '🧣', tip: 'Miêu tả thời tiết dễ chịu mùa xuân hoặc trong nhà bật sưởi.', exampleHanzi: '春天来了，天气暖和多了。', examplePinyin: 'Chūntiān lái le, tiānqì nuǎnhuo duō le.', exampleMeaning: 'Mùa xuân đến rồi, trời ấm áp hơn nhiều.', category: 'HSK 2 Bốn mùa' },
  { id: 'h2m-liangkuai', hanzi: '凉快', pinyin: 'liángkuai', meaning: 'Mát mẻ', emoji: '🍃', tip: 'Cảm giác dễ chịu mùa thu hoặc dưới bóng cây lớn.', exampleHanzi: '大树下面非常凉快。', examplePinyin: 'Dàshù xiàmiàn fēicháng liángkuai.', exampleMeaning: 'Dưới gốc cây to vô cùng mát mẻ.', category: 'HSK 2 Bốn mùa' },
  { id: 'h2m-shujia', hanzi: '暑假', pinyin: 'shǔjià', meaning: 'Kỳ nghỉ hè', emoji: '🏖️', tip: '暑 (nóng bức) + 假 (kỳ nghỉ). Trái nghĩa: 寒假 (nghỉ đông).', exampleHanzi: '暑假我们全家去海边玩。', examplePinyin: 'Shǔjià wǒmen quánjiā qù hǎibiān wán.', exampleMeaning: 'Nghỉ hè cả nhà tớ đi biển chơi.', category: 'HSK 2 Bốn mùa' },
  { id: 'h2m-fangjia', hanzi: '放假', pinyin: 'fàngjià', meaning: 'Được nghỉ học / nghỉ lễ', emoji: '🎉', tip: 'Dùng khi trường học hoặc công ty bắt đầu kỳ nghỉ.', exampleHanzi: '下个星期学校就开始放假了。', examplePinyin: 'Xià gè xīngqī xuéxiào jiù kāishǐ fàngjià le.', exampleMeaning: 'Tuần sau trường học bắt đầu nghỉ lễ rồi.', category: 'HSK 2 Bốn mùa' },

  // === u52 (HSK 3): Study & Library ===
  { id: 'h3m-shengdiao', hanzi: '声调', pinyin: 'shēngdiào', meaning: 'Thanh điệu', emoji: '🎵', tip: 'Tiếng Trung có 4 thanh điệu chính — phát âm chuẩn giúp người nghe hiểu ngay.', exampleHanzi: '汉语的四个声调非常重要。', examplePinyin: 'Hànyǔ de sì gè shēngdiào fēicháng zhòngyào.', exampleMeaning: 'Bốn thanh điệu tiếng Trung vô cùng quan trọng.', category: 'HSK 3 Học tập' },
  { id: 'h3m-yufa', hanzi: '语法', pinyin: 'yǔfǎ', meaning: 'Ngữ pháp', emoji: '📐', tip: '语 (ngôn ngữ) + 法 (quy tắc) = quy luật ghép câu chuẩn.', exampleHanzi: '学好语法能让句子更准确。', examplePinyin: 'Xuéhǎo yǔfǎ néng ràng jùzi gèng zhǔnquè.', exampleMeaning: 'Học tốt ngữ pháp giúp câu văn chính xác hơn.', category: 'HSK 3 Học tập' },
  { id: 'h3m-yuxi', hanzi: '预习', pinyin: 'yùxí', meaning: 'Chuẩn bị bài trước', emoji: '📖', tip: '预 (trước) + 习 (học). Học sinh giỏi luôn 预习 trước khi lên lớp!', exampleHanzi: '上课以前要认真预习课文。', examplePinyin: 'Shàngkè yǐqián yào rènzhēn yùxí kèwén.', exampleMeaning: 'Trước giờ học phải nghiêm túc xem trước bài khóa.', category: 'HSK 3 Học tập' },
  { id: 'h3m-langdu', hanzi: '朗读', pinyin: 'lǎngdú', meaning: 'Đọc thành tiếng', emoji: '🔊', tip: 'Đọc to rõ giúp luyện đồng thời phát âm, ngữ điệu và trí nhớ.', exampleHanzi: '他每天早上朗读十分钟中文。', examplePinyin: 'Tā měitiān zǎoshang lǎngdú shí fēnzhōng Zhōngwén.', exampleMeaning: 'Mỗi sáng cậu ấy đọc to tiếng Trung mười phút.', category: 'HSK 3 Học tập' },
  { id: 'h3m-jieshu', hanzi: '借书', pinyin: 'jièshū', meaning: 'Mượn sách', emoji: '📚', tip: '借 (mượn) + 书 (sách). Mượn xong nhớ trả đúng hẹn (还书)!', exampleHanzi: '我周末常常去图书馆借书。', examplePinyin: 'Wǒ zhōumò chángcháng qù túshūguǎn jièshū.', exampleMeaning: 'Cuối tuần tớ hay đến thư viện mượn sách.', category: 'HSK 3 Học tập' },
  { id: 'h3m-zhuanxin', hanzi: '专心', pinyin: 'zhuānxīn', meaning: 'Chuyên tâm / Tập trung', emoji: '🎯', tip: '专 (chuyên) + 心 (tâm) = dồn trọn tâm trí vào việc đang làm.', exampleHanzi: '写作业的时候一定要专心。', examplePinyin: 'Xiě zuòyè de shíhou yídìng yào zhuānxīn.', exampleMeaning: 'Lúc làm bài tập nhất định phải tập trung.', category: 'HSK 3 Học tập' },

  // === u53 (HSK 3): Teamwork & Office ===
  { id: 'h3m-huiyi', hanzi: '会议', pinyin: 'huìyì', meaning: 'Cuộc họp / Hội nghị', emoji: '🧑‍💼', tip: '开会 (kāihuì) là động từ họp; 会议 là danh từ cuộc họp.', exampleHanzi: '下午三点有一个重要会议。', examplePinyin: 'Xiàwǔ sān diǎn yǒu yígè zhòngyào huìyì.', exampleMeaning: 'Ba giờ chiều có một cuộc họp quan trọng.', category: 'HSK 3 Công việc' },
  { id: 'h3m-tongshi', hanzi: '同事', pinyin: 'tóngshì', meaning: 'Đồng nghiệp', emoji: '🤝', tip: '同 (cùng) + 事 (việc) = người cùng làm việc với mình.', exampleHanzi: '我和同事们合作得很愉快。', examplePinyin: 'Wǒ hé tóngshìmen hézuò de hěn yúkuài.', exampleMeaning: 'Tôi và các đồng nghiệp hợp tác rất vui vẻ.', category: 'HSK 3 Công việc' },
  { id: 'h3m-shangliang', hanzi: '商量', pinyin: 'shāngliang', meaning: 'Bàn bạc / Thương lượng', emoji: '💬', tip: 'Mẫu hay gặp: 跟……商量一下 (bàn bạc với ai đó một chút).', exampleHanzi: '这件事我先跟爸爸商量一下。', examplePinyin: 'Zhè jiàn shì wǒ xiān gēn bàba shāngliang yíxià.', exampleMeaning: 'Việc này tớ bàn bạc với bố trước một chút.', category: 'HSK 3 Công việc' },
  { id: 'h3m-fuze', hanzi: '负责', pinyin: 'fùzé', meaning: 'Phụ trách / Có trách nhiệm', emoji: '🛡️', tip: '负 (gánh vác) + 责 (trách nhiệm). Từ cốt lõi cấp độ HSK 3.', exampleHanzi: '她负责整理今天的比赛资料。', examplePinyin: 'Tā fùzé zhěnglǐ jīntiān de bǐsài zīliào.', exampleMeaning: 'Cô ấy phụ trách sắp xếp tài liệu cuộc thi hôm nay.', category: 'HSK 3 Công việc' },
  { id: 'h3m-tongzhi', hanzi: '通知', pinyin: 'tōngzhī', meaning: 'Thông báo', emoji: '📢', tip: 'Vừa là danh từ (bản thông báo) vừa là động từ (báo tin).', exampleHanzi: '老师刚刚发了一个新通知。', examplePinyin: 'Lǎoshī gānggāng fā le yígè xīn tōngzhī.', exampleMeaning: 'Cô giáo vừa gửi một thông báo mới.', category: 'HSK 3 Công việc' },
  { id: 'h3m-fangan', hanzi: '方案', pinyin: 'fāng\'àn', meaning: 'Phương án / Giải pháp', emoji: '📋', tip: 'Dùng nhiều trong học tập, dự án nhóm và văn viết.', exampleHanzi: '大家都觉得这个方案很不错。', examplePinyin: 'Dàjiā dōu juéde zhège fāng\'àn hěn búcuò.', exampleMeaning: 'Mọi người đều thấy phương án này rất ổn.', category: 'HSK 3 Công việc' },

  // === u54 (HSK 3): Growth & Mindset ===
  { id: 'h3m-fangsong', hanzi: '放松', pinyin: 'fàngsōng', meaning: 'Thư giãn / Thả lỏng', emoji: '🧘', tip: '放 (buông) + 松 (lỏng) = nghỉ ngơi giảm căng thẳng.', exampleHanzi: '听音乐能让我很快放松下来。', examplePinyin: 'Tīng yīnyuè néng ràng wǒ hěn kuài fàngsōng xiàlái.', exampleMeaning: 'Nghe nhạc giúp tớ thư giãn lại rất nhanh.', category: 'HSK 3 Trưởng thành' },
  { id: 'h3m-daoqian', hanzi: '道歉', pinyin: 'dàoqiàn', meaning: 'Xin lỗi (hành động)', emoji: '🙏', tip: 'Cụm chuẩn HSK 3: 跟别人道歉 (chân thành xin lỗi người khác).', exampleHanzi: '发现错了以后要主动道歉。', examplePinyin: 'Fāxiàn cuò le yǐhòu yào zhǔdòng dàoqiàn.', exampleMeaning: 'Sau khi nhận ra lỗi phải chủ động xin lỗi.', category: 'HSK 3 Trưởng thành' },
  { id: 'h3m-jieguo', hanzi: '结果', pinyin: 'jiéguǒ', meaning: 'Kết quả', emoji: '🏆', tip: 'Trái nghĩa/cặp logic với 原因 (nguyên nhân).', exampleHanzi: '努力复习，考试结果一定好。', examplePinyin: 'Nǔlì fùxí, kǎoshì jiéguǒ yídìng hǎo.', exampleMeaning: 'Chăm chỉ ôn tập, kết quả thi chắc chắn tốt.', category: 'HSK 3 Trưởng thành' },
  { id: 'h3m-yuanyin', hanzi: '原因', pinyin: 'yuányīn', meaning: 'Nguyên nhân / Lý do', emoji: '🔍', tip: 'Mẫu hay gặp: 迟到的原因 (lý do đến muộn).', exampleHanzi: '我想知道这件事的真正原因。', examplePinyin: 'Wǒ xiǎng zhīdào zhè jiàn shì de zhēnzhèng yuányīn.', exampleMeaning: 'Tớ muốn biết nguyên nhân thực sự của việc này.', category: 'HSK 3 Trưởng thành' },
  { id: 'h3m-mubiao', hanzi: '目标', pinyin: 'mùbiāo', meaning: 'Mục tiêu', emoji: '🎯', tip: '实现目标 (thực hiện mục tiêu) — cụm rất đắt giá HSK 3–5.', exampleHanzi: '我的今年目标是考过HSK三级。', examplePinyin: 'Wǒ de jīnnián mùbiāo shì kǎoguò HSK sān jí.', exampleMeaning: 'Mục tiêu năm nay của tớ là thi đỗ HSK 3.', category: 'HSK 3 Trưởng thành' },
  { id: 'h3m-biye', hanzi: '毕业', pinyin: 'bìyè', meaning: 'Tốt nghiệp', emoji: '🎓', tip: '毕 (hoàn tất) + 业 (học nghiệp). 大学毕业 = tốt nghiệp đại học.', exampleHanzi: '明年夏天姐姐就要毕业了。', examplePinyin: 'Míngnián xiàtiān jiějie jiù yào bìyè le.', exampleMeaning: 'Mùa hè năm sau chị gái sắp tốt nghiệp rồi.', category: 'HSK 3 Trưởng thành' },
];

export const HSK23_MEGA_UNITS: UnitData[] = [
  // === u49 (HSK 2): Di chuyển & Giao thông ===
  {
    id: 'u49', level: 2, order: 49,
    title: 'Di chuyển & Đổi tuyến xe',
    hanziTitle: '车站与转车', pinyinTitle: 'Chēzhàn yǔ zhuǎnchē',
    description: 'Luyện hỏi đường, lên xuống xe, chuyển tuyến và giải thích lý do kẹt xe.',
    emoji: '🚌', color: '#0284C7', colorDark: '#0369A1',
    lessons: [
      {
        id: 'u49-l1', unitId: 'u49', order: 1,
        title: 'Lên xe, xuống xe & chuyển tuyến', subtitle: '车站 · 上车 · 下车 · 转车',
        kind: 'dialogue', durationMin: 7, xpReward: 50,
        dialogue: [
          { speaker: 'Khôi Nguyên', role: 'kid', hanzi: '请问，去机场要在哪一站下车？', pinyin: 'Qǐngwèn, qù jīchǎng yào zài nǎ yí zhàn xiàchē?', meaning: 'Xin hỏi đi sân bay phải xuống ở trạm nào ạ?' },
          { speaker: 'ChaoBao', role: 'chao', hanzi: '你在前面路口车站转车就行！', pinyin: 'Nǐ zài qiánmiàn lùkǒu chēzhàn zhuǎnchē jiù xíng!', meaning: 'Cậu đổi tuyến ở bến xe ngã tư phía trước là được!' },
        ],
        vocabIds: ['h2m-chezhan', 'h2m-shangche', 'h2m-xiache', 'h2m-zhuanche'],
        grammar: {
          title: 'Mẫu chỉ nơi chuyển xe "在 + [Địa điểm] + 动作"',
          pattern: '在 + [Bến/Trạm] + 上车 / 下车 / 转车',
          explanation: 'Địa điểm thực hiện hành động luôn đứng TRƯỚC động từ trong tiếng Trung.',
          examples: [
            { hanzi: '我们在车站前面等你。', pinyin: 'Wǒmen zài chēzhàn qiánmiàn děng nǐ.', meaning: 'Chúng tớ đợi cậu ở trước bến xe.' },
            { hanzi: '去机场要在这里转车。', pinyin: 'Qù jīchǎng yào zài zhèlǐ zhuǎnchē.', meaning: 'Đi sân bay phải chuyển xe ở đây.' },
          ],
        },
        exercises: [
          { id: 'u49-l1-e1', type: 'write', promptVi: 'Tập viết chữ "站" (trạm / nhà ga):', char: '站', pinyin: 'zhàn', meaning: 'Trạm / Nhà ga', hint: 'Viết bộ lập 立 bên trái rồi chữ 占 bên phải.' },
          { id: 'u49-l1-e2', type: 'word-order', promptVi: 'Xếp câu "Đi sân bay phải chuyển xe ở đây":', meaningVi: 'Đi sân bay phải chuyển xe ở đây', targetHanzi: '去机场要在这里转车', targetPinyin: 'Qù jīchǎng yào zài zhèlǐ zhuǎnchē', tokens: ['去机场', '要', '在这里', '转车'], distractors: ['下车'] },
        ],
      },
      {
        id: 'u49-l2', unitId: 'u49', order: 2,
        title: 'Kẹt xe & Chỉ dẫn ở ngã tư', subtitle: '堵车 · 路口',
        kind: 'vocab', durationMin: 7, xpReward: 50,
        vocabIds: ['h2m-duche', 'h2m-lukou', 'h2m-chezhan'],
        exercises: [
          { id: 'u49-l2-e1', type: 'write', promptVi: 'Tập viết chữ "路" (con đường):', char: '路', pinyin: 'lù', meaning: 'Đường đi', hint: 'Bộ túc ⻊ bên trái, chữ 各 bên phải.' },
        ],
      },
      {
        id: 'u49-l3', unitId: 'u49', order: 3,
        title: 'Thực hành chỉ đường & đi xe buýt', subtitle: 'Nghe–Nói tình huống giao thông',
        kind: 'practice', durationMin: 7, xpReward: 55,
        vocabIds: ['h2m-shangche', 'h2m-xiache', 'h2m-duche', 'h2m-lukou'],
        exercises: [
          { id: 'u49-l3-e1', type: 'write', promptVi: 'Tập viết chữ "转" (chuyển / đổi):', char: '转', pinyin: 'zhuǎn', meaning: 'Chuyển tuyến', hint: 'Bộ xa 车 bên trái, chữ 专 bên phải.' },
        ],
      },
    ],
  },

  // === u50 (HSK 2): Ngân hàng & Bưu điện ===
  {
    id: 'u50', level: 2, order: 50,
    title: 'Ngân hàng, Bưu điện & Dịch vụ',
    hanziTitle: '银行与邮局', pinyinTitle: 'Yínháng yǔ yóujú',
    description: 'Giao tiếp thiết thực khi đổi tiền, quẹt thẻ, xếp hàng và ghi địa chỉ gửi đồ.',
    emoji: '🏦', color: '#059669', colorDark: '#047857',
    lessons: [
      {
        id: 'u50-l1', unitId: 'u50', order: 1,
        title: 'Đổi tiền & Quẹt thẻ ở ngân hàng', subtitle: '银行 · 换钱 · 刷卡',
        kind: 'dialogue', durationMin: 7, xpReward: 50,
        dialogue: [
          { speaker: 'Khôi Nguyên', role: 'kid', hanzi: '请问，这里可以换钱和刷卡吗？', pinyin: 'Qǐngwèn, zhèlǐ kěyǐ huànqián hé shuākǎ ma?', meaning: 'Xin hỏi ở đây có đổi tiền và quẹt thẻ được không ạ?' },
          { speaker: 'ChaoBao', role: 'chao', hanzi: '可以，请先在门口排队。', pinyin: 'Kěyǐ, qǐng xiān zài ménkǒu páiduì.', meaning: 'Được chứ, mời cậu xếp hàng trước cửa trước nhé.' },
        ],
        vocabIds: ['h2m-yinhang', 'h2m-huanqian', 'h2m-shuaka', 'h2m-paidui'],
        exercises: [
          { id: 'u50-l1-e1', type: 'write', promptVi: 'Tập viết chữ "银" (bạc / ngân hàng):', char: '银', pinyin: 'yín', meaning: 'Ngân hàng', hint: 'Bộ kim 钅 bên trái, chữ 艮 bên phải.' },
          { id: 'u50-l1-e2', type: 'word-order', promptVi: 'Xếp câu "Xin hỏi ở đây có quẹt thẻ được không":', meaningVi: 'Xin hỏi ở đây có quẹt thẻ được không?', targetHanzi: '请问这里可以刷卡吗', targetPinyin: 'Qǐngwèn zhèlǐ kěyǐ shuākǎ ma', tokens: ['请问', '这里', '可以', '刷卡', '吗'], distractors: ['换钱'] },
        ],
      },
      {
        id: 'u50-l2', unitId: 'u50', order: 2,
        title: 'Gửi đồ ở bưu điện & Ghi địa chỉ', subtitle: '邮局 · 地址',
        kind: 'vocab', durationMin: 7, xpReward: 50,
        vocabIds: ['h2m-youju', 'h2m-dizhi', 'h2m-paidui'],
        exercises: [
          { id: 'u50-l2-e1', type: 'write', promptVi: 'Tập viết chữ "址" (địa chỉ):', char: '址', pinyin: 'zhǐ', meaning: 'Địa chỉ', hint: 'Bộ thổ 土 bên trái, chữ 止 bên phải.' },
        ],
      },
      {
        id: 'u50-l3', unitId: 'u50', order: 3,
        title: 'Tổng hợp giao dịch hằng ngày', subtitle: 'Dịch vụ công cộng HSK 2',
        kind: 'practice', durationMin: 7, xpReward: 55,
        vocabIds: ['h2m-yinhang', 'h2m-youju', 'h2m-huanqian', 'h2m-dizhi'],
        exercises: [
          { id: 'u50-l3-e1', type: 'write', promptVi: 'Tập viết chữ "排" (xếp hàng):', char: '排', pinyin: 'pái', meaning: 'Xếp hàng', hint: 'Bộ thủ 扌 bên trái, chữ 非 bên phải.' },
        ],
      },
    ],
  },

  // === u51 (HSK 2): Bốn mùa & Kỳ nghỉ ===
  {
    id: 'u51', level: 2, order: 51,
    title: 'Thời tiết bốn mùa & Kỳ nghỉ',
    hanziTitle: '四季与假期', pinyinTitle: 'Sìjì yǔ jiàqī',
    description: 'Miêu tả tuyết rơi, trời âm u, ấm áp mát mẻ và kế hoạch nghỉ hè vui vẻ.',
    emoji: '❄️', color: '#D97706', colorDark: '#B45309',
    lessons: [
      {
        id: 'u51-l1', unitId: 'u51', order: 1,
        title: 'Thời tiết bốn mùa thật rõ nét', subtitle: '下雪 · 阴天 · 暖和 · 凉快',
        kind: 'dialogue', durationMin: 7, xpReward: 50,
        dialogue: [
          { speaker: 'Khôi Nguyên', role: 'kid', hanzi: '冬天会下雪吗？', pinyin: 'Dōngtiān huì xiàxuě ma?', meaning: 'Mùa đông có tuyết rơi không?' },
          { speaker: 'ChaoBao', role: 'chao', hanzi: '北京冬天会下雪，春天就暖和多了！', pinyin: 'Běijīng dōngtiān huì xiàxuě, chūntiān jiù nuǎnhuo duō le!', meaning: 'Bắc Kinh mùa đông có tuyết, đến xuân lại ấm hơn nhiều!' },
        ],
        vocabIds: ['h2m-xiaxue', 'h2m-yintian', 'h2m-nuanhuo', 'h2m-liangkuai'],
        exercises: [
          { id: 'u51-l1-e1', type: 'write', promptVi: 'Tập viết chữ "雪" (tuyết):', char: '雪', pinyin: 'xuě', meaning: 'Tuyết rơi', hint: 'Bộ vũ 雨 ở trên, chữ 彐 ở dưới.' },
        ],
      },
      {
        id: 'u51-l2', unitId: 'u51', order: 2,
        title: 'Đếm ngày tới nghỉ hè & nghỉ lễ', subtitle: '暑假 · 放假',
        kind: 'vocab', durationMin: 7, xpReward: 50,
        vocabIds: ['h2m-shujia', 'h2m-fangjia', 'h2m-liangkuai'],
        exercises: [
          { id: 'u51-l2-e1', type: 'write', promptVi: 'Tập viết chữ "假" (kỳ nghỉ):', char: '假', pinyin: 'jià', meaning: 'Kỳ nghỉ', hint: 'Bộ nhân đứng 亻 bên trái.' },
        ],
      },
      {
        id: 'u51-l3', unitId: 'u51', order: 3,
        title: 'Lên kế hoạch du lịch kỳ nghỉ', subtitle: 'Nghe–Đọc–Viết chuẩn HSK 2',
        kind: 'practice', durationMin: 7, xpReward: 55,
        vocabIds: ['h2m-xiaxue', 'h2m-nuanhuo', 'h2m-shujia', 'h2m-fangjia'],
        exercises: [
          { id: 'u51-l3-e1', type: 'write', promptVi: 'Tập viết chữ "阴" (âm u / mây):', char: '阴', pinyin: 'yīn', meaning: 'Trời âm u', hint: 'Bộ phụ 阝 bên trái, chữ 月 bên phải.' },
        ],
      },
    ],
  },

  // === u52 (HSK 3): Phương pháp học & Thư viện ===
  {
    id: 'u52', level: 3, order: 52,
    title: 'Phương pháp học & Thư viện',
    hanziTitle: '高效学习与课堂', pinyinTitle: 'Gāoxiào xuéxí yǔ kètáng',
    description: 'Từ vựng học thuật HSK 3 giúp bé tự tin nói về thanh điệu, ngữ pháp và cách ôn bài.',
    emoji: '📚', color: '#2563EB', colorDark: '#1D4ED8',
    lessons: [
      {
        id: 'u52-l1', unitId: 'u52', order: 1,
        title: 'Bí kíp phát âm & ngữ pháp chuẩn', subtitle: '声调 · 语法 · 预习 · 朗读',
        kind: 'dialogue', durationMin: 8, xpReward: 60,
        dialogue: [
          { speaker: 'Cô giáo', role: 'teacher', hanzi: '上课前预习，每天朗读，声调和语法都会进步很快。', pinyin: 'Shàngkè qián yùxí, měitiān lǎngdú, shēngdiào hé yǔfǎ dōu huì jìnbù hěn kuài.', meaning: 'Xem bài trước giờ học và đọc to mỗi ngày, thanh điệu lẫn ngữ pháp đều tiến bộ rất nhanh.' },
        ],
        vocabIds: ['h3m-shengdiao', 'h3m-yufa', 'h3m-yuxi', 'h3m-langdu'],
        exercises: [
          { id: 'u52-l1-e1', type: 'write', promptVi: 'Tập viết chữ "语" (ngôn ngữ):', char: '语', pinyin: 'yǔ', meaning: 'Ngữ pháp', hint: 'Bộ ngôn 讠 bên trái, chữ 吾 bên phải.' },
        ],
      },
      {
        id: 'u52-l2', unitId: 'u52', order: 2,
        title: 'Mượn sách & Tập trung học tập', subtitle: '借书 · 专心',
        kind: 'vocab', durationMin: 8, xpReward: 60,
        vocabIds: ['h3m-jieshu', 'h3m-zhuanxin', 'h3m-yuxi'],
        exercises: [
          { id: 'u52-l2-e1', type: 'write', promptVi: 'Tập viết chữ "专" (chuyên tâm):', char: '专', pinyin: 'zhuān', meaning: 'Chuyên tâm', hint: 'Viết 2 nét ngang trước rồi nét sổ gập.' },
        ],
      },
      {
        id: 'u52-l3', unitId: 'u52', order: 3,
        title: 'Thuyết trình thói quen học tiếng Trung', subtitle: 'Luyện câu dài HSK 3',
        kind: 'practice', durationMin: 8, xpReward: 65,
        vocabIds: ['h3m-shengdiao', 'h3m-yufa', 'h3m-jieshu', 'h3m-zhuanxin'],
        exercises: [
          { id: 'u52-l3-e1', type: 'write', promptVi: 'Tập viết chữ "朗" (sáng sủa / đọc to):', char: '朗', pinyin: 'lǎng', meaning: 'Đọc thành tiếng', hint: 'Chữ 良 bên trái và bộ nguyệt 月 bên phải.' },
        ],
      },
    ],
  },

  // === u53 (HSK 3): Giao tiếp công sở & Làm việc nhóm ===
  {
    id: 'u53', level: 3, order: 53,
    title: 'Hợp tác nhóm & Giao tiếp công việc',
    hanziTitle: '合作与沟通', pinyinTitle: 'Hézuò yǔ gōutōng',
    description: 'Làm chủ từ vựng hội họp, đồng nghiệp, thương lượng, trách nhiệm và phương án.',
    emoji: '🤝', color: '#0D9488', colorDark: '#0F766E',
    lessons: [
      {
        id: 'u53-l1', unitId: 'u53', order: 1,
        title: 'Họp nhóm & Bàn bạc phương án', subtitle: '会议 · 同事 · 商量 · 方案',
        kind: 'dialogue', durationMin: 8, xpReward: 60,
        dialogue: [
          { speaker: 'ChaoBao', role: 'chao', hanzi: '下午三点开会，我们跟同事先商量一下方案。', pinyin: 'Xiàwǔ sān diǎn kāihuì, wǒmen gēn tóngshì xiān shāngliang yíxià fāng\'àn.', meaning: 'Ba giờ chiều họp, ta bàn trước phương án với đồng nghiệp nhé.' },
        ],
        vocabIds: ['h3m-huiyi', 'h3m-tongshi', 'h3m-shangliang', 'h3m-fangan'],
        exercises: [
          { id: 'u53-l1-e1', type: 'write', promptVi: 'Tập viết chữ "议" (hội nghị):', char: '议', pinyin: 'yì', meaning: 'Bàn bạc / Họp', hint: 'Bộ ngôn 讠 bên trái, chữ 义 bên phải.' },
        ],
      },
      {
        id: 'u53-l2', unitId: 'u53', order: 2,
        title: 'Nhận thông báo & Gánh trách nhiệm', subtitle: '通知 · 负责',
        kind: 'vocab', durationMin: 8, xpReward: 60,
        vocabIds: ['h3m-tongzhi', 'h3m-fuze', 'h3m-tongshi'],
        exercises: [
          { id: 'u53-l2-e1', type: 'write', promptVi: 'Tập viết chữ "责" (trách nhiệm):', char: '责', pinyin: 'zé', meaning: 'Trách nhiệm', hint: 'Phần trên giống 青 rút gọn, dưới là bộ bối 贝.' },
        ],
      },
      {
        id: 'u53-l3', unitId: 'u53', order: 3,
        title: 'Báo cáo kết quả làm việc nhóm', subtitle: 'Đọc–Viết thực tế HSK 3',
        kind: 'practice', durationMin: 8, xpReward: 65,
        vocabIds: ['h3m-huiyi', 'h3m-shangliang', 'h3m-fuze', 'h3m-fangan'],
        exercises: [
          { id: 'u53-l3-e1', type: 'write', promptVi: 'Tập viết chữ "案" (phương án):', char: '案', pinyin: 'àn', meaning: 'Phương án', hint: 'Chữ 安 ở trên, bộ mộc 木 ở dưới.' },
        ],
      },
    ],
  },

  // === u54 (HSK 3): Thói quen tốt & Mục tiêu ===
  {
    id: 'u54', level: 3, order: 54,
    title: 'Mục tiêu, Thư giãn & Trưởng thành',
    hanziTitle: '成长与好习惯', pinyinTitle: 'Chéngzhǎng yǔ hǎo xíguàn',
    description: 'Diễn đạt nguyên nhân–kết quả, chủ động xin lỗi, giữ cân bằng và chinh phục mục tiêu.',
    emoji: '🎓', color: '#7C3AED', colorDark: '#6D28D9',
    lessons: [
      {
        id: 'u54-l1', unitId: 'u54', order: 1,
        title: 'Thư giãn đúng cách & Chủ động xin lỗi', subtitle: '放松 · 道歉',
        kind: 'dialogue', durationMin: 8, xpReward: 60,
        dialogue: [
          { speaker: 'Khôi Nguyên', role: 'kid', hanzi: '累的时候我会听音乐放松一下。', pinyin: 'Lèi de shíhou wǒ huì tīng yīnyuè fàngsōng yíxià.', meaning: 'Lúc mệt tớ nghe nhạc thư giãn một chút.' },
        ],
        vocabIds: ['h3m-fangsong', 'h3m-daoqian', 'h3m-yuanyin', 'h3m-jieguo'],
        exercises: [
          { id: 'u54-l1-e1', type: 'write', promptVi: 'Tập viết chữ "歉" (xin lỗi):', char: '歉', pinyin: 'qiàn', meaning: 'Xin lỗi', hint: 'Chữ 兼 bên trái và bộ khiếm 欠 bên phải.' },
        ],
      },
      {
        id: 'u54-l2', unitId: 'u54', order: 2,
        title: 'Mục tiêu thi đỗ & Ngày tốt nghiệp', subtitle: '目标 · 毕业',
        kind: 'vocab', durationMin: 8, xpReward: 60,
        vocabIds: ['h3m-mubiao', 'h3m-biye', 'h3m-jieguo'],
        exercises: [
          { id: 'u54-l2-e1', type: 'write', promptVi: 'Tập viết chữ "标" (mục tiêu):', char: '标', pinyin: 'biāo', meaning: 'Mục tiêu', hint: 'Bộ mộc 木 bên trái, chữ 示 bên phải.' },
        ],
      },
      {
        id: 'u54-l3', unitId: 'u54', order: 3,
        title: 'Tổng kết hành trình chinh phục HSK 3', subtitle: 'Đọc–Nói–Viết nâng cao',
        kind: 'practice', durationMin: 8, xpReward: 65,
        vocabIds: ['h3m-fangsong', 'h3m-daoqian', 'h3m-mubiao', 'h3m-biye'],
        exercises: [
          { id: 'u54-l3-e1', type: 'write', promptVi: 'Tập viết chữ "毕" (tốt nghiệp):', char: '毕', pinyin: 'bì', meaning: 'Tốt nghiệp', hint: 'Chữ 比 trên và chữ 十 dưới.' },
        ],
      },
    ],
  },
];
