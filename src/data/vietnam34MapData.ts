/**
 * GoodEather AI Meteorological System
 * Precise 34 Provincial Administrative Units Map Data & Vector Geometry
 * Reconstructed strictly according to the benchmark graphic "BẢN ĐỒ 34 ĐƠN VỊ HÀNH CHÍNH CẤP TỈNH THÀNH VIỆT NAM"
 * Authored by Roger Chen (Lead AI Meteorological Systems Architect)
 */

export interface MapCityPoint {
  name: string;
  nameEn?: string;
  x: number;
  y: number;
  isCapital?: boolean;
  isRedStar?: boolean;
}

export interface MapIslandShape {
  id: string;
  name: string;
  nameEn?: string;
  path: string;
  labelX: number;
  labelY: number;
  color?: string;
}

export interface ProvinceMapItem {
  id: string;
  name: string;
  nameEn: string;
  color: string; // Exact color from benchmark map
  textColor: string; // Black for light colors, White for dark blue
  path: string;
  labelX: number;
  labelY: number;
  cities: MapCityPoint[];
  capitalCity: string;
  region: 'north' | 'central' | 'south' | 'islands';
  areaNote?: string;
}

// Color Palette directly matched from benchmark graphic:
export const MAP_PALETTE = {
  yellowOrange: '#F5A623', // Amber / Golden yellow
  brightOrange: '#FF5722', // Vivid orange
  cyanAqua: '#00BCD4',     // Bright cyan turquoise
  royalBlue: '#1565C0',    // Royal deep blue
  redArchipelago: '#D50000', // Crimson red for sovereign archipelagos
  tanOchre: '#E09228',     // Warm tan for Tay Ninh
  white: '#FFFFFF',
  black: '#000000'
};

