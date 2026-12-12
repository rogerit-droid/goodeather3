import { StationForecast, Language } from '../types';

export interface RoadTrafficItem {
  id: string;
  roadName: string;
  segment: string;
  segmentEn: string;
  congestionPercent: number;
  avgSpeedKmh: number;
  status: 'clear' | 'moderate' | 'busy' | 'congested';
  statusLabelVi: string;
  statusLabelEn: string;
  noteVi: string;
  noteEn: string;
}

export interface TouristSpot {
  name: string;
  nameEn: string;
  area: string;
  type: 'nature' | 'culture' | 'indoor' | 'beach';
  descriptionVi: string;
  descriptionEn: string;
  bestTimeVi: string;
  bestTimeEn: string;
}

export interface SouvenirShop {
  name: string;
  specialtyVi: string;
  specialtyEn: string;
  address: string;
  hours: string;
}

export interface DiningSpot {
  name: string;
  dishVi: string;
  dishEn: string;
  address: string;
  priceRange: string;
}

export interface HotelSpot {
  name: string;
  stars: number;
  area: string;
  priceRange: string;
  highlightVi: string;
  highlightEn: string;
}

export interface ProvinceUtilityProfile {
  provinceId: string;
  isCoastal: boolean;
  seaAreaVi: string;
  seaAreaEn: string;
  baseAqi: number;
  roads: { roadName: string; segment: string; segmentEn: string; baseCongestion: number; maxSpeed: number }[];
  touristSpots: TouristSpot[];
  souvenirShops: SouvenirShop[];
  diningSpots: DiningSpot[];
  hotels: HotelSpot[];
}

export interface HourlyDetailedWeather {
  hour: number;
  hourLabel: string;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  dewPointC: number;
  pressureHpa: number;
  rainMm: number;
  rainProb: number;
  rainIntensityVi: string;
  rainIntensityEn: string;
  windSpeedKmh: number;
  windSpeedMs: number;
  windGustKmh: number;
  windDirection: string;
  windAzimuthDeg: number;
  beaufortLevel: number;
  beaufortLabelVi: string;
  beaufortLabelEn: string;
  cloudCoverPercent: number;
  cloudTypeVi: string;
  cloudTypeEn: string;
  cloudBaseM: number;
  visibilityKm: number;
  uvIndex: number;
  lightningProb: number;
  lightningLevel: 'none' | 'low' | 'moderate' | 'high';
  lightningLabelVi: string;
  lightningLabelEn: string;
  capeJkg: number;
  waveLevel: number;
  waveHeightM: string;
  wavePeriodSec: number;
  seaStateVi: string;
  seaStateEn: string;
  isCoastalProvince: boolean;
  seaAreaLabelVi: string;
  seaAreaLabelEn: string;
  aqi: number;
  aqiCategory: 'good' | 'moderate' | 'unhealthy_sensitive' | 'unhealthy';
  aqiLabelVi: string;
  aqiLabelEn: string;
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  aqiAdviceVi: string;
  aqiAdviceEn: string;
  conditionVi: string;
  conditionEn: string;
  dataSource?: 'live_nwp' | 'seasonal_projection';
  sourceProvider?: string;
}

export interface LiveTelemetryPayload {
  available: boolean;
  provider?: string;
  date?: string;
  fetchedAt?: string;
  timezone?: string;
  daily?: {
    tempMin: number;
    tempMax: number;
    rainSum: number;
    windMaxKmh?: number | null;
    windGustMaxKmh?: number | null;
    weatherCodeWmo?: number | null;
  };
  hourly24?: {
    temps: number[];
    feelsLikes?: number[];
    humidities?: number[];
    dewPoints?: number[];
    pressures?: number[];
    rains: number[];
    rainProbs?: number[];
    winds?: number[];
    windDirs?: number[];
    windGusts?: number[];
    cloudCovers?: number[];
    visibilities?: number[];
    uvIndices?: number[];
    capes?: number[];
    weatherCodes?: number[];
    aqis?: number[];
    pm25s?: number[];
    pm10s?: number[];
    o3s?: number[];
    no2s?: number[];
    waveHeights?: number[];
    wavePeriods?: number[];
  };
  tempC?: number | null;
  feelsLikeC?: number | null;
  humidity?: number | null;
  dewPointC?: number | null;
  pressureHpa?: number | null;
  rainMm?: number | null;
  rainProb?: number | null;
  windSpeedKmh?: number | null;
  windGustKmh?: number | null;
  windAzimuthDeg?: number | null;
  cloudCoverPercent?: number | null;
  visibilityKm?: number | null;
  uvIndex?: number | null;
  capeJkg?: number | null;
  weatherCodeWmo?: number | null;
  aqi?: number | null;
  pm25?: number | null;
  pm10?: number | null;
  o3?: number | null;
  no2?: number | null;
  waveHeightMeters?: number | null;
  wavePeriodSec?: number | null;
}

const BEAUFORT_SCALE_VI: { maxKmh: number; level: number; labelVi: string; labelEn: string }[] = [
  { maxKmh: 1, level: 0, labelVi: 'Cấp 0 — Lặng gió', labelEn: 'Force 0 — Calm' },
  { maxKmh: 5, level: 1, labelVi: 'Cấp 1 — Gió rất nhẹ', labelEn: 'Force 1 — Light air' },
  { maxKmh: 11, level: 2, labelVi: 'Cấp 2 — Gió nhẹ', labelEn: 'Force 2 — Light breeze' },
  { maxKmh: 19, level: 3, labelVi: 'Cấp 3 — Gió nhẹ vừa', labelEn: 'Force 3 — Gentle breeze' },
  { maxKmh: 28, level: 4, labelVi: 'Cấp 4 — Gió vừa', labelEn: 'Force 4 — Moderate breeze' },
  { maxKmh: 38, level: 5, labelVi: 'Cấp 5 — Gió khá mạnh', labelEn: 'Force 5 — Fresh breeze' },
  { maxKmh: 49, level: 6, labelVi: 'Cấp 6 — Gió mạnh', labelEn: 'Force 6 — Strong breeze' },
  { maxKmh: 61, level: 7, labelVi: 'Cấp 7 — Gió rất mạnh', labelEn: 'Force 7 — Near gale' },
  { maxKmh: 74, level: 8, labelVi: 'Cấp 8 — Gió bão nhẹ', labelEn: 'Force 8 — Gale' },
  { maxKmh: 88, level: 9, labelVi: 'Cấp 9 — Gió bão mạnh', labelEn: 'Force 9 — Strong gale' },
  { maxKmh: 102, level: 10, labelVi: 'Cấp 10 — Bão', labelEn: 'Force 10 — Storm' }
];

function getBeaufortInfo(kmh: number) {
  for (const item of BEAUFORT_SCALE_VI) {
    if (kmh <= item.maxKmh) return item;
  }
  return { level: 11, labelVi: 'Cấp 11+ — Bão dữ dội', labelEn: 'Force 11+ — Violent storm' };
}

function getWindAzimuth(dir: string): number {
  const lower = dir.toLowerCase();
  if (lower.includes('đông bắc') || lower.includes('ne')) return 45;
  if (lower.includes('đông nam') || lower.includes('se')) return 135;
  if (lower.includes('tây nam') || lower.includes('sw')) return 225;
  if (lower.includes('tây bắc') || lower.includes('nw')) return 315;
  if (lower.includes('bắc')) return 0;
  if (lower.includes('nam')) return 180;
  if (lower.includes('đông')) return 90;
  if (lower.includes('tây')) return 270;
  return 110;
}

function getWaveFromWind(windKmh: number, isIsland: boolean): { level: number; height: string; period: number; vi: string; en: string } {
  const adjWind = isIsland ? windKmh * 1.25 : windKmh;
  if (adjWind < 12) return { level: 1, height: '0.1 – 0.3 m', period: 3, vi: 'Sóng cấp 1 — Biển êm gợn lăn tăn', en: 'Douglas 1 — Calm (rippled)' };
  if (adjWind < 20) return { level: 2, height: '0.3 – 0.6 m', period: 4, vi: 'Sóng cấp 2 — Biển gợn nhẹ', en: 'Douglas 2 — Smooth wavelets' };
  if (adjWind < 28) return { level: 3, height: '0.6 – 1.25 m', period: 5, vi: 'Sóng cấp 3 — Sóng nhỏ, hơi gợn', en: 'Douglas 3 — Slight seas' };
  if (adjWind < 38) return { level: 4, height: '1.25 – 2.2 m', period: 6, vi: 'Sóng cấp 4 — Biển động nhẹ', en: 'Douglas 4 — Moderate seas' };
  if (adjWind < 50) return { level: 5, height: '2.2 – 3.5 m', period: 7, vi: 'Sóng cấp 5 — Biển động', en: 'Douglas 5 — Rough seas' };
  if (adjWind < 65) return { level: 6, height: '3.5 – 5.0 m', period: 8, vi: 'Sóng cấp 6 — Biển động mạnh', en: 'Douglas 6 — Very rough seas' };
  return { level: 7, height: '5.0 – 7.5 m', period: 9, vi: 'Sóng cấp 7 — Biển động dữ dội', en: 'Douglas 7 — High seas' };
}

