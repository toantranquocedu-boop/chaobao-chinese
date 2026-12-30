export interface CultureKnowledgeItem {
  id: string;
  category: 'culture' | 'idiom';
  emoji: string;
  title: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  summaryVi: string;
  exampleVi: string;
  color: string;
}

export const CULTURE_KNOWLEDGE: CultureKnowledgeItem[] = [
  {
    id: 'cul-tet',
    category: 'culture',
    emoji: '🧧',
    title: 'Tết Nguyên Đán & Bao Lì Xì',
    hanzi: '新年快乐！',
    pinyin: 'Xīnnián kuàilè!',
    meaning: 'Chúc mừng năm mới!',
    summaryVi: 'Dịp Tết người Trung Quốc và Việt Nam đều treo đèn lồng đỏ, dọn nhà đón năm mới và lì xì đỏ chúc các bé hay ăn chóng lớn, học giỏi.',
    exampleVi: 'Khi nhận lì xì bé nói: 谢谢！祝您新年快乐！',
    color: '#ef4444',
  },
  {
    id: 'cul-trungthu',
    category: 'culture',
    emoji: '🥮',
    title: 'Tết Trung Thu & Bánh Trung Thu',
    hanzi: '中秋节快乐！',
    pinyin: 'Zhōngqiūjié kuàilè!',
    meaning: 'Chúc mừng Tết Trung Thu!',
    summaryVi: 'Rằm tháng Tám trăng tròn và sáng nhất, gia đình quây quần ăn bánh Trung thu, ngắm trăng và nghe kể chuyện Hằng Nga.',
    exampleVi: 'Bánh Trung thu trong tiếng Trung là 月饼 (yuèbǐng).',
    color: '#f59e0b',
  },
  {
    id: 'cul-panda',
    category: 'culture',
    emoji: '🐼',
    title: 'Gấu Trúc — Quốc Bảo Trung Hoa',
    hanzi: '大熊猫很可爱！',
    pinyin: 'Dàxióngmāo hěn kě’ài!',
    meaning: 'Gấu trúc lớn rất đáng yêu!',
    summaryVi: 'Gấu trúc lớn sống chủ yếu ở tỉnh Tứ Xuyên, ăn tre trúc mỗi ngày hơn 12 tiếng và được xem là biểu tượng hòa bình, thân thiện.',
    exampleVi: 'Khôi Nguyên thích xem gấu trúc: 我喜欢看大熊猫。',
    color: '#16a34a',
  },
  {
    id: 'cul-wall',
    category: 'culture',
    emoji: '🏯',
    title: 'Vạn Lý Trường Thành',
    hanzi: '不到长城非好汉',
    pinyin: 'Bú dào Chángchéng fēi hǎohàn',
    meaning: 'Chưa đến Trường Thành chưa phải anh hùng!',
    summaryVi: 'Công trình phòng thủ cổ đại dài hơn 20.000 km uốn lượn trên núi cao, là một trong những kỳ quan nổi tiếng nhất thế giới.',
    exampleVi: 'Câu nói cổ vũ tinh thần kiên trì không bỏ cuộc.',
    color: '#7c3aed',
  },
  {
    id: 'idiom-1',
    category: 'idiom',
    emoji: '⚡',
    title: 'Thành ngữ: Bán đồ nhi phế',
    hanzi: '半途而废',
    pinyin: 'Bàntú’érfèi',
    meaning: 'Bỏ cuộc giữa chừng',
    summaryVi: 'Nhắc nhở các bạn nhỏ làm việc gì hay học tiếng Trung cũng phải kiên trì đến cùng, đừng mới đi nửa đường đã dừng lại.',
    exampleVi: 'Trái nghĩa là 坚持到底 (kiên trì đến cùng!).',
    color: '#0284c7',
  },
  {
    id: 'idiom-2',
    category: 'idiom',
    emoji: '🌟',
    title: 'Thành ngữ: Nhất cử lưỡng đắc',
    hanzi: '一举两得',
    pinyin: 'Yìjǔ liǎngdé',
    meaning: 'Một công đôi việc',
    summaryVi: 'Làm một việc mà thu được hai kết quả tốt đẹp cùng lúc — giống như học trên ChaoBao vừa chơi săn thẻ cờ vừa giỏi tiếng Trung!',
    exampleVi: 'Rất dễ dùng trong giao tiếp HSK 3–4.',
    color: '#db2777',
  },
  {
    id: 'idiom-3',
    category: 'idiom',
    emoji: '🐎',
    title: 'Thành ngữ: Mã đáo thành công',
    hanzi: '马到成功',
    pinyin: 'Mǎdào chénggōng',
    meaning: 'Vừa đến đã thành công ngay',
    summaryVi: 'Lời chúc may mắn tuyệt vời khi bạn bè sắp thi cử hoặc bắt đầu một hành trình học tập mới.',
    exampleVi: 'Chúc bé thi HSK tốt: 祝你马到成功！',
    color: '#ea580c',
  },
  {
    id: 'idiom-4',
    category: 'idiom',
    emoji: '📚',
    title: 'Thành ngữ: Ôn cố tri tân',
    hanzi: '温故知新',
    pinyin: 'Wēngù zhīxīn',
    meaning: 'Ôn lại cái cũ để hiểu sâu cái mới',
    summaryVi: 'Câu nói nổi tiếng của Khổng Tử — chính là bí quyết của mục Ôn Tập Flashcard SRS mỗi ngày!',
    exampleVi: 'Ôn bài 5 phút mỗi ngày nhớ từ lâu gấp 5 lần.',
    color: '#4f46e5',
  },
];
