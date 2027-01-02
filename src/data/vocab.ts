import type { VocabItem } from '../types/learning';
import { HSK2_BOOST_VOCAB } from './hsk2Boost';
import { HSK2_EXTRA_VOCAB, HSK3_EXTRA_VOCAB } from './hsk23ExtraVocab';
import { HSK23_PLUS_VOCAB } from './hsk23PlusVocab';
import { HSK23_NEW_VOCAB } from './hsk23Expansion';
import { HSK23_MASTER_VOCAB } from './hsk23MasterPack';
import { HSK23_STANDARD_VOCAB } from './hsk23StandardPack';
import { HSK23_GRAMMAR_VOCAB } from './hsk23GrammarUnits';
import { HSK23_MEGA_VOCAB } from './hsk23MegaUnits';
import { HSK3_BOOST_VOCAB } from './hsk3Boost';
import { HSK4_EXTRA_VOCAB, HSK5_EXTRA_VOCAB } from './hsk45ExtraVocab';
import { HSK45_VOCAB } from './hsk45Vocab';
import { HSK5_STANDARD_VOCAB } from './hsk5StandardVocab';
import { HSK5_VOL2_STANDARD_VOCAB } from './hsk5Vol2StandardVocab';
import { HSK5_VOLUME2_VOCAB } from './hsk5Volume2Vocab';

