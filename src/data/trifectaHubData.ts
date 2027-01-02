/**
 * Curated 3-in-1 Power Hub Data inspired by:
 *   1. Mandarin Bean — Graded HSK 1–4 Reading + instant lookup + comprehension quizzes
 *   2. LingoHut (VI) — Practical Vietnamese→Mandarin speaking packs for 4 rapid games
 *   3. Hanzii (VI)   — Sino-Vietnamese (Hán–Việt), radicals, stroke counts & writing metadata
 *
 * All stories, sentences, and quiz questions are newly authored to avoid duplicating
 * existing Discover STORIES, DAILY_PHRASES, or HSK 5 reading passages.
 */

export interface GradedReadingItem {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  titleVi: string;
  titleZh: string;
  emoji: string;
  summaryVi: string;
  sentences: {
    zh: string;
    pinyin: string;
    vi: string;
  }[];
  glossary: {
    hanzi: string;
    pinyin: string;
    hanViet: string;
    meaning: string;
  }[];
  quiz: {
    questionVi: string;
    options: string[];
    correctIndex: number;
    explainVi: string;
  }[];
}

export const GRADED_READINGS_MB: GradedReadingItem[] = [
  {
    id: 'mb-r1',
    level: 1,
    titleVi: 'Đôi giày màu xanh của Tiểu Minh',
    titleZh: '小明的蓝鞋子',
    emoji: '👟',
    summaryVi: 'Bài đọc ngắn HSK 1 về đồ vật, màu sắc và lời cảm ơn ấm áp.',
    sentences: [
      { zh: '今天是小明的生日。', pinyin: 'Jīntiān shì Xiǎomíng de shēngrì.', vi: 'Hôm nay là sinh nhật của Tiểu Minh.' },
      { zh: '爸爸妈妈送给他一双蓝色的鞋子。', pinyin: 'Bàba māma sòng gěi tā yì shuāng lánsè de xiézi.', vi: 'Bố mẹ tặng cho cậu ấy một đôi giày màu xanh dương.' },
      { zh: '鞋子很大，也很漂亮！', pinyin: 'Xiézi hěn dà, yě hěn piàoliang!', vi: 'Đôi giày rất rộng và cũng rất đẹp!' },
      { zh: '小明开心地说：“谢谢爸爸妈妈！”', pinyin: 'Xiǎomíng kāixīn de shuō: “Xièxie bàba māma!”', vi: 'Tiểu Minh vui vẻ nói: “Con cảm ơn bố mẹ ạ!”' },
    ],
    glossary: [
      { hanzi: '双', pinyin: 'shuāng', hanViet: 'SONG', meaning: 'Đôi (giày, tất, đũa)' },
      { hanzi: '送给', pinyin: 'sòng gěi', hanViet: 'TỐNG CẤP', meaning: 'Tặng cho' },
      { hanzi: '鞋子', pinyin: 'xiézi', hanViet: 'HÀI TỬ', meaning: 'Đôi giày' },
      { hanzi: '开心', pinyin: 'kāixīn', hanViet: 'KHAI TÂM', meaning: 'Vui vẻ' },
    ],
    quiz: [
      {
        questionVi: 'Bố mẹ tặng Tiểu Minh món quà gì vào ngày sinh nhật?',
        options: ['Một đôi giày màu xanh dương', 'Một chiếc mũ màu đỏ', 'Một quyển sách tiếng Trung'],
        correctIndex: 0,
        explainVi: 'Câu 2 nêu rõ: 送给他一双蓝色的鞋子.',
      },
      {
        questionVi: 'Lượng từ nào đi kèm với “鞋子” (giày)?',
        options: ['双 (đôi)', '本 (quyển)', '杯 (ly)'],
        correctIndex: 0,
        explainVi: 'Giày dép, tất, đũa đều dùng lượng từ 双 (một đôi).',
      },
    ],
  },
  {
    id: 'mb-r2',
    level: 2,
    titleVi: 'Mùa hè ở quê ngoại',
    titleZh: '外婆家的夏天',
    emoji: '🍉',
    summaryVi: 'Bài đọc HSK 2 luyện miêu tả thời tiết, trái cây và sinh hoạt gia đình.',
    sentences: [
      { zh: '每年暑假，我都喜欢去外婆家住两个星期。', pinyin: 'Měinián shǔjià, wǒ dōu xǐhuan qù wàipó jiā zhù liǎng gè xīngqī.', vi: 'Mỗi dịp nghỉ hè, tớ đều thích về nhà ngoại ở hai tuần.' },
      { zh: '外婆家的院子里种着大树，树下非常凉快。', pinyin: 'Wàipó jiā de yuànzi lǐ zhòng zhe dàshù, shùxià fēicháng liángkuai.', vi: 'Trong sân nhà ngoại trồng cây to, dưới bóng cây mát rượi.' },
      { zh: '午饭以后，外婆常常切又甜又冰的西瓜给我吃。', pinyin: 'Wǔfàn yǐhòu, wàipó chángcháng qiē yòu tián yòu bīng de xīguā gěi wǒ chī.', vi: 'Sau bữa trưa, bà ngoại hay bổ dưa hấu vừa ngọt vừa mát cho tớ ăn.' },
      { zh: '晚上我和表弟一起数星星，觉得时间过得真快！', pinyin: 'Wǎnshang wǒ hé biǎodì yìqǐ shǔ xīngxing, juéde shíjiān guò de zhēn kuài!', vi: 'Buổi tối tớ cùng em họ đếm sao, thấy thời gian trôi nhanh quá chừng!' },
    ],
    glossary: [
      { hanzi: '暑假', pinyin: 'shǔjià', hanViet: 'THỬ GIẢ', meaning: 'Kỳ nghỉ hè' },
      { hanzi: '院子', pinyin: 'yuànzi', hanViet: 'VIỆN TỬ', meaning: 'Cái sân' },
      { hanzi: '凉快', pinyin: 'liángkuai', hanViet: 'LƯƠNG KHOÁI', meaning: 'Mát mẻ' },
      { hanzi: '表弟', pinyin: 'biǎodì', hanViet: 'BIỂU ĐỆ', meaning: 'Em trai họ (bên ngoại)' },
    ],
    quiz: [
      {
        questionVi: 'Nhân vật chính thường về nhà ngoại ở bao lâu mỗi mùa hè?',
        options: ['Hai tuần', 'Hai ngày', 'Hai tháng'],
        correctIndex: 0,
        explainVi: 'Câu 1: 住两个星期 (ở hai tuần).',
      },
      {
        questionVi: 'Sau bữa trưa, bà ngoại làm gì cho hai anh em?',
        options: ['Bổ dưa hấu mát ngọt cho ăn', 'Dẫn đi bơi ở biển', 'Nấu mì cay'],
        correctIndex: 0,
        explainVi: 'Câu 3: 切又甜又冰的西瓜给我吃.',
      },
    ],
  },
  {
    id: 'mb-r3',
    level: 3,
    titleVi: 'Chuyến xe buýt bị lỡ',
    titleZh: '错过的公交车',
    emoji: '🚌',
    summaryVi: 'Bài đọc HSK 3 rèn kỹ năng đọc hiểu câu chuyện đời thường & cấu trúc 因为/虽然.',
    sentences: [
      { zh: '昨天早上我起床晚了，差一点没赶上七点半的公交车。', pinyin: 'Zuótiān zǎoshang wǒ qǐchuáng wǎn le, chàyìdiǎn méi gǎnshàng qī diǎn bàn de gōngjiāochē.', vi: 'Sáng qua tớ dậy muộn, suýt nữa không kịp chuyến xe buýt 7 giờ 30.' },
      { zh: '我跑着到车站时，车门刚好关上开走了。', pinyin: 'Wǒ pǎozhe dào chēzhàn shí, chēmén gānghǎo guānshàng kāizǒu le.', vi: 'Lúc tớ chạy tới trạm, cửa xe vừa đóng lại rồi chạy mất.' },
      { zh: '虽然心里有点着急，但我冷静下来，决定骑自行车去学校。', pinyin: 'Suīrán xīnlǐ yǒudiǎn zháojí, dàn wǒ lěngjìng xiàlái, juédìng qí zìxíngchē qù xuéxiào.', vi: 'Tuy trong lòng hơi lo, tớ vẫn bình tĩnh quyết định đạp xe đi học.' },
      { zh: '没想到早上的风真舒服，我还提前五分钟到了教室！', pinyin: 'Méi xiǎngdào zǎoshang de fēng zhēn shūfu, wǒ hái tíqián wǔ fēnzhōng dào le jiàoshì!', vi: 'Không ngờ gió buổi sáng mát dễ chịu thật, tớ còn tới lớp sớm 5 phút!' },
    ],
    glossary: [
      { hanzi: '差一点', pinyin: 'chàyìdiǎn', hanViet: 'SAI NHẤT ĐIỂM', meaning: 'Suýt chút nữa' },
      { hanzi: '赶上', pinyin: 'gǎnshàng', hanViet: 'CẢN THƯỢNG', meaning: 'Bắt kịp (xe, giờ)' },
      { hanzi: '着急', pinyin: 'zháojí', hanViet: 'TRƯỚC CẤP', meaning: 'Lo lắng, sốt ruột' },
      { hanzi: '提前', pinyin: 'tíqián', hanViet: 'ĐỀ TIỀN', meaning: 'Sớm hơn dự kiến' },
    ],
    quiz: [
      {
        questionVi: 'Sau khi lỡ xe buýt, bạn nhỏ đã giải quyết thế nào?',
        options: ['Bình tĩnh đạp xe tới trường', 'Quay về nhà ngủ tiếp', 'Đứng khóc ở trạm xe'],
        correctIndex: 0,
        explainVi: 'Câu 3: 冷静下来，决定骑自行车去学校.',
      },
      {
        questionVi: 'Kết quả cuối cùng bạn nhỏ đến lớp như thế nào?',
        options: ['Sớm 5 phút', 'Muộn 15 phút', 'Nghỉ học luôn'],
        correctIndex: 0,
        explainVi: 'Câu 4: 还提前五分钟到了教室.',
      },
    ],
  },
  {
    id: 'mb-r4',
    level: 4,
    titleVi: 'Chiếc ô bên cửa quán trà',
    titleZh: '茶馆门口的雨伞',
    emoji: '☂️',
    summaryVi: 'Bài đọc HSK 4 giàu cảm xúc về sự tử tế, lòng tin và kết nối xã hội.',
    sentences: [
      { zh: '傍晚突然下起大雨，许多没带伞的行人站在茶馆门口躲雨。', pinyin: 'Bàngwǎn tūrán xiàqǐ dàyǔ, xǔduō méi dài sǎn de xíngrén zhàn zài cháguǎn ménkǒu duǒyǔ.', vi: 'Chiều muộn bất ngờ đổ mưa lớn, nhiều người đi đường không mang ô đứng trú trước quán trà.' },
      { zh: '老板拿出十几把旧雨伞放在篮子里，笑着说：“有急事的先拿去用吧！”', pinyin: 'Lǎobǎn náchū shí jǐ bǎ jiù yǔsǎn fàng zài lánzi lǐ, xiàozhe shuō: “Yǒu jíshì de xiān náqù yòng ba!”', vi: 'Ông chủ mang hơn chục chiếc ô cũ đặt vào giỏ, cười nói: “Ai có việc gấp cứ lấy dùng trước nhé!”' },
      { zh: '他并没有记下借伞人的名字，也没有收任何押金。', pinyin: 'Tā bìng méiyǒu jìxià jièsǎn rén de míngzi, yě méiyǒu shōu rènhé yājīn.', vi: 'Ông không ghi tên người mượn, cũng không thu bất cứ đồng tiền cọc nào.' },
      { zh: '两天后，篮子里的伞不仅全部还了回来，还多了三把崭新的伞。', pinyin: 'Liǎng tiān hòu, lánzi lǐ de sǎn bùjǐn quánbù huán le huílái, hái duō le sān bǎ zhǎnxīn de sǎn.', vi: 'Hai ngày sau, số ô trong giỏ không chỉ được trả đủ mà còn thêm ba chiếc mới tinh.' },
    ],
    glossary: [
      { hanzi: '躲雨', pinyin: 'duǒyǔ', hanViet: 'ĐOÁ VŨ', meaning: 'Trú mưa' },
      { hanzi: '篮子', pinyin: 'lánzi', hanViet: 'LAM TỬ', meaning: 'Cái giỏ, rổ' },
      { hanzi: '崭新', pinyin: 'zhǎnxīn', hanViet: 'TRẢM TÂN', meaning: 'Mới tinh' },
      { hanzi: '不仅', pinyin: 'bùjǐn', hanViet: 'BẤT CẬN', meaning: 'Không những' },
    ],
    quiz: [
      {
        questionVi: 'Ông chủ quán trà cho khách mượn ô với điều kiện gì?',
        options: ['Không ghi tên, không thu tiền cọc', 'Phải để lại căn cước công dân', 'Phải mua hai ấm trà mới được mượn'],
        correctIndex: 0,
        explainVi: 'Câu 3: 并没有记下借伞人的名字，也没有收任何押金.',
      },
      {
        questionVi: 'Chi tiết cuối truyện muốn truyền tải thông điệp gì?',
        options: ['Lòng tin và sự tử tế luôn được đáp lại', 'Bán ô cũ mang lại lợi nhuận cao', 'Trời mưa dễ làm mất đồ'],
        correctIndex: 0,
        explainVi: 'Mọi người không chỉ trả đủ mà còn tặng thêm 3 chiếc ô mới.',
      },
    ],
  },
];

