/**
 * Accurate Vietnamese Lunar Calendar & Major National Holidays Database
 * Implements Solar to Lunar conversion for Vietnam timezone (UTC+7)
 * Developed for GoodEather System by Roger Chen
 */

export interface LunarDateInfo {
  solarDate: string; // YYYY-MM-DD
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  isLeapMonth: boolean;
  canChiDay: string;
  canChiMonth: string;
  canChiYear: string;
  solarTerm: string; // Tiết khí
  lunarFormattedVi: string;
  lunarFormattedEn: string;
}

export interface VietnamHoliday {
  id: string;
  nameVi: string;
  nameEn: string;
  type: 'solar' | 'lunar';
  day: number;
  month: number;
  descriptionVi: string;
  descriptionEn: string;
  isPublicHoliday: boolean; // Nghỉ lễ chính thức
  bannerBadge: string;
}

// Fixed Solar Holidays in Vietnam
export const VIETNAM_SOLAR_HOLIDAYS: VietnamHoliday[] = [
  {
    id: 'solar-new-year',
    nameVi: 'Tết Dương Lịch (Tết Tây)',
    nameEn: 'International New Year Day',
    type: 'solar',
    day: 1,
    month: 1,
    descriptionVi: 'Ngày khởi đầu năm mới dương lịch, kỳ nghỉ lễ chính thức trên toàn quốc.',
    descriptionEn: 'National public holiday marking the first day of the Gregorian calendar year.',
    isPublicHoliday: true,
    bannerBadge: '🎉 Nghỉ Lễ Quốc Gia'
  },
  {
    id: 'cpv-founding',
    nameVi: 'Ngày thành lập Đảng Cộng sản Việt Nam (03/02)',
    nameEn: 'Communist Party of Vietnam Foundation Day',
    type: 'solar',
    day: 3,
    month: 2,
    descriptionVi: 'Kỷ niệm ngày thành lập Đảng Cộng sản Việt Nam năm 1930.',
    descriptionEn: 'Commemoration of the founding of the Communist Party of Vietnam in 1930.',
    isPublicHoliday: false,
    bannerBadge: '⭐ Kỷ Niệm Lịch Sử'
  },
  {
    id: 'valentines-day',
    nameVi: 'Lễ Tình Nhân (Valentine)',
    nameEn: "Valentine's Day",
    type: 'solar',
    day: 14,
    month: 2,
    descriptionVi: 'Ngày lễ tình yêu dành cho các cặp đôi.',
    descriptionEn: 'Celebration of love and romance across cities.',
    isPublicHoliday: false,
    bannerBadge: '💖 Ngày Lễ Tình Yêu'
  },
  {
    id: 'doctors-day',
    nameVi: 'Ngày Thầy thuốc Việt Nam',
    nameEn: "Vietnam Physicians' Day",
    type: 'solar',
    day: 27,
    month: 2,
    descriptionVi: 'Tôn vinh các y bác sĩ và cán bộ ngành y tế cả nước.',
    descriptionEn: 'Honoring medical professionals and healthcare workers.',
    isPublicHoliday: false,
    bannerBadge: '🩺 Ngày Tôn Vinh Y Bác Sĩ'
  },
  {
    id: 'womens-day',
    nameVi: 'Ngày Quốc tế Phụ nữ (08/03)',
    nameEn: "International Women's Day",
    type: 'solar',
    day: 8,
    month: 3,
    descriptionVi: 'Ngày tôn vinh và tri ân phái đẹp toàn cầu.',
    descriptionEn: 'Celebrating women and their achievements.',
    isPublicHoliday: false,
    bannerBadge: '💐 Tri Ân Phụ Nữ'
  },
  {
    id: 'youth-union',
    nameVi: 'Ngày thành lập Đoàn TNCS Hồ Chí Minh (26/03)',
    nameEn: 'Ho Chi Minh Communist Youth Union Day',
    type: 'solar',
    day: 26,
    month: 3,
    descriptionVi: 'Tháng thanh niên và kỷ niệm ngày thành lập Đoàn 1931.',
    descriptionEn: 'Commemorating the founding of the youth union.',
    isPublicHoliday: false,
    bannerBadge: '🔥 Ngày Thanh Niên'
  },
  {
    id: 'reunification-day',
    nameVi: 'Ngày Giải phóng miền Nam, Thống nhất đất nước (30/04)',
    nameEn: 'Reunification Day (Liberation Day)',
    type: 'solar',
    day: 30,
    month: 4,
    descriptionVi: 'Đại lễ kỷ niệm chiến thắng mùa xuân 1975, non sông liền một dải.',
    descriptionEn: 'Major national holiday celebrating the reunification of North and South Vietnam in 1975.',
    isPublicHoliday: true,
    bannerBadge: '🇻🇳 ĐẠI LỄ NGHỈ TOÀN QUỐC'
  },
  {
    id: 'labor-day',
    nameVi: 'Ngày Quốc tế Lao động (01/05)',
    nameEn: 'International Workers Day',
    type: 'solar',
    day: 1,
    month: 5,
    descriptionVi: 'Ngày tôn vinh giai cấp công nhân và người lao động toàn thế giới.',
    descriptionEn: 'International Labor Day holiday across the nation.',
    isPublicHoliday: true,
    bannerBadge: '⚒️ NGHỈ LỄ QUỐC TẾ LAO ĐỘNG'
  },
  {
    id: 'dien-bien-phu',
    nameVi: 'Chiến thắng Điện Biên Phủ (07/05)',
    nameEn: 'Dien Bien Phu Victory Day',
    type: 'solar',
    day: 7,
    month: 5,
    descriptionVi: 'Kỷ niệm chiến thắng lịch sử Điện Biên Phủ lừng lẫy năm châu.',
    descriptionEn: 'Historic victory of Dien Bien Phu in 1954.',
    isPublicHoliday: false,
    bannerBadge: '⭐ Kỷ Niệm Lịch Sử'
  },
  {
    id: 'ho-chi-minh-birthday',
    nameVi: 'Kỷ niệm ngày sinh Chủ tịch Hồ Chí Minh (19/05)',
    nameEn: "President Ho Chi Minh's Birthday",
    type: 'solar',
    day: 19,
    month: 5,
    descriptionVi: 'Kỷ niệm ngày sinh của Vị lãnh tụ vĩ đại của dân tộc Việt Nam.',
    descriptionEn: 'Commemoration of the birth of President Ho Chi Minh (1890).',
    isPublicHoliday: false,
    bannerBadge: '⭐ Ngày Kỷ Niệm Lớn'
  },
  {
    id: 'childrens-day',
    nameVi: 'Ngày Quốc tế Thiếu nhi (01/06)',
    nameEn: "International Children's Day",
    type: 'solar',
    day: 1,
    month: 6,
    descriptionVi: 'Ngày hội vui chơi của trẻ em khắp ba miền đất nước.',
    descriptionEn: 'Celebration of youth and children throughout the country.',
    isPublicHoliday: false,
    bannerBadge: '🎈 Ngày Trẻ Em'
  },
  {
    id: 'war-invalids-day',
    nameVi: 'Ngày Thương binh Liệt sĩ (27/07)',
    nameEn: "War Invalids and Martyrs' Day",
    type: 'solar',
    day: 27,
    month: 7,
    descriptionVi: 'Ngày đền ơn đáp nghĩa, tưởng nhớ các anh hùng liệt sĩ đã hy sinh vì Tổ quốc.',
    descriptionEn: 'National tribute honoring fallen soldiers and wounded veterans.',
    isPublicHoliday: false,
    bannerBadge: '🕯️ Đền Ơn Đáp Nghĩa'
  },
  {
    id: 'august-revolution',
    nameVi: 'Kỷ niệm Cách mạng Tháng Tám (19/08)',
    nameEn: 'August Revolution Commemoration Day',
    type: 'solar',
    day: 19,
    month: 8,
    descriptionVi: 'Thắng lợi lịch sử của cuộc Tổng khởi nghĩa Cách mạng Tháng Tám 1945.',
    descriptionEn: 'Victory of the August 1945 General Uprising.',
    isPublicHoliday: false,
    bannerBadge: '⭐ Kỷ Niệm Cách Mạng'
  },
  {
    id: 'national-day',
    nameVi: 'Ngày Quốc khánh Nước CHXHCN Việt Nam (02/09)',
    nameEn: 'National Day of the Socialist Republic of Vietnam',
    type: 'solar',
    day: 2,
    month: 9,
    descriptionVi: 'Bác Hồ đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình lịch sử năm 1945. Kỳ nghỉ lễ lớn toàn quốc.',
    descriptionEn: 'Declaration of Independence in Ba Dinh Square (1945). Major public national holiday.',
    isPublicHoliday: true,
    bannerBadge: '🇻🇳 ĐẠI LỄ QUỐC KHÁNH 02/09'
  },
  {
    id: 'capital-liberation',
    nameVi: 'Ngày Giải phóng Thủ đô Hà Nội (10/10)',
    nameEn: 'Hanoi Capital Liberation Day',
    type: 'solar',
    day: 10,
    month: 10,
    descriptionVi: 'Kỷ niệm đoàn quân tiến về giải phóng Thủ đô ngàn năm văn hiến ngày 10/10/1954.',
    descriptionEn: 'Commemorating the historic liberation of Hanoi on October 10, 1954.',
    isPublicHoliday: false,
    bannerBadge: '🏰 Ngày Lễ Thủ Đô'
  },
  {
    id: 'vietnam-women-day',
    nameVi: 'Ngày Phụ nữ Việt Nam (20/10)',
    nameEn: 'Vietnamese Women Day',
    type: 'solar',
    day: 20,
    month: 10,
    descriptionVi: 'Tôn vinh người phụ nữ Việt Nam kiên cường, đảm đang, nhân hậu.',
    descriptionEn: 'Honoring the strength and contributions of Vietnamese women.',
    isPublicHoliday: false,
    bannerBadge: '🌹 Ngày Phụ Nữ Việt Nam'
  },
  {
    id: 'teachers-day',
    nameVi: 'Ngày Nhà giáo Việt Nam (20/11)',
    nameEn: 'Vietnamese Teachers Day',
    type: 'solar',
    day: 20,
    month: 11,
    descriptionVi: 'Truyền thống tôn sư trọng đạo, tri ân thầy cô giáo trên khắp cả nước.',
    descriptionEn: 'National day honoring educators and teachers.',
    isPublicHoliday: false,
    bannerBadge: '📚 Ngày Nhà Giáo'
  },
  {
    id: 'army-day',
    nameVi: 'Ngày thành lập Quân đội Nhân dân Việt Nam (22/12)',
    nameEn: "People's Army of Vietnam Day",
    type: 'solar',
    day: 22,
    month: 12,
    descriptionVi: 'Ngày hội Quốc phòng toàn dân và kỷ niệm thành lập Quân đội Nhân dân Việt Nam năm 1944.',
    descriptionEn: 'Founding anniversary of the Vietnam Peoples Army in 1944.',
    isPublicHoliday: false,
    bannerBadge: '⭐ Quốc Phòng Toàn Dân'
  },
  {
    id: 'christmas-day',
    nameVi: 'Lễ Giáng Sinh (Noel 24-25/12)',
    nameEn: 'Christmas Eve & Christmas Day',
    type: 'solar',
    day: 24,
    month: 12,
    descriptionVi: 'Đêm Giáng sinh an lành và ngày hội ấm áp tại các nhà thờ và đô thị lớn.',
    descriptionEn: 'Christmas celebrations across major cities and cathedrals.',
    isPublicHoliday: false,
    bannerBadge: '🎄 Lễ Giáng Sinh'
  }
];

