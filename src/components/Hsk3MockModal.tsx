import { useEffect, useRef, useState } from 'react';
import { Award, Clock, Eye, Sparkles, Trophy, Volume2, X } from 'lucide-react';
import type { EquippedCostume } from '../types/learning';
import { pickRandomPraiseVi, playChime, speakChinese, speakVietnamese } from '../utils/audio';
import { CustomizableCharacter } from './CustomizableCharacter';
import { ToneText } from './ToneText';

interface Hsk3MockModalProps {
  open: boolean;
  childName: string;
  equippedCostume: EquippedCostume;
  speechRate: number;
  soundFx: boolean;
  onClose: () => void;
  onComplete: (xp: number, coins: number) => void;
}

type ExamTier = 'hsk2a' | 'hsk2b' | 'hsk3a' | 'hsk3b';

interface MockQuestion {
  part: string;
  prompt: string;
  hanzi: string;
  pinyin: string;
  options: string[];
  correct: number;
  explainVi: string;
  hasAudio?: boolean;
}

const HSK2_QUESTIONS: MockQuestion[] = [
  {
    part: 'Nghe hiểu · HSK 2',
    prompt: 'Nghe câu gọi món và chọn ý đúng nhất:',
    hanzi: '服务员，我要一碗面条，不要辣。',
    pinyin: 'Fúwùyuán, wǒ yào yì wǎn miàntiáo, bú yào là.',
    options: [
      'Gọi 1 bát mì và không ăn cay',
      'Gọi 2 bát cơm và thêm thật nhiều ớt',
      'Xin thực đơn và tính tiền luôn',
    ],
    correct: 0,
    explainVi: '一碗面条 = 1 bát mì; 不要辣 = không cay.',
    hasAudio: true,
  },
  {
    part: 'Mua sắm · HSK 2',
    prompt: 'Nghe đoạn hỏi giá và chọn đáp án đúng:',
    hanzi: '苹果十块，西瓜十五块，一共二十五块钱。',
    pinyin: 'Píngguǒ shí kuài, xīguā shíwǔ kuài, yígòng èrshíwǔ kuài qián.',
    options: [
      'Tổng cộng hết 25 tệ cho táo và dưa hấu',
      'Quả dưa hấu giá 25 tệ',
      'Chỉ mua táo hết 15 tệ',
    ],
    correct: 0,
    explainVi: '一共 (yígòng) = tổng cộng (10 + 15 = 25 tệ).',
    hasAudio: true,
  },
  {
    part: 'Sinh nhật · HSK 2',
    prompt: 'Câu nào có nghĩa "Tớ tặng bạn một món quà sinh nhật"?',
    hanzi: '?',
    pinyin: '',
    options: [
      '我送给你一个生日礼物。',
      '我买了一个生日蛋糕。',
      '今天是你的生日吗？',
    ],
    correct: 0,
    explainVi: '送给 (sònggěi) = tặng cho; 礼物 (lǐwù) = món quà.',
  },
  {
    part: 'Sức khỏe · HSK 2',
    prompt: 'Câu khuyên nhủ nào nói đúng tự nhiên bằng tiếng Trung?',
    hanzi: '弟弟生病了，医生让他按时 ___，多休息。',
    pinyin: 'Dìdi shēngbìng le, yīshēng ràng tā ànshí ___, duō xiūxi.',
    options: ['吃药 (uống thuốc)', '喝药 (không chuẩn)', '买药 (mua thuốc)'],
    correct: 0,
    explainVi: 'Tiếng Trung nói "吃药" (chīyào) cho hành động uống thuốc.',
  },
  {
    part: 'Thời tiết · HSK 2',
    prompt: 'Đọc câu sau và chọn nghĩa phù hợp:',
    hanzi: '今天天气很好，不冷也不热。',
    pinyin: 'Jīntiān tiānqì hěn hǎo, bù lěng yě bú rè.',
    options: [
      'Hôm nay thời tiết rất đẹp, không lạnh cũng không nóng',
      'Hôm nay trời mưa rất to và lạnh',
      'Ngày mai trời rất nóng nực',
    ],
    correct: 0,
    explainVi: '不冷也不热 = không lạnh cũng không nóng (rất dễ chịu).',
    hasAudio: true,
  },
  {
    part: 'Vị trí · HSK 2',
    prompt: 'Chọn đáp án đúng về vị trí đồ vật:',
    hanzi: '小猫在椅子下面睡觉呢。',
    pinyin: 'Xiǎomāo zài yǐzi xiàmiàn shuìjiào ne.',
    options: [
      'Chú mèo con đang ngủ ở dưới cái ghế',
      'Chú mèo con đang chạy ở trên bàn',
      'Chú mèo con đang ăn cá trong phòng',
    ],
    correct: 0,
    explainVi: '椅子下面 = bên dưới cái ghế.',
    hasAudio: true,
  },
  {
    part: 'Nhà hàng · HSK 2',
    prompt: 'Ăn xong muốn tính tiền trong nhà hàng, bé nói gì?',
    hanzi: '?',
    pinyin: '',
    options: ['服务员，买单！', '请给我菜单。', '我会用筷子。'],
    correct: 0,
    explainVi: '买单 (mǎidān) = tính tiền / thanh toán.',
  },
  {
    part: 'Tiệc vui · HSK 2',
    prompt: 'Điền từ đúng nghĩa "mời bạn đến nhà chơi":',
    hanzi: '周末我 ___ 好朋友来我家吃蛋糕。',
    pinyin: 'Zhōumò wǒ ___ hǎo péngyou lái wǒ jiā chī dàngāo.',
    options: ['邀请 (yāoqǐng)', '买单 (mǎidān)', '生病 (shēngbìng)'],
    correct: 0,
    explainVi: '邀请 (yāoqǐng) = mời ai đó tham gia tiệc hoặc đến nhà.',
  },
  {
    part: 'Khoảng cách · HSK 2',
    prompt: 'Điền giới từ chỉ khoảng cách giữa 2 địa điểm:',
    hanzi: '我家 ___ 学校很近，走路只要十分钟。',
    pinyin: 'Wǒ jiā ___ xuéxiào hěn jìn, zǒulù zhǐ yào shí fēnzhōng.',
    options: ['离 (lí)', '把 (bǎ)', '在 (zài)'],
    correct: 0,
    explainVi: 'Mẫu câu chuẩn: A + 离 + B + 很近/很远.',
    hasAudio: true,
  },
  {
    part: 'Sở thích · HSK 2',
    prompt: 'Chọn nghĩa đúng của câu sau:',
    hanzi: '他喜欢一边听歌一边画画。',
    pinyin: 'Tā xǐhuan yìbiān tīnggē yìbiān huàhuà.',
    options: [
      'Cậu ấy thích vừa nghe nhạc vừa vẽ tranh',
      'Cậu ấy thích đá bóng buổi chiều',
      'Cậu ấy không thích nghe nhạc',
    ],
    correct: 0,
    explainVi: '听歌 = nghe nhạc; 画画 = vẽ tranh.',
  },
];