const BASE_VOCAB: VocabItem[] = [
  // Unit 1: Greetings (8)
  { id: 'nihao', hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'Xin chào', emoji: '👋', tip: 'Ghép "你" (bạn) + "好" (tốt) = Chúc bạn điều tốt đẹp!', exampleHanzi: '你好！我是恢元。', examplePinyin: 'Nǐ hǎo! Wǒ shì Huīyuán.', exampleMeaning: 'Xin chào! Tớ là Khôi Nguyên.', category: 'Chào hỏi' },
  { id: 'xiexie', hanzi: '谢谢', pinyin: 'xièxie', meaning: 'Cảm ơn', emoji: '🙏', tip: 'Chữ sau đọc thanh nhẹ cho tự nhiên nhé bé.', exampleHanzi: '谢谢妈妈！', examplePinyin: 'Xièxie māma!', exampleMeaning: 'Con cảm ơn mẹ ạ!', category: 'Chào hỏi' },
  { id: 'bukeqi', hanzi: '不客气', pinyin: 'bú kèqi', meaning: 'Không có chi', emoji: '😊', tip: 'Khi ai nói "谢谢", bé đáp ngay "不客气"!', exampleHanzi: '不客气，小朋友！', examplePinyin: 'Bú kèqi, xiǎo péngyou!', exampleMeaning: 'Không có chi đâu bạn nhỏ!', category: 'Chào hỏi' },
  { id: 'zaijian', hanzi: '再见', pinyin: 'zàijiàn', meaning: 'Tạm biệt', emoji: '👋', tip: 'Nghĩa đen là "hẹn gặp lại" (再 = lại, 见 = gặp).', exampleHanzi: '老师再见！', examplePinyin: 'Lǎoshī zàijiàn!', exampleMeaning: 'Em chào tạm biệt thầy/cô ạ!', category: 'Chào hỏi' },
  { id: 'zaoshanghao', hanzi: '早上好', pinyin: 'zǎoshang hǎo', meaning: 'Chào buổi sáng', emoji: '🌅', tip: 'Dùng khi mặt trời mới mọc vào buổi sáng.', exampleHanzi: '早上好，爸爸！', examplePinyin: 'Zǎoshang hǎo, bàba!', exampleMeaning: 'Con chào bố buổi sáng ạ!', category: 'Chào hỏi' },
  { id: 'duibuqi', hanzi: '对不起', pinyin: 'duìbuqǐ', meaning: 'Xin lỗi', emoji: '🙇', tip: 'Lịch sự nói "对不起" khi bé vô tình làm sai nhé.', exampleHanzi: '对不起，我迟到了。', examplePinyin: 'Duìbuqǐ, wǒ chídào le.', exampleMeaning: 'Xin lỗi, tớ đến muộn rồi.', category: 'Chào hỏi' },
  { id: 'meiguanxi', hanzi: '没关系', pinyin: 'méi guānxi', meaning: 'Không sao đâu', emoji: '🤗', tip: 'Đáp lại lời xin lỗi thật dịu dàng.', exampleHanzi: '没关系！我们一起玩。', examplePinyin: 'Méi guānxi! Wǒmen yìqǐ wán.', exampleMeaning: 'Không sao đâu! Mình cùng chơi nhé.', category: 'Chào hỏi' },
  { id: 'wo', hanzi: '我', pinyin: 'wǒ', meaning: 'Tôi / Tớ / Con', emoji: '🧒', tip: 'Từ quan trọng nhất để giới thiệu bản thân!', exampleHanzi: '我是学生。', examplePinyin: 'Wǒ shì xuéshēng.', exampleMeaning: 'Tớ là học sinh.', category: 'Chào hỏi' },

  // Unit 2: Family (8)
  { id: 'baba', hanzi: '爸爸', pinyin: 'bàba', meaning: 'Bố / Ba', emoji: '👨', tip: 'Nghe giống "ba ba" trong tiếng Việt, rất dễ nhớ!', exampleHanzi: '我爱爸爸。', examplePinyin: 'Wǒ ài bàba.', exampleMeaning: 'Con yêu bố.', category: 'Gia đình' },
  { id: 'mama', hanzi: '妈妈', pinyin: 'māma', meaning: 'Mẹ / Má', emoji: '👩', tip: 'Chữ 妈 có bộ 女 (nữ/phụ nữ) ở bên trái.', exampleHanzi: '妈妈很漂亮。', examplePinyin: 'Māma hěn piàoliang.', exampleMeaning: 'Mẹ rất xinh đẹp.', category: 'Gia đình' },
  { id: 'gege', hanzi: '哥哥', pinyin: 'gēge', meaning: 'Anh trai', emoji: '👦', tip: 'Thanh 1 ngân cao rồi thả nhẹ chữ sau.', exampleHanzi: '哥哥喜欢踢球。', examplePinyin: 'Gēge xǐhuan tīqiú.', exampleMeaning: 'Anh trai thích đá bóng.', category: 'Gia đình' },
  { id: 'jiejie', hanzi: '姐姐', pinyin: 'jiějie', meaning: 'Chị gái', emoji: '👧', tip: 'Chữ 姐 cũng có bộ 女 (phụ nữ) giống chữ 妈!', exampleHanzi: '姐姐在看书。', examplePinyin: 'Jiějie zài kànshū.', exampleMeaning: 'Chị gái đang đọc sách.', category: 'Gia đình' },
  { id: 'didi', hanzi: '弟弟', pinyin: 'dìdi', meaning: 'Em trai', emoji: '🧒', tip: 'Hai chữ giống nhau đọc thành 2 thanh: nặng rồi nhẹ.', exampleHanzi: '弟弟三岁了。', examplePinyin: 'Dìdi sān suì le.', exampleMeaning: 'Em trai 3 tuổi rồi.', category: 'Gia đình' },
  { id: 'meimei', hanzi: '妹妹', pinyin: 'mèimei', meaning: 'Em gái', emoji: '👶', tip: 'Bộ 女 bên trái nhắc bé đây là người con gái trong nhà.', exampleHanzi: '妹妹很可爱。', examplePinyin: "Mèimei hěn kě'ài.", exampleMeaning: 'Em gái rất đáng yêu.', category: 'Gia đình' },
  { id: 'ai', hanzi: '爱', pinyin: 'ài', meaning: 'Yêu', emoji: '❤️', tip: 'Chữ 爱 (ái) đọc giống "ái" — yêu thương!', exampleHanzi: '我爱爸爸妈妈。', examplePinyin: 'Wǒ ài bàba māma.', exampleMeaning: 'Con yêu bố mẹ.', category: 'Gia đình' },
  { id: 'jia', hanzi: '家', pinyin: 'jiā', meaning: 'Nhà / Gia đình', emoji: '🏠', tip: 'Trên là mái nhà 宀, dưới là em heo nhỏ 豕 — ngôi nhà ấm áp!', exampleHanzi: '我爱我的家。', examplePinyin: 'Wǒ ài wǒ de jiā.', exampleMeaning: 'Tớ yêu ngôi nhà của tớ.', category: 'Gia đình' },

  // Unit 3: Numbers & Age (10)
  { id: 'yi', hanzi: '一', pinyin: 'yī', meaning: 'Số 1', emoji: '1️⃣', tip: 'Chỉ đúng 1 nét ngang duy nhất!', exampleHanzi: '一个苹果。', examplePinyin: 'Yí gè píngguǒ.', exampleMeaning: 'Một quả táo.', category: 'Số đếm' },
  { id: 'er', hanzi: '二', pinyin: 'èr', meaning: 'Số 2', emoji: '2️⃣', tip: '2 nét ngang: nét trên ngắn, nét dưới dài.', exampleHanzi: '二加一等于三。', examplePinyin: 'Èr jiā yī děngyú sān.', exampleMeaning: '2 cộng 1 bằng 3.', category: 'Số đếm' },
  { id: 'san', hanzi: '三', pinyin: 'sān', meaning: 'Số 3', emoji: '3️⃣', tip: '3 nét ngang xếp tầng thật gọn gàng!', exampleHanzi: '三只小猫。', examplePinyin: 'Sān zhī xiǎo māo.', exampleMeaning: 'Ba chú mèo con.', category: 'Số đếm' },
  { id: 'si', hanzi: '四', pinyin: 'sì', meaning: 'Số 4', emoji: '4️⃣', tip: 'Nhìn giống cửa sổ vuông có 4 ô nhỏ.', exampleHanzi: '四季。', examplePinyin: 'Sì jì.', exampleMeaning: 'Bốn mùa.', category: 'Số đếm' },
  { id: 'wu', hanzi: '五', pinyin: 'wǔ', meaning: 'Số 5', emoji: '5️⃣', tip: 'Thanh 3 xuống rồi lên nhé!', exampleHanzi: '五朵花。', examplePinyin: 'Wǔ duǒ huā.', exampleMeaning: 'Năm bông hoa.', category: 'Số đếm' },
  { id: 'liu', hanzi: '六', pinyin: 'liù', meaning: 'Số 6', emoji: '6️⃣', tip: 'Nhớ dấu chấm ở đỉnh giống cái nón nhỏ.', exampleHanzi: '六点起床。', examplePinyin: 'Liù diǎn qǐchuáng.', exampleMeaning: 'Sáu giờ thức dậy.', category: 'Số đếm' },
  { id: 'qi', hanzi: '七', pinyin: 'qī', meaning: 'Số 7', emoji: '7️⃣', tip: 'Âm "q" bật hơi nhẹ.', exampleHanzi: '我七岁了。', examplePinyin: 'Wǒ qī suì le.', exampleMeaning: 'Tớ 7 tuổi rồi.', category: 'Số đếm' },
  { id: 'ba', hanzi: '八', pinyin: 'bā', meaning: 'Số 8', emoji: '8️⃣', tip: 'Giống mái núi mở rộng sang hai bên.', exampleHanzi: '我八岁。', examplePinyin: 'Wǒ bā suì.', exampleMeaning: 'Tớ 8 tuổi.', category: 'Số đếm' },
  { id: 'jiu', hanzi: '九', pinyin: 'jiǔ', meaning: 'Số 9', emoji: '9️⃣', tip: 'Số 9 viết mềm mại chỉ với 2 nét.', exampleHanzi: '九个星星。', examplePinyin: 'Jiǔ gè xīngxing.', exampleMeaning: 'Chín ngôi sao.', category: 'Số đếm' },
  { id: 'shi', hanzi: '十', pinyin: 'shí', meaning: 'Số 10', emoji: '🔟', tip: '1 nét ngang + 1 nét sổ cắt nhau thành dấu cộng!', exampleHanzi: '十个小朋友。', examplePinyin: 'Shí gè xiǎo péngyou.', exampleMeaning: 'Mười bạn nhỏ.', category: 'Số đếm' },

  // Unit 4: Colors & Animals (8)
  { id: 'mao', hanzi: '猫', pinyin: 'māo', meaning: 'Con mèo', emoji: '🐱', tip: 'Nghe giống tiếng mèo kêu "meo" nên nhớ siêu nhanh!', exampleHanzi: '我喜欢小猫。', examplePinyin: 'Wǒ xǐhuan xiǎo māo.', exampleMeaning: 'Tớ thích mèo con.', category: 'Con vật' },
  { id: 'gou', hanzi: '狗', pinyin: 'gǒu', meaning: 'Con chó', emoji: '🐶', tip: 'Có bộ thú 犭 ở bên trái giống chữ 猫.', exampleHanzi: '小狗很聪明。', examplePinyin: 'Xiǎo gǒu hěn cōngming.', exampleMeaning: 'Cún con rất thông minh.', category: 'Con vật' },
  { id: 'yu', hanzi: '鱼', pinyin: 'yú', meaning: 'Con cá', emoji: '🐟', tip: 'Dưới chữ 鱼 có 1 nét ngang giống mặt nước.', exampleHanzi: '小鱼在水里。', examplePinyin: 'Xiǎo yú zài shuǐ lǐ.', exampleMeaning: 'Cá nhỏ ở trong nước.', category: 'Con vật' },
  { id: 'xiongmao', hanzi: '熊猫', pinyin: 'xióngmāo', meaning: 'Gấu trúc', emoji: '🐼', tip: 'Nghĩa là "gấu mèo" — chính là bạn ChaoBao!', exampleHanzi: '熊猫很可爱！', examplePinyin: "Xióngmāo hěn kě'ài!", exampleMeaning: 'Gấu trúc dễ thương lắm!', category: 'Con vật' },
  { id: 'hongse', hanzi: '红色', pinyin: 'hóngsè', meaning: 'Màu đỏ', emoji: '🔴', tip: '红 (hồng/đỏ) + 色 (màu sắc).', exampleHanzi: '红色的苹果。', examplePinyin: 'Hóngsè de píngguǒ.', exampleMeaning: 'Quả táo màu đỏ.', category: 'Màu sắc' },
  { id: 'lanse', hanzi: '蓝色', pinyin: 'lánsè', meaning: 'Màu xanh dương', emoji: '🔵', tip: 'Màu bầu trời và màu áo ChaoBao!', exampleHanzi: '天空是蓝色的。', examplePinyin: 'Tiānkōng shì lánsè de.', exampleMeaning: 'Bầu trời màu xanh dương.', category: 'Màu sắc' },
  { id: 'lvse', hanzi: '绿色', pinyin: 'lǜsè', meaning: 'Màu xanh lá', emoji: '🟢', tip: 'Nhớ chu tròn môi ở âm ü (lǜ)!', exampleHanzi: '绿色的小树。', examplePinyin: 'Lǜsè de xiǎo shù.', exampleMeaning: 'Cây nhỏ màu xanh lá.', category: 'Màu sắc' },
  { id: 'huangse', hanzi: '黄色', pinyin: 'huángsè', meaning: 'Màu vàng', emoji: '🟡', tip: 'Màu của ngôi sao bé nhận được mỗi bài học.', exampleHanzi: '黄色的香蕉。', examplePinyin: 'Huángsè de xiāngjiāo.', exampleMeaning: 'Quả chuối màu vàng.', category: 'Màu sắc' },

  // Unit 5: Food & Drinks (8)
  { id: 'shui', hanzi: '水', pinyin: 'shuǐ', meaning: 'Nước', emoji: '💧', tip: 'Nhìn như dòng suối đang chảy xuống ở giữa!', exampleHanzi: '我想喝水。', examplePinyin: 'Wǒ xiǎng hē shuǐ.', exampleMeaning: 'Tớ muốn uống nước.', category: 'Đồ ăn' },
  { id: 'niunai', hanzi: '牛奶', pinyin: 'niúnǎi', meaning: 'Sữa bò', emoji: '🥛', tip: '牛 (bò) + 奶 (sữa).', exampleHanzi: '我每天喝牛奶。', examplePinyin: 'Wǒ měitiān hē niúnǎi.', exampleMeaning: 'Tớ uống sữa mỗi ngày.', category: 'Đồ ăn' },
  { id: 'mifan', hanzi: '米饭', pinyin: 'mǐfàn', meaning: 'Cơm', emoji: '🍚', tip: '米 là hạt gạo trắng tinh.', exampleHanzi: '我想吃米饭。', examplePinyin: 'Wǒ xiǎng chī mǐfàn.', exampleMeaning: 'Tớ muốn ăn cơm.', category: 'Đồ ăn' },
  { id: 'miantiao', hanzi: '面条', pinyin: 'miàntiáo', meaning: 'Mì sợi', emoji: '🍜', tip: '面 (bột mì) + 条 (sợi dài).', exampleHanzi: '面条很好吃！', examplePinyin: 'Miàntiáo hěn hǎochī!', exampleMeaning: 'Mì rất ngon!', category: 'Đồ ăn' },
  { id: 'pingguo', hanzi: '苹果', pinyin: 'píngguǒ', meaning: 'Quả táo', emoji: '🍎', tip: 'Chữ 苹果 có bộ thảo 艹 ở trên đầu (cây cỏ).', exampleHanzi: '我喜欢吃苹果。', examplePinyin: 'Wǒ xǐhuan chī píngguǒ.', exampleMeaning: 'Tớ thích ăn táo.', category: 'Đồ ăn' },
  { id: 'chi', hanzi: '吃', pinyin: 'chī', meaning: 'Ăn', emoji: '😋', tip: 'Bên trái có chữ 口 (cái miệng) để ăn ngon!', exampleHanzi: '你吃什么？', examplePinyin: 'Nǐ chī shénme?', exampleMeaning: 'Cậu ăn gì thế?', category: 'Đồ ăn' },
  { id: 'he', hanzi: '喝', pinyin: 'hē', meaning: 'Uống', emoji: '🥤', tip: 'Cũng có chữ 口 (cái miệng) giống chữ 吃!', exampleHanzi: '我喝牛奶。', examplePinyin: 'Wǒ hē niúnǎi.', exampleMeaning: 'Tớ uống sữa.', category: 'Đồ ăn' },
  { id: 'haochi', hanzi: '好吃', pinyin: 'hǎochī', meaning: 'Ngon', emoji: '🤤', tip: '好 (tốt) + 吃 (ăn) = Ăn ngon tuyệt!', exampleHanzi: '苹果很好吃！', examplePinyin: 'Píngguǒ hěn hǎochī!', exampleMeaning: 'Táo rất ngon!', category: 'Đồ ăn' },

  // Unit 6: School & Friends (6)
  { id: 'laoshi', hanzi: '老师', pinyin: 'lǎoshī', meaning: 'Thầy / Cô giáo', emoji: '👩‍🏫', tip: 'Gặp thầy cô bé nói "老师好！" nhé.', exampleHanzi: '老师好！', examplePinyin: 'Lǎoshī hǎo!', exampleMeaning: 'Em chào thầy/cô ạ!', category: 'Trường học' },
  { id: 'xuesheng', hanzi: '学生', pinyin: 'xuéshēng', meaning: 'Học sinh', emoji: '🎒', tip: '学 là học tập.', exampleHanzi: '我是小学生。', examplePinyin: 'Wǒ shì xiǎo xuéshēng.', exampleMeaning: 'Tớ là học sinh tiểu học.', category: 'Trường học' },
  { id: 'pengyou', hanzi: '朋友', pinyin: 'péngyou', meaning: 'Bạn bè', emoji: '🤝', tip: 'Chữ 朋 gồm 2 chữ 月 đứng cạnh nhau như đôi bạn!', exampleHanzi: '你是我的好朋友。', examplePinyin: 'Nǐ shì wǒ de hǎo péngyou.', exampleMeaning: 'Cậu là bạn tốt của tớ.', category: 'Trường học' },
  { id: 'shu', hanzi: '书', pinyin: 'shū', meaning: 'Quyển sách', emoji: '📘', tip: 'Nhớ cuộn lưỡi nhẹ khi đọc "shū".', exampleHanzi: '我喜欢看书。', examplePinyin: 'Wǒ xǐhuan kànshū.', exampleMeaning: 'Tớ thích đọc sách.', category: 'Trường học' },
  { id: 'xuexiao', hanzi: '学校', pinyin: 'xuéxiào', meaning: 'Trường học', emoji: '🏫', tip: 'Nơi bé gặp thầy cô và bạn bè mỗi ngày.', exampleHanzi: '我去学校。', examplePinyin: 'Wǒ qù xuéxiào.', exampleMeaning: 'Tớ đi đến trường.', category: 'Trường học' },
  { id: 'kanshu', hanzi: '看书', pinyin: 'kànshū', meaning: 'Đọc sách', emoji: '📖', tip: '看 (nhìn/đọc) + 书 (sách).', exampleHanzi: '我在看书。', examplePinyin: 'Wǒ zài kànshū.', exampleMeaning: 'Tớ đang đọc sách.', category: 'Trường học' },

  // Unit 7: Weather & Seasons (6)
  { id: 'tianqi', hanzi: '天气', pinyin: 'tiānqì', meaning: 'Thời tiết', emoji: '🌤️', tip: '天 là bầu trời, 气 là khí trời.', exampleHanzi: '今天天气很好！', examplePinyin: 'Jīntiān tiānqì hěn hǎo!', exampleMeaning: 'Hôm nay thời tiết rất đẹp!', category: 'Thời tiết' },
  { id: 'taiyang', hanzi: '太阳', pinyin: 'tàiyáng', meaning: 'Mặt trời', emoji: '☀️', tip: 'Tỏa ánh nắng ấm áp cho bé đi học.', exampleHanzi: '太阳出来了！', examplePinyin: 'Tàiyáng chūlái le!', exampleMeaning: 'Mặt trời mọc rồi!', category: 'Thời tiết' },
  { id: 'xiayu', hanzi: '下雨', pinyin: 'xiàyǔ', meaning: 'Trời mưa', emoji: '🌧️', tip: 'Chữ 雨 có 4 giọt mưa tí tách rơi bên trong!', exampleHanzi: '今天下雨了。', examplePinyin: 'Jīntiān xiàyǔ le.', exampleMeaning: 'Hôm nay trời mưa rồi.', category: 'Thời tiết' },
  { id: 're', hanzi: '热', pinyin: 'rè', meaning: 'Nóng', emoji: '🥵', tip: '4 chấm lửa bên dưới báo hiệu trời nóng lắm!', exampleHanzi: '夏天很热。', examplePinyin: 'Xiàtiān hěn rè.', exampleMeaning: 'Mùa hè rất nóng.', category: 'Thời tiết' },
  { id: 'leng', hanzi: '冷', pinyin: 'lěng', meaning: 'Lạnh', emoji: '🥶', tip: '2 nét chấm băng bên trái gợi cảm giác se lạnh.', exampleHanzi: '冬天很冷。', examplePinyin: 'Dōngtiān hěn lěng.', exampleMeaning: 'Mùa đông rất lạnh.', category: 'Thời tiết' },
  { id: 'jintian', hanzi: '今天', pinyin: 'jīntiān', meaning: 'Hôm nay', emoji: '📅', tip: '今 (bây giờ) + 天 (ngày) = Hôm nay.', exampleHanzi: '今天很开心！', examplePinyin: 'Jīntiān hěn kāixīn!', exampleMeaning: 'Hôm nay rất vui!', category: 'Thời tiết' },

  // Unit 8: Hobbies (6)
  { id: 'xihuan', hanzi: '喜欢', pinyin: 'xǐhuan', meaning: 'Thích', emoji: '💖', tip: 'Chữ 欢 đọc thanh nhẹ, nói về điều bé mê!', exampleHanzi: '我喜欢学中文。', examplePinyin: 'Wǒ xǐhuan xué Zhōngwén.', exampleMeaning: 'Tớ thích học tiếng Trung.', category: 'Sở thích' },
  { id: 'tiqiu', hanzi: '踢球', pinyin: 'tīqiú', meaning: 'Đá bóng', emoji: '⚽', tip: 'Chữ 踢 có bộ chân 足 (đá bằng chân).', exampleHanzi: '我们去踢球吧！', examplePinyin: 'Wǒmen qù tīqiú ba!', exampleMeaning: 'Chúng mình đi đá bóng nhé!', category: 'Sở thích' },
  { id: 'huahua', hanzi: '画画', pinyin: 'huàhuà', meaning: 'Vẽ tranh', emoji: '🎨', tip: 'Cả hai chữ đều thanh 4 mạnh mẽ.', exampleHanzi: '我喜欢画画。', examplePinyin: 'Wǒ xǐhuan huàhuà.', exampleMeaning: 'Tớ thích vẽ tranh.', category: 'Sở thích' },
  { id: 'changge', hanzi: '唱歌', pinyin: 'chànggē', meaning: 'Hát', emoji: '🎤', tip: 'Lại gặp chữ 口 (miệng) trong chữ 唱!', exampleHanzi: '姐姐喜欢唱歌。', examplePinyin: 'Jiějie xǐhuan chànggē.', exampleMeaning: 'Chị gái thích hát.', category: 'Sở thích' },
  { id: 'youyong', hanzi: '游泳', pinyin: 'yóuyǒng', meaning: 'Bơi lội', emoji: '🏊', tip: 'Cả hai chữ đều có 3 giọt nước 氵 bên trái!', exampleHanzi: '夏天我去游泳。', examplePinyin: 'Xiàtiān wǒ qù yóuyǒng.', exampleMeaning: 'Mùa hè tớ đi bơi.', category: 'Sở thích' },
  { id: 'kaixin', hanzi: '开心', pinyin: 'kāixīn', meaning: 'Vui vẻ', emoji: '😄', tip: '开 (mở) + 心 (trái tim) = Mở lòng vui tươi!', exampleHanzi: '我今天很开心！', examplePinyin: 'Wǒ jīntiān hěn kāixīn!', exampleMeaning: 'Hôm nay tớ rất vui!', category: 'Sở thích' },

  // Unit 9: Body Parts (Level 2) (6)
  { id: 'yanjing', hanzi: '眼睛', pinyin: 'yǎnjing', meaning: 'Đôi mắt', emoji: '👀', tip: 'Cả hai chữ đều có bộ 目 (mắt) ở bên trái!', exampleHanzi: '我的眼睛很大。', examplePinyin: 'Wǒ de yǎnjing hěn dà.', exampleMeaning: 'Đôi mắt tớ rất to.', category: 'Cơ thể' },
  { id: 'erduo', hanzi: '耳朵', pinyin: 'ěrduo', meaning: 'Đôi tai', emoji: '👂', tip: 'Đôi tai để nghe ChaoBao đọc tiếng Trung thật rõ!', exampleHanzi: '用耳朵听。', examplePinyin: 'Yòng ěrduo tīng.', exampleMeaning: 'Dùng tai để lắng nghe.', category: 'Cơ thể' },
  { id: 'bizi', hanzi: '鼻子', pinyin: 'bízi', meaning: 'Cái mũi', emoji: '👃', tip: 'Chữ sau 子 đọc thanh nhẹ nhé bé.', exampleHanzi: '小狗的鼻子。', examplePinyin: 'Xiǎo gǒu de bízi.', exampleMeaning: 'Cái mũi của cún con.', category: 'Cơ thể' },
  { id: 'zuiba', hanzi: '嘴巴', pinyin: 'zuǐba', meaning: 'Cái miệng', emoji: '👄', tip: 'Cả hai chữ đều có bộ 口 (cái miệng) ở bên trái!', exampleHanzi: '张开嘴巴。', examplePinyin: 'Zhāngkāi zuǐba.', exampleMeaning: 'Há miệng ra nào.', category: 'Cơ thể' },
  { id: 'shou', hanzi: '手', pinyin: 'shǒu', meaning: 'Bàn tay', emoji: '✋', tip: 'Chữ 手 giống 3 ngón tay đang xòe ra!', exampleHanzi: '洗洗手。', examplePinyin: 'Xǐxǐ shǒu.', exampleMeaning: 'Rửa tay sạch nhé.', category: 'Cơ thể' },
  { id: 'jiao', hanzi: '脚', pinyin: 'jiǎo', meaning: 'Bàn chân', emoji: '🦶', tip: 'Dùng bàn chân để chạy nhảy và đá bóng!', exampleHanzi: '我的脚。', examplePinyin: 'Wǒ de jiǎo.', exampleMeaning: 'Bàn chân của tớ.', category: 'Cơ thể' },

  // Unit 10: Transport & Places (Level 3) (6)
  { id: 'qiche', hanzi: '汽车', pinyin: 'qìchē', meaning: 'Ô tô', emoji: '🚗', tip: '车 (xe) nhìn từ trên xuống như 2 bánh xe nối trục!', exampleHanzi: '爸爸开汽车。', examplePinyin: 'Bàba kāi qìchē.', exampleMeaning: 'Bố lái ô tô.', category: 'Giao thông' },
  { id: 'feiji', hanzi: '飞机', pinyin: 'fēijī', meaning: 'Máy bay', emoji: '✈️', tip: '飞 (bay) nhìn giống đôi cánh chim bay lên trời.', exampleHanzi: '飞机在天上飞。', examplePinyin: 'Fēijī zài tiānshàng fēi.', exampleMeaning: 'Máy bay bay trên trời.', category: 'Giao thông' },
  { id: 'gongjiao', hanzi: '公交车', pinyin: 'gōngjiāochē', meaning: 'Xe buýt', emoji: '🚌', tip: 'Phương tiện công cộng to rộng đưa bé đi chơi.', exampleHanzi: '我坐公交车。', examplePinyin: 'Wǒ zuò gōngjiāochē.', exampleMeaning: 'Tớ đi xe buýt.', category: 'Giao thông' },
  { id: 'zixingche', hanzi: '自行车', pinyin: 'zìxíngchē', meaning: 'Xe đạp', emoji: '🚲', tip: 'Nghĩa là "xe tự đi bằng sức mình"!', exampleHanzi: '我喜欢骑自行车。', examplePinyin: 'Wǒ xǐhuan qí zìxíngchē.', exampleMeaning: 'Tớ thích đạp xe.', category: 'Giao thông' },
  { id: 'gongyuan', hanzi: '公园', pinyin: 'gōngyuán', meaning: 'Công viên', emoji: '🌳', tip: 'Nơi nhiều cây xanh và trò chơi vui nhộn!', exampleHanzi: '我们去公园吧！', examplePinyin: 'Wǒmen qù gōngyuán ba!', exampleMeaning: 'Chúng mình đi công viên nhé!', category: 'Giao thông' },
  { id: 'huoche', hanzi: '火车', pinyin: 'huǒchē', meaning: 'Tàu hỏa', emoji: '🚂', tip: '火 (lửa) + 车 (xe) = Xe lửa chạy xình xịch!', exampleHanzi: '火车很快。', examplePinyin: 'Huǒchē hěn kuài.', exampleMeaning: 'Tàu hỏa chạy rất nhanh.', category: 'Giao thông' },

  // Unit 11: Time & Daily Routine (Level 3) (6)
  { id: 'mingtian', hanzi: '明天', pinyin: 'míngtiān', meaning: 'Ngày mai', emoji: '📆', tip: 'Chữ 明 ghép 日 (mặt trời) + 月 (mặt trăng) = sáng rỡ!', exampleHanzi: '明天见！', examplePinyin: 'Míngtiān jiàn!', exampleMeaning: 'Ngày mai gặp lại nhé!', category: 'Thời gian' },
  { id: 'zuotian', hanzi: '昨天', pinyin: 'zuótiān', meaning: 'Hôm qua', emoji: '⏮️', tip: 'Có bộ 日 (ngày) nhắc chuyện đã qua.', exampleHanzi: '昨天我去学校。', examplePinyin: 'Zuótiān wǒ qù xuéxiào.', exampleMeaning: 'Hôm qua tớ đi học.', category: 'Thời gian' },
  { id: 'qichuang', hanzi: '起床', pinyin: 'qǐchuáng', meaning: 'Thức dậy', emoji: '⏰', tip: '起 (dậy) + 床 (giường) = Bước ra khỏi giường!', exampleHanzi: '我七点起床。', examplePinyin: 'Wǒ qī diǎn qǐchuáng.', exampleMeaning: 'Tớ thức dậy lúc 7 giờ.', category: 'Thời gian' },
  { id: 'shuijiao', hanzi: '睡觉', pinyin: 'shuìjiào', meaning: 'Đi ngủ', emoji: '😴', tip: 'Ngủ sớm để cao lớn và thông minh nhé!', exampleHanzi: '晚安，我要睡觉了。', examplePinyin: "Wǎn'ān, wǒ yào shuìjiào le.", exampleMeaning: 'Chúc ngủ ngon, con đi ngủ đây.', category: 'Thời gian' },
  { id: 'zaofan', hanzi: '早饭', pinyin: 'zǎofàn', meaning: 'Bữa sáng', emoji: '🥐', tip: '早 (sáng sớm) + 饭 (cơm/bữa ăn).', exampleHanzi: '我吃早饭了。', examplePinyin: 'Wǒ chī zǎofàn le.', exampleMeaning: 'Con ăn sáng rồi ạ.', category: 'Thời gian' },
  { id: 'xianzaidi', hanzi: '现在', pinyin: 'xiànzài', meaning: 'Bây giờ', emoji: '🕒', tip: 'Chỉ ngay thời điểm hiện tại.', exampleHanzi: '现在几点了？', examplePinyin: 'Xiànzài jǐ diǎn le?', exampleMeaning: 'Bây giờ mấy giờ rồi?', category: 'Thời gian' },

  // Unit 12: Clothes & Feelings (Level 3) (6)
  { id: 'yifu', hanzi: '衣服', pinyin: 'yīfu', meaning: 'Quần áo', emoji: '👕', tip: 'Chữ sau đọc thanh nhẹ cho tự nhiên nhé!', exampleHanzi: '蓝色的衣服。', examplePinyin: 'Lánsè de yīfu.', exampleMeaning: 'Bộ quần áo màu xanh dương.', category: 'Trang phục' },
  { id: 'maozi', hanzi: '帽子', pinyin: 'màozi', meaning: 'Cái mũ / Nón', emoji: '🧢', tip: 'Đội mũ khi trời nắng để bảo vệ đầu nhé!', exampleHanzi: '我的新帽子。', examplePinyin: 'Wǒ de xīn màozi.', exampleMeaning: 'Chiếc mũ mới của tớ.', category: 'Trang phục' },
  { id: 'xiezi', hanzi: '鞋子', pinyin: 'xiézi', meaning: 'Đôi giày', emoji: '👟', tip: 'Đi giày thể thao chạy thật nhanh nào.', exampleHanzi: '白色的鞋子。', examplePinyin: 'Báisè de xiézi.', exampleMeaning: 'Đôi giày màu trắng.', category: 'Trang phục' },
  { id: 'congming', hanzi: '聪明', pinyin: 'cōngming', meaning: 'Thông minh', emoji: '🧠', tip: 'Lời khen cực chất dành cho Khôi Nguyên!', exampleHanzi: '恢元很聪明！', examplePinyin: 'Huīyuán hěn cōngming!', exampleMeaning: 'Khôi Nguyên rất thông minh!', category: 'Cảm xúc' },
  { id: 'yonggan', hanzi: '勇敢', pinyin: 'yǒnggǎn', meaning: 'Dũng cảm', emoji: '🦁', tip: 'Tự tin nói tiếng Trung mỗi ngày là rất dũng cảm!', exampleHanzi: '我是勇敢的小朋友。', examplePinyin: 'Wǒ shì yǒnggǎn de xiǎo péngyou.', exampleMeaning: 'Tớ là bạn nhỏ dũng cảm.', category: 'Cảm xúc' },
  { id: 'nuli', hanzi: '努力', pinyin: 'nǔlì', meaning: 'Chăm chỉ / Cố gắng', emoji: '🏆', tip: 'Có chữ 力 (sức mạnh) ở dưới và bên phải!', exampleHanzi: '我每天努力学习！', examplePinyin: 'Wǒ měitiān nǔlì xuéxí!', exampleMeaning: 'Tớ chăm chỉ học mỗi ngày!', category: 'Cảm xúc' },
];