// Canvas coordinates: ViewBox 0 0 700 1350
// High precision alignment preserving the S-shaped geometry, borders, city dots, and sovereign islands
export const PROVINCES_34_MAP: ProvinceMapItem[] = [
  // 1. LAI CHÂU
  {
    id: 'laichau',
    name: 'LAI CHÂU',
    nameEn: 'Lai Chau',
    color: MAP_PALETTE.yellowOrange,
    textColor: '#000000',
    path: 'M 70 120 L 115 110 L 140 130 L 130 155 L 105 165 L 75 145 Z',
    labelX: 85,
    labelY: 135,
    capitalCity: 'Lai Châu',
    region: 'north',
    cities: [
      { name: 'Lai Châu', x: 110, y: 125 }
    ]
  },
  // 2. ĐIỆN BIÊN
  {
    id: 'dienbien',
    name: 'ĐIỆN BIÊN',
    nameEn: 'Dien Bien',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 10 135 L 70 120 L 75 145 L 105 165 L 90 200 L 70 235 L 45 190 L 20 155 Z',
    labelX: 52,
    labelY: 175,
    capitalCity: 'Điện Biên Phủ',
    region: 'north',
    cities: [
      { name: 'Điện Biên Phủ', x: 55, y: 215 }
    ]
  },
  // 3. SƠN LA
  {
    id: 'sonla',
    name: 'SƠN LA',
    nameEn: 'Son La',
    color: MAP_PALETTE.royalBlue,
    textColor: '#FFFFFF',
    path: 'M 105 165 L 130 155 L 165 180 L 195 200 L 195 235 L 160 250 L 120 250 L 70 235 L 90 200 Z',
    labelX: 135,
    labelY: 215,
    capitalCity: 'Sơn La',
    region: 'north',
    cities: [
      { name: 'Sơn La', x: 125, y: 200 }
    ]
  },
  // 4. LÀO CAI (Bao gồm Yên Bái)
  {
    id: 'laocai',
    name: 'LÀO CAI',
    nameEn: 'Lao Cai',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 115 110 L 165 100 L 195 130 L 210 170 L 180 185 L 140 130 Z',
    labelX: 155,
    labelY: 150,
    capitalCity: 'Lào Cai',
    region: 'north',
    cities: [
      { name: 'Lào Cai', x: 145, y: 120 },
      { name: 'Yên Bái', x: 185, y: 180 }
    ]
  },
  // 5. TUYÊN QUANG (Bao gồm Hà Giang)
  {
    id: 'tuyenquang',
    name: 'TUYÊN QUANG',
    nameEn: 'Tuyen Quang',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 165 100 L 205 75 L 245 95 L 240 145 L 210 170 L 195 130 Z',
    labelX: 205,
    labelY: 125,
    capitalCity: 'Tuyên Quang',
    region: 'north',
    cities: [
      { name: 'Hà Giang', x: 205, y: 88 },
      { name: 'Tuyên Quang', x: 220, y: 165 }
    ]
  },
  // 6. CAO BẰNG
  {
    id: 'caobang',
    name: 'CAO BẰNG',
    nameEn: 'Cao Bang',
    color: MAP_PALETTE.yellowOrange,
    textColor: '#000000',
    path: 'M 245 95 L 295 90 L 330 115 L 305 140 L 265 130 L 240 145 Z',
    labelX: 285,
    labelY: 110,
    capitalCity: 'Cao Bằng',
    region: 'north',
    cities: [
      { name: 'Cao Bằng', x: 300, y: 120 }
    ]
  },
  // 7. THÁI NGUYÊN (Bao gồm Bắc Kạn)
  {
    id: 'thainguyen',
    name: 'THÁI NGUYÊN',
    nameEn: 'Thai Nguyen',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 240 145 L 265 130 L 305 140 L 300 180 L 265 200 L 240 180 Z',
    labelX: 270,
    labelY: 165,
    capitalCity: 'Thái Nguyên',
    region: 'north',
    cities: [
      { name: 'Bắc Kạn', x: 265, y: 140 },
      { name: 'Thái Nguyên', x: 270, y: 185 }
    ]
  },
  // 8. LẠNG SƠN
  {
    id: 'langson',
    name: 'LẠNG SƠN',
    nameEn: 'Lang Son',
    color: MAP_PALETTE.royalBlue,
    textColor: '#FFFFFF',
    path: 'M 305 140 L 330 115 L 350 145 L 340 185 L 300 180 Z',
    labelX: 320,
    labelY: 175,
    capitalCity: 'Lạng Sơn',
    region: 'north',
    cities: [
      { name: 'Lạng Sơn', x: 325, y: 160 }
    ]
  },
  // 9. QUẢNG NINH (Bao gồm Hạ Long & Cát Bà)
  {
    id: 'quangninh',
    name: 'QUẢNG NINH',
    nameEn: 'Quang Ninh',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 340 185 L 380 180 L 415 190 L 375 225 L 345 220 L 325 210 Z',
    labelX: 375,
    labelY: 195,
    capitalCity: 'Hạ Long',
    region: 'north',
    cities: [
      { name: 'Hạ Long', x: 355, y: 220 },
      { name: 'Cát Bà', x: 350, y: 245 }
    ]
  },
  // 10. BẮC NINH (Bao gồm Bắc Giang)
  {
    id: 'bacninh',
    name: 'BẮC NINH',
    nameEn: 'Bac Ninh',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 265 200 L 300 180 L 340 185 L 325 210 L 290 220 Z',
    labelX: 300,
    labelY: 205,
    capitalCity: 'Bắc Ninh',
    region: 'north',
    cities: [
      { name: 'Bắc Giang', x: 285, y: 200 },
      { name: 'Bắc Ninh', x: 305, y: 215 }
    ]
  },
  // 11. PHÚ THỌ (Bao gồm Vĩnh Phúc, Hòa Bình)
  {
    id: 'phutho',
    name: 'PHÚ THỌ',
    nameEn: 'Phu Tho',
    color: MAP_PALETTE.yellowOrange,
    textColor: '#000000',
    path: 'M 180 185 L 210 170 L 240 180 L 245 220 L 225 250 L 195 235 L 195 200 Z',
    labelX: 205,
    labelY: 215,
    capitalCity: 'Việt Trì',
    region: 'north',
    cities: [
      { name: 'Việt Trì', x: 215, y: 200 },
      { name: 'Vĩnh Phúc', x: 235, y: 190 },
      { name: 'Hòa Bình', x: 220, y: 240 }
    ]
  },
  // 12. HÀ NỘI (Thủ Đô - bao gồm Hưng Yên, Hải Dương, Hải Phòng)
  {
    id: 'hanoi',
    name: 'HÀ NỘI',
    nameEn: 'Hanoi Capital',
    color: MAP_PALETTE.royalBlue,
    textColor: '#FFFFFF',
    path: 'M 245 220 L 290 220 L 325 210 L 345 220 L 335 250 L 290 250 L 260 255 L 245 235 Z',
    labelX: 265,
    labelY: 235,
    capitalCity: 'Ba Đình',
    region: 'north',
    cities: [
      { name: 'Hà Nội', x: 260, y: 230, isCapital: true, isRedStar: true },
      { name: 'Hưng Yên', x: 275, y: 245 },
      { name: 'Hải Dương', x: 295, y: 235 },
      { name: 'Hải Phòng', x: 325, y: 240 }
    ]
  },
  // 13. NINH BÌNH (Bao gồm Hà Nam, Nam Định, Thái Bình)
  {
    id: 'ninhbinh',
    name: 'NINH BÌNH',
    nameEn: 'Ninh Binh',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 225 250 L 260 255 L 290 250 L 335 250 L 315 285 L 270 295 L 240 280 Z',
    labelX: 275,
    labelY: 270,
    capitalCity: 'Ninh Bình',
    region: 'north',
    cities: [
      { name: 'Phủ Lý', x: 255, y: 258 },
      { name: 'Ninh Bình', x: 270, y: 285 },
      { name: 'Nam Định', x: 285, y: 275 },
      { name: 'Thái Bình', x: 305, y: 265 }
    ]
  },
  // 14. THANH HÓA
  {
    id: 'thanhhoa',
    name: 'THANH HÓA',
    nameEn: 'Thanh Hoa',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 160 250 L 225 250 L 240 280 L 270 295 L 260 340 L 210 335 L 180 300 Z',
    labelX: 215,
    labelY: 290,
    capitalCity: 'Thanh Hóa',
    region: 'north',
    cities: [
      { name: 'Thanh Hóa', x: 245, y: 305 }
    ]
  },
  // 15. NGHỆ AN
  {
    id: 'nghean',
    name: 'NGHỆ AN',
    nameEn: 'Nghe An',
    color: MAP_PALETTE.yellowOrange,
    textColor: '#000000',
    path: 'M 180 300 L 210 335 L 260 340 L 275 385 L 255 410 L 215 390 L 160 365 Z',
    labelX: 220,
    labelY: 360,
    capitalCity: 'Vinh',
    region: 'central',
    cities: [
      { name: 'Vinh', x: 245, y: 380 }
    ]
  },
  // 16. HÀ TĨNH
  {
    id: 'hatinh',
    name: 'HÀ TĨNH',
    nameEn: 'Ha Tinh',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 215 390 L 255 410 L 275 385 L 305 415 L 310 445 L 265 435 L 245 425 Z',
    labelX: 260,
    labelY: 410,
    capitalCity: 'Hà Tĩnh',
    region: 'central',
    cities: [
      { name: 'Hà Tĩnh', x: 275, y: 420 }
    ]
  },
  // 17. QUẢNG TRỊ (Bao gồm Quảng Bình)
  {
    id: 'quangtri',
    name: 'QUẢNG TRỊ',
    nameEn: 'Quang Tri',
    color: MAP_PALETTE.yellowOrange,
    textColor: '#000000',
    path: 'M 265 435 L 310 445 L 345 500 L 365 540 L 340 550 L 305 510 L 285 470 Z',
    labelX: 330,
    labelY: 510,
    capitalCity: 'Đông Hà',
    region: 'central',
    cities: [
      { name: 'Đồng Hới', x: 300, y: 465 },
      { name: 'Đông Hà', x: 345, y: 535 },
      { name: 'Cồn Cỏ', x: 375, y: 495 }
    ]
  },
  // 18. TP. HUẾ
  {
    id: 'thuathienhue',
    name: 'TP. HUẾ',
    nameEn: 'Hue City',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 340 550 L 365 540 L 390 565 L 420 580 L 385 605 L 360 580 Z',
    labelX: 370,
    labelY: 565,
    capitalCity: 'TP. Huế',
    region: 'central',
    cities: [
      { name: 'Huế', x: 375, y: 555 }
    ]
  },
  // 19. TP. ĐÀ NẴNG (Bao gồm Quảng Nam)
  {
    id: 'danang',
    name: 'TP. ĐÀ NẴNG',
    nameEn: 'Da Nang City',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 385 605 L 420 580 L 440 600 L 460 630 L 420 645 L 395 625 Z',
    labelX: 410,
    labelY: 600,
    capitalCity: 'Hải Châu',
    region: 'central',
    cities: [
      { name: 'Đà Nẵng', x: 415, y: 585 },
      { name: 'Tam Kỳ', x: 440, y: 615 }
    ]
  },
  // 20. QUẢNG NGÃI (Bao gồm Kon Tum & Lý Sơn)
  {
    id: 'quangngai',
    name: 'QUẢNG NGÃI',
    nameEn: 'Quang Ngai',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 395 625 L 420 645 L 460 630 L 485 675 L 450 690 L 385 670 Z',
    labelX: 435,
    labelY: 660,
    capitalCity: 'Quảng Ngãi',
    region: 'central',
    cities: [
      { name: 'Kon Tum', x: 415, y: 685 },
      { name: 'Quảng Ngãi', x: 460, y: 650 },
      { name: 'Đảo Lý Sơn', x: 505, y: 635 }
    ]
  },
  // 21. GIA LAI (Bao gồm Bình Định)
  {
    id: 'gialai',
    name: 'GIA LAI',
    nameEn: 'Gia Lai',
    color: MAP_PALETTE.royalBlue,
    textColor: '#FFFFFF',
    path: 'M 385 670 L 450 690 L 485 675 L 505 715 L 475 765 L 420 770 L 390 735 Z',
    labelX: 445,
    labelY: 730,
    capitalCity: 'Pleiku',
    region: 'central',
    cities: [
      { name: 'Pleiku', x: 420, y: 725 },
      { name: 'Quy Nhơn', x: 495, y: 720 }
    ]
  },
  // 22. ĐẮK LẮK (Bao gồm Phú Yên)
  {
    id: 'daklak',
    name: 'ĐẮK LẮK',
    nameEn: 'Dak Lak',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 390 735 L 420 770 L 475 765 L 505 790 L 485 845 L 415 845 L 380 805 Z',
    labelX: 445,
    labelY: 805,
    capitalCity: 'Buôn Ma Thuột',
    region: 'central',
    cities: [
      { name: 'Tuy Hòa', x: 495, y: 780 },
      { name: 'Buôn Ma Thuột', x: 425, y: 825 }
    ]
  },
  // 23. KHÁNH HÒA (Bao gồm Ninh Thuận)
  {
    id: 'khanhhoa',
    name: 'KHÁNH HÒA',
    nameEn: 'Khanh Hoa',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 485 845 L 505 790 L 515 850 L 500 905 L 465 890 L 475 855 Z',
    labelX: 480,
    labelY: 865,
    capitalCity: 'Nha Trang',
    region: 'central',
    cities: [
      { name: 'Nha Trang', x: 495, y: 840 },
      { name: 'Phan Rang', x: 480, y: 885 }
    ]
  },
  // 24. LÂM ĐỒNG (Bao gồm Đắk Nông, Bình Thuận & Phú Quý)
  {
    id: 'lamdong',
    name: 'LÂM ĐỒNG',
    nameEn: 'Lam Dong',
    color: MAP_PALETTE.yellowOrange,
    textColor: '#000000',
    path: 'M 380 805 L 415 845 L 475 855 L 465 890 L 500 905 L 480 945 L 415 940 L 375 875 Z',
    labelX: 430,
    labelY: 890,
    capitalCity: 'Đà Lạt',
    region: 'central',
    cities: [
      { name: 'Gia Nghĩa', x: 400, y: 860 },
      { name: 'Đà Lạt', x: 450, y: 870 },
      { name: 'Phan Thiết', x: 425, y: 935 },
      { name: 'Đảo Phú Quý', x: 490, y: 965 }
    ]
  },
  // 25. ĐỒNG NAI (Bao gồm Bình Phước)
  {
    id: 'dongnai',
    name: 'ĐỒNG NAI',
    nameEn: 'Dong Nai',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 320 860 L 375 875 L 415 940 L 360 970 L 330 935 Z',
    labelX: 350,
    labelY: 915,
    capitalCity: 'Biên Hòa',
    region: 'south',
    cities: [
      { name: 'Đồng Xoài', x: 340, y: 885 },
      { name: 'Biên Hòa', x: 350, y: 935 }
    ]
  },
  // 26. TÂY NINH
  {
    id: 'tayninh',
    name: 'TÂY NINH',
    nameEn: 'Tay Ninh',
    color: MAP_PALETTE.tanOchre,
    textColor: '#000000',
    path: 'M 270 875 L 320 860 L 330 910 L 290 925 L 265 905 Z',
    labelX: 290,
    labelY: 890,
    capitalCity: 'Tây Ninh',
    region: 'south',
    cities: [
      { name: 'Tây Ninh', x: 290, y: 900 }
    ]
  },
  // 27. TP. HỒ CHÍ MINH (Bao gồm Bình Dương, Bà Rịa - Vũng Tàu)
  {
    id: 'hochiminh',
    name: 'TP. HỒ CHÍ MINH',
    nameEn: 'Ho Chi Minh City',
    color: MAP_PALETTE.royalBlue,
    textColor: '#FFFFFF',
    path: 'M 290 925 L 330 910 L 330 935 L 360 970 L 385 965 L 365 990 L 315 965 Z',
    labelX: 325,
    labelY: 945,
    capitalCity: 'Quận 1',
    region: 'south',
    cities: [
      { name: 'Thủ Dầu Một', x: 315, y: 920 },
      { name: 'Hồ Chí Minh', x: 325, y: 940 },
      { name: 'Vũng Tàu', x: 360, y: 965 }
    ]
  },
  // 28. ĐỒNG THÁP (Bao gồm Long An, Tiền Giang)
  {
    id: 'dongthap',
    name: 'ĐỒNG THÁP',
    nameEn: 'Dong Thap',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 225 930 L 290 925 L 315 965 L 310 980 L 265 975 L 245 960 Z',
    labelX: 260,
    labelY: 945,
    capitalCity: 'Cao Lãnh',
    region: 'south',
    cities: [
      { name: 'Cao Lãnh', x: 250, y: 955 },
      { name: 'Tân An', x: 295, y: 950 },
      { name: 'Mỹ Tho', x: 295, y: 970 }
    ]
  },
  // 29. VĨNH LONG (Bao gồm Bến Tre, Trà Vinh)
  {
    id: 'vinhlong',
    name: 'VĨNH LONG',
    nameEn: 'Vinh Long',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 265 975 L 310 980 L 325 1010 L 285 1025 L 255 1000 Z',
    labelX: 285,
    labelY: 995,
    capitalCity: 'Vĩnh Long',
    region: 'south',
    cities: [
      { name: 'Vĩnh Long', x: 275, y: 990 },
      { name: 'Bến Tre', x: 300, y: 985 },
      { name: 'Trà Vinh', x: 290, y: 1015 }
    ]
  },
  // 30. AN GIANG
  {
    id: 'angiang',
    name: 'AN GIANG',
    nameEn: 'An Giang',
    color: MAP_PALETTE.royalBlue,
    textColor: '#FFFFFF',
    path: 'M 175 930 L 225 930 L 245 960 L 220 980 L 175 965 Z',
    labelX: 195,
    labelY: 955,
    capitalCity: 'Long Xuyên',
    region: 'south',
    cities: [
      { name: 'Long Xuyên', x: 210, y: 965 }
    ]
  },
  // 31. TP. CẦN THƠ (Bao gồm Hậu Giang, Sóc Trăng)
  {
    id: 'cantho',
    name: 'TP. CẦN THƠ',
    nameEn: 'Can Tho City',
    color: MAP_PALETTE.yellowOrange,
    textColor: '#000000',
    path: 'M 220 980 L 255 1000 L 285 1025 L 275 1060 L 225 1040 L 210 1005 Z',
    labelX: 245,
    labelY: 1020,
    capitalCity: 'Ninh Kiều',
    region: 'south',
    cities: [
      { name: 'Cần Thơ', x: 245, y: 1010 },
      { name: 'Vị Thanh', x: 230, y: 1025 },
      { name: 'Sóc Trăng', x: 260, y: 1040 }
    ]
  },
  // 32. KIÊN GIANG (Bao gồm Phú Quốc, Hòn Sơn)
  {
    id: 'kiengiang',
    name: 'KIÊN GIANG',
    nameEn: 'Kien Giang',
    color: MAP_PALETTE.royalBlue,
    textColor: '#FFFFFF',
    path: 'M 175 965 L 220 980 L 210 1005 L 225 1040 L 195 1065 L 160 1015 L 165 980 Z',
    labelX: 190,
    labelY: 1015,
    capitalCity: 'Rạch Giá',
    region: 'south',
    cities: [
      { name: 'Rạch Giá', x: 205, y: 1000 },
      { name: 'Hòn Sơn', x: 145, y: 1015 },
      { name: 'Đảo Phú Quốc', x: 110, y: 980 }
    ]
  },
  // 33. CÀ MAU (Bao gồm Bạc Liêu & Hòn Khoai)
  {
    id: 'camau',
    name: 'CÀ MAU',
    nameEn: 'Ca Mau',
    color: MAP_PALETTE.brightOrange,
    textColor: '#FFFFFF',
    path: 'M 195 1065 L 225 1040 L 275 1060 L 255 1115 L 180 1130 L 170 1090 Z',
    labelX: 215,
    labelY: 1080,
    capitalCity: 'Cà Mau',
    region: 'south',
    cities: [
      { name: 'Cà Mau', x: 210, y: 1085 },
      { name: 'Bạc Liêu', x: 245, y: 1070 },
      { name: 'Hòn Khoai', x: 220, y: 1145 }
    ]
  },
  // 34. ĐẢO CÔN SƠN
  {
    id: 'condao',
    name: 'ĐẢO CÔN SƠN',
    nameEn: 'Con Son Island',
    color: MAP_PALETTE.cyanAqua,
    textColor: '#000000',
    path: 'M 310 1100 Q 325 1095 330 1110 Q 315 1115 310 1100 Z',
    labelX: 315,
    labelY: 1090,
    capitalCity: 'Côn Đảo',
    region: 'islands',
    cities: [
      { name: 'Đảo Côn Sơn', x: 320, y: 1105 }
    ]
  }
];