// Traditional Lunar Holidays in Vietnam (Theo lịch Âm)
export const VIETNAM_LUNAR_HOLIDAYS: VietnamHoliday[] = [
  {
    id: 'kitchen-gods',
    nameVi: 'Tết Ông Công Ông Táo (23 tháng Chạp)',
    nameEn: 'Kitchen Gods Day (23rd of Lunar December)',
    type: 'lunar',
    day: 23,
    month: 12,
    descriptionVi: 'Lễ cúng tiễn Táo quân về trời báo cáo ngọc hoàng, thả cá chép đỏ truyền thống.',
    descriptionEn: 'Traditional ritual sending the Kitchen Gods to heaven with red carps.',
    isPublicHoliday: false,
    bannerBadge: '🐟 Tiễn Táo Quân'
  },
  {
    id: 'new-year-eve',
    nameVi: 'Đêm Giao Thừa (Tất Niên 30 tháng Chạp)',
    nameEn: "New Year's Eve (Lunar 30th December)",
    type: 'lunar',
    day: 30,
    month: 12,
    descriptionVi: 'Khoảnh khắc thiêng liêng chuyển giao năm cũ sang năm mới, sum họp gia đình và bắn pháo hoa.',
    descriptionEn: 'Sacred transition to the Lunar New Year with family reunions and fireworks.',
    isPublicHoliday: true,
    bannerBadge: '🎆 ĐÊM GIAO THỪA'
  },
  {
    id: 'tet-mung-1',
    nameVi: 'Mùng 1 Tết Nguyên Đán (Tết Cổ Truyền)',
    nameEn: '1st Day of Lunar New Year (Tet Nguyen Dan)',
    type: 'lunar',
    day: 1,
    month: 1,
    descriptionVi: 'Ngày đầu tiên của năm mới âm lịch. Cầu chúc an khang, xuất hành hướng cát lợi, xông đất.',
    descriptionEn: 'The first day of the traditional Lunar New Year, sacred family greetings and prayers for fortune.',
    isPublicHoliday: true,
    bannerBadge: '🧧 MÙNG 1 TẾT NGUYÊN ĐÁN'
  },
  {
    id: 'tet-mung-2',
    nameVi: 'Mùng 2 Tết Nguyên Đán',
    nameEn: '2nd Day of Lunar New Year',
    type: 'lunar',
    day: 2,
    month: 1,
    descriptionVi: 'Mùng hai Tết mẹ, thăm hỏi bên ngoại và du xuân chúc tết họ hàng.',
    descriptionEn: 'Second day of Tet, traditional visits to maternal relatives and spring outings.',
    isPublicHoliday: true,
    bannerBadge: '🧧 MÙNG 2 TẾT NGUYÊN ĐÁN'
  },
  {
    id: 'tet-mung-3',
    nameVi: 'Mùng 3 Tết Nguyên Đán',
    nameEn: '3rd Day of Lunar New Year',
    type: 'lunar',
    day: 3,
    month: 1,
    descriptionVi: 'Mùng ba Tết thầy, tri ân người khai tâm mở trí và du xuân lễ chùa cầu an.',
    descriptionEn: 'Third day of Tet, honoring teachers, temple visits, and spring festivals.',
    isPublicHoliday: true,
    bannerBadge: '🧧 MÙNG 3 TẾT NGUYÊN ĐÁN'
  },
  {
    id: 'ram-thang-gieng',
    nameVi: 'Tết Nguyên Tiêu (Rằm Tháng Giêng 15/01 ÂL)',
    nameEn: 'Lantern Festival (15th of Lunar January)',
    type: 'lunar',
    day: 15,
    month: 1,
    descriptionVi: '"Lễ Phật quanh năm không bằng Rằm tháng Giêng", ngày hội hoa đăng cầu quốc thái dân an.',
    descriptionEn: 'Sacred full moon festival with lantern releases and temple prayers.',
    isPublicHoliday: false,
    bannerBadge: '🏮 Rằm Tháng Giêng'
  },
  {
    id: 'tet-han-thuc',
    nameVi: 'Tết Hàn Thực (03/03 Âm Lịch)',
    nameEn: 'Cold Food Festival (3rd of Lunar March)',
    type: 'lunar',
    day: 3,
    month: 3,
    descriptionVi: 'Phong tục làm bánh trôi, bánh chay dâng cúng tổ tiên cội nguồn.',
    descriptionEn: 'Traditional culinary festival making floating sweet rice cakes.',
    isPublicHoliday: false,
    bannerBadge: '🍡 Tết Hàn Thực'
  },
  {
    id: 'hung-kings-temple',
    nameVi: 'Giỗ Tổ Hùng Vương (10/03 Âm Lịch)',
    nameEn: 'Hung Kings Commemoration Day (10th of Lunar March)',
    type: 'lunar',
    day: 10,
    month: 3,
    descriptionVi: '"Dù ai đi ngược về xuôi, nhớ ngày Giỗ Tổ mùng mười tháng ba". Đại lễ quốc gia hướng về Đền Hùng Phú Thọ.',
    descriptionEn: 'Major public holiday honoring the founding Hung Kings of the Vietnamese nation.',
    isPublicHoliday: true,
    bannerBadge: '👑 ĐẠI LỄ GIỖ TỔ HÙNG VƯƠNG'
  },
  {
    id: 'buddha-birthday',
    nameVi: 'Đại Lễ Phật Đản (Rằm Tháng Tư 15/04 ÂL)',
    nameEn: 'Buddha Birthday (Vesak Day - 15th of Lunar April)',
    type: 'lunar',
    day: 15,
    month: 4,
    descriptionVi: 'Kỷ niệm Đức Phật Thích Ca Mâu Ni đản sinh, lễ tắm Phật và thả hoa đăng tại các tự viện.',
    descriptionEn: 'Vesak celebration of the birth of Buddha with spiritual temple ceremonies.',
    isPublicHoliday: false,
    bannerBadge: '🪷 Đại Lễ Phật Đản'
  },
  {
    id: 'tet-doan-ngo',
    nameVi: 'Tết Đoan Ngọ (05/05 Âm Lịch)',
    nameEn: 'Doan Ngo Festival (Double Fifth - 5th of Lunar May)',
    type: 'lunar',
    day: 5,
    month: 5,
    descriptionVi: 'Tết giết sâu bọ, ăn cơm rượu nếp và hoa quả mùa hè vào chính ngọ để thanh lọc thân tâm.',
    descriptionEn: 'Traditional mid-year solstice festival to ward off pestilence with fermented sticky rice.',
    isPublicHoliday: false,
    bannerBadge: '🌾 Tết Đoan Ngọ'
  },
  {
    id: 'vu-lan',
    nameVi: 'Lễ Vu Lan Báo Hiếu & Rằm Tháng Bảy (15/07 ÂL)',
    nameEn: 'Vu Lan Festival & Ghost Festival (15th of Lunar July)',
    type: 'lunar',
    day: 15,
    month: 7,
    descriptionVi: 'Lễ bông hồng cài áo tri ân công đức sinh thành của cha mẹ và xá tội vong nhân.',
    descriptionEn: 'Filial piety festival wearing roses to honor parents and pray for ancestors.',
    isPublicHoliday: false,
    bannerBadge: '🌹 Vu Lan Báo Hiếu'
  },
  {
    id: 'tet-trung-thu',
    nameVi: 'Tết Trung Thu (Rằm Tháng Tám 15/08 ÂL)',
    nameEn: 'Mid-Autumn Festival (15th of Lunar August)',
    type: 'lunar',
    day: 15,
    month: 8,
    descriptionVi: 'Đêm hội trăng rằm, rước đèn ông sao, múa lân sư rồng và thưởng thức bánh trung thu.',
    descriptionEn: 'Moon Festival with lion dances, star lanterns, and mooncakes under the brightest full moon.',
    isPublicHoliday: false,
    bannerBadge: '🥮 TẾT TRUNG THU'
  },
  {
    id: 'tet-trung-cuu',
    nameVi: 'Tết Trùng Cửu (09/09 Âm Lịch)',
    nameEn: 'Double Ninth Festival (9th of Lunar September)',
    type: 'lunar',
    day: 9,
    month: 9,
    descriptionVi: 'Ngày lễ đăng cao ngắm hoa cúc, cầu chúc sức khỏe và trường thọ cho người cao tuổi.',
    descriptionEn: 'Autumn chrysanthemum celebration wishing longevity for elders.',
    isPublicHoliday: false,
    bannerBadge: '🌼 Tết Trùng Cửu'
  },
  {
    id: 'tet-ha-nguyen',
    nameVi: 'Tết Hạ Nguyên (Rằm Tháng Mười 15/10 ÂL)',
    nameEn: 'Ha Nguyen Festival (15th of Lunar October)',
    type: 'lunar',
    day: 15,
    month: 10,
    descriptionVi: 'Lễ mừng cơm mới sau mùa gặt lúa mùa, tạ ơn trời đất phù hộ mưa thuận gió hòa.',
    descriptionEn: 'New harvest thanksgiving festival celebrating abundant grain and seasonal peace.',
    isPublicHoliday: false,
    bannerBadge: '🌾 Lễ Cơm Mới'
  }
];