const HSK3_QUESTIONS: MockQuestion[] = [
  {
    part: 'Nghe hiểu · HSK 3',
    prompt: 'Nghe câu này và chọn nghĩa đúng nhất:',
    hanzi: '因为今天下雨，所以我没去踢球。',
    pinyin: 'Yīnwèi jīntiān xiàyǔ, suǒyǐ wǒ méi qù tīqiú.',
    options: [
      'Vì hôm nay trời mưa nên tớ không đi đá bóng',
      'Tuy trời mưa nhưng tớ vẫn đi đá bóng',
      'Ngày mai nắng đẹp tớ sẽ đi đá bóng',
    ],
    correct: 0,
    explainVi: 'Cặp "因为... 所以..." luôn mang nghĩa "Vì... cho nên...".',
    hasAudio: true,
  },
  {
    part: 'Điền từ nối · HSK 3',
    prompt: 'Chọn từ nối đúng điền vào chỗ trống:',
    hanzi: '虽然这个字很难，___ 我已经学会了！',
    pinyin: 'Suīrán zhège zì hěn nán, ___ wǒ yǐjīng xuéhuì le!',
    options: ['但是 (nhưng)', '因为 (bởi vì)', '如果 (nếu)'],
    correct: 0,
    explainVi: '"虽然" (tuy) luôn đi với "但是" (nhưng)!',
  },
  {
    part: 'Ngữ pháp so sánh · HSK 3',
    prompt: 'Câu nào nói đúng chuẩn HSK 3 nhất?',
    hanzi: '?',
    pinyin: '',
    options: ['飞机比火车更快。', '飞机比火车很快。', '飞机和火车比快。'],
    correct: 0,
    explainVi: 'Trong câu so sánh với "比", KHÔNG dùng "很" — hãy dùng "更" (更快)!',
  },
  {
    part: 'Đọc đoạn ngắn (không Pinyin)',
    prompt: 'Đọc đoạn nhỏ sau: bạn nhỏ làm gì TRƯỚC?',
    hanzi: '每天晚上我先整理书包，然后看书，九点睡觉。',
    pinyin: 'Měitiān wǎnshang wǒ xiān zhěnglǐ shūbāo, ránhòu kànshū, jiǔ diǎn shuìjiào.',
    options: ['Đọc sách (看书)', 'Sắp xếp cặp sách (整理书包)', 'Đi ngủ (睡觉)'],
    correct: 1,
    explainVi: '"先" là "trước tiên" — nên bạn nhỏ sắp xếp cặp trước!',
  },
  {
    part: 'Trải nghiệm (过) · HSK 3',
    prompt: 'Chọn từ diễn tả hành động ĐÃ TỪNG trải qua:',
    hanzi: '我去年去 ___ 北京长城，风景特别美！',
    pinyin: 'Wǒ qùnián qù ___ Běijīng Chángchéng, fēngjǐng tèbié měi!',
    options: ['过 (guò)', '把 (bǎ)', '比 (bǐ)'],
    correct: 0,
    explainVi: 'Động từ + 过 diễn tả trải nghiệm đã từng làm trong quá khứ.',
    hasAudio: true,
  },
  {
    part: 'Cấu trúc 越...越... · HSK 3',
    prompt: 'Chọn nghĩa đúng nhất:',
    hanzi: '中文越学越有意思！',
    pinyin: 'Zhōngwén yuè xué yuè yǒuyìsi!',
    options: [
      'Tiếng Trung càng học càng thú vị!',
      'Tiếng Trung rất khó học!',
      'Hôm nay không học tiếng Trung.',
    ],
    correct: 0,
    explainVi: 'Mẫu câu 越 A 越 B = càng A càng B.',
  },
  {
    part: 'Câu chữ 把 · HSK 3',
    prompt: 'Điền giới từ thích hợp vào câu sau:',
    hanzi: '我已经 ___ 今天的作业全部写完了！',
    pinyin: 'Wǒ yǐjīng ___ jīntiān de zuòyè quánbù xiěwán le!',
    options: ['把 (bǎ)', '比 (bǐ)', '离 (lí)'],
    correct: 0,
    explainVi: 'Câu chữ 把 nhấn mạnh tác động lên đối tượng và kết quả hoàn thành (写完).',
  },
  {
    part: 'Phân biệt 还是 / 或者 · HSK 3',
    prompt: 'Chọn từ đúng cho câu hỏi lựa chọn:',
    hanzi: '请问你想喝牛奶 ___ 喝果汁？',
    pinyin: 'Qǐngwèn nǐ xiǎng hē niúnǎi ___ hē guǒzhī?',
    options: ['还是 (háishi)', '或者 (huòzhě)', '所以 (suǒyǐ)'],
    correct: 0,
    explainVi: 'Trong câu HỎI lựa chọn có dấu "?", luôn dùng 还是.',
    hasAudio: true,
  },
  {
    part: 'Phân biệt 还是 / 或者 · HSK 3',
    prompt: 'Chọn từ đúng cho câu kể gợi ý:',
    hanzi: '周末我们去图书馆看书 ___ 去公园踢球都可以。',
    pinyin: 'Zhōumò wǒmen qù túshūguǎn kànshū ___ qù gōngyuán tīqiú dōu kěyǐ.',
    options: ['或者 (huòzhě)', '还是 (háishi)', '但是 (dànshì)'],
    correct: 0,
    explainVi: 'Trong câu kể khẳng định ("đều được"), luôn dùng 或者!',
  },
  {
    part: 'Phó từ · HSK 3',
    prompt: 'Chọn từ mang nghĩa "cuối cùng cũng đã làm được":',
    hanzi: '练习了两个月，我 ___ 学会写所有 HSK3 汉字了！',
    pinyin: 'Liànxí le liǎng gè yuè, wǒ ___ xuéhuì xiě suǒyǒu HSK3 Hànzì le!',
    options: ['终于 (zhōngyú)', '或者 (huòzhě)', '刚才 (gāngcái)'],
    correct: 0,
    explainVi: '"终于...了" diễn tả niềm vui đạt kết quả sau cố gắng.',
    hasAudio: true,
  },
  {
    part: 'Đọc đoạn ngắn · HSK 3',
    prompt: 'Đọc đoạn văn sau: Bạn nhỏ giải quyết việc khó nhớ chữ Hán bằng cách nào?',
    hanzi: '以前我觉得汉字很难，后来老师告诉我一个好办法：每天复习十分钟，一边读一边写。现在我觉得容易多了！',
    pinyin: 'Yǐqián wǒ juéde Hànzì hěn nán, hòulái lǎoshī gàosu wǒ yí gè hǎo bànfǎ: měitiān fùxí shí fēnzhōng, yìbiān dú yìbiān xiě.',
    options: [
      'Ôn tập 10 phút mỗi ngày, vừa đọc vừa viết',
      'Chỉ nghe nhạc và không viết chữ Hán',
      'Học 1 lần duy nhất mỗi tháng',
    ],
    correct: 0,
    explainVi: '"好办法" là cách hay: 每天复习十分钟，一边读一边写.',
  },
  {
    part: 'Quy tắc bắt buộc · HSK 3',
    prompt: 'Điền từ nhấn mạnh nghĩa "bắt buộc phải":',
    hanzi: '过马路的时候，我们 ___ 先看红绿灯。',
    pinyin: 'Guò mǎlù de shíhou, wǒmen ___ xiān kàn hónglǜdēng.',
    options: ['必须 (bìxū)', '一样 (yíyàng)', '便宜 (piányi)'],
    correct: 0,
    explainVi: '"必须" nhấn mạnh quy tắc an toàn bắt buộc phải tuân theo.',
  },
];

