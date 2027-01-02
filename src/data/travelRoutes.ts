/**
 * ChaoBao Du Lịch (游历中国) — 5 Distinct HSK Railway Routes (64 stations total)
 * - Every HSK level (1..5) travels a DIFFERENT itinerary across China
 * - Strict per-HSK progress key isolation (hsk1::id, hsk2::id, ...) so completing HSK 2
 *   NEVER leaks completion badges into HSK 3, 4, 5, or 1!
 * - Legacy HSK 2 ('beginner') stamps on 'dhk-*' stations stay 100% preserved.
 */

import type { UserProgress, VocabItem } from '../types/learning';
import {
  DUHOAKY_STATIONS,
  type DuHoaKyCategory,
  type DuHoaKyGameType,
  type DuHoaKyStation,
  type DuHoaKyTier,
} from './duHoaKyData';
import {
  DUHOAKY_POSTCARDS,
  DUHOAKY_SECRET_STATIONS,
  type DuHoaKyPostcard,
} from './duHoaKyExpansion';
import {
  DUHOAKY_STATION_LESSONS,
  type StationBonusMode,
  type StationLessonContent,
  type StationTicketPhrase,
  type StationVocabItem,
} from './duHoaKyStationExtras';
import { getVocabHskLevel, VOCAB_LIST } from './vocab';

export type TravelHskLevel = 2 | 3 | 4 | 5;

export type TravelRegionId = 'heritage' | 'south' | 'jiangnan' | 'southwest' | 'silkroad';

export interface TravelRegionMeta {
  id: TravelRegionId;
  shortLabel: string;
  titleVi: string;
  subtitleVi: string;
  accent: string;
  mainStations: DuHoaKyStation[];
  secretStations: DuHoaKyStation[];
  allStations: DuHoaKyStation[];
  returnTrackPath: string;
}

export interface TravelRouteMeta {
  level: TravelHskLevel;
  label: string;
  tier: DuHoaKyTier;
  titleVi: string;
  subtitleVi: string;
  accent: string;
  regions: TravelRegionMeta[];
  mainStations: DuHoaKyStation[];
  secretStations: DuHoaKyStation[];
  allStations: DuHoaKyStation[];
  returnTrackPath: string;
}

export const TRAVEL_HSK_LEVELS: TravelHskLevel[] = [2, 3, 4, 5];

export function hskLevelToTier(level: TravelHskLevel): DuHoaKyTier {
  if (level <= 2) return 'beginner';
  if (level <= 4) return 'intermediate';
  return 'advanced';
}

/* ==================== STRICT PER-HSK PROGRESS ISOLATION ==================== */

export function makeTravelProgressKey(level: TravelHskLevel, stationId: string): string {
  return `hsk${level}::${stationId}`;
}

export function getTravelStamp(
  stamps: UserProgress['duHoaKyStamps'],
  level: TravelHskLevel,
  stationId: string
): { bestPct: number; tiers: string[]; stampedAt: number } | undefined {
  if (!stamps) return undefined;
  const keyed = stamps[makeTravelProgressKey(level, stationId)];
  if (keyed) return keyed;
  // Backward compatibility ONLY for legacy HSK 2 ('beginner') keys so Khôi Nguyên keeps
  // every HSK 2 stamp earned earlier while HSK 1, 3, 4, and 5 start 100% fresh!
  if (level === 2) {
    const legacy = stamps[stationId];
    if (legacy && (!legacy.tiers || legacy.tiers.length === 0 || legacy.tiers.includes('beginner'))) {
      return legacy;
    }
  }
  return undefined;
}

export function getTravelHighScore(
  highScores: UserProgress['duHoaKyHighScores'],
  level: TravelHskLevel,
  stationId: string
) {
  if (!highScores) return undefined;
  const keyed = highScores[makeTravelProgressKey(level, stationId)];
  if (keyed) return keyed;
  if (level === 2) {
    return highScores[stationId];
  }
  return undefined;
}

/* ==================== STATION STORY METADATA FOR NEW ROUTES ==================== */

interface ExtraCityMeta {
  headlineVi: string;
  storyVi: string;
  landmarkVi: string;
  foodVi: string;
  funFactVi: string;
  phraseZh: string;
  phrasePinyin: string;
  phraseVi: string;
  artKey: string;
  lessonTitleVi: string;
  tipVi: string;
}

