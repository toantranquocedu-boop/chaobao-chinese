import type { Hsk5MockExam } from './hsk5MasteryData';

/**
 * 30 brand-new HSK 5 questions modeled on H51111 (Xã hội, Nghề nghiệp, Sức khỏe & Đời sống).
 * 12 Listening + 12 Reading + 6 Writing sentence ordering = 30 Qs (45 min).
 */
export const HSK5_REAL_EXAM_7: Hsk5MockExam = {
  id: 'h5-real-7',
  title: 'Đề thực chiến HSK 5 · Số 7 (Chuẩn H51111 · 30 câu)',
  subtitle: 'Xã hội, Nghề nghiệp & Sức khỏe · 12 Nghe · 12 Đọc · 6 Viết (45 phút)',
  durationMin: 45,
  xpReward: 320,
  questions: [
    // === LISTENING (12) ===
    { id: 'r7-q1', section: 'listening', sourceRef: 'H51111 · Nghe 1', promptVi: 'Nghe hội thoại: Vì sao cô ấy quyết định không đổi công việc lúc này?', audioHanzi: '虽然新公司的薪水高了百分之二十，但通勤时间要多出两小时，我还是留在这里吧。', options: ['Lương công ty mới thấp hơn', 'Thời gian đi lại thêm 2 tiếng nên cô ấy chọn ở lại', 'Công ty cũ bắt buộc ở lại', 'Công việc mới quá nhàm chán'], correctIndex: 1, explainVi: '通勤时间要多出两小时 (thời gian đi làm thêm 2 tiếng).' },
    { id: 'r7-q2', section: 'listening', sourceRef: 'H51111 · Nghe 2', promptVi: 'Nghe đoạn ngắn: Bác sĩ nhắc người bị đau lưng cần tránh điều gì?', audioHanzi: '长时间伏案工作时，一定要每隔一小时起身伸展腰部，否则肌肉僵硬会越来越严重。', options: ['Ngồi liên tục không đứng dậy vươn vai', 'Uống nhiều nước ấm', 'Đi bộ mỗi chiều', 'Ngủ đủ tám tiếng'], correctIndex: 0, explainVi: '每隔一小时起身伸展腰部 = cứ 1 tiếng đứng dậy giãn lưng.' },
    { id: 'r7-q3', section: 'listening', sourceRef: 'H51111 · Nghe 3', promptVi: 'Nghe hội thoại: Người nam nhận xét gì về buổi hòa nhạc tối qua?', audioHanzi: '场地虽然不大，音响效果却出乎意料地好，尤其是最后那首钢琴曲，简直令人陶醉。', options: ['Âm thanh rất tệ vì hội trường nhỏ', 'Chất lượng âm thanh tuyệt vời vượt mong đợi', 'Khán giả bỏ về sớm', 'Giá vé quá cao'], correctIndex: 1, explainVi: '音响效果却出乎意料地好 = hiệu ứng âm thanh tốt ngoài dự đoán.' },
    { id: 'r7-q4', section: 'listening', sourceRef: 'H51111 · Nghe 4', promptVi: 'Nghe đoạn ngắn: Nguyên nhân chính khiến nhiều người trẻ tham gia tình nguyện là gì?', audioHanzi: '他们说，做志愿者不仅能帮助有需要的人，也能让自己跳出舒适圈，认识来自不同领域的新朋友。', options: ['Để nhận tiền lương cao', 'Vừa giúp đỡ mọi người vừa bước ra vùng an toàn, kết bạn mới', 'Vì bị nhà trường bắt buộc', 'Để được miễn thi tốt nghiệp'], correctIndex: 1, explainVi: '跳出舒适圈 = bước ra khỏi vùng an toàn.' },
    { id: 'r7-q5', section: 'listening', sourceRef: 'H51111 · Nghe 5', promptVi: 'Nghe câu nói: Hãng hàng không thông báo điều gì?', audioHanzi: '受大雾天气影响，原定九点起飞的航班将延误至十一点半，请各位旅客在候机厅耐心等待。', options: ['Chuyến bay cất cánh sớm hơn', 'Hoãn chuyến bay đến 11h30 do sương mù dày', 'Chuyển sang đi tàu hỏa', 'Hủy vĩnh viễn chuyến bay'], correctIndex: 1, explainVi: '延误至十一点半 = bị trễ đến 11 giờ 30.' },
    { id: 'r7-q6', section: 'listening', sourceRef: 'H51111 · Nghe 6', promptVi: 'Nghe hội thoại: Mẹ dặn con điều gì khi nấu súp?', audioHanzi: '汤快煮好的时候再放盐，放早了不仅容易让肉变硬，营养也会有所流失。', options: ['Cho muối ngay khi bắt đầu nấu', 'Gần chín mới nêm muối để thịt không dai và giữ dinh dưỡng', 'Không cho nước vào nồi', 'Bật lửa lớn suốt hai tiếng'], correctIndex: 1, explainVi: '快煮好的时候再放盐 = gần chín hãy cho muối.' },
    { id: 'r7-q7', section: 'listening', sourceRef: 'H51111 · Nghe 7', promptVi: 'Nghe đoạn ngắn: Bí quyết để duy trì tinh thần làm việc cao buổi chiều là gì?', audioHanzi: '午饭别吃得太饱，再小睡十五到二十分钟，下午精力会明显集中得多。', options: ['Ăn thật no rồi uống nhiều nước ngọt', 'Ăn vừa phải và chợp mắt 15–20 phút buổi trưa', 'Bỏ hẳn bữa trưa', 'Làm việc liên tục không nghỉ'], correctIndex: 1, explainVi: '别吃得太饱 + 小睡十五到二十分钟.' },
    { id: 'r7-q8', section: 'listening', sourceRef: 'H51111 · Nghe 8', promptVi: 'Nghe hội thoại: Họ đang bàn về vấn đề gì?', audioHanzi: '这份合同的第三条表述有点模糊，最好请法务部同事再核实一遍，避免以后产生纠纷。', options: ['Sửa đổi điều khoản hợp đồng cho rõ ràng để tránh tranh chấp', 'Đặt vé đi du lịch nước ngoài', 'Thuê văn phòng mới ở ngoại ô', 'Chọn thực đơn tiệc cuối năm'], correctIndex: 0, explainVi: '合同第三条 + 避免产生纠纷 = tránh phát sinh tranh chấp.' },
    { id: 'r7-q9', section: 'listening', sourceRef: 'H51111 · Nghe 9', promptVi: 'Nghe đoạn ngắn: Điều gì làm cuốn tiểu thuyết này bán chạy?', audioHanzi: '作者没有刻意制造夸张情节，而是用朴实温暖的语言写出了普通家庭的酸甜苦辣。', options: ['Tình tiết viễn tưởng giật gân', 'Ngôn ngữ mộc mạc ấm áp khắc họa đời sống gia đình bình dị', 'Sách được phát miễn phí', 'Có rất nhiều ảnh màu đắt tiền'], correctIndex: 1, explainVi: '朴实温暖的语言 + 普通家庭的酸甜苦辣.' },
    { id: 'r7-q10', section: 'listening', sourceRef: 'H51111 · Nghe 10', promptVi: 'Nghe hội thoại: Người nữ sẽ làm gì vào sáng thứ Bảy?', audioHanzi: '我本来打算在家补觉，但闺蜜非要拉我去参加社区的免费体检活动。', options: ['Ngủ bù ở nhà cả ngày', 'Đi khám sức khỏe miễn phí ở khu dân cư cùng bạn thân', 'Ra sân bay đón bố mẹ', 'Đi học thêm tiếng Anh'], correctIndex: 1, explainVi: '参加社区的免费体检活动 = khám sức khỏe miễn phí cộng đồng.' },
    { id: 'r7-q11', section: 'listening', sourceRef: 'H51111 · Nghe 11', promptVi: 'Nghe đoạn ngắn: Tại sao tác giả khen thói quen đọc tin chọn lọc?', audioHanzi: '每天无节制地刷碎片资讯会让人越看越浮躁，精选两三个高质量专栏阅读反而更有收获。', options: [
          'Lướt tin vụn vặt suốt ngày giúp bình tĩnh hơn',
          'Chọn đọc 2–3 chuyên mục chất lượng mang lại thu hoạch sâu sắc hơn',
          'Không bao giờ nên đọc tin tức',
          'Nên xem video ngắn suốt đêm',
        ], correctIndex: 1, explainVi: '精选两三个高质量专栏阅读反而更有收获.' },
    { id: 'r7-q12', section: 'listening', sourceRef: 'H51111 · Nghe 12', promptVi: 'Nghe câu nói: Kết quả cuộc thi cuối cùng ra sao?', audioHanzi: '虽然我们队在前半场落后了六分，但队员们沉着配合，在最后两分钟成功反超夺冠。', options: [
          'Bị loại ngay từ vòng đầu',
          'Bình tĩnh phối hợp và lội ngược dòng giành chức vô địch',
          'Hòa nhau không phân thắng bại',
          'Bỏ cuộc giữa hiệp hai',
        ], correctIndex: 1, explainVi: '成功反超夺冠 = ngược dòng vượt lên vô địch.' },

    // === READING (12) ===
    { id: 'r7-q13', section: 'reading', sourceRef: 'H51111 · Đọc 1 (Cloze)', promptVi: 'Chọn từ chuẩn điền vào chỗ trống:', passageHanzi: '作为一名出色的主持人，他总能妥善___现场的各种突发状况。', passagePinyin: 'Zuòwéi yì míng chūsè de zhǔchírén, tā zǒng néng tuǒshàn ___ xiànchǎng de gè zhǒng tūfā zhuàngkuàng.', options: ['应付', '逃避', '忽略', '扩大'], correctIndex: 0, explainVi: '妥善应付突发状况 = ứng phó khéo léo tình huống bất ngờ.' },
    { id: 'r7-q14', section: 'reading', sourceRef: 'H51111 · Đọc 2 (Cloze)', promptVi: 'Chọn tính từ thích hợp:', passageHanzi: '经过三个月的系统训练，她的普通话发音变得非常___。', passagePinyin: 'Jīngguò sān gè yuè de xìtǒng xùnliàn, tā de Pǔtōnghuà fāyīn biànde fēicháng ___.', options: ['标准', '粗糙', '陌生', '激烈'], correctIndex: 0, explainVi: '发音标准 = phát âm chuẩn xác.' },
    { id: 'r7-q15', section: 'reading', sourceRef: 'H51111 · Đọc 3 (Cloze)', promptVi: 'Chọn liên từ hợp ngữ cảnh:', passageHanzi: '他做事一贯严谨，___交出去的报告很少出现低级错误。', passagePinyin: 'Tā zuòshì yíguàn yánjǐn, ___ jiāo chūqù de bàogào hěn shǎo chūxiàn dījí cuòwù.', options: ['因此', '否则', '尽管', '难道'], correctIndex: 0, explainVi: '因此 chỉ quan hệ nhân–quả rõ ràng.' },
    { id: 'r7-q16', section: 'reading', sourceRef: 'H51111 · Đọc 4 (Cloze)', promptVi: 'Chọn động từ chuẩn HSK 5:', passageHanzi: '这条新建的跨海大桥大大___了两座城市之间的行驶时间。', passagePinyin: 'Zhè tiáo xīnjiàn de kuàhǎi dàqiáo dàdà ___ le liǎng zuò chéngshì zhījiān de xíngshǐ shíjiān.', options: ['缩短', '延长', '推翻', '浪费'], correctIndex: 0, explainVi: '缩短时间 = rút ngắn thời gian.' },
    { id: 'r7-q17', section: 'reading', sourceRef: 'H51111 · Đọc 5 (Cloze)', promptVi: 'Chọn từ điền đúng:', passageHanzi: '他表面上显得十分平静，内心___充满了激动与期待。', passagePinyin: 'Tā biǎomiàn shàng xiǎnde shífēn píngjìng, nèixīn ___ chōngmǎn le jīdòng yǔ qīdài.', options: ['却', '就', '才', '刚'], correctIndex: 0, explainVi: '却 biểu thị tương phản giữa bên ngoài bình tĩnh và bên trong phấn khích.' },
    { id: 'r7-q18', section: 'reading', sourceRef: 'H51111 · Đọc 6 (Cloze)', promptVi: 'Chọn danh từ phù hợp:', passageHanzi: '诚实守信是商业交往中最宝贵的___之一。', passagePinyin: 'Chéngshí shǒuxìn shì shāngyè jiāowǎng zhōng zuì bǎoguì de ___ zhī yī.', options: ['品质', '障碍', '误会', '借口'], correctIndex: 0, explainVi: '宝贵的品质 = phẩm chất quý giá.' },
    { id: 'r7-q19', section: 'reading', sourceRef: 'H51111 · Đọc 7', promptVi: 'Đọc đoạn ngắn: Quan điểm cốt lõi về sức khỏe giấc ngủ là gì?', passageHanzi: '许多人认为熬夜后周末补觉就能恢复体力，但医学研究表明，打乱生物钟反而会降低白天的专注力和免疫力。', options: [
      'Thức khuya rồi ngủ bù cuối tuần tốt như ngủ đúng giờ',
      'Ngủ bù không xóa hết tác hại; phá vỡ đồng hồ sinh học làm giảm tập trung và miễn dịch',
      'Chỉ cần ngủ 3 tiếng mỗi đêm là đủ',
      'Cuối tuần nên thức suốt đêm',
    ], correctIndex: 1, explainVi: '打乱生物钟反而会降低专注力和免疫力.' },
    { id: 'r7-q20', section: 'reading', sourceRef: 'H51111 · Đọc 8', promptVi: 'Ý chính của câu sau là gì?', passageHanzi: '真正的尊重并非要求别人赞同自己的每一个观点，而是即使意见不同，依然愿意认真听对方说完。', options: [
      'Bắt người khác luôn đồng ý mới là tôn trọng',
      'Tôn trọng là biết lắng nghe trọn vẹn ngay cả khi bất đồng quan điểm',
      'Không nên nêu ý kiến cá nhân',
      'Nên cãi lại ngay khi không đồng tình',
    ], correctIndex: 1, explainVi: '即使意见不同，依然愿意认真听对方说完.' },
    { id: 'r7-q21', section: 'reading', sourceRef: 'H51111 · Đọc 9', promptVi: 'Từ “妥善” trong “妥善处理” nghĩa là gì?', passageHanzi: '双方应该妥善处理这次矛盾。', options: ['Ổn thỏa, chu đáo, hợp tình hợp lý', 'Vội vàng, hấp tấp', 'Bỏ mặc không lo', 'Gây thêm căng thẳng'], correctIndex: 0, explainVi: '妥善 = thỏa đáng, ổn thỏa.' },
    { id: 'r7-q22', section: 'reading', sourceRef: 'H51111 · Đọc 10', promptVi: 'Chọn câu ĐÚNG theo đoạn văn:', passageHanzi: '城市社区开设“共享书房”后，不仅闲置图书重新流动起来，邻居们也多了交流互动的温暖空间。', options: [
      'Phòng đọc chia sẻ làm lãng phí sách cũ',
      'Vừa giúp luân chuyển sách nhàn rỗi vừa tạo không gian gắn kết hàng xóm',
      'Chỉ trẻ em dưới 5 tuổi mới được vào',
      'Thu phí rất đắt mỗi giờ đọc sách',
    ], correctIndex: 1, explainVi: '不仅……也…… nêu 2 lợi ích song song.' },
    { id: 'r7-q23', section: 'reading', sourceRef: 'H51111 · Đọc 11', promptVi: 'Đoạn văn khuyên gì khi gặp thất bại?', passageHanzi: '面对挫折，抱怨只能消耗情绪。真正聪明的人会迅速复盘问题所在，并把它转化为下一阶段的改进方案。', options: [
      'Trách móc hoàn cảnh cho khuây khỏa',
      'Nhanh chóng rút kinh nghiệm và biến lỗi sai thành phương án cải thiện',
      'Giấu nhẹm chuyện thất bại với mọi người',
      'Chờ đợi vận may tự đến',
    ], correctIndex: 1, explainVi: '迅速复盘问题 → 转化为改进方案.' },
    { id: 'r7-q24', section: 'reading', sourceRef: 'H51111 · Đọc 12', promptVi: 'Từ “复盘” trong ngữ cảnh trên nghĩa gần nhất với:', passageHanzi: '比赛结束后教练带着大家一起复盘。', options: ['Rà soát lại diễn biến để rút kinh nghiệm', 'Ăn mừng linh đình', 'Đổi sang môn thể thao khác', 'Quên sạch trận đấu'], correctIndex: 0, explainVi: '复盘 = nhìn lại toàn bộ quá trình để học hỏi cải tiến.' },

    // === WRITING (6) ===
    { id: 'r7-q25', section: 'writing', sourceRef: 'H51111 · Viết 1', promptVi: 'Sắp xếp thành câu hoàn chỉnh:', tokens: ['他', '提前', '了', '完成', '任务'], targetSentence: '他提前完成了任务。', targetPinyin: 'Tā tíqián wánchéng le rènwu.', options: [], correctIndex: 0, explainVi: '主语 + 提前 + 动词 + 了 + 宾语.' },
    { id: 'r7-q26', section: 'writing', sourceRef: 'H51111 · Viết 2', promptVi: 'Sắp xếp câu có giới từ 对:', tokens: ['早睡', '身体', '有', '对', '好处'], targetSentence: '早睡对身体有好处。', targetPinyin: 'Zǎo shuì duì shēntǐ yǒu hǎochu.', options: [], correctIndex: 0, explainVi: 'A 对 B 有好处 = tốt cho B.' },
    { id: 'r7-q27', section: 'writing', sourceRef: 'H51111 · Viết 3', promptVi: 'Sắp xếp câu hoàn chỉnh:', tokens: ['这次', '活动', '取得了', '圆满', '成功'], targetSentence: '这次活动取得了圆满成功。', targetPinyin: 'Zhè cì huódòng qǔdé le yuánmǎn chénggōng.', options: [], correctIndex: 0, explainVi: '取得圆满成功 = đạt thành công tốt đẹp.' },
    { id: 'r7-q28', section: 'writing', sourceRef: 'H51111 · Viết 4', promptVi: 'Sắp xếp câu chữ 把:', tokens: ['把', '他', '关掉了', '离开前', '灯'], targetSentence: '他离开前把灯关掉了。', targetPinyin: 'Tā líkāi qián bǎ dēng guāndiào le.', options: [], correctIndex: 0, explainVi: '他离开前 + 把灯 + 关掉了.' },
    { id: 'r7-q29', section: 'writing', sourceRef: 'H51111 · Viết 5', promptVi: 'Sắp xếp câu nghị luận:', tokens: ['耐心', '是', '解决', '的良方', '难题'], targetSentence: '耐心是解决难题的良方。', targetPinyin: 'Nàixīn shì jiějué nántí de liángfāng.', options: [], correctIndex: 0, explainVi: 'Kiên nhẫn là phương thuốc hay để giải quyết vấn đề khó.' },
    { id: 'r7-q30', section: 'writing', sourceRef: 'H51111 · Viết 6', promptVi: 'Sắp xếp câu chuẩn HSK 5:', tokens: ['我们', '彼此', '应该', '信任', '尊重和'], targetSentence: '我们应该彼此尊重和信任。', targetPinyin: 'Wǒmen yīnggāi bǐcǐ zūnzhòng hé xìnrèn.', options: [], correctIndex: 0, explainVi: '彼此 (lẫn nhau) đứng trước động từ ghép 尊重和信任.' },
  ],
};