const RAW_VOCAB_LIST: VocabItem[] = [
  ...BASE_VOCAB,
  ...HSK2_BOOST_VOCAB,
  ...HSK2_EXTRA_VOCAB,
  ...HSK23_PLUS_VOCAB,
  ...HSK3_BOOST_VOCAB,
  ...HSK3_EXTRA_VOCAB,
  ...HSK23_NEW_VOCAB,
  ...HSK23_MASTER_VOCAB,
  ...HSK23_STANDARD_VOCAB,
  ...HSK23_GRAMMAR_VOCAB,
  ...HSK23_MEGA_VOCAB,
  ...HSK45_VOCAB,
  ...HSK4_EXTRA_VOCAB,
  ...HSK5_STANDARD_VOCAB,
  ...HSK5_VOL2_STANDARD_VOCAB,
  ...HSK5_VOLUME2_VOCAB,
  ...HSK5_EXTRA_VOCAB,
];

const seenVocabIds = new Set<string>();
export const VOCAB_LIST: VocabItem[] = RAW_VOCAB_LIST.filter((v) => {
  if (seenVocabIds.has(v.id)) return false;
  seenVocabIds.add(v.id);
  return true;
});

export const VOCAB_MAP: Record<string, VocabItem> = Object.fromEntries(
  VOCAB_LIST.map((v) => [v.id, v])
);