const EXTRA_CITY_META: Record<string, ExtraCityMeta> = {
  // === HSK 1 (Tuyến Cửa Khẩu & Hoa Nam) ===
  't1-dongxing': {
    headlineVi: 'Bước chân đầu tiên qua cầu biên giới',
    storyVi: 'Tuyến tàu HSK 1 bắt đầu ngay cạnh Móng Cái, nơi em nghe những lời chào tiếng Trung đầu tiên.',
    landmarkVi: 'Cầu Bắc Luân & Công viên hữu nghị',
    foodVi: 'Bánh cuốn biên giới & trà chanh',
    funFactVi: 'Chỉ cần đi bộ qua cây cầu ngắn là hai nước gặp nhau ngay!',
    phraseZh: '你好！很高兴认识你。',
    phrasePinyin: 'Nǐ hǎo! Hěn gāoxìng rènshi nǐ.',
    phraseVi: 'Xin chào! Rất vui được quen bạn.',
    artKey: 'heroTrain',
    lessonTitleVi: 'Lời chào đầu tiên',
    tipVi: 'Gặp người mới, nói “你好！” (nǐ hǎo) kèm nụ cười thật tươi nhé.',
  },
  't1-fangchenggang': {
    headlineVi: 'Thành phố cảng yên bình bên vịnh Bắc Bộ',
    storyVi: 'Phòng Thành Cảng có bờ biển xanh trong và những con đường thẳng tắp rợp bóng dừa.',
    landmarkVi: 'Bãi biển Kim Than & Cảng biển',
    foodVi: 'Cháo hải sản & trái cây nhiệt đới',
    funFactVi: 'Đây là một trong những cửa ngõ biển gần Việt Nam nhất Trung Quốc.',
    phraseZh: '今天天气很好！',
    phrasePinyin: 'Jīntiān tiānqì hěn hǎo!',
    phraseVi: 'Hôm nay thời tiết rất đẹp!',
    artKey: 'guilin',
    lessonTitleVi: 'Thời tiết & màu sắc',
    tipVi: 'Nói “很好” (hěn hǎo) thay cho “好” khi khen thời tiết tự nhiên.',
  },
  't1-beihai': {
    headlineVi: 'Bãi cát bạc lấp lánh dưới nắng vàng',
    storyVi: 'Bắc Hải nổi tiếng với bãi biển Ngân Than cát trắng mịn như bạc và phố cổ ven biển.',
    landmarkVi: 'Bãi biển Ngân Than & Đảo Vi Châu',
    foodVi: 'Tôm nướng & nước dừa tươi',
    funFactVi: 'Cát ở Ngân Than mịn và sáng đến mức nắng chiếu lên óng ánh như bạc!',
    phraseZh: '我想去海边玩。',
    phrasePinyin: 'Wǒ xiǎng qù hǎibiān wán.',
    phraseVi: 'Tớ muốn ra bờ biển chơi.',
    artKey: 'guilin',
    lessonTitleVi: 'Vui chơi & sở thích',
    tipVi: 'Mẫu “我想 + hành động” diễn tả điều em muốn làm.',
  },
  't1-nanning': {
    headlineVi: 'Công viên xanh giữa lòng Quảng Tây',
    storyVi: 'Nam Ninh dịu mát quanh năm, rất thích hợp đi dạo cùng gia đình và học từ mới về thiên nhiên.',
    landmarkVi: 'Thanh Tú Sơn & Hồ Nam Hồ',
    foodVi: 'Mì Lão Hữu chua ngọt dễ ăn',
    funFactVi: 'Nam Ninh còn được gọi là “Thành phố xanh” nhờ có hàng trăm công viên.',
    phraseZh: '谢谢你！不客气。',
    phrasePinyin: 'Xièxie nǐ! Bú kèqi.',
    phraseVi: 'Cảm ơn bạn! Không có chi.',
    artKey: 'bamboo',
    lessonTitleVi: 'Gia đình & cảm ơn',
    tipVi: 'Mỗi khi ai giúp mình, hãy nói “谢谢” (xièxie) nhé.',
  },
  't1-liuzhou': {
    headlineVi: 'Dòng sông Liễu Giang uốn quanh thành phố',
    storyVi: 'Liễu Châu nổi tiếng với hàng nghìn cây hoa tím mùa xuân và món bún đặc sản thơm lừng.',
    landmarkVi: 'Công viên Long Đàm & Sông Liễu Giang',
    foodVi: 'Bún ốc Liễu Châu phiên bản dịu nhẹ',
    funFactVi: 'Mỗi tháng 4, khắp đường phố Liễu Châu ngập tràn sắc hoa tử kinh hồng tím.',
    phraseZh: '我喜欢吃面条。',
    phrasePinyin: 'Wǒ xǐhuan chī miàntiáo.',
    phraseVi: 'Tớ thích ăn mì sợi.',
    artKey: 'dimsum',
    lessonTitleVi: 'Ăn uống & số đếm',
    tipVi: 'Chữ 吃 (ăn) và 喝 (uống) đều có bộ 口 (cái miệng) bên trái.',
  },
  't1-guilin': {
    headlineVi: 'Ngọn núi soi bóng trên dòng nước xanh',
    storyVi: 'Quế Lâm hiện ra như tranh vẽ với những ngọn núi nhỏ tròn xinh nhô lên giữa mặt sông phẳng lặng.',
    landmarkVi: 'Núi Vòi Voi & Sông Ly',
    foodVi: 'Bún Quế Lâm & bánh củ năng',
    funFactVi: 'Nhìn ngang, núi Vòi Voi giống hệt một chú voi đang cúi xuống uống nước sông!',
    phraseZh: '这里非常漂亮！',
    phrasePinyin: 'Zhèlǐ fēicháng piàoliang!',
    phraseVi: 'Ở đây vô cùng xinh đẹp!',
    artKey: 'guilin',
    lessonTitleVi: 'Khen cảnh đẹp & thanh điệu',
    tipVi: 'Tập nghe rõ 4 thanh điệu: ngang (1), lên (2), xuống-lên (3), rơi mạnh (4).',
  },
  't1-yangshuo': {
    headlineVi: 'Thị trấn đạp xe bên cánh đồng lúa',
    storyVi: 'Dương Sóc nhỏ xinh và thân thiện, du khách thích đạp xe dọc đường làng ngắm núi non.',
    landmarkVi: 'Phố Tây & Sông Ngộ Long',
    foodVi: 'Cá sông nướng & trà hoa quế',
    funFactVi: 'Phong cảnh Dương Sóc có mặt trên tờ tiền 20 tệ của Trung Quốc đấy!',
    phraseZh: '我们一起去吧！',
    phrasePinyin: 'Wǒmen yìqǐ qù ba!',
    phraseVi: 'Chúng mình cùng đi nhé!',
    artKey: 'bamboo',
    lessonTitleVi: 'Rủ bạn đi chơi',
    tipVi: 'Thêm “吧” (ba) ở cuối câu giúp lời rủ nghe thân thiện và tự nhiên.',
  },
  't1-hezhou': {
    headlineVi: 'Cổ trấn yên bình khép tuyến HSK 1',
    storyVi: 'Hạ Châu xanh mát và yên tĩnh là điểm về đích tuyệt đẹp cho hành trình tiếng Trung đầu tiên.',
    landmarkVi: 'Cổ trấn Hoàng Diêu',
    foodVi: 'Đậu phụ nhồi & bánh ngải cứu',
    funFactVi: 'Những con ngõ lát đá xanh ở Hoàng Diêu đã hơn 1.000 năm tuổi!',
    phraseZh: '明天见，好朋友！',
    phrasePinyin: 'Míngtiān jiàn, hǎo péngyou!',
    phraseVi: 'Ngày mai gặp lại nhé, bạn tốt!',
    artKey: 'lantern',
    lessonTitleVi: 'Tổng ôn giao tiếp HSK 1',
    tipVi: 'Hoàn thành ga cuối HSK 1 rồi, em có thể tự tin bước sang chuyến tàu HSK 2!',
  },
  't1-chongzuo': {
    headlineVi: 'Ga bí mật: Thác nước Đức Thiên hùng vĩ',
    storyVi: 'Nằm ngay biên giới Việt – Trung, thác Đức Thiên (Bản Giốc) tung bọt trắng xóa giữa núi xanh.',
    landmarkVi: 'Thác Đức Thiên',
    foodVi: 'Xôi ngũ sắc & măng rừng',
    funFactVi: 'Đây là thác nước xuyên biên giới lớn nhất châu Á!',
    phraseZh: '水很多，真好看！',
    phrasePinyin: 'Shuǐ hěn duō, zhēn hǎokàn!',
    phraseVi: 'Nước nhiều quá, đẹp thật đấy!',
    artKey: 'guilin',
    lessonTitleVi: 'Từ vựng thiên nhiên HSK 1',
    tipVi: 'Dùng “真 + tính từ” khi muốn thốt lên khen ngợi thật lòng.',
  },
  't1-yulin': {
    headlineVi: 'Ga bí mật: Khu vườn thảo mộc phía Nam',
    storyVi: 'Ngọc Lâm rực rỡ sắc hoa và hương quế dịu nhẹ, là trạm dừng ngọt ngào của người học HSK 1.',
    landmarkVi: 'Tháp Vân Thiên & Núi Đại Dung',
    foodVi: 'Bún viên bò & trà thảo mộc',
    funFactVi: 'Thành phố nổi tiếng khắp vùng với các khu chợ gia vị và hoa thơm.',
    phraseZh: '我很开心！',
    phrasePinyin: 'Wǒ hěn kāixīn!',
    phraseVi: 'Tớ rất vui!',
    artKey: 'lantern',
    lessonTitleVi: 'Cảm xúc vui vẻ HSK 1',
    tipVi: 'Nhớ ghép 心 (trái tim) + 开 (mở) = 开心 (vui vẻ).',
  },

  // === HSK 3 (Tuyến Giang Nam & Phố Cổ) ===
  't3-shenzhen': {
    headlineVi: 'Thành phố công nghệ hiện đại ven biển',
    storyVi: 'Thâm Quyến phát triển thần tốc từ làng chài nhỏ thành đô thị rực rỡ ánh đèn và công viên chủ đề.',
    landmarkVi: 'Công viên Cửa Sổ Thế Giới & Vịnh Thâm Quyến',
    foodVi: 'Trà sữa trái cây & hải sản Quảng Đông',
    funFactVi: 'Tàu điện ngầm Thâm Quyến có cả tuyến kết nối thông minh bằng nhận diện khuôn mặt!',
    phraseZh: '深圳的发展真快！',
    phrasePinyin: 'Shēnzhèn de fāzhǎn zhēn kuài!',
    phraseVi: 'Sự phát triển của Thâm Quyến nhanh thật!',
    artKey: 'shanghai',
    lessonTitleVi: 'Đô thị & giao thông HSK 3',
    tipVi: 'Dùng “发展” khi nói về sự thay đổi tiến bộ của thành phố hay công nghệ.',
  },
  't3-xiamen': {
    headlineVi: 'Hòn đảo dương cầm Cổ Lãng Tự thơ mộng',
    storyVi: 'Hạ Môn đón khách bằng gió biển mặn mà, những ngôi nhà mái ngói đỏ và tiếng đàn piano vang trên đảo.',
    landmarkVi: 'Đảo Cổ Lãng Tự & Đường vòng đảo',
    foodVi: 'Mì sa trà & bánh dứa',
    funFactVi: 'Trên đảo Cổ Lãng Tự không cho phép ô tô chạy, mọi người đều đi bộ ngắm biển!',
    phraseZh: '一边听音乐，一边看海。',
    phrasePinyin: 'Yìbiān tīng yīnyuè, yìbiān kàn hǎi.',
    phraseVi: 'Vừa nghe nhạc, vừa ngắm biển.',
    artKey: 'guilin',
    lessonTitleVi: 'Cấu trúc 一边…一边…',
    tipVi: 'Dùng 一边 A 一边 B để kể hai việc làm cùng lúc.',
  },
  't3-fuzhou': {
    headlineVi: 'Thành phố ba ngõ bảy hẻm cổ kính',
    storyVi: 'Phúc Châu dịu dàng với khu phố cổ Tam Phường Thất Hạng và hương trà hoa nhài nổi tiếng.',
    landmarkVi: 'Tam Phường Thất Hạng & Tây Hồ Phúc Châu',
    foodVi: 'Cá viên Phúc Châu & trà hoa nhài',
    funFactVi: 'Nhiều cây đa cổ thụ ở Phúc Châu đã xanh tốt hàng trăm năm tuổi!',
    phraseZh: '请喝一杯热茶吧。',
    phrasePinyin: 'Qǐng hē yì bēi rè chá ba.',
    phraseVi: 'Mời bạn uống một chén trà nóng nhé.',
    artKey: 'bamboo',
    lessonTitleVi: 'Lịch sự mời khách HSK 3',
    tipVi: 'Lượng từ 杯 (chén/ly) dùng cho trà, cà phê và nước ép.',
  },
  't3-suzhou': {
    headlineVi: 'Viên lâm cổ & cây cầu đá bên kênh nước',
    storyVi: 'Tô Châu nổi tiếng với những khu vườn cổ tinh xảo, tơ lụa mềm mịn và con kênh êm đềm.',
    landmarkVi: 'Chuyết Chính Viên & Đường Sơn Đường',
    foodVi: 'Bánh trôi hoa quế & cá sóc chua ngọt',
    funFactVi: 'Người xưa khen ngợi: “Trên có thiên đàng, dưới có Tô – Hàng”!',
    phraseZh: '苏州的园林比我想的更美。',
    phrasePinyin: 'Sūzhōu de yuánlín bǐ wǒ xiǎng de gèng měi.',
    phraseVi: 'Viên lâm Tô Châu đẹp hơn tôi nghĩ.',
    artKey: 'bamboo',
    lessonTitleVi: 'Câu so sánh chữ 比',
    tipVi: 'Trong câu so sánh A 比 B, không thêm 很 mà dùng 更 hoặc 多了.',
  },
  't3-nanjing': {
    headlineVi: 'Cố đô sáu triều đại rợp bóng ngô đồng',
    storyVi: 'Nam Kinh lưu giữ bức tường thành dài nhất thế giới cùng những đại lộ ngô đồng vàng rực mùa thu.',
    landmarkVi: 'Lăng Trung Sơn & Sông Tần Hoài',
    foodVi: 'Bún tiết vịt & bánh hoa mai',
    funFactVi: 'Đêm xuống, những chiếc thuyền hoa trôi trên sông Tần Hoài lung linh như sao trời.',
    phraseZh: '这里的历史故事非常有意思。',
    phrasePinyin: 'Zhèlǐ de lìshǐ gùshi fēicháng yǒuyìsi.',
    phraseVi: 'Những câu chuyện lịch sử ở đây rất thú vị.',
    artKey: 'palace',
    lessonTitleVi: 'Kể chuyện lịch sử HSK 3',
    tipVi: 'Dùng “有意思” để nói điều gì đó thú vị, lôi cuốn.',
  },
  't3-wuxi': {
    headlineVi: 'Hồ Thái Hồ mênh mông & hoa anh đào',
    storyVi: 'Vô Tích yên bình bên bờ hồ Thái Hồ rộng lớn, nổi tiếng với công viên hoa anh đào đẹp nhất Giang Nam.',
    landmarkVi: 'Nguyên Đầu Chử & Hồ Thái Hồ',
    foodVi: 'Tiểu long bao Vô Tích vị ngọt thanh',
    funFactVi: 'Mỗi mùa xuân, hàng chục nghìn cây anh đào cùng nở rộ phản chiếu xuống mặt hồ.',
    phraseZh: '春天来了，花都开了！',
    phrasePinyin: 'Chūntiān lái le, huā dōu kāi le!',
    phraseVi: 'Mùa xuân đến rồi, hoa đều nở hết rồi!',
    artKey: 'bamboo',
    lessonTitleVi: 'Bốn mùa & thay đổi HSK 3',
    tipVi: 'Chữ 了 ở cuối câu báo hiệu trạng thái mới đã xảy ra.',
  },
  't3-qingdao': {
    headlineVi: 'Thành phố biển mái ngói đỏ cây xanh',
    storyVi: 'Thanh Đảo gây ấn tượng với bờ biển xanh ngắt, những căn biệt thự mái đỏ và làn gió mát rượi.',
    landmarkVi: 'Cầu gỗ Trạm Kiều & Núi Lao Sơn',
    foodVi: 'Mì hải sản & bánh hấp biển',
    funFactVi: 'Kiến trúc Thanh Đảo nổi tiếng với câu mô tả “Mái ngói đỏ, cây xanh, biển biếc, trời trong”.',
    phraseZh: '虽然刮风了，但是很舒服。',
    phrasePinyin: 'Suīrán guāfēng le, dànshì hěn shūfu.',
    phraseVi: 'Tuy có gió nhưng rất dễ chịu.',
    artKey: 'guilin',
    lessonTitleVi: 'Liên từ 虽然…但是…',
    tipVi: 'Luôn nhớ cặp từ 虽然 (tuy) đi với 但是 (nhưng).',
  },
  't3-dalian': {
    headlineVi: 'Cảng biển phương Bắc lộng gió',
    storyVi: 'Đại Liên là thành phố cảng năng động với quảng trường Tinh Hải rộng lớn và tuyến tàu điện cổ kính.',
    landmarkVi: 'Quảng trường Tinh Hải & Đường Tân Hải',
    foodVi: 'Bánh bao hải sản & sủi cảo cá thu',
    funFactVi: 'Đại Liên vẫn còn giữ những chuyến tàu điện cổ từ đầu thế kỷ 20 chạy bon bon trên phố!',
    phraseZh: '我们坐电车去看大海吧！',
    phrasePinyin: 'Wǒmen zuò diànchē qù kàn dàhǎi ba!',
    phraseVi: 'Chúng mình đi tàu điện ra ngắm biển nhé!',
    artKey: 'shanghai',
    lessonTitleVi: 'Phương tiện & hành trình HSK 3',
    tipVi: 'Phân biệt 坐 (ngồi xe/tàu) với 骑 (cưỡi xe đạp/ngựa).',
  },
  't3-chongqing': {
    headlineVi: 'Thành phố 8D với tàu điện xuyên nhà',
    storyVi: 'Trùng Khánh dựng lên trên sườn núi dốc bên ngã ba sông, nơi ánh đèn Hồng Nhai Động rực sáng suốt đêm.',
    landmarkVi: 'Hồng Nhai Động & Ga Lý Tử Bá',
    foodVi: 'Mì nhỏ Trùng Khánh & bánh đường',
    funFactVi: 'Tuyến tàu số 2 thực sự chạy xuyên qua tầng 6–8 của một tòa nhà cao tầng!',
    phraseZh: '把手机拿出来拍一张照吧！',
    phrasePinyin: 'Bǎ shǒujī ná chūlái pāi yì zhāng zhào ba!',
    phraseVi: 'Lấy điện thoại ra chụp một tấm ảnh nhé!',
    artKey: 'shanghai',
    lessonTitleVi: 'Câu chữ 把 thông dụng',
    tipVi: 'Câu chữ 把 nhấn mạnh hành động xử lý làm thay đổi vị trí/trạng thái sự vật.',
  },
  't3-zhangjiajie': {
    headlineVi: 'Rừng cột đá chạm mây giữa trời',
    storyVi: 'Trương Gia Giới kỳ vĩ với hàng nghìn cột đá cao vút ẩn hiện trong mây trắng, đẹp tựa chốn tiên cảnh.',
    landmarkVi: 'Thiên Môn Sơn & Công viên rừng quốc gia',
    foodVi: 'Gà hầm nấm & bánh gạo nếp',
    funFactVi: 'Cảnh quan nơi đây từng truyền cảm hứng cho những ngọn núi bay trong phim hoạt hình nổi tiếng!',
    phraseZh: '我已经爬到山顶了！',
    phrasePinyin: 'Wǒ yǐjīng pá dào shāndǐng le!',
    phraseVi: 'Tớ đã leo lên tới đỉnh núi rồi!',
    artKey: 'guilin',
    lessonTitleVi: 'Đấu trường tổng hợp HSK 3',
    tipVi: 'Dùng bổ ngữ kết quả 到 sau động từ (爬到, 找到, 听到) để báo kết quả đạt được.',
  },
  't3-huangshan': {
    headlineVi: 'Ga bí mật: Biển mây Hoàng Sơn huyền ảo',
    storyVi: 'Hoàng Sơn nổi tiếng với bốn kỳ quan: thông lạ, đá kỳ, biển mây trắng và suối nước nóng.',
    landmarkVi: 'Cây thông Nghênh Khách & Đỉnh Quang Minh',
    foodVi: 'Bánh nướng Hoàng Sơn & trà Mao Phong',
    funFactVi: 'Người xưa nói: “Xem Ngũ Nhạc về chẳng muốn xem núi khác, xem Hoàng Sơn về chẳng muốn xem Ngũ Nhạc”.',
    phraseZh: '山上的云海越来越清楚了。',
    phrasePinyin: 'Shānshàng de yúnhǎi yuèláiyuè qīngchu le.',
    phraseVi: 'Biển mây trên núi ngày càng rõ hơn rồi.',
    artKey: 'bamboo',
    lessonTitleVi: 'Cấu trúc 越来越…',
    tipVi: '越来越 + tính từ diễn tả sự thay đổi tăng dần theo thời gian.',
  },
  't3-fenghuang': {
    headlineVi: 'Ga bí mật: Cổ trấn sông Đà Giang',
    storyVi: 'Những ngôi nhà sàn gỗ nghiêng mình soi bóng xuống mặt sông xanh ngắt khiến Phượng Hoàng đẹp mê hồn.',
    landmarkVi: 'Cầu Hồng Kiều & Phố cổ Đà Giang',
    foodVi: 'Bánh gừng đường & cá chua cay',
    funFactVi: 'Buổi tối, hàng nghìn chiếc đèn lồng đỏ thắp sáng suốt dọc bờ sông cổ!',
    phraseZh: '如果以后有机会，我一定再来。',
    phrasePinyin: 'Rúguǒ yǐhòu yǒu jīhuì, wǒ yídìng zài lái.',
    phraseVi: 'Nếu sau này có cơ hội, tôi nhất định quay lại.',
    artKey: 'lijiang',
    lessonTitleVi: 'Câu điều kiện 如果…',
    tipVi: 'Kết hợp 如果…就/一定… để nói về kế hoạch và mong muốn.',
  },
  't3-yangzhou': {
    headlineVi: 'Ga bí mật: Thành phố kênh đào & cơm chiên',
    storyVi: 'Dương Châu yên ả bên Sấu Tây Hồ uốn lượn mềm mại như dải lụa giữa những rặng liễu rủ.',
    landmarkVi: 'Sấu Tây Hồ & Vườn Cá Viên',
    foodVi: 'Cơm chiên Dương Châu & bánh hấp sáng',
    funFactVi: 'Món cơm chiên Dương Châu trứ danh toàn thế giới bắt nguồn từ chính vùng đất này!',
    phraseZh: '这碗炒饭被我吃光了！',
    phrasePinyin: 'Zhè wǎn chǎofàn bèi wǒ chī guāng le!',
    phraseVi: 'Bát cơm chiên này bị tớ ăn sạch rồi!',
    artKey: 'dimsum',
    lessonTitleVi: 'Câu bị động chữ 被',
    tipVi: 'Trong HSK 3, chữ 被 dùng diễn tả sự vật chịu tác động từ người khác.',
  },

  // === HSK 4 (Tuyến Tây Nam & Trung Nguyên) ===
  't4-guiyang': {
    headlineVi: 'Cao nguyên mát lành mùa hè Quý Dương',
    storyVi: 'Quý Dương nằm ở độ cao hơn 1.000 mét nên mùa hè rất dễ chịu, nổi tiếng với rừng núi xanh mướt.',
    landmarkVi: 'Tháp Giáp Tú & Công viên Kiềm Linh',
    foodVi: 'Canh cá chua Quý Châu & đậu phụ nướng',
    funFactVi: 'Người dân gọi Quý Dương là “Thành phố tránh nóng” của Trung Quốc!',
    phraseZh: '贵阳的夏天不但凉快，而且风景很美。',
    phrasePinyin: 'Guìyáng de xiàtiān búdàn liángkuai, érqiě fēngjǐng hěn měi.',
    phraseVi: 'Mùa hè Quý Dương không những mát mà phong cảnh còn đẹp.',
    artKey: 'guilin',
    lessonTitleVi: 'Liên từ 不但…而且…',
    tipVi: 'HSK 4 rất hay dùng 不但…而且… để bổ sung thêm ý hay hơn.',
  },
  't4-dali': {
    headlineVi: 'Gió nhẹ, hoa nở bên hồ Nhĩ Hải',
    storyVi: 'Đại Lý nổi tiếng với “Bốn tuyệt cảnh”: gió Hạ Quan, hoa Thượng Quan, tuyết Thương Sơn và trăng Nhĩ Hải.',
    landmarkVi: 'Thành cổ Đại Lý & Hồ Nhĩ Hải',
    foodVi: 'Bánh sữa chiên & trà Tam Đạo',
    funFactVi: 'Con đường đạp xe quanh hồ Nhĩ Hải là một trong những cung đường đẹp nhất châu Á.',
    phraseZh: '你应该好好休息一下，顺便看看风景。',
    phrasePinyin: 'Nǐ yīnggāi hǎohao xiūxi yíxià, shùnbiàn kànkan fēngjǐng.',
    phraseVi: 'Cậu nên nghỉ ngơi chút, tiện thể ngắm cảnh luôn.',
    artKey: 'lijiang',
    lessonTitleVi: 'Đưa lời khuyên tự nhiên HSK 4',
    tipVi: 'Phó từ 顺便 nghĩa là “nhân tiện / tiện thể làm luôn việc gì”.',
  },
  't4-shangrila': {
    headlineVi: 'Thảo nguyên xanh dưới dãy tuyết sơn',
    storyVi: 'Shangri-La thanh tịnh ở độ cao hơn 3.000 mét với bầu trời xanh thẳm và thảo nguyên rộng bát ngát.',
    landmarkVi: 'Tu viện Tùng Tán Lâm & Công viên Phổ Đạt Thố',
    foodVi: 'Trà bơ ấm & bánh lúa mạch',
    funFactVi: 'Tên gọi Shangri-La mang nghĩa “Mặt trời và mặt trăng trong trái tim”.',
    phraseZh: '尽管海拔很高，大家依然精神饱满。',
    phrasePinyin: 'Jǐnguǎn hǎibá hěn gāo, dàjiā yīrán jīngshén bǎomǎn.',
    phraseVi: 'Dù độ cao rất lớn, mọi người vẫn tràn đầy năng lượng.',
    artKey: 'lijiang',
    lessonTitleVi: 'Phân biệt 尽管 & 虽然',
    tipVi: '尽管 nhấn mạnh sự nhượng bộ mạnh hơn 虽然, thường đi với 还是 / 依然.',
  },
  't4-lhasa': {
    headlineVi: 'Thành phố ánh nắng trên nóc nhà thế giới',
    storyVi: 'Lạp Tát (Lhasa) đón hơn 3.000 giờ nắng mỗi năm, nổi bật với cung điện Potala trắng đỏ uy nghi.',
    landmarkVi: 'Cung điện Potala & Phố Bát Giác',
    foodVi: 'Sữa chua yak & mì Tây Tạng',
    funFactVi: 'Chuyến tàu Thanh Hải – Tây Tạng đi qua vùng đất đóng băng cao nhất hành tinh!',
    phraseZh: '为了适应高原环境，我们要慢慢走。',
    phrasePinyin: 'Wèile shìyìng gāoyuán huánjìng, wǒmen yào mànmàn zǒu.',
    phraseVi: 'Để thích nghi môi trường cao nguyên, chúng mình cần đi chậm thôi.',
    artKey: 'palace',
    lessonTitleVi: 'Cấu trúc 为了… (mục đích)',
    tipVi: 'Để diễn đạt mục đích rõ ràng, đặt 为了 + động từ ở đầu câu.',
  },
  't4-changsha': {
    headlineVi: 'Đêm rực rỡ ánh đèn bên bờ sông Tương',
    storyVi: 'Trường Sa sôi động, trẻ trung, nổi tiếng với tượng đài Nhạc Lộc và ẩm thực cay nồng đặc sắc.',
    landmarkVi: 'Đảo Quất Tử Châu & Núi Nhạc Lộc',
    foodVi: 'Bánh đường dầu & trà sữa địa phương',
    funFactVi: 'Học viện Nhạc Lộc tại Trường Sa có lịch sử dạy học hơn 1.000 năm!',
    phraseZh: '无论多忙，他都会抽时间陪家人。',
    phrasePinyin: 'Wúlùn duō máng, tā dōu huì chōu shíjiān péi jiārén.',
    phraseVi: 'Dù bận đến đâu, anh ấy cũng dành thời gian bên gia đình.',
    artKey: 'lantern',
    lessonTitleVi: 'Cấu trúc 无论…都…',
    tipVi: '无论 dùng kèm từ để hỏi (多, 什么, 哪儿) + 都 ở vế sau.',
  },
  't4-wuhan': {
    headlineVi: 'Hoàng Hạc Lâu sừng sững bên Trường Giang',
    storyVi: 'Vũ Hán nằm ở giao điểm của hai con sông lớn, nổi tiếng với cây cầu Trường Giang và mùa hoa anh đào.',
    landmarkVi: 'Hoàng Hạc Lâu & Đông Hồ',
    foodVi: 'Mì khô nóng (热干面)',
    funFactVi: 'Hoàng Hạc Lâu được nhắc đến trong rất nhiều bài thơ Đường bất hủ!',
    phraseZh: '只有亲眼看过，才能体会它的壮观。',
    phrasePinyin: 'Zhǐyǒu qīnyǎn kànguo, cái néng tǐhuì tā de zhuàngguān.',
    phraseVi: 'Chỉ khi tận mắt ngắm nhìn mới cảm nhận hết sự hùng vĩ của nó.',
    artKey: 'palace',
    lessonTitleVi: 'Cấu trúc 只有…才…',
    tipVi: 'Lưu ý: 只有 đi với 才 (mới), không dùng 就.',
  },
  't4-zhengzhou': {
    headlineVi: 'Trung tâm đường sắt giữa đồng bằng Trung Nguyên',
    storyVi: 'Trịnh Châu kết nối các tuyến tàu cao tốc khắp bốn phương Bắc – Nam – Đông – Tây.',
    landmarkVi: 'Bảo tàng Hà Nam & Tháp Nhị Thất',
    foodVi: 'Mì hầm (烩面) nóng hổi',
    funFactVi: 'Trịnh Châu được mệnh danh là “Trái tim của mạng lưới đường sắt Trung Quốc”.',
    phraseZh: '随着高铁的发展，出行越来越方便。',
    phrasePinyin: 'Suízhe gāotiě de fāzhǎn, chūxíng yuèláiyuè fāngbiàn.',
    phraseVi: 'Cùng với sự phát triển tàu cao tốc, việc đi lại ngày càng thuận tiện.',
    artKey: 'shanghai',
    lessonTitleVi: 'Từ nối 随着 (cùng với đà)',
    tipVi: '随着 + danh từ diễn tả xu hướng thay đổi kéo theo kết quả.',
  },
  't4-luoyang': {
    headlineVi: 'Cố đô mẫu đơn & hang đá Long Môn',
    storyVi: 'Mỗi độ tháng tư, Lạc Dương biến thành biển hoa mẫu đơn rực rỡ sắc hồng, trắng, tím bên tượng đá cổ.',
    landmarkVi: 'Hang đá Long Môn & Vườn mẫu đơn',
    foodVi: 'Tiệc nước Lạc Dương & bánh hoa mẫu đơn',
    funFactVi: 'Hang đá Long Môn có hơn 100.000 bức tượng khắc trên vách núi sông Y!',
    phraseZh: '保护古迹是我们大家的共同责任。',
    phrasePinyin: 'Bǎohù gǔjì shì wǒmen dàjiā de gòngtóng zérèn.',
    phraseVi: 'Bảo vệ di tích cổ là trách nhiệm chung của tất cả chúng ta.',
    artKey: 'beijing',
    lessonTitleVi: 'Di sản & trách nhiệm HSK 4',
    tipVi: 'Cụm từ cố định: 共同责任 (trách nhiệm chung), 保护环境 (bảo vệ môi trường).',
  },
  't4-taiyuan': {
    headlineVi: 'Thành phố trà cũ & sân vườn nhà họ Kiều',
    storyVi: 'Thái Nguyên mang vẻ đẹp trầm mặc với những ngôi nhà cổ tường cao cửa rộng của thương nhân Sơn Tây xưa.',
    landmarkVi: 'Đền Tấn Từ & Phố cổ',
    foodVi: 'Mì cắt dao (刀削面)',
    funFactVi: 'Đầu bếp cắt mì dao nhanh thoăn thoắt, sợi mì bay thẳng vào nồi nước sôi!',
    phraseZh: '这碗面条不仅便宜，而且非常筋道。',
    phrasePinyin: 'Zhè wǎn miàntiáo bùjǐn piányi, érqiě fēicháng jīndao.',
    phraseVi: 'Bát mì này không chỉ rẻ mà còn rất dai ngon.',
    artKey: 'dimsum',
    lessonTitleVi: 'Ẩm thực & đánh giá HSK 4',
    tipVi: '不仅…而且… rất hay xuất hiện trong bài nói giới thiệu trải nghiệm.',
  },
  't4-harbin': {
    headlineVi: 'Vương quốc băng tuyết lấp lánh phương Bắc',
    storyVi: 'Mỗi mùa đông, Cáp Nhĩ Tân thắp sáng cả thành phố bằng những lâu đài băng khổng lồ đủ màu sắc.',
    landmarkVi: 'Thế giới Băng Tuyết & Phố Trung Ương',
    foodVi: 'Kem que Madier & thịt chiên chua ngọt',
    funFactVi: 'Trời âm 25 độ nên bán kem que ngay ngoài đường mà không bao giờ tan!',
    phraseZh: '虽然天气很冷，但是游客们的热情很高。',
    phrasePinyin: 'Suīrán tiānqì hěn lěng, dànshì yóukèmen de rèqíng hěn gāo.',
    phraseVi: 'Tuy trời rất lạnh nhưng sự hào hứng của du khách rất cao.',
    artKey: 'harbin',
    lessonTitleVi: 'Tổng ôn đọc – nghe HSK 4',
    tipVi: 'Phân biệt 热 (nóng) và 热情 (nhiệt tình, hào hứng).',
  },
  't4-wudang': {
    headlineVi: 'Ga bí mật: Đỉnh núi mây Vũ Đang',
    storyVi: 'Núi Vũ Đang nổi tiếng với các võ đường thái cực quyền yên bình giữa rừng thông sương mù.',
    landmarkVi: 'Đỉnh Vàng Vũ Đang',
    foodVi: 'Trà mây núi & món chay thanh đạm',
    funFactVi: 'Nhiều cụ ông cụ bà tập Thái cực quyền mỗi sáng để giữ sức khỏe dẻo dai.',
    phraseZh: '坚持锻炼对身体很有好处。',
    phrasePinyin: 'Jiānchí duànliàn duì shēntǐ hěn yǒu hǎochu.',
    phraseVi: 'Kiên trì tập luyện rất có lợi cho sức khỏe.',
    artKey: 'bamboo',
    lessonTitleVi: 'Sức khỏe & thói quen tốt',
    tipVi: 'Mẫu “对 + ai/cái gì + 有好处” dùng nêu tác dụng tích cực.',
  },
  't4-sanya': {
    headlineVi: 'Ga bí mật: Thiên đường biển ấm Hải Nam',
    storyVi: 'Tam Á nằm ở cực Nam đảo Hải Nam, quanh năm nắng ấm, nước biển xanh trong thấy rõ đàn cá bơi.',
    landmarkVi: 'Vịnh Á Long & Đảo Ngô Chi Châu',
    foodVi: 'Cơm gà Hải Nam & trái xoài tươi',
    funFactVi: 'Ở đây có thể bơi lội ngoài biển ngay cả giữa tháng Một mùa đông!',
    phraseZh: '阳光照在海面上，让人放松极了。',
    phrasePinyin: 'Yángguāng zhào zài hǎimiàn shàng, ràng rén fàngsōng jí le.',
    phraseVi: 'Ánh nắng chiếu trên mặt biển khiến người ta thư giãn vô cùng.',
    artKey: 'guilin',
    lessonTitleVi: 'Bổ ngữ mức độ 极了',
    tipVi: 'Tính từ + 极了 biểu thị mức độ cực kỳ cao (vd: 高兴极了, 漂亮极了).',
  },
  't4-pingyao': {
    headlineVi: 'Ga bí mật: Cổ thành Bình Dao 2.700 năm',
    storyVi: 'Cổ thành Bình Dao giữ nguyên tường thành vuông vức, phố lát đá và các hiệu buôn cổ kính.',
    landmarkVi: 'Tường thành Bình Dao & Phố Minh Thanh',
    foodVi: 'Bánh bột yến mạch & giấm thơm Sơn Tây',
    funFactVi: 'Ngân hàng tư nhân đầu tiên trong lịch sử Trung Quốc ra đời tại Bình Dao!',
    phraseZh: '这座古城完整地保存了原来的样子。',
    phrasePinyin: 'Zhè zuò gǔchéng wánzhěng de bǎocún le yuánlái de yàngzi.',
    phraseVi: 'Cổ thành này bảo tồn trọn vẹn dáng vẻ nguyên bản.',
    artKey: 'palace',
    lessonTitleVi: 'Phó từ hóa với 地 (de)',
    tipVi: 'Đặt tính từ + 地 trước động từ để miêu tả cách thức thực hiện.',
  },

  // === HSK 5 (Tuyến Đại Lục & Con Đường Tơ Lụa) ===
  't5-lanzhou': {
    headlineVi: 'Thành phố duy nhất Hoàng Hà chảy xuyên qua',
    storyVi: 'Lan Châu là nút giao quan trọng dẫn vào Con đường Tơ lụa, nổi tiếng với bát mì kéo thủ công nức tiếng.',
    landmarkVi: 'Cầu sắt Trung Sơn & Đường ven Hoàng Hà',
    foodVi: 'Mì bò Lan Châu kéo tay (兰州拉面)',
    funFactVi: 'Cầu sắt Trung Sơn là cây cầu thép đầu tiên bắc qua sông Hoàng Hà từ năm 1909!',
    phraseZh: '这碗拉面的手艺代代相传，令人赞叹。',
    phrasePinyin: 'Zhè wǎn lāmiàn de shǒuyì dàidài xiāngchuán, lìngrén zàntàn.',
    phraseVi: 'Tay nghề bát mì kéo này lưu truyền nhiều đời, thật đáng khâm phục.',
    artKey: 'dimsum',
    lessonTitleVi: 'Truyền thống & thủ công HSK 5',
    tipVi: '令人 + động từ tâm lý (赞叹, 感动, 难忘) rất chuẩn văn viết HSK 5.',
  },
  't5-xining': {
    headlineVi: 'Cửa ngõ hồ Thanh Hải xanh ngắt',
    storyVi: 'Tây Ninh mát lành là điểm xuất phát khám phá hồ nước mặn lớn nhất Trung Quốc giữa thảo nguyên cải vàng.',
    landmarkVi: 'Hồ Thanh Hải & Chùa Tháp Nhĩ',
    foodVi: 'Sữa chua truyền thống & thịt cừu nướng',
    funFactVi: 'Mùa hè tháng 7, cánh đồng hoa cải vàng rực chạy dài vô tận bên mặt hồ xanh.',
    phraseZh: '宽广的草原让人心胸瞬间开阔起来。',
    phrasePinyin: 'Kuānguǎng de cǎoyuán ràng rén xīnxiōng shùnjiān kāikuò qǐlái.',
    phraseVi: 'Thảo nguyên rộng lớn khiến lòng người thoáng đãng ngay lập tức.',
    artKey: 'lijiang',
    lessonTitleVi: 'Miêu tả cảm nhận sâu HSK 5',
    tipVi: 'Kết hợp 起来 sau tính từ (开阔起来, 热闹起来) chỉ sự chuyển biến bắt đầu.',
  },
  't5-jiayuguan': {
    headlineVi: 'Đệ nhất hùng quan phía Tây Trường Thành',
    storyVi: 'Gia Dục Quan đứng sừng sững giữa sa mạc đá cuội, đánh dấu điểm tận cùng phía Tây của Vạn Lý Trường Thành.',
    landmarkVi: 'Pháo đài Gia Dục Quan & Tường Thành Treo',
    foodVi: 'Dưa lưới & thịt nướng sa mạc',
    funFactVi: 'Người xưa tính toán gạch xây pháo đài chuẩn xác đến mức còn thừa đúng 1 viên đặt trên cổng thành!',
    phraseZh: '面对严峻的自然条件，古人展现了惊人的智慧。',
    phrasePinyin: 'Miànduì yánjùn de zìrán tiáojiàn, gǔrén zhǎnxiàn le jīngrén de zhìhuì.',
    phraseVi: 'Trước điều kiện tự nhiên khắc nghiệt, người xưa đã thể hiện trí tuệ đáng kinh ngạc.',
    artKey: 'beijing',
    lessonTitleVi: 'Nghị luận lịch sử HSK 5',
    tipVi: 'Cụm từ ăn điểm viết luận HSK 5: 面对…挑战/条件, 展现智慧.',
  },
  't5-dunhuang': {
    headlineVi: 'Kho báu bích họa nghìn năm giữa ốc đảo',
    storyVi: 'Đôn Hoàng giữ gìn hồ Nguyệt Nha lấp lánh và hang đá Mạc Cao với nghệ thuật đỉnh cao dọc Con đường Tơ lụa.',
    landmarkVi: 'Hang đá Mạc Cao & Hồ Nguyệt Nha',
    foodVi: 'Nước mơ Lì Pí & chà là khô',
    funFactVi: 'Các chuyên gia ngày nay dùng công nghệ số 3D để bảo tồn trọn vẹn từng nét vẽ cổ!',
    phraseZh: '与其抱怨困难，不如主动寻找解决办法。',
    phrasePinyin: 'Yǔqí bàoyuàn kùnnan, bùrú zhǔdòng xúnzhǎo jiějué bànfǎ.',
    phraseVi: 'Thà chủ động tìm cách giải quyết còn hơn than phiền khó khăn.',
    artKey: 'dunhuang',
    lessonTitleVi: 'Liên từ 与其…不如…',
    tipVi: '与其 A 不如 B nhấn mạnh sự lựa chọn phương án B tối ưu hơn A.',
  },
  't5-turpan': {
    headlineVi: 'Ốc đảo nho ngọt & công trình nước ngầm',
    storyVi: 'Thổ Lỗ Phiên (Turpan) nổi tiếng với thung lũng nho xanh mát và hệ thống kênh ngầm Karez đầy sáng tạo.',
    landmarkVi: 'Thung lũng Nho & Kênh ngầm Khảm Nhi Tỉnh',
    foodVi: 'Nho khô không hạt & dưa Hami',
    funFactVi: 'Hệ thống kênh ngầm Karez dẫn nước băng tan hàng nghìn km mà không bị nắng sa mạc làm bốc hơi!',
    phraseZh: '这项古老的水利工程至今仍发挥着重要作用。',
    phrasePinyin: 'Zhè xiàng gǔlǎo de shuǐlì gōngchéng zhìjīn réng fāhuī zhe zhòngyào zuòyòng.',
    phraseVi: 'Công trình thủy lợi cổ này đến nay vẫn phát huy vai trò quan trọng.',
    artKey: 'dunhuang',
    lessonTitleVi: 'Khoa học & di sản HSK 5',
    tipVi: 'Cụm từ chuẩn báo chí HSK 5: 发挥重要作用 (phát huy vai trò quan trọng).',
  },
  't5-urumqi': {
    headlineVi: 'Dãy Thiên Sơn tuyết phủ trắng xóa quanh năm',
    storyVi: 'Ô Lỗ Mộc Tề (Urumqi) kết nối văn hóa Trung Hoa và Trung Á dưới bóng hồ Thiên Trì lung linh trên đỉnh núi.',
    landmarkVi: 'Hồ Thiên Trì & Bảo tàng Tân Cương',
    foodVi: 'Bánh nang nướng & cơm thập cẩm',
    funFactVi: 'Ô Lỗ Mộc Tề là thành phố lớn nằm xa biển nhất trên Trái Đất!',
    phraseZh: '多元文化的交融使这里焕发出独特魅力。',
    phrasePinyin: 'Duōyuán wénhuà de jiāoróng shǐ zhèlǐ huànfā chū dútè mèilì.',
    phraseVi: 'Sự giao thoa đa văn hóa khiến nơi đây tỏa ra sức hút độc đáo.',
    artKey: 'harbin',
    lessonTitleVi: 'Văn hóa & xã hội HSK 5',
    tipVi: 'Phân biệt 独特 (độc đáo) và 特别 (đặc biệt) trong bài đọc dài.',
  },
  't5-kashgar': {
    headlineVi: 'Khu chợ cổ sầm uất bậc nhất Tơ lụa',
    storyVi: 'Khắc Thập (Kashgar) giữ nhịp sống ấm áp của phố cổ màu đất nung và tiếng nhạc dân tộc rộn ràng.',
    landmarkVi: 'Cổ thành Khắc Thập',
    foodVi: 'Quả lựu ngọt & trà hoa hồng',
    funFactVi: 'Phố cổ này có hơn 2.000 năm lịch sử giao thương Đông – Tây!',
    phraseZh: '只有尊重差异，不同文明才能和谐共处。',
    phrasePinyin: 'Zhǐyǒu zūnzhòng chāyì, bùtóng wénmíng cái néng héxié gòngchǔ.',
    phraseVi: 'Chỉ khi tôn trọng sự khác biệt, các nền văn minh mới chung sống hài hòa.',
    artKey: 'dunhuang',
    lessonTitleVi: 'Tư duy phản biện HSK 5',
    tipVi: 'Từ vựng đắt giá cho Q99/Q100: 尊重 (tôn trọng), 差异 (khác biệt), 和谐 (hài hòa).',
  },
  't5-tianjin': {
    headlineVi: 'Cảng cổ giao thoa kiến trúc Đông – Tây',
    storyVi: 'Thiên Tân sát bên Bắc Kinh, nổi bật với con sông Hải Hà lung linh và những khu phố cổ duyên dáng.',
    landmarkVi: 'Vòng quay Thiên Tân Chi Nhãn & Ngũ Đại Đạo',
    foodVi: 'Bánh bao Cẩu Bất Lý & bánh rán giòn',
    funFactVi: 'Từ Thiên Tân đi tàu cao tốc tới Bắc Kinh chỉ mất khoảng 30 phút!',
    phraseZh: '在现代与传统之间寻找平衡并不容易。',
    phrasePinyin: 'Zài xiàndài yǔ chuántǒng zhījiān xúnzhǎo pínghéng bìng bù róngyì.',
    phraseVi: 'Tìm sự cân bằng giữa hiện đại và truyền thống không hề dễ dàng.',
    artKey: 'shanghai',
    lessonTitleVi: 'Cân bằng truyền thống & hiện đại',
    tipVi: 'Dùng “并不 + tính từ” để phủ định uyển chuyển nhưng sắc sảo.',
  },
  't5-qufu': {
    headlineVi: 'Quê hương Khổng Tử & tinh thần hiếu học',
    storyVi: 'Khúc Phụ lưu giữ Tam Khổng thanh nghiêm, nơi khơi nguồn truyền thống tôn sư trọng đạo hàng nghìn năm.',
    landmarkVi: 'Đền Khổng Tử (Khổng Miếu)',
    foodVi: 'Đậu phụ Khổng Phủ & trà thanh tâm',
    funFactVi: 'Câu nói nổi tiếng “Học mà thường ôn tập lại, chẳng vui sao?” bắt nguồn từ Luận Ngữ!',
    phraseZh: '学而时习之，不亦说乎？',
    phrasePinyin: 'Xué ér shí xí zhī, bú yì yuè hū?',
    phraseVi: 'Học rồi thường xuyên ôn tập, chẳng phải rất vui sao?',
    artKey: 'beijing',
    lessonTitleVi: 'Triết lý học tập HSK 5',
    tipVi: 'Kiên trì ôn tập mỗi ngày chính là chìa khóa vượt mốc HSK 5.',
  },
  't5-shenyang': {
    headlineVi: 'Cố cung Mãn Thanh phương Đông hùng tráng',
    storyVi: 'Thẩm Dương là trung tâm lịch sử – công nghiệp lớn vùng Đông Bắc, khép lại tuyến chính HSK 5 đầy tự hào.',
    landmarkVi: 'Cố cung Thẩm Dương & Cung Đại Chính',
    foodVi: 'Sủi cảo Đông Bắc & lê đông lạnh',
    funFactVi: 'Cố cung Thẩm Dương là 1 trong 2 quần thể cung điện hoàng gia còn lại nguyên vẹn nhất Trung Quốc!',
    phraseZh: '这段旅程让我受益匪浅，终身难忘。',
    phrasePinyin: 'Zhè duàn lǚchéng ràng wǒ shòuyì fěiqiǎn, zhōngshēn nánwàng.',
    phraseVi: 'Chuyến đi này giúp tôi gặt hái rất nhiều và nhớ mãi suốt đời.',
    artKey: 'beijing',
    lessonTitleVi: 'Thành ngữ tổng kết HSK 5',
    tipVi: '受益匪浅 = thu được lợi ích sâu sắc; 终身难忘 = khó quên suốt đời.',
  },
  't5-jiuzhaigou': {
    headlineVi: 'Ga bí mật: Thung lũng hồ ngũ sắc cổ tích',
    storyVi: 'Cửu Trại Câu mê hoặc du khách bởi làn nước xanh ngọc trong vắt thấy rõ thân cây cổ nằm dưới đáy hồ.',
    landmarkVi: 'Hồ Ngũ Hoa & Thác Trân Châu',
    foodVi: 'Nấm rừng & trà thanh cao nguyên',
    funFactVi: 'Nhờ khoáng chất tự nhiên, mặt hồ chuyển từ xanh ngọc sang vàng, lục, lam theo từng mùa!',
    phraseZh: '眼前的湖水清澈见底，宛如仙境。',
    phrasePinyin: 'Yǎnqián de húshuǐ qīngchè jiàndǐ, wǎnrú xiānjìng.',
    phraseVi: 'Mặt hồ trước mắt trong veo thấy đáy, tựa như tiên cảnh.',
    artKey: 'guilin',
    lessonTitleVi: 'Từ vựng miêu tả cao cấp',
    tipVi: '宛如 (wǎnrú) = tựa như, dùng văn viết sang trọng hơn 好像.',
  },
  't5-mohe': {
    headlineVi: 'Ga bí mật: Cực Bắc săn cực quang rực rỡ',
    storyVi: 'Mạc Hà là điểm cực Bắc của Trung Quốc, nơi mùa đông phủ tuyết trắng và đêm hè kéo dài gần như không ngủ.',
    landmarkVi: 'Làng Bắc Cực & Rừng Bạch Dương',
    foodVi: 'Mứt việt quất rừng & súp nóng',
    funFactVi: 'Vào ngày hạ chí tháng 6, bầu trời Mạc Hà sáng rực đến tận gần nửa đêm!',
    phraseZh: '坚持到底的人，终将看到属于自己的极光。',
    phrasePinyin: 'Jiānchí dàodǐ de rén, zhōngjiāng kàndào shǔyú zìjǐ de jíguāng.',
    phraseVi: 'Người kiên trì đến cùng cuối cùng sẽ nhìn thấy cực quang của riêng mình.',
    artKey: 'harbin',
    lessonTitleVi: 'Nghị luận truyền cảm hứng',
    tipVi: '终将 = rồi cuối cùng sẽ; 属于 = thuộc về.',
  },
  't5-hohhot': {
    headlineVi: 'Ga bí mật: Thành phố xanh giữa thảo nguyên',
    storyVi: 'Hô Hòa Hạo Đặc chào đón du khách bằng tiếng đàn mã đầu cầm vang vọng trên đồng cỏ Nội Mông mênh mông.',
    landmarkVi: 'Thảo nguyên Huy Đằng Tích Lặc',
    foodVi: 'Trà sữa mặn thảo nguyên & sữa nướng',
    funFactVi: 'Cái tên Hô Hòa Hạo Đặc trong tiếng Mông Cổ có nghĩa là “Thành phố Xanh”!',
    phraseZh: '读万卷书，行万里路。',
    phrasePinyin: 'Dú wànjuàn shū, xíng wànlǐ lù.',
    phraseVi: 'Đọc vạn quyển sách, đi vạn dặm đường.',
    artKey: 'lijiang',
    lessonTitleVi: 'Thành ngữ & tri thức HSK 5',
    tipVi: 'Đây là thành ngữ vàng xuất hiện cực nhiều trong đề thi HSK 5!',
  },
};

