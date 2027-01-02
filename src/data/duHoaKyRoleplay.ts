/**
 * Unlockable 3D Train Skins (by badges earned) &
 * 8 HSK 5–focused interactive Travel & Exam Roleplay Scenarios for Du Hoa Ký.
 */

import { DUHOAKY_STATIONS } from './duHoaKyData';
import { ALL_DUHOAKY_STATIONS } from './duHoaKyExpansion';
import type { UserProgress } from '../types/learning';

export interface DuHoaKyBadge {
  id: string;
  titleVi: string;
  descVi: string;
  current: number;
  target: number;
  unlocked: boolean;
  tone: 'emerald' | 'gold' | 'rose' | 'sky';
  iconKey: 'compass' | 'sparkles' | 'flame' | 'star' | 'target' | 'shield' | 'award' | 'trophy';
}

export function computeDuHoaKyBadges(progress: UserProgress): DuHoaKyBadge[] {
  const stamps = progress.duHoaKyStamps ?? {};
  const highScores = progress.duHoaKyHighScores ?? {};
  const stampedEntries = Object.entries(stamps).filter(([, v]) => (v?.bestPct ?? 0) >= 60);

  const mainStamped = DUHOAKY_STATIONS.filter(
    (s) => (stamps[s.id]?.bestPct ?? 0) >= 60 || (stamps[`hsk2::${s.id}`]?.bestPct ?? 0) >= 60
  ).length;
  const totalStamped = Math.max(
    stampedEntries.length,
    ALL_DUHOAKY_STATIONS.filter((s) => (stamps[s.id]?.bestPct ?? 0) >= 60).length
  );
  const secretIds = new Set([
    ...ALL_DUHOAKY_STATIONS.filter((s) => s.isSecret).map((s) => s.id),
    't1-chongzuo', 't1-yulin',
    't3-huangshan', 't3-fenghuang', 't3-yangzhou',
    't4-wudang', 't4-sanya', 't4-pingyao',
    't5-jiuzhaigou', 't5-mohe', 't5-hohhot',
  ]);
  const secretStamped = stampedEntries.filter(([k]) => {
    const id = k.includes('::') ? k.split('::')[1] : k;
    return secretIds.has(id);
  }).length;
  const maxCombo = Math.max(0, ...Object.values(highScores).map((h) => h?.bestCombo ?? 0));
  const sRanks = Object.values(highScores).filter((h) => h?.bestRank === 'S').length;
  const advancedStamped = stampedEntries.filter(
    ([k, v]) => k.startsWith('hsk5::') || (v?.tiers ?? []).includes('advanced') || (v?.tiers ?? []).includes('hsk5')
  ).length;
  const dunhuangDone =
    (stamps['dhk-dunhuang']?.bestPct ?? 0) >= 60 ||
    (stamps['hsk2::dhk-dunhuang']?.bestPct ?? 0) >= 60 ||
    (stamps['hsk5::t5-dunhuang']?.bestPct ?? 0) >= 60
      ? 1
      : 0;

  return [
    {
      id: 'first-depart',
      titleVi: 'Khởi Hành Biên Giới',
      descVi: 'Đóng dấu ga đầu tiên trên tuyến',
      current: Math.min(1, totalStamped),
      target: 1,
      unlocked: totalStamped >= 1,
      tone: 'emerald',
      iconKey: 'compass',
    },
    {
      id: 'secret-finder',
      titleVi: 'Nhà Thám Hiểm',
      descVi: 'Chinh phục ít nhất 1 ga bí mật',
      current: Math.min(1, secretStamped),
      target: 1,
      unlocked: secretStamped >= 1,
      tone: 'rose',
      iconKey: 'sparkles',
    },
    {
      id: 'combo-king',
      titleVi: 'Vua Chuỗi Combo',
      descVi: 'Đạt chuỗi combo x5 trở lên',
      current: Math.min(5, maxCombo),
      target: 5,
      unlocked: maxCombo >= 5,
      tone: 'gold',
      iconKey: 'flame',
    },
    {
      id: 'rank-s',
      titleVi: 'Bậc Thầy Hạng S',
      descVi: 'Đạt điểm hạng S tại 1 ga bất kỳ',
      current: Math.min(1, sRanks),
      target: 1,
      unlocked: sRanks >= 1,
      tone: 'gold',
      iconKey: 'star',
    },
    {
      id: 'postcard-collector',
      titleVi: 'Thợ Săn Bưu Thiếp',
      descVi: 'Mở khóa 5 bưu thiếp văn hóa',
      current: Math.min(5, totalStamped),
      target: 5,
      unlocked: totalStamped >= 5,
      tone: 'sky',
      iconKey: 'target',
    },
    {
      id: 'main-line-master',
      titleVi: 'Thông Tuyến Đông–Tây',
      descVi: 'Đóng dấu trọn 10 ga chính',
      current: mainStamped,
      target: 10,
      unlocked: mainStamped >= 10,
      tone: 'emerald',
      iconKey: 'shield',
    },
    {
      id: 'hsk5-specialist',
      titleVi: 'Chuyên Gia HSK 5',
      descVi: 'Vượt qua 3 ga ở chế độ HSK 5',
      current: Math.min(3, advancedStamped),
      target: 3,
      unlocked: advancedStamped >= 3,
      tone: 'sky',
      iconKey: 'award',
    },
    {
      id: 'silkroad-legend',
      titleVi: 'Huyền Thoại Tơ Lụa',
      descVi: 'Đánh bại Trùm cuối Đôn Hoàng',
      current: dunhuangDone,
      target: 1,
      unlocked: dunhuangDone >= 1,
      tone: 'gold',
      iconKey: 'trophy',
    },
  ];
}