export interface LingoPhrase {
  id: string;
  zh: string;
  pinyin: string;
  vi: string;
}

export interface LingoPack {
  id: string;
  titleVi: string;
  emoji: string;
  color: string;
  phrases: LingoPhrase[];
}

export const LINGOHUT_PACKS: LingoPack[] = [
  {
    id: 'lh-dir',
    titleVi: 'Hỏi đường & Taxi',
    emoji: '🧭',
    color: '#0284C7',
    phrases: [
      { id: 'lh-d1', zh: '请问怎么走？', pinyin: 'Qǐngwèn zěnme zǒu?', vi: 'Xin hỏi đi đường nào ạ?' },
      { id: 'lh-d2', zh: '一直往前走', pinyin: 'Yìzhí wǎng qián zǒu', vi: 'Đi thẳng về phía trước' },
      { id: 'lh-d3', zh: '在右边拐弯', pinyin: 'Zài yòubian guǎiwān', vi: 'Rẽ ở bên phải' },
      { id: 'lh-d4', zh: '师傅，请停一下', pinyin: 'Shīfu, qǐng tíng yíxià', vi: 'Bác tài ơi, cho dừng chút ạ' },
      { id: 'lh-d5', zh: '离这里远吗？', pinyin: 'Lí zhèlǐ yuǎn ma?', vi: 'Cách đây có xa không?' },
      { id: 'lh-d6', zh: '我想去火车站', pinyin: 'Wǒ xiǎng qù huǒchēzhàn', vi: 'Tôi muốn tới ga tàu hỏa' },
    ],
  },
  {
    id: 'lh-food',
    titleVi: 'Gọi món & Khẩu vị',
    emoji: '🍜',
    color: '#EA580C',
    phrases: [
      { id: 'lh-f1', zh: '请给我菜单', pinyin: 'Qǐng gěi wǒ càidān', vi: 'Cho tôi xem thực đơn' },
      { id: 'lh-f2', zh: '这个不太辣', pinyin: 'Zhège bú tài là', vi: 'Món này không cay lắm' },
      { id: 'lh-f3', zh: '少放一点盐', pinyin: 'Shǎo fàng yìdiǎn yán', vi: 'Cho ít muối thôi ạ' },
      { id: 'lh-f4', zh: '要一杯温水', pinyin: 'Yào yì bēi wēnshuǐ', vi: 'Cho một ly nước ấm' },
      { id: 'lh-f5', zh: '可以打包吗？', pinyin: 'Kěyǐ dǎbāo ma?', vi: 'Có gói mang về được không?' },
      { id: 'lh-f6', zh: '麻烦结一下账', pinyin: 'Máfan jié yíxià zhàng', vi: 'Làm phiền tính tiền giúp' },
    ],
  },
  {
    id: 'lh-shop',
    titleVi: 'Mua sắm & Hỏi giá',
    emoji: '🛍️',
    color: '#C026D3',
    phrases: [
      { id: 'lh-s1', zh: '能便宜一点吗？', pinyin: 'Néng piányi yìdiǎn ma?', vi: 'Có bớt chút được không?' },
      { id: 'lh-s2', zh: '可以试穿吗？', pinyin: 'Kěyǐ shìchuān ma?', vi: 'Có mặc thử được không?' },
      { id: 'lh-s3', zh: '有没有小号的？', pinyin: 'Yǒu méiyǒu xiǎohào de?', vi: 'Có cỡ nhỏ không ạ?' },
      { id: 'lh-s4', zh: '我想刷卡付款', pinyin: 'Wǒ xiǎng shuākǎ fùkuǎn', vi: 'Tôi muốn quẹt thẻ thanh toán' },
      { id: 'lh-s5', zh: '请给我小票', pinyin: 'Qǐng gěi wǒ xiǎopiào', vi: 'Cho tôi xin hóa đơn nhé' },
      { id: 'lh-s6', zh: '我先随便看看', pinyin: 'Wǒ xiān suíbiàn kànkan', vi: 'Tôi chỉ xem dạo trước thôi' },
    ],
  },
  {
    id: 'lh-air',
    titleVi: 'Sân bay & Du lịch',
    emoji: '✈️',
    color: '#0D9488',
    phrases: [
      { id: 'lh-a1', zh: '这是我的护照', pinyin: 'Zhè shì wǒ de hùzhào', vi: 'Đây là hộ chiếu của tôi' },
      { id: 'lh-a2', zh: '登机口在哪里？', pinyin: 'Dēngjīkǒu zài nǎlǐ?', vi: 'Cửa lên máy bay ở đâu?' },
      { id: 'lh-a3', zh: '我要靠窗的座位', pinyin: 'Wǒ yào kàochuāng de zuòwèi', vi: 'Tôi muốn ghế cạnh cửa sổ' },
      { id: 'lh-a4', zh: '航班晚点了吗？', pinyin: 'Hángbān wǎndiǎn le ma?', vi: 'Chuyến bay có bị trễ không?' },
      { id: 'lh-a5', zh: '请问在哪里取行李？', pinyin: 'Qǐngwèn zài nǎlǐ qǔ xíngli?', vi: 'Cho hỏi nhận hành lý ở đâu?' },
      { id: 'lh-a6', zh: '我想办理入住', pinyin: 'Wǒ xiǎng bànlǐ rùzhù', vi: 'Tôi muốn làm thủ tục nhận phòng' },
    ],
  },
  {
    id: 'lh-med',
    titleVi: 'Sức khỏe & Nhà thuốc',
    emoji: '🏥',
    color: '#DC2626',
    phrases: [
      { id: 'lh-m1', zh: '我有点头疼', pinyin: 'Wǒ yǒudiǎn tóuténg', vi: 'Tôi hơi bị đau đầu' },
      { id: 'lh-m2', zh: '好像发烧了', pinyin: 'Hǎoxiàng fāshāo le', vi: 'Hình như bị sốt rồi' },
      { id: 'lh-m3', zh: '这药怎么吃？', pinyin: 'Zhè yào zěnme chī?', vi: 'Thuốc này uống thế nào?' },
      { id: 'lh-m4', zh: '一天吃三次', pinyin: 'Yì tiān chī sān cì', vi: 'Một ngày uống ba lần' },
      { id: 'lh-m5', zh: '饭后再吃药', pinyin: 'Fànhòu zài chīyào', vi: 'Ăn cơm xong mới uống thuốc' },
      { id: 'lh-m6', zh: '附近有药店吗？', pinyin: 'Fùjìn yǒu yàodiàn ma?', vi: 'Gần đây có hiệu thuốc không?' },
    ],
  },
  {
    id: 'lh-sos',
    titleVi: 'Khẩn cấp & Nhờ giúp',
    emoji: '🚨',
    color: '#2563EB',
    phrases: [
      { id: 'lh-e1', zh: '请帮我一个忙', pinyin: 'Qǐng bāng wǒ yígè máng', vi: 'Làm ơn giúp tôi một việc' },
      { id: 'lh-e2', zh: '我的手机丢了', pinyin: 'Wǒ de shǒujī diū le', vi: 'Tôi bị mất điện thoại rồi' },
      { id: 'lh-e3', zh: '请说慢一点', pinyin: 'Qǐng shuō màn yìdiǎn', vi: 'Xin hãy nói chậm một chút' },
      { id: 'lh-e4', zh: '能写下来吗？', pinyin: 'Néng xiě xiàlái ma?', vi: 'Viết ra giấy giúp được không?' },
      { id: 'lh-e5', zh: '我听不太清楚', pinyin: 'Wǒ tīng bú tài qīngchu', vi: 'Tôi nghe chưa rõ lắm' },
      { id: 'lh-e6', zh: '非常感谢你的帮助', pinyin: 'Fēicháng gǎnxiè nǐ de bāngzhù', vi: 'Vô cùng cảm ơn sự giúp đỡ của bạn' },
    ],
  },
];