export function getExtraCityArtKey(stationId: string): string | undefined {
  return EXTRA_CITY_META[stationId]?.artKey;
}

/* ==================== HELPER TO CREATE ROUTE STATIONS ==================== */
function mkStation(
  id: string,
  order: number,
  cityVi: string,
  cityZh: string,
  pinyin: string,
  provinceVi: string,
  highlightVi: string,
  gameType: DuHoaKyGameType,
  category: DuHoaKyCategory,
  gameTitleVi: string,
  gameDescVi: string,
  stampChar: string,
  accent: string,
  xpReward: number,
  coinsReward: number,
  mapX: number,
  mapY: number,
  secret?: { requiredStamps: number; branchFromId: string }
): DuHoaKyStation {
  return {
    id,
    order,
    cityVi,
    cityZh,
    pinyin,
    provinceVi,
    highlightVi,
    gameType,
    category,
    gameTitleVi,
    gameDescVi,
    stampChar,
    accent,
    xpReward,
    coinsReward,
    mapX,
    mapY,
    isSecret: Boolean(secret),
    requiredStamps: secret?.requiredStamps,
    branchFromId: secret?.branchFromId,
  };
}

/* ==================== 5 DISTINCT HSK ROUTES ==================== */

// --- HSK 1: Tuyến Cửa Khẩu & Hoa Nam (8 chính + 2 bí mật = 10 ga) ---
const HSK1_MAIN: DuHoaKyStation[] = [
  mkStation('t1-dongxing', 1, 'Đông Hưng', '东兴', 'Dōngxīng', 'Cửa khẩu', 'Khởi hành làm quen chào hỏi tiếng Trung', 'memory-match', 'vocab', 'Lật thẻ Nhớ Cặp', 'Lật 8 cặp chữ Hán – nghĩa Việt thật nhanh để mở vé tàu.', '兴', '#0f766e', 35, 18, 95, 295),
  mkStation('t1-fangchenggang', 2, 'Phòng Thành', '防城港', 'Fángchénggǎng', 'Quảng Tây', 'Thành phố biển gần cửa khẩu', 'falling-words', 'vocab', 'Mưa Từ Vựng', 'Chữ Hán rơi từ trên xuống — bắt đúng nghĩa liên tiếp 12 từ.', '防', '#0284c7', 35, 18, 225, 250),
  mkStation('t1-beihai', 3, 'Bắc Hải', '北海', 'Běihǎi', 'Quảng Tây', 'Bãi biển Ngân Than & trái cây', 'dimsum-order', 'listen', 'Gọi Món Quán Nhỏ', 'Nghe khách gọi và chọn đúng món ăn, nước uống lên khay.', '海', '#0369a1', 40, 20, 355, 285),
  mkStation('t1-nanning', 4, 'Nam Ninh', '南宁', 'Nánníng', 'Quảng Tây', 'Thành phố xanh mát thân thiện', 'tone-detective', 'listen', 'Thám Tử Thanh Điệu', 'Nghe âm thanh phân biệt chuẩn 4 thanh điệu tiếng Trung.', '宁', '#15803d', 40, 20, 480, 200),
  mkStation('t1-liuzhou', 5, 'Liễu Châu', '柳州', 'Liǔzhōu', 'Quảng Tây', 'Thành phố hoa tím mùa xuân', 'radical-builder', 'vocab', 'Ghép Bộ Thủ', 'Lắp ghép hai mảnh bộ thủ thành chữ Hán HSK 1 chuẩn xác.', '柳', '#7c3aed', 45, 22, 620, 145),
  mkStation('t1-guilin', 6, 'Quế Lâm', '桂林', 'Guìlín', 'Quảng Tây', 'Non nước sông Ly tuyệt đẹp', 'pinyin-rush', 'listen', 'Gõ Pinyin Siêu Tốc', 'Nhìn chữ Hán và gõ thật nhanh Pinyin không dấu trước khi hết giờ.', '桂', '#0d9488', 45, 22, 745, 215),
  mkStation('t1-yangshuo', 7, 'Dương Sóc', '阳朔', 'Yángshuò', 'Quảng Tây', 'Thị trấn đạp xe bên cánh đồng', 'sentence-express', 'sentence', 'Đoàn Tàu Xếp Câu', 'Ghép các toa từ vựng thành câu giao tiếp ngắn gọn HSK 1.', '朔', '#b45309', 50, 25, 645, 305),
  mkStation('t1-hezhou', 8, 'Hạ Châu', '贺州', 'Hèzhōu', 'Quảng Tây', 'Cổ trấn yên bình về đích HSK 1', 'panda-duel', 'arena', 'Đấu Trường ChaoBao', 'So tài 12 câu nhanh với gấu trúc ChaoBao để tốt nghiệp HSK 1!', '贺', '#ca8a04', 65, 35, 860, 265),
];

