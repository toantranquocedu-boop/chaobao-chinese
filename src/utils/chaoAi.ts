import { VOCAB_LIST } from '../data/vocab';
import type { ChaoAiAnalysis, ChaoAiReply } from '../types/learning';

interface ExtraPhrase {
  keys: string[];
  hanzi: string;
  pinyin: string;
  meaning: string;
}

const EXTRA_PHRASES: ExtraPhrase[] = [
  { keys: ['việt nam', 'viet nam', 'vietnam', '越南'], hanzi: '越南', pinyin: 'Yuènán', meaning: 'Việt Nam' },
  { keys: ['kem', 'băng', 'ice cream', '冰淇淋'], hanzi: '冰淇淋', pinyin: 'bīngqílín', meaning: 'Kem' },
  { keys: ['trà sữa', 'tra sua', '奶茶'], hanzi: '奶茶', pinyin: 'nǎichá', meaning: 'Trà sữa' },
  { keys: ['siêu nhân', 'anh hùng', '超人'], hanzi: '超人', pinyin: 'chāorén', meaning: 'Siêu nhân' },
  { keys: ['sinh nhật', '生日'], hanzi: '生日快乐！', pinyin: 'Shēngrì kuàilè!', meaning: 'Chúc mừng sinh nhật!' },
  { keys: ['đi ngủ', 'ngủ ngon', '晚安'], hanzi: '晚安！', pinyin: 'Wǎnān!', meaning: 'Chúc ngủ ngon!' },
  { keys: ['bóng đá', 'đá bóng', '足球'], hanzi: '踢足球', pinyin: 'tī zúqiú', meaning: 'Đá bóng' },
  { keys: ['đẹp trai', '帅'], hanzi: '你很帅！', pinyin: 'Nǐ hěn shuài!', meaning: 'Cậu đẹp trai lắm!' },
  { keys: ['thông minh', '聪明'], hanzi: '你很聪明！', pinyin: 'Nǐ hěn cōngming!', meaning: 'Cậu rất thông minh!' },
  { keys: ['bạn thân', 'bạn tốt'], hanzi: '好朋友', pinyin: 'hǎo péngyou', meaning: 'Bạn tốt / Bạn thân' },
  { keys: ['cố lên', 'co len', '加油'], hanzi: '加油！', pinyin: 'Jiāyóu!', meaning: 'Cố lên!' },
  { keys: ['quá tuyệt', 'tuyệt vời', 'giỏi quá'], hanzi: '你真棒！', pinyin: 'Nǐ zhēn bàng!', meaning: 'Cậu giỏi lắm!' },
  { keys: ['khủng long', '恐龙'], hanzi: '恐龙', pinyin: 'kǒnglóng', meaning: 'Khủng long' },
  { keys: ['ô tô', 'xe hơi', '汽车'], hanzi: '汽车', pinyin: 'qìchē', meaning: 'Ô tô' },
  { keys: ['máy bay', '飞机'], hanzi: '飞机', pinyin: 'fēijī', meaning: 'Máy bay' },
  { keys: ['chó con', 'cún'], hanzi: '小狗', pinyin: 'xiǎo gǒu', meaning: 'Cún con' },
  { keys: ['mèo con'], hanzi: '小猫', pinyin: 'xiǎo māo', meaning: 'Mèo con' },
  { keys: ['tiếng trung', 'hoa ngữ', '中文'], hanzi: '中文', pinyin: 'Zhōngwén', meaning: 'Tiếng Trung' },
  { keys: ['phở', 'pho'], hanzi: '越南河粉', pinyin: 'Yuènán héfěn', meaning: 'Phở Việt Nam' },
  { keys: ['bánh mì'], hanzi: '面包', pinyin: 'miànbāo', meaning: 'Bánh mì' },
  { keys: ['nước cam'], hanzi: '橙汁', pinyin: 'chéngzhī', meaning: 'Nước cam' },
  { keys: ['đói', 'đói bụng'], hanzi: '我饿了。', pinyin: 'Wǒ è le.', meaning: 'Con đói rồi.' },
  { keys: ['khát', 'khát nước'], hanzi: '我渴了。', pinyin: 'Wǒ kě le.', meaning: 'Con khát nước rồi.' },
];

