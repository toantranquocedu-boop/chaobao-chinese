/**
 * Per-station Lesson Studio & Bonus Mini-Game Content for all 15 Du Hoa Ký stops.
 * Every stop carries 3 HSK tiers (beginner HSK 1–2, intermediate HSK 3–4, advanced HSK 5) with:
 * - 5 city-themed vocabulary items (Hanzi, tone-marked Pinyin, Vietnamese meaning, short usage note)
 * - 2-line realistic travel dialogue at that stop
 * - 1 concise cultural / communication tip
 * - 1 alternating arcade bonus mode ('speed-link' | 'ticket-builder') + always-on 'listen-catch'
 */

import type { DuHoaKyTier } from './duHoaKyData';

export type StationBonusMode = 'speed-link' | 'ticket-builder';

export interface StationVocabItem {
  hanzi: string;
  pinyin: string;
  meaning: string;
  noteVi: string;
}

export interface StationDialogueLine {
  speaker: string;
  zh: string;
  pinyin: string;
  vi: string;
}

export interface StationTicketPhrase {
  zh: string;
  pinyin: string;
  vi: string;
  tokens: string[];
}

export interface StationLessonContent {
  titleVi: string;
  tipVi: string;
  vocab: StationVocabItem[];
  dialogue: StationDialogueLine[];
  ticketPhrases: StationTicketPhrase[];
}

export type StationLessonsMap = Record<string, Record<DuHoaKyTier, StationLessonContent>>;

export const STATION_BONUS_MODE: Record<string, StationBonusMode> = {
  'dhk-dongxing': 'ticket-builder',
  'dhk-nanning': 'speed-link',
  'dhk-guilin': 'ticket-builder',
  'dhk-guangzhou': 'speed-link',
  'dhk-hangzhou': 'ticket-builder',
  'dhk-shanghai': 'speed-link',
  'dhk-beijing': 'ticket-builder',
  'dhk-xian': 'speed-link',
  'dhk-chengdu': 'ticket-builder',
  'dhk-laocai': 'speed-link',
  'dhk-kunming': 'speed-link',
  'dhk-lijiang': 'ticket-builder',
  'dhk-chongqing': 'speed-link',
  'dhk-harbin': 'ticket-builder',
  'dhk-dunhuang': 'speed-link',
};

export function getStationBonusMode(stationId: string): StationBonusMode {
  return STATION_BONUS_MODE[stationId] ?? 'speed-link';
}