const HSK1_SECRET: DuHoaKyStation[] = [
  mkStation('t1-chongzuo', 9, 'Sùng Tả', '崇左', 'Chóngzuǒ', 'Biên giới · Bí mật', 'Thác Đức Thiên xuyên biên giới', 'word-search', 'secret', 'Săn Từ Bị Ẩn', 'Tìm 2 đợt từ vựng HSK 1 ẩn trong lưới chữ Hán.', '左', '#db2777', 55, 28, 175, 130, { requiredStamps: 3, branchFromId: 't1-dongxing' }),
  mkStation('t1-yulin', 10, 'Ngọc Lâm', '玉林', 'Yùlín', 'Quảng Tây · Bí mật', 'Vườn hoa & thảo mộc phương Nam', 'flower-market', 'secret', 'Chợ Hoa Trái Nghĩa', 'Nối cặp từ trái nghĩa cơ bản (to–nhỏ, nóng–lạnh…).', '玉', '#e11d48', 60, 30, 520, 315, { requiredStamps: 5, branchFromId: 't1-nanning' }),
];

// --- HSK 3: Tuyến Giang Nam & Phố Cổ (10 chính + 3 bí mật = 13 ga) ---
const HSK3_MAIN: DuHoaKyStation[] = [
  mkStation('t3-shenzhen', 1, 'Thâm Quyến', '深圳', 'Shēnzhèn', 'Quảng Đông', 'Đô thị công nghệ & vịnh biển', 'memory-match', 'vocab', 'Lật thẻ Đô Thị', 'Ghép 8 cặp từ HSK 3 chủ đề thành phố & cuộc sống.', '圳', '#2563eb', 50, 25, 105, 300),
  mkStation('t3-xiamen', 2, 'Hạ Môn', '厦门', 'Xiàmén', 'Phúc Kiến', 'Đảo dương cầm Cổ Lãng Tự', 'tone-detective', 'listen', 'Nghe Thanh Điệu Biển', 'Phân biệt nhanh 12 âm thanh điệu giữa sóng biển Hạ Môn.', '厦', '#0284c7', 50, 25, 225, 255),
  mkStation('t3-fuzhou', 3, 'Phúc Châu', '福州', 'Fúzhōu', 'Phúc Kiến', 'Tam Phường Thất Hạng & trà nhài', 'dimsum-order', 'listen', 'Quán Trà Phúc Châu', 'Nghe câu gọi dài và phục vụ đúng món khách yêu cầu.', '福', '#0f766e', 55, 28, 345, 290),
  mkStation('t3-suzhou', 4, 'Tô Châu', '苏州', 'Sūzhōu', 'Giang Tô', 'Viên lâm cổ & tơ lụa mềm mịn', 'radical-builder', 'vocab', 'Ghép Bộ Thủ Giang Nam', 'Hoàn thành 8 chữ Hán HSK 3 theo bộ thủ gợi nghĩa.', '苏', '#0d9488', 55, 28, 465, 230),
  mkStation('t3-nanjing', 5, 'Nam Kinh', '南京', 'Nánjīng', 'Giang Tô', 'Cố đô sáu triều đại mùa thu', 'falling-words', 'vocab', 'Mưa Từ Ngô Đồng', 'Phản xạ nhanh 12 từ vựng rơi đều theo nhịp combo.', '宁', '#b91c1c', 60, 30, 585, 165),
  mkStation('t3-wuxi', 6, 'Vô Tích', '无锡', 'Wúxī', 'Giang Tô', 'Hồ Thái Hồ & anh đào mùa xuân', 'pinyin-rush', 'listen', 'Gõ Pinyin Thái Hồ', 'Đua 65 giây gõ chuẩn 14 từ HSK 3 thật nhanh!', '锡', '#db2777', 60, 30, 710, 200),
  mkStation('t3-qingdao', 7, 'Thanh Đảo', '青岛', 'Qīngdǎo', 'Sơn Đông', 'Mái ngói đỏ bên bờ biển xanh', 'sentence-express', 'sentence', 'Đoàn Tàu Xếp Câu HSK 3', 'Nối câu chữ 把, 比 và 虽然…但是… chuẩn ngữ pháp.', '青', '#0369a1', 65, 32, 795, 105),
  mkStation('t3-dalian', 8, 'Đại Liên', '大连', 'Dàlián', 'Liêu Ninh', 'Cảng biển & tàu điện cổ phương Bắc', 'word-search', 'vocab', 'Săn Từ Cảng Biển', 'Tìm 2 đợt từ HSK 3 ẩn sâu trong bảng chữ Hán.', '连', '#1d4ed8', 65, 32, 625, 78),
  mkStation('t3-chongqing', 9, 'Trùng Khánh', '重庆', 'Chóngqìng', 'Tây Nam', 'Thành phố 8D tàu điện xuyên nhà', 'speed-sort', 'vocab', 'Phân Loại Tàu Điện 8D', 'Phân làn 14 từ vào Danh từ, Động từ hay Tính từ!', '渝', '#ea580c', 70, 36, 405, 115),
  mkStation('t3-zhangjiajie', 10, 'Trương Gia Giới', '张家界', 'Zhāngjiājiè', 'Hồ Nam', 'Rừng cột đá chạm mây trời', 'panda-duel', 'arena', 'Đại Chiến HSK 3', 'So tài 12 câu tốc độ cùng trưởng tàu ChaoBao!', '张', '#ca8a04', 85, 45, 210, 145),
];