export interface TrainSkin {
  id: 'emerald' | 'imperial' | 'glacier' | 'silkroad';
  nameVi: string;
  descVi: string;
  requiredBadges: number;
  requiresDunhuang?: boolean;
  swatch: string;
  bodyStops: [string, string, string, string];
  boilerStops: [string, string, string, string];
  trimStops: [string, string, string, string];
  accentStops: [string, string, string];
}

export const TRAIN_SKINS: TrainSkin[] = [
  {
    id: 'emerald',
    nameVi: 'Ngọc Lục Bảo',
    descVi: 'Đoàn tàu cổ điển xanh ngọc viền đồng',
    requiredBadges: 0,
    swatch: 'linear-gradient(135deg, #10b981, #064e3b 65%, #f5d47a)',
    bodyStops: ['#34d399', '#0f766e', '#065f46', '#022c22'],
    boilerStops: ['#5eead4', '#0d9488', '#065f46', '#022c22'],
    trimStops: ['#fef9c3', '#f5d47a', '#b45309', '#78350f'],
    accentStops: ['#f87171', '#dc2626', '#7f1d1d'],
  },
  {
    id: 'imperial',
    nameVi: 'Hoàng Kim Cố Cung',
    descVi: 'Sơn mài đỏ son & vàng ròng hoàng gia',
    requiredBadges: 2,
    swatch: 'linear-gradient(135deg, #ef4444, #7f1d1d 60%, #fde047)',
    bodyStops: ['#f87171', '#dc2626', '#991b1b', '#450a0a'],
    boilerStops: ['#fb923c', '#b91c1c', '#7f1d1d', '#450a0a'],
    trimStops: ['#fef9c3', '#fde047', '#ca8a04', '#713f12'],
    accentStops: ['#fde68a', '#f59e0b', '#92400e'],
  },
  {
    id: 'glacier',
    nameVi: 'Băng Tuyết Phương Bắc',
    descVi: 'Xanh băng Cáp Nhĩ Tân & bạc ánh trăng',
    requiredBadges: 4,
    swatch: 'linear-gradient(135deg, #7dd3fc, #0369a1 65%, #e2e8f0)',
    bodyStops: ['#7dd3fc', '#0284c7', '#075985', '#0c4a6e'],
    boilerStops: ['#bae6fd', '#0ea5e9', '#0369a1', '#082f49'],
    trimStops: ['#ffffff', '#e2e8f0', '#94a3b8', '#475569'],
    accentStops: ['#a5f3fc', '#06b6d4', '#164e63'],
  },
  {
    id: 'silkroad',
    nameVi: 'Tơ Lụa Huyền Thoại',
    descVi: 'Đen huyền sa mạc & vàng hồng Đôn Hoàng',
    requiredBadges: 6,
    requiresDunhuang: true,
    swatch: 'linear-gradient(135deg, #f59e0b, #451a03 55%, #f9a8d4)',
    bodyStops: ['#64748b', '#334155', '#1e293b', '#0f172a'],
    boilerStops: ['#fbbf24', '#92400e', '#451a03', '#1c1917'],
    trimStops: ['#fce7f3', '#f9a8d4', '#d97706', '#78350f'],
    accentStops: ['#fde68a', '#f43f5e', '#881337'],
  },
];

