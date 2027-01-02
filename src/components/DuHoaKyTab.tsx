import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
  Compass,
  Flame,
  Lock,
  MailOpen,
  MessageSquare,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Stamp,
  Timer,
  TrainFront,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import heroUltraImg from '../assets/images/duhoaky_hero_ultra_1798802574276.jpg';
import heroTrainLegacyImg from '../assets/images/duhoaky_hero_train_1798801331678.jpg';
import mapBackdropImg from '../assets/images/duhoaky_map_backdrop_1798802573033.jpg';
import guilinRiverImg from '../assets/images/duhoaky_guilin_river_1798802574469.jpg';
import beijingGateImg from '../assets/images/duhoaky_beijing_gate_1798802575087.jpg';
import shanghaiMaglevImg from '../assets/images/duhoaky_shanghai_maglev_1798802574953.jpg';
import harbinIceImg from '../assets/images/duhoaky_harbin_ice_1798802575629.jpg';
import stampCardImg from '../assets/images/duhoaky_stamp_card_1798801333755.jpg';
import dimsumStallImg from '../assets/images/duhoaky_dimsum_stall_1798801333476.jpg';
import pandaArenaImg from '../assets/images/duhoaky_panda_arena_1798801334083.jpg';
import lijiangSecretImg from '../assets/images/duhoaky_secret_lijiang_1798801861980.jpg';
import dunhuangBossImg from '../assets/images/duhoaky_dunhuang_boss_1798801862813.jpg';
import bambooMoonImg from '../assets/images/backdrop_bamboo_moon_1798712679778.jpg';
import lanternMarketImg from '../assets/images/backdrop_lantern_market_1798712682106.jpg';
import palaceTerraceImg from '../assets/images/backdrop_palace_terrace_1798712682779.jpg';
import {
  type DuHoaKyCategory,
  type DuHoaKyStation,
  type DuHoaKyTier,
} from '../data/duHoaKyData';
import {
  getStationGoldBenchmark,
  isStationUnlocked,
  type DuHoaKyPostcard,
} from '../data/duHoaKyExpansion';
import {
  getExtraCityArtKey,
  getTravelHighScore,
  getTravelPostcard,
  getTravelSecretBranchPath,
  getTravelStamp,
  hskLevelToTier,
  STATIONS_PER_LEVEL,
  TRAVEL_HSK_LEVELS,
  TRAVEL_ROUTES,
  type TravelHskLevel,
} from '../data/travelRoutes';
import {
  getGrand64Coords,
  getNextTravelChest,
  getTravelChestState,
  TRAVEL_CHEST_MILESTONES,
  type ClaimedTravelChestSummary,
  type TravelChestMilestone,
} from '../data/travelRewards';
import type { UserProgress } from '../types/learning';
import { playDuHoaKySfx, speakChinese } from '../utils/audio';
import { DuHoaKyGameRunner } from './DuHoaKyGames';
import {
  MistakeReviewModal,
  type DuHoaKyMissedItem,
  type DuHoaKyRoundResult,
} from './DuHoaKySecretGames';
import {
  DuHoaKyAnalyticsAndBadgesView,
  DuHoaKyDailyPlan,
  DuHoaKyHsk5ExamView,
  DuHoaKyShadowingStudio,
} from './DuHoaKyMastery';
import {
  DuHoaKyRoleplayView,
  DuHoaKyTrainSkinsBar,
} from './DuHoaKyWorkshop';
import {
  computeDuHoaKyBadges,
  isTrainSkinUnlocked,
  loadBonusUnlockedTrains,
  TRAIN_SKINS,
  type TrainSkin,
} from '../data/duHoaKyRoleplay';
import { ToneText } from './ToneText';

interface DuHoaKyTabProps {
  progress: UserProgress;
  onFinishStation: (
    station: DuHoaKyStation,
    tier: DuHoaKyTier,
    result: DuHoaKyRoundResult,
    hskLevel: TravelHskLevel
  ) => void;
  onRecordMistake: (station: DuHoaKyStation, item: DuHoaKyMissedItem) => void;
  onMasterMistake: (mistakeId: string) => void;
  onClearAllMistakes: () => void;
  onClaimTravelChest: (
    level: TravelHskLevel,
    milestone: TravelChestMilestone
  ) => ClaimedTravelChestSummary | null;
  onResetTravel: () => void;
}

type ViewMode =
  | 'map'
  | 'passport'
  | 'postcards'
  | 'mistakes'
  | 'leaderboard'
  | 'shadowing'
  | 'roleplay'
  | 'exam'
  | 'analytics';

const STATION_ART: Record<string, { src: string; alt: string; crop?: boolean }> = {
  'dhk-dongxing': { src: heroTrainLegacyImg, alt: 'Đoàn tàu khởi hành từ Đông Hưng – Móng Cái' },
  'dhk-nanning': { src: guilinRiverImg, alt: 'Cảnh non nước xanh mát vùng Quảng Tây', crop: true },
  'dhk-guilin': { src: guilinRiverImg, alt: 'Bình minh trên sông Ly Quế Lâm', crop: true },
  'dhk-guangzhou': { src: dimsumStallImg, alt: 'Quầy ẩm thực Dimsum Quảng Châu' },
  'dhk-hangzhou': { src: bambooMoonImg, alt: 'Hồ nước và rừng trúc tĩnh lặng Hàng Châu' },
  'dhk-shanghai': { src: shanghaiMaglevImg, alt: 'Bến Thượng Hải và tàu đệm từ về đêm' },
  'dhk-beijing': { src: beijingGateImg, alt: 'Cố Cung và Vạn Lý Trường Thành Bắc Kinh' },
  'dhk-xian': { src: palaceTerraceImg, alt: 'Cố đô cổ kính Tây An dưới ánh đèn' },
  'dhk-chengdu': { src: pandaArenaImg, alt: 'Trưởng tàu gấu trúc ChaoBao tại ga Thành Đô' },
  'dhk-laocai': { src: stampCardImg, alt: 'Hộ chiếu dấu mộc và vé tàu về đích Lào Cai' },
  'dhk-kunming': { src: lanternMarketImg, alt: 'Phố chợ rực rỡ sắc màu Côn Minh' },
  'dhk-lijiang': { src: lijiangSecretImg, alt: 'Cổ trấn Lệ Giang soi bóng tuyết sơn Ngọc Long' },
  'dhk-chongqing': { src: shanghaiMaglevImg, alt: 'Thành phố ánh đèn và tàu điện trên cao Trùng Khánh' },
  'dhk-harbin': { src: harbinIceImg, alt: 'Lâu đài băng đăng lấp lánh Cáp Nhĩ Tân' },
  'dhk-dunhuang': { src: dunhuangBossImg, alt: 'Ốc đảo Đôn Hoàng trên Con đường Tơ lụa' },
};

const ART_BY_KEY: Record<string, { src: string; alt: string; crop?: boolean }> = {
  heroTrain: { src: heroTrainLegacyImg, alt: 'Đoàn tàu du lịch khởi hành' },
  guilin: { src: guilinRiverImg, alt: 'Non nước hữu tình', crop: true },
  dimsum: { src: dimsumStallImg, alt: 'Ẩm thực đường phố Trung Hoa' },
  bamboo: { src: bambooMoonImg, alt: 'Rừng trúc & hồ nước tĩnh lặng' },
  shanghai: { src: shanghaiMaglevImg, alt: 'Thành phố hiện đại & tàu cao tốc' },
  beijing: { src: beijingGateImg, alt: 'Kiến trúc cố đô & Trường Thành' },
  palace: { src: palaceTerraceImg, alt: 'Cố đô cổ kính dưới ánh đèn' },
  panda: { src: pandaArenaImg, alt: 'Trưởng tàu gấu trúc ChaoBao' },
  stamp: { src: stampCardImg, alt: 'Hộ chiếu dấu mộc du lịch' },
  lantern: { src: lanternMarketImg, alt: 'Phố chợ đèn lồng rực rỡ' },
  lijiang: { src: lijiangSecretImg, alt: 'Cổ trấn soi bóng tuyết sơn' },
  harbin: { src: harbinIceImg, alt: 'Lâu đài băng đăng lấp lánh' },
  dunhuang: { src: dunhuangBossImg, alt: 'Ốc đảo Con đường Tơ lụa' },
};

function getStationArt(station: DuHoaKyStation): { src: string; alt: string; crop?: boolean } {
  const direct = STATION_ART[station.id];
  if (direct) return direct;
  const key = getExtraCityArtKey(station.id);
  if (key && ART_BY_KEY[key]) return ART_BY_KEY[key];
  return { src: heroUltraImg, alt: station.cityVi };
}

function getCategoryFilters(totalCount: number, secretCount: number): { id: 'all' | DuHoaKyCategory; label: string }[] {
  return [
    { id: 'all', label: `Tất cả (${totalCount})` },
    { id: 'vocab', label: 'Từ vựng & Chữ Hán' },
    { id: 'listen', label: 'Nghe & Phản xạ' },
    { id: 'sentence', label: 'Xếp câu' },
    { id: 'arena', label: 'Đấu trường' },
    { id: 'secret', label: `Ga bí mật (${secretCount})` },
  ];
}

interface MapPoint {
  x: number;
  y: number;
}

/** Convert polyline points into a silky-smooth open Catmull-Rom cubic Bezier SVG path. */
function buildSmoothSvgPath(points: MapPoint[], tension = 0.2): string {
  if (points.length < 2) return '';
  const fmt = (n: number) => Math.round(n * 10) / 10;
  let d = `M ${fmt(points[0].x)},${fmt(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${fmt(cp1x)},${fmt(cp1y)} ${fmt(cp2x)},${fmt(cp2y)} ${fmt(p2.x)},${fmt(p2.y)}`;
  }
  return d;
}

/** Unused legacy helper kept removed; branch paths live in travelRoutes.ts */

/** Compute 3D locomotive placement, heading flip, and subtle climbing angle along any HSK route. */
function getTrainPlacementForRoute(
  stationId: string,
  routeStations: DuHoaKyStation[]
): {
  x: number;
  y: number;
  flipX: 1 | -1;
  angle: number;
} {
  const idx = routeStations.findIndex((s) => s.id === stationId);
  const st = idx >= 0 ? routeStations[idx] : routeStations[0];
  const next = idx >= 0 && idx + 1 < routeStations.length ? routeStations[idx + 1] : null;
  const prev = idx > 0 ? routeStations[idx - 1] : null;
  const refDx = next ? next.mapX - st.mapX : prev ? st.mapX - prev.mapX : 1;
  const refDy = next ? next.mapY - st.mapY : prev ? st.mapY - prev.mapY : 0;
  const flipX: 1 | -1 = refDx < 0 ? -1 : 1;
  if (st.id === 'dhk-dunhuang') {
    return { x: st.mapX + 64, y: st.mapY + 12, flipX: -1, angle: -2 };
  }
  const rawAngle = Math.atan2(refDy, Math.max(24, Math.abs(refDx))) * (180 / Math.PI);
  const angle = Math.max(-10, Math.min(10, Math.round(rawAngle * 0.4)));
  return { x: st.mapX, y: st.mapY - 24, flipX, angle };
}

