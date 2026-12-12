export interface LeisureOrSportSpot {
  name: string;
  nameEn: string;
  area: string;
  category: 'entertainment' | 'sports' | 'landmark';
  type: 'indoor' | 'outdoor';
  descriptionVi: string;
  descriptionEn: string;
  bestTimeVi: string;
  bestTimeEn: string;
  distanceFromCenterKm: number;
}

export interface TransitHubInfo {
  kind: 'airport' | 'railway' | 'bus';
  nameVi: string;
  nameEn: string;
  codeOrLine: string;
  distanceKm: number;
  baseMinutes: number;
  routeVi: string;
  routeEn: string;
  isWithinProvince: boolean;
}

export interface ProvinceTravelExtension {
  landmarks: LeisureOrSportSpot[];
  entertainment: LeisureOrSportSpot[];
  sports: LeisureOrSportSpot[];
  transitHubs: {
    airport: TransitHubInfo;
    railway: TransitHubInfo;
    bus: TransitHubInfo;
  };
}

export interface VnaFlightScheduleItem {
  flightNumber: string;
  routeVi: string;
  routeEn: string;
  originCode: string;
  destCode: string;
  depTime: string; // HH:mm (UTC+7)
  arrTime: string; // HH:mm (UTC+7)
  aircraft: string;
  frequencyVi: string;
  frequencyEn: string;
}

export interface VnrTrainScheduleItem {
  trainCode: string;
  lineVi: string;
  lineEn: string;
  stationNameVi: string;
  stationNameEn: string;
  arrTime: string; // HH:mm or "--:--"
  depTime: string; // HH:mm
  directionVi: string;
  directionEn: string;
  durationNoteVi: string;
  durationNoteEn: string;
}

const DEFAULT_LANDMARKS = (name: string, nameEn: string): LeisureOrSportSpot[] => [
  {
    name: `Quảng trường Trung tâm & Tượng đài ${name}`,
    nameEn: `${nameEn} Central Square & Monument`,
    area: `Trung tâm ${name}`,
    category: 'landmark',
    type: 'outdoor',
    descriptionVi: `Không gian cảnh quan trung tâm và công trình biểu tượng văn hóa – lịch sử tiêu biểu của ${name}.`,
    descriptionEn: `Iconic civic square and cultural landmark of ${nameEn}.`,
    bestTimeVi: '06:00 - 09:00 & 16:30 - 20:30',
    bestTimeEn: 'Morning & evening',
    distanceFromCenterKm: 1.2
  },
  {
    name: `Bảo tàng Tổng hợp ${name}`,
    nameEn: `${nameEn} Provincial Museum`,
    area: `Trung tâm ${name}`,
    category: 'landmark',
    type: 'indoor',
    descriptionVi: `Nơi lưu giữ hiện vật lịch sử, văn hóa dân tộc và thiên nhiên đặc trưng của vùng đất ${name}.`,
    descriptionEn: `Indoor museum showcasing historical artifacts and regional heritage of ${nameEn}.`,
    bestTimeVi: '08:00 - 17:00',
    bestTimeEn: '08:00 - 17:00',
    distanceFromCenterKm: 2.4
  },
  {
    name: `Khu sinh thái & Công viên Văn hóa ${name}`,
    nameEn: `${nameEn} Eco-Cultural Park`,
    area: `${name}`,
    category: 'landmark',
    type: 'outdoor',
    descriptionVi: `Không gian cây xanh, mặt nước thoáng đãng thích hợp ngắm cảnh và chụp ảnh lưu niệm.`,
    descriptionEn: `Scenic green park and lakeside promenade ideal for sightseeing.`,
    bestTimeVi: '07:00 - 17:30',
    bestTimeEn: '07:00 - 17:30',
    distanceFromCenterKm: 4.5
  }
];

const DEFAULT_ENTERTAINMENT = (name: string, nameEn: string): LeisureOrSportSpot[] => [
  {
    name: `Phố đi bộ & Chợ đêm ${name}`,
    nameEn: `${nameEn} Walking Street & Night Market`,
    area: `Trung tâm ${name}`,
    category: 'entertainment',
    type: 'outdoor',
    descriptionVi: `Khu vui chơi giải trí buổi tối sầm uất với ẩm thực đường phố, âm nhạc và gian hàng đặc sản.`,
    descriptionEn: `Lively evening promenade with street food, music, and local crafts.`,
    bestTimeVi: '18:00 - 22:30',
    bestTimeEn: '18:00 - 22:30',
    distanceFromCenterKm: 1.5
  },
  {
    name: `Trung tâm Thương mại & Rạp chiếu phim ${name}`,
    nameEn: `${nameEn} Shopping Mall & Cinema`,
    area: `Trung tâm ${name}`,
    category: 'entertainment',
    type: 'indoor',
    descriptionVi: `Tổ hợp vui chơi trong nhà, khu trò chơi trẻ em, rạp chiếu phim và ẩm thực tiện nghi ngày mưa nắng.`,
    descriptionEn: `Indoor entertainment mall with family arcade, cinema, and food court.`,
    bestTimeVi: '09:30 - 22:00',
    bestTimeEn: '09:30 - 22:00',
    distanceFromCenterKm: 2.2
  },
  {
    name: `Khu vui chơi Công viên Nước / Sinh thái ${name}`,
    nameEn: `${nameEn} Leisure & Eco Park`,
    area: `${name}`,
    category: 'entertainment',
    type: 'outdoor',
    descriptionVi: `Điểm dã ngoại cuối tuần cho gia đình với các trò chơi ngoài trời và không gian xanh.`,
    descriptionEn: `Weekend family leisure destination with outdoor activities.`,
    bestTimeVi: '08:00 - 17:30',
    bestTimeEn: '08:00 - 17:30',
    distanceFromCenterKm: 6.0
  }
];

const DEFAULT_SPORTS = (name: string, nameEn: string): LeisureOrSportSpot[] => [
  {
    name: `Sân vận động & Nhà thi đấu Thể thao ${name}`,
    nameEn: `${nameEn} Stadium & Sports Arena`,
    area: `Trung tâm ${name}`,
    category: 'sports',
    type: 'outdoor',
    descriptionVi: `Tổ hợp sân bóng đá, đường chạy điền kinh và nhà thi đấu cầu lông, bóng chuyền, pickleball.`,
    descriptionEn: `Multi-sport complex with stadium track, indoor badminton, and court sports.`,
    bestTimeVi: '05:30 - 08:30 & 16:30 - 20:30',
    bestTimeEn: 'Early morning & late afternoon',
    distanceFromCenterKm: 2.8
  },
  {
    name: `Đường chạy bộ & Đạp xe Công viên ${name}`,
    nameEn: `${nameEn} Park Jogging & Cycling Path`,
    area: `${name}`,
    category: 'sports',
    type: 'outdoor',
    descriptionVi: `Tuyến đường rợp bóng cây thuận lợi chạy bộ, đi bộ nhanh và đạp xe rèn luyện sức khỏe.`,
    descriptionEn: `Tree-lined track suitable for running, brisk walking, and cycling.`,
    bestTimeVi: '05:30 - 08:00 & 17:00 - 19:00',
    bestTimeEn: 'Sunrise or sunset',
    distanceFromCenterKm: 1.8
  },
  {
    name: `Trung tâm Bơi lội & Gym – Pickleball ${name}`,
    nameEn: `${nameEn} Aquatic & Fitness Center`,
    area: `Trung tâm ${name}`,
    category: 'sports',
    type: 'indoor',
    descriptionVi: `Hồ bơi bốn mùa, phòng gym và cụm sân thể thao trong nhà hoạt động ổn định bất kể thời tiết.`,
    descriptionEn: `All-weather indoor swimming pool, gym, and racquet courts.`,
    bestTimeVi: '06:00 - 21:00',
    bestTimeEn: '06:00 - 21:00',
    distanceFromCenterKm: 2.5
  }
];