const HSK3_SECRET: DuHoaKyStation[] = [
  mkStation('t3-huangshan', 11, 'Hoàng Sơn', '黄山', 'Huángshān', 'An Huy · Bí mật', 'Biển mây & thông Nghênh Khách', 'cloze-lantern', 'secret', 'Đèn Lồng Điền Chỗ Trống', 'Chọn đúng liên từ & bổ ngữ HSK 3 cho 10 câu ngữ cảnh.', '黄', '#b45309', 70, 35, 520, 316, { requiredStamps: 3, branchFromId: 't3-suzhou' }),
  mkStation('t3-fenghuang', 12, 'Phượng Hoàng', '凤凰', 'Fènghuáng', 'Hồ Nam · Bí mật', 'Cổ trấn ánh đèn sông Đà Giang', 'ice-scramble', 'secret', 'Ghép Cụm 4 Chữ', 'Sắp xếp 8 cụm từ / thành ngữ quen thuộc HSK 3.', '凤', '#be123c', 75, 38, 120, 88, { requiredStamps: 6, branchFromId: 't3-zhangjiajie' }),
  mkStation('t3-yangzhou', 13, 'Dương Châu', '扬州', 'Yángzhōu', 'Giang Tô · Bí mật', 'Sấu Tây Hồ & cơm chiên trứ danh', 'grand-loop', 'secret', 'Tổng Hợp Giang Nam', 'Vượt 12 câu tổng hợp nghe – đọc – văn hóa HSK 3.', '扬', '#0891b2', 90, 48, 865, 265, { requiredStamps: 8, branchFromId: 't3-wuxi' }),
];

