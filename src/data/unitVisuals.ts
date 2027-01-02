import type { UnitData } from '../types/learning';
import hsk5HeroBanner from '../assets/images/hsk5_hero_banner.webp';
import hsk5ReadShadow from '../assets/images/hsk5_read_shadow.webp';
import hsk5ReadNature from '../assets/images/hsk5_read_nature.webp';
import hsk5ReadSmart from '../assets/images/hsk5_read_smart.webp';
import hsk5SceneBeijing from '../assets/images/hsk5_scene_beijing.webp';
import hsk5SceneGuilin from '../assets/images/hsk5_scene_guilin.webp';
import hsk5SceneShanghai from '../assets/images/hsk5_scene_shanghai.webp';
import hsk5SceneLijiang from '../assets/images/hsk5_scene_lijiang.webp';
import hsk5SceneDunhuang from '../assets/images/hsk5_scene_dunhuang.webp';
import hsk5SceneStudy from '../assets/images/hsk5_scene_study.webp';
import { getHsk5SeriesTag, getHsk5UnitImage } from './hsk5Visuals';

/** Curated scenic 16:9 WebP banners for every HSK 2, HSK 3 & HSK 4 unit (zero extra bundle size!) */
const HSK234_UNIT_ART_MAP: Record<string, string> = {
  // === HSK 2 (17 units) ===
  u7: hsk5SceneGuilin,        // Thời tiết & Bầu trời
  u8: hsk5SceneLijiang,       // Sở thích & Niềm vui
  u9: hsk5ReadNature,         // Cơ thể của bé
  u21: hsk5SceneStudy,        // Đồ dùng học tập
  u22: hsk5SceneBeijing,      // Vị trí & Phương hướng
  u23: hsk5SceneLijiang,      // Địa điểm quanh bé
  u27: hsk5SceneShanghai,     // Mua sắm & Giá tiền
  u28: hsk5ReadNature,        // Sức khỏe & Giúp đỡ
  u31: hsk5SceneLijiang,      // Nhà hàng & Gọi món
  u32: hsk5ReadShadow,        // Sinh nhật & Tiệc vui
  u35: hsk5HeroBanner,        // Thăm nhà bạn & Phép lịch sự
  u36: hsk5SceneStudy,        // Thể thao, Kiểm tra & 得
  u39: hsk5ReadSmart,         // Gọi điện & Hẹn gặp
  u40: hsk5SceneDunhuang,     // Khách sạn & Chuyến đi
  u41: hsk5HeroBanner,        // Cuối tuần & Việc nhà
  u45: hsk5SceneStudy,        // Ngữ pháp: So sánh 比
  u46: hsk5SceneShanghai,     // Ngữ pháp: 完 / 到
  u49: hsk5SceneShanghai,     // Di chuyển & Đổi tuyến
  u50: hsk5SceneBeijing,      // Ngân hàng & Bưu điện
  u51: hsk5SceneGuilin,       // Bốn mùa & Kỳ nghỉ

  // === HSK 3 (17 units) ===
  u10: hsk5SceneShanghai,     // Giao thông & Chuyến đi
  u11: hsk5SceneStudy,        // Thời gian & Một ngày
  u12: hsk5SceneLijiang,      // Trang phục & Phẩm chất
  u24: hsk5HeroBanner,        // Vì sao & Tuy nhiên
  u25: hsk5SceneBeijing,      // So sánh & Nhất
  u26: hsk5SceneDunhuang,     // Thứ tự & Kể chuyện
  u29: hsk5ReadSmart,         // Câu chữ 把 & Lựa chọn
  u30: hsk5HeroBanner,        // Kế hoạch & Thành công
  u33: hsk5SceneGuilin,       // Du lịch & Chỉ đường
  u34: hsk5SceneLijiang,      // Trải nghiệm & Cảm xúc
  u37: hsk5ReadNature,        // Dọn phòng, Môi trường & 被
  u38: hsk5SceneStudy,        // Thói quen, Niềm tin & 越来越
  u42: hsk5ReadSmart,         // Công nghệ & Học online
  u43: hsk5ReadShadow,        // Lễ nghi, Tết & Sự cẩn thận
  u44: hsk5SceneDunhuang,     // Tâm lý vững & Cơ hội
  u47: hsk5SceneBeijing,      // Ngữ pháp: 把 & 被
  u48: hsk5SceneShanghai,     // Ngữ pháp: Bổ ngữ xu hướng & Liên từ
  u52: hsk5HeroBanner,        // Phương pháp học & Thư viện
  u53: hsk5SceneShanghai,     // Hợp tác nhóm & Giao tiếp công việc
  u54: hsk5SceneLijiang,      // Mục tiêu, Thư giãn & Trưởng thành

  // === HSK 4 (4 units) ===
  u13: hsk5HeroBanner,        // Phòng của bé & Ngăn nắp
  u14: hsk5SceneShanghai,     // Đi siêu thị & Mua sắm
  u15: hsk5ReadNature,        // Sức khỏe & Thể thao
  u16: hsk5SceneGuilin,       // Thiên nhiên & Bảo vệ Trái Đất
};

export function getUnitBannerImage(unit: UnitData): string | null {
  if (unit.level === 5) return getHsk5UnitImage(unit.id);
  return HSK234_UNIT_ART_MAP[unit.id] ?? hsk5HeroBanner;
}

export interface UnitSeriesTag {
  label: string;
  tone: 'vol1' | 'vol2' | 'ext' | 'exp' | 'h2' | 'h3' | 'h4' | 'gram';
}

export function getUnitSeriesTag(unit: UnitData): UnitSeriesTag {
  if (unit.level === 5) return getHsk5SeriesTag(unit.id);
  if (unit.level === 4) return { label: 'HSK 4 Nâng cao', tone: 'h4' };
  if (unit.id === 'u45' || unit.id === 'u46' || unit.id === 'u47' || unit.id === 'u48') {
    return { label: `HSK ${unit.level} Ngữ pháp`, tone: 'gram' };
  }
  if (unit.level === 3) {
    return { label: ['u33', 'u34', 'u37', 'u38', 'u42', 'u43', 'u44'].includes(unit.id) ? 'HSK 3 Thực chiến' : 'HSK 3 Chuẩn', tone: 'h3' };
  }
  return { label: ['u31', 'u32', 'u35', 'u36', 'u39', 'u40', 'u41'].includes(unit.id) ? 'HSK 2 Giao tiếp' : 'HSK 2 Chuẩn', tone: 'h2' };
}