const HSK2_ID_SET = new Set([
  ...HSK2_BOOST_VOCAB.map((v) => v.id),
  ...HSK2_EXTRA_VOCAB.map((v) => v.id),
  ...HSK23_PLUS_VOCAB.filter((v) => v.id.startsWith('h2p-')).map((v) => v.id),
  ...HSK23_GRAMMAR_VOCAB.filter((v) => v.id.startsWith('h2g-')).map((v) => v.id),
  ...HSK23_MEGA_VOCAB.filter((v) => v.id.startsWith('h2m-')).map((v) => v.id),
]);

const HSK3_ID_SET = new Set([
  ...HSK3_BOOST_VOCAB.map((v) => v.id),
  ...HSK3_EXTRA_VOCAB.map((v) => v.id),
  ...HSK23_PLUS_VOCAB.filter((v) => v.id.startsWith('h3p-')).map((v) => v.id),
  ...HSK23_GRAMMAR_VOCAB.filter((v) => v.id.startsWith('h3g-')).map((v) => v.id),
  ...HSK23_MEGA_VOCAB.filter((v) => v.id.startsWith('h3m-')).map((v) => v.id),
]);

const HSK4_ID_SET = new Set(HSK4_EXTRA_VOCAB.map((v) => v.id));

const HSK5_ALL_ID_SET = new Set([
  ...HSK5_STANDARD_VOCAB.map((v) => v.id),
  ...HSK5_VOL2_STANDARD_VOCAB.map((v) => v.id),
  ...HSK5_VOLUME2_VOCAB.map((v) => v.id),
  ...HSK5_EXTRA_VOCAB.map((v) => v.id),
]);

/**
 * Infers the HSK level (1..5) for any vocabulary item across all data packs.
 */
export function getVocabHskLevel(item: VocabItem): 1 | 2 | 3 | 4 | 5 {
  const cat = item.category ?? '';
  if (HSK5_ALL_ID_SET.has(item.id) || cat.startsWith('HSK 5')) return 5;
  if (HSK4_ID_SET.has(item.id) || cat.startsWith('HSK 4')) return 4;
  if (['Nhà cửa', 'Mua sắm', 'Sức khỏe', 'Thiên nhiên'].includes(cat)) return 4;
  if (['Khoa học', 'Văn hóa', 'Thành ngữ', 'Ước mơ'].includes(cat)) return 5;
  if (HSK3_ID_SET.has(item.id) || cat.startsWith('HSK 3')) return 3;
  if (['Giao thông', 'Thời gian', 'Trang phục', 'Cảm xúc'].includes(cat)) return 3;
  if (HSK2_ID_SET.has(item.id) || cat.startsWith('HSK 2')) return 2;
  if (['Thời tiết', 'Sở thích', 'Cơ thể', 'Học tập', 'Vị trí', 'Địa điểm'].includes(cat)) return 2;
  return 1;
}