export const BONUS_TRAINS_STORAGE_KEY = 'chaobao-dhk-bonus-trains-v1';

export function loadBonusUnlockedTrains(): TrainSkin['id'][] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(BONUS_TRAINS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function grantBonusTrainSkin(skinId: TrainSkin['id']): TrainSkin['id'][] {
  const cur = loadBonusUnlockedTrains();
  if (cur.includes(skinId)) return cur;
  const next = [...cur, skinId];
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(BONUS_TRAINS_STORAGE_KEY, JSON.stringify(next));
      window.localStorage.setItem('chaobao-dhk-train-skin-v1', skinId);
    } catch {
      // ignore quota errors
    }
  }
  return next;
}

export function isTrainSkinUnlocked(
  skin: TrainSkin,
  badgesEarned: number,
  dunhuangDone: boolean,
  bonusUnlockedIds: TrainSkin['id'][] = []
): boolean {
  if (skin.requiredBadges === 0) return true;
  if (bonusUnlockedIds.includes(skin.id)) return true;
  if (skin.requiresDunhuang && dunhuangDone) return true;
  return badgesEarned >= skin.requiredBadges;
}

export interface RoleplayOption {
  zh: string;
  pinyin: string;
  vi: string;
  score: 100 | 60 | 25;
  feedbackVi: string;
}

export interface RoleplayTurn {
  npcRole: string;
  npcZh: string;
  npcPinyin: string;
  npcVi: string;
  options: RoleplayOption[];
}

export interface RoleplayScenario {
  id: string;
  stationId: string;
  cityVi: string;
  titleVi: string;
  tagVi: string;
  levelVi: string;
  goalVi: string;
  turns: RoleplayTurn[];
}