// --- HSK 4: Tuyến Tây Nam & Trung Nguyên (10 chính + 3 bí mật = 13 ga) ---
const HSK4_MAIN: DuHoaKyStation[] = [
  mkStation('t4-guiyang', 1, 'Quý Dương', '贵阳', 'Guìyáng', 'Quý Châu', 'Cao nguyên mát lành mùa hè', 'memory-match', 'vocab', 'Lật thẻ Cao Nguyên', 'Ghép 8 cặp từ HSK 4 sắc nét & nghe phát âm chuẩn.', '贵', '#0f766e', 60, 30, 100, 295),
  mkStation('t4-dali', 2, 'Đại Lý', '大理', 'Dàlǐ', 'Vân Nam', 'Hồ Nhĩ Hải & núi Thương Sơn', 'falling-words', 'vocab', 'Mưa Từ Hồ Nhĩ Hải', 'Chạm đúng nghĩa 12 từ HSK 4 trước khi rơi chạm sân ga.', '理', '#0284c7', 65, 32, 230, 250),
  mkStation('t4-shangrila', 3, 'Shangri-La', '香格里拉', 'Xiānggélǐlā', 'Vân Nam', 'Thảo nguyên tuyết sơn thanh tịnh', 'tone-detective', 'listen', 'Thanh Điệu Cao Nguyên', 'Luyện tai chuẩn xác qua 12 âm thanh khó hơn.', '香', '#7c3aed', 65, 32, 165, 130),
  mkStation('t4-lhasa', 4, 'Lạp Tát', '拉萨', 'Lāsà', 'Tây Tạng', 'Cung Potala trên nóc nhà thế giới', 'cloze-lantern', 'sentence', 'Điền Chỗ Trống HSK 4', 'Hoàn thành 10 câu ngữ pháp nâng cao (尽管, 只有…才…).', '藏', '#b91c1c', 70, 35, 320, 92),
  mkStation('t4-changsha', 5, 'Trường Sa', '长沙', 'Chángshā', 'Hồ Nam', 'Đêm đèn rực rỡ sông Tương', 'dimsum-order', 'listen', 'Gọi Món Tốc Độ', 'Nghe 6 lượt gọi món phức tạp có điều kiện phủ định.', '湘', '#ea580c', 70, 35, 425, 250),
  mkStation('t4-wuhan', 6, 'Vũ Hán', '武汉', 'Wǔhàn', 'Hồ Bắc', 'Hoàng Hạc Lâu bên Trường Giang', 'pinyin-rush', 'listen', 'Gõ Pinyin Trường Giang', 'Gõ nhanh 14 từ HSK 4 trong vòng 65 giây.', '鄂', '#0369a1', 75, 38, 550, 210),
  mkStation('t4-zhengzhou', 7, 'Trịnh Châu', '郑州', 'Zhèngzhōu', 'Hà Nam', 'Trái tim đường sắt Trung Nguyên', 'speed-sort', 'vocab', 'Phân Loại Cao Tốc', 'Xếp 14 từ HSK 4 chuẩn xác theo từ loại.', '郑', '#0d9488', 75, 38, 660, 145),
  mkStation('t4-luoyang', 8, 'Lạc Dương', '洛阳', 'Luòyáng', 'Hà Nam', 'Hoa mẫu đơn & hang đá Long Môn', 'sentence-express', 'sentence', 'Đoàn Tàu Câu Dài', 'Sắp xếp 8 câu ghép HSK 4 thật trôi chảy.', '洛', '#db2777', 80, 40, 770, 195),
  mkStation('t4-taiyuan', 9, 'Thái Nguyên', '太原', 'Tàiyuán', 'Sơn Tây', 'Kiến trúc thương gia cổ kính', 'word-search', 'vocab', 'Săn Từ Cố Đô', 'Tìm 2 đợt từ HSK 4 ẩn trong lưới 6×6.', '晋', '#92400e', 80, 40, 695, 78),
  mkStation('t4-harbin', 10, 'Cáp Nhĩ Tân', '哈尔滨', "Hā'ěrbīn", 'Hắc Long Giang', 'Vương quốc băng đăng phương Bắc', 'ice-scramble', 'arena', 'Khối Băng 4 Chữ', 'Ghép 8 thành ngữ & cụm 4 chữ trước khi tuyết tan!', '冰', '#0891b2', 95, 50, 865, 118),
];