export function DuHoaKyTab({
  progress,
  onFinishStation,
  onRecordMistake,
  onMasterMistake,
  onClearAllMistakes,
  onClaimTravelChest,
  onResetTravel,
}: DuHoaKyTabProps) {
  const rawTarget = progress.settings.targetHskLevel ?? 2;
  const defaultHskLevel: TravelHskLevel =
    rawTarget >= 5 ? 5 : rawTarget === 4 ? 4 : rawTarget === 3 ? 3 : 2;

  const [hskLevel, setHskLevel] = useState<TravelHskLevel>(defaultHskLevel);
  const [mapLevel, setMapLevel] = useState<'world' | 'stage'>('world');
  const [regionIdx, setRegionIdx] = useState<number>(0);
  const route = TRAVEL_ROUTES[hskLevel];
  const tier: DuHoaKyTier = hskLevelToTier(hskLevel);
  const activeRegion = route.regions[regionIdx] ?? route.regions[0];
  const routeMain = activeRegion.mainStations;
  const routeSecret = activeRegion.secretStations;
  const routeAll = activeRegion.allStations;
  const levelAllStations = route.allStations;
  const levelSecretStations = route.secretStations;

  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [mapDisplayMode, setMapDisplayMode] = useState<'grand64' | 'region'>('region');
  const [categoryFilter, setCategoryFilter] = useState<'all' | DuHoaKyCategory>('all');
  const [showAll64Cards, setShowAll64Cards] = useState(false);
  const [activeStation, setActiveStation] = useState<DuHoaKyStation | null>(null);
  const [openedChest, setOpenedChest] = useState<ClaimedTravelChestSummary | null>(null);
  const [trainStationId, setTrainStationId] = useState<string>(routeMain[0].id);
  const [openPostcard, setOpenPostcard] = useState<{ card: DuHoaKyPostcard; station: DuHoaKyStation } | null>(null);
  const [reviewingMistakes, setReviewingMistakes] = useState(false);
  const [isCruising, setIsCruising] = useState(false);
  const [cruiseStationLabel, setCruiseStationLabel] = useState<string | null>(null);
  const [activeSkinId, setActiveSkinId] = useState<TrainSkin['id']>(() => {
    try {
      const saved = window.localStorage.getItem('chaobao-dhk-train-skin-v1') as TrainSkin['id'] | null;
      return TRAIN_SKINS.some((s) => s.id === saved) ? saved! : 'emerald';
    } catch {
      return 'emerald';
    }
  });
  const mainTrackRef = useRef<SVGPathElement | null>(null);
  const trainOuterRef = useRef<SVGGElement | null>(null);
  const trainInnerRef = useRef<SVGGElement | null>(null);
  const stationLenMapRef = useRef<Record<string, number>>({});
  const currentLenRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  const handleSelectHskLevel = (lv: TravelHskLevel) => {
    setIsCruising(false);
    setCruiseStationLabel(null);
    setActiveStation(null);
    setCategoryFilter('all');
    setShowAll64Cards(false);
    setMapDisplayMode('region');
    setMapLevel('stage');
    if (lv !== hskLevel) {
      setHskLevel(lv);
      setRegionIdx(0);
      setTrainStationId(TRAVEL_ROUTES[lv].regions[0].mainStations[0].id);
      currentLenRef.current = 0;
    }
  };

  const handleSelectRegion = (idx: number) => {
    setIsCruising(false);
    setCruiseStationLabel(null);
    setCategoryFilter('all');
    setShowAll64Cards(false);
    setMapDisplayMode('region');
    setRegionIdx(idx);
    const nextReg = route.regions[idx] ?? route.regions[0];
    setTrainStationId(nextReg.mainStations[0].id);
    currentLenRef.current = 0;
  };

  const claimedChests = useMemo(
    () => progress.travelClaimedChests ?? [],
    [progress.travelClaimedChests]
  );

  const handleOpenChest = (milestone: TravelChestMilestone) => {
    const summary = onClaimTravelChest(hskLevel, milestone);
    if (summary) {
      playDuHoaKySfx('record', progress.settings.soundFx);
      setOpenedChest(summary);
    }
  };

  const jumpToStationRegion = (st: DuHoaKyStation) => {
    const rIdx = route.regions.findIndex((r) => r.allStations.some((x) => x.id === st.id));
    if (rIdx >= 0 && rIdx !== regionIdx) {
      setRegionIdx(rIdx);
    }
    setTrainStationId(st.id);
    if (isStationUnlockedForLevel(st)) {
      enterStation(st);
    }
  };

  const stamps = useMemo(() => progress.duHoaKyStamps ?? {}, [progress.duHoaKyStamps]);
  const highScores = useMemo(() => progress.duHoaKyHighScores ?? {}, [progress.duHoaKyHighScores]);
  const mistakes = progress.duHoaKyMistakes ?? [];

  // STRICT PER-HSK PROGRESS — finishing HSK 2 NEVER marks HSK 3, 4, or 5 as completed!
  const mainStampedCount = routeMain.filter(
    (s) => (getTravelStamp(stamps, hskLevel, s.id)?.bestPct ?? 0) >= 60
  ).length;
  const levelStampedCount = levelAllStations.filter(
    (s) => (getTravelStamp(stamps, hskLevel, s.id)?.bestPct ?? 0) >= 60
  ).length;
  const levelUnlockedSecretCount = route.regions.reduce((acc, reg) => {
    const regMainDone = reg.mainStations.filter(
      (s) => (getTravelStamp(stamps, hskLevel, s.id)?.bestPct ?? 0) >= 60
    ).length;
    return acc + reg.secretStations.filter((s) => isStationUnlocked(s, regMainDone)).length;
  }, 0);
  const totalBestPoints = levelAllStations.reduce(
    (acc, s) => acc + (getTravelHighScore(highScores, hskLevel, s.id)?.bestPoints ?? 0),
    0
  );

  const totalAcrossAllLevels = useMemo(
    () =>
      TRAVEL_HSK_LEVELS.reduce((sum, lv) => {
        const r = TRAVEL_ROUTES[lv];
        return (
          sum +
          r.allStations.filter((s) => (getTravelStamp(stamps, lv, s.id)?.bestPct ?? 0) >= 60).length
        );
      }, 0),
    [stamps]
  );

  const isStationUnlockedForLevel = (st: DuHoaKyStation): boolean => {
    if (!st.isSecret) return true;
    const reg = route.regions.find((r) => r.allStations.some((x) => x.id === st.id));
    if (!reg) return isStationUnlocked(st, mainStampedCount);
    const regMainDone = reg.mainStations.filter(
      (s) => (getTravelStamp(stamps, hskLevel, s.id)?.bestPct ?? 0) >= 60
    ).length;
    return isStationUnlocked(st, regMainDone);
  };

  const badges = useMemo(() => computeDuHoaKyBadges(progress), [progress]);
  const badgesEarned = badges.filter((b) => b.unlocked).length;
  const dunhuangDone =
    (getTravelStamp(stamps, 2, 'dhk-dunhuang')?.bestPct ?? 0) >= 60 ||
    (getTravelStamp(stamps, 5, 't5-dunhuang')?.bestPct ?? 0) >= 60;
  const activeSkin = useMemo(() => {
    const picked = TRAIN_SKINS.find((s) => s.id === activeSkinId) ?? TRAIN_SKINS[0];
    return isTrainSkinUnlocked(picked, badgesEarned, dunhuangDone, loadBonusUnlockedTrains())
      ? picked
      : TRAIN_SKINS[0];
  }, [activeSkinId, badgesEarned, dunhuangDone]);

  const handleSelectSkin = (id: TrainSkin['id']) => {
    setActiveSkinId(id);
    playDuHoaKySfx('unlock', progress.settings.soundFx);
    try {
      window.localStorage.setItem('chaobao-dhk-train-skin-v1', id);
    } catch {
      // ignore storage quota errors
    }
  };

  const nextUnstampedStation =
    levelAllStations.find(
      (s) =>
        isStationUnlockedForLevel(s) &&
        (getTravelStamp(stamps, hskLevel, s.id)?.bestPct ?? 0) < 60
    ) ?? levelAllStations[0];
  const levelPct = Math.round((levelStampedCount / STATIONS_PER_LEVEL) * 100);
  const nextChest = getNextTravelChest(hskLevel, levelStampedCount, claimedChests);
  const sortedLevelStations = useMemo(
    () => levelAllStations.slice().sort((a, b) => a.order - b.order),
    [levelAllStations]
  );
  const grand64Points = useMemo(
    () => sortedLevelStations.map((st) => ({ st, ...getGrand64Coords(st.order) })),
    [sortedLevelStations]
  );
  const grand64FullPath = useMemo(
    () => buildSmoothSvgPath(grand64Points.map((p) => ({ x: p.x, y: p.y })), 0.16),
    [grand64Points]
  );
  const grand64DoneCount = useMemo(() => {
    let highest = 0;
    for (const p of grand64Points) {
      if ((getTravelStamp(stamps, hskLevel, p.st.id)?.bestPct ?? 0) >= 60) {
        highest = Math.max(highest, p.st.order);
      }
    }
    return highest;
  }, [grand64Points, stamps, hskLevel]);
  const grand64DonePath = useMemo(() => {
    if (grand64DoneCount < 2) return '';
    const slice = grand64Points.slice(0, grand64DoneCount);
    return buildSmoothSvgPath(slice.map((p) => ({ x: p.x, y: p.y })), 0.16);
  }, [grand64Points, grand64DoneCount]);

  const cardSourceStations = showAll64Cards ? levelAllStations : routeAll;

  const categoryFilters = useMemo(
    () =>
      getCategoryFilters(
        cardSourceStations.length,
        cardSourceStations.filter((s) => s.isSecret).length
      ),
    [cardSourceStations]
  );

  const filteredStations = useMemo(
    () =>
      categoryFilter === 'all'
        ? cardSourceStations
        : cardSourceStations.filter((s) => s.category === categoryFilter),
    [categoryFilter, cardSourceStations]
  );

  const mainTrackPath = useMemo(() => {
    const pts = routeMain.map((s) => ({ x: s.mapX, y: s.mapY }));
    return buildSmoothSvgPath(pts, 0.21);
  }, [routeMain]);

  const returnTrackPath = activeRegion.returnTrackPath;

  const trainPose = useMemo(
    () => getTrainPlacementForRoute(trainStationId, routeAll),
    [trainStationId, routeAll]
  );

  // Measure arc length of each main station along the real Catmull-Rom spline once mounted.
  useEffect(() => {
    const pathEl = mainTrackRef.current;
    if (!pathEl) return;
    const total = pathEl.getTotalLength();
    const map: Record<string, number> = {};
    const step = Math.max(4, total / 240);
    for (const st of routeMain) {
      let bestLen = 0;
      let bestDist = Infinity;
      for (let d = 0; d <= total; d += step) {
        const pt = pathEl.getPointAtLength(d);
        const dist = (pt.x - st.mapX) ** 2 + (pt.y - st.mapY) ** 2;
        if (dist < bestDist) {
          bestDist = dist;
          bestLen = d;
        }
      }
      map[st.id] = bestLen;
    }
    stationLenMapRef.current = map;
  }, [mainTrackPath, viewMode, activeStation, routeMain]);

  // Smoothly animate the 3D train along the curved spline & over arched bridges during scenic cruise.
  useEffect(() => {
    if (!isCruising) return;
    const pathEl = mainTrackRef.current;
    const outerEl = trainOuterRef.current;
    const innerEl = trainInnerRef.current;
    if (!pathEl || !outerEl || !innerEl) return;

    const totalLen = pathEl.getTotalLength();
    const speedPxPerSec = 175;
    let lastTs = performance.now();
    let lastStationCheckTs = 0;
    let lastCruiseLabel = '';
    let dist = currentLenRef.current;

    const applyAtLength = (len: number, nowTs: number) => {
      const clamped = Math.max(0, Math.min(totalLen, len));
      const p = pathEl.getPointAtLength(clamped);
      const pPrev = pathEl.getPointAtLength(Math.max(0, clamped - 6));
      const pNext = pathEl.getPointAtLength(Math.min(totalLen, clamped + 6));
      const dx = pNext.x - pPrev.x;
      const dy = pNext.y - pPrev.y;
      const flipX = dx < -0.5 ? -1 : 1;
      const rawDeg = Math.atan2(dy, Math.max(0.5, Math.abs(dx))) * (180 / Math.PI);
      const angle = Math.max(-24, Math.min(24, rawDeg));

      outerEl.style.transition = 'none';
      outerEl.style.transform = `translate(${p.x.toFixed(1)}px, ${(p.y - 20).toFixed(1)}px)`;
      innerEl.setAttribute('transform', `scale(${flipX}, 1) rotate(${angle.toFixed(1)})`);

      if (nowTs - lastStationCheckTs < 160) return;
      lastStationCheckTs = nowTs;

      // Update closest station caption unobtrusively
      let near = routeMain[0];
      let nearDiff = Infinity;
      for (const st of routeMain) {
        const sLen = stationLenMapRef.current[st.id] ?? 0;
        const diff = Math.abs(clamped - sLen);
        if (diff < nearDiff) {
          nearDiff = diff;
          near = st;
        }
      }
      if (lastCruiseLabel !== near.cityVi) {
        lastCruiseLabel = near.cityVi;
        setCruiseStationLabel(near.cityVi);
      }
    };

    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      dist += speedPxPerSec * dt;
      if (dist >= totalLen) {
        dist = 0;
      }
      currentLenRef.current = dist;
      applyAtLength(dist, ts);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      outerEl.style.transition = '';
    };
  }, [isCruising, routeMain]);

  const enterStation = (st: DuHoaKyStation) => {
    setIsCruising(false);
    setCruiseStationLabel(null);
    if (!isStationUnlockedForLevel(st)) {
      playDuHoaKySfx('wrong', progress.settings.soundFx);
      return;
    }
    setTrainStationId(st.id);
    setActiveStation(st);
    setViewMode('map');
  };

  const allMistakeAnswersPool = mistakes.map((m) => m.answer);

  const leaderboardRows = levelAllStations.map((st) => {
    const hs = getTravelHighScore(highScores, hskLevel, st.id);
    const stamp = getTravelStamp(stamps, hskLevel, st.id);
    const gold = getStationGoldBenchmark(st, tier);
    return {
      station: st,
      bestPoints: hs?.bestPoints ?? 0,
      bestPct: hs?.bestPct ?? stamp?.bestPct ?? 0,
      bestCombo: hs?.bestCombo ?? 0,
      bestRank: hs?.bestRank,
      gold,
      unlocked: isStationUnlockedForLevel(st),
    };
  }).sort((a, b) => b.bestPoints - a.bestPoints || a.station.order - b.station.order).slice(0, 20);

  const currentTrainCity =
    routeAll.find((s) => s.id === trainStationId)?.cityVi ?? routeMain[0].cityVi;

  return (
    <div className="dhk-shell">
      {/* PANORAMIC ULTRA-SHARP HERO BANNER (Clean — navigation lives right on the map!) */}
      <section className="dhk-hero" aria-label="Hành trình tàu hỏa Du lịch">
        <img
          src={heroUltraImg}
          alt="Đoàn tàu xanh viền đồng chạy qua cầu vòm đá giữa núi non sông nước bình minh"
          className="dhk-hero-img"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        <div className="dhk-hero-scrim" />
        <div className="dhk-hero-content">
          <div className="dhk-hero-kicker">
            <TrainFront size={15} />
            <span>Du lịch 游历中国</span>
            <span aria-hidden="true">·</span>
            <span>4 chặng lớn (HSK 2–5)</span>
            <span aria-hidden="true">·</span>
            <span>64 ga mỗi chặng</span>
          </div>
          <h1 className="dhk-hero-title">
            {mapLevel === 'world' && viewMode === 'map'
              ? 'Bản Đồ Hành Trình Xuyên Trung Hoa'
              : `HSK ${hskLevel} · ${activeRegion.titleVi}`}
          </h1>
          <p className="dhk-hero-sub">
            {mapLevel === 'world' && viewMode === 'map'
              ? 'Bấm trực tiếp vào chặng HSK 2, HSK 3, HSK 4 hoặc HSK 5 trên bản đồ bên dưới để mở bản đồ phụ và săn 32 rương quà!'
              : `${route.subtitleVi}.`}
          </p>

          <div className="dhk-hero-controls">
            <div className="dhk-hero-metrics" aria-label="Tổng tiến độ hành trình">
              {mapLevel === 'stage' && viewMode === 'map' && (
                <>
                  <span><strong>{levelStampedCount}/{STATIONS_PER_LEVEL}</strong> dấu HSK {hskLevel}</span>
                  <span aria-hidden="true">·</span>
                  <span><strong>{levelUnlockedSecretCount}/{levelSecretStations.length}</strong> ga bí mật</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span><strong>{totalAcrossAllLevels}/{STATIONS_PER_LEVEL * TRAVEL_HSK_LEVELS.length}</strong> tổng ga hoàn thành</span>
              <span aria-hidden="true">·</span>
              <span><strong>{claimedChests.length}/32</strong> rương quà đã mở</span>
            </div>
          </div>
        </div>
      </section>

      {/* ACTIVE GAME VIEW */}
      {activeStation ? (
        <section className="dhk-active-stage" aria-label={`Trò chơi ga ${activeStation.cityVi}`}>
          <div className="dhk-stage-banner">
            <img
              src={getStationArt(activeStation).src}
              alt={getStationArt(activeStation).alt}
              className={`dhk-stage-banner-img ${getStationArt(activeStation).crop ? 'is-crop' : ''}`}
              referrerPolicy="no-referrer"
            />
            <div className="dhk-stage-banner-scrim" />
            <div className="dhk-stage-bar">
              <button type="button" className="dhk-secondary-btn" onClick={() => setActiveStation(null)}>
                <ArrowLeft size={16} /> Bản đồ {STATIONS_PER_LEVEL} ga HSK {hskLevel}
              </button>
              <div className="dhk-stage-meta">
                {activeStation.isSecret ? 'Ga bí mật · ' : ''}Ga {activeStation.order}
                <span aria-hidden="true">·</span>
                <strong>{activeStation.cityVi} <span className="hanzi">{activeStation.cityZh}</span></strong>
                <span aria-hidden="true">·</span>
                <span>HSK {hskLevel}</span>
              </div>
            </div>
          </div>

          <DuHoaKyGameRunner
            key={`${hskLevel}-${activeStation.id}-${tier}`}
            station={activeStation}
            tier={tier}
            hskLevel={hskLevel}
            showPinyin={progress.settings.showPinyinDefault}
            soundFx={progress.settings.soundFx}
            speechRate={progress.settings.speechRate}
            bestPoints={getTravelHighScore(highScores, hskLevel, activeStation.id)?.bestPoints ?? 0}
            onComplete={(correct, total) => {
              const pct = Math.round((correct / Math.max(1, total)) * 100);
              onFinishStation(activeStation, tier, {
                correct,
                total,
                points: Math.round(pct * 8.5),
                maxCombo: Math.max(1, correct),
                mistakes: [],
              }, hskLevel);
            }}
            onRoundComplete={(res) => onFinishStation(activeStation, tier, res, hskLevel)}
            onMistake={(item) => onRecordMistake(activeStation, item)}
            onExit={() => setActiveStation(null)}
          />
        </section>
      ) : (
        <>
          {/* VIEW SWITCHER */}
          <div className="dhk-top-controls">
            <div className="dhk-view-tabs" role="tablist" aria-label="Chế độ xem Du lịch">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'map'}
                className={`dhk-view-tab ${viewMode === 'map' ? 'is-active' : ''}`}
                onClick={() => setViewMode('map')}
              >
                <Compass size={15} /> {mapLevel === 'world' ? 'Bản đồ (4 chặng)' : `Bản đồ (${STATIONS_PER_LEVEL})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'passport'}
                className={`dhk-view-tab ${viewMode === 'passport' ? 'is-active' : ''}`}
                onClick={() => setViewMode('passport')}
              >
                <Stamp size={15} /> {mapLevel === 'world' ? `Hộ chiếu (${totalAcrossAllLevels}/${STATIONS_PER_LEVEL * TRAVEL_HSK_LEVELS.length})` : `Hộ chiếu (${levelStampedCount}/${STATIONS_PER_LEVEL})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'postcards'}
                className={`dhk-view-tab ${viewMode === 'postcards' ? 'is-active' : ''}`}
                onClick={() => setViewMode('postcards')}
              >
                <MailOpen size={15} /> Bưu thiếp
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'mistakes'}
                className={`dhk-view-tab ${viewMode === 'mistakes' ? 'is-active' : ''}`}
                onClick={() => {
                  setReviewingMistakes(false);
                  setViewMode('mistakes');
                }}
              >
                <BookOpen size={15} /> Ôn từ sai ({mistakes.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'leaderboard'}
                className={`dhk-view-tab ${viewMode === 'leaderboard' ? 'is-active' : ''}`}
                onClick={() => setViewMode('leaderboard')}
              >
                <Trophy size={15} /> Kỷ lục
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'shadowing'}
                className={`dhk-view-tab ${viewMode === 'shadowing' ? 'is-active' : ''}`}
                onClick={() => setViewMode('shadowing')}
              >
                <Mic size={15} /> Luyện nói
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'roleplay'}
                className={`dhk-view-tab ${viewMode === 'roleplay' ? 'is-active' : ''}`}
                onClick={() => setViewMode('roleplay')}
              >
                <MessageSquare size={15} /> Nhập vai
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'exam'}
                className={`dhk-view-tab ${viewMode === 'exam' ? 'is-active' : ''}`}
                onClick={() => setViewMode('exam')}
              >
                <Timer size={15} /> Thi HSK 5
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'analytics'}
                className={`dhk-view-tab ${viewMode === 'analytics' ? 'is-active' : ''}`}
                onClick={() => setViewMode('analytics')}
              >
                <BarChart3 size={15} /> Huy hiệu ({badgesEarned}/8)
              </button>
            </div>
          </div>

          {/* LEVEL 1: EPIC WORLD MAP WITH 4 BIG HSK STAGES (click any stage to enter its sub-map!) */}
          {viewMode === 'map' && mapLevel === 'world' && (
            <section className="dhk-map-card dhk-world-map-card" aria-label="Bản đồ tổng quan 4 chặng HSK 2 đến HSK 5">
              <div className="dhk-map-header">
                <div>
                  <h2>Chọn chặng trên bản đồ để khởi hành</h2>
                  <span>Chạm vào vòng tròn lớn <strong>HSK 2 · HSK 3 · HSK 4 · HSK 5</strong> để mở bản đồ phụ chi tiết và đoàn tàu 3D</span>
                </div>
              </div>

              <div className="dhk-svg-wrap">
                <svg
                  viewBox="0 0 1000 430"
                  className="dhk-route-svg"
                  role="img"
                  aria-label="Bản đồ 4 chặng lớn HSK 2, HSK 3, HSK 4, HSK 5 trên nền địa hình Trung Hoa"
                >
                  <defs>
                    <clipPath id="dhkWorldClip">
                      <rect x="0" y="0" width="1000" height="430" rx="18" />
                    </clipPath>
                    <radialGradient id="dhkWorldVignette" cx="50%" cy="50%" r="74%">
                      <stop offset="0%" stopColor="rgba(6, 22, 30, 0.16)" />
                      <stop offset="72%" stopColor="rgba(6, 20, 28, 0.42)" />
                      <stop offset="100%" stopColor="rgba(4, 14, 20, 0.78)" />
                    </radialGradient>
                    <linearGradient id="dhkWorldRail" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="35%" stopColor="#60a5fa" />
                      <stop offset="70%" stopColor="#c084fc" />
                      <stop offset="100%" stopColor="#fbbf24" />
                    </linearGradient>
                  </defs>
                  <g clipPath="url(#dhkWorldClip)">
                    <image
                      href={mapBackdropImg}
                      x="0"
                      y="0"
                      width="1000"
                      height="430"
                      preserveAspectRatio="xMidYMid slice"
                    />
                    <rect x="0" y="0" width="1000" height="430" fill="url(#dhkWorldVignette)" />
                    <rect
                      x="12"
                      y="12"
                      width="976"
                      height="406"
                      rx="14"
                      fill="none"
                      stroke="rgba(245, 212, 122, 0.45)"
                      strokeWidth="1.6"
                    />

                    {/* Grand sweeping railway connecting HSK 2 -> HSK 3 -> HSK 4 -> HSK 5 */}
                    <path
                      d="M 165,280 C 265,260 315,205 405,210 C 500,215 545,270 635,255 C 725,240 765,165 835,140"
                      fill="none"
                      stroke="rgba(4, 12, 18, 0.65)"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 165,280 C 265,260 315,205 405,210 C 500,215 545,270 635,255 C 725,240 765,165 835,140"
                      fill="none"
                      stroke="url(#dhkWorldRail)"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 165,280 C 265,260 315,205 405,210 C 500,215 545,270 635,255 C 725,240 765,165 835,140"
                      fill="none"
                      stroke="#fef9c3"
                      strokeWidth="2.2"
                      strokeDasharray="10 10"
                      strokeLinecap="round"
                      className="dhk-track-dash"
                    />

                    {/* Mini 3D Express Train riding right along the grand world route */}
                    <g transform="translate(285, 232) rotate(-14)" aria-hidden="true">
                      <ellipse cx="-8" cy="4" rx="34" ry="4" fill="rgba(2,10,16,0.5)" />
                      <rect x="-36" y="-14" width="24" height="12" rx="2.5" fill="#0f766e" stroke="#f5d47a" strokeWidth="1" />
                      <rect x="-32" y="-11" width="5" height="4" rx="1" fill="#fef08a" />
                      <rect x="-24" y="-11" width="5" height="4" rx="1" fill="#fef08a" />
                      <rect x="-11" y="-16" width="28" height="14" rx="3" fill="#059669" stroke="#fef3c7" strokeWidth="1.2" />
                      <rect x="-8" y="-22" width="11" height="7" rx="1.5" fill="#065f46" stroke="#f5d47a" strokeWidth="1" />
                      <rect x="10" y="-23" width="5" height="8" rx="1" fill="#1e293b" stroke="#f5d47a" strokeWidth="0.9" />
                      <circle cx="19" cy="-12" r="2.6" fill="#fef08a" />
                      <circle cx="-29" cy="0" r="3" fill="#1e293b" stroke="#f5d47a" strokeWidth="1" />
                      <circle cx="-17" cy="0" r="3" fill="#1e293b" stroke="#f5d47a" strokeWidth="1" />
                      <circle cx="-3" cy="0" r="3.6" fill="#1e293b" stroke="#f5d47a" strokeWidth="1.2" />
                      <circle cx="9" cy="0" r="3.6" fill="#1e293b" stroke="#f5d47a" strokeWidth="1.2" />
                      <circle cx="14" cy="-29" r="4" fill="rgba(255,255,255,0.8)" />
                      <circle cx="8" cy="-34" r="3" fill="rgba(255,255,255,0.55)" />
                    </g>

                    {/* 4 Big Ornate Stage Medallions */}
                    {(
                      [
                        { lv: 2 as TravelHskLevel, x: 165, y: 280, name: 'Di Sản Đông–Tây', sub: 'Khởi đầu · Ẩm thực', color: '#0284c7', ring: '#7dd3fc' },
                        { lv: 3 as TravelHskLevel, x: 405, y: 210, name: 'Giang Nam & Phố Cổ', sub: 'Tô Châu · Trùng Khánh', color: '#2563eb', ring: '#93c5fd' },
                        { lv: 4 as TravelHskLevel, x: 635, y: 255, name: 'Tây Nam & Trung Nguyên', sub: 'Đại Lý · Lạp Tát · Băng đăng', color: '#7c3aed', ring: '#d8b4fe' },
                        { lv: 5 as TravelHskLevel, x: 835, y: 140, name: 'Đại Lục & Tơ Lụa', sub: 'Đôn Hoàng · Thiên Sơn', color: '#b45309', ring: '#fde047' },
                      ] as const
                    ).map((node) => {
                      const lvDone = TRAVEL_ROUTES[node.lv].allStations.filter(
                        (s) => (getTravelStamp(stamps, node.lv, s.id)?.bestPct ?? 0) >= 60
                      ).length;
                      const pct = Math.round((lvDone / STATIONS_PER_LEVEL) * 100);
                      const circ = 2 * Math.PI * 46;
                      const dashOffset = circ * (1 - pct / 100);
                      const lvChestsClaimed = TRAVEL_CHEST_MILESTONES.filter(
                        (m) => getTravelChestState(m, node.lv, lvDone, claimedChests) === 'claimed'
                      ).length;
                      const hasReadyChest = TRAVEL_CHEST_MILESTONES.some(
                        (m) => getTravelChestState(m, node.lv, lvDone, claimedChests) === 'ready'
                      );
                      return (
                        <g
                          key={`world-${node.lv}`}
                          className="dhk-world-node"
                          transform={`translate(${node.x}, ${node.y})`}
                          onClick={() => handleSelectHskLevel(node.lv)}
                          role="button"
                          tabIndex={0}
                          aria-label={`Mở bản đồ phụ HSK ${node.lv}: ${node.name} (${lvDone}/64 ga)`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectHskLevel(node.lv);
                            }
                          }}
                        >
                          {/* Subtle outer glow aura */}
                          <circle r="56" fill={node.color} opacity="0.22" />
                          {/* Outer progress track */}
                          <circle
                            r="46"
                            fill="rgba(7, 19, 28, 0.9)"
                            stroke="rgba(255, 255, 255, 0.25)"
                            strokeWidth="6"
                          />
                          {/* Progress arc */}
                          <circle
                            r="46"
                            fill="none"
                            stroke={pct >= 100 ? '#22c55e' : node.ring}
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={circ}
                            strokeDashoffset={dashOffset}
                            transform="rotate(-90)"
                          />
                          {/* Inner crisp medallion */}
                          <circle r="37" fill={node.color} stroke="#fef9c3" strokeWidth="2.5" />
                          <text
                            y="-7"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#ffffff"
                            fontSize="18"
                            fontWeight="900"
                          >
                            HSK {node.lv}
                          </text>
                          <text
                            y="15"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#fef3c7"
                            fontSize="11.5"
                            fontWeight="800"
                          >
                            {lvDone}/64 ga
                          </text>

                          {/* Floating treasure indicator on ready chest */}
                          <g transform="translate(36, -36)">
                            <circle
                              r="14"
                              fill={hasReadyChest ? '#f59e0b' : 'rgba(15, 23, 42, 0.92)'}
                              stroke="#fde047"
                              strokeWidth="1.8"
                            />
                            <text textAnchor="middle" dominantBaseline="central" fontSize="13">
                              {lvChestsClaimed === 8 ? '🏆' : '🎁'}
                            </text>
                          </g>

                          {/* Crisp banner directly below medallion */}
                          <g transform="translate(0, 68)">
                            <rect
                              x="-92"
                              y="-18"
                              width="184"
                              height="40"
                              rx="10"
                              fill="rgba(7, 19, 28, 0.92)"
                              stroke="rgba(245, 212, 122, 0.55)"
                              strokeWidth="1.2"
                            />
                            <text
                              y="-4"
                              textAnchor="middle"
                              dominantBaseline="central"
                              fill="#fffbeb"
                              fontSize="12.5"
                              fontWeight="800"
                            >
                              {node.name}
                            </text>
                            <text
                              y="12"
                              textAnchor="middle"
                              dominantBaseline="central"
                              fill="#bae6fd"
                              fontSize="9.8"
                              fontWeight="700"
                            >
                              {node.sub} · 🎁 {lvChestsClaimed}/8 rương
                            </text>
                          </g>
                        </g>
                      );
                    })}

                    {/* Ornate compass */}
                    <g transform="translate(925, 360)" opacity="0.82" aria-hidden="true">
                      <circle r="30" fill="rgba(8, 24, 30, 0.56)" stroke="#f5d47a" strokeWidth="1.4" />
                      <polygon points="0,-20 4.5,-4 0,0 -4.5,-4" fill="#f5d47a" />
                      <polygon points="0,20 4.5,4 0,0 -4.5,4" fill="rgba(255,255,255,0.65)" />
                      <polygon points="20,0 4,4 0,0 4,-4" fill="rgba(255,255,255,0.65)" />
                      <polygon points="-20,0 -4,4 0,0 -4,-4" fill="rgba(255,255,255,0.65)" />
                      <text y="-23" textAnchor="middle" fill="#fef3c7" fontSize="8.5" fontWeight="800">B</text>
                    </g>
                  </g>
                </svg>
              </div>
            </section>
          )}

          {/* LEVEL 2: SUB-MAP TRACKER FOR THE SELECTED HSK STAGE */}
          {viewMode === 'map' && mapLevel === 'stage' && (
            <section className="dhk-64-panel" aria-label={`Toàn bộ ${STATIONS_PER_LEVEL} ga HSK ${hskLevel}`}>
              <div className="dhk-64-head">
                <div>
                  <div className="dhk-64-kicker">
                    Bản đồ phụ HSK {hskLevel} · Đã chinh phục {levelStampedCount}/{STATIONS_PER_LEVEL} ga ({levelPct}%)
                  </div>
                  <h2 className="dhk-64-title">
                    {levelStampedCount >= STATIONS_PER_LEVEL
                      ? `Chúc mừng bé hoàn thành cả ${STATIONS_PER_LEVEL} ga HSK ${hskLevel}!`
                      : `Ga tiếp theo: Ga ${nextUnstampedStation.order} · ${nextUnstampedStation.cityVi} (${nextUnstampedStation.cityZh})`}
                  </h2>
                </div>
                <div className="dhk-64-actions">
                  <button
                    type="button"
                    className="dhk-secondary-btn dhk-btn-compact"
                    onClick={() => {
                      setIsCruising(false);
                      setMapLevel('world');
                    }}
                  >
                    <ArrowLeft size={14} /> Bản đồ 4 chặng
                  </button>
                  {levelStampedCount < STATIONS_PER_LEVEL && (
                    <button
                      type="button"
                      className="dhk-primary-btn dhk-btn-compact"
                      onClick={() => jumpToStationRegion(nextUnstampedStation)}
                    >
                      <Play size={13} fill="currentColor" /> Đi tới Ga {nextUnstampedStation.order}
                    </button>
                  )}
                </div>
              </div>

              <div className="dhk-64-bar" role="progressbar" aria-valuenow={levelStampedCount} aria-valuemin={0} aria-valuemax={STATIONS_PER_LEVEL}>
                <div className="dhk-64-bar-fill" style={{ width: `${levelPct}%` }} />
              </div>

              <div className="dhk-chapters-grid" role="tablist" aria-label={`Chọn 5 chặng hành trình HSK ${hskLevel}`}>
                {route.regions.map((reg, idx) => {
                  const regDone = reg.allStations.filter(
                    (s) => (getTravelStamp(stamps, hskLevel, s.id)?.bestPct ?? 0) >= 60
                  ).length;
                  const regPct = Math.round((regDone / Math.max(1, reg.allStations.length)) * 100);
                  const minOrd = Math.min(...reg.allStations.map((s) => s.order));
                  const maxOrd = Math.max(...reg.allStations.map((s) => s.order));
                  const coverSrc =
                    reg.id === 'heritage'
                      ? beijingGateImg
                      : reg.id === 'south'
                        ? guilinRiverImg
                        : reg.id === 'jiangnan'
                          ? shanghaiMaglevImg
                          : reg.id === 'southwest'
                            ? lijiangSecretImg
                            : dunhuangBossImg;
                  const isActive = regionIdx === idx;
                  const isDone = regDone >= reg.allStations.length;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`dhk-chapter-card ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                      onClick={() => handleSelectRegion(idx)}
                    >
                      <div className="dhk-ch-media">
                        <img
                          src={coverSrc}
                          alt={reg.titleVi}
                          className="dhk-ch-img"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                        <div className="dhk-ch-scrim" />
                        <span className="dhk-ch-badge">
                          {isDone ? '✓ Hoàn thành' : isActive ? '🚂 Đang đi' : `Chặng ${idx + 1}`}
                        </span>
                        <span className="dhk-ch-range">Ga {minOrd}–{maxOrd}</span>
                      </div>
                      <div className="dhk-ch-body">
                        <div className="dhk-ch-title">{reg.titleVi}</div>
                        <div className="dhk-ch-meta">
                          <span>{regDone}/{reg.allStations.length} ga</span>
                          <span>{regPct}%</span>
                        </div>
                        <div className="dhk-ch-bar">
                          <div className="dhk-ch-bar-fill" style={{ width: `${regPct}%` }} />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {/* MILESTONE TREASURE CHESTS STRIP (Motivates kids with real rewards!) */}
              <div className="dhk-chests-box" aria-label="Rương quà theo cột mốc 64 ga">
                <div className="dhk-chests-head">
                  <div className="dhk-chests-cta">
                    <span className="dhk-chest-icon-badge" aria-hidden="true">🎁</span>
                    <div>
                      {nextChest?.state === 'ready' ? (
                        <strong>
                          Chúc mừng! {nextChest.milestone.tierNameVi} đã mở — bấm nhận {nextChest.milestone.taglineVi}!
                        </strong>
                      ) : nextChest ? (
                        <span>
                          Chỉ còn <strong>{nextChest.remaining} ga nữa</strong> mở <strong>{nextChest.milestone.tierNameVi}</strong> ({nextChest.milestone.taglineVi})
                        </span>
                      ) : (
                        <strong>Bé đã mở trọn bộ cả 8 Rương Quà HSK {hskLevel}! Siêu đỉnh!</strong>
                      )}
                    </div>
                  </div>
                  {nextChest?.state === 'ready' && (
                    <button
                      type="button"
                      className="dhk-chest-claim-btn"
                      onClick={() => handleOpenChest(nextChest.milestone)}
                    >
                      ✨ Mở rương ngay!
                    </button>
                  )}
                </div>

                <div className="dhk-chests-row">
                  {TRAVEL_CHEST_MILESTONES.map((m) => {
                    const st = getTravelChestState(m, hskLevel, levelStampedCount, claimedChests);
                    return (
                      <button
                        key={m.target}
                        type="button"
                        disabled={st !== 'ready'}
                        className={`dhk-chest-chip is-${st}`}
                        title={`${m.tierNameVi} (${m.target} ga): ${m.taglineVi}`}
                        onClick={() => handleOpenChest(m)}
                      >
                        <span aria-hidden="true">{st === 'claimed' ? '✅' : '🎁'}</span>
                        <strong>{m.target} ga</strong>
                        <small>{st === 'claimed' ? 'Đã nhận' : st === 'ready' ? 'Mở quà!' : `+${m.xp} XP`}</small>
                      </button>
                    );
                  })}
                </div>
              </div>

                    <div className="dhk-64-legend">
                      <span><i className="is-done" /> Hoàn thành</span>
                      <span><i className="is-current" /> Đang đi</span>
                      <span><i className="is-open" /> Chờ khám phá</span>
                      <span><i className="is-locked" /> Ga bí mật trong bản đồ</span>
                    </div>
            </section>
          )}

          {/* Keep compact region switcher only for passport/postcards; map uses the 5 big Chapter Cards above */}
          {(viewMode === 'passport' || viewMode === 'postcards') && (
            <div
              className="dhk-filter-row"
              role="tablist"
              aria-label={`Chọn chặng HSK ${hskLevel}`}
              style={{ marginBottom: 14, flexWrap: 'wrap' }}
            >
              {route.regions.map((reg, idx) => {
                const regDone = reg.allStations.filter(
                  (s) => (getTravelStamp(stamps, hskLevel, s.id)?.bestPct ?? 0) >= 60
                ).length;
                return (
                  <button
                    key={reg.id}
                    type="button"
                    role="tab"
                    aria-selected={regionIdx === idx && !showAll64Cards}
                    className={`dhk-filter-btn ${regionIdx === idx && !showAll64Cards ? 'is-active' : ''}`}
                    onClick={() => handleSelectRegion(idx)}
                  >
                    Chặng {idx + 1}: {reg.shortLabel} ({regDone}/{reg.allStations.length})
                  </button>
                );
              })}
            </div>
          )}

          {viewMode === 'map' && mapLevel === 'stage' && (
            <>
              {/* 1. ILLUSTRATED SCENIC ROUTE MAP (Grand 64-station view OR Classic Regional Zoom!) */}
              <section className="dhk-map-card" aria-label={`Bản đồ HSK ${hskLevel}`}>
                <div className="dhk-map-header">
                  <div>
                    <h2>
                      {mapDisplayMode === 'grand64'
                        ? `Bản đồ Toàn cảnh ${STATIONS_PER_LEVEL} ga · HSK ${hskLevel}`
                        : `HSK ${hskLevel} · Chặng ${regionIdx + 1}: ${activeRegion.titleVi}`}
                    </h2>
                    <span>
                      {mapDisplayMode === 'grand64'
                        ? '8 Rương Quà nằm ngay trên đường ray (ga 8, 16, 24, 32, 40, 48, 56, 64) — chạm số để vào ga!'
                        : isCruising
                          ? `Đoàn tàu 3D đang lướt qua vùng ${cruiseStationLabel ?? currentTrainCity}…`
                          : <>Tàu đang dừng tại <strong>{currentTrainCity}</strong> · Bấm trực tiếp vào ga trên đường ray để vào chơi</>}
                    </span>
                  </div>
                  <div className="dhk-map-btns">
                    <button
                      type="button"
                      className={`dhk-secondary-btn dhk-btn-compact ${mapDisplayMode === 'region' ? 'is-mode-on' : ''}`}
                      onClick={() => setMapDisplayMode('region')}
                    >
                      Bản đồ Tàu 3D
                    </button>
                    <button
                      type="button"
                      className={`dhk-secondary-btn dhk-btn-compact ${mapDisplayMode === 'grand64' ? 'is-mode-on' : ''}`}
                      onClick={() => {
                        setIsCruising(false);
                        setMapDisplayMode('grand64');
                      }}
                    >
                      Sơ đồ 64 ga
                    </button>
                    {mapDisplayMode === 'region' && (
                      <button
                        type="button"
                        className={`dhk-primary-btn dhk-btn-compact ${isCruising ? 'is-cruising' : ''}`}
                        onClick={() => {
                          if (isCruising) {
                            setIsCruising(false);
                            setCruiseStationLabel(null);
                          } else {
                            playDuHoaKySfx('whistle', progress.settings.soundFx);
                            setIsCruising(true);
                          }
                        }}
                      >
                        {isCruising ? <Square size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
                        {isCruising ? 'Dừng tàu' : 'Chạy dọc tuyến'}
                      </button>
                    )}
                    {mapDisplayMode === 'region' && (
                    <button
                      type="button"
                      className="dhk-secondary-btn dhk-btn-compact"
                      onClick={() => {
                        setIsCruising(false);
                        setCruiseStationLabel(null);
                        playDuHoaKySfx('whistle', progress.settings.soundFx);
                        const nextIdx =
                          (routeMain.findIndex((s) => s.id === trainStationId) + 1) %
                          routeMain.length;
                        const nextSt = routeMain[nextIdx];
                        currentLenRef.current = stationLenMapRef.current[nextSt.id] ?? 0;
                        setTrainStationId(nextSt.id);
                      }}
                    >
                      <TrainFront size={14} /> Sang ga kế
                    </button>
                    )}
                  </div>
                </div>

                <DuHoaKyTrainSkinsBar
                  activeSkinId={activeSkin.id}
                  badgesEarned={badgesEarned}
                  dunhuangDone={dunhuangDone}
                  onSelectSkin={handleSelectSkin}
                />

                <div className="dhk-svg-wrap">
                  {mapDisplayMode === 'grand64' ? (
                    <svg
                      viewBox="0 0 1000 440"
                      className="dhk-route-svg"
                      role="img"
                      aria-label={`Bản đồ toàn cảnh ${STATIONS_PER_LEVEL} ga và 8 rương quà HSK ${hskLevel}`}
                    >
                      <defs>
                        <clipPath id="dhkGrand64Clip">
                          <rect x="0" y="0" width="1000" height="440" rx="16" />
                        </clipPath>
                        <radialGradient id="dhkGrandVignette" cx="50%" cy="50%" r="74%">
                          <stop offset="0%" stopColor="rgba(8, 28, 32, 0.22)" />
                          <stop offset="72%" stopColor="rgba(8, 24, 30, 0.50)" />
                          <stop offset="100%" stopColor="rgba(6, 16, 22, 0.80)" />
                        </radialGradient>
                      </defs>
                      <g clipPath="url(#dhkGrand64Clip)">
                        <image
                          href={mapBackdropImg}
                          x="0"
                          y="0"
                          width="1000"
                          height="440"
                          preserveAspectRatio="xMidYMid slice"
                        />
                        <rect x="0" y="0" width="1000" height="440" fill="url(#dhkGrandVignette)" />
                        <rect
                          x="10"
                          y="10"
                          width="980"
                          height="420"
                          rx="12"
                          fill="none"
                          stroke="rgba(245, 212, 122, 0.42)"
                          strokeWidth="1.5"
                        />

                        {/* Full serpentine railway bed connecting all 64 stations */}
                        <path
                          d={grand64FullPath}
                          fill="none"
                          stroke="rgba(4, 12, 18, 0.6)"
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={grand64FullPath}
                          fill="none"
                          stroke="rgba(226, 232, 240, 0.45)"
                          strokeWidth="2.5"
                          strokeDasharray="6 7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Glowing golden completed railway trail */}
                        {grand64DonePath && (
                          <path
                            d={grand64DonePath}
                            fill="none"
                            stroke="#fbbf24"
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}

                        {/* Start / Finish subtle badges */}
                        <text x="78" y="424" textAnchor="middle" fill="#fef3c7" fontSize="10" fontWeight="800">
                          XUẤT PHÁT
                        </text>
                        <text x="78" y="24" textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="800">
                          ĐÍCH 64 · VÔ ĐỊCH
                        </text>

                        {/* 64 clickable station nodes */}
                        {grand64Points.map(({ st, x, y }) => {
                          const done = (getTravelStamp(stamps, hskLevel, st.id)?.bestPct ?? 0) >= 60;
                          const unlocked = isStationUnlockedForLevel(st);
                          const isCurrent = st.id === nextUnstampedStation.id && !done;
                          const isMilestone = st.order % 8 === 0;
                          const milestone = isMilestone
                            ? TRAVEL_CHEST_MILESTONES.find((m) => m.target === st.order)
                            : undefined;
                          const chestState = milestone
                            ? getTravelChestState(milestone, hskLevel, levelStampedCount, claimedChests)
                            : null;
                          const r = isCurrent ? 15 : done ? 13 : st.isSecret ? 11.5 : 12.5;
                          const fill = done
                            ? '#059669'
                            : isCurrent
                              ? '#0284c7'
                              : !unlocked
                                ? '#334155'
                                : st.isSecret
                                  ? '#be123c'
                                  : st.accent;
                          return (
                            <g key={`g64-${st.id}`}>
                              <g
                                className="dhk-grand-node"
                                transform={`translate(${x}, ${y})`}
                                onClick={() => jumpToStationRegion(st)}
                                role="button"
                                tabIndex={0}
                                aria-label={`Ga ${st.order}: ${st.cityVi}`}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    jumpToStationRegion(st);
                                  }
                                }}
                              >
                                <title>{`Ga ${st.order}: ${st.cityVi} (${st.cityZh})${st.isSecret ? ' · Bí mật' : ''}${done ? ' · Đã xong' : !unlocked ? ` · Cần ${st.requiredStamps} dấu` : ''}`}</title>
                                {isCurrent && (
                                  <circle r="20" fill="none" stroke="#fde047" strokeWidth="2.4" strokeDasharray="4 3" />
                                )}
                                <circle
                                  r={r}
                                  fill={fill}
                                  stroke={isCurrent ? '#fef08a' : done ? '#a7f3d0' : '#fffbf0'}
                                  strokeWidth={isCurrent ? '2.8' : '2'}
                                />
                                <text
                                  textAnchor="middle"
                                  dominantBaseline="central"
                                  fill="#ffffff"
                                  fontSize={done || !unlocked ? '9.5' : '9.2'}
                                  fontWeight="800"
                                >
                                  {done ? '✓' : !unlocked ? '🔒' : st.order}
                                </text>
                                {(isCurrent || st.order === 1 || st.order === 64 || st.order % 8 === 0) && (
                                  <g transform="translate(0, 21)">
                                    <rect
                                      x="-38"
                                      y="-8"
                                      width="76"
                                      height="14"
                                      rx="5"
                                      fill="rgba(9, 20, 28, 0.88)"
                                      stroke="rgba(245, 212, 122, 0.4)"
                                      strokeWidth="0.7"
                                    />
                                    <text
                                      textAnchor="middle"
                                      dominantBaseline="central"
                                      fill="#fef3c7"
                                      fontSize="7.8"
                                      fontWeight="700"
                                    >
                                      {st.cityVi}
                                    </text>
                                  </g>
                                )}
                              </g>

                              {/* Milestone Treasure Chest right above every 8th station! */}
                              {milestone && chestState && (
                                <g
                                  className={`dhk-grand-chest is-${chestState}`}
                                  transform={`translate(${x + 17}, ${y - 16})`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (chestState === 'ready') handleOpenChest(milestone);
                                  }}
                                  role={chestState === 'ready' ? 'button' : undefined}
                                  aria-label={`Rương quà ${milestone.target} ga`}
                                >
                                  <title>{`${milestone.tierNameVi} (${milestone.target} ga): ${milestone.taglineVi}`}</title>
                                  <circle
                                    r="11"
                                    fill={
                                      chestState === 'claimed'
                                        ? '#16a34a'
                                        : chestState === 'ready'
                                          ? '#f59e0b'
                                          : 'rgba(15, 23, 42, 0.85)'
                                    }
                                    stroke="#fef08a"
                                    strokeWidth="1.6"
                                  />
                                  <text
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    fontSize="10.5"
                                  >
                                    {chestState === 'claimed' ? '✓' : '🎁'}
                                  </text>
                                </g>
                              )}
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                  ) : (
                  <svg viewBox="0 0 1000 400" className="dhk-route-svg" role="img" aria-label={`Bản đồ ${routeAll.length} ga tàu Du lịch HSK ${hskLevel} trên nền địa hình`}>
                    <defs>
                      <clipPath id="dhkMapClip">
                        <rect x="0" y="0" width="1000" height="400" rx="16" />
                      </clipPath>
                      <radialGradient id="dhkMapVignette" cx="50%" cy="50%" r="72%">
                        <stop offset="0%" stopColor="rgba(8, 28, 32, 0.24)" />
                        <stop offset="70%" stopColor="rgba(8, 24, 30, 0.48)" />
                        <stop offset="100%" stopColor="rgba(6, 16, 22, 0.78)" />
                      </radialGradient>
                      <linearGradient id="dhkBeam" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="rgba(254, 249, 195, 0.72)" />
                        <stop offset="45%" stopColor="rgba(254, 240, 138, 0.22)" />
                        <stop offset="100%" stopColor="rgba(254, 240, 138, 0)" />
                      </linearGradient>
                      <radialGradient id="dhkHeadlightFlare" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#fef9c3" stopOpacity="1" />
                        <stop offset="45%" stopColor="#fde047" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="dhkRailBed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#334155" />
                        <stop offset="50%" stopColor="#1e293b" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>
                      <linearGradient id="dhkLocoEmerald" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={activeSkin.bodyStops[0]} />
                        <stop offset="28%" stopColor={activeSkin.bodyStops[1]} />
                        <stop offset="72%" stopColor={activeSkin.bodyStops[2]} />
                        <stop offset="100%" stopColor={activeSkin.bodyStops[3]} />
                      </linearGradient>
                      <linearGradient id="dhkBoilerCyl" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={activeSkin.boilerStops[0]} />
                        <stop offset="24%" stopColor={activeSkin.boilerStops[1]} />
                        <stop offset="68%" stopColor={activeSkin.boilerStops[2]} />
                        <stop offset="100%" stopColor={activeSkin.boilerStops[3]} />
                      </linearGradient>
                      <linearGradient id="dhkBrass3d" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={activeSkin.trimStops[0]} />
                        <stop offset="38%" stopColor={activeSkin.trimStops[1]} />
                        <stop offset="75%" stopColor={activeSkin.trimStops[2]} />
                        <stop offset="100%" stopColor={activeSkin.trimStops[3]} />
                      </linearGradient>
                      <linearGradient id="dhkRoof3d" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#64748b" />
                        <stop offset="40%" stopColor="#1e293b" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>
                      <linearGradient id="dhkCrimson3d" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={activeSkin.accentStops[0]} />
                        <stop offset="45%" stopColor={activeSkin.accentStops[1]} />
                        <stop offset="100%" stopColor={activeSkin.accentStops[2]} />
                      </linearGradient>
                      <linearGradient id="dhkGlass3d" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#e0f2fe" />
                        <stop offset="45%" stopColor="#38bdf8" />
                        <stop offset="100%" stopColor="#0369a1" />
                      </linearGradient>
                      <linearGradient id="dhkWindowGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fef9c3" />
                        <stop offset="55%" stopColor="#fbbf24" />
                        <stop offset="100%" stopColor="#d97706" />
                      </linearGradient>
                      <radialGradient id="dhkWheelRim" cx="38%" cy="32%" r="65%">
                        <stop offset="0%" stopColor="#94a3b8" />
                        <stop offset="55%" stopColor="#334155" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </radialGradient>
                      <radialGradient id="dhkSmokePuff" cx="35%" cy="35%" r="65%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                        <stop offset="65%" stopColor="#e2e8f0" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0" />
                      </radialGradient>
                      <filter id="dhkNodeGlow" x="-40%" y="-40%" width="180%" height="180%">
                        <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#041216" floodOpacity="0.65" />
                      </filter>
                      <filter id="dhkTrainShadow" x="-30%" y="-40%" width="170%" height="200%">
                        <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#020b0f" floodOpacity="0.72" />
                      </filter>
                    </defs>

                    <g clipPath="url(#dhkMapClip)">
                      {/* Ultra-sharp illustrated topographic terrain canvas */}
                      <image
                        href={mapBackdropImg}
                        x="0"
                        y="0"
                        width="1000"
                        height="400"
                        preserveAspectRatio="xMidYMid slice"
                      />
                      <rect x="0" y="0" width="1000" height="400" fill="url(#dhkMapVignette)" />

                      {/* Subtle antique brass inner frame */}
                      <rect
                        x="10"
                        y="10"
                        width="980"
                        height="380"
                        rx="12"
                        fill="none"
                        stroke="rgba(245, 212, 122, 0.38)"
                        strokeWidth="1.5"
                      />

                      {/* Ornate cartographic compass rose (bottom right) */}
                      <g transform="translate(920, 326)" opacity="0.82" aria-hidden="true">
                        <circle r="34" fill="rgba(8, 24, 30, 0.56)" stroke="#f5d47a" strokeWidth="1.4" />
                        <circle r="27" fill="none" stroke="rgba(245, 212, 122, 0.45)" strokeWidth="1" strokeDasharray="3 3" />
                        <polygon points="0,-24 5,-5 0,0 -5,-5" fill="#f5d47a" />
                        <polygon points="0,24 5,5 0,0 -5,5" fill="rgba(255,255,255,0.65)" />
                        <polygon points="24,0 5,5 0,0 5,-5" fill="rgba(255,255,255,0.65)" />
                        <polygon points="-24,0 -5,5 0,0 -5,-5" fill="rgba(255,255,255,0.65)" />
                        <text y="-28" textAnchor="middle" fill="#fef3c7" fontSize="9.5" fontWeight="800">B</text>
                        <text y="37" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">N</text>
                        <text x="33" y="3" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">Đ</text>
                        <text x="-33" y="3" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">T</text>
                      </g>

                      {/* Smooth curved branch tracks to secret stations */}
                      {routeSecret.map((sec) => {
                        const unlocked = isStationUnlocked(sec, mainStampedCount);
                        const branchD = getTravelSecretBranchPath(sec, activeRegion);
                        if (!branchD) return null;
                        return (
                          <g key={`br-${sec.id}`}>
                            <path
                              d={branchD}
                              transform="translate(0, 2)"
                              fill="none"
                              stroke="rgba(4, 12, 18, 0.56)"
                              strokeWidth="8.5"
                              strokeLinecap="round"
                            />
                            <path
                              d={branchD}
                              fill="none"
                              stroke={unlocked ? 'rgba(131, 24, 67, 0.45)' : 'rgba(15, 23, 42, 0.48)'}
                              strokeWidth="6.2"
                              strokeLinecap="round"
                            />
                            <path
                              d={branchD}
                              fill="none"
                              stroke={unlocked ? 'rgba(251, 207, 232, 0.5)' : 'rgba(203, 213, 225, 0.25)'}
                              strokeWidth="4.6"
                              strokeDasharray="1.8 6.8"
                            />
                            <path
                              d={branchD}
                              fill="none"
                              stroke={unlocked ? '#f9a8d4' : 'rgba(226, 232, 240, 0.42)'}
                              strokeWidth="2.1"
                              strokeDasharray="7 7"
                              strokeLinecap="round"
                              className={unlocked ? 'dhk-track-dash' : undefined}
                            />
                          </g>
                        );
                      })}

                      {/* Smooth sweeping return arc (Lào Cai → Đông Hưng) */}
                      <path
                        d={returnTrackPath}
                        transform="translate(0, 2)"
                        fill="none"
                        stroke="rgba(4, 12, 18, 0.42)"
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                      <path
                        d={returnTrackPath}
                        fill="none"
                        stroke="rgba(254, 243, 199, 0.42)"
                        strokeWidth="2.1"
                        strokeDasharray="5 7"
                        strokeLinecap="round"
                      />

                      {/* 3 Scenic Arched Railway Bridges / Viaducts (shown on Heritage region map) */}
                      {activeRegion.id === 'heritage' && (
                      <g className="dhk-bridges-layer" aria-hidden="true">
                        {/* Cầu Sông Ly (between Nam Ninh & Quế Lâm) */}
                        <g transform="translate(250, 236) rotate(-20)">
                          <ellipse cx="0" cy="11" rx="34" ry="8" fill="rgba(56, 189, 248, 0.28)" />
                          <path d="M -32,12 L -32,-4 L 32,-4 L 32,12 L 24,12 A 8,9 0 0 0 8,12 L -8,12 A 8,9 0 0 0 -24,12 Z" fill="#927556" stroke="#451a03" strokeWidth="0.9" />
                          <line x1="-34" y1="-5" x2="34" y2="-5" stroke="#fde68a" strokeWidth="1.2" opacity="0.7" />
                          <text x="0" y="25" textAnchor="middle" fill="rgba(224,242,254,0.88)" fontSize="8.5" fontWeight="700">Cầu Sông Ly</text>
                        </g>

                        {/* Cầu Hoàng Phố (approaching Thượng Hải) */}
                        <g transform="translate(668, 198) rotate(-24)">
                          <ellipse cx="0" cy="12" rx="40" ry="8" fill="rgba(56, 189, 248, 0.26)" />
                          <rect x="-20" y="-22" width="3.5" height="24" fill="#fde68a" opacity="0.88" />
                          <rect x="16.5" y="-22" width="3.5" height="24" fill="#fde68a" opacity="0.88" />
                          <path d="M -36,-2 Q -18,-22 0,-6 Q 18,-22 36,-2" fill="none" stroke="rgba(254, 240, 138, 0.72)" strokeWidth="1.2" />
                          <line x1="-38" y1="-2" x2="38" y2="-2" stroke="#f5d47a" strokeWidth="2.2" />
                          <text x="0" y="25" textAnchor="middle" fill="rgba(254,243,199,0.9)" fontSize="8.5" fontWeight="700">Cầu Hoàng Phố</text>
                        </g>

                        {/* Cầu Cố Đô (between Bắc Kinh & Tây An) */}
                        <g transform="translate(563, 90) rotate(-9)">
                          <ellipse cx="0" cy="11" rx="36" ry="6" fill="rgba(148, 163, 184, 0.22)" />
                          <path d="M -36,12 L -36,-3 L 36,-3 L 36,12 L 28,12 A 7,8 0 0 0 14,12 L 6,12 A 7,8 0 0 0 -8,12 L -16,12 A 7,8 0 0 0 -30,12 Z" fill="#7c6348" stroke="#291a0d" strokeWidth="0.9" />
                          <line x1="-38" y1="-4.5" x2="38" y2="-4.5" stroke="#fde68a" strokeWidth="1.2" opacity="0.72" />
                          <text x="0" y="24" textAnchor="middle" fill="rgba(254,243,199,0.88)" fontSize="8.5" fontWeight="700">Cầu Cố Đô</text>
                        </g>
                      </g>
                      )}

                      {/* Layered 3D curved main railway embankment */}
                      <path
                        ref={mainTrackRef}
                        d={mainTrackPath}
                        transform="translate(0, 3)"
                        fill="none"
                        stroke="rgba(3, 10, 16, 0.65)"
                        strokeWidth="15.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={mainTrackPath}
                        fill="none"
                        stroke="url(#dhkRailBed)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={mainTrackPath}
                        fill="none"
                        stroke="rgba(180, 130, 74, 0.55)"
                        strokeWidth="8.6"
                        strokeDasharray="2.3 7.7"
                        strokeLinecap="butt"
                        strokeLinejoin="round"
                      />
                      <path
                        d={mainTrackPath}
                        fill="none"
                        stroke="rgba(15, 23, 42, 0.78)"
                        strokeWidth="5.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={mainTrackPath}
                        fill="none"
                        stroke="rgba(245, 212, 122, 0.4)"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={mainTrackPath}
                        fill="none"
                        stroke="#fef08a"
                        strokeWidth="2.2"
                        strokeDasharray="10 10"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="dhk-track-dash"
                      />

                      {/* Crisp station pins */}
                      {routeAll.map((st) => {
                        const info = getTravelStamp(stamps, hskLevel, st.id);
                        const done = (info?.bestPct ?? 0) >= 60;
                        const unlocked = isStationUnlocked(st, mainStampedCount);
                        return (
                          <g
                            key={st.id}
                            className={`dhk-map-node ${!unlocked ? 'is-locked' : ''} ${st.isSecret ? 'is-secret' : ''}`}
                            transform={`translate(${st.mapX}, ${st.mapY})`}
                            onMouseEnter={() => {
                              if (unlocked) setTrainStationId(st.id);
                            }}
                            onClick={() => enterStation(st)}
                            role="button"
                            tabIndex={0}
                            aria-label={`Ga ${st.order} ${st.cityVi}: ${st.gameTitleVi}${!unlocked ? ` (Cần ${st.requiredStamps} dấu mộc)` : ''}`}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                enterStation(st);
                              }
                            }}
                          >
                            {st.isSecret && unlocked && !done && (
                              <circle r="24" fill="none" stroke="#fde047" strokeWidth="2" strokeDasharray="4 3" className="dhk-secret-ring" />
                            )}
                            <circle
                              r={st.isSecret ? 18 : done ? 21 : 19}
                              fill={!unlocked ? '#334155' : done ? '#059669' : st.accent}
                              stroke={st.isSecret ? '#fde047' : '#fffbf0'}
                              strokeWidth="3"
                            />
                            <text
                              textAnchor="middle"
                              dominantBaseline="central"
                              fill="#ffffff"
                              fontSize={st.isSecret ? '12' : '13.5'}
                              fontWeight="800"
                            >
                              {!unlocked ? '🔒' : done ? '✓' : st.isSecret ? '★' : st.order}
                            </text>
                            <rect
                              x="-52"
                              y="24"
                              width="104"
                              height="22"
                              rx="7"
                              fill={st.isSecret ? 'rgba(65, 11, 38, 0.92)' : 'rgba(9, 20, 28, 0.92)'}
                              stroke={st.isSecret ? 'rgba(249, 168, 212, 0.45)' : 'rgba(245, 212, 122, 0.35)'}
                              strokeWidth="1"
                            />
                            <text
                              x="0"
                              y="39"
                              textAnchor="middle"
                              fill={st.isSecret ? '#fce7f3' : '#fffbeb'}
                              fontSize="11.5"
                              fontWeight="700"
                            >
                              {st.cityVi}
                            </text>
                          </g>
                        );
                      })}

                      {/* 3D Heritage Emerald & Brass Express Locomotive + Linked Carriage */}
                      <g
                        ref={trainOuterRef}
                        className={`dhk-moving-train ${isCruising ? 'is-cruising' : ''}`}
                        style={{ transform: `translate(${trainPose.x}px, ${trainPose.y}px)` }}
                        aria-hidden="true"
                      >
                        <g ref={trainInnerRef} transform={`scale(${trainPose.flipX}, 1) rotate(${trainPose.angle})`}>
                          <g className="dhk-train-bob">
                            {/* Grounded ambient contact shadow */}
                            <ellipse cx="-14" cy="3.6" rx="46" ry="4.6" fill="rgba(2, 10, 16, 0.56)" />

                            {/* Volumetric golden headlight beam cone */}
                            <polygon points="20,-16.5 88,-31 88,-3" fill="url(#dhkBeam)" className="dhk-beam-cone" />

                            {/* Layered drifting steam puffs from flared smokestack */}
                            <circle cx="13.5" cy="-28" r="5.5" fill="url(#dhkSmokePuff)" className="dhk-smoke s1" />
                            <circle cx="9.5" cy="-32" r="4.6" fill="url(#dhkSmokePuff)" className="dhk-smoke s2" />
                            <circle cx="16.5" cy="-29" r="3.8" fill="url(#dhkSmokePuff)" className="dhk-smoke s3" />

                            {/* --- Trailing Passenger Carriage (left) --- */}
                            <g transform="translate(-56, 0)">
                              {/* Undercarriage & recessed bogie beam */}
                              <rect x="2" y="-3.2" width="30" height="3.2" rx="1" fill="#0f172a" />
                              <rect x="0.5" y="-5" width="33" height="2" rx="0.8" fill="url(#dhkBrass3d)" />
                              {/* Curved emerald carriage body */}
                              <rect
                                x="1"
                                y="-17.5"
                                width="32"
                                height="12.8"
                                rx="2.6"
                                fill="url(#dhkLocoEmerald)"
                                stroke="#022c22"
                                strokeWidth="0.9"
                              />
                              {/* Cream heritage belt stripe */}
                              <rect x="1.5" y="-9.2" width="31" height="2.4" fill="#fef3c7" opacity="0.92" />
                              {/* Glossy lower brass pin-stripe */}
                              <line x1="2" y1="-6.1" x2="32" y2="-6.1" stroke="#f5d47a" strokeWidth="0.8" opacity="0.85" />
                              {/* 3 warm glowing arched passenger windows */}
                              {[4.2, 13.5, 22.8].map((wx) => (
                                <g key={wx}>
                                  <rect
                                    x={wx}
                                    y="-15.2"
                                    width="6.8"
                                    height="5.2"
                                    rx="1.5"
                                    fill="url(#dhkWindowGlow)"
                                    stroke="#f5d47a"
                                    strokeWidth="0.9"
                                  />
                                  <line
                                    x1={wx + 1}
                                    y1="-14.2"
                                    x2={wx + 3.4}
                                    y2="-14.2"
                                    stroke="#ffffff"
                                    strokeWidth="0.7"
                                    strokeLinecap="round"
                                    opacity="0.85"
                                  />
                                </g>
                              ))}
                              {/* Sculpted 3D carriage roof + clerestory vents */}
                              <path
                                d="M -0.5,-17.5 Q 17,-22 34.5,-17.5 L 33.6,-15.8 L 0.4,-15.8 Z"
                                fill="url(#dhkRoof3d)"
                                stroke="#0f172a"
                                strokeWidth="0.7"
                              />
                              <path
                                d="M 3,-18.8 Q 17,-21.2 31,-18.8"
                                fill="none"
                                stroke="rgba(226, 232, 240, 0.55)"
                                strokeWidth="0.8"
                                strokeLinecap="round"
                              />
                              {/* Rear crimson buffer lamp */}
                              <rect x="-1.2" y="-7.5" width="2.2" height="3.2" rx="0.6" fill="url(#dhkCrimson3d)" />
                              {/* Carriage wheels */}
                              {[8.2, 25.8].map((cx) => (
                                <g key={cx}>
                                  <circle cx={cx} cy="-0.4" r="3.4" fill="url(#dhkWheelRim)" stroke="#f5d47a" strokeWidth="0.9" />
                                  <circle cx={cx} cy="-0.4" r="1.2" fill="#f5d47a" />
                                </g>
                              ))}
                            </g>

                            {/* Accordion coupler linking carriage to locomotive */}
                            <rect x="-23.2" y="-13.5" width="4.5" height="9.2" rx="0.8" fill="#1e293b" stroke="#0f172a" strokeWidth="0.6" />
                            <line x1="-21" y1="-13" x2="-21" y2="-4.8" stroke="#475569" strokeWidth="0.8" />
                            <rect x="-23.5" y="-4" width="5.2" height="1.6" rx="0.6" fill="url(#dhkBrass3d)" />

                            {/* --- Lead 3D Steam Locomotive --- */}
                            {/* Chassis undercarriage */}
                            <rect x="-18" y="-4.5" width="38" height="4.2" rx="1.2" fill="#0f172a" stroke="#1e293b" strokeWidth="0.6" />
                            {/* Crimson buffer beams (rear & front) */}
                            <rect x="-19.5" y="-4.6" width="3.2" height="4.6" rx="0.8" fill="url(#dhkCrimson3d)" />
                            <rect x="17.8" y="-4.8" width="4" height="4.8" rx="0.8" fill="url(#dhkCrimson3d)" />

                            {/* Angled 3D Cowcatcher (Pilot) */}
                            <polygon
                              points="19.5,-3.6 29.5,1.2 19.5,1.6"
                              fill="url(#dhkCrimson3d)"
                              stroke="#fef3c7"
                              strokeWidth="0.7"
                              strokeLinejoin="round"
                            />
                            <line x1="21.5" y1="-2.3" x2="22.8" y2="1.3" stroke="#f5d47a" strokeWidth="0.85" />
                            <line x1="24" y1="-1.1" x2="25.8" y2="1.2" stroke="#f5d47a" strokeWidth="0.85" />

                            {/* Cylindrical 3D Boiler Body */}
                            <rect
                              x="-3.5"
                              y="-15.6"
                              width="21.2"
                              height="11.2"
                              rx="2"
                              fill="url(#dhkBoilerCyl)"
                              stroke="#022c22"
                              strokeWidth="0.8"
                            />
                            {/* Specular metallic highlight streak along top curve of boiler */}
                            <line
                              x1="-2"
                              y1="-13.4"
                              x2="15.8"
                              y2="-13.4"
                              stroke="rgba(204, 251, 241, 0.72)"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                            />
                            {/* Curved brass boiler rings */}
                            <rect x="1.8" y="-15.6" width="1.6" height="11.2" fill="url(#dhkBrass3d)" />
                            <rect x="9.6" y="-15.6" width="1.6" height="11.2" fill="url(#dhkBrass3d)" />
                            {/* Side brass handrail */}
                            <line x1="-2.5" y1="-9.8" x2="15.8" y2="-9.8" stroke="#fef08a" strokeWidth="0.85" strokeLinecap="round" />

                            {/* Smokebox front face (dark iron cylinder cap) */}
                            <path
                              d="M 15.8,-15.8 L 18.8,-15.8 Q 21.8,-15.8 21.8,-10.2 Q 21.8,-4.5 18.8,-4.5 L 15.8,-4.5 Z"
                              fill="#1e293b"
                              stroke="#0f172a"
                              strokeWidth="0.8"
                            />
                            <ellipse cx="20.2" cy="-10.1" rx="1.6" ry="4.4" fill="#334155" stroke="#94a3b8" strokeWidth="0.6" />
                            <circle cx="20.6" cy="-10.1" r="0.9" fill="url(#dhkBrass3d)" />

                            {/* Brass Steam Dome */}
                            <path
                              d="M 3.6,-15.5 C 3.6,-20.2 8.8,-20.2 8.8,-15.5 Z"
                              fill="url(#dhkBrass3d)"
                              stroke="#78350f"
                              strokeWidth="0.7"
                            />
                            <circle cx="5.7" cy="-17.6" r="0.8" fill="#fef9c3" opacity="0.85" />

                            {/* Flared Tall Smokestack with Brass Crown */}
                            <polygon points="12.2,-15.5 16.4,-15.5 17.6,-23.2 11,-23.2" fill="url(#dhkRoof3d)" stroke="#0f172a" strokeWidth="0.7" />
                            <rect x="10.2" y="-24.6" width="8.2" height="2" rx="0.9" fill="url(#dhkBrass3d)" stroke="#78350f" strokeWidth="0.5" />

                            {/* Brass Front Headlamp + Glowing Lens Flare */}
                            <rect x="17.2" y="-18.6" width="3.8" height="3.6" rx="0.9" fill="url(#dhkBrass3d)" stroke="#78350f" strokeWidth="0.5" />
                            <circle cx="21" cy="-16.8" r="5.5" fill="url(#dhkHeadlightFlare)" className="dhk-beam-cone" />
                            <circle cx="20.7" cy="-16.8" r="1.7" fill="#fef9c3" />

                            {/* Engineer 3D Cab */}
                            <rect
                              x="-18.5"
                              y="-21.4"
                              width="16.2"
                              height="17"
                              rx="2"
                              fill="url(#dhkLocoEmerald)"
                              stroke="#022c22"
                              strokeWidth="0.9"
                            />
                            {/* Brass cab trim band & crest plate */}
                            <rect x="-18" y="-9.5" width="15.2" height="1.9" fill="url(#dhkBrass3d)" />
                            <rect x="-13.4" y="-13.6" width="6.2" height="3" rx="0.8" fill="url(#dhkBrass3d)" stroke="#78350f" strokeWidth="0.5" />
                            {/* Glossy 3D Sky-Reflective Cab Window */}
                            <rect
                              x="-15.4"
                              y="-19.2"
                              width="9.8"
                              height="6.4"
                              rx="1.4"
                              fill="url(#dhkGlass3d)"
                              stroke="#f5d47a"
                              strokeWidth="1"
                            />
                            <polygon points="-14.4,-18.4 -10.2,-18.4 -12.6,-13.6 -14.8,-13.6" fill="#ffffff" opacity="0.42" />
                            {/* Protruding beveled cab roof */}
                            <path
                              d="M -20.5,-21.2 Q -10.4,-24.6 0.2,-21.2 L -0.8,-19.6 L -19.6,-19.6 Z"
                              fill="url(#dhkRoof3d)"
                              stroke="#0f172a"
                              strokeWidth="0.7"
                            />
                            <path
                              d="M -17.5,-22 Q -10.4,-23.8 -3.2,-22"
                              fill="none"
                              stroke="rgba(226, 232, 240, 0.58)"
                              strokeWidth="0.9"
                              strokeLinecap="round"
                            />

                            {/* Large spoked driving wheels */}
                            {[-10.8, 1.8].map((cx) => (
                              <g key={cx}>
                                <circle cx={cx} cy="0.2" r="4.6" fill="url(#dhkWheelRim)" stroke="#f5d47a" strokeWidth="1.2" />
                                <line x1={cx - 3.6} y1="0.2" x2={cx + 3.6} y2="0.2" stroke="#cbd5e1" strokeWidth="0.7" opacity="0.7" />
                                <line x1={cx} y1="-3.4" x2={cx} y2="3.8" stroke="#cbd5e1" strokeWidth="0.7" opacity="0.7" />
                                <circle cx={cx} cy="0.2" r="1.5" fill="url(#dhkBrass3d)" />
                              </g>
                            ))}
                            {/* Smaller front pilot wheel */}
                            <g>
                              <circle cx="14.5" cy="0.8" r="3.4" fill="url(#dhkWheelRim)" stroke="#f5d47a" strokeWidth="1" />
                              <circle cx="14.5" cy="0.8" r="1.1" fill="url(#dhkBrass3d)" />
                            </g>
                            {/* Metallic brass coupling rod spanning driving wheels */}
                            <rect
                              x="-11.5"
                              y="0.5"
                              width="14.2"
                              height="1.6"
                              rx="0.8"
                              fill="url(#dhkBrass3d)"
                              stroke="#78350f"
                              strokeWidth="0.45"
                            />
                            {/* Cylinder steam chest above pilot wheel */}
                            <rect x="11.2" y="-3.2" width="6.2" height="3.8" rx="1.1" fill="#334155" stroke="#94a3b8" strokeWidth="0.6" />
                            <line x1="2" y1="1.3" x2="11.8" y2="-1.2" stroke="#e2e8f0" strokeWidth="0.95" strokeLinecap="round" />
                          </g>
                        </g>
                      </g>
                    </g>
                  </svg>
                  )}
                </div>
              </section>

              {/* 2. STATION SECTION HEADER + CATEGORY FILTERS (Right above the station grid!) */}
              <div className="dhk-stations-header">
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: 'var(--ink)' }}>
                    {showAll64Cards
                      ? `Tất cả ${STATIONS_PER_LEVEL} ga HSK ${hskLevel} (${filteredStations.length})`
                      : `Chặng ${regionIdx + 1} · ${activeRegion.titleVi} (${filteredStations.length}/${routeAll.length} ga)`}
                  </h2>
                  <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                    Hiển thị theo chặng giúp web nhẹ mượt · Mỗi ga 8–15 câu hỏi chuẩn HSK {hskLevel}
                  </p>
                </div>
                <div className="dhk-filter-row" role="group" aria-label="Lọc thể loại trò chơi">
                  {categoryFilters.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`dhk-filter-btn ${categoryFilter === f.id ? 'is-active' : ''}`}
                      onClick={() => setCategoryFilter(f.id)}
                    >
                      {f.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`dhk-filter-btn ${showAll64Cards ? 'is-active' : ''}`}
                    onClick={() => setShowAll64Cards((v) => !v)}
                  >
                    {showAll64Cards ? 'Chỉ chặng này' : `Tất cả ${STATIONS_PER_LEVEL} ga`}
                  </button>
                </div>
              </div>

              {/* 3. ILLUSTRATED STATION CARDS */}
              <section className="dhk-station-grid" aria-label="Danh sách trò chơi theo ga">
                {filteredStations.map((st) => {
                  const info = getTravelStamp(stamps, hskLevel, st.id);
                  const hs = getTravelHighScore(highScores, hskLevel, st.id);
                  const done = (info?.bestPct ?? 0) >= 60;
                  const unlocked = isStationUnlockedForLevel(st);
                  const postcard = getTravelPostcard(st);
                  const art = getStationArt(st);
                  return (
                    <article
                      key={st.id}
                      className={`dhk-station-card dhk-station-illustrated ${done ? 'is-stamped' : ''} ${st.isSecret ? 'is-secret-card' : ''} ${!unlocked ? 'is-locked-card' : ''}`}
                    >
                      <div className="dhk-st-media">
                        <img
                          src={art.src}
                          alt={art.alt}
                          className={`dhk-st-img ${art.crop ? 'is-crop' : ''}`}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                        <div className="dhk-st-media-scrim" />
                        <div className="dhk-st-media-top">
                          <span className="dhk-st-kicker">
                            {st.isSecret ? 'Ga bí mật' : `Ga ${st.order}`}
                            <span aria-hidden="true">·</span>
                            {st.provinceVi}
                          </span>
                          {!unlocked ? (
                            <span className="dhk-st-lock">
                              <Lock size={13} /> Cần {st.requiredStamps} dấu
                            </span>
                          ) : done ? (
                            <span className="dhk-st-check" aria-label="Đã đóng dấu">
                              <Check size={14} /> {info!.bestPct}%{hs?.bestRank ? ` · Hạng ${hs.bestRank}` : ''}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="dhk-st-title-overlay">
                          {st.cityVi} <span className="hanzi dhk-st-zh">{st.cityZh}</span>
                        </h3>
                      </div>

                      <div className="dhk-st-body">
                        <div className="dhk-st-game">
                          {st.gameTitleVi}
                        </div>
                        <div className="dhk-st-activities">Bài học · Tập viết · 3 trò chơi</div>
                        <p className="dhk-st-desc">{st.gameDescVi}</p>
                        <div className="dhk-st-foot">
                          <span className="dhk-st-reward">
                            +{st.xpReward} XP · +{st.coinsReward} Xu
                            {(hs?.bestPoints ?? 0) > 0 && ` · KL ${hs!.bestPoints}`}
                          </span>
                          <div className="dhk-st-btns">
                            {done && postcard && (
                              <button
                                type="button"
                                className="dhk-mini-btn"
                                title="Xem bưu thiếp văn hóa"
                                onClick={() => setOpenPostcard({ card: postcard, station: st })}
                              >
                                <MailOpen size={14} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="dhk-play-btn"
                              disabled={!unlocked}
                              style={{ background: unlocked ? st.accent : '#475569' }}
                              onClick={() => enterStation(st)}
                            >
                              {unlocked ? 'Vào ga' : `Mở ở ${st.requiredStamps} dấu`}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* 4. SMART 10-MINUTE DAILY PLAN (Cleanly tucked below the station grid) */}
              <div style={{ marginTop: 22 }}>
                <DuHoaKyDailyPlan
                  progress={progress}
                  nextStation={nextUnstampedStation}
                  mistakeCount={mistakes.length}
                  onStartStation={enterStation}
                  onOpenMistakes={() => {
                    setReviewingMistakes(false);
                    setViewMode('mistakes');
                  }}
                  onOpenShadowing={() => setViewMode('shadowing')}
                  onOpenExam={() => setViewMode('exam')}
                />
              </div>
            </>
          )}

          {viewMode === 'passport' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
                <button
                  type="button"
                  className="dhk-mini-btn"
                  onClick={() => {
                    if (window.confirm('Làm mới toàn bộ dấu mộc, kỷ lục và rương quà mục Du lịch để bé chơi lại từ đầu? (Điểm XP, Xu, Thẻ bài và Bài học HSK vẫn giữ nguyên!)')) {
                      onResetTravel();
                      setRegionIdx(0);
                      setTrainStationId(route.regions[0].mainStations[0].id);
                      setViewMode('map');
                    }
                  }}
                >
                  <RotateCcw size={14} /> Làm lại mục Du lịch
                </button>
              </div>
            <section className="dhk-passport-grid" aria-label={`Bộ sưu tập ${STATIONS_PER_LEVEL} dấu mộc hộ chiếu Du lịch HSK ${hskLevel}`}>
              {levelAllStations.map((st) => {
                const info = getTravelStamp(stamps, hskLevel, st.id);
                const done = (info?.bestPct ?? 0) >= 60;
                const unlocked = isStationUnlockedForLevel(st);
                return (
                  <article
                    key={st.id}
                    className={`dhk-passport-cell ${done ? 'is-done' : ''} ${st.isSecret ? 'is-secret-cell' : ''}`}
                  >
                    <div
                      className="dhk-ink-stamp"
                      style={{
                        borderColor: done ? st.accent : unlocked ? 'rgba(148,163,184,0.6)' : 'rgba(148,163,184,0.38)',
                        color: done ? st.accent : 'rgba(100,116,139,0.75)',
                      }}
                    >
                      <span className="hanzi">{unlocked ? st.stampChar : '🔒'}</span>
                    </div>
                    <div className="dhk-pass-city">
                      {st.isSecret ? 'Bí mật · ' : ''}Ga {st.order} · {st.cityVi}
                    </div>
                    <div className="dhk-pass-sub">
                      {!unlocked
                        ? `Mở khi đủ ${st.requiredStamps} dấu mộc chính`
                        : done
                          ? `HSK ${hskLevel} · Cao nhất ${info!.bestPct}%`
                          : 'Chưa đóng dấu (cần ≥60%)'}
                    </div>
                    <button
                      type="button"
                      className="dhk-mini-btn"
                      disabled={!unlocked}
                      onClick={() => enterStation(st)}
                    >
                      {!unlocked ? 'Đang khóa' : done ? 'Chơi nâng điểm' : 'Chơi ngay'}
                    </button>
                  </article>
                );
              })}
            </section>
            </>
          )}

          {viewMode === 'postcards' && (
            <section className="dhk-postcard-grid" aria-label={`Bộ sưu tập ${STATIONS_PER_LEVEL} bưu thiếp văn hóa HSK ${hskLevel}`}>
              {levelAllStations.map((st) => {
                const card = getTravelPostcard(st);
                const done = (getTravelStamp(stamps, hskLevel, st.id)?.bestPct ?? 0) >= 60;
                const art = getStationArt(st);
                return (
                  <article key={st.id} className={`dhk-postcard ${done ? 'is-open' : 'is-sealed'}`}>
                    <div className="dhk-pc-cover">
                      <img
                        src={art.src}
                        alt={art.alt}
                        className={`dhk-pc-cover-img ${art.crop ? 'is-crop' : ''} ${!done ? 'is-dim' : ''}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                      <div className="dhk-pc-cover-scrim" />
                      <div className="dhk-pc-cover-text">
                        <span className="dhk-pc-city">
                          Ga {st.order} · {st.cityVi} ({st.cityZh})
                        </span>
                        <h3 className="dhk-pc-title">{done ? card.headlineVi : 'Bưu thiếp đang niêm phong'}</h3>
                      </div>
                      <span
                        className="dhk-pc-seal hanzi"
                        style={{ borderColor: done ? '#fde68a' : 'rgba(255,255,255,0.45)' }}
                      >
                        {done ? st.stampChar : '🔒'}
                      </span>
                    </div>

                    {done ? (
                      <div className="dhk-pc-body">
                        <p className="dhk-pc-story">{card.storyVi}</p>
                        <div className="dhk-pc-facts">
                          <div><strong>Địa danh:</strong> {card.landmarkVi}</div>
                          <div><strong>Ẩm thực:</strong> {card.foodVi}</div>
                          <div><strong>Bí mật hay:</strong> {card.funFactVi}</div>
                        </div>
                        <div className="dhk-pc-phrase">
                          <div>
                            <div className="hanzi dhk-pc-zh">{card.phraseZh}</div>
                            {progress.settings.showPinyinDefault && (
                              <ToneText text={card.phrasePinyin} className="dhk-py-xs" />
                            )}
                            <small>{card.phraseVi}</small>
                          </div>
                          <button
                            type="button"
                            className="dhk-mini-btn dhk-pc-speak"
                            onClick={() => speakChinese(card.phraseZh, progress.settings.speechRate)}
                            aria-label="Nghe câu giao tiếp địa phương"
                          >
                            <Volume2 size={15} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="dhk-pc-locked">
                        <p>Đóng dấu ga {st.cityVi} (≥60%) để mở khóa câu chuyện văn hóa và câu giao tiếp địa phương!</p>
                        <button
                          type="button"
                          className="dhk-mini-btn"
                          disabled={!isStationUnlocked(st, mainStampedCount)}
                          onClick={() => enterStation(st)}
                        >
                          {isStationUnlocked(st, mainStampedCount) ? 'Vào ga mở khóa' : `Cần ${st.requiredStamps} dấu`}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          )}

          {viewMode === 'mistakes' && (
            <section className="dhk-mistake-panel" aria-label="Góc ôn lại từ sai từ Du lịch">
              {reviewingMistakes ? (
                <div className="dhk-active-stage">
                  <div className="dhk-stage-bar">
                    <button type="button" className="dhk-secondary-btn" onClick={() => setReviewingMistakes(false)}>
                      <ArrowLeft size={15} /> Danh sách từ sai
                    </button>
                    <span className="dhk-stage-meta">Luyện nhanh xóa lỗi Du lịch</span>
                  </div>
                  <MistakeReviewModal
                    mistakes={mistakes.slice(0, 10)}
                    allMistakesPool={allMistakeAnswersPool}
                    showPinyin={progress.settings.showPinyinDefault}
                    soundFx={progress.settings.soundFx}
                    speechRate={progress.settings.speechRate}
                    onMaster={onMasterMistake}
                    onDone={() => setReviewingMistakes(false)}
                  />
                </div>
              ) : mistakes.length === 0 ? (
                <div className="dhk-intro-card">
                  <Sparkles size={40} color="#34d399" />
                  <h3 className="dhk-intro-title">Chưa có câu sai nào cần ôn!</h3>
                  <p className="dhk-intro-desc">
                    Mỗi khi trả lời nhầm trong các ga Du lịch, hệ thống sẽ tự động lưu lại vào đây để bé ôn tập thật chắc.
                  </p>
                </div>
              ) : (
                <>
                  <div className="dhk-mistake-head">
                    <div>
                      <h2>Sổ tay sửa lỗi ({mistakes.length} câu)</h2>
                      <span>Bấm “Luyện nhanh ngay” để ôn lại tối đa 10 câu và xóa những câu đã nhớ vững</span>
                    </div>
                    <div className="dhk-st-btns">
                      <button type="button" className="dhk-primary-btn" onClick={() => setReviewingMistakes(true)}>
                        <Flame size={15} /> Luyện nhanh ngay
                      </button>
                      <button type="button" className="dhk-secondary-btn" onClick={onClearAllMistakes}>
                        <RotateCcw size={14} /> Xóa sạch
                      </button>
                    </div>
                  </div>
                  <div className="dhk-mistake-list">
                    {mistakes.map((m) => (
                      <article key={m.id} className="dhk-mistake-item">
                        <div className="dhk-mk-main">
                          <span className="dhk-mk-station">{m.stationName} · Sai {m.wrongCount} lần</span>
                          <div className="dhk-mk-prompt">{m.prompt}</div>
                          {m.hanzi && (
                            <div className="dhk-mk-zh">
                              <span className="hanzi">{m.hanzi}</span>
                              {progress.settings.showPinyinDefault && m.pinyin && (
                                <ToneText text={m.pinyin} className="dhk-py-xs" />
                              )}
                            </div>
                          )}
                          <div className="dhk-mk-ans">Đáp án chuẩn: <strong>{m.answer}</strong></div>
                        </div>
                        <div className="dhk-mk-actions">
                          {m.hanzi && (
                            <button
                              type="button"
                              className="dhk-mini-btn"
                              onClick={() => speakChinese(m.hanzi!, progress.settings.speechRate)}
                              aria-label="Nghe phát âm"
                            >
                              <Volume2 size={14} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="dhk-mini-btn"
                            onClick={() => onMasterMistake(m.id)}
                          >
                            <Check size={14} /> Đã nhớ
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </section>
          )}

          {viewMode === 'leaderboard' && (
            <section className="dhk-board-panel" aria-label="Bảng xếp hạng kỷ lục điểm cao từng ga">
              <div className="dhk-board-head">
                <div>
                  <h2>Bảng Vàng Kỷ Lục · HSK {hskLevel}</h2>
                  <span>So sánh điểm cao nhất trên tuyến {route.titleVi}</span>
                </div>
                <div className="dhk-board-total">
                  Tổng điểm kỷ lục: <strong>{totalBestPoints}</strong>
                </div>
              </div>
              <div className="dhk-board-table">
                {leaderboardRows.map((row, i) => {
                  const beatGold = row.bestPoints >= row.gold;
                  return (
                    <div
                      key={row.station.id}
                      className={`dhk-board-row ${beatGold ? 'is-gold-beat' : ''}`}
                    >
                      <span className="dhk-br-pos">{i + 1}</span>
                      <div className="dhk-br-city">
                        <strong>
                          {row.station.isSecret ? '★ ' : ''}{row.station.cityVi}{' '}
                          <span className="hanzi">{row.station.cityZh}</span>
                        </strong>
                        <small>{row.station.gameTitleVi}</small>
                      </div>
                      <div className="dhk-br-score">
                        <strong>{row.bestPoints} điểm</strong>
                        <small>Mốc Vàng: {row.gold}</small>
                      </div>
                      <div className="dhk-br-badges">
                        {row.bestRank && (
                          <span className={`dhk-rank-chip rank-${row.bestRank}`}>{row.bestRank}</span>
                        )}
                        {row.bestCombo > 0 && (
                          <span className="dhk-combo-chip">x{row.bestCombo}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="dhk-mini-btn"
                        disabled={!row.unlocked}
                        onClick={() => enterStation(row.station)}
                      >
                        {row.unlocked ? 'Phá kỷ lục' : 'Khóa'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {viewMode === 'shadowing' && (
            <DuHoaKyShadowingStudio
              tier={tier}
              showPinyin={progress.settings.showPinyinDefault}
              soundFx={progress.settings.soundFx}
              speechRate={progress.settings.speechRate}
              onRecordMistake={onRecordMistake}
            />
          )}

          {viewMode === 'roleplay' && (
            <DuHoaKyRoleplayView
              showPinyin={progress.settings.showPinyinDefault}
              soundFx={progress.settings.soundFx}
              speechRate={progress.settings.speechRate}
              onRecordMistake={onRecordMistake}
            />
          )}

          {viewMode === 'exam' && (
            <DuHoaKyHsk5ExamView
              soundFx={progress.settings.soundFx}
              speechRate={progress.settings.speechRate}
              onRecordMistake={onRecordMistake}
            />
          )}

          {viewMode === 'analytics' && (
            <DuHoaKyAnalyticsAndBadgesView
              progress={progress}
              onSelectStation={(st) => enterStation(st)}
            />
          )}
        </>
      )}

      {/* ILLUSTRATED POSTCARD QUICK MODAL */}
      {openPostcard && (
        <div className="dhk-modal-backdrop" onClick={() => setOpenPostcard(null)}>
          <div className="dhk-modal-card dhk-modal-illustrated" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={openPostcard.card.headlineVi}>
            <div className="dhk-pc-cover">
              <img
                src={getStationArt(openPostcard.station).src}
                alt={openPostcard.station.cityVi}
                className={`dhk-pc-cover-img ${getStationArt(openPostcard.station).crop ? 'is-crop' : ''}`}
                referrerPolicy="no-referrer"
              />
              <div className="dhk-pc-cover-scrim" />
              <button type="button" className="dhk-modal-close is-over-img" onClick={() => setOpenPostcard(null)} aria-label="Đóng">
                <X size={18} />
              </button>
              <div className="dhk-pc-cover-text">
                <span className="dhk-pc-city">
                  Bưu thiếp · {openPostcard.station.cityVi} ({openPostcard.station.cityZh})
                </span>
                <h3 className="dhk-pc-title">{openPostcard.card.headlineVi}</h3>
              </div>
            </div>
            <div className="dhk-modal-body">
              <p className="dhk-pc-story">{openPostcard.card.storyVi}</p>
              <div className="dhk-pc-facts">
                <div><strong>Địa danh:</strong> {openPostcard.card.landmarkVi}</div>
                <div><strong>Ẩm thực:</strong> {openPostcard.card.foodVi}</div>
                <div><strong>Bí mật hay:</strong> {openPostcard.card.funFactVi}</div>
              </div>
              <div className="dhk-pc-phrase">
                <div>
                  <div className="hanzi dhk-pc-zh">{openPostcard.card.phraseZh}</div>
                  <ToneText text={openPostcard.card.phrasePinyin} className="dhk-py-xs" />
                  <small>{openPostcard.card.phraseVi}</small>
                </div>
                <button
                  type="button"
                  className="dhk-primary-btn"
                  onClick={() => speakChinese(openPostcard.card.phraseZh, progress.settings.speechRate)}
                >
                  <Volume2 size={16} /> Nghe
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHEST OPENING CELEBRATION MODAL */}
      {openedChest && (
        <div className="dhk-modal-backdrop" onClick={() => setOpenedChest(null)}>
          <div
            className="dhk-chest-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={`Chúc mừng mở ${openedChest.milestone.tierNameVi}`}
          >
            <div className="dhk-chest-big-emoji" aria-hidden="true">🎉🎁🎉</div>
            <div className="dhk-64-kicker">
              HSK {openedChest.level} · Cột mốc {openedChest.milestone.target} ga
            </div>
            <h3 style={{ margin: '4px 0 6px', fontSize: '1.25rem', fontWeight: 900, color: '#0f172a' }}>
              {openedChest.milestone.tierNameVi}!
            </h3>
            <p style={{ margin: '0 0 6px', fontSize: '0.86rem', color: '#475569' }}>
              Tuyệt vời quá! Bé đã nhận trọn bộ phần thưởng thật vào tài khoản:
            </p>
            <div className="dhk-chest-reward-list">
              <div className="dhk-chest-reward-row">
                <span>⭐ Kinh nghiệm (XP)</span>
                <strong>+{openedChest.earnedXp} XP</strong>
              </div>
              <div className="dhk-chest-reward-row">
                <span>🪙 Xu thưởng Boutique</span>
                <strong>+{openedChest.earnedCoins} Xu</strong>
              </div>
              {openedChest.pieceCount > 0 && (
                <div className="dhk-chest-reward-row">
                  <span>🧩 Mảnh trang phục mùa lễ hội</span>
                  <strong>+{openedChest.pieceCount} mảnh</strong>
                </div>
              )}
              {openedChest.cardTitle && (
                <div className="dhk-chest-reward-row">
                  <span>🃏 Thẻ bài sưu tầm</span>
                  <strong>{openedChest.cardTitle}</strong>
                </div>
              )}
            </div>
            <button
              type="button"
              className="dhk-primary-btn"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setOpenedChest(null)}
            >
              Nhận quà &amp; đi tiếp!
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