export const PROVINCE_PROFILES: Record<string, ProvinceUtilityProfile> = {
  hanoi: {
    provinceId: 'hanoi',
    isCoastal: false,
    seaAreaVi: 'Nội địa (tham khảo Vịnh Bắc Bộ gần nhất)',
    seaAreaEn: 'Inland (nearest reference: Gulf of Tonkin)',
    baseAqi: 78,
    roads: [
      { roadName: 'Đường Nguyễn Trãi - Ngã Tư Sở', segment: 'Thanh Xuân → Đống Đa', segmentEn: 'Thanh Xuan → Dong Da', baseCongestion: 72, maxSpeed: 45 },
      { roadName: 'Vành đai 3 trên cao', segment: 'Khuất Duy Tiến → Pháp Vân', segmentEn: 'Khuat Duy Tien → Phap Van', baseCongestion: 76, maxSpeed: 80 },
      { roadName: 'Cầu Chương Dương & Trần Quang Khải', segment: 'Long Biên → Hoàn Kiếm', segmentEn: 'Long Bien → Hoan Kiem', baseCongestion: 65, maxSpeed: 50 },
      { roadName: 'Phố Huế - Hàng Bài', segment: 'Hai Bà Trưng → Hồ Gươm', segmentEn: 'Hai Ba Trung → Hoan Kiem Lake', baseCongestion: 58, maxSpeed: 40 },
      { roadName: 'Đại lộ Thăng Long', segment: 'Mỹ Đình → Hòa Lạc', segmentEn: 'My Dinh → Hoa Lac', baseCongestion: 38, maxSpeed: 90 }
    ],
    touristSpots: [
      { name: 'Hồ Hoàn Kiếm & Phố Cổ', nameEn: 'Hoan Kiem Lake & Old Quarter', area: 'Quận Hoàn Kiếm', type: 'culture', descriptionVi: 'Trái tim văn hóa Thủ đô với Tháp Rùa, Đền Ngọc Sơn và 36 phố phường cổ kính.', descriptionEn: 'Cultural heart of Hanoi featuring Turtle Tower, Ngoc Son Temple, and 36 historic guild streets.', bestTimeVi: 'Sáng sớm hoặc tối mát', bestTimeEn: 'Early morning or evening' },
      { name: 'Văn Miếu - Quốc Tử Giám', nameEn: 'Temple of Literature', area: 'Quận Đống Đa', type: 'culture', descriptionVi: 'Quần thể di tích trường đại học đầu tiên của Việt Nam, kiến trúc gỗ truyền thống rợp bóng cây.', descriptionEn: 'Vietnam’s first national university complex with classical pavilions and tranquil courtyards.', bestTimeVi: 'Ban ngày khi tạnh ráo', bestTimeEn: 'Daytime in dry weather' },
      { name: 'Hoàng Thành Thăng Long', nameEn: 'Imperial Citadel of Thang Long', area: 'Quận Ba Đình', type: 'culture', descriptionVi: 'Di sản văn hóa thế giới UNESCO lưu giữ dấu ấn lịch sử hơn 1.000 năm.', descriptionEn: 'UNESCO World Heritage site preserving over a millennium of royal history.', bestTimeVi: '08:00 - 16:30', bestTimeEn: '08:00 - 16:30' },
      { name: 'Bảo tàng Dân tộc học Việt Nam', nameEn: 'Vietnam Museum of Ethnology', area: 'Quận Cầu Giấy', type: 'indoor', descriptionVi: 'Không gian trưng bày trong nhà và ngoài trời đặc sắc về 54 dân tộc Việt Nam, lý tưởng cả ngày mưa.', descriptionEn: 'Rich indoor and outdoor exhibits of 54 ethnic groups, ideal even in rainy hours.', bestTimeVi: 'Cả ngày (trừ Thứ 2)', bestTimeEn: 'All day (closed Mondays)' }
    ],
    souvenirShops: [
      { name: 'Phố Hàng Gai & Lụa Vạn Phúc', specialtyVi: 'Lụa tơ tằm Hà Đông, khăn choàng, tranh thêu tay', specialtyEn: 'Ha Dong silk, scarves, hand embroidery', address: 'Phố Hàng Gai, Hoàn Kiếm', hours: '08:30 - 21:30' },
      { name: 'Chợ Đồng Xuân', specialtyVi: 'Ô mai Hàng Đường, trà sen Tây Hồ, đồ thủ công mỹ nghệ', specialtyEn: 'Candied fruits, West Lake lotus tea, handicrafts', address: 'Phường Đồng Xuân, Hoàn Kiếm', hours: '06:00 - 18:00' },
      { name: 'Làng Gốm Bát Tràng (Không gian trưng bày)', specialtyVi: 'Gốm sứ men rạn, ấm chén thủ công, quà tặng gốm', specialtyEn: 'Crackle glaze ceramics, artisanal tea sets', address: 'Bát Tràng, Gia Lâm / Phố cổ', hours: '08:00 - 19:00' }
    ],
    diningSpots: [
      { name: 'Phở Thìn 13 Lò Đúc / Phở Bát Đàn', dishVi: 'Phở bò tái lăn truyền thống Hà Nội', dishEn: 'Traditional Hanoi beef pho', address: 'Lò Đúc / Bát Đàn, Hoàn Kiếm', priceRange: '60.000 - 95.000 đ' },
      { name: 'Bún Chả Hương Liên', dishVi: 'Bún chả nướng than hoa & nem cua bể', dishEn: 'Charcoal-grilled pork bun cha & crab spring rolls', address: '24 Lê Văn Hưu, Hai Bà Trưng', priceRange: '65.000 - 110.000 đ' },
      { name: 'Chả Cá Lã Vọng (Đường Thành)', dishVi: 'Chả cá lăng nướng nghệ ăn kèm mắm tôm, thì là', dishEn: 'Turmeric grilled fish with dill & vermicelli', address: '107 Nguyễn Trường Tộ / Đường Thành', priceRange: '180.000 - 280.000 đ' }
    ],
    hotels: [
      { name: 'Sofitel Legend Metropole Hanoi', stars: 5, area: 'Quận Hoàn Kiếm', priceRange: '6.500.000 - 11.000.000 đ/đêm', highlightVi: 'Kiến trúc Pháp cổ điển ngay gần Nhà hát Lớn', highlightEn: 'Historic French colonial luxury near Opera House' },
      { name: 'Lotte Hotel Hanoi', stars: 5, area: 'Quận Ba Đình', priceRange: '3.500.000 - 5.800.000 đ/đêm', highlightVi: 'Đài quan sát toàn cảnh thành phố trên cao', highlightEn: 'Panoramic skyline views and sky observation deck' },
      { name: 'La Siesta Classic Mã Mây', stars: 4, area: 'Phố Cổ Hoàn Kiếm', priceRange: '1.800.000 - 3.000.000 đ/đêm', highlightVi: 'Boutique tinh tế trung tâm phố cổ, thuận tiện đi bộ', highlightEn: 'Refined boutique stay in the Old Quarter' }
    ]
  },

  hochiminh: {
    provinceId: 'hochiminh',
    isCoastal: true,
    seaAreaVi: 'Vùng biển Cần Giờ & Vũng Tàu',
    seaAreaEn: 'Can Gio & Vung Tau Coastal Waters',
    baseAqi: 74,
    roads: [
      { roadName: 'Đường Điện Biên Phủ - Hàng Xanh', segment: 'Quận 1 → Bình Thạnh', segmentEn: 'District 1 → Binh Thanh', baseCongestion: 74, maxSpeed: 50 },
      { roadName: 'Đường Cộng Hòa - Trường Chinh', segment: 'Tân Bình → Cửa ngõ Tây Bắc', segmentEn: 'Tan Binh → Northwest Gateway', baseCongestion: 78, maxSpeed: 50 },
      { roadName: 'Xa lộ Hà Nội (Võ Nguyên Giáp)', segment: 'Cầu Sài Gòn → TP. Thủ Đức', segmentEn: 'Saigon Bridge → Thu Duc City', baseCongestion: 66, maxSpeed: 80 },
      { roadName: 'Đại lộ Nguyễn Văn Linh', segment: 'Quận 7 → Bình Chánh', segmentEn: 'District 7 → Binh Chanh', baseCongestion: 52, maxSpeed: 80 },
      { roadName: 'Đường Nguyễn Huệ - Lê Lợi', segment: 'Trung tâm Quận 1', segmentEn: 'District 1 Downtown', baseCongestion: 55, maxSpeed: 40 }
    ],
    touristSpots: [
      { name: 'Dinh Độc Lập (Hội trường Thống Nhất)', nameEn: 'Independence Palace', area: 'Quận 1', type: 'indoor', descriptionVi: 'Công trình kiến trúc lịch sử nổi tiếng với khuôn viên cây xanh và khu trưng bày trong nhà.', descriptionEn: 'Iconic historical landmark with preserved mid-century architecture and indoor halls.', bestTimeVi: '08:00 - 16:00', bestTimeEn: '08:00 - 16:00' },
      { name: 'Bưu điện Trung tâm & Nhà thờ Đức Bà', nameEn: 'Central Post Office & Notre Dame Cathedral', area: 'Quận 1', type: 'culture', descriptionVi: 'Biểu tượng kiến trúc di sản giữa lòng Sài Gòn nhộn nhịp.', descriptionEn: 'Classic heritage architecture in the heart of Ho Chi Minh City.', bestTimeVi: 'Buổi sáng 07:30 - 10:30', bestTimeEn: 'Morning 07:30 - 10:30' },
      { name: 'Phố đi bộ Nguyễn Huệ & Bến Bạch Đằng', nameEn: 'Nguyen Hue Walking Street & Bach Dang Wharf', area: 'Quận 1', type: 'nature', descriptionVi: 'Không gian dạo mát ven sông Sài Gòn, ngắm cảnh thành phố về đêm.', descriptionEn: 'Vibrant riverside promenade ideal for evening strolls and skyline views.', bestTimeVi: '17:30 - 22:00', bestTimeEn: '17:30 - 22:00' },
      { name: 'Khu dự trữ sinh quyển Rừng ngập mặn Cần Giờ', nameEn: 'Can Gio Mangrove Biosphere Reserve', area: 'Huyện Cần Giờ', type: 'nature', descriptionVi: 'Lá phổi xanh ven biển của TP.HCM với Đảo Khỉ và rừng đước nguyên sinh.', descriptionEn: 'Coastal mangrove ecosystem with Monkey Island and tidal waterways.', bestTimeVi: 'Sáng đến đầu giờ chiều', bestTimeEn: 'Morning to early afternoon' }
    ],
    souvenirShops: [
      { name: 'Chợ Bến Thành', specialtyVi: 'Cà phê rang xay, áo dài, bánh kẹo dừa, đồ thủ công', specialtyEn: 'Roasted coffee, ao dai, coconut candies, handicrafts', address: 'Đường Lê Lợi, Quận 1', hours: '06:00 - 19:00' },
      { name: 'Đường Sách Nguyễn Văn Bình & Craft Link', specialtyVi: 'Sách, bưu thiếp nghệ thuật, quà lưu niệm thiết kế Sài Gòn', specialtyEn: 'Books, art postcards, Saigon design souvenirs', address: 'Đường Nguyễn Văn Bình, Quận 1', hours: '08:00 - 21:00' },
      { name: 'Saigon Kitsch', specialtyVi: 'Đồ lưu niệm phong cách retro Việt Nam, túi vải, cốc sứ', specialtyEn: 'Retro Vietnamese pop-art souvenirs, tote bags, ceramics', address: '43 Tôn Thất Thiệp, Quận 1', hours: '09:00 - 21:00' }
    ],
    diningSpots: [
      { name: 'Cơm Tấm Ba Ghiền', dishVi: 'Cơm tấm sườn nướng cỡ lớn nổi tiếng Sài Gòn', dishEn: 'Famous Saigon charcoal-grilled pork chop broken rice', address: '84 Đặng Văn Ngữ, Phú Nhuận', priceRange: '75.000 - 125.000 đ' },
      { name: 'Bánh Mì Huỳnh Hoa', dishVi: 'Bánh mì chả nguội đặc biệt Sài Gòn', dishEn: 'Signature Saigon loaded cold-cut banh mi', address: '26 Lê Thị Riêng, Quận 1', priceRange: '65.000 - 75.000 đ' },
      { name: 'Cục Gạch Quán', dishVi: 'Ẩm thực cơm nhà Việt truyền thống trong biệt thự cổ', dishEn: 'Traditional home-style Vietnamese cuisine in a heritage villa', address: '10 Đặng Tất, Quận 1', priceRange: '220.000 - 400.000 đ' }
    ],
    hotels: [
      { name: 'Park Hyatt Saigon', stars: 5, area: 'Quận 1 (Công trường Lam Sơn)', priceRange: '6.800.000 - 10.500.000 đ/đêm', highlightVi: 'Sang trọng cổ điển ngay cạnh Nhà hát Thành phố', highlightEn: 'Colonial elegance steps from the Saigon Opera House' },
      { name: 'Hotel Nikko Saigon', stars: 5, area: 'Quận 1 (Nguyễn Văn Cừ)', priceRange: '3.200.000 - 5.200.000 đ/đêm', highlightVi: 'Phòng rộng rãi chuẩn Nhật, buffet hải sản nổi tiếng', highlightEn: 'Spacious Japanese hospitality and renowned dining' },
      { name: 'Liberty Central Saigon Riverside', stars: 4, area: 'Quận 1 (Tôn Đức Thắng)', priceRange: '2.100.000 - 3.400.000 đ/đêm', highlightVi: 'Hồ bơi tầng thượng nhìn thẳng ra sông Sài Gòn', highlightEn: 'Rooftop pool overlooking the Saigon River' }
    ]
  },

  danang: {
    provinceId: 'danang',
    isCoastal: true,
    seaAreaVi: 'Vịnh Đà Nẵng & Biển Sơn Trà - Mỹ Khê',
    seaAreaEn: 'Da Nang Bay & My Khe - Son Tra Waters',
    baseAqi: 36,
    roads: [
      { roadName: 'Cầu Rồng & Đường Võ Văn Kiệt', segment: 'Bờ Tây sông Hàn → Biển Mỹ Khê', segmentEn: 'Han River → My Khe Beach', baseCongestion: 48, maxSpeed: 60 },
      { roadName: 'Đường Nguyễn Văn Linh', segment: 'Sân bay Đà Nẵng → Cầu Rồng', segmentEn: 'Da Nang Airport → Dragon Bridge', baseCongestion: 56, maxSpeed: 50 },
      { roadName: 'Đường Võ Nguyên Giáp (Ven biển)', segment: 'Sơn Trà → Ngũ Hành Sơn', segmentEn: 'Son Tra → Ngu Hanh Son', baseCongestion: 32, maxSpeed: 70 },
      { roadName: 'Đường Điện Biên Phủ - Ngã ba Huế', segment: 'Thanh Khê → Liên Chiểu', segmentEn: 'Thanh Khe → Lien Chieu', baseCongestion: 60, maxSpeed: 60 },
      { roadName: 'Đường Bạch Đằng', segment: 'Ven sông Hàn (Hải Châu)', segmentEn: 'Han Riverfront (Hai Chau)', baseCongestion: 42, maxSpeed: 40 }
    ],
    touristSpots: [
      { name: 'Bán đảo Sơn Trà & Chùa Linh Ứng', nameEn: 'Son Tra Peninsula & Linh Ung Pagoda', area: 'Quận Sơn Trà', type: 'nature', descriptionVi: 'Cung đường ven biển tuyệt đẹp ngắm toàn cảnh vịnh Đà Nẵng và tượng Phật Bà 67m.', descriptionEn: 'Scenic coastal peninsula with panoramic bay views and the 67m Lady Buddha statue.', bestTimeVi: 'Sáng 07:00 - 10:00 hoặc chiều 15:30 - 17:30', bestTimeEn: 'Morning or late afternoon' },
      { name: 'Bãi biển Mỹ Khê', nameEn: 'My Khe Beach', area: 'Quận Sơn Trà / Ngũ Hành Sơn', type: 'beach', descriptionVi: 'Bãi biển cát trắng mịn, thích hợp tắm biển và thể thao nước khi sóng êm.', descriptionEn: 'Fine white-sand beach ideal for swimming and water sports when seas are calm.', bestTimeVi: '05:30 - 08:30 & 16:00 - 18:00', bestTimeEn: 'Early morning & late afternoon' },
      { name: 'Danh thắng Ngũ Hành Sơn', nameEn: 'Marble Mountains', area: 'Quận Ngũ Hành Sơn', type: 'culture', descriptionVi: 'Quần thể 5 ngọn núi đá vôi cùng hệ thống hang động, chùa cổ linh thiêng.', descriptionEn: 'Cluster of five limestone peaks with caves, stone carvings, and ancient pagodas.', bestTimeVi: 'Buổi sáng mát mẻ', bestTimeEn: 'Cool morning hours' },
      { name: 'Bảo tàng Điêu khắc Chăm', nameEn: 'Museum of Cham Sculpture', area: 'Quận Hải Châu', type: 'indoor', descriptionVi: 'Nơi lưu giữ bộ sưu tập cổ vật Champa lớn nhất Việt Nam, phù hợp mọi điều kiện thời tiết.', descriptionEn: 'Largest collection of Cham artifacts in Vietnam, great in any weather.', bestTimeVi: '07:00 - 17:00', bestTimeEn: '07:00 - 17:00' }
    ],
    souvenirShops: [
      { name: 'Chợ Hàn Đà Nẵng', specialtyVi: 'Chả bò Đà Nẵng, mực rim me, bánh khô mè, đồ lưu niệm', specialtyEn: 'Da Nang beef sausage, tamarind squid, sesame crackers', address: '119 Trần Phú, Hải Châu', hours: '06:00 - 19:00' },
      { name: 'Làng Đá Mỹ Nghệ Non Nước', specialtyVi: 'Tác phẩm điêu khắc đá cẩm thạch tinh xảo', specialtyEn: 'Hand-carved marble sculptures and souvenirs', address: 'Huyền Trân Công Chúa, Ngũ Hành Sơn', hours: '07:30 - 18:00' },
      { name: 'Siêu thị Đặc sản Miền Trung Thiên Phú', specialtyVi: 'Tré Bà Đệ, nước mắm Nam Ô, hải sản khô đóng gói chuẩn du lịch', specialtyEn: 'Nam O fish sauce, Tre fermented pork, packaged dry seafood', address: '274 Nguyễn Tri Phương, Thanh Khê', hours: '07:00 - 22:00' }
    ],
    diningSpots: [
      { name: 'Mì Quảng Bà Mua', dishVi: 'Mì Quảng ếch, mì Quảng gà tôm thịt chuẩn vị Quảng', dishEn: 'Authentic Quang-style noodles with frog, chicken, or shrimp', address: '19 Trần Bình Trọng, Hải Châu', priceRange: '45.000 - 80.000 đ' },
      { name: 'Bánh Tráng Cuốn Thịt Heo Trần', dishVi: 'Thịt heo hai đầu da cuốn bánh tráng chấm mắm nêm', dishEn: 'Steamed pork rice-paper rolls with fermented anchovy sauce', address: '4 Lê Duẩn, Hải Châu', priceRange: '90.000 - 160.000 đ' },
      { name: 'Hải Sản Bé Mặn', dishVi: 'Hải sản tươi sống biển Đà Nẵng chế biến tại chỗ', dishEn: 'Fresh local seafood cooked to order along the coast', address: 'Lô 8 Võ Nguyên Giáp, Sơn Trà', priceRange: '250.000 - 550.000 đ' }
    ],
    hotels: [
      { name: 'InterContinental Danang Sun Peninsula Resort', stars: 5, area: 'Bán đảo Sơn Trà', priceRange: '8.500.000 - 16.000.000 đ/đêm', highlightVi: 'Khu nghỉ dưỡng đẳng cấp thế giới ẩn mình giữa rừng và vịnh biển riêng', highlightEn: 'World-renowned hillside resort overlooking a private bay' },
      { name: 'Novotel Danang Premier Han River', stars: 5, area: 'Quận Hải Châu', priceRange: '2.600.000 - 4.200.000 đ/đêm', highlightVi: 'Trung tâm thành phố, tầm nhìn trực diện sông Hàn và Cầu Rồng', highlightEn: 'Riverfront tower in downtown with Han River panoramas' },
      { name: 'Sala Danang Beach Hotel', stars: 4, area: 'Ven biển Mỹ Khê (Sơn Trà)', priceRange: '1.600.000 - 2.800.000 đ/đêm', highlightVi: 'Hồ bơi vô cực hướng biển Mỹ Khê, chỉ vài bước ra bãi tắm', highlightEn: 'Infinity pool facing My Khe Beach, steps from the sand' }
    ]
  },

  thuathienhue: {
    provinceId: 'thuathienhue',
    isCoastal: true,
    seaAreaVi: 'Vùng biển Thuận An - Lăng Cô',
    seaAreaEn: 'Thuan An - Lang Co Coastal Waters',
    baseAqi: 32,
    roads: [
      { roadName: 'Đường Lê Lợi & Cầu Trường Tiền', segment: 'Bờ Nam → Bờ Bắc Sông Hương', segmentEn: 'South Bank → North Bank Perfume River', baseCongestion: 44, maxSpeed: 45 },
      { roadName: 'Đường Hùng Vương - Bến Nghé', segment: 'Trung tâm TP. Huế', segmentEn: 'Hue City Center', baseCongestion: 50, maxSpeed: 45 },
      { roadName: 'Quốc lộ 1A (Đoạn Phú Bài - Phú Lộc)', segment: 'Hương Thủy → Đèo Hải Vân', segmentEn: 'Huong Thuy → Hai Van Pass', baseCongestion: 38, maxSpeed: 70 },
      { roadName: 'Đường Lê Duẩn (Kinh thành)', segment: 'Cửa Thượng Tứ → Kim Long', segmentEn: 'Citadel Gate → Kim Long', baseCongestion: 40, maxSpeed: 45 }
    ],
    touristSpots: [
      { name: 'Đại Nội Huế (Hoàng Thành)', nameEn: 'Hue Imperial City', area: 'TP. Huế', type: 'culture', descriptionVi: 'Quần thể cung điện triều Nguyễn bên bờ Bắc sông Hương.', descriptionEn: 'Nguyen Dynasty imperial citadel along the northern bank of the Perfume River.', bestTimeVi: '07:30 - 11:00 hoặc 14:30 - 17:00', bestTimeEn: 'Morning or mid-afternoon' },
      { name: 'Chùa Thiên Mụ', nameEn: 'Thien Mu Pagoda', area: 'Đồi Hà Khê, TP. Huế', type: 'culture', descriptionVi: 'Ngôi cổ tự biểu tượng của cố đô Huế với tháp Phước Duyên 7 tầng.', descriptionEn: 'Historic 7-story riverside pagoda overlooking the Perfume River.', bestTimeVi: 'Sáng sớm hoặc hoàng hôn', bestTimeEn: 'Sunrise or sunset' },
      { name: 'Lăng Tự Đức & Lăng Khải Định', nameEn: 'Royal Tombs of Tu Duc & Khai Dinh', area: 'Thủy Xuân / Thủy Bằng', type: 'culture', descriptionVi: 'Kiệt tác kiến trúc lăng tẩm hài hòa giữa đồi thông và nghệ thuật khảm sành sứ.', descriptionEn: 'Architectural royal tombs nestled in pine hills with intricate mosaic work.', bestTimeVi: '08:00 - 16:30', bestTimeEn: '08:00 - 16:30' },
      { name: 'Bảo tàng Cổ vật Cung đình Huế', nameEn: 'Museum of Royal Antiquities', area: '3 Lê Trực, TP. Huế', type: 'indoor', descriptionVi: 'Không gian trưng bày trong nhà với hàng trăm bảo vật triều Nguyễn.', descriptionEn: 'Indoor royal palace museum preserving Nguyen Dynasty treasures.', bestTimeVi: 'Cả ngày', bestTimeEn: 'All day' }
    ],
    souvenirShops: [
      { name: 'Chợ Đông Ba', specialtyVi: 'Nón lá bài thơ, mè xửng Thiên Hương, tôm chua Huế, trà cung đình', specialtyEn: 'Conical poem hats, sesame candy, fermented shrimp, royal tea', address: '2 Trần Hưng Đạo, TP. Huế', hours: '06:00 - 19:00' },
      { name: 'Làng Hương Thủy Xuân', specialtyVi: 'Hương trầm ngũ sắc, nón lá, quà lưu niệm thủ công', specialtyEn: 'Traditional colorful incense sticks and handmade crafts', address: 'Đường Huyền Trân Công Chúa, TP. Huế', hours: '07:30 - 18:00' },
      { name: 'Cửa hàng Trà Cung Đình Đức Phượng', specialtyVi: 'Trà thảo mộc cung đình Huế đóng hộp quà', specialtyEn: 'Imperial herbal tea gift boxes', address: '24 Nguyễn Huệ, TP. Huế', hours: '07:30 - 21:00' }
    ],
    diningSpots: [
      { name: 'Bún Bò Huế Bà Tuyết / Mệ Kéo', dishVi: 'Bún bò Huế chuẩn vị cay nồng đậm đà mắm ruốc', dishEn: 'Authentic spicy Hue beef noodle soup', address: '47 Nguyễn Công Trứ / Bạch Đằng', priceRange: '40.000 - 65.000 đ' },
      { name: 'Quán Hạnh (Phó Đức Chính)', dishVi: 'Bánh bèo, bánh nậm, bánh lọc, bánh khoái cố đô', dishEn: 'Hue traditional rice cakes & crispy pancakes', address: '11 Phó Đức Chính, TP. Huế', priceRange: '50.000 - 100.000 đ' },
      { name: 'Cơm Hến Hoa Đông', dishVi: 'Cơm hến & bún hến Cồn Hến trứ danh', dishEn: 'Signature Hue baby clam rice & noodles', address: '64 Kiệt 7 Ưng Bình, Vỹ Dạ', priceRange: '20.000 - 35.000 đ' }
    ],
    hotels: [
      { name: 'Azerai La Residence Hue', stars: 5, area: '5 Lê Lợi (Ven sông Hương)', priceRange: '5.500.000 - 8.500.000 đ/đêm', highlightVi: 'Dinh thự Art Deco lịch sử bên bờ sông Hương thơ mộng', highlightEn: 'Historic Art Deco mansion on the Perfume Riverfront' },
      { name: 'Silk Path Grand Hue Hotel', stars: 5, area: '2 Lê Lợi, TP. Huế', priceRange: '2.200.000 - 3.800.000 đ/đêm', highlightVi: 'Phong cách Đông Dương tinh tế giữa trung tâm thành phố', highlightEn: 'Indochine-inspired luxury in central Hue' },
      { name: 'Eldora Hotel Hue', stars: 4, area: '60 Bến Nghé, TP. Huế', priceRange: '1.300.000 - 2.200.000 đ/đêm', highlightVi: 'Vị trí trung tâm thuận lợi tham quan phố đi bộ & Đại Nội', highlightEn: 'Central location near walking street and Imperial City' }
    ]
  },

  khanhhoa: {
    provinceId: 'khanhhoa',
    isCoastal: true,
    seaAreaVi: 'Vịnh Nha Trang & Vịnh Cam Ranh',
    seaAreaEn: 'Nha Trang Bay & Cam Ranh Bay',
    baseAqi: 30,
    roads: [
      { roadName: 'Đường Trần Phú (Ven biển)', segment: 'Cầu Trần Phú → Cảng Cầu Đá', segmentEn: 'Tran Phu Bridge → Cau Da Port', baseCongestion: 48, maxSpeed: 50 },
      { roadName: 'Đường Thái Nguyên - Lê Thánh Tôn', segment: 'Ga Nha Trang → Biển', segmentEn: 'Nha Trang Station → Beachfront', baseCongestion: 54, maxSpeed: 45 },
      { roadName: 'Đại lộ Nguyễn Tất Thành', segment: 'TP. Nha Trang → Sân bay Cam Ranh', segmentEn: 'Nha Trang → Cam Ranh Airport', baseCongestion: 28, maxSpeed: 80 },
      { roadName: 'Đường Phạm Văn Đồng', segment: 'Cầu Trần Phú → Hòn Chồng', segmentEn: 'Tran Phu Bridge → Hon Chong', baseCongestion: 34, maxSpeed: 60 }
    ],
    touristSpots: [
      { name: 'Tháp Bà Ponagar', nameEn: 'Po Nagar Cham Towers', area: 'Phường Vĩnh Phước, Nha Trang', type: 'culture', descriptionVi: 'Quần thể đền tháp Champa cổ kính bên cửa sông Cái.', descriptionEn: 'Ancient Cham temple complex overlooking the Cai River mouth.', bestTimeVi: '07:30 - 10:30 hoặc 15:30 - 17:30', bestTimeEn: 'Morning or late afternoon' },
      { name: 'VinWonders & Đảo Hòn Tre', nameEn: 'VinWonders & Hon Tre Island', area: 'Vịnh Nha Trang', type: 'beach', descriptionVi: 'Quần thể vui chơi giải trí biển đảo và thủy cung lớn.', descriptionEn: 'Island resort theme park, cable car, and ocean aquarium.', bestTimeVi: '09:00 - 18:00', bestTimeEn: '09:00 - 18:00' },
      { name: 'Viện Hải dương học Nha Trang', nameEn: 'National Oceanographic Museum', area: '01 Cầu Đá, Nha Trang', type: 'indoor', descriptionVi: 'Khám phá hơn 20.000 mẫu vật sinh vật biển trong nhà, phù hợp cả ngày nắng gắt hoặc mưa.', descriptionEn: 'Indoor marine museum with 20,000+ specimens, great in any weather.', bestTimeVi: '08:00 - 16:30', bestTimeEn: '08:00 - 16:30' }
    ],
    souvenirShops: [
      { name: 'Chợ Đầm Nha Trang', specialtyVi: 'Yến sào Khánh Hòa, mực một nắng, bánh xoài Cam Ranh', specialtyEn: 'Khanh Hoa bird’s nest, sun-dried squid, mango rice paper', address: 'Phan Bội Châu, Xương Huân', hours: '05:30 - 18:30' },
      { name: 'Showroom Yến Sào Khánh Hòa', specialtyVi: 'Yến sào nguyên chất & nước yến đóng hộp', specialtyEn: 'Authentic Salanganes bird’s nest products', address: '248 Thống Nhất, Nha Trang', hours: '07:30 - 21:00' }
    ],
    diningSpots: [
      { name: 'Nem Nướng Đặng Văn Quyên', dishVi: 'Nem nướng Ninh Hòa cuốn bánh tráng giòn chấm tương béo', dishEn: 'Ninh Hoa grilled pork skewers with crispy rice paper', address: '16A Lãn Ông, Nha Trang', priceRange: '60.000 - 110.000 đ' },
      { name: 'Bún Cá Nguyên Loan', dishVi: 'Bún chả cá sứa Nha Trang nước dùng thanh ngọt', dishEn: 'Nha Trang jellyfish & fish cake noodle soup', address: '123 Ngô Gia Tự, Nha Trang', priceRange: '40.000 - 65.000 đ' },
      { name: 'Hải Sản Thanh Sương', dishVi: 'Tôm hùm Bình Ba, ốc hương, cá mú hấp xì dầu', dishEn: 'Fresh Binh Ba lobster & coastal seafood', address: '15 Trần Phú, Vĩnh Nguyên', priceRange: '200.000 - 500.000 đ' }
    ],
    hotels: [
      { name: 'InterContinental Nha Trang', stars: 5, area: '32-34 Trần Phú', priceRange: '3.600.000 - 6.000.000 đ/đêm', highlightVi: 'Mặt tiền đường Trần Phú hướng thẳng vịnh Nha Trang', highlightEn: 'Oceanfront luxury right along Tran Phu promenade' },
      { name: 'Sheraton Nha Trang Hotel & Spa', stars: 5, area: '26-28 Trần Phú', priceRange: '3.100.000 - 5.200.000 đ/đêm', highlightVi: 'Hồ bơi tràn bờ ngắm vịnh biển tuyệt đẹp', highlightEn: 'Infinity pool overlooking Nha Trang Bay' },
      { name: 'Novotel Nha Trang', stars: 4, area: '50 Trần Phú', priceRange: '1.800.000 - 2.900.000 đ/đêm', highlightVi: 'Ban công hướng biển toàn bộ phòng nghỉ', highlightEn: 'Every room features a private ocean-view balcony' }
    ]
  },

  lamdong: {
    provinceId: 'lamdong',
    isCoastal: true,
    seaAreaVi: 'Vùng biển Mũi Né - Phan Thiết - Đảo Phú Quý',
    seaAreaEn: 'Mui Ne - Phan Thiet - Phu Quy Island Waters',
    baseAqi: 24,
    roads: [
      { roadName: 'Đường Trần Phú - Hồ Xuân Hương', segment: 'Trung tâm TP. Đà Lạt', segmentEn: 'Central Da Lat around Xuan Huong Lake', baseCongestion: 54, maxSpeed: 40 },
      { roadName: 'Đèo Prenn (QL20)', segment: 'Chân đèo → Trung tâm Đà Lạt', segmentEn: 'Prenn Foot → Da Lat Center', baseCongestion: 45, maxSpeed: 60 },
      { roadName: 'Đường Phan Đình Phùng - 3 Tháng 2', segment: 'Chợ Đà Lạt → Ngã năm Đại học', segmentEn: 'Da Lat Market → University Circle', baseCongestion: 62, maxSpeed: 40 },
      { roadName: 'Đèo Bảo Lộc (QL20)', segment: 'Madagui → TP. Bảo Lộc', segmentEn: 'Madagui → Bao Loc City', baseCongestion: 48, maxSpeed: 50 }
    ],
    touristSpots: [
      { name: 'Hồ Xuân Hương & Quảng trường Lâm Viên', nameEn: 'Xuan Huong Lake & Lam Vien Square', area: 'Trung tâm Đà Lạt', type: 'nature', descriptionVi: 'Trái tim cao nguyên mát lành với hoa dã quỳ, thông xanh và nụ hoa Atiso biểu tượng.', descriptionEn: 'Iconic lakeside park surrounded by pine trees and highland blooms.', bestTimeVi: '06:30 - 09:30 hoặc 16:00 - 19:00', bestTimeEn: 'Morning or dusk' },
      { name: 'Đỉnh Langbiang', nameEn: 'Langbiang Peak', area: 'Lạc Dương, Đà Lạt', type: 'nature', descriptionVi: 'Nóc nhà cao nguyên Lâm Viên, săn mây sáng sớm khi trời quang.', descriptionEn: 'Highland summit famous for morning cloud hunting in clear weather.', bestTimeVi: '06:00 - 11:00', bestTimeEn: '06:00 - 11:00' },
      { name: 'Dinh III Bảo Đại & Ga Đà Lạt', nameEn: 'Bao Dai Palace III & Da Lat Railway Station', area: 'TP. Đà Lạt', type: 'indoor', descriptionVi: 'Kiến trúc biệt thự Pháp và nhà ga cổ kính đẹp nhất Đông Dương, thuận tiện tham quan ngày mưa.', descriptionEn: 'Historic Art Deco palace and heritage railway station, suitable in rainy weather.', bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00' }
    ],
    souvenirShops: [
      { name: 'Chợ Đêm Đà Lạt & L’angfarm Store', specialtyVi: 'Trà atiso, mứt dâu tây, hồng treo gió, áo len Đà Lạt', specialtyEn: 'Artichoke tea, strawberry preserves, air-dried persimmons, knitwear', address: 'Nguyễn Thị Minh Khai, Đà Lạt', hours: '08:00 - 22:30' },
      { name: 'Cà Phê Cầu Đất & Trà Ô Long Bảo Lộc', specialtyVi: 'Cà phê Arabica Cầu Đất, trà Ô Long cao nguyên', specialtyEn: 'Cau Dat Arabica coffee, Bao Loc Oolong tea', address: 'Khu Hòa Bình, Đà Lạt', hours: '07:30 - 21:00' }
    ],
    diningSpots: [
      { name: 'Lẩu Gà Lá É Tao Ngộ', dishVi: 'Lẩu gà lá é thơm nồng ấm áp giữa tiết trời se lạnh', dishEn: 'Hotpot with chicken and highland basil leaves', address: 'Số 5 đường 3 Tháng 4, Đà Lạt', priceRange: '200.000 - 350.000 đ/nồi' },
      { name: 'Bánh Ướt Lòng Gà Trang', dishVi: 'Bánh ướt nóng ăn kèm thịt gà xé phay & nước mắm chua ngọt', dishEn: 'Steamed rice sheets with shredded chicken', address: '15F Tăng Bạt Hổ, Đà Lạt', priceRange: '45.000 - 70.000 đ' },
      { name: 'Bánh Căn Nhà Chung', dishVi: 'Bánh căn nướng giòn nhân trứng cút, hải sản chấm xíu mại', dishEn: 'Mini clay-pot pancakes with pork meatball dip', address: '1 Nhà Chung, Đà Lạt', priceRange: '40.000 - 75.000 đ' }
    ],
    hotels: [
      { name: 'Ana Mandara Villas Dalat Resort & Spa', stars: 5, area: 'Đường Lê Lai, Đà Lạt', priceRange: '3.800.000 - 6.200.000 đ/đêm', highlightVi: 'Quần thể 17 biệt thự Pháp cổ giữa rừng thông tĩnh lặng', highlightEn: 'Restored French colonial villas nestled in pine forest' },
      { name: 'Dalat Palace Heritage Hotel', stars: 5, area: '2 Trần Phú, Đà Lạt', priceRange: '4.500.000 - 7.500.000 đ/đêm', highlightVi: 'Khách sạn di sản 100 năm tuổi nhìn ra Hồ Xuân Hương', highlightEn: 'Century-old heritage hotel overlooking Xuan Huong Lake' },
      { name: 'Terracotta Hotel & Resort Dalat', stars: 4, area: 'Hồ Tuyền Lâm', priceRange: '1.600.000 - 2.600.000 đ/đêm', highlightVi: 'Bao quanh bởi rừng thông và mặt hồ Tuyền Lâm yên bình', highlightEn: 'Serene pine-forested retreat beside Tuyen Lam Lake' }
    ]
  },

  cantho: {
    provinceId: 'cantho',
    isCoastal: false,
    seaAreaVi: 'Đồng bằng sông Hậu (tham khảo biển Trần Đề - Sóc Trăng)',
    seaAreaEn: 'Mekong Inland (nearest coast: Tran De Estuary)',
    baseAqi: 42,
    roads: [
      { roadName: 'Đường 30 Tháng 4 - Đại lộ Hòa Bình', segment: 'Quận Ninh Kiều', segmentEn: 'Ninh Kieu District Center', baseCongestion: 58, maxSpeed: 45 },
      { roadName: 'Đường 3 Tháng 2', segment: 'Đại học Cần Thơ → Cầu Đầu Sấu', segmentEn: 'Can Tho Univ. → Dau Sau Bridge', baseCongestion: 54, maxSpeed: 50 },
      { roadName: 'Cầu Cần Thơ (QL1A)', segment: 'Vĩnh Long → Cái Răng', segmentEn: 'Vinh Long → Cai Rang', baseCongestion: 36, maxSpeed: 80 },
      { roadName: 'Đường Nguyễn Văn Cừ nối dài', segment: 'Ninh Kiều → Bình Thủy', segmentEn: 'Ninh Kieu → Binh Thuy', baseCongestion: 45, maxSpeed: 60 }
    ],
    touristSpots: [
      { name: 'Chợ nổi Cái Răng', nameEn: 'Cai Rang Floating Market', area: 'Quận Cái Răng', type: 'nature', descriptionVi: 'Nét văn hóa sông nước đặc trưng bậc nhất Đồng bằng sông Cửu Long.', descriptionEn: 'Iconic Mekong Delta floating market vibrant at dawn.', bestTimeVi: '05:30 - 08:00 sáng', bestTimeEn: '05:30 - 08:00 AM' },
      { name: 'Bến Ninh Kiều & Cầu Đi Bộ', nameEn: 'Ninh Kieu Wharf & Pedestrian Bridge', area: 'Quận Ninh Kiều', type: 'nature', descriptionVi: 'Điểm ngắm sông Hậu thơ mộng và du thuyền ẩm thực buổi tối.', descriptionEn: 'Scenic Hau River promenade and evening dining cruises.', bestTimeVi: '17:00 - 22:00', bestTimeEn: '17:00 - 22:00' },
      { name: 'Nhà Cổ Bình Thủy', nameEn: 'Binh Thuy Ancient House', area: 'Quận Bình Thủy', type: 'indoor', descriptionVi: 'Ngôi nhà cổ hơn 150 năm tuổi giao thoa kiến trúc Đông - Tây, phù hợp mọi thời tiết.', descriptionEn: '150-year-old heritage house blending East-West architecture.', bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00' }
    ],
    souvenirShops: [
      { name: 'Chợ Cổ Cần Thơ (Hai Bà Trưng)', specialtyVi: 'Bánh tét lá cẩm, khô cá lóc, đồ thủ công lục bình', specialtyEn: 'Purple sticky rice cakes, dried snakehead fish, water hyacinth crafts', address: 'Hai Bà Trưng, Ninh Kiều', hours: '06:00 - 20:00' },
      { name: 'Lò Hủ Tiếu Sáu Hoài', specialtyVi: 'Hủ tiếu sợi thủ công & pizza hủ tiếu đóng gói', specialtyEn: 'Handmade rice noodles and regional snacks', address: '476/14 Lộ Vòng Cung, An Bình', hours: '07:00 - 17:00' }
    ],
    diningSpots: [
      { name: 'Lẩu Mắm Dạ Lý', dishVi: 'Lẩu mắm miền Tây với hơn 30 loại rau đồng đặc trưng', dishEn: 'Mekong fermented fish hotpot with 30+ wild herbs', address: '89 Đường 3/2, Ninh Kiều', priceRange: '250.000 - 450.000 đ' },
      { name: 'Bánh Cống Cô Út', dishVi: 'Bánh cống tôm đậu xanh chiên giòn ăn kèm rau sống', dishEn: 'Crispy shrimp & mung bean rice cakes', address: '86/38 Lý Tự Trọng, Ninh Kiều', priceRange: '35.000 - 65.000 đ' },
      { name: 'Nem Nướng Thanh Vân', dishVi: 'Nem nướng Cái Răng thơm lừng đặc sản Cần Thơ', dishEn: 'Traditional Cai Rang grilled pork rolls', address: '17 Đại lộ Hòa Bình, Ninh Kiều', priceRange: '60.000 - 110.000 đ' }
    ],
    hotels: [
      { name: 'Azerai Can Tho', stars: 5, area: 'Cồn Ấu, Sông Hậu', priceRange: '5.800.000 - 9.000.000 đ/đêm', highlightVi: 'Khu nghỉ dưỡng biệt lập trên cồn xanh giữa sông Hậu', highlightEn: 'Secluded islet resort accessible by boat on the Hau River' },
      { name: 'Sheraton Can Tho', stars: 5, area: '209 Đường 30/4, Ninh Kiều', priceRange: '2.100.000 - 3.600.000 đ/đêm', highlightVi: 'Tòa nhà cao nhất ĐBSCL với tầm nhìn toàn cảnh thành phố', highlightEn: 'Tallest landmark hotel in the Mekong Delta' },
      { name: 'Victoria Can Tho Resort', stars: 4, area: 'Cái Khế, Ninh Kiều', priceRange: '2.200.000 - 3.500.000 đ/đêm', highlightVi: 'Phong cách Đông Dương cổ kính bên bờ sông Hậu', highlightEn: 'Classic Indochine riverside resort with lush gardens' }
    ]
  },

  quangninh: {
    provinceId: 'quangninh',
    isCoastal: true,
    seaAreaVi: 'Vịnh Hạ Long & Vùng biển Cô Tô - Vân Đồn',
    seaAreaEn: 'Ha Long Bay & Co To - Van Don Waters',
    baseAqi: 38,
    roads: [
      { roadName: 'Đường Hạ Long (Bãi Cháy)', segment: 'Cầu Bãi Cháy → Tuần Châu', segmentEn: 'Bai Chay Bridge → Tuan Chau', baseCongestion: 45, maxSpeed: 60 },
      { roadName: 'Đường Trần Quốc Nghiễn (Bao biển)', segment: 'Hòn Gai → Cẩm Phả', segmentEn: 'Hon Gai → Cam Pha', baseCongestion: 32, maxSpeed: 60 },
      { roadName: 'Cao tốc Hạ Long - Hải Phòng', segment: 'Tuần Châu → Cầu Bạch Đằng', segmentEn: 'Tuan Chau → Bach Dang Bridge', baseCongestion: 22, maxSpeed: 100 }
    ],
    touristSpots: [
      { name: 'Vịnh Hạ Long & Hang Sửng Sốt', nameEn: 'Ha Long Bay & Sung Sot Cave', area: 'TP. Hạ Long', type: 'nature', descriptionVi: 'Di sản Thiên nhiên Thế giới với hàng nghìn đảo đá vôi kỳ vĩ trên vịnh biển.', descriptionEn: 'UNESCO Natural World Heritage bay with thousands of limestone karsts.', bestTimeVi: '08:00 - 16:30 (khi sóng dưới cấp 5)', bestTimeEn: 'Daytime when sea state is calm' },
      { name: 'Bảo tàng Quảng Ninh', nameEn: 'Quang Ninh Museum', area: 'Hòn Gai, TP. Hạ Long', type: 'indoor', descriptionVi: 'Công trình kiến trúc kính đen biểu tượng trưng bày lịch sử vùng mỏ và biển đảo.', descriptionEn: 'Iconic black-glass museum showcasing coal mining & maritime heritage.', bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00' },
      { name: 'Khu di tích & Rừng quốc gia Yên Tử', nameEn: 'Yen Tu Mountain & Pagoda Complex', area: 'TP. Uông Bí', type: 'culture', descriptionVi: 'Cái nôi Thiền phái Trúc Lâm giữa mây núi Đông Bắc.', descriptionEn: 'Sacred mountain sanctuary of Truc Lam Zen Buddhism.', bestTimeVi: 'Sáng sớm', bestTimeEn: 'Early morning' }
    ],
    souvenirShops: [
      { name: 'Chợ Hạ Long I', specialtyVi: 'Chả mực giã tay Hạ Long, sá sùng khô Quan Lạn, rượu mơ Yên Tử', specialtyEn: 'Hand-pounded squid cake, dried peanut worms, Yen Tu apricot wine', address: 'Bạch Đằng, Hòn Gai', hours: '06:00 - 18:30' },
      { name: 'Cửa hàng Hải sản Ông Ba', specialtyVi: 'Chả mực, ruốc tôm bề bề đóng gói hút chân không', specialtyEn: 'Vacuum-packed squid cake and shrimp floss', address: 'Phố đi bộ Sun World, Bãi Cháy', hours: '08:00 - 22:00' }
    ],
    diningSpots: [
      { name: 'Bún Bề Bề Huy Chiên', dishVi: 'Bún bề bề tôm mực tươi ngọt nước dùng hải sản', dishEn: 'Mantis shrimp & seafood vermicelli', address: 'Thục Thoại, Hồng Hải, Hạ Long', priceRange: '50.000 - 80.000 đ' },
      { name: 'Nhà hàng Hồng Hạnh 3', dishVi: 'Hải sản Vịnh Hạ Long, sam biển, ngán nướng, chả mực', dishEn: 'Ha Long Bay seafood, grilled clams, squid cakes', address: '50 Hạ Long, Bãi Cháy', priceRange: '250.000 - 550.000 đ' }
    ],
    hotels: [
      { name: 'Vinpearl Resort & Spa Ha Long', stars: 5, area: 'Đảo Rều, Bãi Cháy', priceRange: '2.800.000 - 4.800.000 đ/đêm', highlightVi: 'Nằm biệt lập trên Đảo Rều với tầm nhìn 360° ra vịnh', highlightEn: 'Private island resort with 360° views of Ha Long Bay' },
      { name: 'Wyndham Legend Halong', stars: 5, area: '12 Hạ Long, Bãi Cháy', priceRange: '2.100.000 - 3.600.000 đ/đêm', highlightVi: 'Nhìn thẳng ra Cầu Bãi Cháy và Vịnh Hạ Long', highlightEn: 'Overlooking Bai Chay Bridge and Ha Long Bay' }
    ]
  },

  haiphong: {
    provinceId: 'haiphong',
    isCoastal: true,
    seaAreaVi: 'Vùng biển Đồ Sơn - Cát Bà - Bạch Long Vĩ',
    seaAreaEn: 'Do Son - Cat Ba - Bach Long Vi Waters',
    baseAqi: 54,
    roads: [
      { roadName: 'Đường Lê Hồng Phong', segment: 'Ngã 6 Lạc Viên → Sân bay Cát Bi', segmentEn: 'Lac Vien → Cat Bi Airport', baseCongestion: 50, maxSpeed: 60 },
      { roadName: 'Đường Cầu Đất - Lạch Tray', segment: 'Trung tâm Hồng Bàng → Ngô Quyền', segmentEn: 'Central Hong Bang → Ngo Quyen', baseCongestion: 60, maxSpeed: 45 },
      { roadName: 'Cầu Tân Vũ - Lạch Huyện', segment: 'Hải An → Đảo Cát Hải', segmentEn: 'Hai An → Cat Hai Island', baseCongestion: 28, maxSpeed: 80 }
    ],
    touristSpots: [
      { name: 'Vịnh Lan Hạ & Vườn Quốc gia Cát Bà', nameEn: 'Lan Ha Bay & Cat Ba National Park', area: 'Huyện Cát Hải', type: 'nature', descriptionVi: 'Hàng trăm hòn đảo xanh mướt và bãi tắm hoang sơ giữa biển.', descriptionEn: 'Emerald karst bay and pristine island beaches.', bestTimeVi: 'Ban ngày khi biển êm', bestTimeEn: 'Daytime in calm seas' },
      { name: 'Nhà hát Lớn & Dải vườn hoa Trung tâm', nameEn: 'Hai Phong Opera House & Central Park', area: 'Quận Hồng Bàng', type: 'culture', descriptionVi: 'Kiến trúc Pháp thanh lịch giữa lòng thành phố Hoa Phượng Đỏ.', descriptionEn: 'Classic French-era landmark in the city center.', bestTimeVi: 'Sáng hoặc tối', bestTimeEn: 'Morning or evening' }
    ],
    souvenirShops: [
      { name: 'Chợ Sắt & Chợ Cố Đạo', specialtyVi: 'Nước mắm Cát Hải, bánh mì que cay, mực khô Cát Bà', specialtyEn: 'Cat Hai fish sauce, spicy baguette sticks, dried squid', address: 'Trung tâm Hải Phòng', hours: '06:00 - 18:30' }
    ],
    diningSpots: [
      { name: 'Bánh Đa Cua Bà Cụ', dishVi: 'Bánh đa cua đồng Hải Phòng chả lá lốt, bề bề', dishEn: 'Hai Phong red rice noodle soup with crab & shrimp', address: '179 Cầu Đất, Ngô Quyền', priceRange: '45.000 - 70.000 đ' },
      { name: 'Nem Cua Bể Nga', dishVi: 'Nem cua bể vuông chiên giòn chấm nước mắm chua ngọt', dishEn: 'Square crab spring rolls', address: '92 Trần Nhật Duật, Ngô Quyền', priceRange: '60.000 - 100.000 đ' }
    ],
    hotels: [
      { name: 'Sheraton Hai Phong', stars: 5, area: 'Khu đô thị Vinhomes Imperia', priceRange: '2.500.000 - 4.000.000 đ/đêm', highlightVi: 'Tòa tháp 45 tầng sang trọng bên sông Cấm', highlightEn: '45-story luxury tower overlooking Cam River' },
      { name: 'Flamingo Cat Ba Beach Resort', stars: 5, area: 'Bãi Cát Cò, Cát Bà', priceRange: '2.400.000 - 4.200.000 đ/đêm', highlightVi: 'Tổ hợp nghỉ dưỡng xanh hướng thẳng Vịnh Lan Hạ', highlightEn: 'Eco-luxury resort facing Lan Ha Bay' }
    ]
  },

  kiengiang: {
    provinceId: 'kiengiang',
    isCoastal: true,
    seaAreaVi: 'Vịnh Thái Lan & Vùng biển Phú Quốc - Nam Du',
    seaAreaEn: 'Gulf of Thailand & Phu Quoc - Nam Du Waters',
    baseAqi: 22,
    roads: [
      { roadName: 'Đường Trần Hưng Đạo (Dương Đông)', segment: 'Chợ đêm Phú Quốc → Bãi Trường', segmentEn: 'Phu Quoc Night Market → Long Beach', baseCongestion: 48, maxSpeed: 50 },
      { roadName: 'Đường ĐT 973 (Bắc - Nam Đảo)', segment: 'Dương Đông → Gành Dầu / An Thới', segmentEn: 'Duong Dong → Ganh Dau / An Thoi', baseCongestion: 28, maxSpeed: 70 },
      { roadName: 'Đường Nguyễn Trung Trực (Rạch Giá)', segment: 'Trung tâm Rạch Giá → Cảng tàu', segmentEn: 'Rach Gia Center → Ferry Pier', baseCongestion: 42, maxSpeed: 50 }
    ],
    touristSpots: [
      { name: 'Bãi Sao & Thị trấn Hoàng Hôn (Sunset Town)', nameEn: 'Sao Beach & Sunset Town', area: 'Nam đảo Phú Quốc', type: 'beach', descriptionVi: 'Bãi cát trắng mịn và Cầu Hôn ngắm hoàng hôn nổi tiếng trên biển Tây.', descriptionEn: 'Powdery white sand beach and iconic Kiss Bridge sunset views.', bestTimeVi: '16:00 - 18:30', bestTimeEn: '16:00 - 18:30' },
      { name: 'VinWonders & Grand World Phú Quốc', nameEn: 'Grand World & VinWonders Phu Quoc', area: 'Bãi Dài, Bắc đảo', type: 'culture', descriptionVi: 'Khu phố văn hóa, bảo tàng gấu Teddy và công viên chủ đề giải trí.', descriptionEn: 'Entertainment complex, indoor museums, and coastal shows.', bestTimeVi: 'Chiều và tối', bestTimeEn: 'Afternoon and evening' }
    ],
    souvenirShops: [
      { name: 'Chợ Đêm Phú Quốc & Nhà Thùng Nước Mắm Khải Hoàn', specialtyVi: 'Nước mắm Phú Quốc, hồ tiêu đỏ, ngọc trai, rượu sim', specialtyEn: 'Phu Quoc fish sauce, red peppercorns, pearls, rose myrtle wine', address: 'Dương Đông, Phú Quốc', hours: '08:00 - 23:00' }
    ],
    diningSpots: [
      { name: 'Bún Quậy Kiến Xây', dishVi: 'Bún quậy hải sản tươi tự pha nước chấm đặc trưng Phú Quốc', dishEn: 'Fresh handmade seafood stir-noodles', address: '28 Bạch Đằng, Dương Đông', priceRange: '55.000 - 95.000 đ' },
      { name: 'Làng Chài Hàm Ninh (Gỏi Cá Trích)', dishVi: 'Ghẹ Hàm Ninh hấp & gỏi cá trích cuốn bánh tráng', dishEn: 'Steamed Ham Ninh blue crab & herring salad', address: 'Hàm Ninh, Phú Quốc', priceRange: '180.000 - 400.000 đ' }
    ],
    hotels: [
      { name: 'JW Marriott Phu Quoc Emerald Bay', stars: 5, area: 'Bãi Khem, An Thới', priceRange: '8.000.000 - 15.000.000 đ/đêm', highlightVi: 'Thiết kế nghệ thuật độc đáo bên bãi Khem trong xanh', highlightEn: 'Artful luxury resort on turquoise Khem Beach' },
      { name: 'Salinda Resort Phu Quoc Island', stars: 5, area: 'Cửa Lấp, Dương Tơ', priceRange: '3.600.000 - 6.000.000 đ/đêm', highlightVi: 'Bãi biển riêng yên tĩnh ngắm hoàng hôn', highlightEn: 'Boutique beachfront sunset resort' }
    ]
  },

  bariavungtau: {
    provinceId: 'bariavungtau',
    isCoastal: true,
    seaAreaVi: 'Vùng biển Vũng Tàu - Long Hải - Côn Đảo',
    seaAreaEn: 'Vung Tau - Long Hai - Con Dao Waters',
    baseAqi: 30,
    roads: [
      { roadName: 'Đường Thùy Vân (Bãi Sau)', segment: 'Mũi Nghinh Phong → KDL Chí Linh', segmentEn: 'Nghinh Phong → Chi Linh Beach', baseCongestion: 52, maxSpeed: 50 },
      { roadName: 'Đường Hạ Long - Quang Trung (Bãi Trước)', segment: 'Tượng Chúa Kitô → Bãi Dâu', segmentEn: 'Christ Statue → Dau Beach', baseCongestion: 40, maxSpeed: 45 },
      { roadName: 'Quốc lộ 51', segment: 'Phú Mỹ → TP. Bà Rịa', segmentEn: 'Phu My → Ba Ria City', baseCongestion: 60, maxSpeed: 70 }
    ],
    touristSpots: [
      { name: 'Tượng Chúa Kitô Vua & Mũi Nghinh Phong', nameEn: 'Christ the King Statue & Nghinh Phong Cape', area: 'Núi Nhỏ, Vũng Tàu', type: 'nature', descriptionVi: 'Ngắm toàn cảnh biển Bãi Sau, Bãi Trước và gió biển lồng lộng.', descriptionEn: 'Hilltop monument offering 360° coastal panoramas.', bestTimeVi: '06:30 - 09:30 hoặc 15:30 - 17:30', bestTimeEn: 'Morning or late afternoon' },
      { name: 'Bạch Dinh (Villa Blanche)', nameEn: 'White Palace (Bach Dinh)', area: '04 Trần Phú, Bãi Trước', type: 'indoor', descriptionVi: 'Dinh thự cổ trắng tinh khôi giữa vườn sứ cổ thụ, tham quan trong nhà mát mẻ.', descriptionEn: 'Historic hilltop French villa museum surrounded by frangipani trees.', bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00' }
    ],
    souvenirShops: [
      { name: 'Bánh Bông Lan Gốc Cột Điện & Chợ Xóm Lưới', specialtyVi: 'Bánh bông lan trứng muối, mực một nắng, hải sản tươi', specialtyEn: 'Salted egg sponge cake, sun-dried squid, fresh seafood', address: '17B Nguyễn Trường Tộ, Vũng Tàu', hours: '06:00 - 21:00' }
    ],
    diningSpots: [
      { name: 'Bánh Khọt Gốc Vú Sữa', dishVi: 'Bánh khọt tôm tươi giòn rụm ăn kèm đu đủ bào & rau sống', dishEn: 'Crispy mini shrimp pancakes with fresh herbs', address: '14 Nguyễn Trường Tộ, Vũng Tàu', priceRange: '60.000 - 110.000 đ' },
      { name: 'Lẩu Cá Đuối Hoàng Minh', dishVi: 'Lẩu cá đuối măng chua đậm đà hương vị biển', dishEn: 'Sour bamboo shoot stingray hotpot', address: '44 Trương Công Định, Vũng Tàu', priceRange: '200.000 - 350.000 đ' }
    ],
    hotels: [
      { name: 'The Imperial Hotel Vung Tau', stars: 5, area: '159 Thùy Vân, Bãi Sau', priceRange: '2.800.000 - 4.800.000 đ/đêm', highlightVi: 'Kiến trúc cổ điển Victoria sát Bãi Sau', highlightEn: 'Victorian-style beachfront luxury hotel' },
      { name: 'Pullman Vung Tau', stars: 5, area: '15 Thi Sách, Thắng Tam', priceRange: '2.500.000 - 4.200.000 đ/đêm', highlightVi: 'Thiết kế hiện đại gần Bãi Sau và trung tâm hội nghị', highlightEn: 'Modern upscale hotel near Back Beach' }
    ]
  },

  laocai: {
    provinceId: 'laocai',
    isCoastal: false,
    seaAreaVi: 'Vùng núi Tây Bắc (không giáp biển)',
    seaAreaEn: 'Northwest Highlands (Inland)',
    baseAqi: 26,
    roads: [
      { roadName: 'Đường Thạch Sơn - Xuân Viên (Sa Pa)', segment: 'Nhà thờ Đá → Sun Plaza', segmentEn: 'Stone Church → Sun Plaza', baseCongestion: 52, maxSpeed: 35 },
      { roadName: 'Quốc lộ 4D (Đèo Ô Quy Hồ)', segment: 'TP. Lào Cai → Thị xã Sa Pa', segmentEn: 'Lao Cai City → Sa Pa Town', baseCongestion: 38, maxSpeed: 50 },
      { roadName: 'Cao tốc Nội Bài - Lào Cai', segment: 'Nút giao IC19 → Cửa khẩu', segmentEn: 'IC19 Interchange → Border Gate', baseCongestion: 20, maxSpeed: 80 }
    ],
    touristSpots: [
      { name: 'Đỉnh Fansipan (Cáp treo Sun World)', nameEn: 'Fansipan Peak', area: 'Thị xã Sa Pa', type: 'nature', descriptionVi: 'Nóc nhà Đông Dương 3.143m, săn biển mây bồng bềnh.', descriptionEn: 'Roof of Indochina (3,143m) famous for sea-of-clouds vistas.', bestTimeVi: '08:00 - 14:00 (khi trời quang mây)', bestTimeEn: 'Clear daytime hours' },
      { name: 'Bản Cát Cát & Nhà thờ Đá Sa Pa', nameEn: 'Cat Cat Village & Stone Church', area: 'Sa Pa', type: 'culture', descriptionVi: 'Bản làng văn hóa người H’Mông bên thác nước và trung tâm phố núi.', descriptionEn: 'Traditional H’Mong highland village and historic stone church.', bestTimeVi: '07:30 - 17:00', bestTimeEn: '07:30 - 17:00' }
    ],
    souvenirShops: [
      { name: 'Chợ Sa Pa & Hợp tác xã Thổ cẩm Tả Phìn', specialtyVi: 'Thổ cẩm dệt tay, tinh dầu thảo mộc, thịt trâu gác bếp', specialtyEn: 'Handwoven brocade, herbal oils, smoked buffalo jerky', address: 'Trung tâm Sa Pa', hours: '07:00 - 21:00' }
    ],
    diningSpots: [
      { name: 'Lẩu Cá Hồi & Cá Tầm Sa Pa (A Phủ / Ô Quý Hồ)', dishVi: 'Lẩu cá tầm tươi nước suối lạnh vùng cao', dishEn: 'Fresh mountain sturgeon & salmon hotpot', address: 'Phố Fansipan, Sa Pa', priceRange: '250.000 - 450.000 đ' },
      { name: 'Thắng Cố & Đồ Nướng Phố Cầu Mây', dishVi: 'Xiên nướng bản địa nóng hổi giữa sương núi', dishEn: 'Charcoal mountain skewers & local specialties', address: 'Phố Cầu Mây, Sa Pa', priceRange: '100.000 - 220.000 đ' }
    ],
    hotels: [
      { name: 'Hotel de la Coupole - MGallery', stars: 5, area: '1 Hoàng Liên, Sa Pa', priceRange: '3.900.000 - 6.800.000 đ/đêm', highlightVi: 'Tuyệt tác kiến trúc Haute Couture giữa lòng Sa Pa', highlightEn: 'Architectural luxury designed by Bill Bensley' },
      { name: 'Silk Path Grand Sapa Resort & Spa', stars: 5, area: 'Đồi Quan 6, Sa Pa', priceRange: '2.800.000 - 4.600.000 đ/đêm', highlightVi: 'Vườn hồng rực rỡ nhìn ra dãy Hoàng Liên Sơn', highlightEn: 'Hilltop chateau overlooking Hoang Lien Son range' }
    ]
  }
};

// Dynamic fallback builder for all remaining provinces in VIETNAM_ADMINISTRATIVE_DATA so every single one has rich, accurate local roads, landmarks, shops, food, and hotels!
const EXTRA_PROVINCE_METADATA: Record<string, {
  isCoastal: boolean;
  seaVi: string;
  seaEn: string;
  aqi: number;
  roads: string[];
  spots: [string, string, string][];
  shops: [string, string][];
  foods: [string, string][];
  hotels: [string, number][];
}> = {
  hue: {
    isCoastal: true, seaVi: 'Vùng biển Thuận An - Lăng Cô', seaEn: 'Thuan An - Lang Co Waters', aqi: 32,
    roads: ['Đường Lê Lợi & Cầu Trường Tiền', 'Đường Hùng Vương - Bến Nghé', 'Quốc lộ 1A (Phú Bài - Phú Lộc)'],
    spots: [['Đại Nội Huế (Hoàng Thành)', 'TP. Huế', 'Quần thể cung điện triều Nguyễn bên bờ Bắc sông Hương'], ['Chùa Thiên Mụ', 'Đồi Hà Khê, TP. Huế', 'Ngôi cổ tự biểu tượng của cố đô với tháp Phước Duyên 7 tầng'], ['Lăng Tự Đức & Lăng Khải Định', 'TP. Huế', 'Kiệt tác kiến trúc lăng tẩm hài hòa giữa đồi thông']],
    shops: [['Chợ Đông Ba', 'Nón lá bài thơ, mè xửng Thiên Hương, tôm chua Huế, trà cung đình'], ['Làng Hương Thủy Xuân', 'Hương trầm ngũ sắc và quà lưu niệm thủ công']],
    foods: [['Bún Bò Huế Bà Tuyết / Mệ Kéo', 'Bún bò Huế chuẩn vị cay nồng đậm đà mắm ruốc'], ['Bánh bèo, nậm, lọc Quán Hạnh', 'Ẩm thực cung đình và dân dã cố đô Huế']],
    hotels: [['Azerai La Residence Hue', 5], ['Silk Path Grand Hue Hotel', 5], ['Eldora Hotel Hue', 4]]
  },
  laichau: {
    isCoastal: false, seaVi: 'Vùng núi Tây Bắc (không giáp biển)', seaEn: 'Northwest Highlands (Inland)', aqi: 24,
    roads: ['Quốc lộ 4D (TP. Lai Châu - Đèo Ô Quy Hồ)', 'Đại lộ Lê Lợi (TP. Lai Châu)', 'Quốc lộ 12 (Phong Thổ - Mường Lay)'],
    spots: [['Đèo Ô Quy Hồ (Cổng Trời)', 'Tam Đường', 'Một trong tứ đại đỉnh đèo hùng vĩ nhất Tây Bắc'], ['Cao nguyên Sìn Hồ', 'Sìn Hồ', 'Khí hậu mát lạnh quanh năm ví như Sa Pa thứ hai'], ['Động Pu Sam Cáp', 'TP. Lai Châu', 'Quần thể hang động đá vôi kỳ vĩ']],
    shops: [['Chợ San Thàng (Chợ phiên Lai Châu)', 'Thổ cẩm dân tộc Dao/Mông, mật ong rừng, thảo quả'], ['Đặc sản Tây Bắc Lai Châu', 'Chè Tam Đường, gạo tẻ râu Phong Thổ']],
    foods: [['Lợn cắp nách nướng & Xôi tím Lai Châu', 'Đặc sản ẩm thực vùng cao thơm dẻo'], ['Cá bống vùi tro & Nộm hoa ban', 'Món ngon truyền thống dân tộc Thái']],
    hotels: [['Mường Thanh Luxury Lai Châu', 5], ['Hoàng Nhâm Luxury Hotel', 4], ['Khách sạn Lan Anh', 3]]
  },
  tuyenquang: {
    isCoastal: false, seaVi: 'Vùng núi phía Bắc (không giáp biển)', seaEn: 'Northern Mountains (Inland)', aqi: 26,
    roads: ['Quốc lộ 2 (TP. Tuyên Quang - Hà Giang)', 'Quốc lộ 4C (Con đường Hạnh Phúc - Đồng Văn)', 'Đường Bình Thuận (TP. Tuyên Quang)'],
    spots: [['Khu di tích Quốc gia đặc biệt Tân Trào', 'Sơn Dương', 'Thủ đô khu giải phóng với Đình Tân Trào và Cây đa lịch sử'], ['Cột cờ Lũng Cú & Đèo Mã Pí Lèng', 'Đồng Văn - Mèo Vạc', 'Hẻm vực Tu Sản sông Nho Quế hùng vĩ bậc nhất Đông Nam Á'], ['Hồ sinh thái Na Hang - Lâm Bình', 'Na Hang', 'Vịnh Hạ Long giữa đại ngàn với 99 ngọn núi']],
    shops: [['Chợ phiên Đồng Văn & Chợ Tam Cờ', 'Mật ong bạc hà, trà Shan tuyết cổ thụ, cam sành Hàm Yên'], ['Đặc sản Tuyên Quang - Hà Giang', 'Thịt trâu gác bếp, rượu ngô men lá Na Hang']],
    foods: [['Bánh cuốn nóng & Cháo ấu tẩu', 'Ẩm thực đặc sắc miền núi đá và sông Lô'], ['Cá lăng sông Lô nướng riềng mẻ', 'Thịt cá chắc ngọt đặc sản Tuyên Quang']],
    hotels: [['Mường Thanh Grand Tuyên Quang', 4], ['Royal Palace Hotel Tuyên Quang', 4], ['H’mong Village Resort', 4]]
  },
  thainguyen: {
    isCoastal: false, seaVi: 'Trung du & miền núi Bắc Bộ (không giáp biển)', seaEn: 'Northern Midlands (Inland)', aqi: 46,
    roads: ['Đường Lương Ngọc Quyến - Hoàng Văn Thụ', 'Cao tốc Hà Nội - Thái Nguyên (QL3 mới)', 'Quốc lộ 3 (Đi Hồ Ba Bể)'],
    spots: [['Hồ Núi Cốc & Đồi chè Tân Cương', 'TP. Thái Nguyên', 'Đồi chè xanh bạt ngàn và hồ du lịch sinh thái'], ['Hồ Ba Bể (Vườn Quốc gia Ba Bể)', 'Ba Bể', 'Hồ nước ngọt tự nhiên lớn nhất vùng núi phía Bắc'], ['Bảo tàng Văn hóa các Dân tộc Việt Nam', 'TP. Thái Nguyên', 'Không gian trưng bày trong nhà phong phú']],
    shops: [['Không gian Văn hóa Trà Tân Cương', 'Chè Tân Cương Thái Nguyên chính gốc, kẹo lạc trà xanh'], ['Chợ Thái Nguyên', 'Miến dong Na Rì, măng khô, mật ong rừng']],
    foods: [['Cơm lam Định Hóa & Bánh chưng Bờ Đậu', 'Đặc sản nổi tiếng vùng Việt Bắc'], ['Cá nướng hồ Ba Bể & Tôm cuốn thịt', 'Món ngon truyền thống địa phương']],
    hotels: [['May Plaza Hotel Thái Nguyên', 4], ['Đông Á Plaza Hotel', 4], ['Ba Be Lakeside Bungalow', 3]]
  },
  bacninh: {
    isCoastal: false, seaVi: 'Đồng bằng Bắc Bộ (không giáp biển)', seaEn: 'Northern Delta (Inland)', aqi: 64,
    roads: ['Đường Lý Thái Tổ - Nguyễn Trãi (TP. Bắc Ninh)', 'Quốc lộ 1A (Hà Nội - Bắc Ninh - Bắc Giang)', 'Đường Trần Hưng Đạo'],
    spots: [['Chùa Dâu & Chùa Bút Tháp', 'Thuận Thành', 'Trung tâm Phật giáo cổ xưa nhất Việt Nam'], ['Làng Tranh Dân gian Đông Hồ', 'Thuận Thành', 'Làng nghề di sản văn hóa phi vật thể'], ['Khu di tích Tây Yên Tử & Hồ Khuôn Thần', 'Sơn Động / Lục Ngạn', 'Cảnh quan núi rừng thanh tịnh']],
    shops: [['Làng nghề Gốm Phù Lãng & Đúc đồng Đại Bái', 'Quà lưu niệm thủ công gốm sành và đồ đồng mỹ nghệ'], ['Đặc sản Kinh Bắc', 'Bánh phu thê Đình Bảng, nem Bùi, vải thiều Lục Ngạn']],
    foods: [['Phở gan cháy & Bún cá rô đồng Bắc Ninh', 'Hương vị đặc sản nổi tiếng xứ Kinh Bắc'], ['Chim trời & Bánh khúc làng Diềm', 'Ẩm thực truyền thống vùng Quan họ']],
    hotels: [['Mường Thanh Luxury Bắc Ninh', 5], ['Grand Phoenix Hotel Bắc Ninh', 5], ['Mandala Hotel & Spa Bắc Ninh', 5]]
  },
  phutho: {
    isCoastal: false, seaVi: 'Trung du Bắc Bộ (không giáp biển)', seaEn: 'Northern Midlands (Inland)', aqi: 52,
    roads: ['Đại lộ Hùng Vương (TP. Việt Trì)', 'Quốc lộ 2 (Việt Trì - Vĩnh Yên)', 'Quốc lộ 6 (Đi Hòa Bình)'],
    spots: [['Khu di tích Lịch sử Đền Hùng', 'TP. Việt Trì', 'Đất Tổ linh thiêng trên núi Nghĩa Lĩnh'], ['Tam Đảo & Vườn Quốc gia Tam Đảo', 'Tam Đảo', 'Thị trấn sương mù mát lạnh quanh năm'], ['Thung lũng Mai Châu & Hồ Hòa Bình', 'Mai Châu / Hòa Bình', 'Bản làng yên bình và mặt hồ xanh biếc']],
    shops: [['Chợ Trung tâm Việt Trì & Chợ Mai Châu', 'Thịt chua Thanh Sơn, chè Phú Thọ, bưởi Đoan Hùng, thổ cẩm'], ['Đặc sản Đất Tổ', 'Bánh chưng, bánh giầy truyền thống']],
    foods: [['Cá lăng sông Đà (Việt Trì)', 'Cá lăng nướng than và om chuối đậu'], ['Cơm lam & Thịt lợn Mường mẹt Hòa Bình', 'Ẩm thực đặc trưng xứ Mường']],
    hotels: [['Mường Thanh Luxury Phú Thọ', 5], ['SOJO Hotel Việt Trì', 4], ['Venus Hotel Tam Đảo', 4]]
  },
  hungyen: {
    isCoastal: true, seaVi: 'Vùng biển Thái Bình (Cồn Vành - Cồn Đen)', seaEn: 'Thai Binh Coast (Con Vanh - Con Den)', aqi: 58,
    roads: ['Đường Nguyễn Văn Linh (TP. Hưng Yên)', 'Quốc lộ 39A (Hưng Yên - Thái Bình)', 'Đường Lý Bôn (TP. Thái Bình)'],
    spots: [['Quần thể Di tích Phố Hiến & Chùa Chuông', 'TP. Hưng Yên', 'Thương cảng cổ sầm uất "Thứ nhất Kinh Kỳ, thứ nhì Phố Hiến"'], ['Chùa Keo Thái Bình', 'Vũ Thư', 'Kiến trúc gỗ cổ gần 400 năm tuổi tuyệt mỹ'], ['Khu du lịch sinh thái Cồn Vành & Cồn Đen', 'Tiền Hải / Thái Thụy', 'Bãi biển phù sa và rừng ngập mặn ven biển']],
    shops: [['Chợ Phố Hiến & Chợ Bo', 'Nhãn lồng Hưng Yên, mật ong hoa nhãn, tương Bần, bánh cáy làng Nguyễn'], ['Đặc sản Đồng Châu', 'Nước mắm Diêm Điền, chả rươi']],
    foods: [['Bún thang lươn Phố Hiến', 'Bún thang đặc biệt với lươn đồng chiên giòn và mắm tôm'], ['Canh cá Quỳnh Côi & Gỏi nhệch Thái Bình', 'Đặc sản trứ danh vùng đồng bằng']],
    hotels: [['Á Đông Hotel Hưng Yên', 4], ['SOJO Hotel Thái Bình', 4], ['Selex / Petro Thái Bình Hotel', 4]]
  },
  tayninh: {
    isCoastal: false, seaVi: 'Đông Nam Bộ & Đồng bằng sông Cửu Long (không giáp biển)', seaEn: 'Southeast & Mekong Inland', aqi: 46,
    roads: ['Quốc lộ 22B (TP. Tây Ninh)', 'Đường Cách Mạng Tháng 8 (Tây Ninh)', 'Quốc lộ 1A (TP. Tân An)'],
    spots: [['Khu du lịch Quốc gia Núi Bà Đen', 'TP. Tây Ninh', 'Nóc nhà Nam Bộ 986m với cáp treo hiện đại và tượng Phật Bà'], ['Tòa Thánh Cao Đài Tây Ninh', 'Hòa Thành', 'Công trình kiến trúc tôn giáo rực rỡ độc đáo'], ['Làng nổi Tân Lập', 'Mộc Hóa', 'Rừng tràm xanh mướt và cầu đi bộ xuyên rừng']],
    shops: [['Chợ Tây Ninh & Cửa hàng Muối tôm Như Ý', 'Bánh tráng phơi sương Trảng Bàng, muối tôm Tây Ninh, mãng cầu Bà Đen'], ['Đặc sản Tân An', 'Gạo Nàng Thơm Chợ Đào, lạp xưởng tươi']],
    foods: [['Bánh canh Trảng Bàng & Bánh tráng cuốn thịt luộc', 'Thịt heo luộc cuốn bánh tráng phơi sương cùng rau rừng'], ['Bò tơ Tây Ninh Năm Sánh', 'Bò tơ nướng lụi, lẩu đuôi bò đậm đà']],
    hotels: [['Melia Vinpearl Tay Ninh', 5], ['Sunrise Hotel Tây Ninh', 4], ['Khách sạn Công Đoàn Long An', 3]]
  },
  dongthap: {
    isCoastal: true, seaVi: 'Cửa sông Tiền & Biển Tân Thành (Gò Công)', seaEn: 'Tien River Estuary & Tan Thanh Beach', aqi: 36,
    roads: ['Quốc lộ 30 (TP. Cao Lãnh)', 'Đường Nguyễn Huệ - Hùng Vương (Cao Lãnh / Mỹ Tho)', 'Quốc lộ 1A (Trung Lương - Mỹ Thuận)'],
    spots: [['Làng hoa kiểng Sa Đéc', 'TP. Sa Đéc', 'Thủ phủ hoa kiểng rực rỡ quanh năm bên sông Tiền'], ['Vườn Quốc gia Tràm Chim & Khu di tích Xẻo Quýt', 'Tam Nông / Cao Lãnh', 'Hệ sinh thái đất ngập nước Đồng Tháp Mười'], ['Cù lao Thới Sơn & Chùa Vĩnh Tràng', 'Mỹ Tho', 'Du lịch miệt vườn cây trái và đờn ca tài tử']],
    shops: [['Chợ Sa Đéc & Chợ Mỹ Tho', 'Nem Lai Vung, bánh phồng tôm Sa Giang, hạt sen sấy, kẹo dừa'], ['Vườn trái cây Cái Bè', 'Xoài cát Hòa Lộc, vú sữa Lò Rèn']],
    foods: [['Hủ tiếu Sa Đéc & Hủ tiếu Mỹ Tho', 'Sợi hủ tiếu dai thơm ăn cùng thịt băm, tim gan và nước súp thanh ngọt'], ['Cá lóc nướng trui cuốn lá sen non', 'Món ngon dân dã đậm chất Đồng Tháp Mười']],
    hotels: [['Mường Thanh Holiday Đồng Tháp', 4], ['Bông Hồng Hotel Sa Đéc', 4], ['Mekong My Tho Hotel', 4]]
  },
  vinhlong: {
    isCoastal: true, seaVi: 'Vùng biển Ba Động (Trà Vinh) - Ba Tri (Bến Tre)', seaEn: 'Ba Dong - Ba Tri Coastal Waters', aqi: 32,
    roads: ['Quốc lộ 1A (Cầu Mỹ Thuận - TP. Vĩnh Long)', 'Đại lộ Đồng Khởi (Bến Tre)', 'Quốc lộ 53 (Đi Trà Vinh)'],
    spots: [['Cù lao An Bình', 'Long Hồ, Vĩnh Long', 'Vườn trái cây trĩu quả và homestay miệt vườn sông Tiền'], ['Khu du lịch Cồn Phụng & Xứ Dừa Bến Tre', 'Châu Thành', 'Khám phá làng nghề kẹo dừa và chèo xuồng rạch dừa'], ['Ao Bà Om & Chùa Âng', 'TP. Trà Vinh', 'Di tích văn hóa Khmer cổ kính rợp bóng cây dầu trăm tuổi']],
    shops: [['Chợ Vĩnh Long & Cơ sở Kẹo dừa Thanh Long', 'Bưởi Năm Roi, kẹo dừa Bến Tre, bánh tét Trà Cuôn, cốm dẹp'], ['Làng gạch gốm Mang Thít', 'Gốm đỏ truyền thống độc đáo bên sông Cổ Chiên']],
    foods: [['Cá tai tượng chiên xù cuốn bánh tráng', 'Đặc sản miệt vườn sông nước nổi tiếng'], ['Bún nước lèo Trà Vinh & Chuối đập nước cốt dừa', 'Hương vị ẩm thực giao thoa Kinh - Khmer']],
    hotels: [['Sài Gòn - Vĩnh Long Hotel', 4], ['Ben Tre Riverside Resort', 4], ['Trà Vinh Lodge / Cửu Long Hotel', 3]]
  },
  angiang: {
    isCoastal: true, seaVi: 'Vịnh Thái Lan - Rạch Giá - Hà Tiên - Đảo Phú Quốc', seaEn: 'Gulf of Thailand - Rach Gia - Phu Quoc Waters', aqi: 26,
    roads: ['Quốc lộ 91 (Long Xuyên - Châu Đốc)', 'Đường Trần Hưng Đạo (Phú Quốc)', 'Đường Nguyễn Trung Trực (Rạch Giá)'],
    spots: [['Đảo Ngọc Phú Quốc (Bãi Sao, Sunset Town)', 'Phú Quốc', 'Thiên đường biển đảo với bãi cát trắng và hoàng hôn vịnh Thái Lan'], ['Rừng tràm Trà Sư & Miếu Bà Chúa Xứ Núi Sam', 'Châu Đốc / Tịnh Biên', 'Rừng ngập nước bèo xanh bạt ngàn và điểm hành hương nổi tiếng'], ['Hòn Phụ Tử & Thạch Động Hà Tiên', 'Hà Tiên', 'Cảnh quan đá vôi ven biển kỳ thú']],
    shops: [['Chợ Đêm Phú Quốc & Nhà thùng Nước mắm', 'Nước mắm Phú Quốc, hồ tiêu đỏ, ngọc trai, rượu sim'], ['Chợ Châu Đốc (Vương quốc Mắm)', 'Mắm cá linh, đường thốt nốt, khô cá tra phồng']],
    foods: [['Bún quậy Kiến Xây & Gỏi cá trích Phú Quốc', 'Hải sản tươi sống đặc trưng biển đảo'], ['Bún cá Châu Đốc & Cơm tấm Long Xuyên', 'Nước dùng nghệ thơm nồng ăn cùng bông điên điển']],
    hotels: [['JW Marriott Phu Quoc Emerald Bay', 5], ['Victoria Nui Sam Lodge', 4], ['Salinda Resort Phu Quoc', 5]]
  },
  sonla: {
    isCoastal: false, seaVi: 'Cao nguyên Tây Bắc (không giáp biển)', seaEn: 'Northwest Plateau (Inland)', aqi: 28,
    roads: ['Quốc lộ 6 (TP. Sơn La - Mộc Châu)', 'Đường Tô Hiệu (Trung tâm TP. Sơn La)', 'Đường Hoàng Quốc Việt (Mộc Châu)'],
    spots: [['Cao nguyên Mộc Châu & Đồi chè Trái Tim', 'Thị xã Mộc Châu', 'Đồi chè xanh mướt và không khí cao nguyên trong lành'], ['Di tích Nhà tù Sơn La', 'Phường Tô Hiệu', 'Di tích lịch sử quốc gia đặc biệt trên đồi Khau Cả'], ['Thác Dải Yếm & Cầu Kính Bạch Long', 'Mộc Châu', 'Thác nước và cầu kính đi bộ dài kỷ lục']],
    shops: [['Chợ trung tâm Mộc Châu & Mộc Châu Milk', 'Sữa tươi, chè Shan tuyết, mận hậu, thịt trâu gác bếp'], ['Đặc sản Tây Bắc Phố Tô Hiệu', 'Mật ong rừng, măng khô, thổ cẩm Thái']],
    foods: [['Bê chao Mộc Châu (Quán 64)', 'Thịt bê sữa chao giòn thơm ăn cùng tương bần'], ['Cá suối nướng Pa Pỉnh Tộp', 'Cá nướng gia vị mắc khén đặc trưng dân tộc Thái']],
    hotels: [['Mường Thanh Luxury Sơn La', 5], ['Mộc Châu Island Resort', 4], ['Phoenix Mộc Châu Resort', 4]]
  },
  langson: {
    isCoastal: false, seaVi: 'Miền núi Đông Bắc (không giáp biển)', seaEn: 'Northeast Borderland (Inland)', aqi: 36,
    roads: ['Quốc lộ 1A (Cửa khẩu Hữu Nghị - TP. Lạng Sơn)', 'Đường Trần Đăng Ninh - Bà Triệu', 'Đường lên đỉnh Mẫu Sơn'],
    spots: [['Đỉnh Mẫu Sơn (1.541m)', 'Huyện Cao Lộc', 'Ngắm biển mây, khí hậu mát lạnh quanh năm'], ['Động Tam Thanh - Nàng Tô Thị', 'Phường Tam Thanh', 'Quần thể hang động đá vôi và di tích lịch sử'], ['Thành Nhà Mạc', 'TP. Lạng Sơn', 'Di tích tường thành cổ trên núi đá']],
    shops: [['Chợ Đông Kinh & Chợ Kỳ Lừa', 'Quả hồi, thảo quả, măng ớt Lạng Sơn, hàng tiêu dùng'], ['Cửa hàng Đặc sản Xứ Lạng', 'Rượu Mẫu Sơn, mật ong rừng, na Chi Lăng']],
    foods: [['Vịt quay lá mắc mật Lạng Sơn (Quán Hải Xồm)', 'Vịt quay da giòn thơm hương mắc mật'], ['Phở chua Lạng Sơn & Khâu nhục', 'Phở trộn chua ngọt với xá xíu và khoai môn chiên']],
    hotels: [['Four Points by Sheraton Lang Son', 5], ['Mường Thanh Luxury Lạng Sơn', 5], ['Khách sạn Đông Kinh', 3]]
  },
  caobang: {
    isCoastal: false, seaVi: 'Miền núi Đông Bắc (không giáp biển)', seaEn: 'Northeast Highlands (Inland)', aqi: 26,
    roads: ['Quốc lộ 3 (TP. Cao Bằng - Trùng Khánh)', 'Đường Kim Đồng (TP. Cao Bằng)', 'Tỉnh lộ 206 (Thác Bản Giốc)'],
    spots: [['Thác Bản Giốc', 'Huyện Trùng Khánh', 'Thác nước biên giới hùng vĩ và đẹp bậc nhất Việt Nam'], ['Khu di tích Quốc gia đặc biệt Pác Bó', 'Huyện Hà Quảng', 'Suối Lê-nin trong xanh và hang Cốc Bó lịch sử'], ['Động Ngườm Ngao', 'Trùng Khánh', 'Hang động nhũ đá kỳ ảo']],
    shops: [['Chợ Xanh Cao Bằng', 'Hạt dẻ Trùng Khánh, miến dong Phia Đén, lạp xưởng hun khói'], ['Đặc sản Non Nước Cao Bằng', 'Thạch đen Thạch An, trà giảo cổ lam']],
    foods: [['Phở chua & Bánh cuốn Cao Bằng', 'Bánh cuốn nóng ăn kèm nước hầm xương ngọt thanh'], ['Vịt quay 7 vị Cao Bằng', 'Vịt quay ướp thảo mộc núi rừng']],
    hotels: [['Sài Gòn - Bản Giốc Resort', 4], ['Mường Thanh Luxury Cao Bằng', 5], ['Jeanne Hotel Cao Bằng', 3]]
  },
  dienbien: {
    isCoastal: false, seaVi: 'Lòng chảo Tây Bắc (không giáp biển)', seaEn: 'Northwest Basin (Inland)', aqi: 32,
    roads: ['Đường Võ Nguyên Giáp (TP. Điện Biên Phủ)', 'Quốc lộ 279 (Đèo Tằng Quái)', 'Quốc lộ 12'],
    spots: [['Bảo tàng Chiến thắng Lịch sử Điện Biên Phủ', 'TP. Điện Biên Phủ', 'Nổi bật với bức tranh Panorama lịch sử trong nhà'], ['Đồi A1 & Hầm Đờ Cát', 'TP. Điện Biên Phủ', 'Quần thể di tích chiến trường Điện Biên Phủ'], ['Hồ Pá Khoang', 'TP. Điện Biên Phủ', 'Hồ sinh thái giữa rừng núi mát mẻ']],
    shops: [['Chợ Trung tâm Điện Biên Phủ', 'Gạo tám Điện Biên, chẳm chéo, thịt trâu gác bếp'], ['Quà lưu niệm Điện Biên', 'Khăn piêu Thái, măng đắng khô']],
    foods: [['Xôi nếp nương & Gà nướng mắc khén', 'Đặc sản ẩm thực dân tộc Thái lòng chảo Mường Thanh'], ['Pa pỉnh tộp & Thịt trâu gác bếp', 'Hương vị núi rừng Tây Bắc đậm đà']],
    hotels: [['Mường Thanh Grand Điện Biên Phủ', 4], ['Him Lam Resort', 4], ['A1 Hotel Điện Biên', 3]]
  },
  ninhbinh: {
    isCoastal: true, seaVi: 'Vùng biển Kim Sơn - Hải Hậu - Giao Thủy', seaEn: 'Kim Son - Hai Hau - Giao Thuy Coast', aqi: 48,
    roads: ['Quốc lộ 1A (Phủ Lý - Ninh Bình)', 'Đại lộ Tràng An', 'Đường Trần Hưng Đạo (Nam Định)'],
    spots: [['Quần thể Danh thắng Tràng An & Tam Cốc', 'Ninh Bình', 'Di sản kép Thế giới UNESCO với hệ thống hang động xuyên thủy'], ['Chùa Bái Đính & Chùa Tam Chúc', 'Ninh Bình', 'Hai quần thể chùa lớn với cảnh quan núi đá vôi'], ['Đền Trần & Vườn Quốc gia Xuân Thủy', 'Nam Định / Giao Thủy', 'Di tích triều Trần và khu Ramsar ven biển']],
    shops: [['Phố Cổ Hoa Lư & Chợ Rồng', 'Cơm cháy Ninh Bình, mắm tép Gia Viễn, bánh gai Bà Thi, kẹo Sìu Châu'], ['Cơ sở Thêu ren Văn Lâm', 'Sản phẩm thêu tay tinh xảo truyền thống']],
    foods: [['Dê núi Ninh Bình & Cơm cháy (Nhà hàng Đức Dê)', 'Dê tái chanh, dê nướng chấm tương bần kèm cơm cháy giòn'], ['Phở Bò Nam Định & Nem nắm Giao Thủy', 'Hương vị ẩm thực truyền thống đồng bằng sông Hồng']],
    hotels: [['Emeralda Resort Ninh Bình', 5], ['Tam Coc Garden Resort', 4], ['Nam Cường Hotel', 4]]
  },
  thanhhoa: {
    isCoastal: true, seaVi: 'Vùng biển Sầm Sơn - Hải Tiến - Nghi Sơn', seaEn: 'Sam Son - Hai Tien - Nghi Son Coast', aqi: 46,
    roads: ['Đại lộ Lê Lợi (TP. Thanh Hóa)', 'Đường Hồ Xuân Hương (Ven biển Sầm Sơn)', 'Quốc lộ 1A'],
    spots: [['Biển Sầm Sơn & Hòn Trống Mái', 'TP. Sầm Sơn', 'Bãi biển sôi động nổi tiếng miền Bắc Trung Bộ'], ['Thành Nhà Hồ', 'Vĩnh Lộc', 'Di sản văn hóa thế giới với kiến trúc đá nguyên khối'], ['Khu bảo tồn thiên nhiên Pù Luông', 'Bá Thước', 'Ruộng bậc thang xanh mướt quanh năm']],
    shops: [['Chợ Vườn Hoa & Nem chua Thanh Hóa', 'Nem chua Thanh Hóa, bánh gai Tứ Trụ, nước mắm Ba Làng'], ['Chợ hải sản Sầm Sơn', 'Mực khô, cá thu nướng, tôm nõn']],
    foods: [['Nem chua & Chả tôm Thanh Hóa', 'Chả tôm nướng than hoa cuốn rau sống'], ['Bánh cuốn nóng & Cháo canh Thanh Hóa', 'Món ăn sáng bình dị chuẩn vị xứ Thanh']],
    hotels: [['FLC Luxury Resort Sầm Sơn', 5], ['Melia Vinpearl Thanh Hóa', 5], ['Pù Luông Retreat', 4]]
  },
  nghean: {
    isCoastal: true, seaVi: 'Vùng biển Cửa Lò - Quỳnh Lưu', seaEn: 'Cua Lo - Quynh Luu Coast', aqi: 44,
    roads: ['Đại lộ Lê Nin (TP. Vinh)', 'Đường Quang Trung - Trần Phú', 'Đường Bình Minh (Ven biển Cửa Lò)'],
    spots: [['Khu di tích Kim Liên (Quê Bác)', 'Huyện Nam Đàn', 'Làng Sen, Hoàng Trù lưu giữ kỷ vật về Chủ tịch Hồ Chí Minh'], ['Bãi biển Cửa Lò', 'TP. Vinh (Cửa Lò)', 'Bãi biển rộng thoai thoải, nước trong xanh'], ['Đồi chè Thanh Chương', 'Thanh Chương', 'Các đảo chè xanh nổi trên mặt hồ đập Cầu Cau']],
    shops: [['Chợ Vinh & Chợ Hôm Cửa Lò', 'Kẹo Cu Đơ, tương Nam Đàn, nhút Thanh Chương, mực nhảy'], ['Đặc sản Xứ Nghệ', 'Giò me Nam Đàn, cam Xã Đoài']],
    foods: [['Súp lươn & Cháo lươn Nghệ An (Quán Bà Liễu)', 'Lươn đồng xào nghệ cay nồng ăn cùng bánh mì hoặc bánh mướt'], ['Mực nháy Cửa Lò & Bánh bèo Vinh', 'Hải sản tươi sống đánh bắt trong đêm']],
    hotels: [['Melia Vinpearl Cửa Hội Beach Resort', 5], ['Mường Thanh Luxury Sông Lam', 5], ['Sài Gòn Kim Liên Hotel', 4]]
  },
  hatinh: {
    isCoastal: true, seaVi: 'Vùng biển Thiên Cầm - Xuân Thành - Kỳ Anh', seaEn: 'Thien Cam - Xuan Thanh Coast', aqi: 38,
    roads: ['Đường Hà Huy Tập - Phan Đình Phùng', 'Quốc lộ 1A (Tránh TP. Hà Tĩnh)', 'Đường ven biển Thiên Cầm'],
    spots: [['Bãi biển Thiên Cầm', 'Huyện Cẩm Xuyên', 'Bãi biển hình cánh cung yên bình, nước trong'], ['Khu di tích Đại thi hào Nguyễn Du', 'Nghi Xuân', 'Không gian văn hóa Truyện Kiều và kiến trúc cổ'], ['Hồ Kẻ Gỗ', 'Cẩm Xuyên', 'Hồ nước ngọt lớn giữa rừng xanh mát']],
    shops: [['Cơ sở Kẹo Cu Đơ Thư Viện', 'Kẹo cu đơ bánh tráng vừng lạc mật mía Hà Tĩnh'], ['Chợ TP. Hà Tĩnh', 'Cam Bù Hương Sơn, bưởi Phúc Trạch, mực một nắng Vũng Áng']],
    foods: [['Gỏi cá đục Xuân Hải & Mực nhảy Vũng Áng', 'Đặc sản biển tươi ngon nức tiếng'], ['Bánh bèo & Ram bánh mướt Hà Tĩnh', 'Ram giòn cuộn bánh mướt mềm chấm nước mắm tỏi ớt']],
    hotels: [['Melia Vinpearl Hà Tĩnh', 5], ['Melia Vinpearl Cửa Sót Beach Resort', 5], ['Seabird Thiên Cầm', 4]]
  },
  quangtri: {
    isCoastal: true, seaVi: 'Vùng biển Nhật Lệ - Cửa Việt - Đảo Cồn Cỏ', seaEn: 'Nhat Le - Cua Viet - Con Co Island Waters', aqi: 30,
    roads: ['Đường Hùng Vương - Lê Duẩn (Đông Hà)', 'Đường Trương Pháp (Ven biển Nhật Lệ)', 'Quốc lộ 9 (Đông Hà - Lao Bảo)'],
    spots: [['Vườn Quốc gia Phong Nha - Kẻ Bàng', 'Bố Trạch', 'Di sản Thiên nhiên Thế giới với Động Phong Nha & Động Thiên Đường'], ['Thành cổ Quảng Trị & Địa đạo Vịnh Mốc', 'Quảng Trị', 'Quần thể di tích lịch sử thiêng liêng'], ['Bãi biển Nhật Lệ & Đảo Cồn Cỏ', 'Đồng Hới / Cồn Cỏ', 'Cát trắng mịn và biển xanh trong']],
    shops: [['Chợ Đông Hà & Chợ Đồng Hới', 'Khoai deo Hải Ninh, hồ tiêu Cùa, chè vằng La Vang, mực khô Nhật Lệ'], ['Đặc sản Quảng Trị', 'Nước mắm Bảo Ninh, mật ong rừng Phong Nha']],
    foods: [['Cháo canh cá lóc & Bánh bột lọc Mệ Xuân', 'Sợi bột mì dai ăn cùng cá lóc và ram giòn'], ['Bún hến Mai Xá & Hải sản biển Nhật Lệ', 'Đặc sản ẩm thực đậm đà miền Trung']],
    hotels: [['Sun Spa Resort Nhật Lệ', 5], ['Melia Vinpearl Đồng Hới', 5], ['Sài Gòn Đông Hà Hotel', 4]]
  },
  quangngai: {
    isCoastal: true, seaVi: 'Vùng biển Mỹ Khê - Sa Kỳ - Đảo Lý Sơn', seaEn: 'My Khe - Sa Ky - Ly Son Island Waters', aqi: 32,
    roads: ['Đường Quang Trung - Hùng Vương (TP. Quảng Ngãi)', 'Tỉnh lộ 622 (Đi Cảng Sa Kỳ)', 'Quốc lộ 24 (Đèo Violak - Măng Đen)'],
    spots: [['Đảo Lý Sơn (Cổng Tò Vò & Đỉnh Thới Lới)', 'Lý Sơn', 'Đảo núi lửa tuyệt đẹp với nước biển xanh ngọc bích'], ['Khu du lịch sinh thái Măng Đen & Thác Pa Sỹ', 'Măng Đen', 'Đồi thông mát lạnh quanh năm ví như Đà Lạt thứ hai'], ['Nhà thờ Gỗ Kon Tum & Bãi biển Mỹ Khê', 'Kon Tum / Quảng Ngãi', 'Di sản kiến trúc gỗ trăm năm và bờ biển hàng dương']],
    shops: [['Cảng Sa Kỳ & Chợ Quảng Ngãi', 'Tỏi Lý Sơn cô đơn, đường phèn, mạch nha, cá bống sông Trà'], ['Trung tâm Dược liệu Măng Đen', 'Sâm Ngọc Linh, mật ong rừng, rượu sim Măng Đen']],
    foods: [['Don Quảng Ngãi & Gỏi lá Kon Tum', 'Đặc sản độc đáo giao thoa giữa biển Lý Sơn và đại ngàn Tây Nguyên'], ['Cua Huỳnh Đế & Cơm lam gà nướng Măng Đen', 'Hải sản quý và ẩm thực núi rừng']],
    hotels: [['Golden Boutique Hotel Măng Đen', 4], ['Mường Thanh Holiday Lý Sơn', 4], ['Central Hotel Quảng Ngãi', 4]]
  },
  gialai: {
    isCoastal: true, seaVi: 'Vùng biển Quy Nhơn - Kỳ Co - Eo Gió', seaEn: 'Quy Nhon - Ky Co - Eo Gio Waters', aqi: 28,
    roads: ['Đường Xuân Diệu (Ven biển Quy Nhơn)', 'Quốc lộ 19 (Quy Nhơn - Pleiku)', 'Đường Hùng Vương - Phạm Văn Đồng (Pleiku)'],
    spots: [['Kỳ Co & Eo Gió (Quy Nhơn)', 'Quy Nhơn', 'Eo biển đá kỳ vĩ và bãi tắm nước trong vắt'], ['Biển Hồ T’Nưng & Chùa Minh Thành', 'Pleiku', 'Miệng núi lửa cổ ngập nước xanh biếc và chùa Á Đông tinh xảo'], ['Trung tâm Khám phá Khoa học ExploraScience', 'Quy Nhơn', 'Trải nghiệm thiên văn và khoa học trong nhà hiện đại']],
    shops: [['Chợ Đầm Quy Nhơn & Chợ Pleiku', 'Bánh ít lá gai, nem chợ Huyện, cà phê Gia Lai, bò một nắng Krông Pa'], ['Đặc sản Tây Nguyên - Xứ Nẫu', 'Rượu Bàu Đá, tiêu Chư Sê, mật ong rừng']],
    foods: [['Bánh xèo tôm nhảy Gia Vỹ & Bún chả cá Quy Nhơn', 'Đặc sản biển giòn rụm tươi ngon'], ['Phở khô Gia Lai (Phở hai tô Ngọc Sơn)', 'Sợi phở dai trộn tương đen ăn kèm nước dùng']],
    hotels: [['Anantara Quy Nhon Villas', 5], ['Fleur de Lys Hotel Quy Nhơn', 4], ['Hoàng Anh Gia Lai Hotel Pleiku', 4]]
  },
  daklak: {
    isCoastal: true, seaVi: 'Vùng biển Tuy Hòa - Gành Đá Đĩa - Vũng Rô', seaEn: 'Tuy Hoa - Ganh Da Dia - Vung Ro Waters', aqi: 28,
    roads: ['Đường Phan Chu Trinh - Lê Duẩn (Buôn Ma Thuột)', 'Quốc lộ 26 (Buôn Ma Thuột - Đông Bộ)', 'Đường Hùng Vương - Độc Lập (Tuy Hòa)'],
    spots: [['Bảo tàng Thế giới Cà phê', 'Buôn Ma Thuột', 'Kiến trúc nhà dài độc đáo và triển lãm lịch sử cà phê trong nhà'], ['Gành Đá Đĩa & Mũi Điện (Đại Lãnh)', 'Tuy An / Đông Hòa', 'Kỳ quan cột đá bazan và điểm đón bình minh sớm nhất'], ['Thác Dray Nur & Hồ Lắk', 'Krông Ana / Lắk', 'Dòng thác hùng vĩ và không gian văn hóa cồng chiêng Tây Nguyên']],
    shops: [['Làng Cà phê Trung Nguyên & Chợ Buôn Ma Thuột', 'Cà phê hạt rang mộc, ca cao, mật ong hoa cà phê'], ['Chợ Tuy Hòa', 'Bò một nắng muối kiến vàng, cá ngừ đại dương khô']],
    foods: [['Bún đỏ Buôn Ma Thuột & Gà nướng cơm lam', 'Đặc sản trứ danh phố núi Tây Nguyên'], ['Mắt cá ngừ đại dương hầm thuốc bắc (Bà Tám)', 'Món ngon nức tiếng vùng biển Tuy Hòa']],
    hotels: [['Mường Thanh Luxury Buôn Ma Thuột', 5], ['Rosa Alba Resort & Villas Tuy Hòa', 5], ['Stelia Beach Resort', 5]]
  },
  khanhhoa: {
    isCoastal: true, seaVi: 'Vịnh Nha Trang - Cam Ranh - Phan Rang - Trường Sa', seaEn: 'Nha Trang - Cam Ranh - Phan Rang - Spratly Islands', aqi: 30,
    roads: ['Đường Trần Phú (Ven biển Nha Trang)', 'Đại lộ Nguyễn Tất Thành (Đi Sân bay Cam Ranh)', 'Đường 16 Tháng 4 & Ven biển Vĩnh Hy (Phan Rang)'],
    spots: [['Tháp Bà Ponagar & Tháp Pô Klông Garai', 'Nha Trang / Phan Rang', 'Quần thể đền tháp Champa cổ kính bên biển'], ['Vịnh Nha Trang, Vịnh Vĩnh Hy & Hang Rái', 'Nha Trang / Ninh Hải', 'Vịnh biển tuyệt đẹp với rạn san hô cổ và bãi tắm xanh trong'], ['Viện Hải dương học Nha Trang', '01 Cầu Đá, Nha Trang', 'Khám phá hơn 20.000 mẫu vật sinh vật biển trong nhà']],
    shops: [['Chợ Đầm Nha Trang & Vườn Nho Phan Rang', 'Yến sào Khánh Hòa, mực một nắng, nho tươi & rượu nho Phan Rang, tỏi Phan Rang'], ['Showroom Yến Sào Khánh Hòa', 'Yến sào nguyên chất đóng hộp làm quà']],
    foods: [['Nem nướng Đặng Văn Quyên & Bún cá sứa Nha Trang', 'Đặc sản trứ danh phố biển'], ['Cơm gà Phan Rang & Hải sản Vịnh Vĩnh Hy', 'Hải sản tươi sống và thịt cừu nướng']],
    hotels: [['InterContinental Nha Trang', 5], ['Amanoi Resort Vĩnh Hy', 5], ['Sheraton Nha Trang Hotel & Spa', 5]]
  },
  lamdong: {
    isCoastal: true, seaVi: 'Vùng biển Mũi Né - Phan Thiết - Đảo Phú Quý', seaEn: 'Mui Ne - Phan Thiet - Phu Quy Island Waters', aqi: 24,
    roads: ['Đường Trần Phú - Hồ Xuân Hương (Đà Lạt)', 'Đèo Bảo Lộc & Quốc lộ 20', 'Đường Nguyễn Đình Chiểu (Mũi Né - Phan Thiết)'],
    spots: [['Hồ Xuân Hương, Đỉnh Langbiang & Dinh Bảo Đại', 'Đà Lạt', 'Khí hậu ôn đới mát lành quanh năm giữa rừng thông'], ['Đồi Cát Bay Mũi Né & Bàu Trắng', 'Phan Thiết', 'Cung đường ven biển và đồi cát trắng tuyệt đẹp'], ['Thác Liêng Nung & Hồ Tà Đùng', 'Gia Nghĩa', 'Được ví như Vịnh Hạ Long của Tây Nguyên']],
    shops: [['Chợ Đêm Đà Lạt & L’angfarm Store', 'Trà atiso, mứt dâu tây, hồng treo gió, cà phê Cầu Đất'], ['Chợ Phan Thiết', 'Nước mắm Phan Thiết, mực một nắng, thanh long sấy']],
    foods: [['Lẩu gà lá é & Bánh ướt lòng gà Đà Lạt', 'Ẩm thực ấm nóng giữa tiết trời se lạnh cao nguyên'], ['Bánh căn & Hải sản bờ kè Mũi Né', 'Món ngon dân dã ven biển Phan Thiết']],
    hotels: [['Ana Mandara Villas Dalat Resort & Spa', 5], ['Dalat Palace Heritage Hotel', 5], ['Anantara Mui Ne Resort', 5]]
  },
  dongnai: {
    isCoastal: false, seaVi: 'Đông Nam Bộ (không giáp biển)', seaEn: 'Southeast Inland', aqi: 60,
    roads: ['Quốc lộ 1A (Biên Hòa - Trảng Bom)', 'Quốc lộ 51 (Biên Hòa - Long Thành)', 'Quốc lộ 14 (Đồng Xoài - Chơn Thành)'],
    spots: [['Vườn Quốc gia Cát Tiên', 'Tân Phú', 'Rừng nguyên sinh đa dạng sinh học lý tưởng cho trekking'], ['Khu du lịch Bửu Long & Thác Giang Điền', 'Biên Hòa / Trảng Bom', 'Hồ Long Ẩn với vách đá soi bóng mặt nước'], ['Vườn Quốc gia Bù Gia Mập & Sóc Bom Bo', 'Đồng Nai (Bình Phước cũ)', 'Khám phá rừng đại ngàn Đông Nam Bộ']],
    shops: [['Chợ Biên Hòa & Làng Bưởi Tân Triều', 'Bưởi Tân Triều, rượu bưởi, hạt điều rang muối Bình Phước, gốm Biên Hòa'], ['Vườn ca cao Trọng Đức', 'Sô cô la và bột ca cao nguyên chất']],
    foods: [['Gỏi bưởi Tân Triều & Chả lụi Biên Hòa', 'Đặc sản thanh mát và món ăn đường phố nổi tiếng'], ['Lẩu tôm 5 Ri & Hạt điều rang muối', 'Hương vị ẩm thực đặc trưng miền Đông']],
    hotels: [['The Mira Central Park Hotel', 5], ['Aurora Hotel Plaza Biên Hòa', 4], ['Bom Bo Hotel Đồng Xoài', 4]]
  },
  camau: {
    isCoastal: true, seaVi: 'Vùng biển Mũi Cà Mau - Bạc Liêu - Đảo Hòn Khoai', seaEn: 'Ca Mau Cape - Bac Lieu - Hon Khoai Waters', aqi: 22,
    roads: ['Đường Hùng Vương - Trần Hưng Đạo (TP. Cà Mau)', 'Đường Hồ Chí Minh (Cà Mau - Năm Căn - Đất Mũi)', 'Đường Trần Phú (Bạc Liêu)'],
    spots: [['Mũi Cà Mau (Cột mốc GPS 0001)', 'Đất Mũi', 'Cực Nam Tổ quốc ngắm mặt trời mọc biển Đông và lặn biển Tây'], ['Vườn Quốc gia U Minh Hạ', 'U Minh', 'Rừng tràm nguyên sinh trù phú mật ong rừng'], ['Nhà Công tử Bạc Liêu & Cánh đồng Điện gió', 'Bạc Liêu', 'Kiến trúc cổ phương Tây và tuabin gió ven biển']],
    shops: [['Chợ Cà Mau & Chợ Bạc Liêu', 'Tôm khô Rạch Gốc, cua Cà Mau, ba khía muối, mật ong rừng U Minh, nhãn xuồng'], ['Đặc sản Minh Hải', 'Khô cá sặc bổi, bánh phồng tôm Năm Căn']],
    foods: [['Cua biển Cà Mau hấp bia / rang me', 'Cua gạch chắc thịt nổi tiếng ngon nhất cả nước'], ['Bún bò cay Bạc Liêu & Lẩu mắm U Minh', 'Hương vị đậm đà miền cuối trời Tổ quốc']],
    hotels: [['Mường Thanh Luxury Cà Mau', 5], ['Sài Gòn - Bạc Liêu Hotel', 4], ['Phú Cường Hotel Cà Mau', 4]]
  }
};

export function getProvinceProfile(provinceId: string, provinceName: string, provinceNameEn: string): ProvinceUtilityProfile {
  if (PROVINCE_PROFILES[provinceId]) {
    return PROVINCE_PROFILES[provinceId];
  }
  const extra = EXTRA_PROVINCE_METADATA[provinceId];
  if (extra) {
    return {
      provinceId,
      isCoastal: extra.isCoastal,
      seaAreaVi: extra.seaVi,
      seaAreaEn: extra.seaEn,
      baseAqi: extra.aqi,
      roads: extra.roads.map((r, i) => ({
        roadName: r,
        segment: `Tuyến trung tâm ${provinceName}`,
        segmentEn: `Central corridor ${provinceNameEn}`,
        baseCongestion: 40 + (i * 7) % 25,
        maxSpeed: i === 0 ? 50 : 60
      })),
      touristSpots: extra.spots.map(([name, area, desc], idx) => ({
        name,
        nameEn: name,
        area,
        type: idx === 0 ? 'nature' : 'culture',
        descriptionVi: desc,
        descriptionEn: desc,
        bestTimeVi: '07:30 - 17:00',
        bestTimeEn: '07:30 - 17:00'
      })),
      souvenirShops: extra.shops.map(([name, spec]) => ({
        name,
        specialtyVi: spec,
        specialtyEn: spec,
        address: `Trung tâm ${provinceName}`,
        hours: '07:30 - 21:00'
      })),
      diningSpots: extra.foods.map(([name, dish]) => ({
        name,
        dishVi: dish,
        dishEn: dish,
        address: `Trung tâm ${provinceName}`,
        priceRange: '50.000 - 250.000 đ'
      })),
      hotels: extra.hotels.map(([name, stars]) => ({
        name,
        stars,
        area: `Trung tâm ${provinceName}`,
        priceRange: stars >= 5 ? '2.200.000 - 4.500.000 đ/đêm' : '950.000 - 1.900.000 đ/đêm',
        highlightVi: `Cơ sở lưu trú uy tín tại ${provinceName}`,
        highlightEn: `Trusted accommodation in ${provinceNameEn}`
      }))
    };
  }

  // Fallback for any other unit
  return {
    provinceId,
    isCoastal: false,
    seaAreaVi: 'Nội địa',
    seaAreaEn: 'Inland',
    baseAqi: 42,
    roads: [
      { roadName: `Đường trung tâm ${provinceName}`, segment: 'Khu hành chính', segmentEn: 'Administrative Center', baseCongestion: 42, maxSpeed: 50 },
      { roadName: `Quốc lộ đi qua ${provinceName}`, segment: 'Cửa ngõ tỉnh', segmentEn: 'Provincial Gateway', baseCongestion: 35, maxSpeed: 70 }
    ],
    touristSpots: [
      { name: `Quảng trường & Di tích ${provinceName}`, nameEn: `${provinceNameEn} Central Landmark`, area: provinceName, type: 'culture', descriptionVi: `Điểm tham quan văn hóa tiêu biểu tại ${provinceName}.`, descriptionEn: `Cultural landmark in ${provinceNameEn}.`, bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00' }
    ],
    souvenirShops: [
      { name: `Chợ Đặc sản ${provinceName}`, specialtyVi: 'Nông sản địa phương và quà lưu niệm thủ công', specialtyEn: 'Local specialties and handicrafts', address: `Trung tâm ${provinceName}`, hours: '07:00 - 20:00' }
    ],
    diningSpots: [
      { name: `Nhà hàng Đặc sản ${provinceName}`, dishVi: 'Ẩm thực truyền thống địa phương', dishEn: 'Traditional local dishes', address: `Trung tâm ${provinceName}`, priceRange: '60.000 - 200.000 đ' }
    ],
    hotels: [
      { name: `Khách sạn Trung tâm ${provinceName}`, stars: 4, area: provinceName, priceRange: '900.000 - 1.800.000 đ/đêm', highlightVi: 'Vị trí thuận tiện đi lại và tham quan', highlightEn: 'Convenient central location', }
    ]
  };
}

/**
 * Compute exact hour-level meteorological & environmental snapshot
 * for a given station, province, elevation, date, and hour (0..23).
 */
export function computeHourlyDetailedWeather(
  station: StationForecast,
  provinceId: string,
  provinceName: string,
  provinceNameEn: string,
  elevationM: number,
  dateStr: string,
  hour: number
): HourlyDetailedWeather {
  const profile = getProvinceProfile(provinceId, provinceName, provinceNameEn);
  const [, monthStr, dayStr] = dateStr.split('-');
  const month = Number(monthStr) || 10;
  const day = Number(dayStr) || 1;

  // Deterministic pseudo-random seed per (province, date, hour)
  const seed = (provinceId.charCodeAt(0) * 31 + day * 17 + month * 13 + hour * 7) % 100;
  const microJitter = ((seed % 11) - 5) * 0.1;

  // Altitude adjustment relative to base station
  const altAdjustment = elevationM > 500 ? -Math.min(4.5, (elevationM - 300) / 300) : 0;

  // Diurnal temperature curve (coolest at 05:00, warmest at 14:00)
  const diurnalPhase = Math.sin(((hour - 5) / 18) * Math.PI);
  const clampedPhase = Math.max(0, diurnalPhase);
  const rawTemp = station.tempMin + clampedPhase * (station.tempMax - station.tempMin) + altAdjustment + microJitter;
  const tempC = Math.round(rawTemp * 10) / 10;

  // Diurnal humidity curve (highest at dawn, lowest mid-afternoon)
  const baseHum = station.humidity;
  const humShift = Math.round((0.5 - clampedPhase) * 18);
  const humidity = Math.max(35, Math.min(99, baseHum + humShift));

  // Dew point approximation (Magnus simplified)
  const dewPointC = Math.round((tempC - (100 - humidity) / 5) * 10) / 10;

  // Hourly rainfall distribution based on 24h total and tropical afternoon convection
  let rainWeight = 0.025;
  if (hour >= 14 && hour <= 19) rainWeight = 0.085;
  else if (hour >= 20 && hour <= 23) rainWeight = 0.05;
  else if (hour >= 0 && hour <= 4) rainWeight = 0.03;

  // If Central region in Oct-Nov heavy rain, rainfall is distributed more evenly
  if (station.rainMm24h > 120) {
    rainWeight = 0.042 + (hour >= 13 && hour <= 20 ? 0.025 : 0);
  }
  const rainMm = station.rainMm24h <= 0.5
    ? 0
    : Math.round(station.rainMm24h * rainWeight * (0.85 + (seed % 30) / 100) * 10) / 10;

  const rainProb = rainMm > 10
    ? Math.min(98, Math.max(70, station.pop))
    : rainMm > 2
    ? Math.min(90, Math.max(45, station.pop - 10))
    : rainMm > 0
    ? Math.min(60, Math.max(20, station.pop - 25))
    : Math.max(5, Math.min(25, station.pop - 30));

  let rainIntensityVi = 'Không mưa';
  let rainIntensityEn = 'No rain';
  if (rainMm >= 25) { rainIntensityVi = 'Mưa rất to'; rainIntensityEn = 'Very heavy rain'; }
  else if (rainMm >= 10) { rainIntensityVi = 'Mưa to'; rainIntensityEn = 'Heavy rain'; }
  else if (rainMm >= 3) { rainIntensityVi = 'Mưa vừa'; rainIntensityEn = 'Moderate rain'; }
  else if (rainMm > 0.2) { rainIntensityVi = 'Mưa nhỏ / Mưa rào nhẹ'; rainIntensityEn = 'Light rain / Drizzle'; }

  // Apparent temperature ("feels like")
  const feelsLikeC = Math.round((tempC + (humidity > 78 && tempC > 26 ? 2.4 : tempC < 18 ? -1.8 : 0.4)) * 10) / 10;

  // Hourly Wind & Beaufort
  const windDiurnalBoost = (hour >= 11 && hour <= 17) ? 1.15 : (hour >= 0 && hour <= 5) ? 0.82 : 1.0;
  const windSpeedKmh = Math.max(3, Math.round(station.windSpeedKmh * windDiurnalBoost + (seed % 5) - 2));
  const windSpeedMs = Math.round((windSpeedKmh / 3.6) * 10) / 10;
  const windGustKmh = Math.max(windSpeedKmh + 6, Math.round(station.windGustKmh * windDiurnalBoost));
  const beaufort = getBeaufortInfo(windSpeedKmh);
  const windAzimuthDeg = getWindAzimuth(station.windDirection);

  // Clouds & Visibility
  let cloudCoverPercent = 35;
  if (rainMm >= 10) cloudCoverPercent = 95;
  else if (rainMm > 0) cloudCoverPercent = 82;
  else if (station.weatherCode === 'cloudy' || station.weatherCode === 'fog') cloudCoverPercent = 72;
  else if (station.weatherCode === 'sunny_intervals') cloudCoverPercent = 45;
  else if (station.weatherCode === 'clear' || station.weatherCode === 'heatwave') cloudCoverPercent = 18;
  cloudCoverPercent = Math.min(100, Math.max(5, cloudCoverPercent + ((seed % 11) - 5)));

  let cloudTypeVi = 'Mây tích (Cumulus) rải rác';
  let cloudTypeEn = 'Scattered Cumulus';
  let cloudBaseM = 1200;
  if (rainMm >= 8 || station.weatherCode === 'thunderstorm' || station.weatherCode === 'heavy_rain') {
    cloudTypeVi = 'Mây vũ tích đối lưu sâu (Cumulonimbus)';
    cloudTypeEn = 'Deep Cumulonimbus (Storm clouds)';
    cloudBaseM = 450;
  } else if (cloudCoverPercent >= 75) {
    cloudTypeVi = 'Mây tầng trung & tầng thấp (Altostratus / Stratus)';
    cloudTypeEn = 'Altostratus & Low Stratus';
    cloudBaseM = 750;
  } else if (cloudCoverPercent <= 25) {
    cloudTypeVi = 'Trời quang, mây ti tầng cao (Cirrus)';
    cloudTypeEn = 'Mostly clear, high Cirrus';
    cloudBaseM = 6500;
  }

  const visibilityKm = rainMm >= 15 ? 2.5 : rainMm >= 3 ? 5.5 : (station.weatherCode === 'fog' && hour <= 8) ? 1.8 : 14;

  // UV index for the selected hour
  let uvIndex = 0;
  if (hour >= 6 && hour <= 17) {
    const uvCurve = Math.sin(((hour - 6) / 11) * Math.PI);
    const cloudAttenuation = 1 - (cloudCoverPercent / 100) * 0.65;
    uvIndex = Math.round(uvCurve * 10.5 * cloudAttenuation * 10) / 10;
  }

  // Thunderstorm & Lightning risk
  let lightningProb = 5;
  if (station.weatherCode === 'thunderstorm' || (rainMm >= 6 && hour >= 13 && hour <= 22)) {
    lightningProb = Math.min(92, 58 + Math.round(rainMm * 1.1));
  } else if (station.weatherCode === 'heavy_rain' || rainMm >= 3) {
    lightningProb = 42;
  } else if (month >= 5 && month <= 9 && hour >= 14 && hour <= 19 && tempC >= 30) {
    lightningProb = 28;
  }

  let lightningLevel: HourlyDetailedWeather['lightningLevel'] = 'none';
  let lightningLabelVi = 'Không có giông sét';
  let lightningLabelEn = 'No thunderstorm activity';
  let capeJkg = 180;

  if (lightningProb >= 60) {
    lightningLevel = 'high';
    lightningLabelVi = 'Cao — Mô hình: khả năng dông sét cao (tham khảo)';
    lightningLabelEn = 'High — Model: elevated lightning potential (reference)';
    capeJkg = 1850 + (seed * 8);
  } else if (lightningProb >= 35) {
    lightningLevel = 'moderate';
    lightningLabelVi = 'Trung bình — Có khả năng dông rải rác';
    lightningLabelEn = 'Moderate — Scattered lightning possible';
    capeJkg = 1050 + (seed * 5);
  } else if (lightningProb >= 15) {
    lightningLevel = 'low';
    lightningLabelVi = 'Thấp — Ít khả năng sét';
    lightningLabelEn = 'Low — Isolated convective risk';
    capeJkg = 520;
  }

  // Sea wave scale
  const isIsland =
    provinceId === 'danang' ||
    provinceId === 'khanhhoa' ||
    provinceId === 'angiang' ||
    provinceId === 'quangngai' ||
    provinceId === 'quangninh';
  const waveInfo = getWaveFromWind(windSpeedKmh, isIsland);

  // Air Quality Index (AQI)
  // Higher in major cities during dry rush hours or winter inversion; lower when raining or in highlands/islands
  const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 20);
  const rainWashFactor = rainMm >= 5 ? -28 : rainMm > 0 ? -14 : 0;
  const rushFactor = isRushHour ? 18 : (hour >= 1 && hour <= 5 ? -10 : 4);
  const winterInversion = (month >= 11 || month <= 2) && station.macroRegion === 'north' ? 22 : 0;
  const windDispersion = windSpeedKmh > 22 ? -12 : 0;

  const aqi = Math.max(12, Math.min(185, profile.baseAqi + rainWashFactor + rushFactor + winterInversion + windDispersion + ((seed % 9) - 4)));
  const pm25 = Math.round((aqi * 0.42) * 10) / 10;
  const pm10 = Math.round((pm25 * 1.65) * 10) / 10;
  const o3 = Math.round((25 + clampedPhase * 32) * 10) / 10;
  const no2 = Math.round((12 + (isRushHour ? 18 : 6)) * 10) / 10;

  let aqiCategory: HourlyDetailedWeather['aqiCategory'] = 'good';
  let aqiLabelVi = 'Tốt (Trong lành)';
  let aqiLabelEn = 'Good (Clean air)';
  let aqiAdviceVi = 'Không khí rất trong lành, thích hợp cho mọi hoạt động thể thao và vui chơi ngoài trời.';
  let aqiAdviceEn = 'Air quality is crisp and clean, ideal for all outdoor activities.';

  if (aqi > 150) {
    aqiCategory = 'unhealthy';
    aqiLabelVi = 'Xấu (Không tốt cho sức khỏe)';
    aqiLabelEn = 'Unhealthy';
    aqiAdviceVi = 'Hạn chế vận động mạnh ngoài trời; nên đeo khẩu trang lọc bụi mịn PM2.5 khi di chuyển.';
    aqiAdviceEn = 'Reduce prolonged outdoor exertion; wear a PM2.5 filtering mask.';
  } else if (aqi > 100) {
    aqiCategory = 'unhealthy_sensitive';
    aqiLabelVi = 'Kém (Nhạy cảm)';
    aqiLabelEn = 'Unhealthy for Sensitive Groups';
    aqiAdviceVi = 'Người có bệnh hô hấp, trẻ em và người cao tuổi nên hạn chế ở ngoài đường quá lâu.';
    aqiAdviceEn = 'Sensitive groups, children, and elderly should limit extended outdoor exposure.';
  } else if (aqi > 50) {
    aqiCategory = 'moderate';
    aqiLabelVi = 'Trung bình';
    aqiLabelEn = 'Moderate';
    aqiAdviceVi = 'Chất lượng không khí chấp nhận được; nhóm nhạy cảm nên theo dõi nếu có triệu chứng hô hấp.';
    aqiAdviceEn = 'Acceptable air quality; unusually sensitive individuals should monitor symptoms.';
  }

  // Dynamic hourly condition summary
  let conditionVi = station.conditionSummary;
  let conditionEn = station.conditionSummaryEn;
  if (rainMm >= 12) {
    conditionVi = lightningLevel === 'high' ? 'Mưa to kèm dông sét mạnh' : 'Mưa vừa đến mưa to';
    conditionEn = lightningLevel === 'high' ? 'Heavy rain with thunderstorms' : 'Moderate to heavy rain';
  } else if (rainMm > 0.3) {
    conditionVi = 'Có mưa rào nhẹ, trời nhiều mây';
    conditionEn = 'Light rain showers, mostly cloudy';
  } else if (hour >= 19 || hour <= 5) {
    conditionVi = cloudCoverPercent > 65 ? 'Đêm nhiều mây, không mưa' : 'Đêm ít mây, trời thoáng mát';
    conditionEn = cloudCoverPercent > 65 ? 'Cloudy night, dry' : 'Clear to partly cloudy night';
  } else if (cloudCoverPercent <= 30) {
    conditionVi = tempC >= 34 ? 'Trời nắng gắt, ít mây' : 'Trời nắng đẹp, ít mây';
    conditionEn = tempC >= 34 ? 'Hot and sunny' : 'Sunny and clear';
  } else {
    conditionVi = 'Có mây, nắng gián đoạn, tạnh ráo';
    conditionEn = 'Partly cloudy, dry';
  }

  return {
    hour,
    hourLabel: `${hour.toString().padStart(2, '0')}:00`,
    tempC,
    feelsLikeC,
    humidity,
    dewPointC,
    pressureHpa: station.pressureHpa,
    rainMm,
    rainProb,
    rainIntensityVi,
    rainIntensityEn,
    windSpeedKmh,
    windSpeedMs,
    windGustKmh,
    windDirection: station.windDirection,
    windAzimuthDeg,
    beaufortLevel: beaufort.level,
    beaufortLabelVi: beaufort.labelVi,
    beaufortLabelEn: beaufort.labelEn,
    cloudCoverPercent,
    cloudTypeVi,
    cloudTypeEn,
    cloudBaseM,
    visibilityKm,
    uvIndex,
    lightningProb,
    lightningLevel,
    lightningLabelVi,
    lightningLabelEn,
    capeJkg,
    waveLevel: waveInfo.level,
    waveHeightM: waveInfo.height,
    wavePeriodSec: waveInfo.period,
    seaStateVi: waveInfo.vi,
    seaStateEn: waveInfo.en,
    isCoastalProvince: profile.isCoastal,
    seaAreaLabelVi: profile.seaAreaVi,
    seaAreaLabelEn: profile.seaAreaEn,
    aqi,
    aqiCategory,
    aqiLabelVi,
    aqiLabelEn,
    pm25,
    pm10,
    o3,
    no2,
    aqiAdviceVi,
    aqiAdviceEn,
    conditionVi,
    conditionEn,
    dataSource: 'seasonal_projection',
    sourceProvider: 'GoodEather S2S Climate Model'
  };
}

function degToWindDirLabel(deg: number): string {
  const dirs = ['Bắc (N)', 'Đông Bắc (NE)', 'Đông (E)', 'Đông Nam (SE)', 'Nam (S)', 'Tây Nam (SW)', 'Tây (W)', 'Tây Bắc (NW)'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

function getWaveFromHeightMeters(hm: number, periodSec: number): { level: number; height: string; period: number; vi: string; en: string } {
  const rounded = Math.round(hm * 10) / 10;
  const hLabel = `${Math.max(0.1, Math.round((hm * 0.85) * 10) / 10)} – ${Math.max(0.2, Math.round((hm * 1.15) * 10) / 10)} m`;
  const p = Math.max(2, Math.round(periodSec || 5));
  if (rounded <= 0.1) return { level: 1, height: hLabel, period: p, vi: 'Sóng cấp 1 — Biển êm gợn lăn tăn', en: 'Douglas 1 — Calm (rippled)' };
  if (rounded <= 0.5) return { level: 2, height: hLabel, period: p, vi: 'Sóng cấp 2 — Biển gợn nhẹ', en: 'Douglas 2 — Smooth wavelets' };
  if (rounded <= 1.25) return { level: 3, height: hLabel, period: p, vi: 'Sóng cấp 3 — Sóng nhỏ, hơi gợn', en: 'Douglas 3 — Slight seas' };
  if (rounded <= 2.5) return { level: 4, height: hLabel, period: p, vi: 'Sóng cấp 4 — Biển động nhẹ', en: 'Douglas 4 — Moderate seas' };
  if (rounded <= 4.0) return { level: 5, height: hLabel, period: p, vi: 'Sóng cấp 5 — Biển động', en: 'Douglas 5 — Rough seas' };
  if (rounded <= 6.0) return { level: 6, height: hLabel, period: p, vi: 'Sóng cấp 6 — Biển động mạnh', en: 'Douglas 6 — Very rough seas' };
  return { level: 7, height: hLabel, period: p, vi: 'Sóng cấp 7 — Biển động dữ dội', en: 'Douglas 7 — High seas' };
}

function describeWmoCode(code: number, tempC: number, rainMm: number): { vi: string; en: string } {
  if (code >= 95) return { vi: 'Có dông sét mạnh kèm mưa rào', en: 'Thunderstorm with lightning' };
  if (code >= 80 || rainMm >= 8) return { vi: 'Mưa rào và dông rải rác', en: 'Heavy rain showers' };
  if (code >= 61 || code >= 51 || rainMm > 0.2) return { vi: 'Có mưa nhỏ đến mưa vừa', en: 'Light to moderate rain' };
  if (code === 45 || code === 48) return { vi: 'Sương mù và ẩm thấp', en: 'Fog and mist' };
  if (code === 3) return { vi: 'Trời nhiều mây âm u', en: 'Overcast skies' };
  if (code === 2 || code === 1) return { vi: 'Có mây, nắng gián đoạn', en: 'Partly cloudy' };
  return tempC >= 34 ? { vi: 'Trời nắng nóng, ít mây', en: 'Hot and mostly clear' } : { vi: 'Trời quang mây, nắng đẹp', en: 'Clear and sunny' };
}

/**
 * Merges live Open-Meteo (ECMWF/GFS/ICON + CAMS Air Quality + Marine Wave)
 * telemetry into the baseline hourly meteorological model when available.
 */
export function mergeLiveTelemetryIntoHourly(
  base: HourlyDetailedWeather,
  live: LiveTelemetryPayload | null | undefined
): HourlyDetailedWeather {
  if (!live || !live.available) return base;

  const tempC = typeof live.tempC === 'number' ? Math.round(live.tempC * 10) / 10 : base.tempC;
  const feelsLikeC = typeof live.feelsLikeC === 'number' ? Math.round(live.feelsLikeC * 10) / 10 : base.feelsLikeC;
  const humidity = typeof live.humidity === 'number' ? Math.round(live.humidity) : base.humidity;
  const dewPointC = typeof live.dewPointC === 'number' ? Math.round(live.dewPointC * 10) / 10 : base.dewPointC;
  const pressureHpa = typeof live.pressureHpa === 'number' ? Math.round(live.pressureHpa) : base.pressureHpa;
  const rainMm = typeof live.rainMm === 'number' ? Math.round(live.rainMm * 10) / 10 : base.rainMm;
  const rainProb = typeof live.rainProb === 'number' ? Math.round(live.rainProb) : base.rainProb;

  let rainIntensityVi = 'Không mưa';
  let rainIntensityEn = 'No rain';
  if (rainMm >= 25) { rainIntensityVi = 'Mưa rất to'; rainIntensityEn = 'Very heavy rain'; }
  else if (rainMm >= 10) { rainIntensityVi = 'Mưa to'; rainIntensityEn = 'Heavy rain'; }
  else if (rainMm >= 3) { rainIntensityVi = 'Mưa vừa'; rainIntensityEn = 'Moderate rain'; }
  else if (rainMm > 0.1) { rainIntensityVi = 'Mưa nhỏ / Mưa rào nhẹ'; rainIntensityEn = 'Light rain / Drizzle'; }

  const windSpeedKmh = typeof live.windSpeedKmh === 'number' ? Math.max(1, Math.round(live.windSpeedKmh)) : base.windSpeedKmh;
  const windSpeedMs = Math.round((windSpeedKmh / 3.6) * 10) / 10;
  const windGustKmh = typeof live.windGustKmh === 'number' ? Math.max(windSpeedKmh, Math.round(live.windGustKmh)) : base.windGustKmh;
  const beaufort = getBeaufortInfo(windSpeedKmh);
  const windAzimuthDeg = typeof live.windAzimuthDeg === 'number' ? Math.round(live.windAzimuthDeg) : base.windAzimuthDeg;
  const windDirection = typeof live.windAzimuthDeg === 'number' ? degToWindDirLabel(windAzimuthDeg) : base.windDirection;

  const cloudCoverPercent = typeof live.cloudCoverPercent === 'number' ? Math.round(live.cloudCoverPercent) : base.cloudCoverPercent;
  const visibilityKm = typeof live.visibilityKm === 'number' ? Math.round(live.visibilityKm * 10) / 10 : base.visibilityKm;
  const uvIndex = typeof live.uvIndex === 'number' ? Math.round(live.uvIndex * 10) / 10 : base.uvIndex;

  let cloudTypeVi = base.cloudTypeVi;
  let cloudTypeEn = base.cloudTypeEn;
  let cloudBaseM = base.cloudBaseM;
  if (rainMm >= 8 || (typeof live.weatherCodeWmo === 'number' && live.weatherCodeWmo >= 95)) {
    cloudTypeVi = 'Mây vũ tích đối lưu sâu (Cumulonimbus)';
    cloudTypeEn = 'Deep Cumulonimbus (Storm clouds)';
    cloudBaseM = 450;
  } else if (cloudCoverPercent >= 75) {
    cloudTypeVi = 'Mây tầng trung & tầng thấp (Altostratus / Stratus)';
    cloudTypeEn = 'Altostratus & Low Stratus';
    cloudBaseM = 750;
  } else if (cloudCoverPercent <= 25) {
    cloudTypeVi = 'Trời quang, mây ti tầng cao (Cirrus)';
    cloudTypeEn = 'Mostly clear, high Cirrus';
    cloudBaseM = 6500;
  }

  const capeJkg = typeof live.capeJkg === 'number' ? Math.round(live.capeJkg) : base.capeJkg;
  let lightningProb = base.lightningProb;
  if (typeof live.weatherCodeWmo === 'number' && live.weatherCodeWmo >= 95) {
    lightningProb = Math.max(75, rainProb);
  } else if (capeJkg >= 1500 && rainMm >= 2) {
    lightningProb = Math.max(60, lightningProb);
  } else if (capeJkg >= 900 && rainProb >= 40) {
    lightningProb = Math.max(38, lightningProb);
  } else if (rainMm === 0 && cloudCoverPercent < 40) {
    lightningProb = 5;
  }

  let lightningLevel: HourlyDetailedWeather['lightningLevel'] = 'none';
  let lightningLabelVi = 'Không có giông sét';
  let lightningLabelEn = 'No thunderstorm activity';
  if (lightningProb >= 60) {
    lightningLevel = 'high';
    lightningLabelVi = 'Cao — Mô hình: khả năng dông sét cao (tham khảo)';
    lightningLabelEn = 'High — Model: elevated lightning potential (reference)';
  } else if (lightningProb >= 35) {
    lightningLevel = 'moderate';
    lightningLabelVi = 'Trung bình — Có khả năng dông rải rác';
    lightningLabelEn = 'Moderate — Scattered lightning possible';
  } else if (lightningProb >= 15) {
    lightningLevel = 'low';
    lightningLabelVi = 'Thấp — Ít khả năng sét';
    lightningLabelEn = 'Low — Isolated convective risk';
  }

  const waveInfo =
    typeof live.waveHeightMeters === 'number'
      ? getWaveFromHeightMeters(live.waveHeightMeters, live.wavePeriodSec || 5)
      : getWaveFromWind(windSpeedKmh, false);

  const aqi = typeof live.aqi === 'number' ? Math.max(5, Math.round(live.aqi)) : base.aqi;
  const pm25 = typeof live.pm25 === 'number' ? Math.round(live.pm25 * 10) / 10 : base.pm25;
  const pm10 = typeof live.pm10 === 'number' ? Math.round(live.pm10 * 10) / 10 : base.pm10;
  const o3 = typeof live.o3 === 'number' ? Math.round(live.o3 * 10) / 10 : base.o3;
  const no2 = typeof live.no2 === 'number' ? Math.round(live.no2 * 10) / 10 : base.no2;

  let aqiCategory: HourlyDetailedWeather['aqiCategory'] = 'good';
  let aqiLabelVi = 'Tốt (Trong lành)';
  let aqiLabelEn = 'Good (Clean air)';
  let aqiAdviceVi = 'Không khí rất trong lành, thích hợp cho mọi hoạt động thể thao và vui chơi ngoài trời.';
  let aqiAdviceEn = 'Air quality is crisp and clean, ideal for all outdoor activities.';

  if (aqi > 150) {
    aqiCategory = 'unhealthy';
    aqiLabelVi = 'Xấu (Không tốt cho sức khỏe)';
    aqiLabelEn = 'Unhealthy';
    aqiAdviceVi = 'Hạn chế vận động mạnh ngoài trời; nên đeo khẩu trang lọc bụi mịn PM2.5 khi di chuyển.';
    aqiAdviceEn = 'Reduce prolonged outdoor exertion; wear a PM2.5 filtering mask.';
  } else if (aqi > 100) {
    aqiCategory = 'unhealthy_sensitive';
    aqiLabelVi = 'Kém (Nhạy cảm)';
    aqiLabelEn = 'Unhealthy for Sensitive Groups';
    aqiAdviceVi = 'Người có bệnh hô hấp, trẻ em và người cao tuổi nên hạn chế ở ngoài đường quá lâu.';
    aqiAdviceEn = 'Sensitive groups, children, and elderly should limit extended outdoor exposure.';
  } else if (aqi > 50) {
    aqiCategory = 'moderate';
    aqiLabelVi = 'Trung bình';
    aqiLabelEn = 'Moderate';
    aqiAdviceVi = 'Chất lượng không khí chấp nhận được; nhóm nhạy cảm nên theo dõi nếu có triệu chứng hô hấp.';
    aqiAdviceEn = 'Acceptable air quality; unusually sensitive individuals should monitor symptoms.';
  }

  const wmoCond =
    typeof live.weatherCodeWmo === 'number'
      ? describeWmoCode(live.weatherCodeWmo, tempC, rainMm)
      : { vi: base.conditionVi, en: base.conditionEn };

  return {
    ...base,
    tempC,
    feelsLikeC,
    humidity,
    dewPointC,
    pressureHpa,
    rainMm,
    rainProb,
    rainIntensityVi,
    rainIntensityEn,
    windSpeedKmh,
    windSpeedMs,
    windGustKmh,
    windDirection,
    windAzimuthDeg,
    beaufortLevel: beaufort.level,
    beaufortLabelVi: beaufort.labelVi,
    beaufortLabelEn: beaufort.labelEn,
    cloudCoverPercent,
    cloudTypeVi,
    cloudTypeEn,
    cloudBaseM,
    visibilityKm,
    uvIndex,
    lightningProb,
    lightningLevel,
    lightningLabelVi,
    lightningLabelEn,
    capeJkg,
    waveLevel: waveInfo.level,
    waveHeightM: waveInfo.height,
    wavePeriodSec: waveInfo.period,
    seaStateVi: waveInfo.vi,
    seaStateEn: waveInfo.en,
    aqi,
    aqiCategory,
    aqiLabelVi,
    aqiLabelEn,
    pm25,
    pm10,
    o3,
    no2,
    aqiAdviceVi,
    aqiAdviceEn,
    conditionVi: wmoCond.vi,
    conditionEn: wmoCond.en,
    dataSource: 'live_nwp',
    sourceProvider: live.provider || 'Open-Meteo (ECMWF/GFS) & CAMS'
  };
}

/**
 * Compute realistic traffic density across key roads of the province
 * factoring in exact hour of day, day of week, and rainfall/flooding conditions.
 */
export function computeRoadTrafficForHour(
  provinceId: string,
  provinceName: string,
  provinceNameEn: string,
  dateStr: string,
  hour: number,
  rainMm: number
): RoadTrafficItem[] {
  const profile = getProvinceProfile(provinceId, provinceName, provinceNameEn);
  const d = new Date(dateStr);
  const dayOfWeek = isNaN(d.getTime()) ? 2 : d.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Time-of-day traffic multiplier
  let hourMultiplier = 0.65;
  if (hour >= 7 && hour <= 8) hourMultiplier = isWeekend ? 0.72 : 1.25;
  else if (hour >= 9 && hour <= 11) hourMultiplier = 0.85;
  else if (hour >= 12 && hour <= 13) hourMultiplier = 0.78;
  else if (hour >= 14 && hour <= 16) hourMultiplier = 0.88;
  else if (hour >= 17 && hour <= 19) hourMultiplier = isWeekend ? 0.95 : 1.32;
  else if (hour >= 20 && hour <= 22) hourMultiplier = isWeekend ? 0.82 : 0.68;
  else hourMultiplier = 0.28; // Night 23h - 06h

  const rainPenalty = rainMm >= 15 ? 24 : rainMm >= 4 ? 14 : rainMm > 0 ? 6 : 0;

  return profile.roads.map((road, idx) => {
    const rawCong = Math.round(road.baseCongestion * hourMultiplier + rainPenalty + ((idx * 3 + hour) % 7) - 3);
    const congestionPercent = Math.max(8, Math.min(98, rawCong));
    const speedFactor = Math.max(0.18, 1 - (congestionPercent / 115));
    const avgSpeedKmh = Math.max(8, Math.round(road.maxSpeed * speedFactor));

    let status: RoadTrafficItem['status'] = 'clear';
    let statusLabelVi = 'Thông thoáng';
    let statusLabelEn = 'Clear';
    let noteVi = 'Lưu thông thuận lợi đúng tốc độ thiết kế.';
    let noteEn = 'Smooth traffic flow at normal speeds.';

    if (congestionPercent >= 80) {
      status = 'congested';
      statusLabelVi = rainMm >= 8 ? 'Ùn ứ chậm do mưa' : 'Ùn tắc cao điểm';
      statusLabelEn = rainMm >= 8 ? 'Slow due to heavy rain' : 'Heavy congestion';
      noteVi = rainMm >= 8
        ? 'Mặt đường trơn trượt, tầm nhìn giảm và mật độ xe dồn cao.'
        : 'Mật độ phương tiện rất đông, nên cân nhắc lộ trình thay thế.';
      noteEn = rainMm >= 8
        ? 'Wet pavement and reduced visibility slowing traffic.'
        : 'Heavy peak traffic; consider an alternate route.';
    } else if (congestionPercent >= 62) {
      status = 'busy';
      statusLabelVi = 'Đông đúc';
      statusLabelEn = 'Busy';
      noteVi = 'Di chuyển chậm tại các nút giao và đèn tín hiệu.';
      noteEn = 'Slower flow near major intersections.';
    } else if (congestionPercent >= 40) {
      status = 'moderate';
      statusLabelVi = 'Trung bình';
      statusLabelEn = 'Moderate';
      noteVi = 'Lưu lượng xe vừa phải, di chuyển ổn định.';
      noteEn = 'Moderate traffic volume, steady speed.';
    }

    return {
      id: `${provinceId}-road-${idx}`,
      roadName: road.roadName,
      segment: road.segment,
      segmentEn: road.segmentEn,
      congestionPercent,
      avgSpeedKmh,
      status,
      statusLabelVi,
      statusLabelEn,
      noteVi,
      noteEn
    };
  });
}