const SPECIFIC_TRAVEL_EXTENSIONS: Record<string, Partial<ProvinceTravelExtension>> = {
  hanoi: {
    landmarks: [
      { name: 'Hồ Hoàn Kiếm, Tháp Rùa & Đền Ngọc Sơn', nameEn: 'Hoan Kiem Lake & Ngoc Son Temple', area: 'Hoàn Kiếm', category: 'landmark', type: 'outdoor', descriptionVi: 'Di tích lịch sử văn hóa biểu tượng giữa trung tâm Thủ đô nghìn năm văn hiến.', descriptionEn: 'Iconic lake and temple complex at the historic heart of Hanoi.', bestTimeVi: '06:00 - 21:00', bestTimeEn: '06:00 - 21:00', distanceFromCenterKm: 0.5 },
      { name: 'Văn Miếu – Quốc Tử Giám & Hoàng Thành Thăng Long', nameEn: 'Temple of Literature & Thang Long Citadel', area: 'Đống Đa / Ba Đình', category: 'landmark', type: 'outdoor', descriptionVi: 'Quần thể di sản giáo dục và hoàng cung hơn 1.000 năm tuổi.', descriptionEn: 'Millennium-old Confucian academy and UNESCO royal citadel.', bestTimeVi: '08:00 - 16:30', bestTimeEn: '08:00 - 16:30', distanceFromCenterKm: 2.5 },
      { name: 'Chùa Một Cột & Lăng Chủ tịch Hồ Chí Minh', nameEn: 'One Pillar Pagoda & Ho Chi Minh Mausoleum', area: 'Ba Đình', category: 'landmark', type: 'outdoor', descriptionVi: 'Quần thể kiến trúc lịch sử – tâm linh trang nghiêm tại Quảng trường Ba Đình.', descriptionEn: 'Sacred architectural icons at historic Ba Dinh Square.', bestTimeVi: '07:30 - 11:00', bestTimeEn: '07:30 - 11:00', distanceFromCenterKm: 3.1 }
    ],
    entertainment: [
      { name: 'Phố đi bộ Hồ Gươm & Phố Tạ Hiện', nameEn: 'Hoan Kiem Walking Street & Ta Hien', area: 'Hoàn Kiếm', category: 'entertainment', type: 'outdoor', descriptionVi: 'Không gian biểu diễn nghệ thuật đường phố, trò chơi dân gian và ẩm thực đêm cuối tuần.', descriptionEn: 'Weekend pedestrian zone with live music, street games, and dining.', bestTimeVi: '19:00 - 23:00 (T6–CN)', bestTimeEn: '19:00 - 23:00 (Fri–Sun)', distanceFromCenterKm: 0.8 },
      { name: 'Lotte World Aquarium & VinWonders Ocean Park', nameEn: 'Lotte World Aquarium & Ocean Park', area: 'Tây Hồ / Gia Lâm', category: 'entertainment', type: 'indoor', descriptionVi: 'Thủy cung trong nhà lớn bậc nhất Hà Nội và công viên biển hồ giải trí hiện đại.', descriptionEn: 'Modern indoor aquarium and wave-park entertainment complexes.', bestTimeVi: '09:30 - 21:30', bestTimeEn: '09:30 - 21:30', distanceFromCenterKm: 7.5 },
      { name: 'Công viên Thiên Đường Bảo Sơn', nameEn: 'Bao Son Paradise Park', area: 'Hoài Đức (Đại lộ Thăng Long)', category: 'entertainment', type: 'outdoor', descriptionVi: 'Tổ hợp công viên nước, vườn thú safari, thủy cung và trò chơi cảm giác mạnh.', descriptionEn: 'Theme park featuring water rides, safari zoo, and family attractions.', bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00', distanceFromCenterKm: 13.5 }
    ],
    sports: [
      { name: 'Khu Liên hợp Thể thao Quốc gia Mỹ Đình', nameEn: 'My Dinh National Sports Complex', area: 'Nam Từ Liêm', category: 'sports', type: 'outdoor', descriptionVi: 'Sân vận động Quốc gia, Cung Thể thao Dưới nước và cụm sân tennis/điền kinh tiêu chuẩn quốc tế.', descriptionEn: 'National football stadium, aquatics palace, and athletics tracks.', bestTimeVi: '06:00 - 20:00', bestTimeEn: '06:00 - 20:00', distanceFromCenterKm: 10.5 },
      { name: 'Đường chạy & Chèo SUP Hồ Tây', nameEn: 'West Lake Cycling, Running & SUP', area: 'Tây Hồ (Trích Sài – Quảng An)', category: 'sports', type: 'outdoor', descriptionVi: 'Cung đường ven hồ dài 17 km nổi tiếng nhất Hà Nội để chạy bộ, đạp xe và chèo ván SUP.', descriptionEn: '17 km lakeside loop popular for cycling, marathon prep, and paddleboarding.', bestTimeVi: '05:30 - 08:00 & 16:30 - 18:30', bestTimeEn: 'Morning or sunset', distanceFromCenterKm: 5.0 },
      { name: 'Sân Golf Long Biên (27 hố)', nameEn: 'Long Bien Golf Course', area: 'Long Biên', category: 'sports', type: 'outdoor', descriptionVi: 'Sân golf tiêu chuẩn PGA ngay nội đô với hệ thống đèn chiếu sáng chơi đêm.', descriptionEn: '27-hole championship urban golf course with night floodlights.', bestTimeVi: '06:00 - 21:30', bestTimeEn: '06:00 - 21:30', distanceFromCenterKm: 8.5 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Nội Bài', nameEn: 'Noi Bai International Airport', codeOrLine: 'HAN', distanceKm: 28, baseMinutes: 40, routeVi: 'Cầu Nhật Tân – Đường Võ Nguyên Giáp (Xe buýt 86 / Taxi / Cao tốc)', routeEn: 'Nhat Tan Bridge – Vo Nguyen Giap Expressway (Bus 86 / Taxi)', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Hà Nội (Đường sắt Thống Nhất)', nameEn: 'Hanoi Railway Station', codeOrLine: 'HN · Tuyến Bắc–Nam / Lào Cai / Hải Phòng', distanceKm: 1.8, baseMinutes: 10, routeVi: 'Đường Lê Duẩn – Trần Hưng Đạo (Trung tâm Hoàn Kiếm)', routeEn: 'Le Duan – Tran Hung Dao St (Central Hoan Kiem)', isWithinProvince: true },
      bus: { kind: 'bus', nameVi: 'Bến xe Mỹ Đình & Bến xe Giáp Bát', nameEn: 'My Dinh & Giap Bat Bus Terminals', codeOrLine: 'Liên tỉnh Bắc – Trung – Nam', distanceKm: 8.5, baseMinutes: 25, routeVi: 'Đường Vành đai 3 / Giải Phóng – Kết nối các tuyến xe khách liên tỉnh', routeEn: 'Ring Road 3 / Giai Phong Arterial', isWithinProvince: true }
    }
  },
  hochiminh: {
    landmarks: [
      { name: 'Dinh Độc Lập, Nhà thờ Đức Bà & Bưu điện TP', nameEn: 'Independence Palace & Notre Dame', area: 'Quận 1', category: 'landmark', type: 'outdoor', descriptionVi: 'Cụm di sản kiến trúc lịch sử nổi tiếng bậc nhất tại trung tâm Sài Gòn.', descriptionEn: 'Landmark historical buildings in the heart of District 1.', bestTimeVi: '08:00 - 16:30', bestTimeEn: '08:00 - 16:30', distanceFromCenterKm: 0.7 },
      { name: 'Bến Bạch Đằng & Tòa nhà Bitexco / Landmark 81', nameEn: 'Bach Dang Wharf & Landmark 81 SkyView', area: 'Quận 1 / Bình Thạnh', category: 'landmark', type: 'outdoor', descriptionVi: 'Không gian ven sông Sài Gòn và đài quan sát toàn cảnh thành phố từ trên cao.', descriptionEn: 'Riverside skyline promenade and Vietnam’s tallest skydeck.', bestTimeVi: '16:30 - 21:30', bestTimeEn: '16:30 - 21:30', distanceFromCenterKm: 1.5 },
      { name: 'Địa đạo Củ Chi & Rừng ngập mặn Cần Giờ', nameEn: 'Cu Chi Tunnels & Can Gio Biosphere', area: 'Củ Chi / Cần Giờ', category: 'landmark', type: 'outdoor', descriptionVi: 'Khu di tích lịch sử kháng chiến và khu dự trữ sinh quyển thế giới ven biển.', descriptionEn: 'Historic underground tunnel network and coastal mangrove forest.', bestTimeVi: '07:30 - 15:30', bestTimeEn: '07:30 - 15:30', distanceFromCenterKm: 48.0 }
    ],
    entertainment: [
      { name: 'Phố đi bộ Nguyễn Huệ & Bùi Viện', nameEn: 'Nguyen Hue & Bui Vien Walking Streets', area: 'Quận 1', category: 'entertainment', type: 'outdoor', descriptionVi: 'Tâm điểm giải trí, nhạc nước, cà phê và hoạt động văn hóa về đêm sôi động.', descriptionEn: 'Vibrant pedestrian boulevard and nightlife hub.', bestTimeVi: '18:00 - 23:30', bestTimeEn: '18:00 - 23:30', distanceFromCenterKm: 0.6 },
      { name: 'Khu du lịch Văn hóa Suối Tiên & Đầm Sen', nameEn: 'Suoi Tien Theme Park & Dam Sen Water Park', area: 'TP. Thủ Đức / Quận 11', category: 'entertainment', type: 'outdoor', descriptionVi: 'Hai công viên giải trí và công viên nước quy mô lớn hàng đầu phía Nam.', descriptionEn: 'Flagship cultural theme parks and water amusement complexes.', bestTimeVi: '08:30 - 17:30', bestTimeEn: '08:30 - 17:30', distanceFromCenterKm: 12.0 },
      { name: 'Thảo Cầm Viên Sài Gòn & Saigon Waterbus', nameEn: 'Saigon Zoo & Saigon River Waterbus', area: 'Quận 1', category: 'entertainment', type: 'outdoor', descriptionVi: 'Vườn bách thảo lâu đời và trải nghiệm buýt đường sông ngắm hoàng hôn.', descriptionEn: 'Historic botanical garden zoo and scenic river ferry rides.', bestTimeVi: '07:30 - 17:00', bestTimeEn: '07:30 - 17:00', distanceFromCenterKm: 2.1 }
    ],
    sports: [
      { name: 'Sân vận động Thống Nhất & Nhà thi đấu Phú Thọ', nameEn: 'Thong Nhat Stadium & Phu Tho Arena', area: 'Quận 10 / Quận 11', category: 'sports', type: 'outdoor', descriptionVi: 'Trung tâm thi đấu bóng đá, futsal, bóng rổ và thể thao trong nhà của thành phố.', descriptionEn: 'Historic football stadium and multi-sport indoor arena.', bestTimeVi: '06:00 - 21:00', bestTimeEn: '06:00 - 21:00', distanceFromCenterKm: 4.8 },
      { name: 'Công viên Bờ sông Sài Gòn & Chèo SUP Thanh Đa', nameEn: 'Saigon Riverfront Park & Thanh Da SUP', area: 'TP. Thủ Đức / Bình Thạnh', category: 'sports', type: 'outdoor', descriptionVi: 'Đường chạy bộ ven sông, sân pickleball, bóng chuyền bãi biển và chèo thuyền kayak/SUP.', descriptionEn: 'Riverside running paths, outdoor courts, and paddleboarding clubs.', bestTimeVi: '05:30 - 08:30 & 16:30 - 19:30', bestTimeEn: 'Morning or evening', distanceFromCenterKm: 6.2 },
      { name: 'Sân Golf Tân Sơn Nhất & Sân Golf Thủ Đức', nameEn: 'Tan Son Nhat & Vietnam Golf Country Club', area: 'Gò Vấp / Thủ Đức', category: 'sports', type: 'outdoor', descriptionVi: 'Các sân golf tiêu chuẩn quốc tế 36 hố phục vụ quanh năm.', descriptionEn: '36-hole championship golf courses with full club facilities.', bestTimeVi: '05:30 - 20:00', bestTimeEn: '05:30 - 20:00', distanceFromCenterKm: 9.5 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Tân Sơn Nhất', nameEn: 'Tan Son Nhat International Airport', codeOrLine: 'SGN', distanceKm: 7.5, baseMinutes: 25, routeVi: 'Đường Trường Sơn – Nguyễn Văn Trỗi – Nam Kỳ Khởi Nghĩa (Xe buýt 109 / Taxi)', routeEn: 'Truong Son – Nguyen Van Troi – Nam Ky Khoi Nghia (Bus 109 / Taxi)', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Sài Gòn (Đường sắt Thống Nhất)', nameEn: 'Saigon Railway Station', codeOrLine: 'SG · Tuyến Bắc–Nam', distanceKm: 3.5, baseMinutes: 15, routeVi: 'Số 1 Nguyễn Thông, Quận 3 → Trung tâm Quận 1', routeEn: '1 Nguyen Thong, District 3 → District 1', isWithinProvince: true },
      bus: { kind: 'bus', nameVi: 'Bến xe Miền Đông Mới & Bến xe Miền Tây', nameEn: 'New Mien Dong & Mien Tay Bus Terminals', codeOrLine: 'Metro Số 1 / Quốc lộ 1A – Kinh Dương Vương', distanceKm: 16.0, baseMinutes: 35, routeVi: 'Tuyến Metro số 1 (Bến Thành – Suối Tiên) hoặc Đại lộ Võ Văn Kiệt', routeEn: 'Metro Line 1 (Suoi Tien) or Vo Van Kiet Blvd', isWithinProvince: true }
    }
  },
  danang: {
    landmarks: [
      { name: 'Danh thắng Ngũ Hành Sơn & Bán đảo Sơn Trà', nameEn: 'Marble Mountains & Son Tra Peninsula', area: 'Ngũ Hành Sơn / Sơn Trà', category: 'landmark', type: 'outdoor', descriptionVi: 'Kỳ quan núi đá vôi ven biển và khu bảo tồn thiên nhiên ngắm toàn cảnh vịnh Đà Nẵng.', descriptionEn: 'Coastal limestone caves, pagodas, and panoramic peninsula viewpoints.', bestTimeVi: '07:00 - 11:00 & 15:00 - 17:30', bestTimeEn: 'Morning or late afternoon', distanceFromCenterKm: 9.0 },
      { name: 'Cầu Rồng, Cầu Vàng & Đỉnh Bà Nà', nameEn: 'Dragon Bridge & Golden Bridge (Ba Na)', area: 'Hải Châu / Hòa Vang', category: 'landmark', type: 'outdoor', descriptionVi: 'Biểu tượng kiến trúc hiện đại nổi tiếng thế giới của thành phố bên sông Hàn.', descriptionEn: 'World-famous Dragon Bridge and hilltop Golden Bridge.', bestTimeVi: '08:00 - 21:30', bestTimeEn: '08:00 - 21:30', distanceFromCenterKm: 2.0 },
      { name: 'Bảo tàng Điêu khắc Chăm & Đèo Hải Vân', nameEn: 'Cham Sculpture Museum & Hai Van Pass', area: 'Hải Châu / Liên Chiểu', category: 'landmark', type: 'indoor', descriptionVi: 'Kho tàng văn hóa Champa độc nhất vô nhị và cung đường đèo ven biển kỳ vĩ.', descriptionEn: 'World’s premier Cham heritage museum and scenic mountain pass.', bestTimeVi: '07:30 - 17:00', bestTimeEn: '07:30 - 17:00', distanceFromCenterKm: 1.5 }
    ],
    entertainment: [
      { name: 'Sun World Ba Na Hills & Cầu Vàng', nameEn: 'Sun World Ba Na Hills', area: 'Hòa Ninh, Hòa Vang', category: 'entertainment', type: 'outdoor', descriptionVi: 'Tổ hợp cáp treo kỷ lục, Làng Pháp, công viên giải trí Fantasy Park trong nhà.', descriptionEn: 'Mountain cable-car resort, French Village, and indoor Fantasy Park.', bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00', distanceFromCenterKm: 25.0 },
      { name: 'Da Nang Downtown (Công viên Châu Á) & Chợ đêm Sơn Trà', nameEn: 'Da Nang Downtown & Son Tra Night Market', area: 'Hải Châu / Sơn Trà', category: 'entertainment', type: 'outdoor', descriptionVi: 'Vòng quay Mặt Trời Sun Wheel, show nghệ thuật sông Hàn và phố ẩm thực đêm.', descriptionEn: 'Sun Wheel ferris wheel, riverfront shows, and vibrant night market.', bestTimeVi: '17:30 - 22:30', bestTimeEn: '17:30 - 22:30', distanceFromCenterKm: 3.2 },
      { name: 'Công viên Suối khoáng nóng Núi Thần Tài', nameEn: 'Than Tai Hot Springs & Water Park', area: 'Hòa Phú, Hòa Vang', category: 'entertainment', type: 'outdoor', descriptionVi: 'Công viên nước trên núi, tắm khoáng nóng và khu vui chơi gia đình.', descriptionEn: 'Mountain water park and natural thermal hot spring resort.', bestTimeVi: '08:30 - 17:30', bestTimeEn: '08:30 - 17:30', distanceFromCenterKm: 28.0 }
    ],
    sports: [
      { name: 'Thể thao biển Mỹ Khê & Dù lượn Sơn Trà', nameEn: 'My Khe Water Sports & Son Tra Paragliding', area: 'Bãi biển Mỹ Khê / Đỉnh Bàn Cờ', category: 'sports', type: 'outdoor', descriptionVi: 'Lướt ván đứng SUP, mô tô nước, dù lượn bay ngắm vịnh và lặn ngắm san hô.', descriptionEn: 'Paddleboarding, surfing, paragliding, and coral reef snorkeling.', bestTimeVi: '05:30 - 08:30 & 15:30 - 17:30', bestTimeEn: 'Early morning or afternoon', distanceFromCenterKm: 4.2 },
      { name: 'Sân vận động Hòa Xuân & Cung Thể thao Tiên Sơn', nameEn: 'Hoa Xuan Stadium & Tien Son Sports Palace', area: 'Cẩm Lệ / Hải Châu', category: 'sports', type: 'outdoor', descriptionVi: 'Sân bóng đá V-League và nhà thi đấu thể thao trong nhà đa năng hiện đại.', descriptionEn: 'Premier football stadium and indoor multi-sport arena.', bestTimeVi: '06:00 - 21:00', bestTimeEn: '06:00 - 21:00', distanceFromCenterKm: 5.5 },
      { name: 'Sân Golf BRG Da Nang & Montgomerie Links', nameEn: 'BRG Da Nang & Montgomerie Links Golf', area: 'Ngũ Hành Sơn', category: 'sports', type: 'outdoor', descriptionVi: 'Cụm sân golf ven biển hàng đầu Đông Nam Á nằm trên trục đường Trường Sa.', descriptionEn: 'Award-winning coastal links golf courses along Truong Sa road.', bestTimeVi: '06:00 - 18:00', bestTimeEn: '06:00 - 18:00', distanceFromCenterKm: 12.0 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Đà Nẵng', nameEn: 'Da Nang International Airport', codeOrLine: 'DAD', distanceKm: 3.5, baseMinutes: 10, routeVi: 'Đường Nguyễn Văn Linh → Cầu Rồng → Trung tâm Hải Châu / Biển Mỹ Khê', routeEn: 'Nguyen Van Linh Blvd → Dragon Bridge → Downtown / My Khe Beach', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Đà Nẵng (Đường sắt Thống Nhất)', nameEn: 'Da Nang Railway Station', codeOrLine: 'ĐN · Tuyến Bắc–Nam & Tàu Di sản Huế–Đà Nẵng', distanceKm: 1.6, baseMinutes: 8, routeVi: '791 Hải Phòng, Thanh Khê → Đường Lê Duẩn', routeEn: '791 Hai Phong St → Le Duan Downtown', isWithinProvince: true },
      bus: { kind: 'bus', nameVi: 'Bến xe Trung tâm Đà Nẵng', nameEn: 'Da Nang Central Bus Terminal', codeOrLine: 'Tôn Đức Thắng – Quốc lộ 1A', distanceKm: 6.5, baseMinutes: 18, routeVi: 'Đường Điện Biên Phủ – Ngã ba Huế → Trung tâm', routeEn: 'Dien Bien Phu Blvd – Hue Overpass', isWithinProvince: true }
    }
  },
  hue: {
    landmarks: [
      { name: 'Quần thể Di tích Cố đô Huế (Đại Nội & Lăng tẩm)', nameEn: 'Complex of Hue Monuments', area: 'TP. Huế', category: 'landmark', type: 'outdoor', descriptionVi: 'Di sản Văn hóa Thế giới UNESCO với Hoàng thành, Ngọ Môn và các lăng vua triều Nguyễn.', descriptionEn: 'UNESCO Imperial Citadel and Nguyen royal tombs.', bestTimeVi: '07:30 - 17:00', bestTimeEn: '07:30 - 17:00', distanceFromCenterKm: 2.0 },
      { name: 'Chùa Thiên Mụ & Đồi Vọng Cảnh', nameEn: 'Thien Mu Pagoda & Vong Canh Hill', area: 'Kim Long / Thủy Xuân', category: 'landmark', type: 'outdoor', descriptionVi: 'Thắng cảnh sông Hương thơ mộng bậc nhất đất Thần Kinh.', descriptionEn: 'Iconic riverside pagoda and panoramic Perfume River bend.', bestTimeVi: '06:00 - 18:00', bestTimeEn: '06:00 - 18:00', distanceFromCenterKm: 5.5 },
      { name: 'Vườn Quốc gia Bạch Mã & Đầm Phá Tam Giang', nameEn: 'Bach Ma National Park & Tam Giang Lagoon', area: 'Phú Lộc / Quảng Điền', category: 'landmark', type: 'outdoor', descriptionVi: 'Rừng nguyên sinh, thác Đỗ Quyên và hệ đầm phá nước lợ lớn nhất Đông Nam Á.', descriptionEn: 'Misty mountain waterfalls and Southeast Asia’s largest coastal lagoon.', bestTimeVi: '06:30 - 17:30', bestTimeEn: '06:30 - 17:30', distanceFromCenterKm: 35.0 }
    ],
    entertainment: [
      { name: 'Phố đi bộ Nguyễn Đình Chiểu & Phố Tây Phạm Ngũ Lão', nameEn: 'Perfume River Walking Street & Night Zone', area: 'Trung tâm TP. Huế', category: 'entertainment', type: 'outdoor', descriptionVi: 'Ca Huế trên sông Hương, phố đêm ẩm thực và không gian văn hóa ven sông.', descriptionEn: 'Riverside cultural strolls, traditional music boats, and night dining.', bestTimeVi: '18:00 - 22:30', bestTimeEn: '18:00 - 22:30', distanceFromCenterKm: 1.0 },
      { name: 'Công viên nước Thủy Tiên & Làng Hương Thủy Xuân', nameEn: 'Thuy Xuan Incense Village & Eco Parks', area: 'Thủy Xuân, TP. Huế', category: 'entertainment', type: 'outdoor', descriptionVi: 'Trải nghiệm làm hương, nón lá bài thơ và dạo chơi đồi thông.', descriptionEn: 'Artisanal incense craft village and pine-hill walks.', bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00', distanceFromCenterKm: 6.5 },
      { name: 'Suối khoáng nóng Alba Thanh Tân', nameEn: 'Alba Thanh Tan Hot Springs & Zipline', area: 'Phong Điền', category: 'entertainment', type: 'outdoor', descriptionVi: 'Tắm suối khoáng nóng tự nhiên, đường trượt zipline và trò chơi mạo hiểm highwire.', descriptionEn: 'Natural thermal springs, zipline, and family adventure park.', bestTimeVi: '08:00 - 18:00', bestTimeEn: '08:00 - 18:00', distanceFromCenterKm: 28.0 }
    ],
    sports: [
      { name: 'Sân vận động Tự Do & Đua thuyền Sông Hương', nameEn: 'Tu Do Stadium & Perfume River Rowing', area: 'Trung tâm TP. Huế', category: 'sports', type: 'outdoor', descriptionVi: 'Sân vận động bóng đá và tuyến chèo SUP / thuyền rồng truyền thống trên sông Hương.', descriptionEn: 'Football stadium and calm Perfume River paddling.', bestTimeVi: '05:30 - 08:30 & 16:30 - 19:00', bestTimeEn: 'Morning or evening', distanceFromCenterKm: 1.4 },
      { name: 'Sân Golf Laguna Lăng Cô (18 hố)', nameEn: 'Laguna Lang Co Golf Club', area: 'Vịnh Lăng Cô, Phú Lộc', category: 'sports', type: 'outdoor', descriptionVi: 'Sân golf ven biển đẳng cấp quốc tế thiết kế bởi Nick Faldo.', descriptionEn: 'Championship seaside golf course designed by Sir Nick Faldo.', bestTimeVi: '06:00 - 18:00', bestTimeEn: '06:00 - 18:00', distanceFromCenterKm: 52.0 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Phú Bài', nameEn: 'Phu Bai International Airport', codeOrLine: 'HUI', distanceKm: 15, baseMinutes: 25, routeVi: 'Quốc lộ 1A → Đường Hùng Vương → Trung tâm TP. Huế', routeEn: 'National Highway 1A → Hung Vuong Blvd → Hue Center', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Huế (Đường sắt Thống Nhất)', nameEn: 'Hue Railway Station', codeOrLine: 'HUE · Tuyến Bắc–Nam & Tàu Kết nối Di sản', distanceKm: 1.5, baseMinutes: 7, routeVi: 'Số 2 Bùi Thị Xuân → Cầu Dã Viên / Cầu Phú Xuân', routeEn: '2 Bui Thi Xuan St → Central Hue', isWithinProvince: true },
      bus: { kind: 'bus', nameVi: 'Bến xe Phía Nam & Bến xe Phía Bắc Huế', nameEn: 'Hue South & North Bus Terminals', codeOrLine: 'An Dương Vương / Lý Thái Tổ', distanceKm: 3.5, baseMinutes: 12, routeVi: 'Đường An Dương Vương → Hùng Vương', routeEn: 'An Duong Vuong → Hung Vuong', isWithinProvince: true }
    }
  },
  khanhhoa: {
    landmarks: [
      { name: 'Vịnh Nha Trang – Hòn Mun & Tháp Bà Ponagar', nameEn: 'Nha Trang Bay & Po Nagar Cham Towers', area: 'Nha Trang', category: 'landmark', type: 'outdoor', descriptionVi: 'Một trong những vịnh biển đẹp nhất thế giới và di tích Champa nghìn năm.', descriptionEn: 'Scenic turquoise bay, coral sanctuary, and ancient Cham towers.', bestTimeVi: '07:00 - 16:30', bestTimeEn: '07:00 - 16:30', distanceFromCenterKm: 3.0 },
      { name: 'Vịnh Vĩnh Hy – Hang Rái & Vườn Quốc gia Núi Chúa', nameEn: 'Vinh Hy Bay & Nui Chua National Park', area: 'Ninh Hải', category: 'landmark', type: 'outdoor', descriptionVi: 'Cung đường ven biển tuyệt đẹp với rạn san hô cổ Hang Rái và vịnh nước ngọc bích.', descriptionEn: 'Coastal cliff road, fossilized coral terraces, and pristine bay.', bestTimeVi: '06:00 - 17:00', bestTimeEn: '06:00 - 17:00', distanceFromCenterKm: 65.0 },
      { name: 'Tháp Pô Klông Garai & Đồi Cát Nam Cương', nameEn: 'Po Klong Garai Towers & Nam Cuong Dunes', area: 'Phan Rang', category: 'landmark', type: 'outdoor', descriptionVi: 'Quần thể tháp Chăm nguyên vẹn và cồn cát vàng rực nắng miền duyên hải.', descriptionEn: 'Well-preserved Cham brick temples and coastal sand dunes.', bestTimeVi: '06:30 - 10:00 & 15:30 - 17:30', bestTimeEn: 'Morning or late afternoon', distanceFromCenterKm: 75.0 }
    ],
    entertainment: [
      { name: 'VinWonders Nha Trang (Đảo Hòn Tre) & Vinpearl Harbour', nameEn: 'VinWonders Nha Trang & Vinpearl Harbour', area: 'Đảo Hòn Tre, Nha Trang', category: 'entertainment', type: 'outdoor', descriptionVi: 'Cáp treo vượt biển, công viên nước, Tata Show và phố thương mại giải trí đêm.', descriptionEn: 'Cross-sea cable car, water park, aquarium, and harbor nightlife.', bestTimeVi: '08:30 - 21:30', bestTimeEn: '08:30 - 21:30', distanceFromCenterKm: 6.0 },
      { name: 'I-Resort & Tắm bùn khoáng Tháp Bà', nameEn: 'I-Resort Mineral Mud Spa & Water Park', area: 'Vĩnh Ngọc, Nha Trang', category: 'entertainment', type: 'outdoor', descriptionVi: 'Khu nghỉ dưỡng tắm bùn khoáng nóng, suối thác nước thư giãn gia đình.', descriptionEn: 'Hot mineral mud baths and family thermal pools.', bestTimeVi: '08:00 - 18:00', bestTimeEn: '08:00 - 18:00', distanceFromCenterKm: 6.8 },
      { name: 'Nhà hát Đó (Libera Nha Trang) & Chợ đêm Nha Trang', nameEn: 'That Theater & Nha Trang Night Market', area: 'Bãi Tiên / Trần Phú', category: 'entertainment', type: 'indoor', descriptionVi: 'Show múa rối nước – đương đại Rối Mơ và khu phố ẩm thực lưu niệm ven biển.', descriptionEn: 'Contemporary cultural theater shows and beachfront night bazaar.', bestTimeVi: '18:00 - 22:00', bestTimeEn: '18:00 - 22:00', distanceFromCenterKm: 4.5 }
    ],
    sports: [
      { name: 'Lặn biển Hòn Mun & Lướt ván diều Mỹ Hòa (Phan Rang)', nameEn: 'Hon Mun Scuba Diving & My Hoa Kitesurfing', area: 'Vịnh Nha Trang / Ninh Hải', category: 'sports', type: 'outdoor', descriptionVi: 'Trung tâm lặn ngắm san hô hàng đầu Việt Nam và bãi biển lướt ván diều đẳng cấp quốc tế.', descriptionEn: 'Premier scuba diving marine park and world-class kitesurfing lagoon.', bestTimeVi: '08:00 - 16:00', bestTimeEn: '08:00 - 16:00', distanceFromCenterKm: 12.0 },
      { name: 'Sân vận động 19/8 Nha Trang & Sân Golf KN Cam Ranh', nameEn: '19/8 Stadium & KN Golf Links Cam Ranh', area: 'Nha Trang / Bãi Dài', category: 'sports', type: 'outdoor', descriptionVi: 'Sân vận động trung tâm và cụm sân golf ven biển thiết kế bởi Greg Norman.', descriptionEn: 'City stadium and Greg Norman-designed coastal links golf course.', bestTimeVi: '06:00 - 18:30', bestTimeEn: '06:00 - 18:30', distanceFromCenterKm: 18.0 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Cam Ranh', nameEn: 'Cam Ranh International Airport', codeOrLine: 'CXR', distanceKm: 34, baseMinutes: 40, routeVi: 'Đại lộ Nguyễn Tất Thành (đèo Cù Hin ven biển) → Trần Phú, Nha Trang', routeEn: 'Nguyen Tat Thanh Coastal Blvd → Tran Phu, Nha Trang', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Nha Trang & Ga Tháp Chàm', nameEn: 'Nha Trang & Thap Cham Railway Stations', codeOrLine: 'NT · Tuyến Thống Nhất & Tàu Du lịch SNT', distanceKm: 1.5, baseMinutes: 8, routeVi: '17 Thái Nguyên → Ngã 6 Nhà Thờ Núi → Biển Trần Phú', routeEn: '17 Thai Nguyen St → Tran Phu Beachfront', isWithinProvince: true },
      bus: { kind: 'bus', nameVi: 'Bến xe Phía Nam & Phía Bắc Nha Trang', nameEn: 'Nha Trang South & North Bus Terminals', codeOrLine: 'Đường 23/10 – Quốc lộ 1A', distanceKm: 6.5, baseMinutes: 18, routeVi: 'Đường 23 Tháng 10 → Trung tâm Nha Trang', routeEn: '23/10 Road → City Center', isWithinProvince: true }
    }
  },
  lamdong: {
    landmarks: [
      { name: 'Hồ Xuân Hương, Đỉnh Langbiang & Thung lũng Tình Yêu', nameEn: 'Xuan Huong Lake & Langbiang Peak', area: 'Đà Lạt / Lạc Dương', category: 'landmark', type: 'outdoor', descriptionVi: 'Thắng cảnh hồ thông trung tâm và đỉnh núi 2.167m săn mây cao nguyên Lâm Viên.', descriptionEn: 'Pine-fringed highland lake and cloud-hunting summit.', bestTimeVi: '06:00 - 17:00', bestTimeEn: '06:00 - 17:00', distanceFromCenterKm: 12.0 },
      { name: 'Đồi Cát Bay Mũi Né, Bàu Trắng & Hồ Tà Đùng', nameEn: 'Mui Ne Sand Dunes & Ta Dung Lake', area: 'Phan Thiết / Đắk Glong', category: 'landmark', type: 'outdoor', descriptionVi: 'Kết hợp kỳ quan đồi cát sa mạc ven biển và Vịnh Hạ Long Tây Nguyên.', descriptionEn: 'Coastal white sand dunes and island-dotted highland reservoir.', bestTimeVi: '05:30 - 10:00 & 15:30 - 18:00', bestTimeEn: 'Sunrise or sunset', distanceFromCenterKm: 22.0 },
      { name: 'Thác Datanla, Thác Pongour & Ga Đà Lạt Cổ', nameEn: 'Datanla Falls, Pongour & Da Lat Heritage Station', area: 'Đà Lạt / Đức Trọng', category: 'landmark', type: 'outdoor', descriptionVi: 'Thác nước hùng vĩ giữa đại ngàn thông và nhà ga kiến trúc Đông Dương cổ nhất.', descriptionEn: 'Forest waterfalls and historic Art Deco cog railway station.', bestTimeVi: '07:30 - 16:30', bestTimeEn: '07:30 - 16:30', distanceFromCenterKm: 5.0 }
    ],
    entertainment: [
      { name: 'Chợ Đêm Đà Lạt & Quảng trường Lâm Viên', nameEn: 'Da Lat Night Market & Lam Vien Square', area: 'Trung tâm Đà Lạt', category: 'entertainment', type: 'outdoor', descriptionVi: 'Không gian dạo bộ buổi tối sôi động thưởng thức sữa đậu nành nóng và đặc sản cao nguyên.', descriptionEn: 'Evening night market, lakeside plaza, and highland street food.', bestTimeVi: '17:30 - 22:30', bestTimeEn: '17:30 - 22:30', distanceFromCenterKm: 0.8 },
      { name: 'Mongo Land, Puppy Farm & Đồi Chè Cầu Đất', nameEn: 'Mongo Land & Cau Dat Tea Hills', area: 'Tà Nung / Xuân Trường', category: 'entertainment', type: 'outdoor', descriptionVi: 'Khu vui chơi trượt phao khô cầu vồng, nông trại thú cưng và săn mây đồi chè.', descriptionEn: 'Highland slide park, flower farms, and scenic tea plantations.', bestTimeVi: '07:00 - 17:00', bestTimeEn: '07:00 - 17:00', distanceFromCenterKm: 18.0 },
      { name: 'NovaWorld Phan Thiết & Circus Land Mũi Né', nameEn: 'NovaWorld Phan Thiet & Bikini Beach', area: 'Tiến Thành, Phan Thiết', category: 'entertainment', type: 'outdoor', descriptionVi: 'Công viên giải trí ven biển, công viên nước Wonderland và khu vui chơi đêm.', descriptionEn: 'Beachfront amusement park, water park, and boardwalk.', bestTimeVi: '09:00 - 21:00', bestTimeEn: '09:00 - 21:00', distanceFromCenterKm: 14.0 }
    ],
    sports: [
      { name: 'Dalat Palace Golf Club (Đồi Cù) & Sea Links Mũi Né', nameEn: 'Dalat Palace Golf & Sea Links Mui Ne', area: 'Đà Lạt / Phan Thiết', category: 'sports', type: 'outdoor', descriptionVi: 'Sân golf 18 hố lịch sử giữa trung tâm Đà Lạt và sân golf hướng biển Mũi Né.', descriptionEn: 'Historic highland links course and coastal championship golf.', bestTimeVi: '06:00 - 17:30', bestTimeEn: '06:00 - 17:30', distanceFromCenterKm: 1.5 },
      { name: 'Chèo SUP Hồ Tuyền Lâm & Trekking Bidoup – Núi Bà', nameEn: 'Tuyen Lam Lake Kayaking & Bidoup Trekking', area: 'Hồ Tuyền Lâm / Lạc Dương', category: 'sports', type: 'outdoor', descriptionVi: 'Chèo thuyền kayak/SUP xuyên rừng lá phong và đường chạy trail marathon Đà Lạt.', descriptionEn: 'Alpine lake paddling and premier mountain trail running routes.', bestTimeVi: '06:00 - 11:00', bestTimeEn: 'Morning hours', distanceFromCenterKm: 7.5 },
      { name: 'Xe trượt thác Datanla & Lướt ván diều Bãi Rạng Mũi Né', nameEn: 'Datanla Alpine Coaster & Mui Ne Kitesurfing', area: 'Đèo Prenn / Mũi Né', category: 'sports', type: 'outdoor', descriptionVi: 'Đường máng trượt xuyên rừng thông dài nhất Đông Nam Á và gió lướt ván diều lý tưởng.', descriptionEn: 'Forest alpine coaster and top Asian windsurfing/kitesurfing bay.', bestTimeVi: '08:00 - 16:30', bestTimeEn: '08:00 - 16:30', distanceFromCenterKm: 6.0 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Liên Khương', nameEn: 'Lien Khuong Airport', codeOrLine: 'DLI', distanceKm: 30, baseMinutes: 35, routeVi: 'Cao tốc Liên Khương – Prenn → Đèo Prenn / Mimosa → Trung tâm Đà Lạt', routeEn: 'Lien Khuong Expressway – Prenn Pass → Central Da Lat', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Đà Lạt (Tàu du lịch Trại Mát) & Ga Phan Thiết', nameEn: 'Da Lat Heritage Station & Phan Thiet Station', codeOrLine: 'ĐL – Trại Mát / PT – Sài Gòn', distanceKm: 2.5, baseMinutes: 10, routeVi: 'Số 1 Quang Trung, TP. Đà Lạt (hoặc Ga Phan Thiết kết nối Sài Gòn)', routeEn: '1 Quang Trung, Da Lat (or Phan Thiet Station on VNR mainline)', isWithinProvince: true },
      bus: { kind: 'bus', nameVi: 'Bến xe Liên tỉnh Đà Lạt & Bến xe Bắc Phan Thiết', nameEn: 'Da Lat Intercity & Phan Thiet Bus Terminals', codeOrLine: '01 Tô Hiến Thành (Đầu đèo Prenn)', distanceKm: 3.0, baseMinutes: 12, routeVi: 'Đường 3 Tháng 4 → Hồ Xuân Hương', routeEn: '3 Thang 4 St → Xuan Huong Lake', isWithinProvince: true }
    }
  },
  quangninh: {
    landmarks: [
      { name: 'Vịnh Hạ Long & Vịnh Bái Tử Long', nameEn: 'Ha Long Bay & Bai Tu Long Bay', area: 'Hạ Long / Vân Đồn', category: 'landmark', type: 'outdoor', descriptionVi: 'Kỳ quan Thiên nhiên Thế giới UNESCO với hàng nghìn đảo đá vôi và hang động kỳ vĩ.', descriptionEn: 'UNESCO World Heritage karst seascape and limestone caves.', bestTimeVi: '08:00 - 17:00', bestTimeEn: '08:00 - 17:00', distanceFromCenterKm: 6.0 },
      { name: 'Khu di tích & Danh thắng Yên Tử', nameEn: 'Yen Tu Mountain Sacred Complex', area: 'TP. Uông Bí', category: 'landmark', type: 'outdoor', descriptionVi: 'Chùa Đồng trên đỉnh thiêng 1.068m giữa biển mây Đông Bắc.', descriptionEn: 'Sacred summit pagoda 1,068m high in coastal mountain mist.', bestTimeVi: '06:30 - 16:00', bestTimeEn: '06:30 - 16:00', distanceFromCenterKm: 42.0 },
      { name: 'Đảo Cô Tô, Quan Lạn & Bình Liêu', nameEn: 'Co To Island, Quan Lan & Binh Lieu', area: 'Cô Tô / Vân Đồn / Bình Liêu', category: 'landmark', type: 'outdoor', descriptionVi: 'Bãi đá Móng Rồng, bãi cát trắng hoang sơ và sống lưng khủng long biên giới.', descriptionEn: 'Pristine island beaches and scenic mountain ridge trails.', bestTimeVi: '07:00 - 17:00', bestTimeEn: '07:00 - 17:00', distanceFromCenterKm: 55.0 }
    ],
    entertainment: [
      { name: 'Sun World Ha Long (Công viên Rồng & Cáp treo Nữ Hoàng)', nameEn: 'Sun World Ha Long & Typhoon Water Park', area: 'Bãi Cháy, Hạ Long', category: 'entertainment', type: 'outdoor', descriptionVi: 'Tổ hợp công viên giải trí Dragon Park, Công viên nước và Cáp treo vượt vịnh.', descriptionEn: 'Mega amusement complex with cross-bay cable car and water park.', bestTimeVi: '09:00 - 21:00', bestTimeEn: '09:00 - 21:00', distanceFromCenterKm: 4.5 },
      { name: 'Phố cổ Bãi Cháy & Chợ đêm Hạ Long Marina', nameEn: 'Bai Chay Old Quarter & Ha Long Night Market', area: 'Bãi Cháy, Hạ Long', category: 'entertainment', type: 'outdoor', descriptionVi: 'Không gian dạo đêm, ẩm thực hải sản, trình diễn ánh sáng và mua sắm.', descriptionEn: 'Lively coastal evening promenade and night bazaar.', bestTimeVi: '18:00 - 23:00', bestTimeEn: '18:00 - 23:00', distanceFromCenterKm: 5.5 },
      { name: 'Suối khoáng nóng Yoko Onsen Quang Hanh', nameEn: 'Yoko Onsen Quang Hanh', area: 'Cẩm Phả', category: 'entertainment', type: 'indoor', descriptionVi: 'Tổ hợp tắm khoáng nóng chuẩn Nhật Bản giữa thung lũng núi đá xanh mát.', descriptionEn: 'Japanese-style thermal mineral bath sanctuary.', bestTimeVi: '09:00 - 21:00', bestTimeEn: '09:00 - 21:00', distanceFromCenterKm: 15.0 }
    ],
    sports: [
      { name: 'Chèo Kayak Hang Luồn – Vịnh Hạ Long', nameEn: 'Ha Long Bay Sea Kayaking', area: 'Vịnh Hạ Long', category: 'sports', type: 'outdoor', descriptionVi: 'Trải nghiệm chèo kayak khám phá hang động và chân đảo đá vôi trên mặt vịnh êm.', descriptionEn: 'Guided sea kayaking through karst arches and quiet lagoons.', bestTimeVi: '08:00 - 16:00', bestTimeEn: '08:00 - 16:00', distanceFromCenterKm: 7.0 },
      { name: 'FLC Ha Long Bay Golf Club & Đường chạy Marathon Bao biển', nameEn: 'FLC Ha Long Golf & Coastal Running Route', area: 'Hồng Hải / Trần Quốc Nghiễn', category: 'sports', type: 'outdoor', descriptionVi: 'Sân golf đồi ngắm toàn cảnh Vịnh Hạ Long và cung đường chạy bộ đẹp nhất miền Bắc.', descriptionEn: 'Hilltop golf overlooking Ha Long Bay and scenic coastal promenade.', bestTimeVi: '05:30 - 18:00', bestTimeEn: '05:30 - 18:00', distanceFromCenterKm: 3.5 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Vân Đồn', nameEn: 'Van Don International Airport', codeOrLine: 'VDO', distanceKm: 52, baseMinutes: 48, routeVi: 'Cao tốc Hạ Long – Vân Đồn → Cầu Bãi Cháy / Hòn Gai', routeEn: 'Ha Long – Van Don Expressway → Central Ha Long', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Hạ Long & Ga Yên Viên (kết nối Hải Phòng/Hà Nội)', nameEn: 'Ha Long Railway Station', codeOrLine: 'HL · Tuyến Kép – Hạ Long', distanceKm: 9.0, baseMinutes: 18, routeVi: 'Khu vực Giếng Đáy → Quốc lộ 18 → Bãi Cháy', routeEn: 'Gieng Day → National Highway 18 → Bai Chay', isWithinProvince: true },
      bus: { kind: 'bus', nameVi: 'Bến xe Bãi Cháy', nameEn: 'Bai Chay Bus Terminal', codeOrLine: 'Cao tốc Hạ Long – Hải Phòng – Hà Nội', distanceKm: 7.5, baseMinutes: 16, routeVi: 'Đường 279 – Đường Hạ Long → Bãi Cháy / Hòn Gai', routeEn: 'Route 279 – Ha Long Blvd → Center', isWithinProvince: true }
    }
  },
  haiphong: {
    landmarks: [
      { name: 'Vịnh Lan Hạ & Vườn Quốc gia Cát Bà', nameEn: 'Lan Ha Bay & Cat Ba National Park', area: 'Huyện đảo Cát Hải', category: 'landmark', type: 'outdoor', descriptionVi: 'Quần đảo ngọc với bãi tắm Cát Cò, Làng chài Cái Bèo và rừng nhiệt đới.', descriptionEn: 'Emerald bay archipelago and protected island biosphere.', bestTimeVi: '07:30 - 17:00', bestTimeEn: '07:30 - 17:00', distanceFromCenterKm: 32.0 },
      { name: 'Nhà hát Lớn Hải Phòng, Dải vườn hoa & Bảo tàng Hải Phòng', nameEn: 'Hai Phong Opera House & Central Gardens', area: 'Hồng Bàng', category: 'landmark', type: 'outdoor', descriptionVi: 'Kiến trúc di sản trung tâm thành phố Cảng cùng khu phố cổ rợp bóng phượng.', descriptionEn: 'Historic French-colonial square and central parkland.', bestTimeVi: '07:00 - 21:00', bestTimeEn: '07:00 - 21:00', distanceFromCenterKm: 0.6 },
      { name: 'Khu du lịch Đồ Sơn & Hòn Dáu Resort', nameEn: 'Do Son Peninsula & Hon Dau', area: 'Quận Đồ Sơn', category: 'landmark', type: 'outdoor', descriptionVi: 'Bán đảo biển truyền thống với ngọn hải đăng cổ và Biệt thự Bảo Đại.', descriptionEn: 'Historic seaside peninsula with lighthouse and royal villa.', bestTimeVi: '08:00 - 18:00', bestTimeEn: '08:00 - 18:00', distanceFromCenterKm: 21.0 }
    ],
    entertainment: [
      { name: 'Phố đi bộ Thế Lữ & Khu phố ẩm thực Food Tour Hải Phòng', nameEn: 'The Lu Walking Street & Food Tour Quarter', area: 'Hồng Bàng / Ngô Quyền', category: 'entertainment', type: 'outdoor', descriptionVi: 'Tâm điểm giải trí, cà phê ven sông Tam Bạc và food tour đặc sản đất Cảng.', descriptionEn: 'Riverside promenade and famous local street food district.', bestTimeVi: '17:00 - 23:00', bestTimeEn: '17:00 - 23:00', distanceFromCenterKm: 1.0 },
      { name: 'VinWonders Vũ Yên & Đồi Rồng (Dragon Ocean Đồ Sơn)', nameEn: 'VinWonders Vu Yen & Dragon Ocean Do Son', area: 'Thủy Nguyên / Đồ Sơn', category: 'entertainment', type: 'outdoor', descriptionVi: 'Tổ hợp công viên giải trí safari, phố đi bộ và bãi biển nhân tạo quy mô lớn.', descriptionEn: 'Modern island entertainment parks and coastal resorts.', bestTimeVi: '09:00 - 21:30', bestTimeEn: '09:00 - 21:30', distanceFromCenterKm: 12.0 }
    ],
    sports: [
      { name: 'Sân vận động Lạch Tray & Chèo Kayak Vịnh Lan Hạ', nameEn: 'Lach Tray Stadium & Lan Ha Kayaking', area: 'Ngô Quyền / Cát Bà', category: 'sports', type: 'outdoor', descriptionVi: 'Chảo lửa bóng đá Lạch Tray và cung đường chèo kayak/leo núi đá Cát Bà.', descriptionEn: 'Iconic football stadium and adventure kayaking/rock climbing in Cat Ba.', bestTimeVi: '06:00 - 20:00', bestTimeEn: '06:00 - 20:00', distanceFromCenterKm: 2.2 },
      { name: 'Sân Golf Vinpearl Vũ Yên & Dragon Golf Links Đồ Sơn', nameEn: 'Vinpearl Golf Vu Yen & Dragon Golf Links', area: 'Thủy Nguyên / Đồ Sơn', category: 'sports', type: 'outdoor', descriptionVi: 'Hệ thống sân golf đảo sinh thái và sân golf hướng biển tiêu chuẩn quốc tế.', descriptionEn: 'Island and coastal championship golf courses.', bestTimeVi: '06:00 - 18:30', bestTimeEn: '06:00 - 18:30', distanceFromCenterKm: 14.0 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Cát Bi', nameEn: 'Cat Bi International Airport', codeOrLine: 'HPH', distanceKm: 6.5, baseMinutes: 16, routeVi: 'Đường Lê Hồng Phong → Ngã 6 Lạc Viên → Trung tâm Hồng Bàng', routeEn: 'Le Hong Phong Blvd → Downtown', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Hải Phòng (Tuyến Hà Nội – Hải Phòng)', nameEn: 'Hai Phong Railway Station', codeOrLine: 'HP · Tàu Hoa Phượng Đỏ HP1/LP2/LP5', distanceKm: 1.0, baseMinutes: 5, routeVi: '75 Lương Khánh Thiện, Ngô Quyền → Trung tâm', routeEn: '75 Luong Khanh Thien St → Downtown', isWithinProvince: true },
      bus: { kind: 'bus', nameVi: 'Bến xe Thượng Lý & Bến xe Vĩnh Niệm', nameEn: 'Thuong Ly & Vinh Niem Bus Terminals', codeOrLine: 'Cao tốc Hà Nội – Hải Phòng (5B)', distanceKm: 4.5, baseMinutes: 14, routeVi: 'Đường Bạch Đằng / Bùi Viện → Trung tâm', routeEn: 'Bach Dang / Bui Vien → Center', isWithinProvince: true }
    }
  },
  cantho: {
    landmarks: [
      { name: 'Chợ nổi Cái Răng & Bến Ninh Kiều', nameEn: 'Cai Rang Floating Market & Ninh Kieu Wharf', area: 'Cái Răng / Ninh Kiều', category: 'landmark', type: 'outdoor', descriptionVi: 'Di sản văn hóa sông nước độc đáo bậc nhất ĐBSCL nhộn nhịp từ bình minh.', descriptionEn: 'Iconic Mekong River floating market and waterfront promenade.', bestTimeVi: '05:30 - 09:00 & 17:00 - 22:00', bestTimeEn: 'Dawn & evening', distanceFromCenterKm: 4.5 },
      { name: 'Nhà cổ Bình Thủy & Thiền viện Trúc Lâm Phương Nam', nameEn: 'Binh Thuy Ancient House & Truc Lam Monastery', area: 'Bình Thủy / Phong Điền', category: 'landmark', type: 'outdoor', descriptionVi: 'Kiến trúc cổ giao thoa Đông Tây và ngôi thiền viện lớn nhất Tây Nam Bộ.', descriptionEn: '150-year heritage residence and Mekong’s largest Zen monastery.', bestTimeVi: '07:30 - 17:00', bestTimeEn: '07:30 - 17:00', distanceFromCenterKm: 7.0 },
      { name: 'Cồn Sơn – Vườn cây trái & Vườn Cò Bằng Lăng', nameEn: 'Con Son Islet & Bang Lang Stork Sanctuary', area: 'Bình Thủy / Thốt Nốt', category: 'landmark', type: 'outdoor', descriptionVi: 'Du lịch sinh thái miệt vườn cá lóc bay và sân chim thiên nhiên hàng nghìn cá thể.', descriptionEn: 'Eco-island fruit orchards and natural stork sanctuary.', bestTimeVi: '08:00 - 17:30', bestTimeEn: '08:00 - 17:30', distanceFromCenterKm: 9.5 }
    ],
    entertainment: [
      { name: 'Phố đi bộ Ninh Kiều & Chợ đêm Tây Đô', nameEn: 'Ninh Kieu Walking Street & Tay Do Night Market', area: 'Quận Ninh Kiều', category: 'entertainment', type: 'outdoor', descriptionVi: 'Du thuyền sông Hậu nghe đờn ca tài tử và khu ẩm thực chợ đêm.', descriptionEn: 'Evening river dining cruises, folk music, and night bazaar.', bestTimeVi: '18:00 - 22:30', bestTimeEn: '18:00 - 22:30', distanceFromCenterKm: 0.8 },
      { name: 'Làng Du lịch Mỹ Khánh & Căn nhà màu tím', nameEn: 'My Khanh Eco-Tourism Village', area: 'Phong Điền', category: 'entertainment', type: 'outdoor', descriptionVi: 'Trò chơi dân gian miệt vườn, đua heo, tát mương bắt cá và ẩm thực đồng quê.', descriptionEn: 'Family countryside amusement village with traditional Mekong games.', bestTimeVi: '08:00 - 17:30', bestTimeEn: '08:00 - 17:30', distanceFromCenterKm: 11.0 }
    ],
    sports: [
      { name: 'Sân vận động Cần Thơ & Nhà thi đấu Đa năng TP', nameEn: 'Can Tho Stadium & City Sports Arena', area: 'Cái Khế, Ninh Kiều', category: 'sports', type: 'outdoor', descriptionVi: 'Sân vận động quy mô lớn nhất ĐBSCL cùng đường chạy bộ công viên Sông Hậu.', descriptionEn: 'Largest stadium in the Mekong Delta with riverfront jogging parks.', bestTimeVi: '05:30 - 08:30 & 16:30 - 20:00', bestTimeEn: 'Morning or evening', distanceFromCenterKm: 1.8 },
      { name: 'Đua vỏ lãi / Chèo xuồng Kayak rạch nhỏ Phong Điền', nameEn: 'Mekong Canal Kayaking & Cycling', area: 'Phong Điền / Cồn Ấu', category: 'sports', type: 'outdoor', descriptionVi: 'Đạp xe qua đường làng xanh mát và chèo xuồng khám phá rạch dừa nước.', descriptionEn: 'Countryside cycling paths and tranquil canal paddling.', bestTimeVi: '06:00 - 10:30', bestTimeEn: 'Morning hours', distanceFromCenterKm: 9.0 }
    ],
    transitHubs: {
      airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Cần Thơ', nameEn: 'Can Tho International Airport', codeOrLine: 'VCA', distanceKm: 10, baseMinutes: 20, routeVi: 'Đường Võ Văn Kiệt → Cầu Quang Trung / Hòa Bình → Bến Ninh Kiều', routeEn: 'Vo Van Kiet Blvd → Central Ninh Kieu', isWithinProvince: true },
      railway: { kind: 'railway', nameVi: 'Ga Sài Gòn (Kết nối gần nhất ĐBSCL – Quy hoạch đường sắt TP.HCM–Cần Thơ)', nameEn: 'Saigon Railway Station (Nearest VNR Rail Hub)', codeOrLine: 'SG · Trung chuyển Cao tốc Trung Lương – Mỹ Thuận – Cần Thơ', distanceKm: 168, baseMinutes: 155, routeVi: 'Cao tốc TP.HCM – Trung Lương – Mỹ Thuận – Cần Thơ → Ninh Kiều', routeEn: 'HCMC – Can Tho Expressway', isWithinProvince: false },
      bus: { kind: 'bus', nameVi: 'Bến xe Trung tâm Cần Thơ', nameEn: 'Can Tho Central Bus Terminal', codeOrLine: 'Khu đô thị Nam Cần Thơ (QL1A)', distanceKm: 5.5, baseMinutes: 15, routeVi: 'Cầu Hưng Lợi → Đường 30/4 → Trung tâm Ninh Kiều', routeEn: 'Hung Loi Bridge → 30/4 Road → Ninh Kieu', isWithinProvince: true }
    }
  }
};

// Transit Hub lookup covering ALL remaining provinces (28..34) so every province displays exact airport, VNR railway station, and intercity bus terminal!
const PROVINCE_TRANSIT_HUBS: Record<string, ProvinceTravelExtension['transitHubs']> = {
  tuyenquang: {
    airport: { kind: 'airport', nameVi: 'Sân bay Nội Bài (Hà Nội — gần nhất)', nameEn: 'Noi Bai Int’l Airport (Nearest)', codeOrLine: 'HAN', distanceKm: 122, baseMinutes: 120, routeVi: 'Cao tốc Tuyên Quang – Phú Thọ – Nội Bài – Lào Cai', routeEn: 'Tuyen Quang – Phu Tho – Noi Bai Expressway', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Đoan Thượng / Ga Việt Trì (Kết nối tuyến Hà Nội – Lào Cai)', nameEn: 'Viet Tri / Yen Bai VNR Station', codeOrLine: 'YB · Tuyến Hà Nội – Lào Cai', distanceKm: 54, baseMinutes: 65, routeVi: 'Quốc lộ 2 → Đoan Hùng → Ga Yên Bái / Việt Trì', routeEn: 'Highway 2 → VNR Station', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách Tuyên Quang & Bến xe Hà Giang', nameEn: 'Tuyen Quang & Ha Giang Bus Terminals', codeOrLine: 'QL2 · Cao tốc Tuyên Quang – Hà Giang', distanceKm: 3.0, baseMinutes: 10, routeVi: 'Đường Bình Thuận – Quốc lộ 2 → Trung tâm', routeEn: 'Binh Thuan – QL2 → Center', isWithinProvince: true }
  },
  caobang: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Nội Bài (gần nhất)', nameEn: 'Noi Bai Int’l Airport (Nearest)', codeOrLine: 'HAN', distanceKm: 265, baseMinutes: 250, routeVi: 'Cao tốc Đồng Đăng – Trà Lĩnh / Quốc lộ 3', routeEn: 'Highway 3 / Expressway Corridor', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Đồng Đăng / Ga Lạng Sơn (Kết nối gần nhất)', nameEn: 'Lang Son / Dong Dang VNR Station', codeOrLine: 'LS · Tuyến Hà Nội – Đồng Đăng', distanceKm: 128, baseMinutes: 150, routeVi: 'Quốc lộ 4A (Cao Bằng – Thất Khê – Lạng Sơn)', routeEn: 'Highway 4A → Lang Son Station', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Liên tỉnh Cao Bằng', nameEn: 'Cao Bang Bus Terminal', codeOrLine: 'QL3 · QL4A · Tuyến Thác Bản Giốc', distanceKm: 3.5, baseMinutes: 12, routeVi: 'Đường 3 Tháng 10 – Cầu Bằng Giang → Trung tâm', routeEn: '3/10 Road → City Center', isWithinProvince: true }
  },
  laichau: {
    airport: { kind: 'airport', nameVi: 'Sân bay Điện Biên Phủ (gần nhất)', nameEn: 'Dien Bien Phu Airport (Nearest)', codeOrLine: 'DIN', distanceKm: 195, baseMinutes: 240, routeVi: 'Quốc lộ 12 (Lai Châu – Mường Lay – Điện Biên)', routeEn: 'Highway 12 → Dien Bien Airport', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Lào Cai (Kết nối tuyến Hà Nội – Lào Cai qua Đèo Ô Quy Hồ)', nameEn: 'Lao Cai VNR Station (via O Quy Ho Pass)', codeOrLine: 'LC · Tuyến Hà Nội – Lào Cai (SP3/SP4)', distanceKm: 105, baseMinutes: 145, routeVi: 'Quốc lộ 4D (TP. Lai Châu → Sa Pa → Ga Lào Cai)', routeEn: 'Highway 4D → Sa Pa → Lao Cai Station', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách Tỉnh Lai Châu', nameEn: 'Lai Chau Provincial Bus Terminal', codeOrLine: 'QL4D · QL32 · Tuyến Hà Nội – Sa Pa', distanceKm: 2.5, baseMinutes: 8, routeVi: 'Đại lộ Lê Lợi → Trung tâm TP. Lai Châu', routeEn: 'Le Loi Blvd → Center', isWithinProvince: true }
  },
  laocai: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Nội Bài (kết nối Cao tốc CT05)', nameEn: 'Noi Bai Int’l Airport (via CT05 Expressway)', codeOrLine: 'HAN', distanceKm: 255, baseMinutes: 205, routeVi: 'Cao tốc Nội Bài – Lào Cai (CT05) thẳng tới TP. Lào Cai', routeEn: 'Noi Bai – Lao Cai Expressway (CT05)', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Lào Cai (Tàu Du lịch Sa Pa)', nameEn: 'Lao Cai Railway Station', codeOrLine: 'LC · Tàu SP3/SP4 Hà Nội – Lào Cai', distanceKm: 1.5, baseMinutes: 6, routeVi: 'Quảng trường Ga Lào Cai → Cầu Cốc Lếu (hoặc 34 km lên Sa Pa)', routeEn: 'Lao Cai Station Plaza (34 km up to Sa Pa)', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Trung tâm Lào Cai & Bến xe Sa Pa', nameEn: 'Lao Cai Central & Sa Pa Bus Stations', codeOrLine: 'QL4D · Cao tốc Nội Bài – Lào Cai', distanceKm: 3.0, baseMinutes: 10, routeVi: 'Đại lộ Trần Hưng Đạo → Trung tâm', routeEn: 'Tran Hung Dao Blvd → Center', isWithinProvince: true }
  },
  thainguyen: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Nội Bài (Hà Nội)', nameEn: 'Noi Bai Int’l Airport', codeOrLine: 'HAN', distanceKm: 52, baseMinutes: 50, routeVi: 'Cao tốc Hà Nội – Thái Nguyên (QL3 mới) → Nút giao Sóc Sơn', routeEn: 'Hanoi – Thai Nguyen Expressway', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Thái Nguyên & Ga Lưu Xá', nameEn: 'Thai Nguyen Railway Station', codeOrLine: 'TN · Tuyến Hà Nội – Quán Triều', distanceKm: 1.8, baseMinutes: 8, routeVi: 'Đường Ga – Lương Ngọc Quyến → Trung tâm', routeEn: 'Luong Ngoc Quyen St → Center', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Trung tâm Thái Nguyên', nameEn: 'Thai Nguyen Central Bus Terminal', codeOrLine: 'QL3 · Cao tốc CT07', distanceKm: 2.8, baseMinutes: 10, routeVi: 'Đường Việt Bắc → Hoàng Văn Thụ', routeEn: 'Viet Bac Rd → Center', isWithinProvince: true }
  },
  dienbien: {
    airport: { kind: 'airport', nameVi: 'Sân bay Điện Biên Phủ (Đường băng 2.400m)', nameEn: 'Dien Bien Phu Airport', codeOrLine: 'DIN', distanceKm: 4.0, baseMinutes: 12, routeVi: 'Đường Võ Nguyên Giáp → Trung tâm Đồi A1 (TP. Điện Biên Phủ)', routeEn: 'Vo Nguyen Giap Blvd → City Center', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Lào Cai / Ga Hà Nội (Kết nối đường bộ Tây Bắc)', nameEn: 'Lao Cai / Hanoi VNR Station (Nearest)', codeOrLine: 'Tuyến QL279 – QL6', distanceKm: 295, baseMinutes: 360, routeVi: 'Quốc lộ 279 / Cao tốc Sơn La – Hòa Bình', routeEn: 'Highway 279 / Northwest Corridor', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách Điện Biên Phủ', nameEn: 'Dien Bien Phu Bus Terminal', codeOrLine: 'QL279 · QL12 · Tuyến Mỹ Đình', distanceKm: 2.2, baseMinutes: 8, routeVi: 'Đường Võ Nguyên Giáp → Quảng trường 7/5', routeEn: 'Vo Nguyen Giap → 7/5 Square', isWithinProvince: true }
  },
  langson: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Nội Bài (Hà Nội)', nameEn: 'Noi Bai Int’l Airport', codeOrLine: 'HAN', distanceKm: 138, baseMinutes: 115, routeVi: 'Cao tốc Bắc Giang – Lạng Sơn (CT01) → Cao tốc Nội Bài', routeEn: 'Bac Giang – Lang Son Expressway (CT01)', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Lạng Sơn & Ga Đồng Đăng (Liên vận Quốc tế)', nameEn: 'Lang Son & Dong Dang Stations', codeOrLine: 'LS · ĐĐ · Tuyến Hà Nội – Đồng Đăng', distanceKm: 1.2, baseMinutes: 5, routeVi: 'Đường Lê Lợi – Trần Đăng Ninh → Trung tâm', routeEn: 'Le Loi – Tran Dang Ninh → Center', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Phía Bắc & Phía Nam Lạng Sơn', nameEn: 'Lang Son North & South Bus Terminals', codeOrLine: 'QL1A · Cao tốc CT01', distanceKm: 3.5, baseMinutes: 12, routeVi: 'Đường Bà Triệu – Quốc lộ 1A → Trung tâm', routeEn: 'Ba Trieu St → Downtown', isWithinProvince: true }
  },
  sonla: {
    airport: { kind: 'airport', nameVi: 'Sân bay Điện Biên Phủ / Sân bay Nội Bài', nameEn: 'Dien Bien / Noi Bai Airport (Nearest)', codeOrLine: 'DIN / HAN', distanceKm: 155, baseMinutes: 210, routeVi: 'Quốc lộ 6 (Mộc Châu – Hòa Bình – Hà Nội) hoặc Đèo Pha Đin đi Điện Biên', routeEn: 'Highway 6 / Pha Din Pass', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Hà Nội (Kết nối QL6 qua Hòa Bình – Mộc Châu)', nameEn: 'Hanoi VNR Station (via Highway 6)', codeOrLine: 'HN · Trung chuyển Cao tốc Hòa Bình – Mộc Châu', distanceKm: 295, baseMinutes: 300, routeVi: 'Quốc lộ 6 → Cao tốc Đại lộ Thăng Long → Ga Hà Nội', routeEn: 'Highway 6 → Hanoi Station', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách TP. Sơn La & Bến xe Mộc Châu', nameEn: 'Son La & Moc Chau Bus Terminals', codeOrLine: 'QL6 · Tuyến Tây Bắc – Mỹ Đình', distanceKm: 3.0, baseMinutes: 10, routeVi: 'Đường Tô Hiệu / Quốc lộ 6 → Trung tâm', routeEn: 'To Hieu St → Center', isWithinProvince: true }
  },
  phutho: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Nội Bài', nameEn: 'Noi Bai Int’l Airport', codeOrLine: 'HAN', distanceKm: 54, baseMinutes: 50, routeVi: 'Cao tốc Nội Bài – Lào Cai (IC7 Việt Trì) → Đại lộ Hùng Vương', routeEn: 'Noi Bai – Lao Cai Expressway (Exit IC7)', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Việt Trì (Đường sắt Hà Nội – Lào Cai)', nameEn: 'Viet Tri Railway Station', codeOrLine: 'VT · Tuyến Hà Nội – Lào Cai', distanceKm: 2.0, baseMinutes: 8, routeVi: 'Đại lộ Hùng Vương → Quảng trường Hùng Vương', routeEn: 'Hung Vuong Blvd → Downtown', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách Việt Trì & Bến xe Hòa Bình', nameEn: 'Viet Tri & Hoa Binh Bus Terminals', codeOrLine: 'QL2 · Cao tốc CT05 / QL6', distanceKm: 3.2, baseMinutes: 12, routeVi: 'Đại lộ Hùng Vương – Nguyễn Tất Thành', routeEn: 'Hung Vuong Blvd', isWithinProvince: true }
  },
  bacninh: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Nội Bài (Kết nối QL18)', nameEn: 'Noi Bai Int’l Airport (via Highway 18)', codeOrLine: 'HAN', distanceKm: 34, baseMinutes: 35, routeVi: 'Quốc lộ 18 (Cao tốc Nội Bài – Bắc Ninh) → TP. Bắc Ninh', routeEn: 'Highway 18 Expressway → Bac Ninh Center', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Bắc Ninh & Ga Bắc Giang (Tuyến Hà Nội – Đồng Đăng)', nameEn: 'Bac Ninh & Bac Giang VNR Stations', codeOrLine: 'BN · Tuyến Hà Nội – Lạng Sơn', distanceKm: 1.4, baseMinutes: 6, routeVi: 'Đường Nguyễn Trãi – Lý Thái Tổ → Trung tâm', routeEn: 'Nguyen Trai – Ly Thai To → Center', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách Bắc Ninh & Bến xe Bắc Giang', nameEn: 'Bac Ninh & Bac Giang Bus Terminals', codeOrLine: 'QL1A · QL18 · Cao tốc Hà Nội – Bắc Giang', distanceKm: 2.2, baseMinutes: 10, routeVi: 'Đường Nguyễn Văn Cừ – Ngã 6 Bắc Ninh', routeEn: 'Nguyen Van Cu St → Center', isWithinProvince: true }
  },
  hungyen: {
    airport: { kind: 'airport', nameVi: 'Sân bay Nội Bài (HAN) / Cát Bi (HPH)', nameEn: 'Noi Bai (HAN) / Cat Bi (HPH) Airports', codeOrLine: 'HAN / HPH', distanceKm: 58, baseMinutes: 60, routeVi: 'Cao tốc Hà Nội – Hải Phòng (CT04) – Đường nối 2 cao tốc', routeEn: 'Hanoi – Hai Phong Expressway Connector', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Lạc Đạo (Hưng Yên) / Ga Nam Định', nameEn: 'Lac Dao / Nam Dinh VNR Stations', codeOrLine: 'LĐ · Tuyến Hà Nội – Hải Phòng', distanceKm: 22, baseMinutes: 30, routeVi: 'Quốc lộ 39A → Phố Nối → TP. Hưng Yên / Thái Bình', routeEn: 'Highway 39A → Center', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách Hưng Yên & Bến xe Thái Bình', nameEn: 'Hung Yen & Thai Binh Bus Terminals', codeOrLine: 'QL39A · QL10 · Cao tốc CT04', distanceKm: 2.5, baseMinutes: 10, routeVi: 'Đường Nguyễn Văn Linh / Lý Bôn → Trung tâm', routeEn: 'Nguyen Van Linh / Ly Bon → Center', isWithinProvince: true }
  },
  ninhbinh: {
    airport: { kind: 'airport', nameVi: 'Sân bay Thọ Xuân (Thanh Hóa) / Nội Bài (HAN)', nameEn: 'Tho Xuan (THD) / Noi Bai (HAN) Airports', codeOrLine: 'THD / HAN', distanceKm: 86, baseMinutes: 85, routeVi: 'Cao tốc Bắc Nam (Mai Sơn – QL45) hoặc Cao tốc Pháp Vân – Ninh Bình', routeEn: 'North-South Expressway (Mai Son / Cau Gie)', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Ninh Bình & Ga Nam Định (Đường sắt Thống Nhất)', nameEn: 'Ninh Binh & Nam Dinh VNR Stations', codeOrLine: 'NB · NĐ · Tuyến Bắc–Nam (SE1–SE8)', distanceKm: 1.5, baseMinutes: 6, routeVi: 'Số 1 Hoàng Hoa Thám → Quốc lộ 1A → Tràng An', routeEn: 'Hoang Hoa Tham St → Downtown / Trang An', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách Ninh Bình & Bến xe Nam Định', nameEn: 'Ninh Binh & Nam Dinh Bus Terminals', codeOrLine: 'QL1A · Cao tốc CT01', distanceKm: 2.8, baseMinutes: 10, routeVi: 'Đường Trần Hưng Đạo – Quốc lộ 1A', routeEn: 'Tran Hung Dao – QL1A', isWithinProvince: true }
  },
  thanhhoa: {
    airport: { kind: 'airport', nameVi: 'Sân bay Thọ Xuân (Thanh Hóa)', nameEn: 'Tho Xuan Airport', codeOrLine: 'THD', distanceKm: 36, baseMinutes: 42, routeVi: 'Quốc lộ 47 → Đại lộ Lê Lợi → Trung tâm TP. Thanh Hóa / Sầm Sơn', routeEn: 'Highway 47 → Le Loi Blvd → City Center', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Thanh Hóa (Đường sắt Thống Nhất)', nameEn: 'Thanh Hoa Railway Station', codeOrLine: 'TH · Tuyến Bắc–Nam (SE1–SE8, QB1)', distanceKm: 2.0, baseMinutes: 8, routeVi: 'Đường Dương Đình Nghệ → Đại lộ Lê Lợi', routeEn: 'Duong Dinh Nghe → Le Loi Blvd', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Phía Bắc & Phía Nam Thanh Hóa', nameEn: 'Thanh Hoa North & South Bus Terminals', codeOrLine: 'QL1A · Cao tốc Mai Sơn – QL45', distanceKm: 4.0, baseMinutes: 12, routeVi: 'Đường Bà Triệu / Quang Trung → Trung tâm', routeEn: 'Ba Trieu / Quang Trung → Center', isWithinProvince: true }
  },
  nghean: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Vinh', nameEn: 'Vinh International Airport', codeOrLine: 'VII', distanceKm: 7.0, baseMinutes: 15, routeVi: 'Đại lộ Lê Nin (Vinh – Cửa Lò) → Quảng trường Hồ Chí Minh', routeEn: 'Lenin Blvd → Ho Chi Minh Square', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Vinh (Ga trọng điểm Đường sắt Thống Nhất)', nameEn: 'Vinh Railway Station', codeOrLine: 'VINH · Tàu NA1/NA2 & SE1–SE8', distanceKm: 2.2, baseMinutes: 8, routeVi: 'Số 1 Lệ Ninh → Đường Phan Bội Châu → Quang Trung', routeEn: 'Le Ninh St → Quang Trung', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Bắc Vinh & Bến xe Phía Đông Vinh', nameEn: 'Vinh North & East Bus Terminals', codeOrLine: 'QL1A · Đường tránh Vinh', distanceKm: 5.5, baseMinutes: 15, routeVi: 'Đại lộ Thăng Long / Lê Nin → Trung tâm TP. Vinh', routeEn: 'Lenin Blvd → Vinh Center', isWithinProvince: true }
  },
  hatinh: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Vinh (Nghệ An — qua Cầu Bến Thủy)', nameEn: 'Vinh Int’l Airport (via Ben Thuy Bridge)', codeOrLine: 'VII', distanceKm: 56, baseMinutes: 60, routeVi: 'Quốc lộ 1A / Cao tốc Diễn Châu – Bãi Vọt – Hàm Nghi → TP. Hà Tĩnh', routeEn: 'Highway 1A / Expressway → Ha Tinh Center', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Yên Trung (Đức Thọ) & Ga Hương Phố', nameEn: 'Yen Trung & Huong Pho Stations', codeOrLine: 'YT · Tuyến Bắc–Nam', distanceKm: 32, baseMinutes: 38, routeVi: 'Quốc lộ 8A / Đường tỉnh → TP. Hà Tĩnh', routeEn: 'Highway 8A → Ha Tinh City', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Khách Trung tâm Hà Tĩnh', nameEn: 'Ha Tinh Central Bus Terminal', codeOrLine: 'QL1A · Hàm Nghi', distanceKm: 2.5, baseMinutes: 10, routeVi: 'Đường Hàm Nghi → Phan Đình Phùng', routeEn: 'Ham Nghi → Phan Dinh Phung', isWithinProvince: true }
  },
  quangtri: {
    airport: { kind: 'airport', nameVi: 'Sân bay Đồng Hới (Quảng Bình cũ)', nameEn: 'Dong Hoi Airport', codeOrLine: 'VDH', distanceKm: 6.0, baseMinutes: 14, routeVi: 'Quốc lộ 1A / Đường ven biển Trương Pháp → Đồng Hới / Đông Hà', routeEn: 'Highway 1A / Truong Phap Coastal Rd', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Đồng Hới & Ga Đông Hà (Đường sắt Thống Nhất)', nameEn: 'Dong Hoi & Dong Ha VNR Stations', codeOrLine: 'ĐH · QB1/QB2 & SE1–SE8', distanceKm: 3.0, baseMinutes: 10, routeVi: 'Đường Lê Lợi / Trần Hưng Đạo → Trung tâm', routeEn: 'Le Loi / Tran Hung Dao → Center', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Đông Hà & Bến xe Đồng Hới', nameEn: 'Dong Ha & Dong Hoi Bus Terminals', codeOrLine: 'QL1A · QL9', distanceKm: 3.5, baseMinutes: 12, routeVi: 'Đường Hùng Vương / Trần Hưng Đạo', routeEn: 'Hung Vuong / Tran Hung Dao', isWithinProvince: true }
  },
  quangngai: {
    airport: { kind: 'airport', nameVi: 'Sân bay Chu Lai (VCL) & Sân bay Pleiku (PXU)', nameEn: 'Chu Lai (VCL) / Pleiku (PXU) Airports', codeOrLine: 'VCL', distanceKm: 42, baseMinutes: 45, routeVi: 'Cao tốc Đà Nẵng – Quảng Ngãi / Quốc lộ 1A → TP. Quảng Ngãi', routeEn: 'Expressway / Highway 1A → Quang Ngai City', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Quảng Ngãi (Đường sắt Thống Nhất)', nameEn: 'Quang Ngai Railway Station', codeOrLine: 'QNG · Tuyến Bắc–Nam (SE1–SE8, SE21)', distanceKm: 2.0, baseMinutes: 8, routeVi: '204 Nguyễn Chí Thanh → Quang Trung', routeEn: 'Nguyen Chi Thanh → Quang Trung', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Chín Nghĩa & Bến xe Quảng Ngãi / Kon Tum', nameEn: 'Quang Ngai & Kon Tum Bus Terminals', codeOrLine: 'QL1A · QL24 (Đi Măng Đen)', distanceKm: 2.8, baseMinutes: 10, routeVi: 'Đường Đinh Tiên Hoàng / Quang Trung', routeEn: 'Dinh Tien Hoang → Center', isWithinProvince: true }
  },
  gialai: {
    airport: { kind: 'airport', nameVi: 'Sân bay Phù Cát (UIH — Quy Nhơn) & Sân bay Pleiku (PXU)', nameEn: 'Phu Cat (UIH) & Pleiku (PXU) Airports', codeOrLine: 'UIH / PXU', distanceKm: 32, baseMinutes: 38, routeVi: 'Quốc lộ 19B / Quốc lộ 19 → Quy Nhơn & Pleiku', routeEn: 'Highway 19B / 19 → Quy Nhon & Pleiku', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Diêu Trì & Ga Quy Nhơn (Đường sắt Thống Nhất)', nameEn: 'Dieu Tri & Quy Nhon VNR Stations', codeOrLine: 'DT · QN · Tuyến Bắc–Nam & Tàu SE29/SE30', distanceKm: 11, baseMinutes: 18, routeVi: 'Quốc lộ 1A → Tây Sơn / Xuân Diệu (Quy Nhơn)', routeEn: 'Highway 1A → Central Quy Nhon', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Trung tâm Quy Nhơn & Bến xe Đức Long Pleiku', nameEn: 'Quy Nhon & Pleiku Bus Terminals', codeOrLine: 'QL1A · QL19 · QL14', distanceKm: 3.5, baseMinutes: 12, routeVi: 'Đường Tây Sơn / Lý Thường Kiệt → Trung tâm', routeEn: 'Tay Son Blvd → Center', isWithinProvince: true }
  },
  daklak: {
    airport: { kind: 'airport', nameVi: 'Sân bay Buôn Ma Thuột (BMV) & Sân bay Tuy Hòa (TBB)', nameEn: 'Buon Ma Thuot (BMV) & Tuy Hoa (TBB) Airports', codeOrLine: 'BMV / TBB', distanceKm: 9.0, baseMinutes: 16, routeVi: 'Quốc lộ 27 → Đường Nguyễn Tất Thành → Ngã 6 Ban Mê', routeEn: 'Highway 27 → Nguyen Tat Thanh → Center', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Tuy Hòa (Đường sắt Thống Nhất)', nameEn: 'Tuy Hoa Railway Station', codeOrLine: 'THO · Tuyến Bắc–Nam (SE1–SE8)', distanceKm: 2.0, baseMinutes: 8, routeVi: '149 Lê Trung Kiên (TP. Tuy Hòa) / Quốc lộ 26 lên Buôn Ma Thuột', routeEn: 'Le Trung Kien St (Tuy Hoa) / Highway 26', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Phía Nam Buôn Ma Thuột & Bến xe Tuy Hòa', nameEn: 'Buon Ma Thuot & Tuy Hoa Bus Terminals', codeOrLine: 'QL14 · QL26 · QL1A', distanceKm: 4.5, baseMinutes: 14, routeVi: 'Đường Võ Văn Kiệt / Hùng Vương → Trung tâm', routeEn: 'Vo Van Kiet → Downtown', isWithinProvince: true }
  },
  dongnai: {
    airport: { kind: 'airport', nameVi: 'Sân bay Tân Sơn Nhất (SGN) & Cảng HKQT Long Thành', nameEn: 'Tan Son Nhat (SGN) / Long Thanh Int’l Airport', codeOrLine: 'SGN', distanceKm: 32, baseMinutes: 45, routeVi: 'Quốc lộ 1A / Cao tốc TP.HCM – Long Thành – Dầu Giây → Biên Hòa', routeEn: 'Highway 1A / HCMC–Long Thanh Expressway', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Biên Hòa (Ga trọng điểm Đường sắt Thống Nhất)', nameEn: 'Bien Hoa Railway Station', codeOrLine: 'BH · Tuyến Bắc–Nam (SE1–SE8, SPT1)', distanceKm: 2.0, baseMinutes: 8, routeVi: 'Đường Hưng Đạo Vương → Trung tâm TP. Biên Hòa', routeEn: 'Hung Dao Vuong St → Bien Hoa Center', isWithinProvince: true },
    bus: { kind: 'bus', nameVi: 'Bến xe Biên Hòa & Bến xe Đồng Xoài', nameEn: 'Bien Hoa & Dong Xoai Bus Terminals', codeOrLine: 'QL1A · QL51 · QL14', distanceKm: 3.5, baseMinutes: 12, routeVi: 'Đường Nguyễn Ái Quốc / Phạm Văn Thuận', routeEn: 'Nguyen Ai Quoc St → Center', isWithinProvince: true }
  },
  tayninh: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Tân Sơn Nhất (gần nhất)', nameEn: 'Tan Son Nhat Int’l Airport (Nearest)', codeOrLine: 'SGN', distanceKm: 92, baseMinutes: 110, routeVi: 'Quốc lộ 22 → Trảng Bàng → Quốc lộ 22B → TP. Tây Ninh', routeEn: 'Highway 22 – 22B → Tay Ninh', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Sài Gòn (Kết nối gần nhất qua QL22 / QL1A)', nameEn: 'Saigon Railway Station (Nearest)', codeOrLine: 'SG · Tuyến Bắc–Nam', distanceKm: 94, baseMinutes: 115, routeVi: 'Quốc lộ 22 → Ngã tư An Sương → Ga Sài Gòn', routeEn: 'Highway 22 → Saigon Station', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Tây Ninh & Bến xe Tân An', nameEn: 'Tay Ninh & Tan An Bus Terminals', codeOrLine: 'QL22B · QL1A · Cao tốc Trung Lương', distanceKm: 2.5, baseMinutes: 10, routeVi: 'Đường Trưng Nữ Vương / 30 Tháng 4 → Trung tâm', routeEn: '30 Thang 4 St → Center', isWithinProvince: true }
  },
  dongthap: {
    airport: { kind: 'airport', nameVi: 'Sân bay Tân Sơn Nhất (72km từ Mỹ Tho) / Sân bay Cần Thơ', nameEn: 'Tan Son Nhat (SGN) / Can Tho (VCA)', codeOrLine: 'SGN / VCA', distanceKm: 65, baseMinutes: 65, routeVi: 'Cao tốc TP.HCM – Trung Lương – Mỹ Thuận → Quốc lộ 30', routeEn: 'Trung Luong – My Thuan Expressway', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Sài Gòn (Kết nối Cao tốc Trung Lương – Mỹ Thuận)', nameEn: 'Saigon Railway Station (Nearest)', codeOrLine: 'SG · Tuyến Bắc–Nam', distanceKm: 138, baseMinutes: 130, routeVi: 'Quốc lộ 30 → Cao tốc Mỹ Thuận – Trung Lương → TP.HCM', routeEn: 'Highway 30 – Expressway → Saigon Station', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Cao Lãnh, Sa Đéc & Bến xe Tiền Giang', nameEn: 'Cao Lanh, Sa Dec & Tien Giang Bus Stations', codeOrLine: 'QL30 · QL1A · Cao tốc Trung Lương', distanceKm: 3.0, baseMinutes: 10, routeVi: 'Đường Lê Duẩn / Ấp Bắc → Trung tâm', routeEn: 'Le Duan / Ap Bac → Center', isWithinProvince: true }
  },
  angiang: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Phú Quốc (PQC) & Sân bay Rạch Giá (VKG)', nameEn: 'Phu Quoc Int’l (PQC) & Rach Gia (VKG) Airports', codeOrLine: 'PQC / VKG', distanceKm: 11, baseMinutes: 18, routeVi: 'Đường Trần Hưng Đạo (Phú Quốc) / QL80 (Rạch Giá – Long Xuyên)', routeEn: 'Tran Hung Dao (Phu Quoc) / QL80 (Rach Gia)', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Sài Gòn (Kết nối gần nhất ĐBSCL)', nameEn: 'Saigon Railway Station (Nearest)', codeOrLine: 'SG · Trung chuyển Cao tốc Lộ Tẻ – Rạch Sỏi', distanceKm: 192, baseMinutes: 200, routeVi: 'Cao tốc Lộ Tẻ – Rạch Sỏi – Trung Lương → TP.HCM', routeEn: 'Expressway Corridor → Saigon Station', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Long Xuyên, Châu Đốc & Rạch Sỏi', nameEn: 'Long Xuyen, Chau Doc & Rach Soi Bus Terminals', codeOrLine: 'QL91 · QL80 · Cao tốc Châu Đốc – Cần Thơ', distanceKm: 4.0, baseMinutes: 12, routeVi: 'Đường Trần Hưng Đạo / Nguyễn Trung Trực', routeEn: 'Tran Hung Dao / Nguyen Trung Truc', isWithinProvince: true }
  },
  vinhlong: {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Cần Thơ (gần nhất)', nameEn: 'Can Tho Int’l Airport (Nearest)', codeOrLine: 'VCA', distanceKm: 44, baseMinutes: 48, routeVi: 'Cầu Cần Thơ → Quốc lộ 1A → TP. Vĩnh Long / Bến Tre / Trà Vinh', routeEn: 'Can Tho Bridge → Highway 1A → Vinh Long', isWithinProvince: false },
    railway: { kind: 'railway', nameVi: 'Ga Sài Gòn (Kết nối Cao tốc Mỹ Thuận – Trung Lương)', nameEn: 'Saigon Railway Station (Nearest)', codeOrLine: 'SG · Tuyến Bắc–Nam', distanceKm: 132, baseMinutes: 120, routeVi: 'Cầu Mỹ Thuận 2 → Cao tốc Trung Lương – TP.HCM', routeEn: 'My Thuan 2 Bridge → Expressway', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Vĩnh Long, Bến Tre & Trà Vinh', nameEn: 'Vinh Long, Ben Tre & Tra Vinh Bus Terminals', codeOrLine: 'QL1A · QL60 · QL53', distanceKm: 3.0, baseMinutes: 10, routeVi: 'Đường Phạm Thái Bường / Đại lộ Đồng Khởi', routeEn: 'Pham Thai Buong / Dong Khoi Blvd', isWithinProvince: true }
  },
  camau: {
    airport: { kind: 'airport', nameVi: 'Sân bay Cà Mau', nameEn: 'Ca Mau Airport', codeOrLine: 'CAH', distanceKm: 3.0, baseMinutes: 10, routeVi: 'Đường Lý Thường Kiệt → Đường Hùng Vương → Trung tâm TP. Cà Mau', routeEn: 'Ly Thuong Kiet → Hung Vuong → Downtown', isWithinProvince: true },
    railway: { kind: 'railway', nameVi: 'Ga Sài Gòn (Kết nối đường bộ Nam Bộ)', nameEn: 'Saigon Railway Station (Nearest)', codeOrLine: 'SG · Tuyến Quản Lộ – Phụng Hiệp / Cao tốc Cần Thơ–Cà Mau', distanceKm: 305, baseMinutes: 320, routeVi: 'Quốc lộ 1A / Cao tốc Cần Thơ – Cà Mau → TP.HCM', routeEn: 'Highway 1A / Expressway → Saigon', isWithinProvince: false },
    bus: { kind: 'bus', nameVi: 'Bến xe Cà Mau & Bến xe Bạc Liêu', nameEn: 'Ca Mau & Bac Lieu Bus Terminals', codeOrLine: 'QL1A · Đường Quản Lộ – Phụng Hiệp', distanceKm: 3.5, baseMinutes: 12, routeVi: 'Đường Lý Thường Kiệt / Trần Phú → Trung tâm', routeEn: 'Ly Thuong Kiet / Tran Phu → Center', isWithinProvince: true }
  }
};