const HSK2_B_QUESTIONS: MockQuestion[] = [
  {
    part: 'Thăm nhà bạn · HSK 2',
    prompt: 'Nghe và chọn ý đúng nhất:',
    hanzi: '这是我第一次去中国朋友家，他请我先喝茶。',
    pinyin: 'Zhè shì wǒ dì yī cì qù Zhōngguó péngyou jiā, tā qǐng wǒ xiān hēchá.',
    options: [
      'Đây là lần đầu tớ đến nhà bạn Trung Quốc và được mời uống trà',
      'Tớ đã đến nhà bạn ấy 5 lần rồi',
      'Bạn ấy không có trà ở nhà',
    ],
    correct: 0,
    explainVi: '第一次 (dì yī cì) = lần đầu tiên; 喝茶 = uống trà.',
    hasAudio: true,
  },
  {
    part: 'Bổ ngữ 得 · HSK 2',
    prompt: 'Chọn trợ từ đúng nối động từ với mức độ:',
    hanzi: '他篮球打 ___ 非常好！',
    pinyin: 'Tā lánqiú dǎ ___ fēicháng hǎo!',
    options: ['得 (de)', '的 (de)', '地 (de)'],
    correct: 0,
    explainVi: 'Động từ + 得 + 很/非常 + Tính từ để khen hoặc đánh giá mức độ.',
  },
  {
    part: 'Tương lai gần · HSK 2',
    prompt: 'Chọn cụm đúng diễn tả việc sắp xảy ra:',
    hanzi: '下星期 ___ 考试了，我们要认真复习。',
    pinyin: 'Xià xīngqī ___ kǎoshì le, wǒmen yào rènzhēn fùxí.',
    options: ['就要 (jiùyào)', '正在 (zhèngzài)', '已经 (yǐjīng)'],
    correct: 0,
    explainVi: '就要 + V + 了 mang nghĩa “sắp… rồi”.',
  },
  {
    part: 'Kết quả nghe hiểu · HSK 2',
    prompt: 'Điền từ đúng nghĩa "nghe hiểu":',
    hanzi: '老师讲的意思我都 ___ 了。',
    pinyin: 'Lǎoshī jiǎng de yìsi wǒ dōu ___ le.',
    options: ['听懂 (tīngdǒng)', '考试 (kǎoshì)', '忘记 (wàngjì)'],
    correct: 0,
    explainVi: '听 (nghe) + 懂 (hiểu) = nghe xong và hiểu rõ.',
    hasAudio: true,
  },
  {
    part: 'Tương phản · HSK 2',
    prompt: 'Điền từ nối đúng đi kèm với "虽然":',
    hanzi: '虽然你忘了，___ 我还记得你的生日。',
    pinyin: 'Suīrán nǐ wàng le, ___ wǒ hái jìde nǐ de shēngrì.',
    options: ['但是 (dànshì)', '所以 (suǒyǐ)', '因为 (yīnwèi)'],
    correct: 0,
    explainVi: 'Cặp cố định: 虽然…但是… (tuy… nhưng…).',
  },
  {
    part: 'Trải nghiệm · HSK 2',
    prompt: 'Hỏi bạn đã từng đi Bắc Kinh chưa:',
    hanzi: '你去 ___ 北京吗？',
    pinyin: 'Nǐ qù ___ Běijīng ma?',
    options: ['过 (guo)', '第 (dì)', '得 (de)'],
    correct: 0,
    explainVi: 'Động từ + 过 nói về trải nghiệm đã từng có trong quá khứ.',
  },
  {
    part: 'Thói quen · HSK 2',
    prompt: 'Chọn nghĩa đúng của câu:',
    hanzi: '我每天早上都去跑步。',
    pinyin: 'Wǒ měitiān zǎoshang dōu qù pǎobù.',
    options: [
      'Mỗi sáng tớ đều đi chạy bộ',
      'Hôm nay tớ ở nhà ngủ nướng',
      'Tối qua tớ đã đi bơi',
    ],
    correct: 0,
    explainVi: '每天 (měitiān) = mỗi ngày; 跑步 = chạy bộ.',
    hasAudio: true,
  },
  {
    part: 'Đang diễn ra · HSK 2',
    prompt: 'Chọn từ diễn tả việc đang xảy ra ngay lúc này:',
    hanzi: '我们 ___ 上中文课呢。',
    pinyin: 'Wǒmen ___ shàng Zhōngwén kè ne.',
    options: ['正在 (zhèngzài)', '就要 (jiùyào)', '第一 (dì yī)'],
    correct: 0,
    explainVi: '正在 + V (+ 呢) = đang làm gì đó ngay lúc này.',
  },
  {
    part: 'Hoàn thành · HSK 2',
    prompt: 'Câu nào nói "Tớ đã làm xong bài tập rồi"?',
    hanzi: '?',
    pinyin: '',
    options: ['我做完作业了。', '我忘记作业了。', '我欢迎作业了。'],
    correct: 0,
    explainVi: '做完 (zuòwán) = làm xong.',
  },
  {
    part: 'Phép lịch sự · HSK 2',
    prompt: 'Chủ nhà chào đón bạn đến chơi nên nói câu nào?',
    hanzi: '?',
    pinyin: '',
    options: ['欢迎你来我家玩！', '这次考试成绩很高。', '请把灯关了。'],
    correct: 0,
    explainVi: '欢迎 = chào đón / hoan nghênh.',
  },
];