export const HSK5_ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'rp-dongxing-customs',
    stationId: 'dhk-dongxing',
    cityVi: 'Đông Hưng',
    titleVi: 'Thủ tục hải quan & khai báo hành lý',
    tagVi: 'Du lịch thực tế',
    levelVi: 'HSK 5',
    goalVi: 'Giao tiếp lịch sự, rõ ràng khi xuất nhập cảnh và khai báo hành lý.',
    turns: [
      {
        npcRole: 'Cán bộ hải quan',
        npcZh: '您好，请问您这次入境的主要目的是什么？',
        npcPinyin: 'Nín hǎo, qǐngwèn nín zhè cì rùjìng de zhǔyào mùdì shì shénme?',
        npcVi: 'Chào bạn, xin hỏi mục đích chính chuyến nhập cảnh lần này là gì?',
        options: [
          {
            zh: '您好，我来旅游兼参加文化交流活动，这是我的行程单。',
            pinyin: 'Nín hǎo, wǒ lái lǚyóu jiān cānjiā wénhuà jiāoliú huódòng, zhè shì wǒ de xíngchéngdān.',
            vi: 'Chào ngài, tôi đến du lịch kết hợp giao lưu văn hóa, đây là lịch trình của tôi.',
            score: 100,
            feedbackVi: 'Xuất sắc! Cách dùng “兼” và “行程单” rất chuẩn văn phong HSK 5.',
          },
          {
            zh: '我来玩几天，看风景。',
            pinyin: 'Wǒ lái wán jǐ tiān, kàn fēngjǐng.',
            vi: 'Tôi đến chơi vài ngày ngắm cảnh.',
            score: 60,
            feedbackVi: 'Đúng ý nhưng hơi ngắn, nên thêm lời chào lịch sự “您好”.',
          },
          {
            zh: '不知道，随便看看。',
            pinyin: 'Bù zhīdào, suíbiàn kànkan.',
            vi: 'Không biết nữa, xem đại thôi.',
            score: 25,
            feedbackVi: 'Không phù hợp khi làm thủ tục hải quan vì thiếu rõ ràng.',
          },
        ],
      },
      {
        npcRole: 'Cán bộ hải quan',
        npcZh: '请问行李箱里有需要主动申报的物品吗？',
        npcPinyin: 'Qǐngwèn xínglixiāng lǐ yǒu xūyào zhǔdòng shēnbào de wùpǐn ma?',
        npcVi: 'Xin hỏi trong vali có vật dụng cần chủ động khai báo không?',
        options: [
          {
            zh: '没有违禁品，只有一些日常衣物和给朋友带的纪念品。',
            pinyin: 'Méiyǒu wéijìnpǐn, zhǐyǒu yìxiē rìcháng yīwù hé gěi péngyou dài de jìniànpǐn.',
            vi: 'Không có hàng cấm, chỉ có quần áo thường ngày và quà lưu niệm cho bạn.',
            score: 100,
            feedbackVi: 'Rất tự nhiên! Từ vựng “违禁品”, “纪念品” ghi điểm cao.',
          },
          {
            zh: '没有，全部是衣服。',
            pinyin: 'Méiyǒu, quánbù shì yīfu.',
            vi: 'Không có, tất cả là quần áo.',
            score: 60,
            feedbackVi: 'Đạt yêu cầu cơ bản, có thể diễn đạt phong phú hơn.',
          },
          {
            zh: '别打开看我的箱子。',
            pinyin: 'Bié dǎkāi kàn wǒ de xiāngzi.',
            vi: 'Đừng mở vali tôi xem.',
            score: 25,
            feedbackVi: 'Nghe thiếu hợp tác khi qua kiểm tra an ninh.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-shanghai-interview',
    stationId: 'dhk-shanghai',
    cityVi: 'Thượng Hải',
    titleVi: 'Phỏng vấn thực tập tại công ty Thượng Hải',
    tagVi: 'Thi nói HSK 5',
    levelVi: 'HSK 5',
    goalVi: 'Trình bày điểm mạnh, khả năng thích ứng và tinh thần trách nhiệm.',
    turns: [
      {
        npcRole: 'Nhà tuyển dụng',
        npcZh: '我们公司的节奏非常快，你认为自己最大的优势是什么？',
        npcPinyin: 'Wǒmen gōngsī de jiézòu fēicháng kuài, nǐ rènwéi zìjǐ zuìdà de yōushì shì shénme?',
        npcVi: 'Nhịp làm việc công ty rất nhanh, bạn nghĩ ưu thế lớn nhất của mình là gì?',
        options: [
          {
            zh: '我适应能力强，做事注重效率，并且乐于与团队沟通协调。',
            pinyin: 'Wǒ shìyìng nénglì qiáng, zuòshì zhùzhòng xiàolǜ, bìngqiě lèyú yǔ tuánduì gōutōng xiétiáo.',
            vi: 'Tôi thích nghi nhanh, chú trọng hiệu suất và sẵn lòng phối hợp với nhóm.',
            score: 100,
            feedbackVi: 'Điểm tuyệt đối HSK 5! Cụm “适应能力”, “注重效率”, “协调” cực kỳ đắt giá.',
          },
          {
            zh: '我很努力，不怕辛苦。',
            pinyin: 'Wǒ hěn nǔlì, bú pà xīnkǔ.',
            vi: 'Tôi rất chăm chỉ, không ngại vất vả.',
            score: 60,
            feedbackVi: 'Thái độ tốt nhưng còn chung chung, nên nêu rõ năng lực cụ thể.',
          },
          {
            zh: '我平时喜欢晚睡晚起。',
            pinyin: 'Wǒ píngshí xǐhuan wǎnshuì wǎnqǐ.',
            vi: 'Tôi thường thích ngủ muộn dậy muộn.',
            score: 25,
            feedbackVi: 'Không liên quan đến yêu cầu tốc độ và hiệu suất công việc.',
          },
        ],
      },
      {
        npcRole: 'Nhà tuyển dụng',
        npcZh: '如果项目遇到突发问题，你会怎么处理？',
        npcPinyin: 'Rúguǒ xiàngmù yùdào tūfā wèntí, nǐ huì zěnme chǔlǐ?',
        npcVi: 'Nếu dự án gặp sự cố bất ngờ, bạn sẽ xử lý ra sao?',
        options: [
          {
            zh: '我会先冷静分析原因，及时向主管汇报，并提出备选方案。',
            pinyin: 'Wǒ huì xiān lěngjìng fēnxī yuányīn, jíshí xiàng zhǔguǎn huìbào, bìng tíchū bèixuǎn fāng’àn.',
            vi: 'Tôi sẽ bình tĩnh phân tích nguyên nhân, báo cáo kịp thời và đề xuất phương án dự phòng.',
            score: 100,
            feedbackVi: 'Rất chuyên nghiệp! Cấu trúc liên kết “先…及时…并…” chuẩn mực.',
          },
          {
            zh: '我会马上问同事怎么办。',
            pinyin: 'Wǒ huì mǎshàng wèn tóngshì zěnme bàn.',
            vi: 'Tôi sẽ hỏi đồng nghiệp ngay.',
            score: 60,
            feedbackVi: 'Biết hỏi là tốt nhưng nên thể hiện sự chủ động suy nghĩ trước.',
          },
          {
            zh: '等明天再说吧。',
            pinyin: 'Děng míngtiān zài shuō ba.',
            vi: 'Để ngày mai tính sau.',
            score: 25,
            feedbackVi: 'Trì hoãn xử lý sự cố là điểm trừ lớn.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-guangzhou-dimsum',
    stationId: 'dhk-guangzhou',
    cityVi: 'Quảng Châu',
    titleVi: 'Xử lý nhầm hóa đơn tại quán Dimsum',
    tagVi: 'Giao tiếp khéo léo',
    levelVi: 'HSK 4–5',
    goalVi: 'Góp ý lịch sự khi món lên thiếu hoặc hóa đơn bị tính nhầm.',
    turns: [
      {
        npcRole: 'Phục vụ',
        npcZh: '您好，一共两百八十元，请问怎么支付？',
        npcPinyin: 'Nín hǎo, yígòng liǎngbǎi bāshí yuán, qǐngwèn zěnme zhīfù?',
        npcVi: 'Chào bạn, tổng cộng 280 tệ, bạn muốn thanh toán thế nào?',
        options: [
          {
            zh: '不好意思，麻烦您再核对一下账单，那份叉烧包刚才没有上菜。',
            pinyin: 'Bù hǎoyìsi, máfan nín zài héduì yíxià zhàngdān, nà fèn chāshāobāo gāngcái méiyǒu shàngcài.',
            vi: 'Xin lỗi, phiền bạn đối chiếu lại hóa đơn giúp, phần bánh bao xá xíu nãy chưa lên.',
            score: 100,
            feedbackVi: 'Lịch sự và cực kỳ chuẩn xác với từ “核对” (đối chiếu).',
          },
          {
            zh: '不对吧，太贵了！',
            pinyin: 'Búduì ba, tài guì le!',
            vi: 'Không đúng đâu, đắt quá!',
            score: 60,
            feedbackVi: 'Cần nêu rõ lý do tính nhầm thay vì chỉ than đắt.',
          },
          {
            zh: '我不付钱了。',
            pinyin: 'Wǒ bú fùqián le.',
            vi: 'Tôi không trả tiền nữa.',
            score: 25,
            feedbackVi: 'Phản ứng gay gắt không giải quyết được vấn đề.',
          },
        ],
      },
      {
        npcRole: 'Phục vụ',
        npcZh: '实在抱歉！我马上把叉烧包退掉，现在只需要两百四十元。',
        npcPinyin: 'Shízài bàoqiàn! Wǒ mǎshàng bǎ chāshāobāo tuìdiào, xiànzài zhǐ xūyào liǎngbǎi sìshí yuán.',
        npcVi: 'Thật sự xin lỗi! Tôi bỏ ngay món xá xíu, giờ chỉ còn 240 tệ ạ.',
        options: [
          {
            zh: '没关系，谢谢您的及时处理，今天的点心非常精致！',
            pinyin: 'Méi guānxi, xièxie nín de jíshí chǔlǐ, jīntiān de diǎnxin fēicháng jīngzhì!',
            vi: 'Không sao đâu, cảm ơn bạn xử lý kịp thời, điểm tâm hôm nay rất tinh tế!',
            score: 100,
            feedbackVi: 'Rất khéo léo và hòa nhã! Dùng “及时处理” và “精致” đúng sắc thái.',
          },
          {
            zh: '好的，我扫码付款。',
            pinyin: 'Hǎo de, wǒ sǎomǎ fùkuǎn.',
            vi: 'Được rồi, tôi quét mã trả tiền.',
            score: 60,
            feedbackVi: 'Tự nhiên nhưng chưa đáp lại lời xin lỗi.',
          },
          {
            zh: '下次再也不来了。',
            pinyin: 'Xià cì zài yě bù lái le.',
            vi: 'Lần sau không bao giờ tới nữa.',
            score: 25,
            feedbackVi: 'Khi quán đã xin lỗi và sửa ngay thì nên đáp lại tích cực hơn.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-beijing-heritage',
    stationId: 'dhk-beijing',
    cityVi: 'Bắc Kinh',
    titleVi: 'Thảo luận bảo tồn di sản Cố Cung',
    tagVi: 'Phòng thi HSK 5',
    levelVi: 'HSK 5',
    goalVi: 'Nêu quan điểm cân bằng giữa phát triển du lịch và bảo tồn văn hóa.',
    turns: [
      {
        npcRole: 'Giám khảo HSK 5',
        npcZh: '有人认为应该限制故宫每日游客数量，你怎么看？',
        npcPinyin: 'Yǒu rén rènwéi yīnggāi xiànzhì Gùgōng měirì yóukè shùliàng, nǐ zěnme kàn?',
        npcVi: 'Có người cho rằng nên giới hạn lượng khách mỗi ngày ở Cố Cung, bạn nghĩ sao?',
        options: [
          {
            zh: '我非常赞同，因为既能保护珍贵文物，又能提升游客的参观体验。',
            pinyin: 'Wǒ fēicháng zàntóng, yīnwèi jì néng bǎohù zhēnguì wénwù, yòu néng tíshēng yóukè de cānguān tǐyàn.',
            vi: 'Tôi rất đồng tình, vì vừa bảo vệ cổ vật quý giá vừa nâng cao trải nghiệm tham quan.',
            score: 100,
            feedbackVi: 'Tuyệt vời! Cấu trúc “既能…又能…” là mẫu câu vàng trong HSK 5.',
          },
          {
            zh: '人少一点会比较舒服。',
            pinyin: 'Rén shǎo yìdiǎn huì bǐjiào shūfu.',
            vi: 'Ít người một chút sẽ thoải mái hơn.',
            score: 60,
            feedbackVi: 'Đúng nhưng chưa đề cập yếu tố bảo tồn di sản.',
          },
          {
            zh: '我从来没去过，无所谓。',
            pinyin: 'Wǒ cónglái méi qùguò, wúsuǒwèi.',
            vi: 'Tôi chưa đi bao giờ, sao cũng được.',
            score: 25,
            feedbackVi: 'Tránh trả lời thờ ơ trong phần thi nói HSK 5.',
          },
        ],
      },
      {
        npcRole: 'Giám khảo HSK 5',
        npcZh: '除此之外，年轻人可以如何传承传统文化？',
        npcPinyin: 'Chú cǐ zhīwài, niánqīngrén kěyǐ rúhé chuánchéng chuántǒng wénhuà?',
        npcVi: 'Ngoài ra, người trẻ có thể kế thừa văn hóa truyền thống bằng cách nào?',
        options: [
          {
            zh: '我们可以通过短视频和文创产品，以更生动的方式传播历史故事。',
            pinyin: 'Wǒmen kěyǐ tōngguò duǎn shìpín hé wénchuàng chǎnpǐn, yǐ gèng shēngdòng de fāngshì chuánbō lìshǐ gùshi.',
            vi: 'Có thể thông qua video ngắn và sản phẩm sáng tạo để lan tỏa chuyện lịch sử sinh động hơn.',
            score: 100,
            feedbackVi: 'Lập luận hiện đại, chặt chẽ và giàu từ vựng HSK 5 (“传播”, “生动”).',
          },
          {
            zh: '多读书，多去博物馆。',
            pinyin: 'Duō dúshū, duō qù bówùguǎn.',
            vi: 'Đọc nhiều sách, đi nhiều bảo tàng.',
            score: 60,
            feedbackVi: 'Ý đúng nhưng có thể mở rộng ví dụ cụ thể hơn.',
          },
          {
            zh: '那是老人的事情。',
            pinyin: 'Nà shì lǎorén de shìqing.',
            vi: 'Đó là việc của người lớn tuổi.',
            score: 25,
            feedbackVi: 'Lập luận thiếu thuyết phục trong bài thi.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-xian-silkroad',
    stationId: 'dhk-xian',
    cityVi: 'Tây An',
    titleVi: 'Thuyết trình Con đường Tơ lụa',
    tagVi: 'Học thuật HSK 5',
    levelVi: 'HSK 5',
    goalVi: 'Tóm tắt vai trò lịch sử giao lưu Đông – Tây bằng ngôn ngữ trang trọng.',
    turns: [
      {
        npcRole: 'Hướng dẫn viên',
        npcZh: '你觉得丝绸之路在历史上最重要的作用是什么？',
        npcPinyin: 'Nǐ juéde Sīchóu zhī Lù zài lìshǐ shàng zuì zhòngyào de zuòyòng shì shénme?',
        npcVi: 'Bạn thấy vai trò quan trọng nhất của Con đường Tơ lụa trong lịch sử là gì?',
        options: [
          {
            zh: '它不仅促进了东西方贸易往来，还推动了艺术与思想的深度交融。',
            pinyin: 'Tā bùjǐn cùjìn le dōngxīfāng màoyì wǎnglái, hái tuīdòng le yìshù yǔ sīxiǎng de shēndù jiāoróng.',
            vi: 'Nó không chỉ thúc đẩy giao thương Đông – Tây mà còn lan tỏa giao thoa nghệ thuật và tư tưởng.',
            score: 100,
            feedbackVi: 'Mẫu câu “不仅…还…” kết hợp “促进”, “推动”, “交融” chuẩn HSK 5!',
          },
          {
            zh: '大家可以在路上卖丝绸。',
            pinyin: 'Dàjiā kěyǐ zài lùshàng mài sīchóu.',
            vi: 'Mọi người có thể bán tơ lụa trên đường.',
            score: 60,
            feedbackVi: 'Đúng một phần về thương mại, chưa nêu giá trị văn hóa.',
          },
          {
            zh: '主要是方便骑骆驼拍照。',
            pinyin: 'Zhǔyào shì fāngbiàn qí luòtuo pāizhào.',
            vi: 'Chủ yếu tiện cưỡi lạc đà chụp ảnh.',
            score: 25,
            feedbackVi: 'Chưa đúng trọng tâm lịch sử.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-chengdu-ecology',
    stationId: 'dhk-chengdu',
    cityVi: 'Thành Đô',
    titleVi: 'Bảo vệ gấu trúc & sống xanh',
    tagVi: 'Chủ đề xã hội',
    levelVi: 'HSK 5',
    goalVi: 'Đưa ra giải pháp thực tế bảo vệ môi trường và động vật quý hiếm.',
    turns: [
      {
        npcRole: 'Chuyên gia bảo tồn',
        npcZh: '面对气候变化，普通人能为保护大熊猫做些什么？',
        npcPinyin: 'Miànduì qìhòu biànhuà, pǔtōngrén néng wèi bǎohù dà xióngmāo zuò xiē shénme?',
        npcVi: 'Trước biến đổi khí hậu, người thường có thể làm gì để bảo vệ gấu trúc?',
        options: [
          {
            zh: '我们可以减少塑料使用、节约资源，并支持生态环境保护公益。',
            pinyin: 'Wǒmen kěyǐ jiǎnshǎo sùliào shǐyòng, jiéyuē zīyuán, bìng zhīchí shēngtài huánjìng bǎohù gōngyì.',
            vi: 'Chúng ta có thể giảm nhựa, tiết kiệm tài nguyên và ủng hộ bảo vệ sinh thái.',
            score: 100,
            feedbackVi: 'Ý rất rõ, từ vựng “减少”, “节约资源”, “公益” chuẩn thi HSK 5!',
          },
          {
            zh: '不乱扔垃圾就可以了。',
            pinyin: 'Bú luàn rēng lājī jiù kěyǐ le.',
            vi: 'Không xả rác bừa bãi là được.',
            score: 60,
            feedbackVi: 'Ý đúng nhưng hơi đơn giản.',
          },
          {
            zh: '这是科学家才该管的事。',
            pinyin: 'Zhè shì kēxuéjiā cái gāi guǎn de shì.',
            vi: 'Đó là việc của các nhà khoa học.',
            score: 25,
            feedbackVi: 'Chưa thể hiện ý thức trách nhiệm cộng đồng.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-harbin-delay',
    stationId: 'dhk-harbin',
    cityVi: 'Cáp Nhĩ Tân',
    titleVi: 'Xử lý tình huống tàu trễ vì bão tuyết',
    tagVi: 'Tình huống bất ngờ',
    levelVi: 'HSK 5',
    goalVi: 'Đổi vé linh hoạt và hỏi thông tin chính xác khi thời tiết xấu.',
    turns: [
      {
        npcRole: 'Nhân viên nhà ga',
        npcZh: '因暴雪影响，您预订的列车将晚点两个小时。',
        npcPinyin: 'Yīn bàoxuě yǐngxiǎng, nín yùdìng de lièchē jiāng wǎndiǎn liǎng gè xiǎoshí.',
        npcVi: 'Do ảnh hưởng bão tuyết, chuyến tàu của bạn sẽ trễ hai giờ.',
        options: [
          {
            zh: '请问能不能帮我免费改签成稍后出发的班次？或者我先去候车室等待。',
            pinyin: 'Qǐngwèn néng bù néng bāng wǒ miǎnfèi gǎiqiān chéng shāohòu chūfā de bāncì? Huòzhě wǒ xiān qù hòuchēshì děngdài.',
            vi: 'Xin hỏi có thể đổi miễn phí sang chuyến sau không? Hoặc tôi vào phòng chờ đợi trước.',
            score: 100,
            feedbackVi: 'Rất thực tế! Từ khóa “免费改签”, “班次”, “候车室” chuẩn xác!',
          },
          {
            zh: '好吧，那我再等等。',
            pinyin: 'Hǎo ba, nà wǒ zài děngdeng.',
            vi: 'Được thôi, vậy tôi đợi thêm.',
            score: 60,
            feedbackVi: 'Chấp nhận được nhưng nên chủ động hỏi phương án đổi chuyến.',
          },
          {
            zh: '怎么会这样，我不坐了！',
            pinyin: 'Zěnme huì zhèyàng, wǒ bú zuò le!',
            vi: 'Sao lại thế, tôi không đi nữa!',
            score: 25,
            feedbackVi: 'Không giải quyết được việc giữ lịch trình và hoàn vé.',
          },
        ],
      },
    ],
  },
  {
    id: 'rp-dunhuang-goal',
    stationId: 'dhk-dunhuang',
    cityVi: 'Đôn Hoàng',
    titleVi: 'Tổng kết hành trình & mục tiêu HSK 5',
    tagVi: 'Về đích Huyền Thoại',
    levelVi: 'HSK 5',
    goalVi: 'Tự tin chia sẻ kế hoạch học tập bền bỉ bằng thành ngữ HSK 5.',
    turns: [
      {
        npcRole: 'Trưởng tàu ChaoBao',
        npcZh: '恭喜到达敦煌！你打算如何继续提升中文水平？',
        npcPinyin: 'Gōngxǐ dàodá Dūnhuáng! Nǐ dǎsuàn rúhé jìxù tíshēng Zhōngwén shuǐpíng?',
        npcVi: 'Chúc mừng đến Đôn Hoàng! Bạn dự định nâng cao tiếng Trung thế nào tiếp theo?',
        options: [
          {
            zh: '我会保持每天阅读和练习写作的习惯，持之以恒地准备 HSK 5 考试。',
            pinyin: 'Wǒ huì bǎochí měitiān yuèdú hé liànxí xiězuò de xíguàn, chí zhī yǐ héng de zhǔnbèi HSK 5 kǎoshì.',
            vi: 'Tôi sẽ duy trì thói quen đọc và viết mỗi ngày, kiên trì bền bỉ ôn thi HSK 5.',
            score: 100,
            feedbackVi: 'Đỉnh cao! Thành ngữ “持之以恒” kết thúc hành trình thật hoàn hảo!',
          },
          {
            zh: '我以后有空再继续学。',
            pinyin: 'Wǒ yǐhòu yǒukòng zài jìxù xué.',
            vi: 'Sau này rảnh tôi học tiếp.',
            score: 60,
            feedbackVi: 'Hơi mơ hồ, nên đặt thói quen cụ thể mỗi ngày.',
          },
          {
            zh: '学完这些就不用学了。',
            pinyin: 'Xué wán zhèxiē jiù búyòng xué le.',
            vi: 'Học xong nhiêu đây là khỏi học nữa.',
            score: 25,
            feedbackVi: 'Ngôn ngữ cần luyện tập liên tục để không quên.',
          },
        ],
      },
    ],
  },
];