const HSK4_SECRET: DuHoaKyStation[] = [
  mkStation('t4-wudang', 11, 'Vũ Đang', '武当山', 'Wǔdāngshān', 'Hồ Bắc · Bí mật', 'Đỉnh núi mây & Thái cực quyền', 'radical-builder', 'secret', 'Chế Tác Bộ Thủ', 'Giải 8 câu ghép bộ thủ HSK 4 thú vị.', '武', '#15803d', 80, 40, 495, 316, { requiredStamps: 3, branchFromId: 't4-wuhan' }),
  mkStation('t4-sanya', 12, 'Tam Á', '三亚', 'Sānyà', 'Hải Nam · Bí mật', 'Thiên đường biển ấm cực Nam', 'flower-market', 'secret', 'Đồng – Trái Nghĩa Biển', 'Nối 8 cặp đồng nghĩa / trái nghĩa chuẩn HSK 4.', '亚', '#e11d48', 85, 42, 650, 316, { requiredStamps: 6, branchFromId: 't4-changsha' }),
  mkStation('t4-pingyao', 13, 'Bình Dao', '平遥', 'Píngyáo', 'Sơn Tây · Bí mật', 'Cổ thành tường đá 2.700 năm', 'boss-silkroad', 'secret', 'Thử Thách Trùm HSK 4', 'Chinh phục 15 câu liên hoàn giữ vững 3 tim!', '遥', '#b45309', 110, 58, 490, 72, { requiredStamps: 8, branchFromId: 't4-taiyuan' }),
];

// --- HSK 5: Tuyến Đại Lục & Con Đường Tơ Lụa (10 chính + 3 bí mật = 13 ga) ---
const HSK5_MAIN: DuHoaKyStation[] = [
  mkStation('t5-lanzhou', 1, 'Lan Châu', '兰州', 'Lánzhōu', 'Cam Túc', 'Cầu sắt Hoàng Hà & mì kéo', 'memory-match', 'vocab', 'Lật thẻ Hoàng Hà', 'Ghép 8 cặp từ học thuật & giao tiếp HSK 5.', '兰', '#b45309', 70, 35, 110, 290),
  mkStation('t5-xining', 2, 'Tây Ninh', '西宁', 'Xīníng', 'Thanh Hải', 'Hồ Thanh Hải & hoa cải vàng', 'falling-words', 'vocab', 'Mưa Từ Thanh Hải', 'Phản xạ tốc độ cao với 12 từ vựng HSK 5.', '青', '#0284c7', 75, 38, 225, 225),
  mkStation('t5-jiayuguan', 3, 'Gia Dục Quan', '嘉峪关', 'Jiāyùguān', 'Cam Túc', 'Cửa ải tận cùng Trường Thành', 'radical-builder', 'vocab', 'Giải Mã Bộ Thủ Cổ', 'Ghép 8 chữ Hán học thuật chuẩn HSK 5.', '嘉', '#92400e', 75, 38, 165, 108),
  mkStation('t5-dunhuang', 4, 'Đôn Hoàng', '敦煌', 'Dūnhuáng', 'Cam Túc', 'Hang đá Mạc Cao & bích họa', 'cloze-lantern', 'sentence', 'Bích Họa Điền Từ', 'Chọn sắc thái từ vựng chính xác cho 10 câu HSK 5.', '丝', '#d97706', 85, 42, 310, 78),
  mkStation('t5-turpan', 5, 'Thổ Lỗ Phiên', '吐鲁番', 'Tǔlǔfān', 'Tân Cương', 'Thung lũng nho & kênh ngầm Karez', 'tone-detective', 'listen', 'Thanh Điệu HSK 5', 'Thẩm âm 12 chữ HSK 5 thường gây nhầm lẫn.', '吐', '#15803d', 80, 40, 445, 130),
  mkStation('t5-urumqi', 6, 'Ô Lỗ Mộc Tề', '乌鲁木齐', 'Wūlǔmùqí', 'Tân Cương', 'Thiên Sơn tuyết phủ trắng xóa', 'pinyin-rush', 'listen', 'Gõ Pinyin Thiên Sơn', 'Gõ nhanh 14 từ HSK 5 trong vòng 65 giây!', '乌', '#2563eb', 85, 42, 575, 92),
  mkStation('t5-kashgar', 7, 'Khắc Thập', '喀什', 'Kāshí', 'Tân Cương', 'Phố cổ 2.000 năm Tơ lụa', 'speed-sort', 'vocab', 'Phân Loại Văn Viết', 'Sắp xếp 14 từ HSK 5 vào đúng nhóm từ loại.', '喀', '#be123c', 85, 42, 660, 215),
  mkStation('t5-tianjin', 8, 'Thiên Tân', '天津', 'Tiānjīn', 'Bờ biển Bắc', 'Cảng cổ giao thoa kiến trúc', 'sentence-express', 'sentence', 'Đoàn Tàu Câu HSK 5', 'Ghép 8 câu văn nghị luận & liên từ dài.', '津', '#0d9488', 90, 45, 765, 290),
  mkStation('t5-qufu', 9, 'Khúc Phụ', '曲阜', 'Qūfù', 'Sơn Đông', 'Quê hương Khổng Tử hiếu học', 'ice-scramble', 'vocab', 'Thành Ngữ 4 Chữ', 'Lắp ghép 8 thành ngữ HSK 5 kinh điển.', '儒', '#7c3aed', 90, 45, 785, 145),
  mkStation('t5-shenyang', 10, 'Thẩm Dương', '沈阳', 'Shěnyáng', 'Liêu Ninh', 'Cố cung Mãn Thanh phương Đông', 'boss-silkroad', 'arena', 'Đại Boss Tơ Lụa 15 Câu', 'Chinh phục 15 câu HSK 5 liên hoàn với 3 tim máu!', '沈', '#b91c1c', 125, 68, 880, 90),
];

const HSK5_SECRET: DuHoaKyStation[] = [
  mkStation('t5-jiuzhaigou', 11, 'Cửu Trại Câu', '九寨沟', 'Jiǔzhàigōu', 'Tứ Xuyên · Bí mật', 'Thung lũng hồ ngũ sắc cổ tích', 'flower-market', 'secret', 'Đồng – Trái Nghĩa HSK 5', 'Nối 8 cặp từ đồng – trái nghĩa sắc thái cao cấp.', '寨', '#0891b2', 95, 50, 355, 290, { requiredStamps: 3, branchFromId: 't5-xining' }),
  mkStation('t5-mohe', 12, 'Mạc Hà', '漠河', 'Mòhé', 'Cực Bắc · Bí mật', 'Cực Bắc săn cực quang rực rỡ', 'grand-loop', 'secret', 'Thử Thách Cực Quang', 'Vượt 12 câu tổng hợp ngữ pháp & thành ngữ HSK 5.', '漠', '#0369a1', 105, 55, 560, 298, { requiredStamps: 6, branchFromId: 't5-urumqi' }),
  mkStation('t5-hohhot', 13, 'Hô Hòa Hạo Đặc', '呼和浩特', 'Hūhéhàotè', 'Nội Mông · Bí mật', 'Thành phố xanh giữa thảo nguyên', 'panda-duel', 'secret', 'Đấu Trường 1v1 Đỉnh Cao', 'Đọ sức 12 câu HSK 5 cùng trưởng tàu ChaoBao!', '蒙', '#ca8a04', 120, 62, 480, 215, { requiredStamps: 8, branchFromId: 't5-turpan' }),
];

/* ==================== 5 REGIONAL MAPS (64 UNIQUE CITIES TOTAL) ==================== */

const REGION_MAP: Record<TravelRegionId, TravelRegionMeta> = {
  heritage: {
    id: 'heritage',
    shortLabel: 'Di sản',
    titleVi: 'Di Sản Đông – Tây',
    subtitleVi: 'Đông Hưng, Quế Lâm, Quảng Châu, Hàng Châu, Thượng Hải, Bắc Kinh, Tây An, Thành Đô, Lào Cai',
    accent: '#0284c7',
    mainStations: DUHOAKY_STATIONS,
    secretStations: DUHOAKY_SECRET_STATIONS,
    allStations: [...DUHOAKY_STATIONS, ...DUHOAKY_SECRET_STATIONS],
    returnTrackPath: 'M 145,170 C 48,196 28,270 85,300',
  },
  south: {
    id: 'south',
    shortLabel: 'Hoa Nam',
    titleVi: 'Cửa Khẩu & Hoa Nam',
    subtitleVi: 'Phòng Thành, Bắc Hải, Liễu Châu, Dương Sóc, Hạ Châu, Sùng Tả, Ngọc Lâm',
    accent: '#0d9488',
    mainStations: HSK1_MAIN,
    secretStations: HSK1_SECRET,
    allStations: [...HSK1_MAIN, ...HSK1_SECRET],
    returnTrackPath: 'M 860,265 C 940,340 120,375 95,295',
  },
  jiangnan: {
    id: 'jiangnan',
    shortLabel: 'Giang Nam',
    titleVi: 'Giang Nam & Phố Cổ',
    subtitleVi: 'Thâm Quyến, Hạ Môn, Phúc Châu, Tô Châu, Nam Kinh, Vô Tích, Thanh Đảo, Đại Liên, Trùng Khánh, Trương Gia Giới',
    accent: '#2563eb',
    mainStations: HSK3_MAIN,
    secretStations: HSK3_SECRET,
    allStations: [...HSK3_MAIN, ...HSK3_SECRET],
    returnTrackPath: 'M 210,145 C 65,165 40,265 105,300',
  },
  southwest: {
    id: 'southwest',
    shortLabel: 'Tây Nam',
    titleVi: 'Tây Nam & Trung Nguyên',
    subtitleVi: 'Quý Dương, Đại Lý, Shangri-La, Lạp Tát, Trường Sa, Vũ Hán, Trịnh Châu, Lạc Dương, Thái Nguyên, Cáp Nhĩ Tân',
    accent: '#7c3aed',
    mainStations: HSK4_MAIN,
    secretStations: HSK4_SECRET,
    allStations: [...HSK4_MAIN, ...HSK4_SECRET],
    returnTrackPath: 'M 865,118 C 940,350 110,365 100,295',
  },
  silkroad: {
    id: 'silkroad',
    shortLabel: 'Tơ lụa',
    titleVi: 'Đại Lục & Tơ Lụa',
    subtitleVi: 'Lan Châu, Tây Ninh, Gia Dục Quan, Đôn Hoàng, Thổ Lỗ Phiên, Ô Lỗ Mộc Tề, Khắc Thập, Thiên Tân, Khúc Phụ, Thẩm Dương',
    accent: '#b45309',
    mainStations: HSK5_MAIN,
    secretStations: HSK5_SECRET,
    allStations: [...HSK5_MAIN, ...HSK5_SECRET],
    returnTrackPath: 'M 880,90 C 950,350 130,365 110,290',
  },
};

