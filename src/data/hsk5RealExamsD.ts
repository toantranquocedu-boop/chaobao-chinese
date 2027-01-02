import type { Hsk5MockExam } from './hsk5MasteryData';

/**
 * 30 brand-new HSK 5 questions modeled on H51220 (Công nghệ, Nghệ thuật, Giao tiếp & Đô thị).
 * 12 Listening + 12 Reading + 6 Writing sentence ordering = 30 Qs (45 min).
 */
export const HSK5_REAL_EXAM_8: Hsk5MockExam = {
  id: 'h5-real-8',
  title: 'Đề thực chiến HSK 5 · Số 8 (Chuẩn H51220 · 30 câu)',
  subtitle: 'Công nghệ, Nghệ thuật & Đô thị · 12 Nghe · 12 Đọc · 6 Viết (45 phút)',
  durationMin: 45,
  xpReward: 320,
  questions: [
    // === LISTENING (12) ===
    { id: 'r8-q1', section: 'listening', sourceRef: 'H51220 · Nghe 1', promptVi: 'Nghe hội thoại: Triển lãm ảnh năm nay có chủ đề gì?', audioHanzi: '今年摄影展的主题是“城市里的微光”，重点展现普通劳动者在清晨和深夜的动人瞬间。', options: ['Cảnh thiên nhiên hoang mạc', 'Những khoảnh khắc lao động bình dị của người dân đô thị', 'Kiến trúc châu Âu cổ đại', 'Các món ăn truyền thống miền Bắc'], correctIndex: 1, explainVi: '展现普通劳动者在清晨和深夜的动人瞬间.' },
    { id: 'r8-q2', section: 'listening', sourceRef: 'H51220 · Nghe 2', promptVi: 'Nghe đoạn ngắn: Hệ thống giao thông thông minh giúp ích ra sao?', audioHanzi: '安装智能红绿灯以后，早晚高峰主干道的通行效率提升了近百分之二十五，拥堵明显缓解。', options: ['Làm tắc đường nặng hơn', 'Tăng hiệu suất lưu thông giờ cao điểm gần 25%', 'Cấm xe buýt hoạt động', 'Tắt toàn bộ đèn tín hiệu'], correctIndex: 1, explainVi: '通行效率提升了近百分之二十五.' },
    { id: 'r8-q3', section: 'listening', sourceRef: 'H51220 · Nghe 3', promptVi: 'Nghe hội thoại: Vì sao người mua hài lòng với chiếc tai nghe mới?', audioHanzi: '价格不算便宜，但降噪效果非常出色，戴着它在地铁里听有声书几乎听不到外界噪音。', options: ['Vì giá siêu rẻ', 'Vì chống ồn cực tốt trên tàu điện ngầm', 'Vì có đèn nhấp nháy nhiều màu', 'Vì kích thước to gấp đôi bình thường'], correctIndex: 1, explainVi: '降噪效果非常出色 = chống ồn xuất sắc.' },
    { id: 'r8-q4', section: 'listening', sourceRef: 'H51220 · Nghe 4', promptVi: 'Nghe đoạn ngắn: Điều gì tạo nên sức hút lâu dài của thư pháp truyền thống?', audioHanzi: '练书法不只是为了把字写漂亮，更是在一笔一画中磨炼心性，让人学会沉下心来专注当下。', options: [
      'Chỉ để thi đấu lấy giải',
      'Rèn luyện tâm tính và sự tập trung tĩnh tại qua từng nét chữ',
      'Vì viết nhanh hơn gõ bàn phím',
      'Chỉ dùng để trang trí nhà cửa',
    ], correctIndex: 1, explainVi: '在一笔一画中磨炼心性.' },
    { id: 'r8-q5', section: 'listening', sourceRef: 'H51220 · Nghe 5', promptVi: 'Nghe hội thoại: Anh ấy định sửa lỗi máy tính bằng cách nào?', audioHanzi: '我先备份好重要资料，再重装一次系统，免得万一操作失误导致文件丢失。', options: ['Xóa hết dữ liệu rồi tắt máy', 'Sao lưu dữ liệu quan trọng trước rồi cài lại hệ điều hành', 'Mua ngay máy tính mới', 'Chờ máy tự hết lỗi'], correctIndex: 1, explainVi: '先备份重要资料，再重装系统.' },
    { id: 'r8-q6', section: 'listening', sourceRef: 'H51220 · Nghe 6', promptVi: 'Nghe đoạn ngắn: Lợi ích bất ngờ của việc trồng cây trên ban công là gì?', audioHanzi: '原本只是想美化阳台，没想到每天浇水观察芽苗生长，竟成了全家下班后最放松的亲子时光。', options: ['Làm tốn quá nhiều diện tích', 'Trở thành khoảng thời gian thư giãn gắn kết gia đình mỗi ngày', 'Không thu hoạch được gì', 'Làm phòng tối hẳn đi'], correctIndex: 1, explainVi: '最放松的亲子时光 = thời gian gắn kết gia đình thư giãn nhất.' },
    { id: 'r8-q7', section: 'listening', sourceRef: 'H51220 · Nghe 7', promptVi: 'Nghe hội thoại: Phim trường phải dời lịch quay do đâu?', audioHanzi: '昨晚突发暴雨把外景场地淹了一半，导演决定先抢拍室内戏份，等放晴后再补拍户外镜头。', options: ['Diễn viên quên lời thoại', 'Mưa lớn ngập phim trường ngoài trời nên quay cảnh trong nhà trước', 'Hết pin máy quay', 'Khán giả phản đối nội dung'], correctIndex: 1, explainVi: '暴雨把外景淹了一半 → 先拍室内戏.' },
    { id: 'r8-q8', section: 'listening', sourceRef: 'H51220 · Nghe 8', promptVi: 'Nghe đoạn ngắn: Thư viện số mang lại thuận lợi nào cho sinh viên?', audioHanzi: '不管身处哪个城市，学生只要登录校园账号，就能随时查阅上万篇中外文学术期刊。', options: [
      'Phải xếp hàng từ 5 giờ sáng',
      'Tra cứu hàng vạn bài báo học thuật mọi lúc mọi nơi bằng tài khoản trường',
      'Chỉ mở cửa ngày chủ nhật',
      'Chỉ có sách tranh thiếu nhi',
    ], correctIndex: 1, explainVi: '随时查阅上万篇学术期刊.' },
    { id: 'r8-q9', section: 'listening', sourceRef: 'H51220 · Nghe 9', promptVi: 'Nghe câu nói: Người quản lý khuyên đội thiết kế điều gì?', audioHanzi: '好设计从来不是功能堆砌，而是去掉多余步骤，让第一次使用的用户也能一眼看懂怎么操作。', options: [
      'Nhồi nhét thật nhiều nút bấm cho chuyên nghiệp',
      'Loại bỏ bước thừa để người dùng mới nhìn là hiểu ngay',
      'Ẩn hết hướng dẫn sử dụng',
      'Sao chép y nguyên giao diện đối thủ',
    ], correctIndex: 1, explainVi: '去掉多余步骤 → 一眼看懂怎么操作.' },
    { id: 'r8-q10', section: 'listening', sourceRef: 'H51220 · Nghe 10', promptVi: 'Nghe hội thoại: Vì sao quán trà chiều đó phải đặt bàn trước?', audioHanzi: '那家茶室每天只接待八桌客人，讲究安静惬意的体验，临时去几乎不可能有空位。', options: ['Vì không có bàn ghế', 'Vì mỗi ngày chỉ nhận 8 bàn để giữ không gian yên tĩnh', 'Vì quán mở cửa 24/24', 'Vì quán đang sửa chữa'], correctIndex: 1, explainVi: '每天只接待八桌客人.' },
    { id: 'r8-q11', section: 'listening', sourceRef: 'H51220 · Nghe 11', promptVi: 'Nghe đoạn ngắn: Công nghệ in 3D đang được dùng ở đâu trong ví dụ này?', audioHanzi: '借助三维打印技术，建筑师不仅能迅速做出精致比例模型，还能大幅减少材料浪费。', options: ['Nấu ăn tại nhà hàng', 'Tạo mô hình kiến trúc nhanh chóng và giảm lãng phí vật liệu', 'Vẽ tranh sơn dầu', 'Dịch ngôn ngữ cổ'], correctIndex: 1, explainVi: '迅速做出模型 + 大幅减少材料浪费.' },
    { id: 'r8-q12', section: 'listening', sourceRef: 'H51220 · Nghe 12', promptVi: 'Nghe hội thoại: Ông nội thích gì nhất khi đi công viên buổi sáng?', audioHanzi: '打完太极以后和老友下两盘象棋，聊聊家常，比闷在家里看电视舒服多了。', options: ['Ở nhà xem ti vi một mình', 'Tập thái cực rồi đánh cờ tướng và trò chuyện cùng bạn già', 'Đi mua sắm ở siêu thị', 'Lái xe đi xa'], correctIndex: 1, explainVi: '打太极 + 下象棋 + 聊家常.' },

    // === READING (12) ===
    { id: 'r8-q13', section: 'reading', sourceRef: 'H51220 · Đọc 1 (Cloze)', promptVi: 'Chọn từ chính xác điền vào chỗ trống:', passageHanzi: '设计师巧妙地___了光线与阴影，使展厅显得极具层次感。', passagePinyin: 'Shèjìshī qiǎomiào de ___ le guāngxiàn yǔ yīnyǐng, shǐ zhǎntīng xiǎnde jí jù céngcìgǎn.', options: ['运用', '浪费', '拒绝', '撤销'], correctIndex: 0, explainVi: '巧妙地运用 = vận dụng khéo léo.' },
    { id: 'r8-q14', section: 'reading', sourceRef: 'H51220 · Đọc 2 (Cloze)', promptVi: 'Chọn danh từ thích hợp:', passageHanzi: '保护个人隐私和信息安全，已成为数字时代不容忽视的___。', passagePinyin: 'Bǎohù gèrén yǐnsī hé xìnxī ānquán, yǐ chéngwéi shùzì shídài bù róng hūshì de ___.', options: ['课题', '礼物', '天气', '风景'], correctIndex: 0, explainVi: '不容忽视的课题 = đề tài / vấn đề không thể xem nhẹ.' },
    { id: 'r8-q15', section: 'reading', sourceRef: 'H51220 · Đọc 3 (Cloze)', promptVi: 'Chọn tính từ chuẩn ngữ cảnh:', passageHanzi: '这座新建的图书馆造型十分___，吸引了众多市民前来打卡。', passagePinyin: 'Zhè zuò xīnjiàn de túshūguǎn zàoxíng shífēn ___, xīyǐn le zhòngduō shìmín qiánlái dǎkǎ.', options: ['独特', '普通', '陈旧', '简陋'], correctIndex: 0, explainVi: '造型独特 = kiểu dáng độc đáo.' },
    { id: 'r8-q16', section: 'reading', sourceRef: 'H51220 · Đọc 4 (Cloze)', promptVi: 'Chọn động từ phù hợp:', passageHanzi: '团队经过数轮测试，终于成功___了这个困扰已久的技术瓶颈。', passagePinyin: 'Tuánduì jīngguò shù lún cèshì, zhōngyú chénggōng ___ le zhège kùnrǎo yǐjiǔ de jìshù píngjǐng.', options: ['突破', '延长', '制造', '保留'], correctIndex: 0, explainVi: '突破瓶颈 = phá vỡ nút thắt kỹ thuật.' },
    { id: 'r8-q17', section: 'reading', sourceRef: 'H51220 · Đọc 5 (Cloze)', promptVi: 'Chọn liên từ hợp lý:', passageHanzi: '___他没有受过专业绘画训练，作品却充满了真挚的情感。', passagePinyin: '___ tā méiyǒu shòu guo zhuānyè huìhuà xùnliàn, zuòpǐn què chōngmǎn le zhēnzhì de qínggǎn.', options: ['尽管', '因此', '只要', '于是'], correctIndex: 0, explainVi: 'Cặp tương phản “尽管……却……” (mặc dù… nhưng vẫn…).' },
    { id: 'r8-q18', section: 'reading', sourceRef: 'H51220 · Đọc 6 (Cloze)', promptVi: 'Chọn từ điền đúng:', passageHanzi: '随着高铁网络日益完善，跨城通勤正___变为现实。', passagePinyin: 'Suízhe gāotiě wǎngluò rìyì wánshàn, kuàchéng tōngqín zhèng ___ biànwéi xiànshí.', options: ['逐渐', '偶然', '立刻', '永远'], correctIndex: 0, explainVi: '逐渐变为现实 = dần dần trở thành hiện thực.' },
    { id: 'r8-q19', section: 'reading', sourceRef: 'H51220 · Đọc 7', promptVi: 'Đọc đoạn ngắn: Vì sao tác giả ủng hộ thành phố xanh nhiều công viên?', passageHanzi: '研究表明，居住地步行十分钟范围内若有绿地公园，居民不仅户外活动频率提高，整体幸福感也显著增强。', options: [
      'Công viên làm giảm hoạt động thể chất',
      'Gần công viên trong 10 phút đi bộ giúp tăng vận động và hạnh phúc',
      'Không ai thích đi bộ ở công viên',
      'Chỉ người già mới cần cây xanh',
    ], correctIndex: 1, explainVi: '户外活动频率提高 + 整体幸福感显著增强.' },
    { id: 'r8-q20', section: 'reading', sourceRef: 'H51220 · Đọc 8', promptVi: 'Thông điệp chính về “sáng tạo” là gì?', passageHanzi: '创新并非凭空想象，往往来自对日常细微痛点的敏锐观察，以及一次次大胆试错后的不断迭代。', options: [
      'Sáng tạo hoàn toàn nhờ mơ mộng ngẫu nhiên',
      'Sáng tạo đến từ quan sát kỹ vấn đề đời thường và thử nghiệm cải tiến liên tục',
      'Chỉ thiên tài mới sáng tạo được',
      'Không bao giờ được phép sai khi thử nghiệm',
    ], correctIndex: 1, explainVi: '敏锐观察 + 大胆试错后不断迭代.' },
    { id: 'r8-q21', section: 'reading', sourceRef: 'H51220 · Đọc 9', promptVi: 'Từ “堆砌” mang sắc thái gì trong “功能堆砌”?', passageHanzi: '好软件绝不是复杂功能的简单堆砌。', options: ['Nhồi nhét chồng chất thiếu chọn lọc', 'Sắp xếp tinh gọn thông minh', 'Cắt giảm hết tính năng', 'Hoàn toàn miễn phí'], correctIndex: 0, explainVi: '堆砌 = chồng đống, nhồi nhét không hợp lý.' },
    { id: 'r8-q22', section: 'reading', sourceRef: 'H51220 · Đọc 10', promptVi: 'Theo đoạn văn, cách bảo vệ mắt khi học trực tuyến là:', passageHanzi: '牢记“20-20-20”原则：每看屏幕二十分钟，就抬头眺望二十英尺外至少二十秒钟，可有效缓解眼疲劳。', options: [
      'Xem màn hình sát mắt liên tục',
      'Cứ 20 phút nhìn màn hình lại nhìn xa 20 feet trong 20 giây',
      'Tắt toàn bộ đèn phòng khi học',
      'Chớp mắt càng ít càng tốt',
    ], correctIndex: 1, explainVi: 'Quy tắc 20-20-20 chuẩn bảo vệ thị lực.' },
    { id: 'r8-q23', section: 'reading', sourceRef: 'H51220 · Đọc 11', promptVi: 'Đoạn văn nói gì về mối quan hệ giữa sách giấy và sách điện tử?', passageHanzi: '电子书胜在便携和检索迅速，纸质书则带来沉浸翻阅的触感。两者并非你死我活，完全可以各取所长。', options: [
      'Sách điện tử sẽ xóa sổ hoàn toàn sách giấy',
      'Mỗi loại có thế mạnh riêng và bổ trợ hài hòa cho nhau',
      'Sách giấy không thể đọc buổi tối',
      'Không nên dùng sách điện tử',
    ], correctIndex: 1, explainVi: '并非你死我活，完全可以各取所长.' },
    { id: 'r8-q24', section: 'reading', sourceRef: 'H51220 · Đọc 12', promptVi: 'Câu “机会总是留给有准备的人” đồng nghĩa với ý nào?', passageHanzi: '只有平日打牢基础，机遇降临时才能稳稳抓住。', options: [
      'Chuẩn bị kỹ hằng ngày mới nắm bắt chắc được cơ hội khi đến',
      'Không cần chuẩn bị cũng tự thành công',
      'Cơ hội không bao giờ xuất hiện',
      'Chỉ dựa vào may mắn là đủ',
    ], correctIndex: 0, explainVi: '平日打牢基础 → 稳稳抓住机遇.' },

    // === WRITING (6) ===
    { id: 'r8-q25', section: 'writing', sourceRef: 'H51220 · Viết 1', promptVi: 'Sắp xếp thành câu hoàn chỉnh:', tokens: ['科技', '改变了', '深刻地', '生活方式', '我们的'], targetSentence: '科技深刻地改变了我们的生活方式。', targetPinyin: 'Kējì shēnkè de gǎibiàn le wǒmen de shēnghuó fāngshì.', options: [], correctIndex: 0, explainVi: '主语 (科技) + 深刻地 + 改变了 + 我们的生活方式.' },
    { id: 'r8-q26', section: 'writing', sourceRef: 'H51220 · Viết 2', promptVi: 'Sắp xếp câu bị động chuẩn:', tokens: ['照片', '保存在', '了', '云端', '这些'], targetSentence: '这些照片保存在了云端。', targetPinyin: 'Zhèxiē zhàopiàn bǎocún zài le yúnduān.', options: [], correctIndex: 0, explainVi: '保存在了云端 = đã được lưu trữ trên đám mây.' },
    { id: 'r8-q27', section: 'writing', sourceRef: 'H51220 · Viết 3', promptVi: 'Sắp xếp câu với 不仅…还…:', tokens: ['艺术', '不仅', '美感', '带来', '还能启发思考'], targetSentence: '艺术不仅带来美感还能启发思考。', targetPinyin: 'Yìshù bùjǐn dàilái měigǎn hái néng qǐfā sīkǎo.', options: [], correctIndex: 0, explainVi: '不仅…还… nối 2 lợi ích tăng tiến.' },
    { id: 'r8-q28', section: 'writing', sourceRef: 'H51220 · Viết 4', promptVi: 'Sắp xếp câu hoàn chỉnh:', tokens: ['这座', '城市', '充满', '现代', '活力'], targetSentence: '这座现代城市充满活力。', targetPinyin: 'Zhè zuò xiàndài chéngshì chōngmǎn huólì.', options: [], correctIndex: 0, explainVi: '这座现代城市 + 充满活力 (tràn đầy sức sống).' },
    { id: 'r8-q29', section: 'writing', sourceRef: 'H51220 · Viết 5', promptVi: 'Sắp xếp câu chữ 把:', tokens: ['把', '妈妈', '整理得', '阳台', '非常整洁'], targetSentence: '妈妈把阳台整理得非常整洁。', targetPinyin: 'Māma bǎ yángtái zhěnglǐ de fēicháng zhěngjié.', options: [], correctIndex: 0, explainVi: '妈妈 + 把 + 阳台 + 整理得 + 非常整洁.' },
    { id: 'r8-q30', section: 'writing', sourceRef: 'H51220 · Viết 6', promptVi: 'Sắp xếp câu chuẩn HSK 5:', tokens: ['学习', '需要', '终身', '保持好奇心'], targetSentence: '终身学习需要保持好奇心。', targetPinyin: 'Zhōngshēn xuéxí xūyào bǎochí hàoqíxīn.', options: [], correctIndex: 0, explainVi: '终身学习 (học tập suốt đời) + 需要 + 保持好奇心.' },
  ],
};
