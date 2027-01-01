import { VOCAB_LIST } from '../data/vocab';
import type {
  ChaoAiAnalysis,
  ChaoAiReply,
  ChaoGrammarIssue,
  ChaoTutorMode,
  ChaoWordToken,
} from '../types/learning';
import { normalizePinyinText } from './pinyin';

interface ExtraPhrase {
  keys: string[];
  hanzi: string;
  pinyin: string;
  meaning: string;
  tip?: string;
}

const EXTRA_PHRASES: ExtraPhrase[] = [
  { keys: ['việt nam', 'viet nam', 'vietnam', '越南'], hanzi: '越南', pinyin: 'Yuènán', meaning: 'Việt Nam' },
  { keys: ['trung quốc', 'zhongguo', '中国'], hanzi: '中国', pinyin: 'Zhōngguó', meaning: 'Trung Quốc' },
  { keys: ['bắc kinh', 'beijing', '北京'], hanzi: '北京', pinyin: 'Běijīng', meaning: 'Bắc Kinh' },
  { keys: ['kem', 'ice cream', '冰淇淋'], hanzi: '冰淇淋', pinyin: 'bīngqílín', meaning: 'Kem' },
  { keys: ['trà sữa', 'tra sua', '奶茶'], hanzi: '奶茶', pinyin: 'nǎichá', meaning: 'Trà sữa' },
  { keys: ['siêu nhân', 'anh hùng', '超人'], hanzi: '超人', pinyin: 'chāorén', meaning: 'Siêu nhân' },
  { keys: ['sinh nhật', '生日'], hanzi: '生日快乐！', pinyin: 'Shēngrì kuàilè!', meaning: 'Chúc mừng sinh nhật!' },
  { keys: ['đi ngủ', 'ngủ ngon', '晚安'], hanzi: '晚安！', pinyin: "Wǎn'ān!", meaning: 'Chúc ngủ ngon!' },
  { keys: ['bóng đá', 'đá bóng', '足球'], hanzi: '踢足球', pinyin: 'tī zúqiú', meaning: 'Đá bóng' },
  { keys: ['bóng rổ', '篮球'], hanzi: '打篮球', pinyin: 'dǎ lánqiú', meaning: 'Chơi bóng rổ' },
  { keys: ['bóng bàn', '乒乓球'], hanzi: '打乒乓球', pinyin: 'dǎ pīngpāngqiú', meaning: 'Đánh bóng bàn' },
  { keys: ['đẹp trai', '帅'], hanzi: '你很帅！', pinyin: 'Nǐ hěn shuài!', meaning: 'Cậu đẹp trai lắm!' },
  { keys: ['thông minh', '聪明'], hanzi: '你很聪明！', pinyin: 'Nǐ hěn cōngming!', meaning: 'Cậu rất thông minh!' },
  { keys: ['bạn thân', 'bạn tốt'], hanzi: '好朋友', pinyin: 'hǎo péngyou', meaning: 'Bạn tốt / Bạn thân' },
  { keys: ['cố lên', 'co len', '加油'], hanzi: '加油！', pinyin: 'Jiāyóu!', meaning: 'Cố lên!' },
  { keys: ['quá tuyệt', 'tuyệt vời', 'giỏi quá'], hanzi: '你真棒！', pinyin: 'Nǐ zhēn bàng!', meaning: 'Cậu giỏi lắm!' },
  { keys: ['khủng long', '恐龙'], hanzi: '恐龙', pinyin: 'kǒnglóng', meaning: 'Khủng long' },
  { keys: ['vũ trụ', 'phi hành gia', '宇宙', '宇航员'], hanzi: '宇航员', pinyin: 'yǔhángyuán', meaning: 'Phi hành gia' },
  { keys: ['rô bốt', 'robot', '机器人'], hanzi: '机器人', pinyin: 'jīqìrén', meaning: 'Rô bốt' },
  { keys: ['rồng', 'con rồng', '龙'], hanzi: '中国龙', pinyin: 'Zhōngguó lóng', meaning: 'Rồng Trung Hoa' },
  { keys: ['ô tô', 'xe hơi', '汽车'], hanzi: '汽车', pinyin: 'qìchē', meaning: 'Ô tô' },
  { keys: ['máy bay', '飞机'], hanzi: '飞机', pinyin: 'fēijī', meaning: 'Máy bay' },
  { keys: ['tàu cao tốc', '高铁'], hanzi: '高铁', pinyin: 'gāotiě', meaning: 'Tàu cao tốc' },
  { keys: ['chó con', 'cún'], hanzi: '小狗', pinyin: 'xiǎo gǒu', meaning: 'Cún con' },
  { keys: ['mèo con'], hanzi: '小猫', pinyin: 'xiǎo māo', meaning: 'Mèo con' },
  { keys: ['hổ', 'con hổ', '老虎'], hanzi: '老虎', pinyin: 'lǎohǔ', meaning: 'Con hổ' },
  { keys: ['sư tử', '狮子'], hanzi: '狮子', pinyin: 'shīzi', meaning: 'Sư tử' },
  { keys: ['chim', 'con chim', '小鸟'], hanzi: '小鸟', pinyin: 'xiǎo niǎo', meaning: 'Chim nhỏ' },
  { keys: ['tiếng trung', 'hoa ngữ', '中文'], hanzi: '中文', pinyin: 'Zhōngwén', meaning: 'Tiếng Trung' },
  { keys: ['phở', 'pho'], hanzi: '越南河粉', pinyin: 'Yuènán héfěn', meaning: 'Phở Việt Nam' },
  { keys: ['bánh mì'], hanzi: '面包', pinyin: 'miànbāo', meaning: 'Bánh mì' },
  { keys: ['sủi cảo', 'bánh xếp', '饺子'], hanzi: '饺子', pinyin: 'jiǎozi', meaning: 'Sủi cảo' },
  { keys: ['bánh trung thu', '月饼'], hanzi: '月饼', pinyin: 'yuèbǐng', meaning: 'Bánh Trung thu' },
  { keys: ['nước cam'], hanzi: '橙汁', pinyin: 'chéngzhī', meaning: 'Nước cam' },
  { keys: ['dưa hấu', '西瓜'], hanzi: '西瓜', pinyin: 'xīguā', meaning: 'Dưa hấu' },
  { keys: ['đói', 'đói bụng'], hanzi: '我饿了。', pinyin: 'Wǒ è le.', meaning: 'Con đói rồi.' },
  { keys: ['khát', 'khát nước'], hanzi: '我渴了。', pinyin: 'Wǒ kě le.', meaning: 'Con khát nước rồi.' },
  { keys: ['buồn ngủ'], hanzi: '我困了。', pinyin: 'Wǒ kùn le.', meaning: 'Con buồn ngủ rồi.' },
  { keys: ['mệt', 'mệt mỏi'], hanzi: '我有点儿累。', pinyin: 'Wǒ yǒudiǎnr lèi.', meaning: 'Con hơi mệt.' },
  { keys: ['thư viện', '图书馆'], hanzi: '图书馆', pinyin: 'túshūguǎn', meaning: 'Thư viện' },
  { keys: ['bài tập', '作业'], hanzi: '写作业', pinyin: 'xiě zuòyè', meaning: 'Làm bài tập' },
  { keys: ['kiểm tra', 'thi', '考试'], hanzi: '考试', pinyin: 'kǎoshì', meaning: 'Thi / Kiểm tra' },
  { keys: ['tết', 'chúc mừng năm mới', '春节'], hanzi: '新年快乐！', pinyin: 'Xīnnián kuàilè!', meaning: 'Chúc mừng năm mới!' },
  { keys: ['lì xì', '红包'], hanzi: '红包', pinyin: 'hóngbāo', meaning: 'Bao lì xì' },
  { keys: ['đèn lồng', '灯笼'], hanzi: '红灯笼', pinyin: 'hóng dēnglong', meaning: 'Đèn lồng đỏ' },
  { keys: ['mặt trăng', '月亮'], hanzi: '月亮', pinyin: 'yuèliang', meaning: 'Mặt trăng' },
  { keys: ['ngôi sao', '星星'], hanzi: '星星', pinyin: 'xīngxing', meaning: 'Ngôi sao' },
  { keys: ['bác sĩ', '医生'], hanzi: '医生', pinyin: 'yīshēng', meaning: 'Bác sĩ' },
  { keys: ['siêu thị', '超市'], hanzi: '超市', pinyin: 'chāoshì', meaning: 'Siêu thị' },
  { keys: ['mùa xuân', '春天'], hanzi: '春天', pinyin: 'chūntiān', meaning: 'Mùa xuân' },
  { keys: ['mùa hè', '夏天'], hanzi: '夏天', pinyin: 'xiàtiān', meaning: 'Mùa hè' },
  { keys: ['mùa thu', '秋天'], hanzi: '秋天', pinyin: 'qiūtiān', meaning: 'Mùa thu' },
  { keys: ['mùa đông', '冬天'], hanzi: '冬天', pinyin: 'dōngtiān', meaning: 'Mùa đông' },
  { keys: ['cảm lạnh', '感冒'], hanzi: '感冒', pinyin: 'gǎnmào', meaning: 'Bị cảm lạnh' },
  { keys: ['âm nhạc', 'nghe nhạc', '音乐'], hanzi: '听音乐', pinyin: 'tīng yīnyuè', meaning: 'Nghe nhạc' },
  { keys: ['xem phim', '电影'], hanzi: '看电影', pinyin: 'kàn diànyǐng', meaning: 'Xem phim' },
  { keys: ['du lịch', '旅游'], hanzi: '去旅游', pinyin: 'qù lǚyóu', meaning: 'Đi du lịch' },
  { keys: ['bộ đội', 'cảnh sát', '警察'], hanzi: '警察', pinyin: 'jǐngchá', meaning: 'Cảnh sát' },
  { keys: ['khoa học', '科学'], hanzi: '科学', pinyin: 'kēxué', meaning: 'Khoa học' },
  { keys: ['máy tính', '电脑'], hanzi: '电脑', pinyin: 'diànnǎo', meaning: 'Máy tính' },
];