function buildFull64Route(
  level: TravelHskLevel,
  titleVi: string,
  subtitleVi: string,
  accent: string,
  regionOrder: TravelRegionId[]
): TravelRouteMeta {
  let seq = 1;
  const regions: TravelRegionMeta[] = regionOrder.map((rid) => {
    const base = REGION_MAP[rid];
    const main = base.mainStations.map((st) => ({ ...st, order: seq++ }));
    const secret = base.secretStations.map((st) => ({ ...st, order: seq++ }));
    return {
      ...base,
      mainStations: main,
      secretStations: secret,
      allStations: [...main, ...secret],
    };
  });
  const mainStations = regions.flatMap((r) => r.mainStations);
  const secretStations = regions.flatMap((r) => r.secretStations);
  const allStations = [...mainStations, ...secretStations];
  return {
    level,
    label: `HSK ${level}`,
    tier: hskLevelToTier(level),
    titleVi,
    subtitleVi,
    accent,
    regions,
    mainStations,
    secretStations,
    allStations,
    returnTrackPath: regions[0].returnTrackPath,
  };
}

export const TRAVEL_ROUTES: Record<TravelHskLevel, TravelRouteMeta> = {
  2: buildFull64Route(
    2,
    'Hành trình HSK 2 · 64 ga xuyên Trung Hoa',
    'Mở đầu từ 15 ga Di Sản quen thuộc (giữ nguyên dấu mộc cũ của bé), sau đó đi tiếp Hoa Nam, Giang Nam, Tây Nam & Tơ Lụa',
    '#0284c7',
    ['heritage', 'south', 'jiangnan', 'southwest', 'silkroad']
  ),
  3: buildFull64Route(
    3,
    'Hành trình HSK 3 · 64 ga xuyên Trung Hoa',
    'Khởi hành từ Giang Nam & Phố Cổ, chinh phục Tây Nam, Tơ Lụa, Hoa Nam & Di Sản với bộ từ và câu hỏi chuẩn HSK 3',
    '#2563eb',
    ['jiangnan', 'southwest', 'silkroad', 'south', 'heritage']
  ),
  4: buildFull64Route(
    4,
    'Hành trình HSK 4 · 64 ga xuyên Trung Hoa',
    'Khởi hành từ Tây Nam & Trung Nguyên, mở rộng toàn tuyến 64 ga nâng cao phản xạ đọc – nghe – ngữ pháp HSK 4',
    '#7c3aed',
    ['southwest', 'silkroad', 'jiangnan', 'heritage', 'south']
  ),
  5: buildFull64Route(
    5,
    'Hành trình HSK 5 · 64 ga xuyên Trung Hoa',
    'Khởi hành từ Con Đường Tơ Lụa, băng qua 64 thành phố cùng bài luyện đọc – viết – thành ngữ đỉnh cao HSK 5',
    '#b45309',
    ['silkroad', 'southwest', 'heritage', 'jiangnan', 'south']
  ),
};

export const MASTER_64_STATIONS: DuHoaKyStation[] = TRAVEL_ROUTES[2].allStations;
export const ALL_TRAVEL_STATIONS: DuHoaKyStation[] = MASTER_64_STATIONS;
export const TOTAL_TRAVEL_STATIONS = MASTER_64_STATIONS.length;
export const STATIONS_PER_LEVEL = 64;

/* ==================== VOCAB POOL BY EXACT HSK LEVEL ==================== */

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function detPick<T>(arr: T[], count: number, seed: string): T[] {
  const out = [...arr];
  let h = hashSeed(seed);
  for (let i = out.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.slice(0, count);
}

const VOCAB_BY_HSK: Record<TravelHskLevel, VocabItem[]> = {
  2: VOCAB_LIST.filter((v) => getVocabHskLevel(v) === 2),
  3: VOCAB_LIST.filter((v) => getVocabHskLevel(v) === 3),
  4: VOCAB_LIST.filter((v) => getVocabHskLevel(v) === 4),
  5: VOCAB_LIST.filter((v) => getVocabHskLevel(v) === 5),
};

export function getVocabPoolForHsk(level: TravelHskLevel): VocabItem[] {
  return VOCAB_BY_HSK[level].length >= 16 ? VOCAB_BY_HSK[level] : VOCAB_LIST;
}

function vocabToStationItem(v: VocabItem): StationVocabItem {
  return {
    hanzi: v.hanzi,
    pinyin: v.pinyin,
    meaning: v.meaning,
    noteVi: v.tip || v.exampleMeaning || `Từ vựng chuẩn ${v.category ?? 'HSK'}`,
  };
}

function buildTicketPhrasesFromVocab(
  cityZh: string,
  cityVi: string,
  cityPy: string,
  picked: VocabItem[],
  meta?: ExtraCityMeta
): StationTicketPhrase[] {
  const phrases: StationTicketPhrase[] = [];
  if (meta) {
    const cleanZh = meta.phraseZh.replace(/[。！？，、.,!?]+$/g, '');
    const half = Math.max(1, Math.floor(cleanZh.length / 2));
    const t1 = cleanZh.slice(0, half);
    const t2 = cleanZh.slice(half);
    if (t1 && t2) {
      phrases.push({ zh: cleanZh, pinyin: meta.phrasePinyin, vi: meta.phraseVi, tokens: [t1, t2] });
    }
  }
  phrases.push({
    zh: `我要去${cityZh}`,
    pinyin: `Wǒ yào qù ${cityPy}.`,
    vi: `Tớ muốn đi ${cityVi}.`,
    tokens: ['我要', '去', cityZh],
  });
  for (const v of picked) {
    if (phrases.length >= 4) break;
    const raw = (v.exampleHanzi ?? '').replace(/[。！？，、.,!?\s]+/g, '');
    if (raw.length >= 4 && raw.length <= 12) {
      const a = raw.slice(0, Math.floor(raw.length / 3));
      const b = raw.slice(Math.floor(raw.length / 3), Math.floor((raw.length * 2) / 3));
      const c = raw.slice(Math.floor((raw.length * 2) / 3));
      if (a && b && c) {
        phrases.push({
          zh: raw,
          pinyin: v.examplePinyin ?? v.pinyin,
          vi: v.exampleMeaning ?? v.meaning,
          tokens: [a, b, c],
        });
      }
    }
  }
  return phrases.slice(0, 4);
}

/* ==================== UNIFIED POSTCARD, LESSON & BONUS HELPERS ==================== */

export function getTravelPostcard(station: DuHoaKyStation): DuHoaKyPostcard {
  const legacy = DUHOAKY_POSTCARDS[station.id];
  if (legacy) return legacy;
  const meta = EXTRA_CITY_META[station.id];
  if (meta) {
    return {
      stationId: station.id,
      headlineVi: meta.headlineVi,
      storyVi: meta.storyVi,
      landmarkVi: meta.landmarkVi,
      foodVi: meta.foodVi,
      funFactVi: meta.funFactVi,
      phraseZh: meta.phraseZh,
      phrasePinyin: meta.phrasePinyin,
      phraseVi: meta.phraseVi,
    };
  }
  return {
    stationId: station.id,
    headlineVi: `Điểm dừng ${station.cityVi}`,
    storyVi: station.highlightVi,
    landmarkVi: station.provinceVi,
    foodVi: 'Đặc sản địa phương',
    funFactVi: `Khám phá nét đẹp văn hóa tại ${station.cityVi} (${station.cityZh}).`,
    phraseZh: `你好，${station.cityZh}！`,
    phrasePinyin: `Nǐ hǎo, ${station.pinyin}!`,
    phraseVi: `Xin chào, ${station.cityVi}!`,
  };
}

export function getTravelBonusMode(station: DuHoaKyStation): StationBonusMode {
  return station.order % 2 === 1 ? 'ticket-builder' : 'speed-link';
}

export function getTravelStationLesson(
  station: DuHoaKyStation,
  level: TravelHskLevel
): StationLessonContent {
  const tier = hskLevelToTier(level);
  const legacy = DUHOAKY_STATION_LESSONS[station.id]?.[tier];
  const pool = getVocabPoolForHsk(level);

  if (legacy) {
    // Enrich classic station lesson from 5 -> 8 unique vocab items using exact HSK vocab pool!
    const existingSet = new Set(legacy.vocab.map((v) => v.hanzi));
    const extras = detPick(
      pool.filter((v) => !existingSet.has(v.hanzi)),
      3,
      `enr-${level}-${station.id}`
    ).map(vocabToStationItem);
    return {
      ...legacy,
      vocab: [...legacy.vocab, ...extras],
    };
  }

  const meta = EXTRA_CITY_META[station.id];
  const picked = detPick(pool, 8, `lsn-${level}-${station.id}`);
  const firstWord = picked[0];

  return {
    titleVi: meta?.lessonTitleVi ?? `Từ vựng & Giao tiếp ${station.cityVi}`,
    tipVi:
      meta?.tipVi ??
      `Ghi nhớ 8 từ vựng HSK ${level} gắn với chuyến tàu tới ${station.cityVi}.`,
    vocab: picked.map(vocabToStationItem),
    dialogue: [
      {
        speaker: 'Khách du lịch',
        zh: `请问，去${station.cityZh}怎么走？`,
        pinyin: `Qǐngwèn, qù ${station.pinyin} zěnme zǒu?`,
        vi: `Cho tôi hỏi, đi đến ${station.cityVi} đi lối nào?`,
      },
      {
        speaker: 'Người dân',
        zh: meta?.phraseZh ?? (firstWord?.exampleHanzi || `欢迎来到${station.cityZh}！`),
        pinyin: meta?.phrasePinyin ?? (firstWord?.examplePinyin || `Huānyíng láidào ${station.pinyin}!`),
        vi: meta?.phraseVi ?? (firstWord?.exampleMeaning || `Chào mừng bạn đến ${station.cityVi}!`),
      },
    ],
    ticketPhrases: buildTicketPhrasesFromVocab(
      station.cityZh,
      station.cityVi,
      station.pinyin,
      picked,
      meta
    ),
  };
}

/** Deterministic scenic branch path for secret stations inside any regional map. */
export function getTravelSecretBranchPath(
  sec: DuHoaKyStation,
  region: TravelRegionMeta
): string {
  const from = region.mainStations.find((s) => s.id === sec.branchFromId);
  if (!from) return '';
  if (region.id === 'heritage') {
    switch (sec.id) {
      case 'dhk-dunhuang':
        return `M ${from.mapX},${from.mapY} C 402,26 300,18 ${sec.mapX},${sec.mapY}`;
      case 'dhk-harbin':
        return `M ${from.mapX},${from.mapY} C 728,34 804,36 ${sec.mapX},${sec.mapY}`;
      case 'dhk-chongqing':
        return `M ${from.mapX},${from.mapY} C 344,124 352,166 ${sec.mapX},${sec.mapY}`;
      case 'dhk-lijiang':
        return `M ${from.mapX},${from.mapY} C 118,138 74,114 ${sec.mapX},${sec.mapY}`;
      case 'dhk-kunming':
        return `M ${from.mapX},${from.mapY} C 242,264 252,292 ${sec.mapX},${sec.mapY}`;
    }
  }
  const mx = (from.mapX + sec.mapX) / 2;
  const my = (from.mapY + sec.mapY) / 2 + (sec.mapY < from.mapY ? -24 : 24);
  return `M ${from.mapX},${from.mapY} Q ${mx.toFixed(0)},${my.toFixed(0)} ${sec.mapX},${sec.mapY}`;
}