export const DUHOAKY_STATION_LESSONS: StationLessonsMap = {
  /* ==================== 1. ĐÔNG HƯNG (东兴) ==================== */
  'dhk-dongxing': {
    beginner: {
      titleVi: 'Làm thủ tục qua cửa khẩu',
      tipVi: 'Khi đưa hộ chiếu cho hải quan, nói “您好” (nín hǎo) và “谢谢” (xièxie) để thật lịch sự.',
      vocab: [
        { hanzi: '护照', pinyin: 'hùzhào', meaning: 'Hộ chiếu', noteVi: 'Giấy tờ bắt buộc khi xuất cảnh' },
        { hanzi: '口岸', pinyin: 'kǒu’àn', meaning: 'Cửa khẩu', noteVi: 'Cửa khẩu Móng Cái – Đông Hưng' },
        { hanzi: '火车', pinyin: 'huǒchē', meaning: 'Tàu hỏa', noteVi: 'Phương tiện xuyên hành trình' },
        { hanzi: '车票', pinyin: 'chēpiào', meaning: 'Vé tàu', noteVi: 'Cầm sẵn trước khi qua cổng soát' },
        { hanzi: '您好', pinyin: 'nín hǎo', meaning: 'Chào ngài', noteVi: 'Cách chào trang trọng' },
      ],
      dialogue: [
        { speaker: 'Nhân viên', zh: '您好，请出示护照。', pinyin: 'Nín hǎo, qǐng chūshì hùzhào.', vi: 'Chào bạn, vui lòng xuất trình hộ chiếu.' },
        { speaker: 'Du khách', zh: '给您，这是我的护照。', pinyin: 'Gěi nín, zhè shì wǒ de hùzhào.', vi: 'Gửi ngài, đây là hộ chiếu của tôi.' },
      ],
      ticketPhrases: [
        { zh: '这是我的护照', pinyin: 'Zhè shì wǒ de hùzhào.', vi: 'Đây là hộ chiếu của tôi.', tokens: ['这是', '我的', '护照'] },
        { zh: '我要去东兴站', pinyin: 'Wǒ yào qù Dōngxīng zhàn.', vi: 'Tôi muốn đến ga Đông Hưng.', tokens: ['我要', '去', '东兴站'] },
        { zh: '请给我一张票', pinyin: 'Qǐng gěi wǒ yì zhāng piào.', vi: 'Xin cho tôi một tấm vé.', tokens: ['请', '给我', '一张票'] },
      ],
    },
    intermediate: {
      titleVi: 'Kiểm tra hành lý và nhập cảnh',
      tipVi: 'Cấu trúc “请把 + vật + 放…” dùng rất nhiều ở cổng an ninh sân bay và nhà ga.',
      vocab: [
        { hanzi: '签证', pinyin: 'qiānzhèng', meaning: 'Thị thực (visa)', noteVi: 'Dán bên trong hộ chiếu' },
        { hanzi: '行李', pinyin: 'xíngli', meaning: 'Hành lý', noteVi: 'Qua máy soi chiếu an ninh' },
        { hanzi: '安检', pinyin: 'ānjiǎn', meaning: 'Kiểm tra an ninh', noteVi: 'Trước khi vào phòng chờ' },
        { hanzi: '海关', pinyin: 'hǎiguān', meaning: 'Hải quan', noteVi: 'Khu vực làm thủ tục biên giới' },
        { hanzi: '通关', pinyin: 'tōngguān', meaning: 'Thông quan', noteVi: 'Hoàn tất xuất nhập cảnh' },
      ],
      dialogue: [
        { speaker: 'Nhân viên', zh: '请把行李放在安检带上。', pinyin: 'Qǐng bǎ xíngli fàng zài ānjiǎn dài shàng.', vi: 'Vui lòng đặt hành lý lên băng chuyền an ninh.' },
        { speaker: 'Du khách', zh: '好的，我的签证也准备好了。', pinyin: 'Hǎo de, wǒ de qiānzhèng yě zhǔnbèi hǎo le.', vi: 'Vâng, thị thực của tôi cũng chuẩn bị xong rồi.' },
      ],
      ticketPhrases: [
        { zh: '我的签证准备好了', pinyin: 'Wǒ de qiānzhèng zhǔnbèi hǎo le.', vi: 'Thị thực của tôi chuẩn bị xong rồi.', tokens: ['我的', '签证', '准备', '好了'] },
        { zh: '请把行李放这里', pinyin: 'Qǐng bǎ xíngli fàng zhèlǐ.', vi: 'Vui lòng đặt hành lý ở đây.', tokens: ['请把', '行李', '放', '这里'] },
        { zh: '通关手续非常顺利', pinyin: 'Tōngguān shǒuxù fēicháng shùnlì.', vi: 'Thủ tục thông quan rất suôn sẻ.', tokens: ['通关', '手续', '非常', '顺利'] },
      ],
    },
    advanced: {
      titleVi: 'Thương mại biên mậu Đông Hưng',
      tipVi: 'Ở cấp HSK 5, phân biệt “出境” (xuất cảnh) và “入境” (nhập cảnh) khi đọc bảng chỉ dẫn song ngữ.',
      vocab: [
        { hanzi: '边贸', pinyin: 'biānmào', meaning: 'Thương mại biên mậu', noteVi: 'Đặc trưng kinh tế cửa khẩu' },
        { hanzi: '申报', pinyin: 'shēnbào', meaning: 'Khai báo', noteVi: 'Khai báo hàng hóa hoặc hải quan' },
        { hanzi: '出境', pinyin: 'chūjìng', meaning: 'Xuất cảnh', noteVi: 'Rời khỏi một quốc gia' },
        { hanzi: '核验', pinyin: 'héyàn', meaning: 'Đối chiếu, kiểm tra', noteVi: 'Kiểm tra thông tin giấy tờ' },
        { hanzi: '启程', pinyin: 'qǐchéng', meaning: 'Khởi hành', noteVi: 'Bắt đầu chuyến đi xa' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '完成出境核验后，我们就可以启程。', pinyin: 'Wánchéng chūjìng héyàn hòu, wǒmen jiù kěyǐ qǐchéng.', vi: 'Sau khi hoàn tất kiểm tra xuất cảnh, chúng ta có thể khởi hành.' },
        { speaker: 'Du khách', zh: '请问随身物品需要提前申报吗？', pinyin: 'Qǐngwèn suíshēn wùpǐn xūyào tíqián shēnbào ma?', vi: 'Xin hỏi vật dụng mang theo có cần khai báo trước không?' },
      ],
      ticketPhrases: [
        { zh: '完成核验就准备启程', pinyin: 'Wánchéng héyàn jiù zhǔnbèi qǐchéng.', vi: 'Hoàn tất kiểm tra thì chuẩn bị khởi hành.', tokens: ['完成', '核验', '就准备', '启程'] },
        { zh: '边贸市场热闹非常', pinyin: 'Biānmào shìchǎng rènào fēicháng.', vi: 'Chợ biên mậu vô cùng nhộn nhịp.', tokens: ['边贸', '市场', '热闹', '非常'] },
        { zh: '随身物品请主动申报', pinyin: 'Suíshēn wùpǐn qǐng zhǔdòng shēnbào.', vi: 'Vật dụng mang theo vui lòng chủ động khai báo.', tokens: ['随身', '物品', '请主动', '申报'] },
      ],
    },
  },

  /* ==================== 2. NAM NINH (南宁) ==================== */
  'dhk-nanning': {
    beginner: {
      titleVi: 'Thành phố Xanh và chỉ đường',
      tipVi: 'Dùng “请问…怎么走？” (qǐngwèn… zěnme zǒu?) để hỏi đường tới công viên hoặc bến xe.',
      vocab: [
        { hanzi: '绿城', pinyin: 'Lǜchéng', meaning: 'Thành phố Xanh', noteVi: 'Biệt danh của Nam Ninh' },
        { hanzi: '公园', pinyin: 'gōngyuán', meaning: 'Công viên', noteVi: 'Nhiều cây xanh quanh năm' },
        { hanzi: '地铁', pinyin: 'dìtiě', meaning: 'Tàu điện ngầm', noteVi: 'Đi lại nhanh trong phố' },
        { hanzi: '前面', pinyin: 'qiánmiàn', meaning: 'Phía trước', noteVi: 'Từ chỉ phương hướng cơ bản' },
        { hanzi: '旁边', pinyin: 'pángbiān', meaning: 'Bên cạnh', noteVi: 'Xác định vị trí dễ nhớ' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '请问地铁站在哪里？', pinyin: 'Qǐngwèn dìtiězhàn zài nǎlǐ?', vi: 'Xin hỏi ga tàu điện ngầm ở đâu?' },
        { speaker: 'Người dân', zh: '就在前面公园旁边。', pinyin: 'Jiù zài qiánmiàn gōngyuán pángbiān.', vi: 'Ngay bên cạnh công viên phía trước.' },
      ],
      ticketPhrases: [
        { zh: '地铁站在公园旁边', pinyin: 'Dìtiězhàn zài gōngyuán pángbiān.', vi: 'Ga tàu điện ở cạnh công viên.', tokens: ['地铁站', '在', '公园', '旁边'] },
        { zh: '南宁被称为绿城', pinyin: 'Nánníng bèi chēngwéi Lǜchéng.', vi: 'Nam Ninh được gọi là Thành phố Xanh.', tokens: ['南宁', '被称为', '绿城'] },
      ],
    },
    intermediate: {
      titleVi: 'Đổi tuyến và ăn khuya chợ đêm',
      tipVi: 'Từ “换乘” (huànchéng) nghĩa là đổi tuyến tàu — nhớ nhìn bảng chữ này tại ga trung chuyển!',
      vocab: [
        { hanzi: '换乘', pinyin: 'huànchéng', meaning: 'Đổi tuyến tàu', noteVi: 'Chuyển từ tuyến 1 sang tuyến 2' },
        { hanzi: '夜市', pinyin: 'yèshì', meaning: 'Chợ đêm', noteVi: 'Thiên đường ẩm thực Nam Ninh' },
        { hanzi: '老友粉', pinyin: 'lǎoyǒufěn', meaning: 'Phở Lão Hữu', noteVi: 'Món mì chua cay nổi tiếng' },
        { hanzi: '凉爽', pinyin: 'liángshuǎng', meaning: 'Mát mẻ', noteVi: 'Thời tiết dễ chịu buổi tối' },
        { hanzi: '热闹', pinyin: 'rènào', meaning: 'Nhộn nhịp', noteVi: 'Không khí phố đêm đông vui' },
      ],
      dialogue: [
        { speaker: 'Bạn đồng hành', zh: '晚上我们坐地铁去夜市吧。', pinyin: 'Wǎnshang wǒmen zuò dìtiě qù yèshì ba.', vi: 'Tối nay tụi mình đi tàu điện đến chợ đêm nhé.' },
        { speaker: 'Du khách', zh: '好呀，听说那里老友粉特别香！', pinyin: 'Hǎo ya, tīngshuō nàlǐ lǎoyǒufěn tèbié xiāng!', vi: 'Hay quá, nghe nói phở Lão Hữu ở đó rất thơm ngon!' },
      ],
      ticketPhrases: [
        { zh: '晚上坐地铁去夜市', pinyin: 'Wǎnshang zuò dìtiě qù yèshì.', vi: 'Buổi tối đi tàu điện đến chợ đêm.', tokens: ['晚上', '坐地铁', '去夜市'] },
        { zh: '这里老友粉真好吃', pinyin: 'Zhèlǐ lǎoyǒufěn zhēn hǎochī.', vi: 'Phở Lão Hữu ở đây ngon thật.', tokens: ['这里', '老友粉', '真好吃'] },
      ],
    },
    advanced: {
      titleVi: 'Kết nối ASEAN và đô thị sinh thái',
      tipVi: 'Tính từ “宜居” (yíjū — đáng sống) thường xuất hiện trong bài giới thiệu thành phố hiện đại HSK 5.',
      vocab: [
        { hanzi: '博览会', pinyin: 'bólǎnhuì', meaning: 'Hội chợ triển lãm', noteVi: 'Hội chợ Trung Quốc – ASEAN' },
        { hanzi: '枢纽', pinyin: 'shūniǔ', meaning: 'Đầu mối giao thông', noteVi: 'Điểm kết nối quan trọng' },
        { hanzi: '宜居', pinyin: 'yíjū', meaning: 'Đáng sống', noteVi: 'Môi trường xanh sạch thuận tiện' },
        { hanzi: '繁荣', pinyin: 'fánróng', meaning: 'Thịnh vượng', noteVi: 'Phát triển sôi động' },
        { hanzi: '交融', pinyin: 'jiāoróng', meaning: 'Giao thoa, hòa quyện', noteVi: 'Giao thoa văn hóa vùng biên' },
      ],
      dialogue: [
        { speaker: 'Chuyên viên', zh: '南宁是中国与东盟文化交融的枢纽。', pinyin: 'Nánníng shì Zhōngguó yǔ Dōngméng wénhuà jiāoróng de shūniǔ.', vi: 'Nam Ninh là đầu mối giao thoa văn hóa giữa Trung Quốc và ASEAN.' },
        { speaker: 'Du khách', zh: '城市绿化做得好，确实非常宜居。', pinyin: 'Chéngshì lǜhuà zuò de hǎo, quèshí fēicháng yíjū.', vi: 'Đô thị phủ xanh tốt quá, quả thật rất đáng sống.' },
      ],
      ticketPhrases: [
        { zh: '绿色城市非常宜居', pinyin: 'Lǜsè chéngshì fēicháng yíjū.', vi: 'Thành phố xanh rất đáng sống.', tokens: ['绿色', '城市', '非常', '宜居'] },
        { zh: '多元文化在此交融', pinyin: 'Duōyuán wénhuà zài cǐ jiāoróng.', vi: 'Văn hóa đa dạng giao thoa tại đây.', tokens: ['多元', '文化', '在此', '交融'] },
      ],
    },
  },

  /* ==================== 3. QUẾ LÂM (桂林) ==================== */
  'dhk-guilin': {
    beginner: {
      titleVi: 'Ngắm sông núi Quế Lâm',
      tipVi: 'Cẩn thận 4 thanh điệu của chữ “mā / má / mǎ / mà” — đọc đúng thanh giúp người nghe hiểu ngay!',
      vocab: [
        { hanzi: '风景', pinyin: 'fēngjǐng', meaning: 'Phong cảnh', noteVi: 'Sơn thủy hữu tình' },
        { hanzi: '小船', pinyin: 'xiǎochuán', meaning: 'Con thuyền nhỏ', noteVi: 'Bè trúc xuôi dòng sông Ly' },
        { hanzi: '高山', pinyin: 'gāoshān', meaning: 'Núi cao', noteVi: 'Các đỉnh đá vôi trùng điệp' },
        { hanzi: '河流', pinyin: 'héliú', meaning: 'Dòng sông', noteVi: 'Nước sông trong vắt' },
        { hanzi: '拍照', pinyin: 'pāizhào', meaning: 'Chụp ảnh', noteVi: 'Lưu giữ kỷ niệm đẹp' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '这里的高山和小船真美！', pinyin: 'Zhèlǐ de gāoshān hé xiǎochuán zhēn měi!', vi: 'Núi cao và thuyền nhỏ ở đây đẹp thật!' },
        { speaker: 'Chủ thuyền', zh: '我帮你拍一张照片吧。', pinyin: 'Wǒ bāng nǐ pāi yì zhāng zhàopiàn ba.', vi: 'Tôi giúp bạn chụp một tấm ảnh nhé.' },
      ],
      ticketPhrases: [
        { zh: '这里风景非常漂亮', pinyin: 'Zhèlǐ fēngjǐng fēicháng piàoliang.', vi: 'Phong cảnh ở đây vô cùng đẹp.', tokens: ['这里', '风景', '非常', '漂亮'] },
        { zh: '我们坐船去看山', pinyin: 'Wǒmen zuò chuán qù kàn shān.', vi: 'Chúng tôi đi thuyền ngắm núi.', tokens: ['我们', '坐船', '去看山'] },
        { zh: '我想拍一张照片', pinyin: 'Wǒ xiǎng pāi yì zhāng zhàopiàn.', vi: 'Tôi muốn chụp một tấm ảnh.', tokens: ['我想', '拍一张', '照片'] },
      ],
    },
    intermediate: {
      titleVi: 'Thả bè trúc trên sông Ly',
      tipVi: 'Câu thành ngữ nổi tiếng “桂林山水甲天下” nghĩa là non nước Quế Lâm đẹp nhất thiên hạ.',
      vocab: [
        { hanzi: '竹筏', pinyin: 'zhúfá', meaning: 'Bè trúc', noteVi: 'Trải nghiệm ngắm cảnh sông Ly' },
        { hanzi: '倒影', pinyin: 'dàoyǐng', meaning: 'Bóng phản chiếu', noteVi: 'Núi soi bóng xuống mặt sông' },
        { hanzi: '清澈', pinyin: 'qīngchè', meaning: 'Trong vắt', noteVi: 'Nhìn thấy tận đáy nước' },
        { hanzi: '山峰', pinyin: 'shānfēng', meaning: 'Đỉnh núi', noteVi: 'Hình dáng độc đáo kỳ vĩ' },
        { hanzi: '山水', pinyin: 'shānshuǐ', meaning: 'Non nước', noteVi: 'Cảnh thiên nhiên sơn thủy' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '河水很清澈，能看到山峰的倒影。', pinyin: 'Héshuǐ hěn qīngchè, néng kàn dào shānfēng de dàoyǐng.', vi: 'Nước sông rất trong, có thể thấy bóng đỉnh núi.' },
        { speaker: 'Du khách', zh: '坐竹筏漂流真是太放松了！', pinyin: 'Zuò zhúfá piāoliú zhēn shì tài fàngsōng le!', vi: 'Ngồi bè trúc trôi sông thật sự quá thư giãn!' },
      ],
      ticketPhrases: [
        { zh: '坐竹筏看山峰倒影', pinyin: 'Zuò zhúfá kàn shānfēng dàoyǐng.', vi: 'Ngồi bè trúc ngắm bóng núi.', tokens: ['坐竹筏', '看', '山峰', '倒影'] },
        { zh: '桂林山水甲天下', pinyin: 'Guìlín shānshuǐ jiǎ tiānxià.', vi: 'Non nước Quế Lâm đẹp nhất thiên hạ.', tokens: ['桂林', '山水', '甲天下'] },
        { zh: '河水清澈见底', pinyin: 'Héshuǐ qīngchè jiàndǐ.', vi: 'Nước sông trong suốt tận đáy.', tokens: ['河水', '清澈', '见底'] },
      ],
    },
    advanced: {
      titleVi: 'Thi ca và vẻ đẹp thủy mặc',
      tipVi: 'Từ “如诗如画” (đẹp như thơ như họa) dùng cực hay khi miêu tả thiên nhiên trong bài văn HSK 5.',
      vocab: [
        { hanzi: '如诗如画', pinyin: 'rú shī rú huà', meaning: 'Như thơ như họa', noteVi: 'Thành ngữ miêu tả cảnh đẹp' },
        { hanzi: '烟雨', pinyin: 'yānyǔ', meaning: 'Mưa phùn sương khói', noteVi: 'Vẻ đẹp huyền ảo sông Ly' },
        { hanzi: '地貌', pinyin: 'dìmào', meaning: 'Địa mạo', noteVi: 'Địa hình núi đá vôi Karst' },
        { hanzi: '墨画', pinyin: 'mòhuà', meaning: 'Tranh thủy mặc', noteVi: 'Sắc xanh xám nhẹ nhàng' },
        { hanzi: '惊叹', pinyin: 'jīngtàn', meaning: 'Kinh ngạc, trầm trồ', noteVi: 'Cảm thán trước thiên nhiên' },
      ],
      dialogue: [
        { speaker: 'Nhiếp ảnh gia', zh: '清晨烟雨中的漓江宛如一幅水墨画。', pinyin: 'Qīngchén yānyǔ zhōng de Líjiāng wǎnrú yì fú shuǐmòhuà.', vi: 'Sông Ly trong sương mưa sớm mai tựa một bức tranh thủy mặc.' },
        { speaker: 'Du khách', zh: '真是如诗如画，令人由衷惊叹。', pinyin: 'Zhēn shì rú shī rú huà, lìng rén yóuzhōng jīngtàn.', vi: 'Đúng là đẹp như thơ như họa, khiến ai cũng trầm trồ.' },
      ],
      ticketPhrases: [
        { zh: '烟雨漓江如诗如画', pinyin: 'Yānyǔ Líjiāng rú shī rú huà.', vi: 'Sông Ly mưa sương như thơ như họa.', tokens: ['烟雨', '漓江', '如诗如画'] },
        { zh: '奇特的喀斯特地貌', pinyin: 'Qítè de Kāsītè dìmào.', vi: 'Địa mạo núi đá vôi kỳ vĩ.', tokens: ['奇特的', '喀斯特', '地貌'] },
      ],
    },
  },

  /* ==================== 4. QUẢNG CHÂU (广州) ==================== */
  'dhk-guangzhou': {
    beginner: {
      titleVi: 'Gọi món trà sáng (Yum Cha)',
      tipVi: 'Ở Quảng Đông, khi ai rót trà cho bạn, hãy gõ nhẹ hai ngón tay lên bàn để thay lời cảm ơn!',
      vocab: [
        { hanzi: '早茶', pinyin: 'zǎochá', meaning: 'Trà sáng', noteVi: 'Văn hóa ăn sáng đặc trưng' },
        { hanzi: '菜单', pinyin: 'càidān', meaning: 'Thực đơn', noteVi: 'Gọi món theo phiếu nhỏ' },
        { hanzi: '虾饺', pinyin: 'xiājiǎo', meaning: 'Há cảo tôm', noteVi: 'Món dimsum trứ danh' },
        { hanzi: '好吃', pinyin: 'hǎochī', meaning: 'Ngon miệng', noteVi: 'Khen món ăn ngon' },
        { hanzi: '买单', pinyin: 'mǎidān', meaning: 'Tính tiền', noteVi: 'Gọi khi ăn xong' },
      ],
      dialogue: [
        { speaker: 'Khách', zh: '服务员，我要一份虾饺和一壶茶。', pinyin: 'Fúwùyuán, wǒ yào yí fèn xiājiǎo hé yì hú chá.', vi: 'Phục vụ ơi, cho tôi một phần há cảo tôm và một ấm trà.' },
        { speaker: 'Phục vụ', zh: '好的，请稍等！', pinyin: 'Hǎo de, qǐng shāoděng!', vi: 'Vâng, xin đợi một lát ạ!' },
      ],
      ticketPhrases: [
        { zh: '我要一份热虾饺', pinyin: 'Wǒ yào yí fèn rè xiājiǎo.', vi: 'Tôi muốn một phần há cảo nóng.', tokens: ['我要', '一份', '热虾饺'] },
        { zh: '服务员请帮我买单', pinyin: 'Fúwùyuán qǐng bāng wǒ mǎidān.', vi: 'Phục vụ ơi tính tiền giúp tôi.', tokens: ['服务员', '请帮我', '买单'] },
      ],
    },
    intermediate: {
      titleVi: 'Phố ẩm thực và chọn vị',
      tipVi: 'Khi không ăn cay, bạn nhớ nói “不要辣” (búyào là) hoặc “微辣” (wēi là — cay nhẹ).',
      vocab: [
        { hanzi: '点心', pinyin: 'diǎnxin', meaning: 'Điểm tâm (Dimsum)', noteVi: 'Hàng chục món hấp giòn' },
        { hanzi: '叉烧包', pinyin: 'chāshāobāo', meaning: 'Bánh bao xá xíu', noteVi: 'Vỏ mềm nhân ngọt đậm' },
        { hanzi: '清淡', pinyin: 'qīngdàn', meaning: 'Thanh đạm', noteVi: 'Khẩu vị đặc trưng Quảng Đông' },
        { hanzi: '推荐', pinyin: 'tuījiàn', meaning: 'Giới thiệu món', noteVi: 'Hỏi nhân viên món đặc sắc' },
        { hanzi: '新鲜', pinyin: 'xīnxiān', meaning: 'Tươi ngon', noteVi: 'Nguyên liệu chọn lọc mỗi sáng' },
      ],
      dialogue: [
        { speaker: 'Khách', zh: '请问店里有什么推荐的点心？', pinyin: 'Qǐngwèn diànlǐ yǒu shénme tuījiàn de diǎnxin?', vi: 'Xin hỏi quán có món điểm tâm nào muốn giới thiệu không?' },
        { speaker: 'Phục vụ', zh: '虾饺和叉烧包都很新鲜，口味清淡。', pinyin: 'Xiājiǎo hé chāshāobāo dōu hěn xīnxiān, kǒuwèi qīngdàn.', vi: 'Há cảo tôm và bánh bao xá xíu đều rất tươi, vị thanh.' },
      ],
      ticketPhrases: [
        { zh: '请问有什么推荐菜', pinyin: 'Qǐngwèn yǒu shénme tuījiàn cài?', vi: 'Xin hỏi có món nào ngon gợi ý không?', tokens: ['请问', '有什么', '推荐菜'] },
        { zh: '广东菜口味很清淡', pinyin: 'Guǎngdōng cài kǒuwèi hěn qīngdàn.', vi: 'Món Quảng Đông vị rất thanh đạm.', tokens: ['广东菜', '口味', '很清淡'] },
      ],
    },
    advanced: {
      titleVi: 'Văn hóa Lĩnh Nam và thương cảng',
      tipVi: 'Cụm từ “源远流长” dùng để ca ngợi lịch sử, ẩm thực hoặc truyền thống lâu đời.',
      vocab: [
        { hanzi: '精致', pinyin: 'jīngzhì', meaning: 'Tinh xảo, tinh tế', noteVi: 'Từng chiếc dimsum làm khéo léo' },
        { hanzi: '传承', pinyin: 'chuánchéng', meaning: 'Kế thừa truyền thống', noteVi: 'Gìn giữ qua nhiều thế hệ' },
        { hanzi: '商埠', pinyin: 'shāngbù', meaning: 'Thương cảng', noteVi: 'Cửa ngõ giao thương lâu đời' },
        { hanzi: '讲究', pinyin: 'jiǎngjiu', meaning: 'Cầu kỳ, tỉ mỉ', noteVi: 'Rất chú trọng nguyên liệu' },
        { hanzi: '回味', pinyin: 'huíwèi', meaning: 'Dư vị khó quên', noteVi: 'Ngon đến mức nhớ mãi' },
      ],
      dialogue: [
        { speaker: 'Đầu bếp', zh: '广式早茶讲究食材本味与精致手工。', pinyin: 'Guǎngshì zǎochá jiǎngjiu shícái běnwèi yǔ jīngzhì shǒugōng.', vi: 'Trà sáng kiểu Quảng chú trọng vị gốc nguyên liệu và kỹ thuật thủ công tinh tế.' },
        { speaker: 'Thực khách', zh: '细品一口茶，确实让人回味无穷。', pinyin: 'Xì pǐn yì kǒu chá, quèshí ràng rén huíwèi wúqióng.', vi: 'Nhấp một ngụm trà, quả thật dư vị nhớ mãi không quên.' },
      ],
      ticketPhrases: [
        { zh: '广式点心精致且讲究', pinyin: 'Guǎngshì diǎnxin jīngzhì qiě jiǎngjiu.', vi: 'Điểm tâm Quảng Đông tinh xảo và cầu kỳ.', tokens: ['广式', '点心', '精致', '且讲究'] },
        { zh: '让人回味无穷', pinyin: 'Ràng rén huíwèi wúqióng.', vi: 'Khiến người ta nhớ mãi dư vị.', tokens: ['让人', '回味', '无穷'] },
      ],
    },
  },

  /* ==================== 5. HÀNG CHÂU (杭州) ==================== */
  'dhk-hangzhou': {
    beginner: {
      titleVi: 'Dạo Tây Hồ và nhớ bộ thủ',
      tipVi: 'Nhìn bộ thủ bên trái đoán nghĩa: bộ Thủy (氵) liên quan đến nước, bộ Mộc (木) liên quan đến cây!',
      vocab: [
        { hanzi: '西湖', pinyin: 'Xīhú', meaning: 'Tây Hồ', noteVi: 'Hồ nước thơ mộng giữa phố' },
        { hanzi: '喝茶', pinyin: 'hē chá', meaning: 'Uống trà', noteVi: 'Thưởng trà Long Tỉnh' },
        { hanzi: '春天', pinyin: 'chūntiān', meaning: 'Mùa xuân', noteVi: 'Hoa đào nở rộ quanh hồ' },
        { hanzi: '树木', pinyin: 'shùmù', meaning: 'Cây cối', noteVi: 'Có bộ Mộc 木' },
        { hanzi: '安静', pinyin: 'ānjìng', meaning: 'Yên tĩnh', noteVi: 'Không gian thư thái nhẹ nhàng' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '西湖春天真安静呀！', pinyin: 'Xīhú chūntiān zhēn ānjìng ya!', vi: 'Tây Hồ mùa xuân yên tĩnh thật đấy!' },
        { speaker: 'Người bạn', zh: '我们坐下来喝杯龙井茶吧。', pinyin: 'Wǒmen zuò xiàlái hē bēi Lóngjǐng chá ba.', vi: 'Chúng mình ngồi xuống uống tách trà Long Tỉnh nhé.' },
      ],
      ticketPhrases: [
        { zh: '春天西湖非常安静', pinyin: 'Chūntiān Xīhú fēicháng ānjìng.', vi: 'Mùa xuân Tây Hồ vô cùng yên tĩnh.', tokens: ['春天', '西湖', '非常', '安静'] },
        { zh: '我想喝一杯热茶', pinyin: 'Wǒ xiǎng hē yì bēi rè chá.', vi: 'Tôi muốn uống một ly trà nóng.', tokens: ['我想', '喝一杯', '热茶'] },
      ],
    },
    intermediate: {
      titleVi: 'Cầu gãy và vườn trà Long Tỉnh',
      tipVi: 'Thành ngữ “上有天堂，下有苏杭” ví vẻ đẹp của Hàng Châu và Tô Châu như thiên đường dưới đất.',
      vocab: [
        { hanzi: '断桥', pinyin: 'Duànqiáo', meaning: 'Cầu Đoạn (Đoạn Kiều)', noteVi: 'Thắng cảnh nổi tiếng Tây Hồ' },
        { hanzi: '茶叶', pinyin: 'cháyè', meaning: 'Lá trà', noteVi: 'Đặc sản Long Tỉnh trứ danh' },
        { hanzi: '散步', pinyin: 'sànbù', meaning: 'Đi dạo', noteVi: 'Tản bộ ven hồ đón gió' },
        { hanzi: '部首', pinyin: 'bùshǒu', meaning: 'Bộ thủ', noteVi: 'Chìa khóa nhớ chữ Hán nhanh' },
        { hanzi: '香气', pinyin: 'xiāngqì', meaning: 'Hương thơm', noteVi: 'Mùi trà mới sao dịu nhẹ' },
      ],
      dialogue: [
        { speaker: 'Bạn', zh: '茶山上的茶叶散发着淡淡的香气。', pinyin: 'Cháshān shàng de cháyè sànfā zhe dàndàn de xiāngqì.', vi: 'Lá trà trên đồi tỏa ra hương thơm dịu nhẹ.' },
        { speaker: 'Du khách', zh: '一边喝茶一边在西湖散步真舒服。', pinyin: 'Yìbiān hē chá yìbiān zài Xīhú sànbù zhēn shūfu.', vi: 'Vừa uống trà vừa dạo quanh Tây Hồ thật dễ chịu.' },
      ],
      ticketPhrases: [
        { zh: '在西湖边慢慢散步', pinyin: 'Zài Xīhú biān mànmàn sànbù.', vi: 'Chậm rãi tản bộ ven Tây Hồ.', tokens: ['在西湖边', '慢慢', '散步'] },
        { zh: '龙井茶叶香气扑鼻', pinyin: 'Lóngjǐng cháyè xiāngqì pūbí.', vi: 'Trà Long Tỉnh thơm ngát.', tokens: ['龙井', '茶叶', '香气', '扑鼻'] },
      ],
    },
    advanced: {
      titleVi: 'Kinh tế số và di sản Giang Nam',
      tipVi: 'Ở Hàng Châu có sự kết hợp độc đáo giữa nét “古典” (cổ điển) và “创新” (đổi mới sáng tạo).',
      vocab: [
        { hanzi: '江南', pinyin: 'Jiāngnán', meaning: 'Giang Nam', noteVi: 'Vùng sông nước văn hiến' },
        { hanzi: '古典', pinyin: 'gǔdiǎn', meaning: 'Cổ điển', noteVi: 'Kiến trúc và thi ca truyền thống' },
        { hanzi: '丝绸', pinyin: 'sīchóu', meaning: 'Tơ lụa', noteVi: 'Di sản dệt lụa Hàng Châu' },
        { hanzi: '创新', pinyin: 'chuàngxīn', meaning: 'Đổi mới sáng tạo', noteVi: 'Trung tâm công nghệ số' },
        { hanzi: '优雅', pinyin: 'yōuyǎ', meaning: 'Thanh nhã, tao nhã', noteVi: 'Khí chất nhẹ nhàng sâu lắng' },
      ],
      dialogue: [
        { speaker: 'Chủ nhà', zh: '杭州既保留了古典丝绸文化，又鼓励科技创新。', pinyin: 'Hángzhōu jì bǎoliú le gǔdiǎn sīchóu wénhuà, yòu gǔlì kējì chuàngxīn.', vi: 'Hàng Châu vừa giữ gìn văn hóa tơ lụa cổ điển vừa khuyến khích đổi mới công nghệ.' },
        { speaker: 'Du khách', zh: '这种优雅与活力并存的气质很难得。', pinyin: 'Zhè zhǒng yōuyǎ yǔ huólì bìngcún de qìzhì hěn nándé.', vi: 'Khí chất vừa thanh nhã vừa năng động này thật đáng quý.' },
      ],
      ticketPhrases: [
        { zh: '古典文化与科技创新', pinyin: 'Gǔdiǎn wénhuà yǔ kējì chuàngxīn.', vi: 'Văn hóa cổ điển và sáng tạo công nghệ.', tokens: ['古典', '文化', '与科技', '创新'] },
        { zh: '江南丝绸历史悠久', pinyin: 'Jiāngnán sīchóu lìshǐ yōujiǔ.', vi: 'Tơ lụa Giang Nam có lịch sử lâu đời.', tokens: ['江南', '丝绸', '历史', '悠久'] },
      ],
    },
  },

  /* ==================== 6. THƯỢNG HẢI (上海) ==================== */
  'dhk-shanghai': {
    beginner: {
      titleVi: 'Bến Thượng Hải và tàu siêu tốc',
      tipVi: 'Gõ Pinyin chữ “ü” có thể dùng phím “v” thay thế trên bàn phím (ví dụ: “lv xing” = 旅行).',
      vocab: [
        { hanzi: '高楼', pinyin: 'gāolóu', meaning: 'Tòa nhà cao tầng', noteVi: 'Khu Phố Đông rực sáng' },
        { hanzi: '外滩', pinyin: 'Wàitān', meaning: 'Bến Thượng Hải', noteVi: 'Địa điểm ngắm đêm đẹp nhất' },
        { hanzi: '夜晚', pinyin: 'yèwǎn', meaning: 'Ban đêm', noteVi: 'Đèn neon soi xuống sông' },
        { hanzi: '旅行', pinyin: 'lǚxíng', meaning: 'Du lịch', noteVi: 'Chữ 旅 đọc âm ü (lǚ)' },
        { hanzi: '很快', pinyin: 'hěn kuài', meaning: 'Rất nhanh', noteVi: 'Tốc độ tàu đệm từ Maglev' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '晚上的外滩高楼真亮！', pinyin: 'Wǎnshang de Wàitān gāolóu zhēn liàng!', vi: 'Tòa nhà cao tầng ở Bến Thượng Hải ban đêm sáng quá!' },
        { speaker: 'Bạn', zh: '坐高铁来上海也特别快。', pinyin: 'Zuò gāotiě lái Shànghǎi yě tèbié kuài.', vi: 'Đi tàu cao tốc tới Thượng Hải cũng nhanh nữa.' },
      ],
      ticketPhrases: [
        { zh: '夜晚的外滩真明亮', pinyin: 'Yèwǎn de Wàitān zhēn míngliàng.', vi: 'Bến Thượng Hải ban đêm sáng rực.', tokens: ['夜晚的', '外滩', '真明亮'] },
        { zh: '坐高铁来上海很快', pinyin: 'Zuò gāotiě lái Shànghǎi hěn kuài.', vi: 'Đi tàu cao tốc tới Thượng Hải rất nhanh.', tokens: ['坐高铁', '来上海', '很快'] },
      ],
    },
    intermediate: {
      titleVi: 'Đèn neon Phố Đông và tàu Maglev',
      tipVi: 'Nhớ tách rõ các âm tiết có thanh mẫu giống nhau như zh/ch/sh và z/c/s khi gõ Pinyin.',
      vocab: [
        { hanzi: '磁悬浮', pinyin: 'cíxuánfú', meaning: 'Tàu đệm từ', noteVi: 'Chạy tới hơn 400 km/giờ' },
        { hanzi: '现代', pinyin: 'xiàndài', meaning: 'Hiện đại', noteVi: 'Siêu đô thị năng động' },
        { hanzi: '黄浦江', pinyin: 'Huángpǔjiāng', meaning: 'Sông Hoàng Phố', noteVi: 'Chia đôi Phố Tây và Phố Đông' },
        { hanzi: '金融', pinyin: 'jīnróng', meaning: 'Tài chính', noteVi: 'Trung tâm tài chính châu Á' },
        { hanzi: '灯火', pinyin: 'dēnghuǒ', meaning: 'Ánh đèn', noteVi: 'Rực rỡ cả bờ sông' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '黄浦江对岸就是现代化的金融中心。', pinyin: 'Huángpǔjiāng duì’àn jiù shì xiàndàihuà de jīnróng zhōngxīn.', vi: 'Bên kia sông Hoàng Phố chính là trung tâm tài chính hiện đại.' },
        { speaker: 'Du khách', zh: '两岸灯火倒映在水里，太壮观了！', pinyin: 'Liǎng’àn dēnghuǒ dàoyǐng zài shuǐlǐ, tài zhuàngguān le!', vi: 'Ánh đèn hai bờ soi xuống nước, hùng vĩ quá!' },
      ],
      ticketPhrases: [
        { zh: '黄浦江两岸灯火辉煌', pinyin: 'Huángpǔjiāng liǎng’àn dēnghuǒ huīhuáng.', vi: 'Hai bờ sông Hoàng Phố rực rỡ ánh đèn.', tokens: ['黄浦江', '两岸', '灯火', '辉煌'] },
        { zh: '上海磁悬浮速度惊人', pinyin: 'Shànghǎi cíxuánfú sùdù jīngrén.', vi: 'Tàu đệm từ Thượng Hải nhanh đáng kinh ngạc.', tokens: ['上海', '磁悬浮', '速度', '惊人'] },
      ],
    },
    advanced: {
      titleVi: 'Nhịp sống quốc tế và hội nhập',
      tipVi: 'Cụm từ “摩天大楼” (nhà chọc trời) và “国际大都市” (đại đô thị quốc tế) là từ đắt giá trong HSK 5.',
      vocab: [
        { hanzi: '摩天大楼', pinyin: 'mótiān dàlóu', meaning: 'Tòa nhà chọc trời', noteVi: 'Đường chân trời Lục Gia Chủy' },
        { hanzi: '效率', pinyin: 'xiàolǜ', meaning: 'Hiệu suất', noteVi: 'Nhịp làm việc nhanh gọn' },
        { hanzi: '节奏', pinyin: 'jiézòu', meaning: 'Nhịp điệu', noteVi: 'Nhịp sống thành thị hiện đại' },
        { hanzi: '璀璨', pinyin: 'cuǐcàn', meaning: 'Rực rỡ, lấp lánh', noteVi: 'Miêu tả ánh sáng thành phố' },
        { hanzi: '前沿', pinyin: 'qiányán', meaning: 'Tiên phong, mũi nhọn', noteVi: 'Đi đầu về xu hướng mới' },
      ],
      dialogue: [
        { speaker: 'Đồng nghiệp', zh: '上海的生活节奏虽快，但公共效率很高。', pinyin: 'Shànghǎi de shēnghuó jiézòu suī kuài, dàn gōnggòng xiàolǜ hěn gāo.', vi: 'Nhịp sống Thượng Hải tuy nhanh nhưng hiệu suất dịch vụ công rất cao.' },
        { speaker: 'Du khách', zh: '摩天大楼的夜景确实璀璨夺目。', pinyin: 'Mótiān dàlóu de yèjǐng quèshí cuǐcàn duómù.', vi: 'Cảnh đêm của những tòa nhà chọc trời thật sự rực rỡ lấp lánh.' },
      ],
      ticketPhrases: [
        { zh: '摩天大楼夜景璀璨', pinyin: 'Mótiān dàlóu yèjǐng cuǐcàn.', vi: 'Cảnh đêm nhà chọc trời rực rỡ.', tokens: ['摩天', '大楼', '夜景', '璀璨'] },
        { zh: '这座城市充满效率', pinyin: 'Zhè zuò chéngshì chōngmǎn xiàolǜ.', vi: 'Thành phố này tràn đầy hiệu suất.', tokens: ['这座', '城市', '充满', '效率'] },
      ],
    },
  },

  /* ==================== 7. BẮC KINH (北京) ==================== */
  'dhk-beijing': {
    beginner: {
      titleVi: 'Ghé thăm Cố Cung và Trường Thành',
      tipVi: 'Trật tự câu tiếng Trung cơ bản: Chủ ngữ + Thời gian + Địa điểm + Hành động!',
      vocab: [
        { hanzi: '故宫', pinyin: 'Gùgōng', meaning: 'Cố Cung', noteVi: 'Hoàng cung cổ kính Bắc Kinh' },
        { hanzi: '长城', pinyin: 'Chángchéng', meaning: 'Vạn Lý Trường Thành', noteVi: 'Biểu tượng nổi tiếng thế giới' },
        { hanzi: '首都', pinyin: 'shǒudū', meaning: 'Thủ đô', noteVi: 'Trung tâm văn hóa lịch sử' },
        { hanzi: '明天', pinyin: 'míngtiān', meaning: 'Ngày mai', noteVi: 'Từ chỉ thời gian trong câu' },
        { hanzi: '一起', pinyin: 'yìqǐ', meaning: 'Cùng nhau', noteVi: 'Rủ bạn đồng hành đi chơi' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '我们明天一起去故宫吧！', pinyin: 'Wǒmen míngtiān yìqǐ qù Gùgōng ba!', vi: 'Ngày mai chúng mình cùng đi Cố Cung nhé!' },
        { speaker: 'Người bạn', zh: '太好了，我还想去长城看看。', pinyin: 'Tài hǎo le, wǒ hái xiǎng qù Chángchéng kànkan.', vi: 'Tuyệt quá, mình còn muốn lên Trường Thành ngắm nữa.' },
      ],
      ticketPhrases: [
        { zh: '明天一起去故宫玩', pinyin: 'Míngtiān yìqǐ qù Gùgōng wán.', vi: 'Ngày mai cùng đi Cố Cung chơi.', tokens: ['明天', '一起', '去故宫玩'] },
        { zh: '北京是中国的首都', pinyin: 'Běijīng shì Zhōngguó de shǒudū.', vi: 'Bắc Kinh là thủ đô của Trung Quốc.', tokens: ['北京', '是中国的', '首都'] },
      ],
    },
    intermediate: {
      titleVi: 'Xếp câu đúng trật tự tại Ngọ Môn',
      tipVi: 'Đặt trạng từ chỉ địa điểm “在故宫” trước động từ chính “拍照”, tránh dịch nguyên từ tiếng Việt ra sau.',
      vocab: [
        { hanzi: '历史', pinyin: 'lìshǐ', meaning: 'Lịch sử', noteVi: 'Hàng trăm năm triều đại' },
        { hanzi: '胡同', pinyin: 'hútòng', meaning: 'Ngõ cổ (Hồ đồng)', noteVi: 'Nét đời thường Bắc Kinh' },
        { hanzi: '烤鸭', pinyin: 'kǎoyā', meaning: 'Vịt quay', noteVi: 'Đặc sản nổi tiếng Bắc Kinh' },
        { hanzi: '排队', pinyin: 'páiduì', meaning: 'Xếp hàng', noteVi: 'Văn hóa mua vé vào cổng' },
        { hanzi: '壮观', pinyin: 'zhuàngguān', meaning: 'Hùng vĩ', noteVi: 'Miêu tả Trường Thành trên núi' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '我们在胡同里找一家地道的烤鸭店吧。', pinyin: 'Wǒmen zài hútòng lǐ zhǎo yì jiā dìdao de kǎoyādiàn ba.', vi: 'Tụi mình tìm một quán vịt quay đúng điệu trong ngõ cổ nhé.' },
        { speaker: 'Người bạn', zh: '走吧，不过可能要提前排队。', pinyin: 'Zǒu ba, búguò kěnéng yào tíqián páiduì.', vi: 'Đi thôi, nhưng chắc phải xếp hàng sớm một chút.' },
      ],
      ticketPhrases: [
        { zh: '我们在长城上拍合照', pinyin: 'Wǒmen zài Chángchéng shàng pāi hézhào.', vi: 'Chúng tôi chụp ảnh chung trên Trường Thành.', tokens: ['我们', '在长城上', '拍合照'] },
        { zh: '北京胡同充满历史感', pinyin: 'Běijīng hútòng chōngmǎn lìshǐ gǎn.', vi: 'Ngõ cổ Bắc Kinh đậm nét lịch sử.', tokens: ['北京', '胡同', '充满', '历史感'] },
      ],
    },
    advanced: {
      titleVi: 'Kiến trúc cung đình và tinh thần lịch sử',
      tipVi: 'Câu tục ngữ “不到长城非好汉” (Chưa đến Trường Thành chưa phải hảo hán) dùng để khích lệ ý chí.',
      vocab: [
        { hanzi: '宫殿', pinyin: 'gōngdiàn', meaning: 'Cung điện', noteVi: 'Mái ngói vàng rực rỡ' },
        { hanzi: '遗产', pinyin: 'yíchǎn', meaning: 'Di sản', noteVi: 'Di sản văn hóa thế giới' },
        { hanzi: '宏伟', pinyin: 'hóngwěi', meaning: 'Hoành tráng, đồ sộ', noteVi: 'Kiến trúc đối xứng kỳ vĩ' },
        { hanzi: '雄伟', pinyin: 'xióngwěi', meaning: 'Oai hùng, hùng vĩ', noteVi: 'Dãy Trường Thành trên đỉnh núi' },
        { hanzi: '敬佩', pinyin: 'jìngpèi', meaning: 'Kính phục', noteVi: 'Ngưỡng mộ trí tuệ người xưa' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '故宫的宫殿建筑群十分宏伟，是世界文化遗产。', pinyin: 'Gùgōng de gōngdiàn jiànzhùqún shífēn hóngwěi, shì shìjiè wénhuà yíchǎn.', vi: 'Quần thể cung điện Cố Cung vô cùng hoành tráng, là di sản văn hóa thế giới.' },
        { speaker: 'Du khách', zh: '古人的智慧实在令人敬佩！', pinyin: 'Gǔrén de zhìhuì shízài lìng rén jìngpèi!', vi: 'Trí tuệ của người xưa quả thực khiến người ta kính phục!' },
      ],
      ticketPhrases: [
        { zh: '故宫建筑群十分宏伟', pinyin: 'Gùgōng jiànzhùqún shífēn hóngwěi.', vi: 'Quần thể kiến trúc Cố Cung rất hoành tráng.', tokens: ['故宫', '建筑群', '十分', '宏伟'] },
        { zh: '不到长城非好汉', pinyin: 'Bú dào Chángchéng fēi hǎohàn.', vi: 'Chưa đến Trường Thành chưa phải hảo hán.', tokens: ['不到', '长城', '非好汉'] },
      ],
    },
  },

  /* ==================== 8. TÂY AN (西安) ==================== */
  'dhk-xian': {
    beginner: {
      titleVi: 'Khám phá cố đô cổ kính',
      tipVi: 'Khi tìm chữ ẩn trong lưới ô vuông, hãy chú ý các nét đặc trưng như “古” (cổ), “城” (thành).',
      vocab: [
        { hanzi: '古城', pinyin: 'gǔchéng', meaning: 'Cổ thành', noteVi: 'Tường thành cổ nguyên vẹn' },
        { hanzi: '骑车', pinyin: 'qíchē', meaning: 'Đạp xe', noteVi: 'Hoạt động thú vị trên tường thành' },
        { hanzi: '面条', pinyin: 'miàntiáo', meaning: 'Mì sợi', noteVi: 'Đặc sản Tây Bắc Trung Hoa' },
        { hanzi: '古老', pinyin: 'gǔlǎo', meaning: 'Cổ xưa', noteVi: 'Nhiều nghìn năm lịch sử' },
        { hanzi: '地图', pinyin: 'dìtú', meaning: 'Bản đồ', noteVi: 'Giúp tìm cổng thành nhanh' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '我们去古城墙上骑车吧！', pinyin: 'Wǒmen qù gǔchéngqiáng shàng qíchē ba!', vi: 'Chúng mình lên tường cổ thành đạp xe nhé!' },
        { speaker: 'Bạn', zh: '好啊，骑完再去吃热面条。', pinyin: 'Hǎo a, qí wán zài qù chī rè miàntiáo.', vi: 'Được đấy, đạp xong tụi mình đi ăn mì nóng.' },
      ],
      ticketPhrases: [
        { zh: '我们在古城墙骑车', pinyin: 'Wǒmen zài gǔchéngqiáng qíchē.', vi: 'Chúng tôi đạp xe trên tường cổ thành.', tokens: ['我们', '在古城墙', '骑车'] },
        { zh: '西安的面条真好吃', pinyin: 'Xī’ān de miàntiáo zhēn hǎochī.', vi: 'Mì sợi ở Tây An ngon thật.', tokens: ['西安的', '面条', '真好吃'] },
      ],
    },
    intermediate: {
      titleVi: 'Binh Mã Dũng và phố Hồi Dân',
      tipVi: 'Phân biệt “博物馆” (bảo tàng) và “古城墙” (tường thành cổ) khi lên lịch tham quan cố đô.',
      vocab: [
        { hanzi: '兵马俑', pinyin: 'Bīngmǎyǒng', meaning: 'Binh Mã Dũng', noteVi: 'Đội quân đất nung Tần Thủy Hoàng' },
        { hanzi: '博物馆', pinyin: 'bówùguǎn', meaning: 'Bảo tàng', noteVi: 'Nơi lưu giữ cổ vật quý' },
        { hanzi: '文物', pinyin: 'wénwù', meaning: 'Cổ vật văn hóa', noteVi: 'Báu vật nghìn năm' },
        { hanzi: '城墙', pinyin: 'chéngqiáng', meaning: 'Tường thành', noteVi: 'Bao quanh trung tâm Tây An' },
        { hanzi: '导游', pinyin: 'dǎoyóu', meaning: 'Hướng dẫn viên', noteVi: 'Kể chuyện lịch sử sống động' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '每个兵马俑的表情都不一样。', pinyin: 'Měi gè Bīngmǎyǒng de biǎoqíng dōu bù yíyàng.', vi: 'Biểu cảm của mỗi tượng Binh Mã Dũng đều khác nhau.' },
        { speaker: 'Du khách', zh: '亲眼看到这些文物真是太震撼了！', pinyin: 'Qīnyǎn kàn dào zhèxiē wénwù zhēn shì tài zhènhàn le!', vi: 'Tận mắt nhìn thấy những cổ vật này thật quá choáng ngợp!' },
      ],
      ticketPhrases: [
        { zh: '每个兵马俑都不一样', pinyin: 'Měi gè Bīngmǎyǒng dōu bù yíyàng.', vi: 'Mỗi tượng Binh Mã Dũng đều khác nhau.', tokens: ['每个', '兵马俑', '都不一样'] },
        { zh: '明天参观历史博物馆', pinyin: 'Míngtiān cānguān lìshǐ bówùguǎn.', vi: 'Ngày mai tham quan bảo tàng lịch sử.', tokens: ['明天', '参观', '历史', '博物馆'] },
      ],
    },
    advanced: {
      titleVi: 'Điểm khởi đầu Con đường Tơ lụa',
      tipVi: 'Từ “丝绸之路” (Con đường Tơ lụa) nối liền Tây An cổ xưa với Đôn Hoàng và Trung Á.',
      vocab: [
        { hanzi: '古都', pinyin: 'gǔdū', meaning: 'Cố đô', noteVi: 'Kinh đô của 13 triều đại' },
        { hanzi: '丝绸之路', pinyin: 'Sīchóu zhī Lù', meaning: 'Con đường Tơ lụa', noteVi: 'Tuyến giao thương cổ đại' },
        { hanzi: '辉煌', pinyin: 'huīhuáng', meaning: 'Huy hoàng, rực rỡ', noteVi: 'Thời kỳ thịnh Đường' },
        { hanzi: '考古', pinyin: 'kǎogǔ', meaning: 'Khảo cổ học', noteVi: 'Khai quật và nghiên cứu cổ vật' },
        { hanzi: '震撼', pinyin: 'zhènhàn', meaning: 'Choáng ngợp, xúc động', noteVi: 'Cảm xúc mạnh trước kỳ quan' },
      ],
      dialogue: [
        { speaker: 'Nhà nghiên cứu', zh: '西安作为十三朝古都，曾是丝绸之路的起点。', pinyin: 'Xī’ān zuòwéi shísān cháo gǔdū, céng shì Sīchóu zhī Lù de qǐdiǎn.', vi: 'Tây An là cố đô 13 triều đại, từng là điểm khởi đầu Con đường Tơ lụa.' },
        { speaker: 'Du khách', zh: '考古发现还原了当年辉煌的历史。', pinyin: 'Kǎogǔ fāxiàn huányuán le dāngnián huīhuáng de lìshǐ.', vi: 'Phát hiện khảo cổ đã tái hiện lịch sử huy hoàng năm xưa.' },
      ],
      ticketPhrases: [
        { zh: '十三朝古都历史辉煌', pinyin: 'Shísān cháo gǔdū lìshǐ huīhuáng.', vi: 'Cố đô 13 triều đại có lịch sử huy hoàng.', tokens: ['十三朝', '古都', '历史', '辉煌'] },
        { zh: '这里是丝绸之路起点', pinyin: 'Zhèlǐ shì Sīchóu zhī Lù qǐdiǎn.', vi: 'Đây là điểm khởi đầu Con đường Tơ lụa.', tokens: ['这里是', '丝绸之路', '起点'] },
      ],
    },
  },

  /* ==================== 9. THÀNH ĐÔ (成都) ==================== */
  'dhk-chengdu': {
    beginner: {
      titleVi: 'Thăm gấu trúc và ăn lẩu cay',
      tipVi: 'Ở Tứ Xuyên, nếu muốn thử vị cay nhẹ, nói “微微辣” (wēi wēi là) để vẫn thưởng trọn hương vị!',
      vocab: [
        { hanzi: '熊猫', pinyin: 'xióngmāo', meaning: 'Gấu trúc', noteVi: 'Linh vật đáng yêu của Thành Đô' },
        { hanzi: '火锅', pinyin: 'huǒguō', meaning: 'Lẩu', noteVi: 'Món ăn quây quần nổi tiếng' },
        { hanzi: '可爱', pinyin: 'kě’ài', meaning: 'Đáng yêu', noteVi: 'Khen gấu trúc ăn tre' },
        { hanzi: '竹子', pinyin: 'zhúzi', meaning: 'Cây tre', noteVi: 'Thức ăn yêu thích của gấu trúc' },
        { hanzi: '慢慢', pinyin: 'mànmàn', meaning: 'Chậm rãi', noteVi: 'Nhịp sống thư thái Thành Đô' },
      ],
      dialogue: [
        { speaker: 'Bé', zh: '哇，大熊猫吃竹子真可爱！', pinyin: 'Wā, dà xióngmāo chī zhúzi zhēn kě’ài!', vi: 'Oa, gấu trúc lớn ăn tre đáng yêu quá!' },
        { speaker: 'Bố mẹ', zh: '看完熊猫我们去吃火锅吧。', pinyin: 'Kàn wán xióngmāo wǒmen qù chī huǒguō ba.', vi: 'Xem gấu trúc xong mình đi ăn lẩu nhé.' },
      ],
      ticketPhrases: [
        { zh: '大熊猫吃竹子真可爱', pinyin: 'Dà xióngmāo chī zhúzi zhēn kě’ài.', vi: 'Gấu trúc lớn ăn tre đáng yêu thật.', tokens: ['大熊猫', '吃竹子', '真可爱'] },
        { zh: '今晚我们一起吃火锅', pinyin: 'Jīnwǎn wǒmen yìqǐ chī huǒguō.', vi: 'Tối nay chúng mình cùng ăn lẩu.', tokens: ['今晚', '我们', '一起', '吃火锅'] },
      ],
    },
    intermediate: {
      titleVi: 'Nhịp sống chậm quán trà Thành Đô',
      tipVi: 'Thành ngữ địa phương “巴适” (bāshì) trong phương ngữ Tứ Xuyên nghĩa là cực kỳ thoải mái, dễ chịu.',
      vocab: [
        { hanzi: '基地', pinyin: 'jīdì', meaning: 'Khu bảo tồn', noteVi: 'Trung tâm nghiên cứu gấu trúc' },
        { hanzi: '麻辣', pinyin: 'málà', meaning: 'Cay tê', noteVi: 'Vị tiêu hoa Tứ Xuyên đặc trưng' },
        { hanzi: '茶馆', pinyin: 'cháguǎn', meaning: 'Quán trà', noteVi: 'Nơi trò chuyện thư giãn' },
        { hanzi: '悠闲', pinyin: 'yōuxián', meaning: 'Thư thả, nhàn nhã', noteVi: 'Phong cách sống Thành Đô' },
        { hanzi: '保护', pinyin: 'bǎohù', meaning: 'Bảo vệ', noteVi: 'Gìn giữ động vật quý hiếm' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '熊猫基地致力于保护这些国宝动物。', pinyin: 'Xióngmāo jīdì zhìlìyú bǎohù zhèxiē guóbǎo dòngwù.', vi: 'Khu bảo tồn gấu trúc dốc sức bảo vệ những loài quốc bảo này.' },
        { speaker: 'Du khách', zh: '坐在茶馆里喝茶聊天真的很悠闲！', pinyin: 'Zuò zài cháguǎn lǐ hē chá liáotiān zhēn de hěn yōuxián!', vi: 'Ngồi quán trà uống trà trò chuyện thật sự rất thư thả!' },
      ],
      ticketPhrases: [
        { zh: '去基地看可爱的国宝', pinyin: 'Qù jīdì kàn kě’ài de guóbǎo.', vi: 'Đến khu bảo tồn ngắm quốc bảo đáng yêu.', tokens: ['去基地', '看可爱的', '国宝'] },
        { zh: '成都的生活十分悠闲', pinyin: 'Chéngdū de shēnghuó shífēn yōuxián.', vi: 'Cuộc sống Thành Đô vô cùng thư thả.', tokens: ['成都的', '生活', '十分', '悠闲'] },
      ],
    },
    advanced: {
      titleVi: 'Thiên phủ chi quốc và ẩm thực Xuyên',
      tipVi: 'Cụm từ “天府之国” (Vùng đất trù phú trời ban) là tên gọi văn chương cổ xưa dành cho Tứ Xuyên.',
      vocab: [
        { hanzi: '国宝', pinyin: 'guóbǎo', meaning: 'Quốc bảo', noteVi: 'Danh hiệu quý giá của gấu trúc' },
        { hanzi: '舒适', pinyin: 'shūshì', meaning: 'Êm ái, dễ chịu', noteVi: 'Cảm giác thoải mái tròn đầy' },
        { hanzi: '惬意', pinyin: 'qièyì', meaning: 'Khoan khoái', noteVi: 'Từ văn viết miêu tả sự thư giãn' },
        { hanzi: '独特', pinyin: 'dútè', meaning: 'Độc đáo', noteVi: 'Văn hóa trà & kịch biến diện' },
        { hanzi: '川剧', pinyin: 'Chuānjù', meaning: 'Kịch Tứ Xuyên', noteVi: 'Nổi tiếng với màn biến diện' },
      ],
      dialogue: [
        { speaker: 'Nghệ sĩ', zh: '川剧变脸展现了巴蜀文化的独特魅力。', pinyin: 'Chuānjù biànliǎn zhǎnxiàn le Bāshǔ wénhuà de dútè mèilì.', vi: 'Kịch Tứ Xuyên biến diện thể hiện sức hút độc đáo của văn hóa Ba Thục.' },
        { speaker: 'Du khách', zh: '在公园茶馆里看戏，真是无比惬意。', pinyin: 'Zài gōngyuán cháguǎn lǐ kàn xì, zhēn shì wúbǐ qièyì.', vi: 'Vừa ngồi quán trà công viên vừa xem kịch thật vô cùng khoan khoái.' },
      ],
      ticketPhrases: [
        { zh: '川剧变脸非常独特', pinyin: 'Chuānjù biànliǎn fēicháng dútè.', vi: 'Kịch Tứ Xuyên biến diện rất độc đáo.', tokens: ['川剧', '变脸', '非常', '独特'] },
        { zh: '悠闲的下午无比惬意', pinyin: 'Yōuxián de xiàwǔ wúbǐ qièyì.', vi: 'Buổi chiều nhàn nhã vô cùng khoan khoái.', tokens: ['悠闲的', '下午', '无比', '惬意'] },
      ],
    },
  },

  /* ==================== 10. LÀO CAI / HÀ KHẨU (河口) ==================== */
  'dhk-laocai': {
    beginner: {
      titleVi: 'Về đích chuyến tàu và chào tạm biệt',
      tipVi: 'Câu “一路顺风” (yílù shùnfēng) chúc mọi người thượng lộ bình an, đi đường thuận lợi!',
      vocab: [
        { hanzi: '终点', pinyin: 'zhōngdiǎn', meaning: 'Điểm cuối', noteVi: 'Ga về đích hành trình chính' },
        { hanzi: '回家', pinyin: 'huí jiā', meaning: 'Về nhà', noteVi: 'Mang theo thật nhiều kỷ niệm' },
        { hanzi: '快乐', pinyin: 'kuàilè', meaning: 'Vui vẻ', noteVi: 'Chúc mừng hoàn thành chuyến đi' },
        { hanzi: '再见', pinyin: 'zàijiàn', meaning: 'Tạm biệt', noteVi: 'Hẹn ngày gặp lại' },
        { hanzi: '谢谢', pinyin: 'xièxie', meaning: 'Cảm ơn', noteVi: 'Gửi lời tri ân bạn đồng hành' },
      ],
      dialogue: [
        { speaker: 'Trưởng tàu', zh: '恭喜你到达终点站，一路顺风！', pinyin: 'Gōngxǐ nǐ dàodá zhōngdiǎnzhàn, yílù shùnfēng!', vi: 'Chúc mừng bạn đã đến ga cuối, thượng lộ bình an!' },
        { speaker: 'Hành khách', zh: '谢谢，这次旅行非常快乐！', pinyin: 'Xièxie, zhè cì lǚxíng fēicháng kuàilè!', vi: 'Cảm ơn, chuyến đi này thật sự rất vui!' },
      ],
      ticketPhrases: [
        { zh: '恭喜到达终点站', pinyin: 'Gōngxǐ dàodá zhōngdiǎnzhàn.', vi: 'Chúc mừng đến ga cuối.', tokens: ['恭喜', '到达', '终点站'] },
        { zh: '这次旅行非常快乐', pinyin: 'Zhè cì lǚxíng fēicháng kuàilè.', vi: 'Chuyến du lịch này rất vui.', tokens: ['这次', '旅行', '非常', '快乐'] },
      ],
    },
    intermediate: {
      titleVi: 'Nhìn lại hộ chiếu và hành trình',
      tipVi: 'Từ “收获” (shōuhuò) dùng để nói những gì mình học hỏi và gặt hái được sau chuyến đi dài.',
      vocab: [
        { hanzi: '印章', pinyin: 'yìnzhāng', meaning: 'Dấu mộc', noteVi: 'Đóng đầy trang hộ chiếu' },
        { hanzi: '纪念', pinyin: 'jìniàn', meaning: 'Kỷ niệm', noteVi: 'Bưu thiếp và ảnh từng thành phố' },
        { hanzi: '收获', pinyin: 'shōuhuò', meaning: 'Thu hoạch', noteVi: 'Kiến thức và trải nghiệm mới' },
        { hanzi: '友谊', pinyin: 'yǒuyì', meaning: 'Tình hữu nghị', noteVi: 'Cầu nối Việt – Trung' },
        { hanzi: '期待', pinyin: 'qīdài', meaning: 'Mong đợi', noteVi: 'Hẹn hành trình tiếp theo' },
      ],
      dialogue: [
        { speaker: 'Hành khách', zh: '集齐十枚印章，我收获了很多中文知识！', pinyin: 'Jíqí shí méi yìnzhāng, wǒ shōuhuò le hěn duō Zhōngwén zhīshi!', vi: 'Thu thập đủ 10 dấu mộc, mình học được thật nhiều tiếng Trung!' },
        { speaker: 'Bạn', zh: '真是难忘的纪念，期待下次再出发！', pinyin: 'Zhēn shì nánwàng de jìniàn, qīdài xià cì zài chūfā!', vi: 'Đúng là kỷ niệm khó quên, hẹn lần sau lại khởi hành nhé!' },
      ],
      ticketPhrases: [
        { zh: '这次旅程收获满满', pinyin: 'Zhè cì lǚchéng shōuhuò mǎnmǎn.', vi: 'Hành trình này thu hoạch đầy ắp.', tokens: ['这次', '旅程', '收获', '满满'] },
        { zh: '期待下一次再出发', pinyin: 'Qīdài xià yí cì zài chūfā.', vi: 'Mong đợi lần sau lại khởi hành.', tokens: ['期待', '下一次', '再出发'] },
      ],
    },
    advanced: {
      titleVi: 'Gặt hái tri thức và sẵn sàng khám phá',
      tipVi: 'Thành ngữ “满载而归” (mǎn zài ér guī) nghĩa là trở về với đầy ắp thành quả và trải nghiệm.',
      vocab: [
        { hanzi: '满载而归', pinyin: 'mǎn zài ér guī', meaning: 'Trở về đầy thành quả', noteVi: 'Hoàn thành xuất sắc chuyến đi' },
        { hanzi: '桥梁', pinyin: 'qiáoliáng', meaning: 'Nhịp cầu kết nối', noteVi: 'Cầu biên giới Việt – Trung' },
        { hanzi: '回顾', pinyin: 'huígù', meaning: 'Nhìn lại, ôn lại', noteVi: 'Tổng kết chặng đường đã qua' },
        { hanzi: '难忘', pinyin: 'nánwàng', meaning: 'Khó quên', noteVi: 'Dấu ấn in sâu trong ký ức' },
        { hanzi: '成就感', pinyin: 'chéngjiùgǎn', meaning: 'Cảm giác thành tựu', noteVi: 'Tự hào khi chinh phục 10 ga' },
      ],
      dialogue: [
        { speaker: 'Trưởng tàu', zh: '回顾整条铁路旅程，你不仅提升了语言能力，还收获了成就感。', pinyin: 'Huígù zhěng tiáo tiělù lǚchéng, nǐ bùjǐn tíshēng le yǔyán nénglì, hái shōuhuò le chéngjiùgǎn.', vi: 'Nhìn lại cả tuyến tàu, bạn không chỉ nâng cao ngoại ngữ mà còn đạt cảm giác thành tựu.' },
        { speaker: 'Hành khách', zh: '带着满载而归的喜悦，我还要继续挑战秘密车站！', pinyin: 'Dài zhe mǎn zài ér guī de xǐyuè, wǒ hái yào jìxù tiǎozhàn mìmì chēzhàn!', vi: 'Mang niềm vui trọn vẹn, mình còn muốn chinh phục tiếp các ga bí mật!' },
      ],
      ticketPhrases: [
        { zh: '满载而归成就感十足', pinyin: 'Mǎn zài ér guī chéngjiùgǎn shízú.', vi: 'Trở về đầy thành quả và tự hào.', tokens: ['满载而归', '成就感', '十足'] },
        { zh: '语言是沟通的桥梁', pinyin: 'Yǔyán shì gōutōng de qiáoliáng.', vi: 'Ngôn ngữ là nhịp cầu kết nối.', tokens: ['语言', '是沟通的', '桥梁'] },
      ],
    },
  },

  /* ==================== 11. CÔN MINH (昆明 — Bí mật) ==================== */
  'dhk-kunming': {
    beginner: {
      titleVi: 'Thành phố mùa xuân và chợ hoa',
      tipVi: 'Nhớ các cặp tính từ trái nghĩa cơ bản: “冷 / 热” (lạnh/nóng), “大 / 小” (lớn/nhỏ), “快 / 慢” (nhanh/chậm)!',
      vocab: [
        { hanzi: '春天', pinyin: 'chūntiān', meaning: 'Mùa xuân', noteVi: 'Côn Minh ấm áp quanh năm' },
        { hanzi: '鲜花', pinyin: 'xiānhuā', meaning: 'Hoa tươi', noteVi: 'Chợ hoa Đấu Nam lớn nhất châu Á' },
        { hanzi: '温暖', pinyin: 'wēnnuǎn', meaning: 'Ấm áp', noteVi: 'Khí hậu dễ chịu bốn mùa' },
        { hanzi: '漂亮', pinyin: 'piàoliang', meaning: 'Xinh đẹp', noteVi: 'Sắc hoa ngập tràn phố' },
        { hanzi: '香甜', pinyin: 'xiāngtián', meaning: 'Thơm ngọt', noteVi: 'Mùi hoa và trái cây' },
      ],
      dialogue: [
        { speaker: 'Người bán hoa', zh: '这里的鲜花又香又漂亮！', pinyin: 'Zhèlǐ de xiānhuā yòu xiāng yòu piàoliang!', vi: 'Hoa tươi ở đây vừa thơm vừa đẹp!' },
        { speaker: 'Du khách', zh: '昆明的冬天也很温暖呀。', pinyin: 'Kūnmíng de dōngtiān yě hěn wēnnuǎn ya.', vi: 'Mùa đông ở Côn Minh cũng rất ấm áp.' },
      ],
      ticketPhrases: [
        { zh: '昆明四季温暖如春', pinyin: 'Kūnmíng sìjì wēnnuǎn rú chūn.', vi: 'Côn Minh bốn mùa ấm như xuân.', tokens: ['昆明', '四季', '温暖', '如春'] },
        { zh: '市场里的鲜花很漂亮', pinyin: 'Shìchǎng lǐ de xiānhuā hěn piàoliang.', vi: 'Hoa tươi trong chợ rất đẹp.', tokens: ['市场里的', '鲜花', '很漂亮'] },
      ],
    },
    intermediate: {
      titleVi: 'Chọn hoa tươi và phân biệt đồng–trái nghĩa',
      tipVi: 'Cấu trúc “又…又…” (vừa… vừa…) diễn tả hai tính chất tích cực cùng lúc rất tự nhiên.',
      vocab: [
        { hanzi: '春城', pinyin: 'Chūnchéng', meaning: 'Xuân Thành', noteVi: 'Biệt danh của Côn Minh' },
        { hanzi: '芬芳', pinyin: 'fēnfāng', meaning: 'Thơm ngát', noteVi: 'Hương hoa tỏa khắp khu chợ' },
        { hanzi: '绽放', pinyin: 'zhànfàng', meaning: 'Nở rộ', noteVi: 'Hoa nở đúng mùa xuân' },
        { hanzi: '海鸥', pinyin: 'hǎi’ōu', meaning: 'Chim hải âu', noteVi: 'Bay về hồ Điền Trì mỗi đông' },
        { hanzi: '反义词', pinyin: 'fǎnyìcí', meaning: 'Từ trái nghĩa', noteVi: 'Mẹo học đôi nhớ nhanh gấp đôi' },
      ],
      dialogue: [
        { speaker: 'Bạn', zh: '冬天的滇池还能看到成群的海鸥。', pinyin: 'Dōngtiān de Diānchí hái néng kàn dào chéngqún de hǎi’ōu.', vi: 'Mùa đông ở hồ Điền Trì còn thấy từng đàn hải âu.' },
        { speaker: 'Du khách', zh: '春城花开芬芳，真是名副其实！', pinyin: 'Chūnchéng huā kāi fēnfāng, zhēn shì míngfùqíshí!', vi: 'Xuân Thành hoa nở thơm ngát, quả thật danh bất hư truyền!' },
      ],
      ticketPhrases: [
        { zh: '春城鲜花绽放芬芳', pinyin: 'Chūnchéng xiānhuā zhànfàng fēnfāng.', vi: 'Hoa Xuân Thành nở rộ thơm ngát.', tokens: ['春城', '鲜花', '绽放', '芬芳'] },
        { zh: '成群海鸥飞过湖面', pinyin: 'Chéngqún hǎi’ōu fēi guò húmiàn.', vi: 'Đàn hải âu bay qua mặt hồ.', tokens: ['成群', '海鸥', '飞过湖面'] },
      ],
    },
    advanced: {
      titleVi: 'Khí hậu cao nguyên và từ vựng đối lập',
      tipVi: 'Cụm từ “四季如春” (bốn mùa như xuân) thường đi kèm khi giới thiệu tỉnh Vân Nam.',
      vocab: [
        { hanzi: '四季如春', pinyin: 'sìjì rú chūn', meaning: 'Bốn mùa như xuân', noteVi: 'Khí hậu lý tưởng bậc nhất' },
        { hanzi: '高原', pinyin: 'gāoyuán', meaning: 'Cao nguyên', noteVi: 'Cao nguyên Vân Nam nắng trong' },
        { hanzi: '缤纷', pinyin: 'bīnfēn', meaning: 'Rực rỡ sắc màu', noteVi: 'Sắc hoa trải dài vô tận' },
        { hanzi: '协调', pinyin: 'xiétiáo', meaning: 'Hài hòa', noteVi: 'Thiên nhiên và con người' },
        { hanzi: '灿烂', pinyin: 'cànlàn', meaning: 'Chói lọi, tươi sáng', noteVi: 'Ánh nắng ấm áp dịu mắt' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '高原灿烂的阳光孕育出五彩缤纷的花海。', pinyin: 'Gāoyuán cànlàn de yángguāng yùnyù chū wǔcǎi bīnfēn de huāhǎi.', vi: 'Ánh nắng cao nguyên rực rỡ nuôi dưỡng nên biển hoa rực rỡ sắc màu.' },
        { speaker: 'Du khách', zh: '难怪大家说这里是四季如春的乐园。', pinyin: 'Nánguài dàjiā shuō zhèlǐ shì sìjì rú chūn de lèyuán.', vi: 'Hèn gì mọi người bảo đây là thiên đường bốn mùa như xuân.' },
      ],
      ticketPhrases: [
        { zh: '五彩缤纷的高原花海', pinyin: 'Wǔcǎi bīnfēn de gāoyuán huāhǎi.', vi: 'Biển hoa cao nguyên rực rỡ sắc màu.', tokens: ['五彩', '缤纷的', '高原', '花海'] },
        { zh: '阳光灿烂气候协调', pinyin: 'Yángguāng cànlàn qìhòu xiétiáo.', vi: 'Nắng ấm rực rỡ, khí hậu hài hòa.', tokens: ['阳光', '灿烂', '气候', '协调'] },
      ],
    },
  },

  /* ==================== 12. LỆ GIANG (丽江 — Bí mật) ==================== */
  'dhk-lijiang': {
    beginner: {
      titleVi: 'Ánh đèn lồng cổ trấn Lệ Giang',
      tipVi: 'Đọc kỹ cả câu trước khi điền từ còn thiếu — chú ý danh từ, động từ hay tính từ phù hợp nhất.',
      vocab: [
        { hanzi: '灯笼', pinyin: 'dēnglong', meaning: 'Đèn lồng', noteVi: 'Thắp sáng dọc kênh nước nhỏ' },
        { hanzi: '古镇', pinyin: 'gǔzhèn', meaning: 'Cổ trấn', noteVi: 'Phố đá cổ kính Lệ Giang' },
        { hanzi: '雪山', pinyin: 'xuěshān', meaning: 'Núi tuyết', noteVi: 'Ngọc Long tuyết sơn hùng vĩ' },
        { hanzi: '夜晚', pinyin: 'yèwǎn', meaning: 'Buổi tối', noteVi: 'Thời điểm đẹp nhất ngắm phố' },
        { hanzi: '小桥', pinyin: 'xiǎoqiáo', meaning: 'Cầu nhỏ', noteVi: 'Bắc qua dòng suối trong' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '古镇夜晚的红灯笼真漂亮！', pinyin: 'Gǔzhèn yèwǎn de hóng dēnglong zhēn piàoliang!', vi: 'Đèn lồng đỏ ban đêm ở cổ trấn đẹp thật!' },
        { speaker: 'Bạn', zh: '抬头还能看到远处的雪山呢。', pinyin: 'Táitóu hái néng kàn dào yuǎnchù de xuěshān ne.', vi: 'Ngẩng đầu còn thấy cả núi tuyết phía xa nữa.' },
      ],
      ticketPhrases: [
        { zh: '古镇夜晚挂满红灯笼', pinyin: 'Gǔzhèn yèwǎn guà mǎn hóng dēnglong.', vi: 'Đêm cổ trấn treo đầy đèn lồng đỏ.', tokens: ['古镇', '夜晚', '挂满', '红灯笼'] },
        { zh: '小桥流水景色真美', pinyin: 'Xiǎoqiáo liúshuǐ jǐngsè zhēn měi.', vi: 'Cầu nhỏ nước chảy cảnh thật đẹp.', tokens: ['小桥', '流水', '景色', '真美'] },
      ],
    },
    intermediate: {
      titleVi: 'Dòng suối trong và tuyết sơn Ngọc Long',
      tipVi: 'Cụm bốn chữ “小桥流水人家” là bức tranh cổ điển hoàn hảo miêu tả cổ trấn Lệ Giang.',
      vocab: [
        { hanzi: '流水', pinyin: 'liúshuǐ', meaning: 'Nước chảy róc rách', noteVi: 'Chảy len lỏi qua ngõ đá' },
        { hanzi: '石板路', pinyin: 'shíbǎnlù', meaning: 'Đường lát đá', noteVi: 'Đường cổ nhẵn bóng' },
        { hanzi: '巍峨', pinyin: 'wēi’é', meaning: 'Sừng sững', noteVi: 'Ngọc Long tuyết sơn uy nghi' },
        { hanzi: '照亮', pinyin: 'zhàoliàng', meaning: 'Chiếu sáng', noteVi: 'Ánh đèn lồng lung linh' },
        { hanzi: '宁静', pinyin: 'níngjìng', meaning: 'Tĩnh lặng, yên bình', noteVi: 'Bầu không khí buổi sớm' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '清晨的石板路十分宁静，流水声清脆悦耳。', pinyin: 'Qīngchén de shíbǎnlù shífēn níngjìng, liúshuǐshēng qīngcuì yuè’ěr.', vi: 'Con đường lát đá sáng sớm vô cùng yên bình, tiếng nước chảy trong trẻo.' },
        { speaker: 'Du khách', zh: '远处巍峨的雪山就像守护神一样。', pinyin: 'Yuǎnchù wēi’é de xuěshān jiù xiàng shǒuhùshén yíyàng.', vi: 'Núi tuyết sừng sững xa xa tựa như vị thần hộ mệnh.' },
      ],
      ticketPhrases: [
        { zh: '灯笼照亮宁静的古镇', pinyin: 'Dēnglong zhàoliàng níngjìng de gǔzhèn.', vi: 'Đèn lồng chiếu sáng cổ trấn yên bình.', tokens: ['灯笼', '照亮', '宁静的', '古镇'] },
        { zh: '玉龙雪山十分巍峨', pinyin: 'Yùlóng Xuěshān shífēn wēi’é.', vi: 'Núi tuyết Ngọc Long vô cùng sừng sững.', tokens: ['玉龙', '雪山', '十分', '巍峨'] },
      ],
    },
    advanced: {
      titleVi: 'Văn hóa Nạp Tây và nhịp thời gian chậm',
      tipVi: 'Phân biệt chính xác liên từ ngữ cảnh “因此” (vì thế), “然而” (tuy nhiên), “尽管” (mặc dù) trong bài điền từ.',
      vocab: [
        { hanzi: '映衬', pinyin: 'yìngchèn', meaning: 'Tôn lên, làm nổi bật', noteVi: 'Đèn đỏ nổi bật bên mái ngói' },
        { hanzi: '古朴', pinyin: 'gǔpǔ', meaning: 'Cổ phác, mộc mạc', noteVi: 'Vẻ đẹp nguyên sơ cổ trấn' },
        { hanzi: '民俗', pinyin: 'mínsú', meaning: 'Phong tục dân gian', noteVi: 'Văn hóa dân tộc Nạp Tây' },
        { hanzi: '沉醉', pinyin: 'chénzuì', meaning: 'Say đắm', noteVi: 'Mê mẩn không nỡ rời đi' },
        { hanzi: '璀璨', pinyin: 'cuǐcàn', meaning: 'Lung linh rực sáng', noteVi: 'Đêm cổ trấn đầy ánh sao' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '古朴的木楼与红灯笼相互映衬，呈现出独特的民俗风情。', pinyin: 'Gǔpǔ de mùlóu yǔ hóng dēnglong xiānghù yìngchèn, chéngxiàn chū dútè de mínsú fēngqíng.', vi: 'Nhà gỗ cổ phác và đèn lồng đỏ tôn nhau lên, tạo nên nét phong tục độc đáo.' },
        { speaker: 'Du khách', zh: '漫步在此，让人不知不觉沉醉其中。', pinyin: 'Mànbù zài cǐ, ràng rén bùzhī-bùjué chénzuì qízhōng.', vi: 'Dạo bước nơi đây khiến người ta say đắm lúc nào không hay.' },
      ],
      ticketPhrases: [
        { zh: '古朴木楼映衬红灯笼', pinyin: 'Gǔpǔ mùlóu yìngchèn hóng dēnglong.', vi: 'Nhà gỗ cổ phác nổi bật đèn lồng đỏ.', tokens: ['古朴', '木楼', '映衬', '红灯笼'] },
        { zh: '美景让人沉醉其中', pinyin: 'Měijǐng ràng rén chénzuì qízhōng.', vi: 'Cảnh đẹp khiến người say đắm.', tokens: ['美景', '让人', '沉醉', '其中'] },
      ],
    },
  },

  /* ==================== 13. TRÙNG KHÁNH (重庆 — Bí mật) ==================== */
  'dhk-chongqing': {
    beginner: {
      titleVi: 'Thành phố núi và tàu xuyên nhà',
      tipVi: 'Phân biệt nhanh từ loại: Danh từ (tên vật/nơi), Động từ (hành động), Tính từ (miêu tả tính chất).',
      vocab: [
        { hanzi: '轻轨', pinyin: 'qīngguǐ', meaning: 'Tàu điện trên cao', noteVi: 'Lý Tử Bá xuyên tòa nhà' },
        { hanzi: '山城', pinyin: 'Shānchéng', meaning: 'Thành phố núi', noteVi: 'Biệt danh của Trùng Khánh' },
        { hanzi: '大楼', pinyin: 'dàlóu', meaning: 'Tòa nhà lớn', noteVi: 'Xây xếp tầng trên sườn đồi' },
        { hanzi: '穿过', pinyin: 'chuānguò', meaning: 'Đi xuyên qua', noteVi: 'Động từ chỉ chuyển động' },
        { hanzi: '神奇', pinyin: 'shénqí', meaning: 'Kỳ diệu', noteVi: 'Tính từ khen cảnh 8D' },
      ],
      dialogue: [
        { speaker: 'Bé', zh: '轻轨居然穿过了大楼！', pinyin: 'Qīngguǐ jūrán chuānguò le dàlóu!', vi: 'Tàu điện trên cao chạy xuyên qua cả tòa nhà luôn!' },
        { speaker: 'Hướng dẫn', zh: '欢迎来到神奇的山城重庆！', pinyin: 'Huānyíng láidào shénqí de Shānchéng Chóngqìng!', vi: 'Chào mừng tới thành phố núi kỳ diệu Trùng Khánh!' },
      ],
      ticketPhrases: [
        { zh: '轻轨直接穿过大楼', pinyin: 'Qīngguǐ zhíjiē chuānguò dàlóu.', vi: 'Tàu điện chạy thẳng xuyên tòa nhà.', tokens: ['轻轨', '直接', '穿过', '大楼'] },
        { zh: '山城夜景非常神奇', pinyin: 'Shānchéng yèjǐng fēicháng shénqí.', vi: 'Cảnh đêm thành phố núi rất kỳ diệu.', tokens: ['山城', '夜景', '非常', '神奇'] },
      ],
    },
    intermediate: {
      titleVi: 'Khám phá Hồng Nhai Động lung linh',
      tipVi: 'Trong tiếng Trung, từ loại rất quan trọng khi xếp câu — tính từ đứng trước danh từ thường đi kèm “的”.',
      vocab: [
        { hanzi: '洪崖洞', pinyin: 'Hóngyádòng', meaning: 'Hồng Nhai Động', noteVi: 'Khu nhà sàn ánh đèn vàng' },
        { hanzi: '立体', pinyin: 'lìtǐ', meaning: 'Đa tầng, không gian 3D', noteVi: 'Đường phố trên dưới đan xen' },
        { hanzi: '江边', pinyin: 'jiāngbiān', meaning: 'Bờ sông', noteVi: 'Nơi ngắm cầu và đèn đêm' },
        { hanzi: '刺激', pinyin: 'cìjī', meaning: 'Thú vị, hồi hộp', noteVi: 'Cảm giác đi cáp treo qua sông' },
        { hanzi: '分类', pinyin: 'fēnlèi', meaning: 'Phân loại', noteVi: 'Xếp đúng danh/động/tính từ' },
      ],
      dialogue: [
        { speaker: 'Du khách', zh: '重庆的立体交通真是太令人惊讶了！', pinyin: 'Chóngqìng de lìtǐ jiāotōng zhēn shì tài lìng rén jīngyà le!', vi: 'Giao thông đa tầng của Trùng Khánh thật đáng kinh ngạc!' },
        { speaker: 'Người dân', zh: '晚上去江边看洪崖洞夜景，保证难忘。', pinyin: 'Wǎnshang qù jiāngbiān kàn Hóngyádòng yèjǐng, bǎozhèng nánwàng.', vi: 'Tối ra bờ sông ngắm Hồng Nhai Động bảo đảm khó quên.' },
      ],
      ticketPhrases: [
        { zh: '立体的山城交通系统', pinyin: 'Lìtǐ de shānchéng jiāotōng xìtǒng.', vi: 'Hệ thống giao thông núi đa tầng.', tokens: ['立体的', '山城', '交通', '系统'] },
        { zh: '晚上江边夜景真热闹', pinyin: 'Wǎnshang jiāngbiān yèjǐng zhēn rènào.', vi: 'Cảnh đêm bờ sông thật nhộn nhịp.', tokens: ['晚上', '江边', '夜景', '真热闹'] },
      ],
    },
    advanced: {
      titleVi: 'Kiến trúc 8D và bản sắc Ba Du',
      tipVi: 'Cụm từ “错落有致” (sắp xếp cao thấp hài hòa) dùng miêu tả cực chuẩn phố núi Trùng Khánh.',
      vocab: [
        { hanzi: '错落有致', pinyin: 'cuòluò yǒuzhì', meaning: 'Cao thấp hài hòa', noteVi: 'Tòa nhà ôm theo vách núi' },
        { hanzi: '魔幻', pinyin: 'móhuàn', meaning: 'Kỳ ảo', noteVi: 'Không gian 8D như phim ảnh' },
        { hanzi: '地形', pinyin: 'dìxíng', meaning: 'Địa hình', noteVi: 'Chênh lệch độ cao lớn' },
        { hanzi: '穿梭', pinyin: 'chuānsuō', meaning: 'Lướt xuyên qua lại', noteVi: 'Tàu và cáp treo qua sông' },
        { hanzi: '繁华', pinyin: 'fánhuá', meaning: 'Phồn hoa', noteVi: 'Đô thị rực rỡ ánh đèn' },
      ],
      dialogue: [
        { speaker: 'Kiến trúc sư', zh: '建筑顺应山势错落有致，营造出魔幻般的立体感。', pinyin: 'Jiànzhù shùnyìng shānshì cuòluò yǒuzhì, yíngzào chū móhuàn bān de lìtǐgǎn.', vi: 'Công trình nương theo thế núi cao thấp hài hòa, tạo cảm giác không gian kỳ ảo.' },
        { speaker: 'Du khách', zh: '列车在楼宇间穿梭，果然是繁华的8D山城。', pinyin: 'Lièchē zài lóuyǔ jiān chuānsuō, guǒrán shì fánhuá de 8D shānchéng.', vi: 'Đoàn tàu lướt giữa những tòa nhà, đúng là thành phố núi 8D phồn hoa.' },
      ],
      ticketPhrases: [
        { zh: '列车在楼宇间穿梭', pinyin: 'Lièchē zài lóuyǔ jiān chuānsuō.', vi: 'Đoàn tàu lướt xuyên giữa tòa nhà.', tokens: ['列车', '在楼宇间', '穿梭'] },
        { zh: '建筑依山势错落有致', pinyin: 'Jiànzhù yī shānshì cuòluò yǒuzhì.', vi: 'Kiến trúc nương núi cao thấp hài hòa.', tokens: ['建筑', '依山势', '错落有致'] },
      ],
    },
  },

  /* ==================== 14. CÁP NHĨ TÂN (哈尔滨 — Bí mật) ==================== */
  'dhk-harbin': {
    beginner: {
      titleVi: 'Lâu đài băng đăng mùa đông',
      tipVi: 'Khi gặp cụm 4 chữ, hãy đọc ý nghĩa từng chữ để ghép thành câu cân đối và thuận tai.',
      vocab: [
        { hanzi: '冰雕', pinyin: 'bīngdiāo', meaning: 'Tượng băng', noteVi: 'Chạm khắc tinh xảo phát sáng' },
        { hanzi: '下雪', pinyin: 'xiàxuě', meaning: 'Tuyết rơi', noteVi: 'Mùa đông trắng xóa phương Bắc' },
        { hanzi: '冬天', pinyin: 'dōngtiān', meaning: 'Mùa đông', noteVi: 'Cần mặc áo khoác thật ấm' },
        { hanzi: '城堡', pinyin: 'chéngbǎo', meaning: 'Lâu đài', noteVi: 'Xây hoàn toàn bằng băng' },
        { hanzi: '寒冷', pinyin: 'hánlěng', meaning: 'Lạnh giá', noteVi: 'Nhiệt độ âm hàng chục độ' },
      ],
      dialogue: [
        { speaker: 'Bé', zh: '哇，冰城堡在灯下真漂亮！', pinyin: 'Wā, bīng chéngbǎo zài dēng xià zhēn piàoliang!', vi: 'Oa, lâu đài băng dưới ánh đèn đẹp quá!' },
        { speaker: 'Bố mẹ', zh: '外面很寒冷，记得戴好手套。', pinyin: 'Wàimiàn hěn hánlěng, jìde dài hǎo shǒutào.', vi: 'Bên ngoài rất lạnh, nhớ đeo găng tay vào nhé.' },
      ],
      ticketPhrases: [
        { zh: '冬天冰雪城堡真美', pinyin: 'Dōngtiān bīngxuě chéngbǎo zhēn měi.', vi: 'Lâu đài băng tuyết mùa đông thật đẹp.', tokens: ['冬天', '冰雪', '城堡', '真美'] },
        { zh: '下雪天记得穿暖和', pinyin: 'Xiàxuětiān jìde chuān nuǎnhuo.', vi: 'Ngày tuyết rơi nhớ mặc ấm.', tokens: ['下雪天', '记得', '穿暖和'] },
      ],
    },
    intermediate: {
      titleVi: 'Lễ hội băng tuyết và cụm 4 chữ',
      tipVi: 'Các thành ngữ 4 chữ miêu tả mùa đông như “冰天雪地” giúp diễn đạt cực gọn và súc tích!',
      vocab: [
        { hanzi: '冰灯', pinyin: 'bīngdēng', meaning: 'Đèn băng', noteVi: 'Phát sáng xanh tím lung linh' },
        { hanzi: '晶莹', pinyin: 'jīngyíng', meaning: 'Trong suốt lấp lánh', noteVi: 'Khối băng như pha lê' },
        { hanzi: '保暖', pinyin: 'bǎonuǎn', meaning: 'Giữ ấm', noteVi: 'Áo lông vũ, khăn, mũ len' },
        { hanzi: '冰天雪地', pinyin: 'bīng tiān xuě dì', meaning: 'Băng tuyết ngập trời', noteVi: 'Thành ngữ 4 chữ cực hay' },
        { hanzi: '奇观', pinyin: 'qíguān', meaning: 'Kỳ quan', noteVi: 'Cảnh tượng hiếm có trên đời' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '每年冬天哈尔滨都会变成晶莹的冰天雪地。', pinyin: 'Měinián dōngtiān Hā’ěrbīn dōu huì biànchéng jīngyíng de bīng tiān xuě dì.', vi: 'Mỗi mùa đông Cáp Nhĩ Tân lại hóa thành thế giới băng tuyết trong suốt.' },
        { speaker: 'Du khách', zh: '穿着保暖衣服欣赏冰灯真是难得的奇观！', pinyin: 'Chuān zhe bǎonuǎn yīfu xīnshǎng bīngdēng zhēn shì nándé de qíguān!', vi: 'Mặc đồ ấm ngắm đèn băng đúng là kỳ quan hiếm thấy!' },
      ],
      ticketPhrases: [
        { zh: '冰灯照亮冰天雪地', pinyin: 'Bīngdēng zhàoliàng bīng tiān xuě dì.', vi: 'Đèn băng thắp sáng trời băng tuyết.', tokens: ['冰灯', '照亮', '冰天', '雪地'] },
        { zh: '晶莹冰雕堪称奇观', pinyin: 'Jīngyíng bīngdiāo kānchēng qíguān.', vi: 'Tượng băng lấp lánh xứng tầm kỳ quan.', tokens: ['晶莹', '冰雕', '堪称', '奇观'] },
      ],
    },
    advanced: {
      titleVi: 'Nghệ thuật điêu khắc băng phương Bắc',
      tipVi: 'Thành ngữ “银装素裹” (bạc phủ áo trắng) mô tả thơ mộng cảnh tuyết phủ kín thành phố.',
      vocab: [
        { hanzi: '银装素裹', pinyin: 'yín zhuāng sù guǒ', meaning: 'Phủ trắng tuyết bạc', noteVi: 'Thành ngữ văn học miêu tả tuyết' },
        { hanzi: '剔透', pinyin: 'tītòu', meaning: 'Trong veo, sáng rõ', noteVi: 'Đi kèm “晶莹剔透”' },
        { hanzi: '雕琢', pinyin: 'diāozhuó', meaning: 'Chạm trổ, điêu khắc', noteVi: 'Công phu của nghệ nhân' },
        { hanzi: '严寒', pinyin: 'yánhán', meaning: 'Giá rét khắc nghiệt', noteVi: 'Nhiệt độ cực thấp miền Bắc' },
        { hanzi: '童话', pinyin: 'tónghuà', meaning: 'Cổ tích', noteVi: 'Thế giới băng đăng mộng mơ' },
      ],
      dialogue: [
        { speaker: 'Nghệ nhân', zh: '我们顶着严寒仔细雕琢，只为呈现晶莹剔透的作品。', pinyin: 'Wǒmen dǐng zhe yánhán zǐxì diāozhuó, zhǐ wèi chéngxiàn jīngyíng tītòu de zuòpǐn.', vi: 'Chúng tôi chịu giá rét tỉ mỉ chạm khắc, chỉ mong tạo nên tác phẩm trong suốt.' },
        { speaker: 'Du khách', zh: '银装素裹的世界宛如梦幻童话！', pinyin: 'Yín zhuāng sù guǒ de shìjiè wǎnrú mènghuàn tónghuà!', vi: 'Thế giới phủ trắng tuyết bạc tựa như câu chuyện cổ tích!' },
      ],
      ticketPhrases: [
        { zh: '冰雕作品晶莹剔透', pinyin: 'Bīngdiāo zuòpǐn jīngyíng tītòu.', vi: 'Tác phẩm tượng băng trong suốt lấp lánh.', tokens: ['冰雕', '作品', '晶莹', '剔透'] },
        { zh: '银装素裹宛如童话', pinyin: 'Yín zhuāng sù guǒ wǎnrú tónghuà.', vi: 'Trắng xóa tuyết bạc tựa cổ tích.', tokens: ['银装', '素裹', '宛如', '童话'] },
      ],
    },
  },

  /* ==================== 15. ĐÔN HOÀNG (敦煌 — Trùm cuối) ==================== */
  'dhk-dunhuang': {
    beginner: {
      titleVi: 'Ốc đảo sa mạc và trận đấu Trùm',
      tipVi: 'Ở chặng cuối Đôn Hoàng, giữ bình tĩnh khi đồng hồ chạy — trả lời đúng liên tiếp để nhân đôi điểm combo!',
      vocab: [
        { hanzi: '沙漠', pinyin: 'shāmò', meaning: 'Sa mạc', noteVi: 'Đồi cát vàng mênh mông' },
        { hanzi: '骆驼', pinyin: 'luòtuo', meaning: 'Lạc đà', noteVi: 'Người bạn trên sa mạc' },
        { hanzi: '绿洲', pinyin: 'lǜzhōu', meaning: 'Ốc đảo xanh', noteVi: 'Hồ Nguyệt Nha giữa cát' },
        { hanzi: '勇气', pinyin: 'yǒngqì', meaning: 'Lòng dũng cảm', noteVi: 'Sẵn sàng đấu 10 câu cuối' },
        { hanzi: '胜利', pinyin: 'shènglì', meaning: 'Chiến thắng', noteVi: 'Nhận huy hiệu Huyền Thoại' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '骑骆驼穿过沙漠就能看到绿洲。', pinyin: 'Qí luòtuo chuānguò shāmò jiù néng kàn dào lǜzhōu.', vi: 'Cưỡi lạc đà băng qua sa mạc sẽ thấy ốc đảo xanh.' },
        { speaker: 'Nhà thám hiểm', zh: '我有勇气赢得最后的胜利！', pinyin: 'Wǒ yǒu yǒngqì yíngdé zuìhòu de shènglì!', vi: 'Tôi có lòng dũng cảm giành chiến thắng cuối cùng!' },
      ],
      ticketPhrases: [
        { zh: '骑骆驼穿过金色沙漠', pinyin: 'Qí luòtuo chuānguò jīnsè shāmò.', vi: 'Cưỡi lạc đà qua sa mạc vàng.', tokens: ['骑骆驼', '穿过', '金色沙漠'] },
        { zh: '沙漠里藏着美丽绿洲', pinyin: 'Shāmò lǐ cáng zhe měilì lǜzhōu.', vi: 'Giữa sa mạc ẩn chứa ốc đảo đẹp.', tokens: ['沙漠里', '藏着', '美丽绿洲'] },
      ],
    },
    intermediate: {
      titleVi: 'Hang đá Mạc Cao và nghệ thuật bích họa',
      tipVi: 'Nhớ 3 tim máu trong trận Trùm Tơ Lụa: đọc kỹ câu hỏi, loại nhanh 2 đáp án sai trước khi bấm!',
      vocab: [
        { hanzi: '莫高窟', pinyin: 'Mògāokū', meaning: 'Hang đá Mạc Cao', noteVi: 'Kho báu nghệ thuật nghìn năm' },
        { hanzi: '壁画', pinyin: 'bìhuà', meaning: 'Bích họa', noteVi: 'Tranh vẽ trên vách đá' },
        { hanzi: '飞天', pinyin: 'Fēitiān', meaning: 'Tiên nữ bay (Phi Thiên)', noteVi: 'Biểu tượng mỹ thuật Đôn Hoàng' },
        { hanzi: '奇迹', pinyin: 'qíjì', meaning: 'Kỳ tích', noteVi: 'Nét đẹp bền bỉ qua thời gian' },
        { hanzi: '挑战', pinyin: 'tiǎozhàn', meaning: 'Thử thách', noteVi: 'Chinh phục trùm cuối 10 câu' },
      ],
      dialogue: [
        { speaker: 'Hướng dẫn', zh: '莫高窟的飞天壁画保存了千年的艺术奇迹。', pinyin: 'Mògāokū de Fēitiān bìhuà bǎocún le qiānnián de yìshù qíjì.', vi: 'Bích họa Phi Thiên tại hang Mạc Cao lưu giữ kỳ tích nghệ thuật nghìn năm.' },
        { speaker: 'Nhà thám hiểm', zh: '我已经准备好迎接最后的挑战了！', pinyin: 'Wǒ yǐjīng zhǔnbèi hǎo yíngjiē zuìhòu de tiǎozhàn le!', vi: 'Tôi đã sẵn sàng đón nhận thử thách cuối cùng rồi!' },
      ],
      ticketPhrases: [
        { zh: '莫高窟保存千年壁画', pinyin: 'Mògāokū bǎocún qiānnián bìhuà.', vi: 'Hang Mạc Cao lưu giữ bích họa nghìn năm.', tokens: ['莫高窟', '保存', '千年壁画'] },
        { zh: '勇敢迎接最终挑战', pinyin: 'Yǒnggǎn yíngjiē zuìzhōng tiǎozhàn.', vi: 'Dũng cảm đón nhận thử thách cuối.', tokens: ['勇敢', '迎接', '最终挑战'] },
      ],
    },
    advanced: {
      titleVi: 'Huyền thoại giao thoa văn minh Tơ lụa',
      tipVi: 'Thành ngữ “持之以恒” (kiên trì bền bỉ) chính là bí quyết chinh phục trọn vẹn cả 15 ga Du Hoa Ký!',
      vocab: [
        { hanzi: '瑰宝', pinyin: 'guībǎo', meaning: 'Báu vật quý giá', noteVi: 'Tinh hoa nghệ thuật nhân loại' },
        { hanzi: '文明', pinyin: 'wénmíng', meaning: 'Nền văn minh', noteVi: 'Giao thoa Đông – Tây' },
        { hanzi: '沧桑', pinyin: 'cāngsāng', meaning: 'Dấu ấn thời gian', noteVi: 'Trải qua bao biến đổi lịch sử' },
        { hanzi: '持之以恒', pinyin: 'chí zhī yǐ héng', meaning: 'Kiên trì bền bỉ', noteVi: 'Chìa khóa thành công HSK 5' },
        { hanzi: '传奇', pinyin: 'chuánqí', meaning: 'Huyền thoại', noteVi: 'Danh hiệu cao nhất hành trình' },
      ],
      dialogue: [
        { speaker: 'Sử gia', zh: '敦煌历尽沧桑，依然是东西方文明交汇的艺术瑰宝。', pinyin: 'Dūnhuáng lìjìn cāngsāng, yīrán shì dōngxīfāng wénmíng jiāohuì de yìshù guībǎo.', vi: 'Đôn Hoàng trải qua bao dâu bể vẫn là báu vật nghệ thuật giao thoa Đông – Tây.' },
        { speaker: 'Nhà thám hiểm', zh: '凭着持之以恒的努力，我也书写了属于自己的传奇！', pinyin: 'Píng zhe chí zhī yǐ héng de nǔlì, wǒ yě shūxiě le shǔyú zìjǐ de chuánqí!', vi: 'Nhờ nỗ lực kiên trì bền bỉ, mình cũng viết nên huyền thoại của riêng mình!' },
      ],
      ticketPhrases: [
        { zh: '敦煌是东方艺术瑰宝', pinyin: 'Dūnhuáng shì dōngfāng yìshù guībǎo.', vi: 'Đôn Hoàng là báu vật nghệ thuật phương Đông.', tokens: ['敦煌', '是东方', '艺术瑰宝'] },
        { zh: '持之以恒铸就传奇', pinyin: 'Chí zhī yǐ héng zhùjiù chuánqí.', vi: 'Kiên trì bền bỉ tạo nên huyền thoại.', tokens: ['持之以恒', '铸就', '传奇'] },
      ],
    },
  },
};