export function getProvinceTravelExtension(
  provinceId: string,
  provinceName: string,
  provinceNameEn: string
): ProvinceTravelExtension {
  const spec = SPECIFIC_TRAVEL_EXTENSIONS[provinceId];
  const defaultHubs: ProvinceTravelExtension['transitHubs'] = PROVINCE_TRANSIT_HUBS[provinceId] || {
    airport: { kind: 'airport', nameVi: 'Sân bay Quốc tế Nội Bài / Tân Sơn Nhất (gần nhất)', nameEn: 'Nearest Domestic/Int’l Airport', codeOrLine: 'HAN/SGN', distanceKm: 75, baseMinutes: 80, routeVi: `Cao tốc kết nối tới trung tâm ${provinceName}`, routeEn: `Expressway access to ${provinceNameEn}`, isWithinProvince: false },
    railway: { kind: 'railway', nameVi: `Ga Đường sắt gần ${provinceName}`, nameEn: `Nearest VNR Railway Station`, codeOrLine: 'ĐSVN', distanceKm: 18, baseMinutes: 25, routeVi: `Quốc lộ 1A / Đường tỉnh → Trung tâm ${provinceName}`, routeEn: `Highway access to ${provinceNameEn}`, isWithinProvince: false },
    bus: { kind: 'bus', nameVi: `Bến xe Khách Trung tâm ${provinceName}`, nameEn: `${provinceNameEn} Central Bus Terminal`, codeOrLine: 'Liên tỉnh', distanceKm: 3.2, baseMinutes: 12, routeVi: `Trục đường chính vào trung tâm ${provinceName}`, routeEn: `Main arterial to ${provinceNameEn} Center`, isWithinProvince: true }
  };

  return {
    landmarks: spec?.landmarks || DEFAULT_LANDMARKS(provinceName, provinceNameEn),
    entertainment: spec?.entertainment || DEFAULT_ENTERTAINMENT(provinceName, provinceNameEn),
    sports: spec?.sports || DEFAULT_SPORTS(provinceName, provinceNameEn),
    transitHubs: spec?.transitHubs || defaultHubs
  };
}