export interface HanVietCharInfo {
  hanViet: string;
  radical: string;
  strokes: number;
  noteVi: string;
}

import { HAN_VIET_EXTRA } from './hanVietExtra';
import { HAN_VIET_COMPLETE_A } from './hanVietCompleteA';
import { HAN_VIET_COMPLETE_B } from './hanVietCompleteB';
import { HAN_VIET_COMPLETE_C } from './hanVietCompleteC';

/**
 * Curated Sino-Vietnamese (Hán–Việt), radical & stroke metadata (Hanzii style)
 * covering 200+ core characters across HSK 1–5.
 */
const HAN_VIET_BASE: Record<string, HanVietCharInfo> = {
  你: { hanViet: 'NHĨ', radical: '亻 (nhân đứng)', strokes: 7, noteVi: 'Chỉ người đối diện — bạn, cậu.' },
  好: { hanViet: 'HẢO', radical: '女 (nữ)', strokes: 6, noteVi: 'Mẹ (女) ôm con (子) = điều tốt đẹp.' },
  我: { hanViet: 'NGÃ', radical: '戈 (qua)', strokes: 7, noteVi: 'Đại từ ngôi thứ nhất — tôi, mình.' },
  爱: { hanViet: 'ÁI', radical: '爫 (trảo)', strokes: 10, noteVi: 'Yêu thương, trìu mến.' },
  学: { hanViet: 'HỌC', radical: '子 (tử)', strokes: 8, noteVi: 'Học tập, lĩnh hội tri thức.' },
  习: { hanViet: 'TẬP', radical: '乙 (ất)', strokes: 3, noteVi: 'Luyện tập nhiều lần như chim vỗ cánh.' },
  中: { hanViet: 'TRUNG', radical: '丨 (cổn)', strokes: 4, noteVi: 'Chính giữa, Trung Quốc.' },
  国: { hanViet: 'QUỐC', radical: '囗 (vi)', strokes: 8, noteVi: 'Trong bờ cõi (囗) có ngọc quý (玉).' },
  家: { hanViet: 'GIA', radical: '宀 (miên)', strokes: 10, noteVi: 'Mái nhà (宀) che chở cuộc sống ấm áp.' },
  书: { hanViet: 'THƯ', radical: '乙 (ất)', strokes: 4, noteVi: 'Sách vở, thư từ.' },
  水: { hanViet: 'THỦY', radical: '水 (thủy)', strokes: 4, noteVi: 'Dòng nước chảy tự nhiên.' },
  火: { hanViet: 'HỎA', radical: '火 (hỏa)', strokes: 4, noteVi: 'Ngọn lửa cháy rực.' },
  心: { hanViet: 'TÂM', radical: '心 (tâm)', strokes: 4, noteVi: 'Trái tim, cảm xúc, tinh thần.' },
  手: { hanViet: 'THỦ', radical: '手 (thủ)', strokes: 4, noteVi: 'Bàn tay, thao tác.' },
  人: { hanViet: 'NHÂN', radical: '人 (nhân)', strokes: 2, noteVi: 'Dáng người đứng hai chân vững chãi.' },
  大: { hanViet: 'ĐẠI', radical: '大 (đại)', strokes: 3, noteVi: 'Người dang tay = to lớn.' },
  小: { hanViet: 'TIỂU', radical: '小 (tiểu)', strokes: 3, noteVi: 'Nhỏ bé, khiêm nhường.' },
  山: { hanViet: 'SƠN', radical: '山 (sơn)', strokes: 3, noteVi: 'Ba ngọn núi nhấp nhô.' },
  风: { hanViet: 'PHONG', radical: '风 (phong)', strokes: 4, noteVi: 'Ngọn gió, phong cảnh.' },
  雨: { hanViet: 'VŨ', radical: '雨 (vũ)', strokes: 8, noteVi: 'Mưa rơi từ bầu trời xuống.' },
  时: { hanViet: 'THỜI', radical: '日 (nhật)', strokes: 7, noteVi: 'Thời gian gắn liền với mặt trời (日).' },
  间: { hanViet: 'GIAN', radical: '门 (môn)', strokes: 7, noteVi: 'Ánh nắng (日) lọt qua khe cửa (门).' },
  明: { hanViet: 'MINH', radical: '日 (nhật)', strokes: 8, noteVi: 'Mặt trời (日) + Mặt trăng (月) = sáng rõ.' },
  天: { hanViet: 'THIÊN', radical: '大 (đại)', strokes: 4, noteVi: 'Bầu trời trên đầu người (大).' },
  日: { hanViet: 'NHẬT', radical: '日 (nhật)', strokes: 4, noteVi: 'Mặt trời, một ngày.' },
  月: { hanViet: 'NGUYỆT', radical: '月 (nguyệt)', strokes: 4, noteVi: 'Mặt trăng, một tháng.' },
  车: { hanViet: 'XA', radical: '车 (xa)', strokes: 4, noteVi: 'Xe cộ, phương tiện.' },
  飞: { hanViet: 'PHI', radical: '飞 (phi)', strokes: 3, noteVi: 'Đôi cánh chim bay lượn.' },
  机: { hanViet: 'CƠ', radical: '木 (mộc)', strokes: 6, noteVi: 'Máy móc, cơ hội.' },
  电: { hanViet: 'ĐIỆN', radical: '曰 (viết)', strokes: 5, noteVi: 'Dòng điện, tia chớp.' },
  话: { hanViet: 'THOẠI', radical: '讠 (ngôn)', strokes: 8, noteVi: 'Lời nói, hội thoại.' },
  网: { hanViet: 'VÕNG', radical: '冂 (quynh)', strokes: 6, noteVi: 'Tấm lưới, mạng Internet.' },
  视: { hanViet: 'THỊ', radical: '见 (kiến)', strokes: 8, noteVi: 'Nhìn, thị lực, video.' },
  听: { hanViet: 'THÍNH', radical: '口 (khẩu)', strokes: 7, noteVi: 'Lắng nghe cẩn thận.' },
  说: { hanViet: 'THUYẾT', radical: '讠 (ngôn)', strokes: 9, noteVi: 'Nói chuyện, trình bày.' },
  读: { hanViet: 'ĐỘC', radical: '讠 (ngôn)', strokes: 10, noteVi: 'Đọc sách, đọc thành tiếng.' },
  写: { hanViet: 'TẢ', radical: '冖 (mịch)', strokes: 5, noteVi: 'Viết chữ, miêu tả.' },
  看: { hanViet: 'KHÁN', radical: '目 (mục)', strokes: 9, noteVi: 'Tay (手) che trên mắt (目) nhìn xa.' },
  走: { hanViet: 'TẨU', radical: '走 (tẩu)', strokes: 7, noteVi: 'Đi bộ, bước đi.' },
  去: { hanViet: 'KHỨ', radical: '厶 (tư)', strokes: 5, noteVi: 'Đi tới, rời khỏi.' },
  来: { hanViet: 'LAI', radical: '木 (mộc)', strokes: 7, noteVi: 'Đến đây, tương lai.' },
  吃: { hanViet: 'NGẬT', radical: '口 (khẩu)', strokes: 6, noteVi: 'Dùng miệng (口) ăn uống.' },
  喝: { hanViet: 'HÁT', radical: '口 (khẩu)', strokes: 12, noteVi: 'Uống nước, đồ uống.' },
  花: { hanViet: 'HOA', radical: '艹 (thảo)', strokes: 7, noteVi: 'Bông hoa có bộ thảo (艹).' },
  草: { hanViet: 'THẢO', radical: '艹 (thảo)', strokes: 9, noteVi: 'Cây cỏ xanh tươi.' },
  鸟: { hanViet: 'ĐIỂU', radical: '鸟 (điểu)', strokes: 5, noteVi: 'Loài chim có cánh.' },
  鱼: { hanViet: 'NGƯ', radical: '鱼 (ngư)', strokes: 8, noteVi: 'Con cá bơi dưới nước.' },
  猫: { hanViet: 'MIÊU', radical: '犭 (khuyển)', strokes: 11, noteVi: 'Chú mèo đáng yêu.' },
  狗: { hanViet: 'CẨU', radical: '犭 (khuyển)', strokes: 8, noteVi: 'Chú cún trung thành.' },
  朋: { hanViet: 'BẰNG', radical: '月 (nguyệt)', strokes: 8, noteVi: 'Hai chữ 月 đứng cạnh = đôi bạn.' },
  友: { hanViet: 'HỮU', radical: '又 (hựu)', strokes: 4, noteVi: 'Bằng hữu, tình bạn.' },
  礼: { hanViet: 'LỄ', radical: '礻 (thị)', strokes: 5, noteVi: 'Lễ phép, lễ hội.' },
  貌: { hanViet: 'MẠO', radical: '豸 (trãi)', strokes: 14, noteVi: 'Dáng vẻ, phép lịch sự (礼貌).' },
  乐: { hanViet: 'LẠC / NHẠC', radical: '丿 (phiệt)', strokes: 5, noteVi: 'Niềm vui, âm nhạc.' },
  静: { hanViet: 'TĨNH', radical: '青 (thanh)', strokes: 14, noteVi: 'Yên tĩnh, bình tĩnh (冷静).' },
  错: { hanViet: 'THỐ', radical: '钅 (kim)', strokes: 13, noteVi: 'Sai sót, lỗi nhầm (错误).' },
  正: { hanViet: 'CHÍNH', radical: '止 (chỉ)', strokes: 5, noteVi: 'Ngay thẳng, sửa đúng (改正).' },
  经: { hanViet: 'KINH', radical: '纟 (mịch)', strokes: 8, noteVi: 'Trải qua, kinh nghiệm.' },
  验: { hanViet: 'NGHIỆM', radical: '马 (mã)', strokes: 10, noteVi: 'Kiểm chứng, trải nghiệm.' },
  环: { hanViet: 'HOÀN', radical: '王 (ngọc)', strokes: 8, noteVi: 'Vòng tròn, môi trường (环境).' },
  保: { hanViet: 'BẢO', radical: '亻 (nhân)', strokes: 9, noteVi: 'Bảo vệ, gìn giữ.' },
  境: { hanViet: 'CẢNH', radical: '土 (thổ)', strokes: 14, noteVi: 'Hoàn cảnh, môi trường.' },
  效: { hanViet: 'HIỆU', radical: '攵 (phộc)', strokes: 10, noteVi: 'Hiệu quả, hiệu suất.' },
  率: { hanViet: 'SUẤT', radical: '玄 (huyền)', strokes: 11, noteVi: 'Tỷ lệ, năng suất (效率).' },
  胜: { hanViet: 'THẮNG', radical: '月 (nhục)', strokes: 9, noteVi: 'Chiến thắng, vượt trội.' },
  利: { hanViet: 'LỢI', radical: '刂 (đao)', strokes: 7, noteVi: 'Lợi ích, thuận lợi.' },
  怀: { hanViet: 'HOÀI', radical: '忄 (tâm đứng)', strokes: 7, noteVi: 'Hoài niệm, ôm giữ trong lòng.' },
  念: { hanViet: 'NIỆM', radical: '心 (tâm)', strokes: 8, noteVi: 'Nhớ nhung, kỷ niệm.' },
  册: { hanViet: 'SÁCH', radical: '冂 (quynh)', strokes: 5, noteVi: 'Tập/quyển sách theo bộ.' },
  窗: { hanViet: 'SONG', radical: '穴 (huyệt)', strokes: 12, noteVi: 'Cửa sổ đón ánh sáng.' },
};

export const HAN_VIET_DICT: Record<string, HanVietCharInfo> = {
  ...HAN_VIET_COMPLETE_A,
  ...HAN_VIET_COMPLETE_B,
  ...HAN_VIET_COMPLETE_C,
  ...HAN_VIET_EXTRA,
  ...HAN_VIET_BASE,
};

export function lookupHanVietPhrase(hanzi: string): {
  hanVietStr: string;
  chars: { ch: string; info: HanVietCharInfo | null }[];
} {
  const chars = [...hanzi]
    .filter((ch) => /[\u4e00-\u9fff]/.test(ch))
    .map((ch) => ({ ch, info: HAN_VIET_DICT[ch] ?? null }));
  const parts = chars.map((c) => c.info?.hanViet ?? '·');
  const hasAny = chars.some((c) => c.info !== null);
  return { hanVietStr: hasAny ? parts.join(' ') : '', chars };
}