const HSK3_B_QUESTIONS: MockQuestion[] = [
  {
    part: 'Câu bị động 被 · HSK 3',
    prompt: 'Nghe câu và chọn nghĩa chính xác:',
    hanzi: '不到十分钟，房间被我们打扫干净了。',
    pinyin: 'Bú dào shí fēnzhōng, fángjiān bèi wǒmen dǎsǎo gānjìng le.',
    options: [
      'Chưa đầy 10 phút, căn phòng đã được chúng tớ dọn sạch',
      'Căn phòng vẫn chưa được quét dọn',
      'Chúng tớ mất 2 tiếng mới dọn xong',
    ],
    correct: 0,
    explainVi: 'Câu bị động 被: Đối tượng + 被 + Người làm + V + Kết quả.',
    hasAudio: true,
  },
  {
    part: 'Câu tồn tại 着 · HSK 3',
    prompt: 'Điền trợ từ trạng thái cho câu tồn tại:',
    hanzi: '桌子上放 ___ 很多饮料和水果。',
    pinyin: 'Zhuōzi shang fàng ___ hěn duō yǐnliào hé shuǐguǒ.',
    options: ['着 (zhe)', '过 (guo)', '被 (bèi)'],
    correct: 0,
    explainVi: 'Nơi chốn + Động từ + 着 dùng tả đồ vật đặt sẵn ở đâu đó.',
  },
  {
    part: 'Biến đổi 越来越 · HSK 3',
    prompt: 'Câu nào viết đúng ngữ pháp HSK 3?',
    hanzi: '?',
    pinyin: '',
    options: [
      '你的中文越来越好了！',
      '你的中文越来越很好了！',
      '你的中文越来好了！',
    ],
    correct: 0,
    explainVi: 'KHÔNG BAO GIỜ đặt 很 sau 越来越 — nói 越来越好!',
  },
  {
    part: 'Câu chữ 把 · HSK 3',
    prompt: 'Trước khi ra ngoài nhắc tắt điều hòa:',
    hanzi: '别忘了 ___ 空调关了！',
    pinyin: 'Bié wàng le ___ kōngtiáo guān le!',
    options: ['把 (bǎ)', '被 (bèi)', '比 (bǐ)'],
    correct: 0,
    explainVi: '把 + tân ngữ + V + kết quả nhấn mạnh tác động lên đồ vật.',
    hasAudio: true,
  },
  {
    part: 'Lựa chọn song song · HSK 3',
    prompt: 'Điền từ đúng cho câu "vừa to lại vừa ngọt":',
    hanzi: '这个西瓜又大 ___ 甜！',
    pinyin: 'Zhège xīguā yòu dà ___ tián!',
    options: ['又 (yòu)', '也 (yě)', '就 (jiù)'],
    correct: 0,
    explainVi: '又 + Adj1 + 又 + Adj2 = vừa… lại vừa…',
  },
  {
    part: 'Hành động song song · HSK 3',
    prompt: 'Chọn nghĩa đúng của câu:',
    hanzi: '她总是笑着跟大家说话，特别热情。',
    pinyin: 'Tā zǒngshì xiàozhe gēn dàjiā shuōhuà, tèbié rèqíng.',
    options: [
      'Bạn ấy luôn mỉm cười nói chuyện, vô cùng nhiệt tình',
      'Bạn ấy rất ngại nói chuyện với người lạ',
      'Bạn ấy vừa chạy bộ vừa nghe nhạc',
    ],
    correct: 0,
    explainVi: '笑着说话 = mỉm cười nói chuyện; 热情 = nhiệt tình.',
  },
  {
    part: 'So sánh bằng · HSK 3',
    prompt: 'Điền từ để nói "hay giống như người Trung Quốc":',
    hanzi: '他的汉语说得跟中国人 ___ 好！',
    pinyin: 'Tā de Hànyǔ shuō de gēn Zhōngguórén ___ hǎo!',
    options: ['一样 (yíyàng)', '一直 (yìzhí)', '一定 (yídìng)'],
    correct: 0,
    explainVi: 'Mẫu A 跟 B 一样 + Adj = A giống như B.',
  },
  {
    part: 'Nối tiếp nhanh · HSK 3',
    prompt: 'Điền cặp từ "hễ về nhà là… ngay":',
    hanzi: '我一回家 ___ 开始复习中文。',
    pinyin: 'Wǒ yì huíjiā ___ kāishǐ fùxí Zhōngwén.',
    options: ['就 (jiù)', '才 (cái)', '还 (hái)'],
    correct: 0,
    explainVi: '一 + V1，就 + V2 diễn tả hai việc nối tiếp tức thì.',
    hasAudio: true,
  },
  {
    part: 'Niềm tin · HSK 3',
    prompt: 'Chọn từ có nghĩa "tin tưởng":',
    hanzi: '我 ___ 你一定能取得好成绩！',
    pinyin: 'Wǒ ___ nǐ yídìng néng qǔdé hǎo chéngjì!',
    options: ['相信 (xiāngxìn)', '影响 (yǐngxiǎng)', '解决 (jiějué)'],
    correct: 0,
    explainVi: '相信 (xiāngxìn) = tin tưởng.',
  },
  {
    part: 'Từ vựng · HSK 3',
    prompt: 'Chọn nghĩa đúng của câu:',
    hanzi: '大家都同意你的好主意。',
    pinyin: 'Dàjiā dōu tóngyì nǐ de hǎo zhǔyi.',
    options: [
      'Mọi người đều đồng ý với ý kiến hay của cậu',
      'Không ai hiểu ý kiến của cậu',
      'Mọi người đang dọn rác trong phòng',
    ],
    correct: 0,
    explainVi: '同意 = đồng ý; 好主意 = ý kiến hay.',
  },
  {
    part: 'Đọc đoạn ngắn · HSK 3',
    prompt: 'Đọc đoạn nhỏ: Tại sao bạn ấy luôn viết chữ Hán đẹp?',
    hanzi: '我每天晚上养成了一个好习惯：先复习生词，再认真写十个汉字。现在我越写越漂亮！',
    pinyin: 'Wǒ měitiān wǎnshang yǎngchéng le yí gè hǎo xíguàn: xiān fùxí shēngcí, zài rènzhēn xiě shí gè Hànzì.',
    options: [
      'Vì có thói quen ôn từ mới rồi viết 10 chữ Hán mỗi tối',
      'Vì chỉ học vào cuối tuần',
      'Vì không bao giờ ôn từ vựng',
    ],
    correct: 0,
    explainVi: '好习惯 = thói quen tốt: 先复习生词，再认真写十个汉字.',
  },
  {
    part: 'Môi trường · HSK 3',
    prompt: 'Điền từ thích hợp nghĩa là "giải quyết xong":',
    hanzi: '这个问题很快就被 ___ 了。',
    pinyin: 'Zhège wèntí hěn kuài jiù bèi ___ le.',
    options: ['解决 (jiějué)', '打扫 (dǎsǎo)', '习惯 (xíguàn)'],
    correct: 0,
    explainVi: '被解决 = được giải quyết.',
  },
];