// Reference table for Solar to Lunar translation for Vietnam (UTC+7)
// High precision astronomical approximations for dates
const CAN_NAMES = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI_NAMES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

const TZ_VIETNAM = 7;
const SYNODIC_MONTH = 29.530588853;
function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12); const y = yy + 4800 - a; const m = mm + 12 * a - 3;
  let jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  if (jd < 2299161) jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  return jd;
}
function newMoon(k: number): number {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T;
  const dr = Math.PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(2 * dr * Mpr);
  C1 -= 0.0004 * Math.sin(3 * dr * Mpr);
  C1 += 0.0104 * Math.sin(2 * dr * F) - 0.0051 * Math.sin((M + Mpr) * dr);
  C1 -= 0.0074 * Math.sin((M - Mpr) * dr) - 0.0004 * Math.sin((2 * F + M) * dr);
  C1 -= 0.0004 * Math.sin((2 * F - M) * dr) + 0.0006 * Math.sin((2 * F + Mpr) * dr);
  C1 += 0.0010 * Math.sin((2 * F - Mpr) * dr) + 0.0005 * Math.sin((2 * Mpr + M) * dr);
  const deltaT = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T - 0.000262 * T2;
  return Jd1 + C1 - deltaT;
}
function getNewMoonDay(k: number): number { return Math.floor(newMoon(k) + 0.5 + TZ_VIETNAM / 24); }
function sunLongitudeSector(jdn: number): number {
  const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = Math.PI / 180;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(2 * dr * M) + 0.000290 * Math.sin(3 * dr * M);
  const omega = 125.04 - 1934.136 * T;
  let L = (L0 + DL - 0.00569 - 0.00478 * Math.sin(omega * dr)) * dr;
  L = ((L % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return Math.floor(L / Math.PI * 6);
}
function sunLongitude15Sector(jdn: number): number {
  const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = Math.PI / 180;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(2 * dr * M) + 0.000290 * Math.sin(3 * dr * M);
  const omega = 125.04 - 1934.136 * T;
  let L = (L0 + DL - 0.00569 - 0.00478 * Math.sin(omega * dr)) * dr;
  L = ((L % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return Math.floor(L / Math.PI * 12);
}
function getLunarMonth11(year: number): number {
  const off = jdFromDate(31, 12, year) - 2415021;
  let k = Math.floor(off / SYNODIC_MONTH), nm = getNewMoonDay(k);
  if (sunLongitudeSector(nm) >= 9) nm = getNewMoonDay(k - 1);
  return nm;
}
function getLeapMonthOffset(a11: number): number {
  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / SYNODIC_MONTH);
  let last = 0, i = 1, arc = sunLongitudeSector(getNewMoonDay(k + i));
  do { last = arc; i++; arc = sunLongitudeSector(getNewMoonDay(k + i)); } while (arc !== last && i < 14);
  return i - 1;
}
function solarToVietnameseLunar(dd: number, mm: number, yy: number): { day: number; month: number; year: number; leap: boolean; jd: number } {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / SYNODIC_MONTH);
  let monthStart = getNewMoonDay(k + 1);
  if (monthStart > dayNumber) monthStart = getNewMoonDay(k);
  let a11 = getLunarMonth11(yy), b11 = a11, lunarYear: number;
  if (a11 >= monthStart) { lunarYear = yy; a11 = getLunarMonth11(yy - 1); }
  else { lunarYear = yy + 1; b11 = getLunarMonth11(yy + 1); }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarMonth = diff + 11, isLeap = false;
  if (b11 - a11 > 365) {
    const leapDiff = getLeapMonthOffset(a11);
    if (diff >= leapDiff) { lunarMonth = diff + 10; if (diff === leapDiff) isLeap = true; }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: isLeap, jd: dayNumber };
}
const SOLAR_TERMS = ['Xuân Phân','Thanh Minh','Cốc Vũ','Lập Hạ','Tiểu Mãn','Mang Chủng','Hạ Chí','Tiểu Thử','Đại Thử','Lập Thu','Xử Thử','Bạch Lộ','Thu Phân','Hàn Lộ','Sương Giáng','Lập Đông','Tiểu Tuyết','Đại Tuyết','Đông Chí','Tiểu Hàn','Đại Hàn','Lập Xuân','Vũ Thủy','Kinh Trập'];
export function calculateLunarDate(solarDateStr: string): LunarDateInfo {
  const [year, month, day] = solarDateStr.split('-').map(Number);
  const safeYear = year || 2026, safeMonth = month || 1, safeDay = day || 1;
  const lunar = solarToVietnameseLunar(safeDay, safeMonth, safeYear);
  const canYear = ((lunar.year - 4) % 10 + 10) % 10, chiYear = ((lunar.year - 4) % 12 + 12) % 12;
  const canDay = ((lunar.jd + 9) % 10 + 10) % 10, chiDay = ((lunar.jd + 1) % 12 + 12) % 12;
  const canMonth = ((lunar.year * 12 + lunar.month + 3) % 10 + 10) % 10;
  const chiMonth = (lunar.month + 1) % 12;
  const jdLocal = lunar.jd;
  const solarTerm = SOLAR_TERMS[sunLongitude15Sector(jdLocal) % 24];
  const canChiYear = `${CAN_NAMES[canYear]} ${CHI_NAMES[chiYear]}`;
  const canChiDay = `${CAN_NAMES[canDay]} ${CHI_NAMES[chiDay]}`;
  const canChiMonth = `${CAN_NAMES[canMonth]} ${CHI_NAMES[chiMonth]}`;
  const leapText = lunar.leap ? ' nhuận' : '';
  return {
    solarDate: solarDateStr, lunarDay: lunar.day, lunarMonth: lunar.month, lunarYear: lunar.year,
    isLeapMonth: lunar.leap, canChiDay, canChiMonth, canChiYear, solarTerm,
    lunarFormattedVi: `Ngày ${lunar.day} tháng ${lunar.month}${leapText} năm ${lunar.year} âm lịch (${canChiYear})`,
    lunarFormattedEn: `Lunar day ${lunar.day}, month ${lunar.month}${lunar.leap ? ' leap' : ''}, year ${lunar.year} (${canChiYear})`
  };
}

/**
 * Finds if the selected date matches any major Vietnamese Solar or Lunar holidays
 */
export function getHolidaysForDate(solarDateStr: string): VietnamHoliday[] {
  const parts = solarDateStr.split('-').map(Number);
  const month = parts[1] || 10;
  const day = parts[2] || 6;

  const lunar = calculateLunarDate(solarDateStr);
  const matches: VietnamHoliday[] = [];

  // Match solar holidays
  VIETNAM_SOLAR_HOLIDAYS.forEach((h) => {
    if (h.day === day && h.month === month) {
      matches.push(h);
    }
  });

  // Match lunar holidays
  VIETNAM_LUNAR_HOLIDAYS.forEach((h) => {
    if (h.day === lunar.lunarDay && h.month === lunar.lunarMonth) {
      matches.push(h);
    }
  });

  return matches;
}

/**
 * Actionable Advice categories for civilian users, motorists, farmers, fishermen, tourists
 */
export interface CategorizedAdvice {
  attireAndHealthVi: string;
  attireAndHealthEn: string;
  travelAndTrafficVi: string;
  travelAndTrafficEn: string;
  agricultureAndFisheryVi: string;
  agricultureAndFisheryEn: string;
  holidayAndTourismVi: string;
  holidayAndTourismEn: string;
  disasterSafetyVi: string;
  disasterSafetyEn: string;
}

export function generateDailyAdvice(
  rainMm24h: number,
  tempMax: number,
  tempMin: number,
  windSpeedKmh: number,
  hazardLevel: number,
  holiday: VietnamHoliday | null,
  regionName: string,
  hour: number = 14
): CategorizedAdvice {
  const isCold = tempMin <= 18;
  const isHot = tempMax >= 34;
  const isHeavyRain = rainMm24h >= 80;
  const isStormy = windSpeedKmh >= 45 || hazardLevel >= 3;

  // 1. Attire & Health
  let attireVi = '';
  let attireEn = '';
  if (isCold) {
    attireVi = `Trời trở lạnh (${tempMin}° - ${tempMax}°C), cần mặc áo khoác giữ ấm, quàng khăn khi di chuyển lúc sáng sớm hoặc đêm muộn. Chú ý giữ ấm cổ họng cho người cao tuổi và trẻ nhỏ.`;
    attireEn = `Chilly weather (${tempMin}° - ${tempMax}°C). Wear warm layers and scarves, especially during early morning and late evening. Protect respiratory health for elders and children.`;
  } else if (isHot) {
    attireVi = `Nhiệt độ chạm ngưỡng ${tempMax}°C, chỉ số UV cực đại (UV 8-10). Trang bị áo chống nắng, kính râm, mũ rộng vành và uống tối thiểu 2-2.5 lít nước trong ngày.`;
    attireEn = `Hot temperature up to ${tempMax}°C with high UV index (8-10). Wear UV-protective clothing, sunglasses, and maintain hydration of at least 2-2.5L water.`;
  } else {
    attireVi = `Thời tiết dễ chịu (${tempMin}° - ${tempMax}°C). Trang phục cotton thoáng khí, mang theo áo mưa hoặc ô gấp gọn phòng dông bất chợt.`;
    attireEn = `Pleasant temperatures (${tempMin}° - ${tempMax}°C). Wear comfortable breathable clothing and keep a compact umbrella ready for scattered showers.`;
  }

  // 2. Travel & Traffic
  let travelVi = '';
  let travelEn = '';
  if (isHeavyRain) {
    travelVi = `Mưa rất to (${rainMm24h} mm) gây nguy cơ ngập sâu các tuyến đường trũng thấp đô thị và sạt lở đèo núi. Hạn chế lưu thông qua ngầm tràn, giảm tốc độ và giữ khoảng cách an toàn.`;
    travelEn = `Heavy torrential rainfall (${rainMm24h} mm) poses urban flood risks and highland slope landslides. Avoid submerged crossings and reduce vehicular speed.`;
  } else {
    travelVi = `Giao thông cơ bản thông suốt. Giờ cao điểm (${hour}:00) lưu lượng phương tiện đông, chú ý quan sát đèn tín hiệu và mặt đường ẩm ướt nếu có mưa rào.`;
    travelEn = `Traffic conditions are generally smooth. Watch for wet road surfaces during peak hours (${hour}:00).`;
  }

  // 3. Agriculture & Fishery
  let agriVi = '';
  let agriEn = '';
  if (isStormy) {
    agriVi = `Mô hình tham khảo: gió giật mạnh (${windSpeedKmh} km/h), biển động. Ngư dân ven biển và lồng bè nuôi trồng thủy sản nên chằng néo cẩn thận và kiểm tra cảnh báo chính thức từ cơ quan khí tượng có thẩm quyền trước khi ra khơi.`;
    agriEn = `Model reference: strong wind gusts (${windSpeedKmh} km/h) and rough seas. Coastal fishermen and aquaculture rafts should secure equipment and check official warnings from the competent meteorological authority before heading offshore.`;
  } else {
    agriVi = `Điều kiện thuận lợi cho chăm sóc lúa, hoa màu và đánh bắt ven bờ. Tranh thủ làm đất và tưới tiêu hợp lý theo chu kỳ con nước.`;
    agriEn = `Favorable conditions for crop tending and nearshore aquaculture. Take advantage of water irrigation cycles.`;
  }

  // 4. Holiday & Tourism
  let holidayVi = '';
  let holidayEn = '';
  if (holiday) {
    holidayVi = `Hôm nay là ${holiday.nameVi}. ${isHeavyRain ? 'Thời tiết có mưa lớn, nên ưu tiên các hoạt động trong nhà, thăm hỏi người thân hoặc thưởng thức ẩm thực ấm cúng.' : 'Thời tiết nhìn chung lý tưởng cho các hoạt động du xuân, trẩy hội, dạo phố chụp ảnh và sum họp gia đình!'}`;
    holidayEn = `Today marks ${holiday.nameEn}. ${isHeavyRain ? 'Rainy spells suggest prioritizing cozy indoor family gatherings and festive dining.' : 'Weather is pleasant for outdoor sightseeing, festival visits, and cultural photography!'}`;
  } else {
    holidayVi = `Ngày làm việc bình thường. Thích hợp cho các hoạt động dã ngoại ngoài trời hoặc thể thao nhẹ nhàng sau giờ tan sở.`;
    holidayEn = `Regular working day. Suitable for evening outdoor exercise or casual walks after working hours.`;
  }

  // 5. Disaster Safety
  let safetyVi = '';
  let safetyEn = '';
  if (hazardLevel >= 2) {
    safetyVi = `Chỉ số mô hình tham khảo ở mức ${hazardLevel} (không phải cấp rủi ro thiên tai chính thức): Cân nhắc kê cao tài sản, chuẩn bị đèn pin, sạc dự phòng, nước sạch và theo dõi cảnh báo chính thức từ cơ quan khí tượng có thẩm quyền.`;
    safetyEn = `Model reference indicator at level ${hazardLevel} (not an official disaster risk level): Consider elevating vulnerable belongings, keeping battery packs charged and clean water ready, and following official warnings from the competent meteorological authority.`;
  } else {
    safetyVi = `Chỉ số mô hình tham khảo ở mức thấp. Đây không phải kết luận an toàn hay cảnh báo chính thức; vui lòng theo dõi thông tin từ cơ quan khí tượng có thẩm quyền.`;
    safetyEn = `Model reference indicator is low. This is neither an official safety conclusion nor a warning; please follow information from the competent meteorological authority.`;
  }

  return {
    attireAndHealthVi: attireVi,
    attireAndHealthEn: attireEn,
    travelAndTrafficVi: travelVi,
    travelAndTrafficEn: travelEn,
    agricultureAndFisheryVi: agriVi,
    agricultureAndFisheryEn: agriEn,
    holidayAndTourismVi: holidayVi,
    holidayAndTourismEn: holidayEn,
    disasterSafetyVi: safetyVi,
    disasterSafetyEn: safetyEn
  };
}