const DEFAULT_SUGGESTIONS = [
  { hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Xin chào!' },
  { hanzi: '我喜欢熊猫！', pinyin: 'Wǒ xǐhuan xióngmāo!', meaning: 'Tớ thích gấu trúc!' },
  { hanzi: 'Con rồng tiếng Trung là gì?', pinyin: '', meaning: 'Hỏi từ vựng nhanh' },
];

export const MODE_META: Record<
  ChaoTutorMode,
  {
    label: string;
    shortLabel: string;
    description: string;
    placeholder: string;
    starters: { hanzi: string; pinyin: string; meaning: string }[];
  }
> = {
  chat: {
    label: 'Trò chuyện tự do',
    shortLabel: 'Trò chuyện',
    description: 'Nói hoặc gõ tiếng Trung tự nhiên, Chao khen và hỏi nối tiếp liên tục.',
    placeholder: 'Nói hoặc gõ tiếng Trung, hoặc hỏi "khủng long tiếng Trung là gì?"...',
    starters: [
      { hanzi: '你好！今天我很开心！', pinyin: 'Nǐ hǎo! Jīntiān wǒ hěn kāixīn!', meaning: 'Chào Chao, hôm nay tớ rất vui!' },
      { hanzi: '我喜欢踢足球。', pinyin: 'Wǒ xǐhuan tī zúqiú.', meaning: 'Tớ thích đá bóng.' },
      { hanzi: 'Siêu nhân tiếng Trung là gì?', pinyin: '', meaning: 'Hỏi nhanh từ vựng' },
    ],
  },
  reflex: {
    label: 'Phản xạ hỏi đáp',
    shortLabel: 'Phản xạ',
    description: 'Chao đặt câu hỏi đời sống theo cấp HSK, bé bật phản xạ trả lời ngay.',
    placeholder: 'Trả lời thật nhanh bằng tiếng Trung hoặc micro...',
    starters: [
      { hanzi: '我八岁了！', pinyin: 'Wǒ bā suì le!', meaning: 'Tớ 8 tuổi rồi!' },
      { hanzi: '我每天七点起床。', pinyin: 'Wǒ měitiān qī diǎn qǐchuáng.', meaning: 'Tớ dậy lúc 7 giờ mỗi ngày.' },
      { hanzi: '因为下雨，所以我没去公园。', pinyin: 'Yīnwèi xiàyǔ, suǒyǐ wǒ méi qù gōngyuán.', meaning: 'Vì trời mưa nên tớ không đi công viên.' },
    ],
  },
  grammar: {
    label: 'Sửa ngữ pháp Giao tiếp & HSK 5',
    shortLabel: 'Ngữ pháp',
    description: 'Gửi câu tiếng Trung bất kỳ — Chao soi lỗi trực tiếp và gợi ý nâng cấp chuẩn HSK 5.',
    placeholder: 'Gõ câu tiếng Trung để Chao sửa lỗi và nâng cấp chuẩn HSK 5...',
    starters: [
      { hanzi: '飞机比火车很快。', pinyin: 'Fēijī bǐ huǒchē hěn kuài.', meaning: 'Thử sửa lỗi 比 + 很' },
      { hanzi: '你昨天去哪里吗？', pinyin: 'Nǐ zuótiān qù nǎlǐ ma?', meaning: 'Thử sửa lỗi từ hỏi + 吗' },
      { hanzi: '虽然有点累，但是我很开心。', pinyin: 'Suīrán yǒudiǎn lèi, dànshì wǒ hěn kāixīn.', meaning: 'Kiểm tra 虽然...但是...' },
    ],
  },
  translate: {
    label: 'Từ điển & dịch thông minh',
    shortLabel: 'Từ điển',
    description: 'Hỏi bất kỳ từ tiếng Việt/Trung nào: nhận Pinyin tách thanh, mẹo nhớ và câu ví dụ.',
    placeholder: 'Nhập từ cần tra, ví dụ: "phi hành gia", "dưa hấu", "thư viện"...',
    starters: [
      { hanzi: 'Con rồng tiếng Trung là gì?', pinyin: '', meaning: 'Tra từ chủ đề văn hóa' },
      { hanzi: 'Phi hành gia tiếng Trung là gì?', pinyin: '', meaning: 'Tra từ vũ trụ' },
      { hanzi: 'Bánh trung thu tiếng Trung là gì?', pinyin: '', meaning: 'Tra từ lễ hội' },
    ],
  },
  story: {
    label: 'Cùng sáng tác truyện',
    shortLabel: 'Kể chuyện',
    description: 'Chao mở đầu câu chuyện, bé viết hoặc nói tiếp câu sau để thành truyện ngắn.',
    placeholder: 'Viết tiếp câu chuyện của bé bằng tiếng Trung...',
    starters: [
      { hanzi: '从前有一只勇敢的小熊猫。', pinyin: 'Cóngqián yǒu yì zhī yǒnggǎn de xiǎo xióngmāo.', meaning: 'Mở đầu truyện gấu trúc' },
      { hanzi: '他去公园找好朋友。', pinyin: 'Tā qù gōngyuán zhǎo hǎo péngyou.', meaning: 'Viết tiếp: đi công viên tìm bạn' },
      { hanzi: '突然，天空中飞来一条金龙！', pinyin: 'Tūrán, tiānkōng zhōng fēi lái yì tiáo jīnlóng!', meaning: 'Bất ngờ rồng vàng bay tới!' },
    ],
  },
};

const REFLEX_QUESTIONS = [
  {
    hanzi: '你今天早上吃了什么？',
    pinyin: 'Nǐ jīntiān zǎoshang chī le shénme?',
    meaning: 'Sáng nay cậu ăn món gì thế?',
    suggestions: [
      { hanzi: '我吃了面包和牛奶。', pinyin: 'Wǒ chī le miànbāo hé niúnǎi.', meaning: 'Tớ ăn bánh mì và uống sữa.' },
      { hanzi: '我吃了一碗面条。', pinyin: 'Wǒ chī le yì wǎn miàntiáo.', meaning: 'Tớ ăn một bát mì.' },
      { hanzi: '我还没吃早饭。', pinyin: 'Wǒ hái méi chī zǎofàn.', meaning: 'Tớ chưa ăn sáng.' },
    ],
  },
  {
    hanzi: '如果明天天气很好，你想做什么？',
    pinyin: 'Rúguǒ míngtiān tiānqì hěn hǎo, nǐ xiǎng zuò shénme?',
    meaning: 'Nếu ngày mai trời đẹp, cậu muốn làm gì?',
    suggestions: [
      { hanzi: '我想去公园踢足球。', pinyin: 'Wǒ xiǎng qù gōngyuán tī zúqiú.', meaning: 'Tớ muốn ra công viên đá bóng.' },
      { hanzi: '我要和爸爸妈妈去旅游。', pinyin: 'Wǒ yào hé bàba māma qù lǚyóu.', meaning: 'Tớ đi du lịch với bố mẹ.' },
      { hanzi: '我想和朋友骑自行车。', pinyin: 'Wǒ xiǎng hé péngyou qí zìxíngchē.', meaning: 'Tớ muốn đạp xe với bạn.' },
    ],
  },
  {
    hanzi: '你觉得中文难不难？为什么？',
    pinyin: 'Nǐ juéde Zhōngwén nán bu nán? Wèishénme?',
    meaning: 'Cậu thấy tiếng Trung khó không? Vì sao?',
    suggestions: [
      { hanzi: '虽然有一点儿难，但是很有趣！', pinyin: 'Suīrán yǒu yìdiǎnr nán, dànshì hěn yǒuqù!', meaning: 'Tuy hơi khó nhưng rất thú vị!' },
      { hanzi: '因为有超宝，所以我学得很快！', pinyin: 'Yīnwèi yǒu Chāobǎo, suǒyǐ wǒ xué de hěn kuài!', meaning: 'Vì có ChaoBao nên tớ học rất nhanh!' },
      { hanzi: '我觉得越来越简单了！', pinyin: 'Wǒ juéde yuèláiyuè jiǎndān le!', meaning: 'Tớ thấy ngày càng dễ rồi!' },
    ],
  },
];

// Build lookup map of curriculum vocab sorted longest-first for greedy Chinese word segmentation
const SORTED_VOCAB = [...VOCAB_LIST].sort((a, b) => b.hanzi.length - a.hanzi.length);

/**
 * Extracts clickable word-by-word tokens from any Chinese reply using our app's
 * curriculum vocabulary so kids can tap any word to hear slow TTS & save to SRS.
 */
export function extractWordBreakdown(hanzi: string, maxTokens = 10): ChaoWordToken[] {
  if (!hanzi) return [];
  const found: ChaoWordToken[] = [];
  const seen = new Set<string>();
  let i = 0;

  while (i < hanzi.length && found.length < maxTokens) {
    let matched = false;
    for (const v of SORTED_VOCAB) {
      if (v.hanzi.length < 1) continue;
      if (hanzi.startsWith(v.hanzi, i)) {
        if (!seen.has(v.hanzi)) {
          seen.add(v.hanzi);
          found.push({
            hanzi: v.hanzi,
            pinyin: normalizePinyinText(v.pinyin),
            meaning: v.meaning,
            vocabId: v.id,
            tip: v.tip,
          });
        }
        i += v.hanzi.length;
        matched = true;
        break;
      }
    }
    if (!matched) i += 1;
  }

  return found;
}

function normalize(s: string): string {
  return s.toLowerCase().trim();
}

/**
 * Deterministic inline grammar & HSK 1-5 rubric analyzer (works instant & offline).
 */
export function analyzeKidSentence(
  userText: string,
  childName: string,
  hskLevel = 'Giao tiếp + HSK 5'
): ChaoAiAnalysis {
  const clean = userText.trim();
  const hasChinese = /[\u4e00-\u9fff]/.test(clean);

  if (!hasChinese) {
    return {
      score: 72,
      originalHanzi: clean,
      praise: `${childName} đặt câu hỏi và giao tiếp rất chủ động!`,
      tipVi: 'Thử nói hoặc gõ câu tiếng Trung tương ứng để Chao soi ngữ pháp trực tiếp nhé.',
      subScores: { grammar: 70, vocab: 76, natural: 70 },
    };
  }

  const issues: ChaoGrammarIssue[] = [];
  let fixed = clean;
  let pattern: string | undefined;
  let penalty = 0;

  // Rule 1: A 比 B 很/非常/十分/太 + Adj (avoid false positive on 十分钟)
  if (/比.{1,8}(很|非常|十分(?!钟)|太)/.test(fixed)) {
    const match = fixed.match(/比(.{1,8})(很|非常|十分(?!钟)|太)/);
    if (match) {
      const adv = match[2];
      fixed = fixed.replace(new RegExp(`(比.{1,8})${adv}`), '$1');
      issues.push({
        wrong: `比…${adv}`,
        right: '比… (+ tính từ trực tiếp)',
        reasonVi: `Trong câu so sánh A 比 B, không dùng “${adv}” trước tính từ (có thể dùng “得多” phía sau).`,
        category: 'grammar',
      });
      pattern = 'A + 比 + B + Tính từ (+ 得多)';
      penalty += 18;
    }
  }

  // Rule 2: Question word + 吗 (e.g. 你去哪里吗？/ 他是谁吗？)
  const qWordMatch = fixed.match(/(什么|哪里|哪儿|谁|怎么|为什么|多少|几岁).{0,6}吗[？?]?$/);
  if (qWordMatch) {
    fixed = fixed.replace(/吗([？?]?)$/, '$1');
    issues.push({
      wrong: `${qWordMatch[1]}…吗`,
      right: `${qWordMatch[1]}… (bỏ 吗)`,
      reasonVi: `Câu đã có từ để hỏi “${qWordMatch[1]}” thì KHÔNG thêm “吗” ở cuối câu.`,
      category: 'grammar',
    });
    pattern = 'Câu hỏi đại từ nghi vấn (không dùng 吗)';
    penalty += 16;
  }

  // Rule 3: 把 + Obj + bare verb without result complement (or missing verb completely)
  const strippedForBa = fixed.replace(/[。！!.]/g, '');
  if (/^[我他她你]把[^了完到好出进开下上放成给]{1,6}[吃喝看写拿放]$/.test(strippedForBa)) {
    fixed = `${strippedForBa}完了。`;
    issues.push({
      wrong: strippedForBa,
      right: `${strippedForBa}完了`,
      reasonVi: 'Câu chữ 把 cần bổ ngữ kết quả hoặc vị trí ở sau động từ (ví dụ: 完了, 好了, 在桌上).',
      category: 'grammar',
    });
    pattern = 'Chủ ngữ + 把 + Tân ngữ + Động từ + Kết quả';
    penalty += 15;
  } else if (/^[我他她你]把[^把吃喝看写拿放做洗打开关放摆挂装给卖买送说读学]{1,6}$/.test(strippedForBa)) {
    fixed = `${strippedForBa}放好了。`;
    issues.push({
      wrong: strippedForBa,
      right: `${strippedForBa} + Động từ + Kết quả`,
      reasonVi: 'Câu chữ 把 không thể dừng ở tân ngữ; cần thêm động từ và bổ ngữ kết quả (ví dụ: 放好了, 吃完了).',
      category: 'grammar',
    });
    pattern = 'Chủ ngữ + 把 + Tân ngữ + Động từ + Kết quả';
    penalty += 16;
  }

  // Rule 4: Common 的/得 confusion after 说/写/跑/跳/学/做 + 很/非常/真
  const deMatch = fixed.match(/(说|写|跑|跳|学|做|唱|画)的(很|非常|真|太|不错|好)/);
  if (deMatch) {
    fixed = fixed.replace(`${deMatch[1]}的${deMatch[2]}`, `${deMatch[1]}得${deMatch[2]}`);
    issues.push({
      wrong: `${deMatch[1]}的${deMatch[2]}`,
      right: `${deMatch[1]}得${deMatch[2]}`,
      reasonVi: 'Trước bổ ngữ trình độ/trạng thái sau động từ phải dùng trợ từ “得”, không dùng “的”.',
      category: 'grammar',
    });
    pattern = 'Động từ + 得 + 很/非常 + Tính từ';
    penalty += 14;
  }

  // Rule 5: Separable verb mistakes (见他面 / 见面他)
  if (/见.{1,3}面/.test(fixed) && !/跟|和|与/.test(fixed)) {
    const m = fixed.match(/见(.{1,3})面/);
    if (m) {
      issues.push({
        wrong: `见${m[1]}面`,
        right: `跟${m[1]}见面`,
        reasonVi: '“见面” là từ ly hợp, khi có đối tượng nên nói “跟/和 + người + 见面”.',
        category: 'word-order',
      });
      fixed = fixed.replace(`见${m[1]}面`, `跟${m[1]}见面`);
      pattern = '跟/和 + A + 见面';
      penalty += 12;
    }
  } else if (/(见面|聊天|道歉|结婚)(他|她|你|我|朋友|老师|妈妈|爸爸)/.test(fixed) && !/跟|和|与/.test(fixed)) {
    const m = fixed.match(/(见面|聊天|道歉|结婚)(他|她|你|我|朋友|老师|妈妈|爸爸)/);
    if (m) {
      issues.push({
        wrong: `${m[1]}${m[2]}`,
        right: `跟${m[2]}${m[1]}`,
        reasonVi: `“${m[1]}” là từ ly hợp, không đặt tân ngữ trực tiếp phía sau; hãy dùng “跟/和 + ${m[2]} + ${m[1]}”.`,
        category: 'word-order',
      });
      fixed = fixed.replace(`${m[1]}${m[2]}`, `跟${m[2]}${m[1]}`);
      pattern = `跟/和 + A + ${m[1]}`;
      penalty += 14;
    }
  }

  // Rule 6: Duplicate degree adverbs (很非常 / 非常很)
  if (/很非常|非常很|太很/.test(fixed)) {
    fixed = fixed.replace(/很非常|非常很/g, '非常').replace(/太很/g, '太');
    issues.push({
      wrong: '很非常 / 非常很',
      right: '非常 (hoặc 很)',
      reasonVi: 'Không đặt hai phó từ mức độ cạnh nhau; chỉ cần giữ một từ nhấn mạnh.',
      category: 'vocab',
    });
    penalty += 12;
  }

  // Rule 7: Vietnamese-style "有 + (很/非常/太) + Tính từ" (e.g. 我有开心 / 今天有很热)
  const youAdjMatch = fixed.match(/有(很|非常|太)?(开心|高兴|漂亮|好吃|难过|忙|累|帅|棒|热|冷)/);
  if (youAdjMatch) {
    const wrongPhrase = youAdjMatch[0];
    const rightPhrase = `${youAdjMatch[1] || '很'}${youAdjMatch[2]}`;
    fixed = fixed.replace(wrongPhrase, rightPhrase);
    issues.push({
      wrong: wrongPhrase,
      right: rightPhrase,
      reasonVi: 'Không dịch chữ “có” thành “有” trước tính từ; tiếng Trung dùng “很” (hoặc 真/非常).',
      category: 'natural',
    });
    pattern = 'Chủ ngữ + 很 + Tính từ';
    penalty += 14;
  }

  // Pattern detection: HSK 3–5 connectors
  let bonus = 0;
  if (/不仅.*(而且|还)/.test(fixed)) {
    pattern = pattern ?? '不仅…而且/还… (không những… mà còn…)';
    bonus = 10;
  } else if (/尽管.*(还是|但是)/.test(fixed)) {
    pattern = pattern ?? '尽管…还是… (dù cho… vẫn…)';
    bonus = 10;
  } else if (/既.*又/.test(fixed)) {
    pattern = pattern ?? '既…又… (vừa… vừa…)';
    bonus = 10;
  } else if (/虽然.*但是/.test(fixed)) {
    pattern = pattern ?? '虽然…但是… (tuy… nhưng…)';
    bonus = 9;
  } else if (/因为.*所以/.test(fixed)) {
    pattern = pattern ?? '因为…所以… (bởi vì… cho nên…)';
    bonus = 8;
  } else if (/如果.*就/.test(fixed)) {
    pattern = pattern ?? '如果…就… (nếu… thì…)';
    bonus = 8;
  } else if (/先.*然后/.test(fixed)) {
    pattern = pattern ?? '先…然后… (trước tiên… sau đó…)';
    bonus = 7;
  } else if (/越来越/.test(fixed)) {
    pattern = pattern ?? '越来越 + Tính từ (ngày càng…)';
    bonus = 7;
  } else if (/把/.test(fixed) && issues.length === 0) {
    pattern = pattern ?? 'Câu chữ 把 (xử lý tân ngữ)';
    bonus = 7;
  } else if (/被/.test(fixed)) {
    pattern = pattern ?? 'Câu bị động chữ 被';
    bonus = 8;
  }

  // Automatic HSK 5 upgrade suggestion (when no complex HSK 5 connector is already used)
  let hsk5UpgradeHanzi: string | undefined;
  let hsk5UpgradePinyin: string | undefined;
  let hsk5NoteVi: string | undefined;
  if (/喜欢/.test(clean) && !/不仅/.test(clean)) {
    hsk5UpgradeHanzi = '我不仅对这个话题很感兴趣，而且希望能深入了解。';
    hsk5UpgradePinyin = 'Wǒ bùjǐn duì zhège huàtí hěn gǎn xìngqù, érqiě xīwàng néng shēnrù liǎojiě.';
    hsk5NoteVi = 'Thay “喜欢” bằng “对…感兴趣” kết hợp “不仅…而且…” giúp câu đạt văn phong HSK 5.';
  } else if (/因为.*所以/.test(clean) && !/由于/.test(clean)) {
    hsk5UpgradeHanzi = fixed.replace('因为', '由于').replace('所以', '因此');
    hsk5UpgradePinyin = undefined;
    hsk5NoteVi = 'Nâng cấp từ nối đời thường “因为…所以…” lên văn viết HSK 5 “由于…因此…”.';
  } else if (/虽然.*但是/.test(clean) && !/尽管/.test(clean)) {
    hsk5UpgradeHanzi = fixed.replace('虽然', '尽管').replace('但是', '然而');
    hsk5UpgradePinyin = undefined;
    hsk5NoteVi = 'Đổi “虽然…但是…” sang “尽管…然而…” cho giọng văn thuyết phục hơn trong bài thi HSK 5.';
  } else if (clean.replace(/[^\u4e00-\u9fff]/g, '').length <= 6 && issues.length === 0) {
    hsk5UpgradeHanzi = '就我个人而言，每天坚持练习会让中文水平稳步提高。';
    hsk5UpgradePinyin = 'Jiù wǒ gèrén ér yán, měitiān jiānchí liànxí huì ràng Zhōngwén shuǐpíng wěnbù tígāo.';
    hsk5NoteVi = 'Mở đầu bằng “就我个人而言” (theo cá nhân tôi) giúp kéo dài câu nói tự nhiên khi thi HSK 5.';
  }

  const len = clean.replace(/[^\u4e00-\u9fff]/g, '').length;
  const base = len >= 10 ? 90 : len >= 5 ? 86 : 82;
  const total = Math.max(55, Math.min(98, base + bonus - penalty));
  const grammarScore = Math.max(52, Math.min(98, total + (issues.length > 0 ? -6 : 2)));
  const vocabScore = Math.max(60, Math.min(99, total + (len >= 8 ? 3 : 0)));
  const naturalScore = Math.max(56, Math.min(98, total + (issues.length > 0 ? -2 : 1)));

  return {
    score: total,
    originalHanzi: clean,
    praise:
      issues.length > 0
        ? `${childName} diễn đạt rất rõ ý! Chao đã khoanh vùng ${issues.length} điểm ngữ pháp để sửa gọn ngay.`
        : pattern
          ? `Xuất sắc! ${childName} vận dụng rất chuẩn cấu trúc ${hskLevel}!`
          : `${childName} viết câu tiếng Trung tự tin và tự nhiên lắm!`,
    betterHanzi: fixed !== clean ? fixed : undefined,
    grammarPattern: pattern,
    issues: issues.length > 0 ? issues : undefined,
    hsk5UpgradeHanzi,
    hsk5UpgradePinyin,
    hsk5NoteVi,
    tipVi:
      issues.length > 0
        ? issues[0].reasonVi
        : pattern
          ? `Cấu trúc hay: ${pattern}. Đọc lại 1 lần để phản xạ tự nhiên nhé!`
          : len < 6
            ? 'Thử nối thêm lý do (因为/由于) hoặc cảm nhận để câu giàu ý hơn chuẩn HSK 5!'
            : 'Câu chuẩn và mượt! Xem thêm gợi ý nâng cấp HSK 5 ngay bên dưới.',
    subScores: {
      grammar: grammarScore,
      vocab: vocabScore,
      natural: naturalScore,
    },
  };
}

export function generateBuiltInChaoReply(
  userText: string,
  childName: string,
  mode: ChaoTutorMode = 'chat',
  hskLevel = 'Giao tiếp + HSK 5'
): ChaoAiReply {
  const clean = userText.trim();
  const low = normalize(clean);
  const hasChinese = /[\u4e00-\u9fff]/.test(clean);

  // Mode: Reflex Q&A
  if (mode === 'reflex') {
    const idx = Math.abs(clean.length + childName.length) % REFLEX_QUESTIONS.length;
    const nextQ = REFLEX_QUESTIONS[idx];
    const analysis = analyzeKidSentence(clean, childName, hskLevel);
    return {
      hanzi: `回答得真快！${nextQ.hanzi}`,
      pinyin: normalizePinyinText(`Huídá de zhēn kuài! ${nextQ.pinyin}`),
      meaning: `Trả lời nhanh quá! Câu tiếp: ${nextQ.meaning}`,
      analysis,
      wordBreakdown: extractWordBreakdown(`回答得真快！${nextQ.hanzi}`),
      mode,
      source: 'builtin',
      suggestions: nextQ.suggestions,
    };
  }

  // Mode: Grammar Coach
  if (mode === 'grammar') {
    const analysis = analyzeKidSentence(clean, childName, hskLevel);
    const fixed = analysis.betterHanzi || (hasChinese ? clean : '因为我每天练习，所以我越来越棒！');
    return {
      hanzi: analysis.betterHanzi
        ? `试试这样说：${analysis.betterHanzi}`
        : `这个句子很棒！再试试一个新句子吧！`,
      pinyin: analysis.betterHanzi
        ? ''
        : 'Zhège jùzi hěn bàng! Zài shìshi yí gè xīn jùzi ba!',
      meaning: analysis.betterHanzi
        ? `Thử nói theo câu chuẩn: ${analysis.betterHanzi}`
        : `Câu này chuẩn rồi! Thử đặt thêm một câu HSK 3 mới nhé!`,
      analysis,
      wordBreakdown: extractWordBreakdown(fixed),
      mode,
      source: 'builtin',
      suggestions: MODE_META.grammar.starters,
    };
  }

  // Mode: Co-op Storytelling
  if (mode === 'story') {
    const analysis = analyzeKidSentence(clean, childName, hskLevel);
    const continuation =
      clean.includes('龙')
        ? {
            hanzi: '金龙笑着送给小熊猫一把发光的玉笛，然后带他飞上月亮！',
            pinyin: 'Jīnlóng xiào zhe sòng gěi xiǎo xióngmāo yì bǎ fāguāng de yùdí, ránhòu dài tā fēi shàng yuèliang!',
            meaning: 'Rồng vàng mỉm cười tặng gấu trúc nhỏ một cây sáo ngọc phát sáng, rồi đưa bạn ấy bay lên mặt trăng!',
          }
        : {
            hanzi: '突然，他们发现了一个装满中文卡片的金色宝箱！接下来会发生什么？',
            pinyin: 'Tūrán, tāmen fāxiàn le yí gè zhuāngmǎn Zhōngwén kǎpiàn de jīnsè bǎoxiāng! Jiēxiàlái huì fāshēng shénme?',
            meaning: 'Bất ngờ, họ tìm thấy một rương báu vàng đầy thẻ tiếng Trung! Chuyện gì sẽ xảy ra tiếp theo?',
          };
    return {
      hanzi: continuation.hanzi,
      pinyin: normalizePinyinText(continuation.pinyin),
      meaning: continuation.meaning,
      analysis,
      wordBreakdown: extractWordBreakdown(continuation.hanzi),
      mode,
      source: 'builtin',
      suggestions: [
        { hanzi: '他们打开宝箱，学会了新词语！', pinyin: 'Tāmen dǎkāi bǎoxiāng, xuéhuì le xīn cíyǔ!', meaning: 'Họ mở rương báu và học được từ mới!' },
        { hanzi: '小熊猫把卡片分给好朋友。', pinyin: 'Xiǎo xióngmāo bǎ kǎpiàn fēn gěi hǎo péngyou.', meaning: 'Gấu trúc nhỏ chia thẻ cho bạn thân.' },
        { hanzi: '最后大家开心地回家了！', pinyin: 'Zuìhòu dàjiā kāixīn de huí jiā le!', meaning: 'Cuối cùng mọi người vui vẻ về nhà!' },
      ],
    };
  }

  // 1. Dictionary / Translate query (always prioritized in 'translate' mode or when asking "... tiếng Trung là gì")
  const isTranslateQuestion =
    mode === 'translate' ||
    /(tiếng trung|trung quốc|nói sao|đọc sao|là gì|dịch|how to say|meaning)/i.test(low);

  const queryCore = low
    .replace(
      /(trong tiếng trung|tiếng trung quốc|tiếng trung|tiếng hoa|tiếng tàu|nói sao|đọc sao|viết sao|là gì|nghĩa là gì|dịch giúp|dịch hộ|dịch|từ|cho tớ hỏi|chao ơi|ạ|nhé|vậy|[?!.,])/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();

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
    const cleanPinyin = normalizePinyinText(bestVocab.pinyin);
    const cleanExPinyin = normalizePinyinText(bestVocab.examplePinyin);
    return {
      hanzi: `${bestVocab.hanzi}！${bestVocab.exampleHanzi}`,
      pinyin: `${cleanPinyin}! ${cleanExPinyin}`,
      meaning: `"${bestVocab.meaning}" tiếng Trung đọc là ${bestVocab.hanzi}. Ví dụ: ${bestVocab.exampleMeaning}`,
      feedbackVi: `Mẹo nhớ: ${bestVocab.tip}`,
      analysis: {
        score: 92,
        praise: `${childName} chủ động tra từ mới rất giỏi!`,
        betterHanzi: bestVocab.exampleHanzi,
        betterPinyin: cleanExPinyin,
        tipVi: `Chạm chip "${bestVocab.hanzi}" bên dưới để nghe chậm hoặc lưu ngay vào Ôn tập!`,
        subScores: { grammar: 90, vocab: 96, natural: 90 },
      },
      wordBreakdown: [
        {
          hanzi: bestVocab.hanzi,
          pinyin: cleanPinyin,
          meaning: bestVocab.meaning,
          vocabId: bestVocab.id,
          tip: bestVocab.tip,
        },
        ...extractWordBreakdown(bestVocab.exampleHanzi, 6).filter(
          (w) => w.hanzi !== bestVocab!.hanzi
        ),
      ],
      mode,
      source: 'builtin',
      suggestions: [
        { hanzi: bestVocab.exampleHanzi, pinyin: cleanExPinyin, meaning: bestVocab.exampleMeaning },
        { hanzi: '再说一遍！', pinyin: 'Zài shuō yí biàn!', meaning: 'Nói lại lần nữa nhé!' },
        { hanzi: '谢谢超宝！', pinyin: 'Xièxie Chāobǎo!', meaning: 'Cảm ơn ChaoBao!' },
      ],
    };
  }

  for (const extra of EXTRA_PHRASES) {
    const matchTarget = isTranslateQuestion && queryCore.length > 0 ? queryCore : low;
    if (
      extra.keys.some((k) => {
        if (k === 'tiếng trung' && isTranslateQuestion && queryCore.length > 0) return false;
        return matchTarget.includes(k);
      })
    ) {
      const cleanPy = normalizePinyinText(extra.pinyin);
      return {
        hanzi: `${extra.hanzi}`,
        pinyin: cleanPy,
        meaning: `"${extra.meaning}" trong tiếng Trung là ${extra.hanzi}!`,
        feedbackVi: extra.tip ?? `${childName} chạm vào bong bóng để nghe mẫu rồi đọc theo nhé!`,
        wordBreakdown: [
          {
            hanzi: extra.hanzi.replace(/[！!。.,]/g, ''),
            pinyin: cleanPy.replace(/[！!。.,]/g, ''),
            meaning: extra.meaning,
          },
        ],
        mode,
        source: 'builtin',
        suggestions: [
          { hanzi: extra.hanzi, pinyin: cleanPy, meaning: `Đọc thử "${extra.meaning}"` },
          { hanzi: '我学会了！', pinyin: 'Wǒ xuéhuì le!', meaning: 'Tớ học được rồi!' },
          { hanzi: '谢谢超宝！', pinyin: 'Xièxie Chāobǎo!', meaning: 'Cảm ơn ChaoBao!' },
        ],
      };
    }
  }

  // 2. Greetings
  if (/(你好|您好|早|hi|hello|xin chào|chào)/i.test(low)) {
    const hanzi = `你好，${childName}！今天开心吗？`;
    return {
      hanzi,
      pinyin: `Nǐ hǎo, ${childName}! Jīntiān kāixīn ma?`,
      meaning: `Xin chào ${childName}! Hôm nay cậu có vui không?`,
      feedbackVi: 'Bé chào hỏi rất tự nhiên! Hãy trả lời cảm xúc hôm nay của bé nhé.',
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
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
    const hanzi = `哇，${childName}真好听！很高兴认识你！`;
    return {
      hanzi,
      pinyin: `Wa, ${childName} zhēn hǎotīng! Hěn gāoxìng rènshi nǐ!`,
      meaning: `Oa, tên ${childName} hay quá! Rất vui được làm quen với cậu!`,
      feedbackVi: 'Mẫu câu chuẩn: "我叫..." (Tớ tên là...) hoặc "我是..." (Tớ là...).',
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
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
    const hanzi = '哇，你已经是大孩子啦！你喜欢做什么？';
    return {
      hanzi,
      pinyin: 'Wa, nǐ yǐjīng shì dà háizi la! Nǐ xǐhuan zuò shénme?',
      meaning: 'Oa, cậu đã là cậu bé lớn rồi nè! Cậu thích làm gì nhất?',
      feedbackVi: 'Gợi ý: "我喜欢 + hoạt động" (Tớ thích...).',
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
      source: 'builtin',
      suggestions: [
        { hanzi: '我喜欢踢球！', pinyin: 'Wǒ xǐhuan tīqiú!', meaning: 'Tớ thích đá bóng!' },
        { hanzi: '我喜欢画画！', pinyin: 'Wǒ xǐhuan huàhuà!', meaning: 'Tớ thích vẽ tranh!' },
        { hanzi: '我喜欢看书。', pinyin: 'Wǒ xǐhuan kànshū.', meaning: 'Tớ thích đọc sách.' },
      ],
    };
  }

  // 5. Feelings
  if (/(开心|高兴|快乐|vui|tuyệt|棒|好)/i.test(low)) {
    const hanzi = '太好了！我今天也很开心！我们一起玩吧！';
    return {
      hanzi,
      pinyin: 'Tài hǎo le! Wǒ jīntiān yě hěn kāixīn! Wǒmen yìqǐ wán ba!',
      meaning: 'Tuyệt quá! Hôm nay tớ cũng rất vui! Chúng mình cùng chơi nhé!',
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
      source: 'builtin',
      suggestions: [
        { hanzi: '好啊！', pinyin: 'Hǎo a!', meaning: 'Đồng ý ngay!' },
        { hanzi: '我们去踢球吧！', pinyin: 'Wǒmen qù tīqiú ba!', meaning: 'Đi đá bóng nhé!' },
        { hanzi: '我们唱歌吧！', pinyin: 'Wǒmen chànggē ba!', meaning: 'Chúng mình hát nhé!' },
      ],
    };
  }

  // 6. Food / Drink
  if (/(吃|喝|面|饭|苹果|奶|水|ăn|uống|đói|ngon|món)/i.test(low)) {
    const hanzi = '听起来很好吃！我也想吃苹果和面条！';
    return {
      hanzi,
      pinyin: 'Tīng qǐlái hěn hǎochī! Wǒ yě xiǎng chī píngguǒ hé miàntiáo!',
      meaning: 'Nghe ngon quá đi! Tớ cũng muốn ăn táo và mì nữa!',
      feedbackVi: 'Nhớ nhé: 吃 (chī) = ăn, 喝 (hē) = uống, 好吃 (hǎochī) = ngon!',
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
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
    const hanzi = '哇！小动物真可爱！我最喜欢熊猫！';
    return {
      hanzi,
      pinyin: "Wa! Xiǎo dòngwù zhēn kě'ài! Wǒ zuì xǐhuan xióngmāo!",
      meaning: 'Oa! Mấy bé thú đáng yêu quá! Tớ thích gấu trúc nhất!',
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
      source: 'builtin',
      suggestions: [
        { hanzi: '我喜欢小猫。', pinyin: 'Wǒ xǐhuan xiǎo māo.', meaning: 'Tớ thích mèo con.' },
        { hanzi: '我喜欢小狗。', pinyin: 'Wǒ xǐhuan xiǎo gǒu.', meaning: 'Tớ thích cún con.' },
        { hanzi: '熊猫很可爱！', pinyin: "Xióngmāo hěn kě'ài!", meaning: 'Gấu trúc đáng yêu quá!' },
      ],
    };
  }

  // 8. Thanks / Bye
  if (/(谢谢|cảm ơn|cam on)/i.test(low)) {
    const hanzi = `不客气，${childName}！你真有礼貌！`;
    return {
      hanzi,
      pinyin: `Bú kèqi, ${childName}! Nǐ zhēn yǒu lǐmào!`,
      meaning: `Không có chi, ${childName}! Cậu lễ phép quá!`,
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
      source: 'builtin',
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  if (/(再见|tạm biệt|bye|nghỉ|ngủ)/i.test(low)) {
    const hanzi = `再见，${childName}！明天见，加油！`;
    return {
      hanzi,
      pinyin: `Zàijiàn, ${childName}! Míngtiān jiàn, jiāyóu!`,
      meaning: `Tạm biệt ${childName}! Mai gặp lại, cố lên nhé!`,
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
      source: 'builtin',
      suggestions: [
        { hanzi: '明天见！', pinyin: 'Míngtiān jiàn!', meaning: 'Mai gặp lại!' },
        { hanzi: '晚安！', pinyin: "Wǎn'ān!", meaning: 'Chúc ngủ ngon!' },
        { hanzi: '谢谢超宝！', pinyin: 'Xièxie Chāobǎo!', meaning: 'Cảm ơn ChaoBao!' },
      ],
    };
  }

  // 9. Family
  if (/(爸爸|妈妈|哥哥|姐姐|弟弟|妹妹|家|bố|mẹ|ba|má|gia đình|anh|chị|em)/i.test(low)) {
    const hanzi = '家人是最温暖的！你可以说："我爱爸爸妈妈！"';
    return {
      hanzi,
      pinyin: 'Jiārén shì zuì wēnnuǎn de! Nǐ kěyǐ shuō: "Wǒ ài bàba māma!"',
      meaning: 'Gia đình thật ấm áp! Cậu có thể nói: "Con yêu bố mẹ!"',
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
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
    const hanzi = '太酷了！今天天气好，适合去玩和学中文！';
    return {
      hanzi,
      pinyin: 'Tài kù le! Jīntiān tiānqì hǎo, shìhé qù wán hé xué Zhōngwén!',
      meaning: 'Ngầu quá! Hôm nay trời đẹp, rất hợp đi chơi và học tiếng Trung!',
      wordBreakdown: extractWordBreakdown(hanzi),
      mode,
      source: 'builtin',
      suggestions: [
        { hanzi: '今天很晴朗！', pinyin: 'Jīntiān hěn qínglǎng!', meaning: 'Hôm nay trời nắng đẹp!' },
        { hanzi: '我喜欢画画！', pinyin: 'Wǒ xǐhuan huàhuà!', meaning: 'Tớ thích vẽ tranh!' },
        { hanzi: '我喜欢学中文！', pinyin: 'Wǒ xǐhuan xué Zhōngwén!', meaning: 'Tớ thích học tiếng Trung!' },
      ],
    };
  }

  // 11. Free-form Chinese
  if (hasChinese) {
    const analysis = analyzeKidSentence(clean, childName, hskLevel);
    const hanzi = `你说了"${clean}"！真厉害！你明天打算做什么？`;
    return {
      hanzi,
      pinyin: `Nǐ shuō le "${clean}"! Zhēn lìhai! Nǐ míngtiān dǎsuàn zuò shénme?`,
      meaning: `Cậu vừa nói "${clean}"! Giỏi quá! Ngày mai cậu dự định làm gì?`,
      analysis,
      wordBreakdown: extractWordBreakdown(clean),
      mode,
      source: 'builtin',
      suggestions: [
        { hanzi: '我明天想去公园！', pinyin: 'Wǒ míngtiān xiǎng qù gōngyuán!', meaning: 'Mai tớ muốn đi công viên!' },
        { hanzi: '我打算复习中文。', pinyin: 'Wǒ dǎsuàn fùxí Zhōngwén.', meaning: 'Tớ định ôn tiếng Trung.' },
        { hanzi: '我今天很开心！', pinyin: 'Wǒ jīntiān hěn kāixīn!', meaning: 'Hôm nay tớ rất vui!' },
      ],
    };
  }

  const fallbackHanzi = `你好，${childName}！问我中文词语吧！`;
  return {
    hanzi: fallbackHanzi,
    pinyin: `Nǐ hǎo, ${childName}! Wèn wǒ Zhōngwén cíyǔ ba!`,
    meaning: `Chào ${childName}! Hãy hỏi Chao "con rồng / kem / khủng long / phi hành gia tiếng Trung là gì?" hoặc nói tiếng Trung trực tiếp nhé!`,
    wordBreakdown: extractWordBreakdown(fallbackHanzi),
    mode,
    source: 'builtin',
    suggestions: DEFAULT_SUGGESTIONS,
  };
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

export async function testGeminiApiKey(
  apiKey: string
): Promise<{ ok: boolean; model?: string; message: string }> {
  const key = apiKey.trim();
  if (!key) {
    return { ok: false, message: 'Anh chưa dán API key nào.' };
  }
  try {
    const model = 'gemini-2.5-flash';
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
      return {
        ok: false,
        message: 'Không kết nối được với API key này. Kiểm tra lại quyền truy cập trong Google AI Studio nhé.',
      };
    }
    return {
      ok: true,
      model,
      message: `Kết nối thành công! Đã sẵn sàng dùng Gemini AI Live.`,
    };
  } catch {
    return {
      ok: false,
      message: 'Không kết nối được tới máy chủ AI (kiểm tra mạng internet nhé).',
    };
  }
}

export async function askChaoAi(params: {
  userText: string;
  childName: string;
  history: { sender: 'chao' | 'kid'; hanzi: string }[];
  mode?: ChaoTutorMode;
  apiKey?: string;
  hskLevel?: string;
}): Promise<ChaoAiReply> {
  const mode: ChaoTutorMode = params.mode ?? 'chat';
  const hskLevel = params.hskLevel ?? 'HSK 2→3';
  const key = params.apiKey?.trim();

  // Prefer server proxy (/api/chao)
  if (!key) {
    try {
      const proxyRes = await fetch('/api/chao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          userText: params.userText,
          childName: params.childName,
          hskLevel,
          history: params.history.slice(-10),
        }),
      });
      if (proxyRes.ok) {
        const parsed = (await proxyRes.json()) as Partial<ChaoAiReply>;
        if (parsed.hanzi) {
          const cleanPy = normalizePinyinText(parsed.pinyin ?? '');
          const cleanAnalysis: ChaoAiAnalysis | undefined = parsed.analysis?.praise
            ? {
                ...parsed.analysis,
                betterPinyin: parsed.analysis.betterPinyin
                  ? normalizePinyinText(parsed.analysis.betterPinyin)
                  : undefined,
              }
            : undefined;
          return {
            hanzi: parsed.hanzi,
            pinyin: cleanPy,
            meaning: parsed.meaning ?? '',
            analysis: cleanAnalysis,
            wordBreakdown:
              Array.isArray(parsed.wordBreakdown) && parsed.wordBreakdown.length > 0
                ? parsed.wordBreakdown.map((w) => ({
                    ...w,
                    pinyin: normalizePinyinText(w.pinyin),
                  }))
                : extractWordBreakdown(parsed.hanzi),
            mode,
            modelUsed: parsed.modelUsed,
            source: 'gemini',
            suggestions:
              Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0
                ? parsed.suggestions.slice(0, 3).map((s) => ({
                    ...s,
                    pinyin: normalizePinyinText(s.pinyin),
                  }))
                : DEFAULT_SUGGESTIONS,
          };
        }
      }
    } catch {
      // Offline / local dev fallback
    }
    return generateBuiltInChaoReply(params.userText, params.childName, mode, hskLevel);
  }

  // Fallback for user-supplied local key (preserved for backward compatibility)
  const recentHistory = params.history
    .slice(-8)
    .map((m) => `${m.sender === 'kid' ? params.childName : 'CHAO'}: ${m.hanzi}`)
    .join('\n');

  const prompt = `Bạn là gia sư AI gấu trúc CHAO dạy tiếng Trung (${hskLevel}, chế độ: ${mode}) cho bé Việt Nam "${params.childName}".
CHỈ trả về JSON đúng cấu trúc:
{
  "hanzi": "Câu trả lời tiếng Trung giản thể + 1 câu hỏi gợi mở",
  "pinyin": "Pinyin chuẩn có đầy đủ dấu thanh điệu và dấu phẩy trên ' cho kě'ài / shí'èr / wǎn'ān",
  "meaning": "Nghĩa tiếng Việt ngắn gọn",
  "analysis": {
    "score": 90,
    "praise": "1 câu khen/góp ý 100% tiếng Việt thuần",
    "betterHanzi": "Câu chuẩn hơn nếu bé nói chưa tự nhiên, nếu đúng rồi để rỗng",
    "betterPinyin": "Pinyin chuẩn của betterHanzi",
    "tipVi": "Mẹo ngắn tiếng Việt",
    "grammarPattern": "Cấu trúc nổi bật nếu có",
    "subScores": { "grammar": 90, "vocab": 92, "natural": 88 }
  },
  "suggestions": [
    { "hanzi": "Gợi ý 1", "pinyin": "Pinyin 1", "meaning": "Nghĩa 1" },
    { "hanzi": "Gợi ý 2", "pinyin": "Pinyin 2", "meaning": "Nghĩa 2" },
    { "hanzi": "Gợi ý 3", "pinyin": "Pinyin 3", "meaning": "Nghĩa 3" }
  ]
}
Lịch sử: ${recentHistory || '(bắt đầu)'}
Bé nói: ${params.userText}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.6 },
        }),
      }
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const parsed = JSON.parse(rawText) as Partial<ChaoAiReply>;
    if (!parsed.hanzi) throw new Error('Invalid JSON');
    return {
      hanzi: parsed.hanzi,
      pinyin: normalizePinyinText(parsed.pinyin ?? ''),
      meaning: parsed.meaning ?? '',
      analysis: parsed.analysis
        ? {
            ...parsed.analysis,
            betterPinyin: parsed.analysis.betterPinyin
              ? normalizePinyinText(parsed.analysis.betterPinyin)
              : undefined,
          }
        : undefined,
      wordBreakdown: extractWordBreakdown(parsed.hanzi),
      mode,
      modelUsed: 'gemini-2.5-flash',
      source: 'gemini',
      suggestions:
        Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0
          ? parsed.suggestions.slice(0, 3).map((s) => ({
              ...s,
              pinyin: normalizePinyinText(s.pinyin),
            }))
          : DEFAULT_SUGGESTIONS,
    };
  } catch {
    return generateBuiltInChaoReply(params.userText, params.childName, mode, hskLevel);
  }
}

const CHAO_HISTORY_KEY = 'chaobao-chao-history-v2';

export interface StoredChaoMessage {
  id: string;
  sender: 'chao' | 'kid';
  hanzi: string;
  pinyin: string;
  meaning: string;
  feedbackVi?: string;
  analysis?: ChaoAiAnalysis;
  wordBreakdown?: ChaoWordToken[];
  source?: 'gemini' | 'builtin';
  mode?: ChaoTutorMode;
}

export function loadChaoHistory(): StoredChaoMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CHAO_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(-40) : [];
  } catch {
    return [];
  }
}

export function saveChaoHistory(messages: StoredChaoMessage[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CHAO_HISTORY_KEY, JSON.stringify(messages.slice(-40)));
  } catch {
    // ignore quota errors
  }
}

export function clearChaoHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CHAO_HISTORY_KEY);
  } catch {
    // ignore
  }
}