const EXAM_META: Record<
  ExamTier,
  { title: string; badge: string; subtitle: string; questions: MockQuestion[]; seconds: number; xp: number; coins: number }
> = {
  hsk2a: {
    title: 'HSK 2 · Đề A',
    badge: 'ĐỀ CHUẨN',
    subtitle: '10 câu Nghe · Mua sắm · Nhà hàng · Sinh nhật · Vị trí',
    questions: HSK2_QUESTIONS,
    seconds: 300,
    xp: 60,
    coins: 40,
  },
  hsk2b: {
    title: 'HSK 2 · Đề B',
    badge: 'ĐỀ MỚI',
    subtitle: '10 câu 第 · 得 · 就要…了 · 听懂/做完 · 虽然…但是…',
    questions: HSK2_B_QUESTIONS,
    seconds: 300,
    xp: 70,
    coins: 45,
  },
  hsk3a: {
    title: 'HSK 3 · Đề A',
    badge: 'ĐỀ CHUẨN',
    subtitle: '12 câu 把 · 过 · 越…越… · 还是/或者 · Đọc hiểu',
    questions: HSK3_QUESTIONS,
    seconds: 480,
    xp: 90,
    coins: 60,
  },
  hsk3b: {
    title: 'HSK 3 · Đề B',
    badge: 'ĐỀ MỚI',
    subtitle: '12 câu 被 · 着 · 越来越 · 一边…一边… · 一…就… · 相信',
    questions: HSK3_B_QUESTIONS,
    seconds: 480,
    xp: 100,
    coins: 70,
  },
};

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getShuffledOptionIndices(len: number, seed: string): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function Hsk3MockModal({
  open,
  childName,
  equippedCostume,
  speechRate,
  soundFx,
  onClose,
  onComplete,
}: Hsk3MockModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [tier, setTier] = useState<ExamTier | null>(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [showReview, setShowReview] = useState(false);
  const [peekPinyin, setPeekPinyin] = useState(false);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      setTier(null);
      setStep(0);
      setScore(0);
      setPicked(null);
      setUserAnswers({});
      setShowReview(false);
      setPeekPinyin(false);
      setDone(false);
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const startExam = (chosen: ExamTier) => {
    setTier(chosen);
    setStep(0);
    setScore(0);
    setPicked(null);
    setUserAnswers({});
    setShowReview(false);
    setPeekPinyin(false);
    setDone(false);
    setTimeLeft(EXAM_META[chosen].seconds);
  };

  useEffect(() => {
    if (!open || !tier || done) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setDone(true);
          playChime('complete', soundFx);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [open, tier, done, soundFx]);

  const activeExam = tier ? EXAM_META[tier] : null;
  const questions = activeExam?.questions ?? [];
  const q = questions[step];
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const elapsedSec = activeExam ? Math.max(1, activeExam.seconds - timeLeft) : 0;
  const todayStr = new Date().toLocaleDateString('vi-VN');

  const handlePick = (idx: number) => {
    if (picked !== null || !q) return;
    setPicked(idx);
    setUserAnswers((prev) => ({ ...prev, [step]: idx }));
    if (idx === q.correct) {
      setScore((s) => s + 1);
      playChime('correct', soundFx);
      speakVietnamese(pickRandomPraiseVi(childName));
    } else {
      playChime('wrong', soundFx);
    }
  };

  const handleNext = () => {
    if (!activeExam) return;
    if (step + 1 < questions.length) {
      setStep((s) => s + 1);
      setPicked(null);
      setPeekPinyin(false);
    } else {
      setDone(true);
      playChime('complete', soundFx);
      speakVietnamese(`Chúc mừng ${childName} hoàn thành ${activeExam.title} đạt ${pct} phần trăm!`);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cb-dialog"
      style={{ width: 'min(95vw, 620px)' }}
      aria-labelledby="hsk-mock-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className="dialog-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h1 id="hsk-mock-title" style={{ margin: 0 }}>
            {activeExam ? activeExam.title : 'Phòng Thi Thử HSK 2 & HSK 3'}
          </h1>
          {activeExam && !done && (
            <span className={`mock-timer-badge ${timeLeft <= 60 ? 'is-urgent' : ''}`}>
              <Clock size={14} /> {formatClock(timeLeft)}
            </span>
          )}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={() => dialogRef.current?.close()}
          aria-label="Đóng"
        >
          <X size={20} />
        </button>
      </div>

      <div className="dialog-body">
        {!tier ? (
          <div className="mock-picker-grid">
            {(['hsk2a', 'hsk2b', 'hsk3a', 'hsk3b'] as ExamTier[]).map((id) => {
              const meta = EXAM_META[id];
              return (
                <button
                  key={id}
                  type="button"
                  className="mock-picker-card"
                  onClick={() => startExam(id)}
                >
                  <div className="boutique-kicker">
                    {meta.badge} · {formatClock(meta.seconds)} · {meta.questions.length} câu
                  </div>
                  <h2 className="mock-picker-title">{meta.title}</h2>
                  <p className="mock-picker-sub">{meta.subtitle}</p>
                  <div className="mock-picker-reward">
                    <Trophy size={14} /> +{meta.xp} XP · +{meta.coins} Xu · Giải thích chi tiết
                  </div>
                </button>
              );
            })}
          </div>
        ) : done && activeExam ? (
          <div className="mock-certificate">
            <div className="mock-cert-kicker">
              <Award size={15} /> CHỨNG NHẬN HOÀN THÀNH CHAOBAO
            </div>
            <div className="mock-cert-char">
              <CustomizableCharacter size={112} equipped={equippedCostume} />
            </div>
            <h2 className="mock-cert-name">{childName}</h2>
            <p className="mock-cert-sub">
              Đã hoàn thành xuất sắc <strong>{activeExam.title}</strong>
            </p>
            <div className="mock-cert-metrics">
              <div>
                <strong>
                  {score}/{questions.length}
                </strong>
                <span>Điểm số</span>
              </div>
              <div>
                <strong>{pct}%</strong>
                <span>Độ chính xác</span>
              </div>
              <div>
                <strong>{formatClock(elapsedSec)}</strong>
                <span>Thời gian làm</span>
              </div>
              <div>
                <strong>{todayStr}</strong>
                <span>Ngày cấp</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
              <button
                type="button"
                className="lux-gold-cta"
                onClick={() => {
                  onComplete(activeExam.xp, activeExam.coins);
                  dialogRef.current?.close();
                }}
              >
                <Sparkles size={16} /> Nhận +{activeExam.xp} XP &amp; +{activeExam.coins} Xu
              </button>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => setShowReview((v) => !v)}
              >
                <Eye size={15} /> {showReview ? 'Ẩn xem lại đáp án' : 'Xem lại đáp án & giải thích'}
              </button>
              <button type="button" className="btn btn-soft" onClick={() => setTier(null)}>
                Chọn đề khác
              </button>
            </div>

            {showReview && (
              <div className="mock-review-list">
                {questions.map((item, idx) => {
                  const chosen = userAnswers[idx];
                  const isRight = chosen === item.correct;
                  return (
                    <div
                      key={idx}
                      className={`mock-review-item ${isRight ? 'is-right' : 'is-wrong'}`}
                    >
                      <div className="mock-review-head">
                        <span>Câu {idx + 1} · {item.part}</span>
                        <strong>{isRight ? 'Đúng' : chosen === undefined ? 'Chưa chọn' : 'Cần ôn lại'}</strong>
                      </div>
                      <div className="mock-review-q">{item.prompt}</div>
                      {item.hanzi !== '?' && (
                        <div className="mock-review-hanzi hanzi">{item.hanzi}</div>
                      )}
                      {chosen !== undefined && !isRight && (
                        <div className="mock-review-ans is-user">
                          Bé chọn: {item.options[chosen]}
                        </div>
                      )}
                      <div className="mock-review-ans is-correct">
                        Đáp án đúng: {item.options[item.correct]}
                      </div>
                      <div className="mock-review-exp">{item.explainVi}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : q && activeExam ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="lesson-step-badge" style={{ margin: 0 }}>
                {q.part}
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ink-muted)' }}>
                Câu {step + 1}/{questions.length}
              </span>
            </div>
            <progress className="cb-progress" value={((step + 1) / questions.length) * 100} max={100} />

            <h2 style={{ margin: '14px 0 10px', fontSize: '1.08rem' }}>{q.prompt}</h2>

            {q.hanzi !== '?' && (
              <div className="card" style={{ textAlign: 'center', padding: 16, background: 'var(--surface-soft)', marginBottom: 14 }}>
                <div className="hanzi" style={{ fontSize: '1.48rem', fontWeight: 800, lineHeight: 1.45 }}>
                  {q.hanzi}
                </div>
                {peekPinyin && q.pinyin && (
                  <div style={{ marginTop: 6, fontSize: '0.96rem' }}>
                    <ToneText text={q.pinyin} />
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  {q.hasAudio && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => speakChinese(q.hanzi, speechRate)}
                    >
                      <Volume2 size={15} /> Nghe câu
                    </button>
                  )}
                  {q.pinyin && (
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => setPeekPinyin((v) => !v)}
                    >
                      <Eye size={15} /> {peekPinyin ? 'Ẩn Pinyin' : 'Gợi ý Pinyin'}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {getShuffledOptionIndices(q.options.length, `${tier}-${step}-${q.prompt}`).map((origIdx) => {
                const opt = q.options[origIdx];
                const isRight = picked !== null && origIdx === q.correct;
                const isWrong = picked === origIdx && origIdx !== q.correct;
                return (
                  <button
                    key={origIdx}
                    type="button"
                    disabled={picked !== null}
                    className={`option-card ${isRight ? 'option-card--correct' : isWrong ? 'option-card--wrong' : ''}`}
                    style={{ padding: '12px 14px', textAlign: 'left', alignItems: 'flex-start' }}
                    onClick={() => handlePick(origIdx)}
                  >
                    <strong className="hanzi" style={{ fontSize: '0.98rem' }}>
                      {opt}
                    </strong>
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div style={{ marginTop: 14 }}>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: picked === q.correct ? 'var(--jade-soft)' : 'var(--sun-soft)',
                    color: picked === q.correct ? '#79ebb0' : '#f5db94',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    marginBottom: 12,
                  }}
                >
                  {picked === q.correct ? 'Chính xác! ' : 'Giải thích: '}
                  {q.explainVi}
                </div>
                <button type="button" className="lux-gold-cta" style={{ width: '100%' }} onClick={handleNext}>
                  {step + 1 === questions.length ? 'Xem giấy khen & tổng kết' : 'Câu tiếp theo'}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