/**
 * Curated official Vietnam Airlines (VN) domestic schedule reference by airport IATA code.
 * Matched with server-side real-time Vietnam clock (UTC+7) & flight status engine.
 */
export const VNA_SCHEDULES_BY_AIRPORT: Record<string, VnaFlightScheduleItem[]> = {
  HAN: [
    { flightNumber: 'VN209', routeVi: 'Hà Nội (HAN) → TP. Hồ Chí Minh (SGN)', routeEn: 'Hanoi (HAN) → Ho Chi Minh City (SGN)', originCode: 'HAN', destCode: 'SGN', depTime: '06:00', arrTime: '08:15', aircraft: 'Airbus A350-900', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN157', routeVi: 'Hà Nội (HAN) → Đà Nẵng (DAD)', routeEn: 'Hanoi (HAN) → Da Nang (DAD)', originCode: 'HAN', destCode: 'DAD', depTime: '08:00', arrTime: '09:20', aircraft: 'Airbus A321neo', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1543', routeVi: 'Hà Nội (HAN) → Huế (HUI)', routeEn: 'Hanoi (HAN) → Hue (HUI)', originCode: 'HAN', destCode: 'HUI', depTime: '10:15', arrTime: '11:30', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1555', routeVi: 'Hà Nội (HAN) → Nha Trang / Cam Ranh (CXR)', routeEn: 'Hanoi (HAN) → Cam Ranh (CXR)', originCode: 'HAN', destCode: 'CXR', depTime: '12:40', arrTime: '14:35', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1235', routeVi: 'Hà Nội (HAN) → Phú Quốc (PQC)', routeEn: 'Hanoi (HAN) → Phu Quoc (PQC)', originCode: 'HAN', destCode: 'PQC', depTime: '14:15', arrTime: '16:25', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN217', routeVi: 'Hà Nội (HAN) → TP. Hồ Chí Minh (SGN)', routeEn: 'Hanoi (HAN) → Ho Chi Minh City (SGN)', originCode: 'HAN', destCode: 'SGN', depTime: '17:00', arrTime: '19:15', aircraft: 'Boeing 787-9', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1579', routeVi: 'Hà Nội (HAN) → Đà Lạt (DLI)', routeEn: 'Hanoi (HAN) → Da Lat (DLI)', originCode: 'HAN', destCode: 'DLI', depTime: '19:20', arrTime: '21:10', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  SGN: [
    { flightNumber: 'VN208', routeVi: 'TP. Hồ Chí Minh (SGN) → Hà Nội (HAN)', routeEn: 'Ho Chi Minh City (SGN) → Hanoi (HAN)', originCode: 'SGN', destCode: 'HAN', depTime: '07:00', arrTime: '09:10', aircraft: 'Boeing 787-10', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN118', routeVi: 'TP. Hồ Chí Minh (SGN) → Đà Nẵng (DAD)', routeEn: 'Ho Chi Minh City (SGN) → Da Nang (DAD)', originCode: 'SGN', destCode: 'DAD', depTime: '09:10', arrTime: '10:35', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1372', routeVi: 'TP. Hồ Chí Minh (SGN) → Huế (HUI)', routeEn: 'Ho Chi Minh City (SGN) → Hue (HUI)', originCode: 'SGN', destCode: 'HUI', depTime: '11:45', arrTime: '13:15', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1825', routeVi: 'TP. Hồ Chí Minh (SGN) → Phú Quốc (PQC)', routeEn: 'Ho Chi Minh City (SGN) → Phu Quoc (PQC)', originCode: 'SGN', destCode: 'PQC', depTime: '13:50', arrTime: '14:55', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1384', routeVi: 'TP. Hồ Chí Minh (SGN) → Đà Lạt (DLI)', routeEn: 'Ho Chi Minh City (SGN) → Da Lat (DLI)', originCode: 'SGN', destCode: 'DLI', depTime: '15:30', arrTime: '16:25', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1358', routeVi: 'TP. Hồ Chí Minh (SGN) → Cam Ranh (CXR)', routeEn: 'Ho Chi Minh City (SGN) → Cam Ranh (CXR)', originCode: 'SGN', destCode: 'CXR', depTime: '17:40', arrTime: '18:50', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN220', routeVi: 'TP. Hồ Chí Minh (SGN) → Hà Nội (HAN)', routeEn: 'Ho Chi Minh City (SGN) → Hanoi (HAN)', originCode: 'SGN', destCode: 'HAN', depTime: '20:00', arrTime: '22:10', aircraft: 'Airbus A350-900', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  DAD: [
    { flightNumber: 'VN154', routeVi: 'Đà Nẵng (DAD) → Hà Nội (HAN)', routeEn: 'Da Nang (DAD) → Hanoi (HAN)', originCode: 'DAD', destCode: 'HAN', depTime: '07:20', arrTime: '08:40', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN115', routeVi: 'Đà Nẵng (DAD) → TP. Hồ Chí Minh (SGN)', routeEn: 'Da Nang (DAD) → Ho Chi Minh City (SGN)', originCode: 'DAD', destCode: 'SGN', depTime: '10:35', arrTime: '12:00', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1955', routeVi: 'Đà Nẵng (DAD) → Đà Lạt (DLI)', routeEn: 'Da Nang (DAD) → Da Lat (DLI)', originCode: 'DAD', destCode: 'DLI', depTime: '13:10', arrTime: '14:25', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1441', routeVi: 'Đà Nẵng (DAD) → Cần Thơ (VCA)', routeEn: 'Da Nang (DAD) → Can Tho (VCA)', originCode: 'DAD', destCode: 'VCA', depTime: '15:20', arrTime: '16:55', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN176', routeVi: 'Đà Nẵng (DAD) → Hà Nội (HAN)', routeEn: 'Da Nang (DAD) → Hanoi (HAN)', originCode: 'DAD', destCode: 'HAN', depTime: '19:45', arrTime: '21:05', aircraft: 'Airbus A321neo', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  HUI: [
    { flightNumber: 'VN1542', routeVi: 'Huế (HUI) → Hà Nội (HAN)', routeEn: 'Hue (HUI) → Hanoi (HAN)', originCode: 'HUI', destCode: 'HAN', depTime: '08:15', arrTime: '09:30', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1373', routeVi: 'Huế (HUI) → TP. Hồ Chí Minh (SGN)', routeEn: 'Hue (HUI) → Ho Chi Minh City (SGN)', originCode: 'HUI', destCode: 'SGN', depTime: '13:55', arrTime: '15:25', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1546', routeVi: 'Huế (HUI) → Hà Nội (HAN)', routeEn: 'Hue (HUI) → Hanoi (HAN)', originCode: 'HUI', destCode: 'HAN', depTime: '18:20', arrTime: '19:35', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  CXR: [
    { flightNumber: 'VN1550', routeVi: 'Cam Ranh / Nha Trang (CXR) → Hà Nội (HAN)', routeEn: 'Cam Ranh (CXR) → Hanoi (HAN)', originCode: 'CXR', destCode: 'HAN', depTime: '09:30', arrTime: '11:25', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1345', routeVi: 'Cam Ranh / Nha Trang (CXR) → TP. Hồ Chí Minh (SGN)', routeEn: 'Cam Ranh (CXR) → Ho Chi Minh City (SGN)', originCode: 'CXR', destCode: 'SGN', depTime: '14:20', arrTime: '15:30', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1564', routeVi: 'Cam Ranh / Nha Trang (CXR) → Hà Nội (HAN)', routeEn: 'Cam Ranh (CXR) → Hanoi (HAN)', originCode: 'CXR', destCode: 'HAN', depTime: '18:55', arrTime: '20:50', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  DLI: [
    { flightNumber: 'VN1572', routeVi: 'Đà Lạt / Liên Khương (DLI) → Hà Nội (HAN)', routeEn: 'Da Lat (DLI) → Hanoi (HAN)', originCode: 'DLI', destCode: 'HAN', depTime: '09:40', arrTime: '11:30', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1383', routeVi: 'Đà Lạt / Liên Khương (DLI) → TP. Hồ Chí Minh (SGN)', routeEn: 'Da Lat (DLI) → Ho Chi Minh City (SGN)', originCode: 'DLI', destCode: 'SGN', depTime: '13:05', arrTime: '14:00', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1578', routeVi: 'Đà Lạt / Liên Khương (DLI) → Hà Nội (HAN)', routeEn: 'Da Lat (DLI) → Hanoi (HAN)', originCode: 'DLI', destCode: 'HAN', depTime: '17:50', arrTime: '19:40', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  VCA: [
    { flightNumber: 'VN1202', routeVi: 'Cần Thơ (VCA) → Hà Nội (HAN)', routeEn: 'Can Tho (VCA) → Hanoi (HAN)', originCode: 'VCA', destCode: 'HAN', depTime: '09:10', arrTime: '11:20', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1440', routeVi: 'Cần Thơ (VCA) → Đà Nẵng (DAD)', routeEn: 'Can Tho (VCA) → Da Nang (DAD)', originCode: 'VCA', destCode: 'DAD', depTime: '13:30', arrTime: '15:05', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1206', routeVi: 'Cần Thơ (VCA) → Hà Nội (HAN)', routeEn: 'Can Tho (VCA) → Hanoi (HAN)', originCode: 'VCA', destCode: 'HAN', depTime: '18:05', arrTime: '20:15', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  PQC: [
    { flightNumber: 'VN1232', routeVi: 'Phú Quốc (PQC) → Hà Nội (HAN)', routeEn: 'Phu Quoc (PQC) → Hanoi (HAN)', originCode: 'PQC', destCode: 'HAN', depTime: '09:50', arrTime: '12:00', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1824', routeVi: 'Phú Quốc (PQC) → TP. Hồ Chí Minh (SGN)', routeEn: 'Phu Quoc (PQC) → Ho Chi Minh City (SGN)', originCode: 'PQC', destCode: 'SGN', depTime: '15:35', arrTime: '16:40', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1238', routeVi: 'Phú Quốc (PQC) → Hà Nội (HAN)', routeEn: 'Phu Quoc (PQC) → Hanoi (HAN)', originCode: 'PQC', destCode: 'HAN', depTime: '17:55', arrTime: '20:05', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  HPH: [
    { flightNumber: 'VN1183', routeVi: 'Hải Phòng / Cát Bi (HPH) → TP. Hồ Chí Minh (SGN)', routeEn: 'Hai Phong (HPH) → Ho Chi Minh City (SGN)', originCode: 'HPH', destCode: 'SGN', depTime: '09:20', arrTime: '11:25', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1189', routeVi: 'Hải Phòng / Cát Bi (HPH) → TP. Hồ Chí Minh (SGN)', routeEn: 'Hai Phong (HPH) → Ho Chi Minh City (SGN)', originCode: 'HPH', destCode: 'SGN', depTime: '16:45', arrTime: '18:50', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  VDO: [
    { flightNumber: 'VN1287', routeVi: 'Vân Đồn (VDO) → TP. Hồ Chí Minh (SGN)', routeEn: 'Van Don (VDO) → Ho Chi Minh City (SGN)', originCode: 'VDO', destCode: 'SGN', depTime: '15:10', arrTime: '17:25', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  VII: [
    { flightNumber: 'VN1713', routeVi: 'Vinh (VII) → Hà Nội (HAN)', routeEn: 'Vinh (VII) → Hanoi (HAN)', originCode: 'VII', destCode: 'HAN', depTime: '08:25', arrTime: '09:20', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1263', routeVi: 'Vinh (VII) → TP. Hồ Chí Minh (SGN)', routeEn: 'Vinh (VII) → Ho Chi Minh City (SGN)', originCode: 'VII', destCode: 'SGN', depTime: '12:50', arrTime: '14:40', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1267', routeVi: 'Vinh (VII) → TP. Hồ Chí Minh (SGN)', routeEn: 'Vinh (VII) → Ho Chi Minh City (SGN)', originCode: 'VII', destCode: 'SGN', depTime: '18:40', arrTime: '20:30', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  THD: [
    { flightNumber: 'VN1273', routeVi: 'Thanh Hóa / Thọ Xuân (THD) → TP. Hồ Chí Minh (SGN)', routeEn: 'Thanh Hoa (THD) → Ho Chi Minh City (SGN)', originCode: 'THD', destCode: 'SGN', depTime: '10:15', arrTime: '12:20', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1277', routeVi: 'Thanh Hóa / Thọ Xuân (THD) → TP. Hồ Chí Minh (SGN)', routeEn: 'Thanh Hoa (THD) → Ho Chi Minh City (SGN)', originCode: 'THD', destCode: 'SGN', depTime: '17:10', arrTime: '19:15', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  VDH: [
    { flightNumber: 'VN1590', routeVi: 'Đồng Hới (VDH) → Hà Nội (HAN)', routeEn: 'Dong Hoi (VDH) → Hanoi (HAN)', originCode: 'VDH', destCode: 'HAN', depTime: '10:30', arrTime: '11:35', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1405', routeVi: 'Đồng Hới (VDH) → TP. Hồ Chí Minh (SGN)', routeEn: 'Dong Hoi (VDH) → Ho Chi Minh City (SGN)', originCode: 'VDH', destCode: 'SGN', depTime: '16:15', arrTime: '17:55', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  VCL: [
    { flightNumber: 'VN1640', routeVi: 'Chu Lai (VCL) → Hà Nội (HAN)', routeEn: 'Chu Lai (VCL) → Hanoi (HAN)', originCode: 'VCL', destCode: 'HAN', depTime: '09:45', arrTime: '11:10', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1463', routeVi: 'Chu Lai (VCL) → TP. Hồ Chí Minh (SGN)', routeEn: 'Chu Lai (VCL) → Ho Chi Minh City (SGN)', originCode: 'VCL', destCode: 'SGN', depTime: '15:30', arrTime: '16:50', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  UIH: [
    { flightNumber: 'VN1622', routeVi: 'Phù Cát / Quy Nhơn (UIH) → Hà Nội (HAN)', routeEn: 'Quy Nhon (UIH) → Hanoi (HAN)', originCode: 'UIH', destCode: 'HAN', depTime: '10:00', arrTime: '11:35', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1395', routeVi: 'Phù Cát / Quy Nhơn (UIH) → TP. Hồ Chí Minh (SGN)', routeEn: 'Quy Nhon (UIH) → Ho Chi Minh City (SGN)', originCode: 'UIH', destCode: 'SGN', depTime: '14:50', arrTime: '16:00', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  BMV: [
    { flightNumber: 'VN1602', routeVi: 'Buôn Ma Thuột (BMV) → Hà Nội (HAN)', routeEn: 'Buon Ma Thuot (BMV) → Hanoi (HAN)', originCode: 'BMV', destCode: 'HAN', depTime: '10:45', arrTime: '12:30', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1415', routeVi: 'Buôn Ma Thuột (BMV) → TP. Hồ Chí Minh (SGN)', routeEn: 'Buon Ma Thuot (BMV) → Ho Chi Minh City (SGN)', originCode: 'BMV', destCode: 'SGN', depTime: '15:10', arrTime: '16:10', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  DIN: [
    { flightNumber: 'VN1803', routeVi: 'Hà Nội (HAN) → Điện Biên Phủ (DIN)', routeEn: 'Hanoi (HAN) → Dien Bien (DIN)', originCode: 'HAN', destCode: 'DIN', depTime: '13:05', arrTime: '14:05', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN1804', routeVi: 'Điện Biên Phủ (DIN) → Hà Nội (HAN)', routeEn: 'Dien Bien (DIN) → Hanoi (HAN)', originCode: 'DIN', destCode: 'HAN', depTime: '14:45', arrTime: '15:45', aircraft: 'Airbus A321', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ],
  CAH: [
    { flightNumber: 'VN8064', routeVi: 'Cà Mau (CAH) → TP. Hồ Chí Minh (SGN)', routeEn: 'Ca Mau (CAH) → Ho Chi Minh City (SGN)', originCode: 'CAH', destCode: 'SGN', depTime: '07:40', arrTime: '08:40', aircraft: 'ATR 72 (VASCO/VNA)', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' },
    { flightNumber: 'VN8065', routeVi: 'TP. Hồ Chí Minh (SGN) → Cà Mau (CAH)', routeEn: 'Ho Chi Minh City (SGN) → Ca Mau (CAH)', originCode: 'SGN', destCode: 'CAH', depTime: '06:05', arrTime: '07:05', aircraft: 'ATR 72 (VASCO/VNA)', frequencyVi: 'Hằng ngày', frequencyEn: 'Daily' }
  ]
};

/**
 * Curated Vietnam Railways (Đường sắt Việt Nam - VNR) active train schedules by province/station.
 */
export const VNR_SCHEDULES_BY_PROVINCE: Record<string, VnrTrainScheduleItem[]> = {
  hanoi: [
    { trainCode: 'SE7', lineVi: 'Hà Nội → TP. Hồ Chí Minh (Thống Nhất)', lineEn: 'Hanoi → HCMC (North-South)', stationNameVi: 'Ga Hà Nội', stationNameEn: 'Hanoi Station', arrTime: '--:--', depTime: '06:00', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Tới Sài Gòn 17:10 hôm sau', durationNoteEn: 'Arrives Saigon 17:10+1' },
    { trainCode: 'HP1', lineVi: 'Hà Nội → Hải Phòng (Hoa Phượng Đỏ)', lineEn: 'Hanoi → Hai Phong', stationNameVi: 'Ga Hà Nội', stationNameEn: 'Hanoi Station', arrTime: '--:--', depTime: '06:00', directionVi: 'Đông Bắc', directionEn: 'Eastbound', durationNoteVi: '2 giờ 25 phút tới Hải Phòng', durationNoteEn: '2h 25m to Hai Phong' },
    { trainCode: 'SE5', lineVi: 'Hà Nội → TP. Hồ Chí Minh', lineEn: 'Hanoi → HCMC', stationNameVi: 'Ga Hà Nội', stationNameEn: 'Hanoi Station', arrTime: '--:--', depTime: '08:50', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Qua Thanh Hóa – Vinh – Huế – Đà Nẵng', durationNoteEn: 'Via Vinh, Hue, Da Nang' },
    { trainCode: 'LP5', lineVi: 'Hà Nội → Hải Phòng', lineEn: 'Hanoi → Hai Phong', stationNameVi: 'Ga Hà Nội', stationNameEn: 'Hanoi Station', arrTime: '--:--', depTime: '15:15', directionVi: 'Đông Bắc', directionEn: 'Eastbound', durationNoteVi: 'Tàu nhanh chiều', durationNoteEn: 'Afternoon express' },
    { trainCode: 'SE3', lineVi: 'Hà Nội → TP. Hồ Chí Minh (Tàu nhanh chất lượng cao)', lineEn: 'Hanoi → HCMC Express', stationNameVi: 'Ga Hà Nội', stationNameEn: 'Hanoi Station', arrTime: '--:--', depTime: '19:20', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: '32 tiếng xuyên Việt', durationNoteEn: '32h cross-Vietnam express' },
    { trainCode: 'SE1', lineVi: 'Hà Nội → TP. Hồ Chí Minh', lineEn: 'Hanoi → HCMC', stationNameVi: 'Ga Hà Nội', stationNameEn: 'Hanoi Station', arrTime: '--:--', depTime: '20:55', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Tàu đêm Thống Nhất', durationNoteEn: 'Overnight sleeper' },
    { trainCode: 'SP3', lineVi: 'Hà Nội → Lào Cai (Sa Pa)', lineEn: 'Hanoi → Lao Cai (Sa Pa)', stationNameVi: 'Ga Hà Nội', stationNameEn: 'Hanoi Station', arrTime: '--:--', depTime: '22:00', directionVi: 'Tây Bắc', directionEn: 'Northwest', durationNoteVi: 'Đến Ga Lào Cai 05:55 sáng hôm sau', durationNoteEn: 'Arrives Lao Cai 05:55+1' }
  ],
  hochiminh: [
    { trainCode: 'SPT2', lineVi: 'Sài Gòn → Phan Thiết (Bình Thuận / Lâm Đồng)', lineEn: 'Saigon → Phan Thiet', stationNameVi: 'Ga Sài Gòn', stationNameEn: 'Saigon Station', arrTime: '--:--', depTime: '06:40', directionVi: 'Đông Nam', directionEn: 'Coastal East', durationNoteVi: 'Đến Phan Thiết 10:50', durationNoteEn: 'Arrives 10:50' },
    { trainCode: 'SE6', lineVi: 'TP. Hồ Chí Minh → Hà Nội', lineEn: 'HCMC → Hanoi', stationNameVi: 'Ga Sài Gòn', stationNameEn: 'Saigon Station', arrTime: '--:--', depTime: '08:40', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Qua Nha Trang – Đà Nẵng – Huế', durationNoteEn: 'Via Nha Trang, Da Nang, Hue' },
    { trainCode: 'SE22', lineVi: 'TP. Hồ Chí Minh → Đà Nẵng (Chất lượng cao)', lineEn: 'HCMC → Da Nang Quality Train', stationNameVi: 'Ga Sài Gòn', stationNameEn: 'Saigon Station', arrTime: '--:--', depTime: '10:20', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Đến Đà Nẵng 06:05 hôm sau', durationNoteEn: 'Arrives Da Nang 06:05+1' },
    { trainCode: 'SE4', lineVi: 'TP. Hồ Chí Minh → Hà Nội (Tàu nhanh)', lineEn: 'HCMC → Hanoi Express', stationNameVi: 'Ga Sài Gòn', stationNameEn: 'Saigon Station', arrTime: '--:--', depTime: '19:25', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Tàu nhanh 5 sao', durationNoteEn: 'Premium express' },
    { trainCode: 'SNT2', lineVi: 'TP. Hồ Chí Minh → Nha Trang', lineEn: 'HCMC → Nha Trang', stationNameVi: 'Ga Sài Gòn', stationNameEn: 'Saigon Station', arrTime: '--:--', depTime: '20:00', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Đến Nha Trang 04:45 sáng', durationNoteEn: 'Arrives Nha Trang 04:45' },
    { trainCode: 'SE2', lineVi: 'TP. Hồ Chí Minh → Hà Nội', lineEn: 'HCMC → Hanoi', stationNameVi: 'Ga Sài Gòn', stationNameEn: 'Saigon Station', arrTime: '--:--', depTime: '20:35', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Tàu đêm Thống Nhất', durationNoteEn: 'Overnight sleeper' }
  ],
  danang: [
    { trainCode: 'HD1', lineVi: 'Huế → Đà Nẵng (Kết nối Di sản Miền Trung)', lineEn: 'Hue → Da Nang Heritage Train', stationNameVi: 'Ga Đà Nẵng', stationNameEn: 'Da Nang Station', arrTime: '10:35', depTime: '10:35', directionVi: 'Từ Huế qua Đèo Hải Vân', directionEn: 'Scenic Hai Van Pass', durationNoteVi: 'Tàu du lịch ngắm biển Lăng Cô', durationNoteEn: 'Scenic heritage coastal train' },
    { trainCode: 'SE19', lineVi: 'Hà Nội → Đà Nẵng', lineEn: 'Hanoi → Da Nang', stationNameVi: 'Ga Đà Nẵng', stationNameEn: 'Da Nang Station', arrTime: '11:55', depTime: '--:--', directionVi: 'Chiều Nam', directionEn: 'Southbound terminus', durationNoteVi: 'Tàu du lịch chuyên tuyến', durationNoteEn: 'Dedicated tourist train' },
    { trainCode: 'SE2', lineVi: 'TP. Hồ Chí Minh → Hà Nội (qua Đà Nẵng)', lineEn: 'HCMC → Hanoi (via Da Nang)', stationNameVi: 'Ga Đà Nẵng', stationNameEn: 'Da Nang Station', arrTime: '13:30', depTime: '13:48', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Dừng 18 phút tại Ga Đà Nẵng', durationNoteEn: '18-min stop' },
    { trainCode: 'HD4', lineVi: 'Đà Nẵng → Huế (Kết nối Di sản Miền Trung)', lineEn: 'Da Nang → Hue Heritage Train', stationNameVi: 'Ga Đà Nẵng', stationNameEn: 'Da Nang Station', arrTime: '--:--', depTime: '15:00', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Đến Huế 17:45', durationNoteEn: 'Arrives Hue 17:45' },
    { trainCode: 'SE20', lineVi: 'Đà Nẵng → Hà Nội', lineEn: 'Da Nang → Hanoi', stationNameVi: 'Ga Đà Nẵng', stationNameEn: 'Da Nang Station', arrTime: '--:--', depTime: '18:05', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Đến Hà Nội 11:40 hôm sau', durationNoteEn: 'Arrives Hanoi 11:40+1' },
    { trainCode: 'SE1', lineVi: 'Hà Nội → TP. Hồ Chí Minh (qua Đà Nẵng)', lineEn: 'Hanoi → HCMC (via Da Nang)', stationNameVi: 'Ga Đà Nẵng', stationNameEn: 'Da Nang Station', arrTime: '12:55', depTime: '13:15', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Tàu Thống Nhất ban ngày', durationNoteEn: 'Daytime cross-Vietnam' }
  ],
  hue: [
    { trainCode: 'HD1', lineVi: 'Huế → Đà Nẵng (Tàu Di sản)', lineEn: 'Hue → Da Nang Heritage Train', stationNameVi: 'Ga Huế', stationNameEn: 'Hue Station', arrTime: '--:--', depTime: '07:45', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Qua Vịnh Lăng Cô – Đèo Hải Vân', durationNoteEn: 'Via Lang Co Bay & Hai Van Pass' },
    { trainCode: 'SE1', lineVi: 'Hà Nội → Sài Gòn (qua Huế)', lineEn: 'Hanoi → Saigon (via Hue)', stationNameVi: 'Ga Huế', stationNameEn: 'Hue Station', arrTime: '10:05', depTime: '10:15', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Tàu Thống Nhất sáng', durationNoteEn: 'Morning mainline' },
    { trainCode: 'HD3', lineVi: 'Huế → Đà Nẵng (Tàu Di sản chiều)', lineEn: 'Hue → Da Nang Heritage (PM)', stationNameVi: 'Ga Huế', stationNameEn: 'Hue Station', arrTime: '--:--', depTime: '14:25', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Ngắm hoàng hôn Vịnh Đà Nẵng', durationNoteEn: 'Afternoon scenic run' },
    { trainCode: 'SE2', lineVi: 'Sài Gòn → Hà Nội (qua Huế)', lineEn: 'Saigon → Hanoi (via Hue)', stationNameVi: 'Ga Huế', stationNameEn: 'Hue Station', arrTime: '16:20', depTime: '16:30', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Đến Hà Nội 05:45 hôm sau', durationNoteEn: 'Arrives Hanoi 05:45+1' },
    { trainCode: 'SE20', lineVi: 'Đà Nẵng → Hà Nội (qua Huế)', lineEn: 'Da Nang → Hanoi (via Hue)', stationNameVi: 'Ga Huế', stationNameEn: 'Hue Station', arrTime: '20:42', depTime: '20:50', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Tàu đêm chất lượng cao', durationNoteEn: 'Quality overnight' }
  ],
  khanhhoa: [
    { trainCode: 'SE4', lineVi: 'Sài Gòn → Hà Nội (qua Nha Trang)', lineEn: 'Saigon → Hanoi (via Nha Trang)', stationNameVi: 'Ga Nha Trang', stationNameEn: 'Nha Trang Station', arrTime: '02:35', depTime: '02:45', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Tàu nhanh Thống Nhất', durationNoteEn: 'Northbound express' },
    { trainCode: 'SNT2', lineVi: 'Sài Gòn → Nha Trang', lineEn: 'Saigon → Nha Trang', stationNameVi: 'Ga Nha Trang', stationNameEn: 'Nha Trang Station', arrTime: '04:45', depTime: '--:--', directionVi: 'Ga cuối', directionEn: 'Arrival', durationNoteVi: 'Tàu đêm chuyên tuyến du lịch', durationNoteEn: 'Overnight tourist train' },
    { trainCode: 'SE7', lineVi: 'Hà Nội → Sài Gòn (qua Nha Trang)', lineEn: 'Hanoi → Saigon (via Nha Trang)', stationNameVi: 'Ga Nha Trang', stationNameEn: 'Nha Trang Station', arrTime: '08:12', depTime: '08:22', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Đến Sài Gòn 17:10', durationNoteEn: 'Arrives Saigon 17:10' },
    { trainCode: 'SNT1', lineVi: 'Nha Trang → TP. Hồ Chí Minh', lineEn: 'Nha Trang → HCMC', stationNameVi: 'Ga Nha Trang', stationNameEn: 'Nha Trang Station', arrTime: '--:--', depTime: '20:05', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Đến Sài Gòn 05:00 sáng', durationNoteEn: 'Arrives Saigon 05:00' }
  ],
  haiphong: [
    { trainCode: 'LP2', lineVi: 'Hải Phòng → Hà Nội', lineEn: 'Hai Phong → Hanoi', stationNameVi: 'Ga Hải Phòng', stationNameEn: 'Hai Phong Station', arrTime: '--:--', depTime: '06:10', directionVi: 'Tây Bắc', directionEn: 'To Hanoi', durationNoteVi: '2 giờ 30 phút tới Ga Hà Nội', durationNoteEn: '2h 30m to Hanoi' },
    { trainCode: 'LP6', lineVi: 'Hải Phòng → Hà Nội', lineEn: 'Hai Phong → Hanoi', stationNameVi: 'Ga Hải Phòng', stationNameEn: 'Hai Phong Station', arrTime: '--:--', depTime: '09:05', directionVi: 'Tây Bắc', directionEn: 'To Hanoi', durationNoteVi: 'Tàu Hoa Phượng Đỏ', durationNoteEn: 'Daytime express' },
    { trainCode: 'LP8', lineVi: 'Hải Phòng → Hà Nội', lineEn: 'Hai Phong → Hanoi', stationNameVi: 'Ga Hải Phòng', stationNameEn: 'Hai Phong Station', arrTime: '--:--', depTime: '15:00', directionVi: 'Tây Bắc', directionEn: 'To Hanoi', durationNoteVi: 'Chạy hằng ngày', durationNoteEn: 'Daily' },
    { trainCode: 'HP2', lineVi: 'Hải Phòng → Hà Nội (Chuyến tối)', lineEn: 'Hai Phong → Hanoi (Evening)', stationNameVi: 'Ga Hải Phòng', stationNameEn: 'Hai Phong Station', arrTime: '--:--', depTime: '18:40', directionVi: 'Tây Bắc', directionEn: 'To Hanoi', durationNoteVi: 'Đến Hà Nội 21:15', durationNoteEn: 'Arrives Hanoi 21:15' }
  ],
  laocai: [
    { trainCode: 'SP3', lineVi: 'Hà Nội → Lào Cai (Sa Pa)', lineEn: 'Hanoi → Lao Cai (Sa Pa)', stationNameVi: 'Ga Lào Cai', stationNameEn: 'Lao Cai Station', arrTime: '05:55', depTime: '--:--', directionVi: 'Từ Hà Nội', directionEn: 'From Hanoi', durationNoteVi: 'Có xe trung chuyển lên Sa Pa 50 phút', durationNoteEn: '50-min shuttle up to Sa Pa' },
    { trainCode: 'SP4', lineVi: 'Lào Cai (Sa Pa) → Hà Nội', lineEn: 'Lao Cai (Sa Pa) → Hanoi', stationNameVi: 'Ga Lào Cai', stationNameEn: 'Lao Cai Station', arrTime: '--:--', depTime: '21:30', directionVi: 'Về Hà Nội', directionEn: 'To Hanoi', durationNoteVi: 'Đến Ga Hà Nội 05:25 sáng hôm sau', durationNoteEn: 'Arrives Hanoi 05:25+1' }
  ]
};

export function getMainlineFallbackTrains(stationNameVi: string, stationNameEn: string): VnrTrainScheduleItem[] {
  return [
    { trainCode: 'SE7', lineVi: 'Tuyến Thống Nhất: Hà Nội → TP. Hồ Chí Minh', lineEn: 'North-South Mainline: Hanoi → HCMC', stationNameVi, stationNameEn, arrTime: '08:10', depTime: '08:15', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Tàu Thống Nhất chạy hằng ngày', durationNoteEn: 'Daily mainline service' },
    { trainCode: 'SE5', lineVi: 'Tuyến Thống Nhất: Hà Nội → TP. Hồ Chí Minh', lineEn: 'North-South Mainline: Hanoi → HCMC', stationNameVi, stationNameEn, arrTime: '12:35', depTime: '12:40', directionVi: 'Chiều Nam', directionEn: 'Southbound', durationNoteVi: 'Qua các ga trọng điểm Bắc – Trung – Nam', durationNoteEn: 'Cross-Vietnam service' },
    { trainCode: 'SE6', lineVi: 'Tuyến Thống Nhất: TP. Hồ Chí Minh → Hà Nội', lineEn: 'North-South Mainline: HCMC → Hanoi', stationNameVi, stationNameEn, arrTime: '16:20', depTime: '16:25', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Chạy hằng ngày trên trục Thống Nhất', durationNoteEn: 'Daily northbound service' },
    { trainCode: 'SE2', lineVi: 'Tuyến Thống Nhất: TP. Hồ Chí Minh → Hà Nội', lineEn: 'North-South Mainline: HCMC → Hanoi', stationNameVi, stationNameEn, arrTime: '21:10', depTime: '21:15', directionVi: 'Chiều Bắc', directionEn: 'Northbound', durationNoteVi: 'Tàu đêm giường nằm điều hòa', durationNoteEn: 'Overnight sleeper' }
  ];
}