// Sovereign Archipelagos (Quần Đảo Hoàng Sa & Quần Đảo Trường Sa)
export const SOVEREIGN_ARCHIPELAGOS = {
  hoangsa: {
    id: 'hoangsa',
    name: 'Quần Đảo Hoàng Sa',
    nameEn: 'Paracel Islands',
    color: MAP_PALETTE.redArchipelago,
    labelX: 535,
    labelY: 480,
    islands: [
      { x: 575, y: 495, r: 4.5, name: 'Hoàng Sa' },
      { x: 588, y: 505, r: 5.5, name: 'Phú Lâm' },
      { x: 565, y: 512, r: 4.0, name: 'Tri Tôn' },
      { x: 595, y: 520, r: 4.2, name: 'Linh Côn' },
      { x: 580, y: 530, r: 3.8, name: 'Bắc' },
      { x: 570, y: 540, r: 4.0, name: 'Cây' }
    ]
  },
  truongsa: {
    id: 'truongsa',
    name: 'Quần Đảo Trường Sa',
    nameEn: 'Spratly Islands',
    color: MAP_PALETTE.redArchipelago,
    labelX: 535,
    labelY: 1030,
    islands: [
      { x: 570, y: 1055, r: 5.5, name: 'Trường Sa Lớn' },
      { x: 585, y: 1045, r: 4.5, name: 'Song Tử Tây' },
      { x: 595, y: 1060, r: 4.8, name: 'Nam Yết' },
      { x: 580, y: 1075, r: 4.2, name: 'Sinh Tồn' },
      { x: 625, y: 1060, r: 6.0, name: 'Thuyền Chài' },
      { x: 615, y: 1085, r: 4.5, name: 'An Bang' },
      { x: 630, y: 1070, r: 4.0, name: 'Đá Tây' }
    ]
  }
};