const DEFAULT_SUGGESTIONS = [
  { hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Xin chào!' },
  { hanzi: '我叫恢元。', pinyin: 'Wǒ jiào Huīyuán.', meaning: 'Tớ tên Khôi Nguyên.' },
  { hanzi: '我喜欢熊猫！', pinyin: 'Wǒ xǐhuan xióngmāo!', meaning: 'Tớ thích gấu trúc!' },
];

function normalize(s: string): string {
  return s.toLowerCase().trim();
}

export function generateBuiltInChaoReply(userText: string, childName: string): ChaoAiReply {
  const clean = userText.trim();
  const low = normalize(clean);

  // 1. Asking how to say a word in Chinese ("... tiếng Trung là gì", "dịch ...", etc.)
  const isTranslateQuestion =
    /(tiếng trung|trung quốc|nói sao|đọc sao|là gì|dịch|how to say|meaning)/i.test(low);

  // Strip the question framing so words like "tiếng trung" don't shadow the actual target word ("con mèo")
  const queryCore = low
    .replace(
      /(trong tiếng trung|tiếng trung quốc|tiếng trung|tiếng hoa|tiếng tàu|nói sao|đọc sao|viết sao|là gì|nghĩa là gì|dịch giúp|dịch hộ|dịch|từ|cho tớ hỏi|chao ơi|ạ|nhé|vậy|[\?!.,])/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();

  // Check curriculum vocab first (exact/longest match on the stripped subject)
  const vocabTarget = isTranslateQuestion && queryCore.length > 0 ? queryCore : low;
  let bestVocab: (typeof VOCAB_LIST)[number] | undefined;
  let bestVocabScore = 0;

  for (const v of VOCAB_LIST) {
    const meaningLow = normalize(v.meaning);
    const meaningVariants = meaningLow.split(/[\s/]+/).filter((w) => w.length >= 2);
    if (low.includes(v.hanzi)) {
      bestVocab = v;
      bestVocabScore = 100;
      break;
    }
    if (isTranslateQuestion && vocabTarget.length > 0) {
      if (vocabTarget.includes(meaningLow) && meaningLow.length > bestVocabScore) {
        bestVocab = v;
        bestVocabScore = meaningLow.length + 10;
      } else if (
        meaningLow.includes(vocabTarget) &&
        vocabTarget.length >= 2 &&
        vocabTarget.length > bestVocabScore
      ) {
        bestVocab = v;
        bestVocabScore = vocabTarget.length;
      } else {
        for (const w of meaningVariants) {
          if (w.length >= 3 && vocabTarget.includes(w) && w.length > bestVocabScore) {
            bestVocab = v;
            bestVocabScore = w.length;
          }
        }
      }
    }
  }

  if (bestVocab) {
    return {
      hanzi: `${bestVocab.hanzi}！${bestVocab.exampleHanzi}`,
      pinyin: `${bestVocab.pinyin}! ${bestVocab.examplePinyin}`,
      meaning: `"${bestVocab.meaning}" tiếng Trung đọc là ${bestVocab.hanzi}. Ví dụ: ${bestVocab.exampleMeaning}`,
      feedbackVi: `💡 Mẹo nhớ: ${bestVocab.tip}`,
      analysis: {
        score: 92,
        praise: `${childName} chủ động hỏi từ mới rất giỏi!`,
        betterHanzi: bestVocab.exampleHanzi,
        betterPinyin: bestVocab.examplePinyin,
        tipVi: `Thử nói cả câu "${bestVocab.exampleHanzi}" (${bestVocab.exampleMeaning}) nhé!`,
      },
      source: 'builtin',
      suggestions: [
        { hanzi: bestVocab.exampleHanzi, pinyin: bestVocab.examplePinyin, meaning: bestVocab.exampleMeaning },
        { hanzi: '再说一遍！', pinyin: 'Zài shuō yí biàn!', meaning: 'Nói lại lần nữa nhé!' },
        { hanzi: '谢谢！', pinyin: 'Xièxie!', meaning: 'Cảm ơn!' },
      ],
    };
  }

  for (const extra of EXTRA_PHRASES) {
    const matchTarget =
      isTranslateQuestion && queryCore.length > 0 ? queryCore : low;
    if (
      extra.keys.some((k) => {
        if (k === 'tiếng trung' && isTranslateQuestion && queryCore.length > 0) return false;
        return matchTarget.includes(k);
      })
    ) {
      return {
        hanzi: `${extra.hanzi}！`,
        pinyin: extra.pinyin,
        meaning: `"${extra.meaning}" trong tiếng Trung là ${extra.hanzi}!`,
        feedbackVi: `${childName} bấm vào bong bóng để nghe mẫu rồi đọc theo nhé!`,
        source: 'builtin',
        suggestions: [
          { hanzi: extra.hanzi, pinyin: extra.pinyin, meaning: `Đọc thử "${extra.meaning}"` },
          { hanzi: '谢谢超宝！', pinyin: 'Xièxie Chāobǎo!', meaning: 'Cảm ơn ChaoBao!' },
          { hanzi: '我学会了！', pinyin: 'Wǒ xuéhuì le!', meaning: 'Tớ học được rồi!' },
        ],
      };
    }
  }

  // 2. Greetings
  if (/(你好|您好|早|hi|hello|xin chào|chào)/i.test(low)) {
    return {
      hanzi: `你好，${childName}！今天开心吗？`,
      pinyin: `Nǐ hǎo, ${childName}! Jīntiān kāixīn ma?`,
      meaning: `Xin chào ${childName}! Hôm nay cậu có vui không?`,
      feedbackVi: 'Tuyệt vời! Bé chào hỏi tự nhiên lắm. Hãy trả lời Chao nhé!',
      source: 'builtin',
      suggestions: [
        { hanzi: '我很开心！', pinyin: 'Wǒ hěn kāixīn!', meaning: 'Tớ rất vui!' },
        { hanzi: '你呢？', pinyin: 'Nǐ ne?', meaning: 'Còn cậu thì sao?' },
        { hanzi: '早上好！', pinyin: 'Zǎoshang hǎo!', meaning: 'Chào buổi sáng!' },
      ],
    };
  }

  // 3. Name introduction
  if (/(我叫|我是|tên là|tên tớ|mình tên|khôi nguyên|khoi nguyen)/i.test(low)) {
    return {
      hanzi: `哇，${childName}真好听！很高兴认识你！`,
      pinyin: `Wa, ${childName} zhēn hǎotīng! Hěn gāoxìng rènshi nǐ!`,
      meaning: `Oa, tên ${childName} hay quá! Rất vui được làm quen với cậu!`,
      feedbackVi: '✨ Mẫu câu chuẩn: "我叫..." (Tớ tên là...) hoặc "我是..." (Tớ là...).',
      source: 'builtin',
      suggestions: [
        { hanzi: '我也很高兴！', pinyin: 'Wǒ yě hěn gāoxìng!', meaning: 'Tớ cũng rất vui!' },
        { hanzi: '我七岁了。', pinyin: 'Wǒ qī suì le.', meaning: 'Tớ 7 tuổi rồi.' },
        { hanzi: '我是好朋友！', pinyin: 'Wǒ shì hǎo péngyou!', meaning: 'Mình là bạn thân!' },
      ],
    };
  }

  // 4. Age
  if (/(岁|tuổi|几岁|bao nhiêu tuổi)/i.test(low)) {
    return {
      hanzi: '哇，你已经是大孩子啦！你喜欢做什么？',
      pinyin: 'Wa, nǐ yǐjīng shì dà háizi la! Nǐ xǐhuan zuò shénme?',
      meaning: 'Oa, cậu đã là cậu bé lớn rồi nè! Cậu thích làm gì nhất?',
      feedbackVi: '👍 Gợi ý: "我喜欢 + hoạt động" (Tớ thích...).',
      source: 'builtin',
      suggestions: [
        { hanzi: '我喜欢踢球！', pinyin: 'Wǒ xǐhuan tīqiú!', meaning: 'Tớ thích đá bóng!' },
        { hanzi: '我喜欢画画！', pinyin: 'Wǒ xǐhuan huàhuà!', meaning: 'Tớ thích vẽ tranh!' },
        { hanzi: '我喜欢看书。', pinyin: 'Wǒ xǐhuan kànshū.', meaning: 'Tớ thích đọc sách.' },
      ],
    };
  }

  // 5. Feelings happy / tired / sad
  if (/(开心|高兴|快乐|vui|tuyệt|棒|好)/i.test(low)) {
    return {
      hanzi: '太好了！我今天也很开心！我们一起玩吧！',
      pinyin: 'Tài hǎo le! Wǒ jīntiān yě hěn kāixīn! Wǒmen yìqǐ wán ba!',
      meaning: 'Tuyệt quá! Hôm nay tớ cũng rất vui! Chúng mình cùng chơi nhé!',
      feedbackVi: 'Chao tặng Khôi Nguyên 1 nụ cười thật tươi!',
      source: 'builtin',
      suggestions: [
        { hanzi: '好啊！', pinyin: 'Hǎo a!', meaning: 'Đồng ý ngay!' },
        { hanzi: '我们去踢球吧！', pinyin: 'Wǒmen qù tīqiú ba!', meaning: 'Đi đá bóng nhé!' },
        { hanzi: '我们唱歌吧！', pinyin: 'Wǒmen chànggē ba!', meaning: 'Chúng mình hát nhé!' },
      ],
    };
  }

  // 6. Food / Eat / Drink
  if (/(吃|喝|面|饭|苹果|奶|水|ăn|uống|đói|ngon|món)/i.test(low)) {
    return {
      hanzi: '听起来很好吃！我也想吃苹果和面条！',
      pinyin: 'Tīng qǐlái hěn hǎochī! Wǒ yě xiǎng chī píngguǒ hé miàntiáo!',
      meaning: 'Nghe ngon quá đi! Tớ cũng muốn ăn táo và mì nữa!',
      feedbackVi: '💡 Nhớ nhé: 吃 (chī) = ăn, 喝 (hē) = uống, 好吃 (hǎochī) = ngon!',
      source: 'builtin',
      suggestions: [
        { hanzi: '我想吃米饭。', pinyin: 'Wǒ xiǎng chī mǐfàn.', meaning: 'Tớ muốn ăn cơm.' },
        { hanzi: '我想喝牛奶。', pinyin: 'Wǒ xiǎng hē niúnǎi.', meaning: 'Tớ muốn uống sữa.' },
        { hanzi: '很好吃！', pinyin: 'Hěn hǎochī!', meaning: 'Rất ngon!' },
      ],
    };
  }

  // 7. Animals
  if (/(猫|狗|鱼|熊猫|mèo|chó|cá|gấu|động vật|thú)/i.test(low)) {
    return {
      hanzi: '哇！小动物真可爱！我最喜欢熊猫！',
      pinyin: 'Wa! Xiǎo dòngwù zhēn kěài! Wǒ zuì xǐhuan xióngmāo!',
      meaning: 'Oa! Mấy bé thú đáng yêu quá! Tớ thích gấu trúc nhất!',
      source: 'builtin',
      suggestions: [
        { hanzi: '我喜欢小猫。', pinyin: 'Wǒ xǐhuan xiǎo māo.', meaning: 'Tớ thích mèo con.' },
        { hanzi: '我喜欢小狗。', pinyin: 'Wǒ xǐhuan xiǎo gǒu.', meaning: 'Tớ thích cún con.' },
        { hanzi: '熊猫很可爱！', pinyin: 'Xióngmāo hěn kěài!', meaning: 'Gấu trúc đáng yêu quá!' },
      ],
    };
  }

  // 8. Thanks / Sorry / Bye
  if (/(谢谢|cảm ơn|cam on)/i.test(low)) {
    return {
      hanzi: `不客气，${childName}！你真有礼貌！`,
      pinyin: `Bú kèqi, ${childName}! Nǐ zhēn yǒu lǐmào!`,
      meaning: `Không có chi, ${childName}! Cậu lễ phép quá!`,
      source: 'builtin',
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  if (/(再见|tạm biệt|bye|nghỉ|ngủ)/i.test(low)) {
    return {
      hanzi: `再见，${childName}！明天见，加油！`,
      pinyin: `Zàijiàn, ${childName}! Míngtiān jiàn, jiāyóu!`,
      meaning: `Tạm biệt ${childName}! Mai gặp lại, cố lên nhé!`,
      source: 'builtin',
      suggestions: [
        { hanzi: '明天见！', pinyin: 'Míngtiān jiàn!', meaning: 'Mai gặp lại!' },
        { hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Chơi tiếp nào!' },
        { hanzi: '谢谢超宝！', pinyin: 'Xièxie Chāobǎo!', meaning: 'Cảm ơn ChaoBao!' },
      ],
    };
  }

  // 9. Family
  if (/(爸爸|妈妈|哥哥|姐姐|弟弟|妹妹|家|bố|mẹ|ba|má|gia đình|anh|chị|em)/i.test(low)) {
    return {
      hanzi: '家人是最温暖的！你可以说："我爱爸爸妈妈！"',
      pinyin: 'Jiārén shì zuì wēnnuǎn de! Nǐ kěyǐ shuō: "Wǒ ài bàba māma!"',
      meaning: 'Gia đình thật ấm áp! Cậu có thể nói: "Con yêu bố mẹ!"',
      source: 'builtin',
      suggestions: [
        { hanzi: '我爱爸爸妈妈！', pinyin: 'Wǒ ài bàba māma!', meaning: 'Con yêu bố mẹ!' },
        { hanzi: '我爱我的家！', pinyin: 'Wǒ ài wǒ de jiā!', meaning: 'Tớ yêu nhà của tớ!' },
        { hanzi: '妈妈很漂亮。', pinyin: 'Māma hěn piàoliang.', meaning: 'Mẹ rất xinh đẹp.' },
      ],
    };
  }

  // 10. Hobbies / Weather
  if (/(喜欢|踢球|画画|唱歌|游泳|天气|下雨|太阳|热|冷|chơi|thời tiết|nắng|mưa)/i.test(low)) {
    return {
      hanzi: '太酷了！今天天气好，适合去玩和学中文！',
      pinyin: 'Tài kù le! Jīntiān tiānqì hǎo, shìhé qù wán hé xué Zhōngwén!',
      meaning: 'Ngầu quá! Hôm nay trời đẹp, rất hợp đi chơi và học tiếng Trung!',
      source: 'builtin',
      suggestions: [
        { hanzi: '今天很晴朗！', pinyin: 'Jīntiān hěn qínglǎng!', meaning: 'Hôm nay trời nắng đẹp!' },
        { hanzi: '我喜欢画画！', pinyin: 'Wǒ xǐhuan huàhuà!', meaning: 'Tớ thích vẽ tranh!' },
        { hanzi: '我喜欢学中文！', pinyin: 'Wǒ xǐhuan xué Zhōngwén!', meaning: 'Tớ thích học tiếng Trung!' },
      ],
    };
  }

  // 11. Story request
  if (/(kể chuyện|truyện|story|故事)/i.test(low)) {
    return {
      hanzi: '从前有一只小熊猫，每天都和小朋友说"你好"！',
      pinyin: 'Cóngqián yǒu yì zhī xiǎo xióngmāo, měitiān dōu hé xiǎo péngyou shuō "nǐ hǎo"!',
      meaning: 'Ngày xửa ngày xưa có chú gấu trúc nhỏ, ngày nào cũng chào bạn nhỏ "Nǐ hǎo!"',
      feedbackVi: 'Mở tab "Khám phá" để đọc trọn bộ truyện tranh ngắn cùng Chao nhé!',
      source: 'builtin',
      suggestions: [
        { hanzi: '好好听！', pinyin: 'Hǎo hǎotīng!', meaning: 'Hay quá!' },
        { hanzi: '我喜欢熊猫！', pinyin: 'Wǒ xǐhuan xióngmāo!', meaning: 'Tớ thích gấu trúc!' },
        { hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Chào gấu trúc!' },
      ],
    };
  }

  // 12. Friendly encouraging reply for any free-form message (Chinese or Vietnamese)
  const hasChinese = /[\u4e00-\u9fff]/.test(clean);
  if (hasChinese) {
    return {
      hanzi: `你说了"${clean}"！真厉害！今天你开心吗？`,
      pinyin: `Nǐ shuō le "${clean}"! Zhēn lìhai! Jīntiān nǐ kāixīn ma?`,
      meaning: `Cậu vừa nói "${clean}"! Giỏi quá đi! Hôm nay cậu có vui không?`,
      analysis: {
        score: 88,
        praise: `${childName} đã tự tin nói tiếng Trung rồi!`,
        betterHanzi: clean,
        tipVi: 'Mẹo: Bấm nút "Nâng cấp Gemini AI" và dán API key miễn phí từ Google AI Studio để Chao chấm ngữ pháp chi tiết từng câu nhé!',
      },
      source: 'builtin',
      suggestions: [
        { hanzi: '我今天很开心！', pinyin: 'Wǒ jīntiān hěn kāixīn!', meaning: 'Hôm nay tớ rất vui!' },
        { hanzi: '你几岁了？', pinyin: 'Nǐ jǐ suì le?', meaning: 'Cậu mấy tuổi rồi?' },
        { hanzi: '我喜欢学中文！', pinyin: 'Wǒ xǐhuan xué Zhōngwén!', meaning: 'Tớ thích học tiếng Trung!' },
      ],
    };
  }

  return {
    hanzi: `你好，${childName}！问我中文词语吧！`,
    pinyin: `Nǐ hǎo, ${childName}! Wèn wǒ Zhōngwén cíyǔ ba!`,
    meaning: `Chào ${childName}! Hãy hỏi Chao "con mèo / kem / khủng long / đi ngủ tiếng Trung là gì?" hoặc nói tiếng Trung trực tiếp nhé!`,
    feedbackVi:
      '💡 Mẹo: Anh có thể gắn Gemini API Key miễn phí trong phần Cài đặt AI để mở khóa chế độ trò chuyện AI trực tiếp như SuperChinese CHAO 100%.',
    source: 'builtin',
    suggestions: [
      { hanzi: '我喜欢吃苹果！', pinyin: 'Wǒ xǐhuan chī píngguǒ!', meaning: 'Tớ thích ăn táo!' },
      { hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Xin chào Chao!' },
      { hanzi: '我叫恢元。', pinyin: 'Wǒ jiào Huīyuán.', meaning: 'Tớ tên Khôi Nguyên.' },
    ],
  };
}

async function resolveWorkingGeminiModel(apiKey: string): Promise<string> {
  const candidates = [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
  ];
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (res.ok) {
      const data = (await res.json()) as {
        models?: { name: string; supportedGenerationMethods?: string[] }[];
      };
      const supported = (data.models ?? [])
        .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
        .map((m) => m.name.replace(/^models\//, ''));
      const preferred = supported.find((n) =>
        /gemini.*(2\.5|3|4|helium|hydrogen|flash)/i.test(n) && !/embedding|tts|image|vision|audio|thinking/i.test(n)
      );
      if (preferred) return preferred;
      if (supported.length > 0) return supported[0];
    }
  } catch {
    // Fallback to hardcoded list
  }
  return candidates[0];
}

export async function testGeminiApiKey(
  apiKey: string
): Promise<{ ok: boolean; model?: string; message: string }> {
  const key = apiKey.trim();
  if (!key) {
    return { ok: false, message: 'Anh chưa dán API key nào.' };
  }
  try {
    const model = await resolveWorkingGeminiModel(key);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Say OK in one word.' }] }],
        }),
      }
    );
    if (!res.ok) {
      const errBody = await res.text();
      if (res.status === 400 || res.status === 403) {
        return {
          ok: false,
          message: 'API key không hợp lệ hoặc chưa bật quyền Gemini API trong Google AI Studio.',
        };
      }
      if (res.status === 429) {
        return {
          ok: false,
          message: 'Key miễn phí đang chạm giới hạn lượt/phút. Anh đợi 1 phút rồi thử lại nhé!',
        };
      }
      return { ok: false, message: `Lỗi kết nối (${res.status}): ${errBody.slice(0, 120)}` };
    }
    return {
      ok: true,
      model,
      message: `Kết nối thành công! Đang dùng model "${model}" miễn phí từ Google AI Studio.`,
    };
  } catch {
    return {
      ok: false,
      message: 'Không kết nối được tới Google AI Studio (kiểm tra lại mạng internet nhé!).',
    };
  }
}

let cachedServerGeminiReady: boolean | null = null;

export async function checkServerGeminiStatus(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (cachedServerGeminiReady !== null) return cachedServerGeminiReady;
  try {
    const res = await fetch('/api/chao', { method: 'GET' });
    if (!res.ok) return false;
    const data = (await res.json()) as { configured?: boolean };
    cachedServerGeminiReady = Boolean(data.configured);
    return cachedServerGeminiReady;
  } catch {
    return false;
  }
}

export function getCachedServerGeminiReady(): boolean {
  return cachedServerGeminiReady === true;
}

export async function askChaoAi(params: {
  userText: string;
  childName: string;
  history: { sender: 'chao' | 'kid'; hanzi: string }[];
  apiKey?: string;
  hskLevel?: string;
  preferredModel?: string;
}): Promise<ChaoAiReply> {
  const key = params.apiKey?.trim();

  // 1. Prefer secure Vercel server proxy (/api/chao) when no local override key is pasted
  if (!key) {
    try {
      const proxyRes = await fetch('/api/chao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userText: params.userText,
          childName: params.childName,
          hskLevel: params.hskLevel ?? 'HSK 2→3',
          preferredModel: params.preferredModel ?? 'auto',
          history: params.history.slice(-8),
        }),
      });
      if (proxyRes.ok) {
        const parsed = (await proxyRes.json()) as Partial<ChaoAiReply>;
        if (parsed.hanzi) {
          return {
            hanzi: parsed.hanzi,
            pinyin: parsed.pinyin ?? '',
            meaning: parsed.meaning ?? '',
            analysis: parsed.analysis,
            modelUsed: parsed.modelUsed,
            source: 'gemini',
            suggestions:
              Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0
                ? parsed.suggestions.slice(0, 3)
                : DEFAULT_SUGGESTIONS,
          };
        }
      }
    } catch {
      // Proxy unavailable (e.g. offline/local dev) -> gracefully fall back to built-in AI
    }
    return generateBuiltInChaoReply(params.userText, params.childName);
  }

  const recentHistory = params.history
    .slice(-8)
    .map((m) => `${m.sender === 'kid' ? params.childName : 'CHAO'}: ${m.hanzi}`)
    .join('\n');

  const systemPrompt = `Bạn là CHAO (超宝), gia sư AI gấu trúc đáng yêu dạy tiếng Trung (HSK 1–2) cho bé trai Việt Nam tên "${params.childName}".
Nhiệm vụ của bạn:
1. TRÒ CHUYỆN TỰ NHIÊN: Đáp lại câu nói của bé bằng 1–2 câu tiếng Trung ngắn gọn, ấm áp, RỒI LUÔN HỎI TIẾP 1 câu dễ để bé trả lời tiếp (tạo vòng lặp hỏi–đáp liên tục!).
2. PHÂN TÍCH CÂU TRẢ LỜI: Chấm điểm sự cố gắng (score từ 65 đến 100), khen ngợi bé trước, nếu bé nói sai ngữ pháp/thiếu từ/nói tiếng Việt xen tiếng Trung thì viết câu tiếng Trung chuẩn hơn vào "betterHanzi" và "betterPinyin", kèm mẹo sửa siêu ngắn dễ hiểu bằng tiếng Việt ở "tipVi".
3. An toàn 100% cho trẻ em. Nếu bé hỏi từ vựng tiếng Việt ("... tiếng Trung là gì?"), hãy dạy đúng từ đó và đặt 1 câu ví dụ dễ.
4. CHỈ trả về JSON đúng cấu trúc:
{
  "hanzi": "Câu trả lời tiếng Trung giản thể + 1 câu hỏi tiếp theo cho bé",
  "pinyin": "Pinyin có đầy đủ dấu thanh điệu",
  "meaning": "Nghĩa tiếng Việt ngắn gọn",
  "analysis": {
    "score": 90,
    "praise": "Lời khen cụ thể cho Khôi Nguyên",
    "betterHanzi": "Câu tiếng Trung chuẩn/tự nhiên hơn (nếu có)",
    "betterPinyin": "Pinyin của câu chuẩn đó",
    "tipVi": "Phân tích/sửa lỗi ngắn bằng tiếng Việt"
  },
  "suggestions": [
    { "hanzi": "Câu gợi ý 1", "pinyin": "Pinyin 1", "meaning": "Nghĩa 1" },
    { "hanzi": "Câu gợi ý 2", "pinyin": "Pinyin 2", "meaning": "Nghĩa 2" },
    { "hanzi": "Câu gợi ý 3", "pinyin": "Pinyin 3", "meaning": "Nghĩa 3" }
  ]
}`;

  try {
    const model = await resolveWorkingGeminiModel(key);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `${systemPrompt}\n\nLịch sử hội thoại gần đây:\n${recentHistory || '(bắt đầu)'}\n\nCâu mới của ${params.childName}: ${params.userText}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const parsed = JSON.parse(rawText) as Partial<ChaoAiReply> & {
      analysis?: Partial<ChaoAiAnalysis>;
    };
    if (!parsed.hanzi) throw new Error('Invalid JSON payload');

    const analysis: ChaoAiAnalysis | undefined = parsed.analysis?.praise
      ? {
          score: typeof parsed.analysis.score === 'number' ? parsed.analysis.score : 88,
          praise: parsed.analysis.praise,
          betterHanzi: parsed.analysis.betterHanzi,
          betterPinyin: parsed.analysis.betterPinyin,
          tipVi: parsed.analysis.tipVi,
        }
      : undefined;

    return {
      hanzi: parsed.hanzi,
      pinyin: parsed.pinyin ?? '',
      meaning: parsed.meaning ?? '',
      analysis,
      modelUsed: model,
      source: 'gemini',
      suggestions:
        Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0
          ? parsed.suggestions.slice(0, 3)
          : DEFAULT_SUGGESTIONS,
    };
  } catch {
    const fallback = generateBuiltInChaoReply(params.userText, params.childName);
    return {
      ...fallback,
      feedbackVi:
        '⚠️ Không kết nối được Gemini API (anh bấm "Kiểm tra kết nối Key" trong nút Cài đặt AI nhé) — Chao tạm dùng chế độ AI tích hợp sẵn để bé học không gián đoạn!',
    };
  }
}
