/**
 * GoodEather AI Meteorological System - Vietnam Administrative Subdivisions Database
 * Comprehensive coverage of 35+ Provinces & Municipalities, Key Districts & Wards/Communes
 * Including newly merged administrative units (sau sáp nhập vừa xong 2024-2025 theo Nghị quyết UBTVQH)
 * Across the entire S-shaped nation: from Sơn La, Lạng Sơn to Cà Mau & Sovereign Archipelagos
 * Developed for GoodEather by Roger Chen (Lead AI Meteorological Systems Architect)
 */

export interface WardCommune {
  id: string;
  name: string;
  nameEn: string;
  type: 'phuong' | 'xa' | 'thi_tran';
  elevationM: number;
  localMicroclimateNote?: string;
  localMicroclimateNoteEn?: string;
  isMergedUnit?: boolean;
  mergedNote?: string;
}

export interface District {
  id: string;
  name: string;
  nameEn: string;
  type: 'quan' | 'huyen' | 'thi_xa' | 'thanh_pho';
  isMergedUnit?: boolean;
  mergedNote?: string;
  wards: WardCommune[];
}

export interface ProvinceLocation {
  id: string;
  name: string;
  nameEn: string;
  region: 'north' | 'central' | 'south' | 'islands';
  regionNameVi: string;
  regionNameEn: string;
  lat: number;
  lng: number;
  capitalCity: string;
  isMergedOrUpgraded?: boolean;
  notes?: string;
  districts: District[];
}

export const VIETNAM_ADMINISTRATIVE_DATA: ProvinceLocation[] = [
  // ==========================================
  // MIỀN BẮC (NORTHERN VIETNAM)
  // ==========================================
  {
    id: 'hanoi',
    name: 'Hà Nội',
    nameEn: 'Hanoi Capital',
    region: 'north',
    regionNameVi: 'Đồng Bằng Sông Hồng (Thủ Đô)',
    regionNameEn: 'Red River Delta (Capital)',
    lat: 21.0285,
    lng: 105.8542,
    capitalCity: 'Quận Ba Đình',
    notes: 'Sắp xếp sáp nhập các phường thuộc Ba Đình, Đống Đa, Hai Bà Trưng giai đoạn 2023-2025',
    districts: [
      {
        id: 'hanoi-badinh',
        name: 'Quận Ba Đình',
        nameEn: 'Ba Dinh District',
        type: 'quan',
        wards: [
          { id: 'hn-bd-dienbien', name: 'Phường Điện Biên (Lăng Bác & Hoàng Thành)', nameEn: 'Dien Bien Ward', type: 'phuong', elevationM: 8 },
          { id: 'hn-bd-kimma', name: 'Phường Kim Mã', nameEn: 'Kim Ma Ward', type: 'phuong', elevationM: 9 },
          { id: 'hn-bd-phuckha', name: 'Phường Phúc Xá (Ven Sông Hồng)', nameEn: 'Phuc Xa Ward', type: 'phuong', elevationM: 6, localMicroclimateNote: 'Ảnh hưởng mực nước Sông Hồng và phù sa' }
        ]
      },
      {
        id: 'hanoi-hoankiem',
        name: 'Quận Hoàn Kiếm',
        nameEn: 'Hoan Kiem District',
        type: 'quan',
        wards: [
          { id: 'hn-hk-hangtrong', name: 'Phường Hàng Trống (Hồ Hoàn Kiếm)', nameEn: 'Hang Trong Ward', type: 'phuong', elevationM: 8 },
          { id: 'hn-hk-trangtien', name: 'Phường Tràng Tiền (Nhà Hát Lớn)', nameEn: 'Trang Tien Ward', type: 'phuong', elevationM: 8 },
          { id: 'hn-hk-dongxuan', name: 'Phường Đồng Xuân (Chợ Đồng Xuân)', nameEn: 'Dong Xuan Ward', type: 'phuong', elevationM: 9 }
        ]
      },
      {
        id: 'hanoi-dongda',
        name: 'Quận Đống Đa',
        nameEn: 'Dong Da District',
        type: 'quan',
        isMergedUnit: true,
        mergedNote: 'Sắp xếp sáp nhập các phường Khâm Thiên, Trung Phụng, Quốc Tử Giám theo NQ UBTVQH',
        wards: [
          { id: 'hn-dd-quoctugiam', name: 'Phường Quốc Tử Giám (Văn Miếu)', nameEn: 'Quoc Tu Giam Ward', type: 'phuong', elevationM: 9 },
          { id: 'hn-dd-khamthien', name: 'Phường Khâm Thiên (Mới sau sáp nhập)', nameEn: 'Kham Thien Ward (Post-merger)', type: 'phuong', elevationM: 8, isMergedUnit: true, mergedNote: 'Sáp nhập Phường Khâm Thiên & Trung Phụng' },
          { id: 'hn-dd-ochozdua', name: 'Phường Ô Chợ Dừa', nameEn: 'O Cho Dua Ward', type: 'phuong', elevationM: 9 }
        ]
      },
      {
        id: 'hanoi-caugiay',
        name: 'Quận Cầu Giấy',
        nameEn: 'Cau Giay District',
        type: 'quan',
        wards: [
          { id: 'hn-cg-dichvong', name: 'Phường Dịch Vọng Hậu (Khu Công Nghệ)', nameEn: 'Dich Vong Hau Ward', type: 'phuong', elevationM: 10 },
          { id: 'hn-cg-nghiado', name: 'Phường Nghĩa Đô', nameEn: 'Nghia Do Ward', type: 'phuong', elevationM: 10 }
        ]
      }
    ]
  },
  {
    id: 'sonla',
    name: 'Sơn La',
    nameEn: 'Son La',
    region: 'north',
    regionNameVi: 'Tây Bắc Bộ (Cao Nguyên Mộc Châu & Mường La)',
    regionNameEn: 'Northwest Region (Moc Chau Plateau)',
    lat: 21.3283,
    lng: 103.9148,
    capitalCity: 'TP. Sơn La',
    notes: 'Sắp xếp, nâng cấp Huyện Mộc Châu thành Thị xã Mộc Châu và sắp xếp các xã phường',
    districts: [
      {
        id: 'sonla-city',
        name: 'Thành phố Sơn La',
        nameEn: 'Son La City',
        type: 'thanh_pho',
        wards: [
          { id: 'sl-to-hieu', name: 'Phường Tô Hiệu (Trung tâm Hành chính & Nhà tù Sơn La)', nameEn: 'To Hieu Ward', type: 'phuong', elevationM: 680 },
          { id: 'sl-chiengle', name: 'Phường Chiềng Lề', nameEn: 'Chieng Le Ward', type: 'phuong', elevationM: 690 },
          { id: 'sl-chiengsinh', name: 'Phường Chiềng Sinh (Cửa ngõ Tây Bắc)', nameEn: 'Chieng Sinh Ward', type: 'phuong', elevationM: 710 }
        ]
      },
      {
        id: 'sonla-mocchau',
        name: 'Thị xã Mộc Châu (Đơn vị mới sau sắp xếp)',
        nameEn: 'Moc Chau Town (Upgraded Administrative Unit)',
        type: 'thi_xa',
        isMergedUnit: true,
        mergedNote: 'Đề án thành lập Thị xã Mộc Châu và thành lập các phường Mộc Lỵ, Mộc Sơn, Bình Minh',
        wards: [
          { id: 'sl-mc-mocly', name: 'Phường Mộc Lỵ (Thị trấn Mộc Châu cũ)', nameEn: 'Moc Ly Ward', type: 'phuong', elevationM: 1050, isMergedUnit: true, localMicroclimateNote: 'Cao nguyên ôn đới mát mẻ, sương mù dày, biên độ nhiệt ngày đêm lớn' },
          { id: 'sl-mc-dongsang', name: 'Xã Đông Sang (Rừng thông Bản Áng)', nameEn: 'Dong Sang Commune', type: 'xa', elevationM: 1060 },
          { id: 'sl-mc-vantay', name: 'Xã Vân Hồ (Cung đường hoa mận)', nameEn: 'Van Ho Commune', type: 'xa', elevationM: 1100 }
        ]
      },
      {
        id: 'sonla-muongla',
        name: 'Huyện Mường La',
        nameEn: 'Muong La District',
        type: 'huyen',
        wards: [
          { id: 'sl-ml-itong', name: 'Thị trấn Ít Ong (Thủy điện Sơn La 2.400MW)', nameEn: 'It Ong Town', type: 'thi_tran', elevationM: 220, localMicroclimateNote: 'Hồ thủy điện lớn điều hòa vi khí hậu lòng chảo' }
        ]
      }
    ]
  },
  {
    id: 'langson',
    name: 'Lạng Sơn',
    nameEn: 'Lang Son',
    region: 'north',
    regionNameVi: 'Đông Bắc Bộ (Cửa Khẩu Hữu Nghị & Mẫu Sơn)',
    regionNameEn: 'Northeast Region (Friendship Gate & Mau Son)',
    lat: 21.8537,
    lng: 106.7624,
    capitalCity: 'TP. Lạng Sơn',
    notes: 'Sắp xếp sáp nhập một số xã, thị trấn giáp biên giới và mở rộng TP. Lạng Sơn',
    districts: [
      {
        id: 'langson-city',
        name: 'Thành phố Lạng Sơn',
        nameEn: 'Lang Son City',
        type: 'thanh_pho',
        wards: [
          { id: 'ls-vinh-trai', name: 'Phường Vĩnh Trại (Sông Kỳ Cùng)', nameEn: 'Vinh Trai Ward', type: 'phuong', elevationM: 265, localMicroclimateNote: 'Dòng sông Kỳ Cùng chảy ngược lên phía Bắc' },
          { id: 'ls-tamthanh', name: 'Phường Tam Thanh (Động Tam Thanh & Nàng Tô Thị)', nameEn: 'Tam Thanh Ward', type: 'phuong', elevationM: 275 },
          { id: 'ls-chi-lang', name: 'Phường Chi Lăng', nameEn: 'Chi Lang Ward', type: 'phuong', elevationM: 260 }
        ]
      },
      {
        id: 'langson-caoloc',
        name: 'Huyện Cao Lộc',
        nameEn: 'Cao Loc Border District',
        type: 'huyen',
        wards: [
          { id: 'ls-cl-mauson', name: 'Xã Mẫu Sơn (Đỉnh Mẫu Sơn 1.541m)', nameEn: 'Mau Son Mountain Commune', type: 'xa', elevationM: 1541, localMicroclimateNote: 'Nơi đón gió mùa Đông Bắc sớm nhất, thường xuyên xảy ra băng giá, tuyết rơi mùa đông' },
          { id: 'ls-cl-dongdang', name: 'Thị trấn Đồng Đăng (Cửa khẩu Quốc tế Hữu Nghị)', nameEn: 'Dong Dang Town', type: 'thi_tran', elevationM: 290 }
        ]
      },
      {
        id: 'langson-huulung',
        name: 'Huyện Hữu Lũng',
        nameEn: 'Huu Lung District',
        type: 'huyen',
        wards: [
          { id: 'ls-hl-thitran', name: 'Thị trấn Hữu Lũng', nameEn: 'Huu Lung Town', type: 'thi_tran', elevationM: 85 }
        ]
      }
    ]
  },
  {
    id: 'laocai',
    name: 'Lào Cai',
    nameEn: 'Lao Cai',
    region: 'north',
    regionNameVi: 'Tây Bắc Bộ (Dãy Hoàng Liên Sơn & Sa Pa)',
    regionNameEn: 'Northwest Highlands (Fansipan)',
    lat: 22.4856,
    lng: 103.9707,
    capitalCity: 'TP. Lào Cai',
    districts: [
      {
        id: 'sapa',
        name: 'Thị xã Sa Pa',
        nameEn: 'Sa Pa Town',
        type: 'thi_xa',
        wards: [
          { id: 'sp-fansipan', name: 'Phường Fansipan (Nóc nhà Đông Dương 3.143m)', nameEn: 'Fansipan Ward', type: 'phuong', elevationM: 2800, localMicroclimateNote: 'Băng giá tuyết phủ vào các đợt không khí lạnh cực mạnh' },
          { id: 'sp-sapa', name: 'Phường Sa Pa (Nhà Thờ Đá cổ)', nameEn: 'Sa Pa Central Ward', type: 'phuong', elevationM: 1550 },
          { id: 'sp-tavan', name: 'Xã Tả Van (Bản Tả Van & Ruộng bậc thang)', nameEn: 'Ta Van Commune', type: 'xa', elevationM: 1200 }
        ]
      },
      {
        id: 'batxat',
        name: 'Huyện Bát Xát',
        nameEn: 'Bat Xat District',
        type: 'huyen',
        wards: [
          { id: 'bx-yty', name: 'Xã Y Tý (Thiên đường săn mây 2.000m)', nameEn: 'Y Ty Cloud Commune', type: 'xa', elevationM: 2050, localMicroclimateNote: 'Mây luồn quanh năm, sương mù ngưng tụ lớn' }
        ]
      },
      {
        id: 'laocai-city',
        name: 'Thành phố Lào Cai',
        nameEn: 'Lao Cai City',
        type: 'thanh_pho',
        wards: [
          { id: 'lc-kimtan', name: 'Phường Kim Tân (Cửa khẩu Quốc tế Lào Cai)', nameEn: 'Kim Tan Ward', type: 'phuong', elevationM: 90 }
        ]
      }
    ]
  },
  {
    id: 'hagiang',
    name: 'Hà Giang',
    nameEn: 'Ha Giang',
    region: 'north',
    regionNameVi: 'Đông Bắc Bộ (Cực Bắc Lũng Cú & Cao Nguyên Đá)',
    regionNameEn: 'Northernmost Frontier (Dong Van Karst Plateau)',
    lat: 22.8233,
    lng: 104.9839,
    capitalCity: 'TP. Hà Giang',
    districts: [
      {
        id: 'dongvan',
        name: 'Huyện Đồng Văn',
        nameEn: 'Dong Van Karst Plateau District',
        type: 'huyen',
        wards: [
          { id: 'hg-dv-lungcu', name: 'Xã Lũng Cú (Cột Cờ Cực Bắc Tổ Quốc)', nameEn: 'Lung Cu Flag Tower Commune', type: 'xa', elevationM: 1470, localMicroclimateNote: 'Điểm cực Bắc, đón các đợt gió rét đầu tiên từ phương Bắc' },
          { id: 'hg-dv-thitran', name: 'Thị trấn Đồng Văn (Phố cổ Đồng Văn)', nameEn: 'Dong Van Ancient Town', type: 'thi_tran', elevationM: 1250 }
        ]
      },
      {
        id: 'meovac',
        name: 'Huyện Mèo Vạc',
        nameEn: 'Meo Vac District',
        type: 'huyen',
        wards: [
          { id: 'hg-mv-mapileng', name: 'Xã Pải Lủng (Đèo Mã Pí Lèng & Hẻm Tu Sản)', nameEn: 'Ma Pi Leng Pass Commune', type: 'xa', elevationM: 1350, localMicroclimateNote: 'Gió thung lũng sông Nho Quế, sương mù vực sâu' }
        ]
      }
    ]
  },
  {
    id: 'caobang',
    name: 'Cao Bằng',
    nameEn: 'Cao Bang',
    region: 'north',
    regionNameVi: 'Đông Bắc Bộ (Thác Bản Giốc & Pác Bó)',
    regionNameEn: 'Northeast Region (Ban Gioc Waterfall)',
    lat: 22.6667,
    lng: 106.2500,
    capitalCity: 'TP. Cao Bằng',
    districts: [
      {
        id: 'trungkhanh',
        name: 'Huyện Trùng Khánh',
        nameEn: 'Trung Khanh District',
        type: 'huyen',
        wards: [
          { id: 'cb-tk-damthuy', name: 'Xã Đàm Thủy (Thác Bản Giốc & Sông Quây Sơn)', nameEn: 'Dam Thuy Commune', type: 'xa', elevationM: 450, localMicroclimateNote: 'Ẩm độ cao từ bụi nước thác Bản Giốc hùng vĩ' }
        ]
      },
      {
        id: 'caobang-city',
        name: 'Thành phố Cao Bằng',
        nameEn: 'Cao Bang City',
        type: 'thanh_pho',
        wards: [
          { id: 'cb-hopgiang', name: 'Phường Hợp Giang (Bờ Sông Bằng)', nameEn: 'Hop Giang Ward', type: 'phuong', elevationM: 230 }
        ]
      }
    ]
  },
  {
    id: 'dienbien',
    name: 'Điện Biên',
    nameEn: 'Dien Bien',
    region: 'north',
    regionNameVi: 'Tây Bắc Bộ (Thung Lũng Mường Thanh & A Pa Chải)',
    regionNameEn: 'Northwest Frontier (Dien Bien Phu)',
    lat: 21.3853,
    lng: 103.0188,
    capitalCity: 'TP. Điện Biên Phủ',
    districts: [
      {
        id: 'dienbienphu-city',
        name: 'Thành phố Điện Biên Phủ',
        nameEn: 'Dien Bien Phu City',
        type: 'thanh_pho',
        wards: [
          { id: 'db-muongthanh', name: 'Phường Mường Thanh (Đồi A1 & Cánh đồng Mường Thanh)', nameEn: 'Muong Thanh Ward', type: 'phuong', elevationM: 470, localMicroclimateNote: 'Lòng chảo thung lũng tích tụ nhiệt, mùa hè khô nóng' }
        ]
      },
      {
        id: 'muongnhe',
        name: 'Huyện Mường Nhé',
        nameEn: 'Muong Nhe District',
        type: 'huyen',
        wards: [
          { id: 'db-sinthau', name: 'Xã Sín Thầu (Cột mốc ngã 3 biên giới A Pa Chải)', nameEn: 'Sin Thau A Pa Chai Commune', type: 'xa', elevationM: 1864, localMicroclimateNote: 'Ngã ba biên giới Việt - Lào - Trung cực Tây' }
        ]
      }
    ]
  },
  {
    id: 'quangninh',
    name: 'Quảng Ninh',
    nameEn: 'Quang Ninh',
    region: 'north',
    regionNameVi: 'Đông Bắc Bộ (Vịnh Hạ Long & Biển Đảo)',
    regionNameEn: 'Northeast Maritime (Ha Long Bay)',
    lat: 20.9505,
    lng: 107.0734,
    capitalCity: 'TP. Hạ Long',
    districts: [
      {
        id: 'halong',
        name: 'Thành phố Hạ Long',
        nameEn: 'Ha Long City',
        type: 'thanh_pho',
        wards: [
          { id: 'hl-baichay', name: 'Phường Bãi Cháy (Khu Du Lịch & Vịnh Hạ Long)', nameEn: 'Bai Chay Ward', type: 'phuong', elevationM: 12, localMicroclimateNote: 'Gió biển Đông Bắc, tầm nhìn xa trên vịnh 10km' },
          { id: 'hl-hongai', name: 'Phường Hồng Gai', nameEn: 'Hong Gai Ward', type: 'phuong', elevationM: 15 }
        ]
      },
      {
        id: 'coto',
        name: 'Huyện đảo Cô Tô',
        nameEn: 'Co To Island District',
        type: 'huyen',
        wards: [
          { id: 'qn-ct-thitran', name: 'Thị trấn Cô Tô (Hải đăng Cô Tô)', nameEn: 'Co To Town', type: 'thi_tran', elevationM: 8, localMicroclimateNote: 'Tiền đồn đón bão và áp thấp nhiệt đới trên Vịnh Bắc Bộ' }
        ]
      },
      {
        id: 'mongcai',
        name: 'Thành phố Móng Cái',
        nameEn: 'Mong Cai Border City',
        type: 'thanh_pho',
        wards: [
          { id: 'qn-mc-traco', name: 'Phường Trà Cổ (Mũi Sa Vĩ - Khởi đầu chữ S)', nameEn: 'Tra Co Ward', type: 'phuong', elevationM: 6, localMicroclimateNote: 'Điểm khởi đầu vành đai ven biển Việt Nam' }
        ]
      }
    ]
  },
  {
    id: 'haiphong',
    name: 'Hải Phòng',
    nameEn: 'Hai Phong City',
    region: 'north',
    regionNameVi: 'Đồng Bằng Sông Hồng (Thành Phố Hoa Phượng Đỏ)',
    regionNameEn: 'Red River Coastal Port',
    lat: 20.8449,
    lng: 106.6881,
    capitalCity: 'Quận Hồng Bàng',
    notes: 'Sắp xếp sáp nhập một số phường thuộc quận Hồng Bàng và Ngô Quyền',
    districts: [
      {
        id: 'hp-hongbang',
        name: 'Quận Hồng Bàng',
        nameEn: 'Hong Bang District',
        type: 'quan',
        isMergedUnit: true,
        mergedNote: 'Sắp xếp mở rộng địa giới hành chính và sáp nhập phường',
        wards: [
          { id: 'hp-hb-hoangvanthu', name: 'Phường Hoàng Văn Thụ (Cảng Hải Phòng)', nameEn: 'Hoang Van Thu Ward', type: 'phuong', elevationM: 4 },
          { id: 'hp-hb-minhkhai', name: 'Phường Minh Khai', nameEn: 'Minh Khai Ward', type: 'phuong', elevationM: 5 }
        ]
      },
      {
        id: 'hp-cathai',
        name: 'Huyện Cát Hải (Quần đảo Cát Bà)',
        nameEn: 'Cat Hai District (Cat Ba Archipelago)',
        type: 'huyen',
        wards: [
          { id: 'hp-cb-thitran', name: 'Thị trấn Cát Bà', nameEn: 'Cat Ba Town', type: 'thi_tran', elevationM: 6 },
          { id: 'hp-cb-viethai', name: 'Xã Việt Hải (Vườn Quốc Gia Cát Bà)', nameEn: 'Viet Hai Commune', type: 'xa', elevationM: 25 }
        ]
      },
      {
        id: 'hp-bachlongvi',
        name: 'Huyện đảo Bạch Long Vĩ',
        nameEn: 'Bach Long Vi Island District',
        type: 'huyen',
        wards: [
          { id: 'hp-blv-dao', name: 'Đảo Bạch Long Vĩ (Trạm Khí tượng Hải văn cấp 1)', nameEn: 'Bach Long Vi Island', type: 'thi_tran', elevationM: 8, localMicroclimateNote: 'Trung tâm Vịnh Bắc Bộ, trạm tiền tiêu cảnh báo bão sớm' }
        ]
      }
    ]
  },
  {
    id: 'ninhbinh',
    name: 'Ninh Bình',
    nameEn: 'Ninh Binh',
    region: 'north',
    regionNameVi: 'Đồng Bằng Sông Hồng (Cố Đô Hoa Lư & Tràng An)',
    regionNameEn: 'Red River Delta (Trang An Heritage)',
    lat: 20.2506,
    lng: 105.9745,
    capitalCity: 'TP. Ninh Bình',
    isMergedOrUpgraded: true,
    notes: 'Sáp nhập toàn bộ Huyện Hoa Lư vào Thành phố Ninh Bình thành đô thị di sản thiên niên kỷ',
    districts: [
      {
        id: 'ninhbinh-city',
        name: 'Thành phố Ninh Bình (Mới sau sáp nhập Huyện Hoa Lư)',
        nameEn: 'Ninh Binh City (Post-merger with Hoa Lu)',
        type: 'thanh_pho',
        isMergedUnit: true,
        mergedNote: 'Sáp nhập trọn vẹn Huyện Hoa Lư vào TP. Ninh Bình',
        wards: [
          { id: 'nb-vanhanh', name: 'Phường Vân Hạnh (Trung tâm Hành chính mới)', nameEn: 'Van Hanh Ward', type: 'phuong', elevationM: 5, isMergedUnit: true },
          { id: 'nb-ninhhai', name: 'Xã Ninh Hải (Quần thể Tam Cốc - Bích Động)', nameEn: 'Ninh Hai Commune', type: 'xa', elevationM: 6 },
          { id: 'nb-trangan', name: 'Xã Trường Yên (Cố đô Hoa Lư di sản)', nameEn: 'Truong Yen Commune', type: 'xa', elevationM: 7 }
        ]
      }
    ]
  },
  {
    id: 'namdinh',
    name: 'Nam Định',
    nameEn: 'Nam Dinh',
    region: 'north',
    regionNameVi: 'Đồng Bằng Sông Hồng (Đất Học Nam Định)',
    regionNameEn: 'Red River Delta (Nam Dinh)',
    lat: 20.4200,
    lng: 106.1683,
    capitalCity: 'TP. Nam Định',
    isMergedOrUpgraded: true,
    notes: 'Sáp nhập toàn bộ Huyện Mỹ Lộc vào Thành phố Nam Định',
    districts: [
      {
        id: 'namdinh-city',
        name: 'Thành phố Nam Định (Mới sau sáp nhập Huyện Mỹ Lộc)',
        nameEn: 'Nam Dinh City (Post-merger with My Loc)',
        type: 'thanh_pho',
        isMergedUnit: true,
        mergedNote: 'Sáp nhập toàn bộ Huyện Mỹ Lộc vào TP. Nam Định',
        wards: [
          { id: 'nd-vixuyen', name: 'Phường Vị Xuyên (Hồ Vị Xuyên)', nameEn: 'Vi Xuyen Ward', type: 'phuong', elevationM: 4 },
          { id: 'nd-myloc', name: 'Phường Hưng Lộc (Khu vực Mỹ Lộc sáp nhập)', nameEn: 'Hung Loc Ward', type: 'phuong', elevationM: 5, isMergedUnit: true }
        ]
      }
    ]
  },

  // ==========================================
  // MIỀN TRUNG & TÂY NGUYÊN (CENTRAL VIETNAM)
  // ==========================================
  {
    id: 'thanhhoa',
    name: 'Thanh Hóa',
    nameEn: 'Thanh Hoa',
    region: 'central',
    regionNameVi: 'Bắc Trung Bộ (Cửa Ngõ Miền Trung & Sầm Sơn)',
    regionNameEn: 'North Central Coast (Thanh Hoa)',
    lat: 19.8067,
    lng: 105.7852,
    capitalCity: 'TP. Thanh Hóa',
    isMergedOrUpgraded: true,
    notes: 'Sáp nhập Huyện Đông Sơn vào Thành phố Thanh Hóa',
    districts: [
      {
        id: 'thanhhoa-city',
        name: 'Thành phố Thanh Hóa (Mới sau sáp nhập Đông Sơn)',
        nameEn: 'Thanh Hoa City (Post-merger with Dong Son)',
        type: 'thanh_pho',
        isMergedUnit: true,
        mergedNote: 'Sáp nhập huyện Đông Sơn vào TP. Thanh Hóa mở rộng không gian đô thị',
        wards: [
          { id: 'th-badinh', name: 'Phường Ba Đình (Trung tâm TP)', nameEn: 'Ba Dinh Ward', type: 'phuong', elevationM: 9 },
          { id: 'th-hamrong', name: 'Phường Hàm Rồng (Cầu Hàm Rồng & Sông Mã)', nameEn: 'Ham Rong Ward', type: 'phuong', elevationM: 10 }
        ]
      },
      {
        id: 'samson',
        name: 'Thành phố Sầm Sơn',
        nameEn: 'Sam Son Coastal City',
        type: 'thanh_pho',
        wards: [
          { id: 'th-ss-truongson', name: 'Phường Trường Sơn (Bãi tắm Sầm Sơn & Hòn Trống Mái)', nameEn: 'Truong Son Ward', type: 'phuong', elevationM: 4, localMicroclimateNote: 'Gió biển Đông Nam mát mẻ mùa hè, triều cường dâng' }
        ]
      }
    ]
  },
  {
    id: 'nghean',
    name: 'Nghệ An',
    nameEn: 'Nghe An',
    region: 'central',
    regionNameVi: 'Bắc Trung Bộ (Quê Bác & Đô Thị Vinh Mở Rộng)',
    regionNameEn: 'North Central Coast (Vinh & Cua Lo Coastal)',
    lat: 18.6796,
    lng: 105.6813,
    capitalCity: 'TP. Vinh',
    isMergedOrUpgraded: true,
    notes: 'Sáp nhập trọn vẹn Thị xã Cửa Lò và 4 xã Nghi Lộc vào Thành phố Vinh',
    districts: [
      {
        id: 'vinh-city',
        name: 'Thành phố Vinh (Mới sau sáp nhập toàn bộ TX Cửa Lò)',
        nameEn: 'Vinh City (Post-merger with Cua Lo)',
        type: 'thanh_pho',
        isMergedUnit: true,
        mergedNote: 'TP. Vinh mở rộng ra biển sau khi sáp nhập TX Cửa Lò theo NQ 1243/NQ-UBTVQH15',
        wards: [
          { id: 'na-quangtrung', name: 'Phường Quang Trung (Trung tâm Vinh)', nameEn: 'Quang Trung Ward', type: 'phuong', elevationM: 7 },
          { id: 'na-cualo', name: 'Phường Cửa Lò (Bãi biển Cửa Lò & Đảo Lan Châu)', nameEn: 'Cua Lo Ward', type: 'phuong', elevationM: 3, isMergedUnit: true, localMicroclimateNote: 'Đô thị biển trực thuộc TP. Vinh, gió biển Đông' },
          { id: 'na-nghihuong', name: 'Phường Nghi Hương (Khu du lịch biển)', nameEn: 'Nghi Huong Ward', type: 'phuong', elevationM: 4, isMergedUnit: true }
        ]
      },
      {
        id: 'namdan',
        name: 'Huyện Nam Đàn',
        nameEn: 'Nam Dan District',
        type: 'huyen',
        wards: [
          { id: 'na-nd-kimlien', name: 'Xã Kim Liên (Khu di tích Quê Bác)', nameEn: 'Kim Lien Commune', type: 'xa', elevationM: 10 }
        ]
      }
    ]
  },
  {
    id: 'hatinh',
    name: 'Hà Tĩnh',
    nameEn: 'Ha Tinh',
    region: 'central',
    regionNameVi: 'Bắc Trung Bộ (Núi Hồng Sông La & Vũng Áng)',
    regionNameEn: 'North Central Coast (Vung Ang)',
    lat: 18.3432,
    lng: 105.9058,
    capitalCity: 'TP. Hà Tĩnh',
    districts: [
      {
        id: 'hatinh-city',
        name: 'Thành phố Hà Tĩnh',
        nameEn: 'Ha Tinh City',
        type: 'thanh_pho',
        wards: [
          { id: 'ht-bac-ha', name: 'Phường Bắc Hà', nameEn: 'Bac Ha Ward', type: 'phuong', elevationM: 6 }
        ]
      },
      {
        id: 'kyanh',
        name: 'Thị xã Kỳ Anh',
        nameEn: 'Ky Anh Town (Vung Ang Deep Port)',
        type: 'thi_xa',
        wards: [
          { id: 'ht-vungang', name: 'Phường Kỳ Long (Khu kinh tế Vũng Áng)', nameEn: 'Ky Long Ward', type: 'phuong', elevationM: 5, localMicroclimateNote: 'Cảng nước sâu, gió biển giật mạnh mùa bão' }
        ]
      }
    ]
  },
  {
    id: 'quangbinh',
    name: 'Quảng Bình',
    nameEn: 'Quang Binh',
    region: 'central',
    regionNameVi: 'Bắc Trung Bộ (Vương Quốc Hang Động Phong Nha)',
    regionNameEn: 'Cave Kingdom (Phong Nha - Ke Bang)',
    lat: 17.4764,
    lng: 106.6008,
    capitalCity: 'TP. Đồng Hới',
    districts: [
      {
        id: 'donghoi-city',
        name: 'Thành phố Đồng Hới',
        nameEn: 'Dong Hoi City',
        type: 'thanh_pho',
        wards: [
          { id: 'qb-haidinh', name: 'Phường Hải Đình (Tượng đài Mẹ Suốt)', nameEn: 'Hai Dinh Ward', type: 'phuong', elevationM: 7 }
        ]
      },
      {
        id: 'botrach',
        name: 'Huyện Bố Trạch',
        nameEn: 'Bo Trach District',
        type: 'huyen',
        wards: [
          { id: 'qb-phongnha', name: 'Thị trấn Phong Nha (Di sản Phong Nha - Kẻ Bàng & Sơn Đoòng)', nameEn: 'Phong Nha Town', type: 'thi_tran', elevationM: 28, localMicroclimateNote: 'Địa hình Karst đá vôi ngầm, vi khí hậu mát trong hang động' }
        ]
      }
    ]
  },
  {
    id: 'quangtri',
    name: 'Quảng Trị',
    nameEn: 'Quang Tri',
    region: 'central',
    regionNameVi: 'Bắc Trung Bộ (Vĩ Tuyến 17 & Đảo Cồn Cỏ)',
    regionNameEn: 'North Central Coast (17th Parallel & Con Co)',
    lat: 16.8183,
    lng: 107.1008,
    capitalCity: 'TP. Đông Hà',
    districts: [
      {
        id: 'dongha-city',
        name: 'Thành phố Đông Hà',
        nameEn: 'Dong Ha City',
        type: 'thanh_pho',
        wards: [
          { id: 'qt-ward1', name: 'Phường 1 (Trung tâm Đông Hà)', nameEn: 'Ward 1', type: 'phuong', elevationM: 12 }
        ]
      },
      {
        id: 'conco',
        name: 'Huyện đảo Cồn Cỏ',
        nameEn: 'Con Co Island District',
        type: 'huyen',
        wards: [
          { id: 'qt-conco-dao', name: 'Đảo Cồn Cỏ (Trạm Ra-đa Hải quân & Khí tượng)', nameEn: 'Con Co Island', type: 'thi_tran', elevationM: 15, localMicroclimateNote: 'Mắt thần Vịnh Bắc Bộ, đón hướng gió Đông Bắc' }
        ]
      }
    ]
  },
  {
    id: 'thuathienhue',
    name: 'Thừa Thiên Huế',
    nameEn: 'Thua Thien Hue',
    region: 'central',
    regionNameVi: 'Trung Trung Bộ (Cố Đô Di Sản - Đề Án Thành Phố Trực Thuộc TW)',
    regionNameEn: 'Central Coast (Hue Heritage City)',
    lat: 16.4637,
    lng: 107.5909,
    capitalCity: 'TP. Huế',
    isMergedOrUpgraded: true,
    notes: 'Đề án thành lập Thành phố Huế trực thuộc Trung ương và sắp xếp các quận phường',
    districts: [
      {
        id: 'hue-city',
        name: 'Thành phố Huế',
        nameEn: 'Hue Imperial City',
        type: 'thanh_pho',
        isMergedUnit: true,
        mergedNote: 'Sáp nhập và sắp xếp các phường nội thành theo đề án thành phố trực thuộc Trung ương',
        wards: [
          { id: 'hue-thuongthanh', name: 'Phường Thuận Thành (Đại Nội Huế di sản)', nameEn: 'Thuan Thanh Ward', type: 'phuong', elevationM: 6 },
          { id: 'hue-vinhninh', name: 'Phường Vĩnh Ninh (Bờ Nam Sông Hương)', nameEn: 'Vinh Ninh Ward', type: 'phuong', elevationM: 5 },
          { id: 'hue-phuhoi', name: 'Phường Phú Hội', nameEn: 'Phu Hoi Ward', type: 'phuong', elevationM: 6 }
        ]
      },
      {
        id: 'hue-namdong',
        name: 'Huyện Nam Đông',
        nameEn: 'Nam Dong Rain Epicenter',
        type: 'huyen',
        wards: [
          { id: 'hue-nd-khetre', name: 'Thị trấn Khe Tre (Tâm mưa lớn nhất Việt Nam)', nameEn: 'Khe Tre Town', type: 'thi_tran', elevationM: 95, localMicroclimateNote: 'Rốn mưa do dãy Bạch Mã chặn gió mùa Đông Bắc, mưa cực đoan >250mm' }
        ]
      },
      {
        id: 'hue-phuloc',
        name: 'Huyện Phú Lộc',
        nameEn: 'Phu Loc District (Lang Co & Bach Ma)',
        type: 'huyen',
        wards: [
          { id: 'hue-pl-langco', name: 'Thị trấn Lăng Cô (Vịnh Lăng Cô & Đèo Hải Vân)', nameEn: 'Lang Co Town', type: 'thi_tran', elevationM: 5 },
          { id: 'hue-pl-bachma', name: 'Xã Lộc Trì (Vườn quốc gia Bạch Mã đỉnh 1.450m)', nameEn: 'Loc Tri Bach Ma Commune', type: 'xa', elevationM: 850 }
        ]
      }
    ]
  },
  {
    id: 'danang',
    name: 'Đà Nẵng',
    nameEn: 'Da Nang City',
    region: 'central',
    regionNameVi: 'Duyên Hải Nam Trung Bộ (Thành Phố Đáng Sống)',
    regionNameEn: 'Central Coast (Da Nang Hub)',
    lat: 16.0544,
    lng: 108.2022,
    capitalCity: 'Quận Hải Châu',
    isMergedOrUpgraded: true,
    notes: 'Sắp xếp sáp nhập một số phường thuộc Quận Hải Châu và Thanh Khê giai đoạn 2023-2025',
    districts: [
      {
        id: 'dn-haichau',
        name: 'Quận Hải Châu',
        nameEn: 'Hai Chau District',
        type: 'quan',
        isMergedUnit: true,
        mergedNote: 'Sáp nhập các phường ven sông Hàn theo Nghị quyết Ủy ban Thường vụ Quốc hội',
        wards: [
          { id: 'dn-hc-thachthang', name: 'Phường Thạch Thang (Trung tâm Hành chính TP)', nameEn: 'Thach Thang Ward', type: 'phuong', elevationM: 7 },
          { id: 'dn-hc-haichau1', name: 'Phường Hải Châu 1 (Cầu Rồng & Chợ Hàn)', nameEn: 'Hai Chau 1 Ward', type: 'phuong', elevationM: 6 }
        ]
      },
      {
        id: 'dn-sontra',
        name: 'Quận Sơn Trà',
        nameEn: 'Son Tra Peninsula District',
        type: 'quan',
        wards: [
          { id: 'dn-st-thoquang', name: 'Phường Thọ Quang (Bán đảo Sơn Trà & Trạm Radar 29)', nameEn: 'Tho Quang Ward', type: 'phuong', elevationM: 450, localMicroclimateNote: 'Đón gió bão trực diện từ Biển Đông, độ ẩm bão hòa' },
          { id: 'dn-st-mykhe', name: 'Phường Phước Mỹ (Bãi biển Mỹ Khê)', nameEn: 'Phuoc My Ward', type: 'phuong', elevationM: 4 }
        ]
      },
      {
        id: 'dn-hoavang',
        name: 'Huyện Hòa Vang',
        nameEn: 'Hoa Vang District (Bana Hills)',
        type: 'huyen',
        wards: [
          { id: 'dn-hv-banahills', name: 'Xã Hòa Ninh (Khu du lịch Bà Nà Hills đỉnh 1.487m)', nameEn: 'Hoa Ninh Bana Commune', type: 'xa', elevationM: 1487, localMicroclimateNote: 'Khí hậu 4 mùa trong 1 ngày, mây sương bao phủ đỉnh núi' },
          { id: 'dn-hv-hoabac', name: 'Xã Hòa Bắc (Thượng nguồn Sông Cu Đê)', nameEn: 'Hoa Bac Commune', type: 'xa', elevationM: 35, localMicroclimateNote: 'Nguy cơ lũ quét ven lưu vực sông khi mưa lớn' }
        ]
      }
    ]
  },
  {
    id: 'quangnam',
    name: 'Quảng Nam',
    nameEn: 'Quang Nam',
    region: 'central',
    regionNameVi: 'Duyên Hải Nam Trung Bộ (Phố Cổ Hội An & Mỹ Sơn)',
    regionNameEn: 'Central Coast (Hoi An Ancient Town)',
    lat: 15.5674,
    lng: 108.4828,
    capitalCity: 'TP. Tam Kỳ',
    districts: [
      {
        id: 'hoian-city',
        name: 'Thành phố Hội An',
        nameEn: 'Hoi An Ancient City',
        type: 'thanh_pho',
        wards: [
          { id: 'qn-ha-minhan', name: 'Phường Minh An (Phố Cổ Hội An & Chùa Cầu)', nameEn: 'Minh An Ward', type: 'phuong', elevationM: 3, localMicroclimateNote: 'Hạ lưu sông Thu Bồn, dễ ngập lụt khi lũ thượng nguồn đổ về kết hợp triều dâng' },
          { id: 'qn-ha-camao', name: 'Phường Cửa Đại (Cửa biển Cửa Đại)', nameEn: 'Cua Dai Ward', type: 'phuong', elevationM: 2 }
        ]
      },
      {
        id: 'namtramy',
        name: 'Huyện Nam Trà My',
        nameEn: 'Nam Tra My Mountain District',
        type: 'huyen',
        wards: [
          { id: 'qn-ntm-tranam', name: 'Xã Trà Nam (Vương quốc Sâm Ngọc Linh đỉnh 2.598m)', nameEn: 'Tra Nam Ngoc Linh Commune', type: 'xa', elevationM: 1650, localMicroclimateNote: 'Rừng nguyên sinh rêu phong, ẩm độ >95%, sương mù quanh năm' }
        ]
      }
    ]
  },
  {
    id: 'quangngai',
    name: 'Quảng Ngãi',
    nameEn: 'Quang Ngai',
    region: 'central',
    regionNameVi: 'Duyên Hải Nam Trung Bộ (Đảo Lý Sơn & Ba Tơ)',
    regionNameEn: 'South Central Coast (Ly Son Island)',
    lat: 15.1205,
    lng: 108.7923,
    capitalCity: 'TP. Quảng Ngãi',
    districts: [
      {
        id: 'quangngai-city',
        name: 'Thành phố Quảng Ngãi',
        nameEn: 'Quang Ngai City',
        type: 'thanh_pho',
        wards: [
          { id: 'qng-tranphu', name: 'Phường Trần Phú (Bờ Sông Trà Khúc)', nameEn: 'Tran Phu Ward', type: 'phuong', elevationM: 8 }
        ]
      },
      {
        id: 'lyson',
        name: 'Huyện đảo Lý Sơn',
        nameEn: 'Ly Son Island District',
        type: 'huyen',
        wards: [
          { id: 'qng-ls-anvinh', name: 'Xã An Vĩnh (Cảng Lý Sơn & Miệng núi lửa Giếng Tiền)', nameEn: 'An Vinh Commune', type: 'xa', elevationM: 4, localMicroclimateNote: 'Vùng biển đảo đón trọn hướng sóng bão, gió giật cấp 9-11' },
          { id: 'qng-ls-anbinh', name: 'Xã An Bình (Đảo Bé)', nameEn: 'An Binh Commune', type: 'xa', elevationM: 3 }
        ]
      },
      {
        id: 'bato',
        name: 'Huyện Ba Tơ',
        nameEn: 'Ba To District',
        type: 'huyen',
        wards: [
          { id: 'qng-bt-thitran', name: 'Thị trấn Ba Tơ (Trạm Khí tượng Ba Tơ rốn mưa)', nameEn: 'Ba To Town', type: 'thi_tran', elevationM: 65, localMicroclimateNote: 'Rốn mưa Nam Trung Bộ, lượng mưa tích tụ lớn trong mùa mưa bão' }
        ]
      }
    ]
  },
  {
    id: 'binhdinh',
    name: 'Bình Định',
    nameEn: 'Binh Dinh',
    region: 'central',
    regionNameVi: 'Duyên Hải Nam Trung Bộ (Quy Nhơn Đất Võ & Kỳ Co)',
    regionNameEn: 'South Central Coast (Quy Nhon)',
    lat: 13.7830,
    lng: 109.2197,
    capitalCity: 'TP. Quy Nhơn',
    districts: [
      {
        id: 'quynhon-city',
        name: 'Thành phố Quy Nhơn',
        nameEn: 'Quy Nhon Coastal City',
        type: 'thanh_pho',
        wards: [
          { id: 'bd-ghenhrang', name: 'Phường Ghềnh Ráng (Mộ Hàn Mặc Tử & Bãi Trứng)', nameEn: 'Ghenh Rang Ward', type: 'phuong', elevationM: 6 },
          { id: 'bd-nhonly', name: 'Xã Nhơn Lý (Eo Gió & Kỳ Co)', nameEn: 'Nhon Ly Commune', type: 'xa', elevationM: 10, localMicroclimateNote: 'Hút gió biển mạnh, sóng vỗ vách đá kỳ vĩ' }
        ]
      }
    ]
  },
  {
    id: 'phuyen',
    name: 'Phú Yên',
    nameEn: 'Phu Yen',
    region: 'central',
    regionNameVi: 'Duyên Hải Nam Trung Bộ (Mũi Điện Cực Đông & Gành Đá Đĩa)',
    regionNameEn: 'Easternmost Cape (Phu Yen)',
    lat: 13.0955,
    lng: 109.3217,
    capitalCity: 'TP. Tuy Hòa',
    districts: [
      {
        id: 'tuyhoa-city',
        name: 'Thành phố Tuy Hòa',
        nameEn: 'Tuy Hoa City',
        type: 'thanh_pho',
        wards: [
          { id: 'py-ward1', name: 'Phường 1 (Chân Tháp Nhạn & Sông Ba)', nameEn: 'Ward 1', type: 'phuong', elevationM: 5 }
        ]
      },
      {
        id: 'donghoa',
        name: 'Thị xã Đông Hòa',
        nameEn: 'Dong Hoa Town',
        type: 'thi_xa',
        wards: [
          { id: 'py-muidien', name: 'Xã Hòa Tâm (Mũi Điện - Nơi đón bình minh đầu tiên trên đất liền)', nameEn: 'Mui Dien Easternmost Cape', type: 'xa', elevationM: 25, localMicroclimateNote: 'Điểm cực Đông đất liền Việt Nam, đón ánh nắng sớm nhất' }
        ]
      }
    ]
  },
  {
    id: 'khanhhoa',
    name: 'Khánh Hòa',
    nameEn: 'Khanh Hoa',
    region: 'central',
    regionNameVi: 'Duyên Hải Nam Trung Bộ (Vịnh Nha Trang & Cam Ranh)',
    regionNameEn: 'South Central Coast (Nha Trang Bay)',
    lat: 12.2388,
    lng: 109.1967,
    capitalCity: 'TP. Nha Trang',
    notes: 'Bao gồm Huyện đảo Trường Sa thiêng liêng',
    districts: [
      {
        id: 'nhatrang-city',
        name: 'Thành phố Nha Trang',
        nameEn: 'Nha Trang City',
        type: 'thanh_pho',
        wards: [
          { id: 'kh-loc-tho', name: 'Phường Lộc Thọ (Đường Trần Phú ven biển)', nameEn: 'Loc Tho Ward', type: 'phuong', elevationM: 4 },
          { id: 'kh-vinh-nguyen', name: 'Phường Vĩnh Nguyên (Cảng Cầu Đá & Đảo Hòn Tre)', nameEn: 'Vinh Nguyen Ward', type: 'phuong', elevationM: 5 }
        ]
      },
      {
        id: 'camranh-city',
        name: 'Thành phố Cam Ranh',
        nameEn: 'Cam Ranh Deep Bay City',
        type: 'thanh_pho',
        wards: [
          { id: 'kh-ba-ngoi', name: 'Phường Ba Ngòi (Vịnh Cam Ranh kín gió)', nameEn: 'Ba Ngoi Ward', type: 'phuong', elevationM: 6 }
        ]
      }
    ]
  },
  {
    id: 'daklak',
    name: 'Đắk Lắk',
    nameEn: 'Dak Lak',
    region: 'central',
    regionNameVi: 'Tây Nguyên (Thủ Phủ Cà Phê Buôn Ma Thuột)',
    regionNameEn: 'Central Highlands (Coffee Capital Buôn Ma Thuột)',
    lat: 12.6667,
    lng: 108.0500,
    capitalCity: 'TP. Buôn Ma Thuột',
    districts: [
      {
        id: 'buonmathuot-city',
        name: 'Thành phố Buôn Ma Thuột',
        nameEn: 'Buon Ma Thuot City',
        type: 'thanh_pho',
        wards: [
          { id: 'dl-thangloi', name: 'Phường Thắng Lợi (Ngã Sáu Buôn Ma Thuột)', nameEn: 'Thang Loi Ward', type: 'phuong', elevationM: 536, localMicroclimateNote: 'Đất đỏ bazan, mùa khô hanh khô nắng gắt, mùa mưa ẩm ướt' },
          { id: 'dl-tanlap', name: 'Phường Tân Lập', nameEn: 'Tan Lap Ward', type: 'phuong', elevationM: 540 }
        ]
      },
      {
        id: 'lak-district',
        name: 'Huyện Lắk',
        nameEn: 'Lak Lake District',
        type: 'huyen',
        wards: [
          { id: 'dl-hoplak', name: 'Thị trấn Liên Sơn (Hồ Lắk tự nhiên lớn nhất Tây Nguyên)', nameEn: 'Lien Son Town', type: 'thi_tran', elevationM: 490 }
        ]
      }
    ]
  },
  {
    id: 'gialai',
    name: 'Gia Lai',
    nameEn: 'Gia Lai',
    region: 'central',
    regionNameVi: 'Tây Nguyên (Phố Núi Pleiku & Biển Hồ Tơ Nưng)',
    regionNameEn: 'Central Highlands (Pleiku Mountain Town)',
    lat: 13.9833,
    lng: 108.0000,
    capitalCity: 'TP. Pleiku',
    districts: [
      {
        id: 'pleiku-city',
        name: 'Thành phố Pleiku',
        nameEn: 'Pleiku City',
        type: 'thanh_pho',
        wards: [
          { id: 'gl-hoalu', name: 'Phường Hoa Lư (Trung tâm Pleiku)', nameEn: 'Hoa Lu Ward', type: 'phuong', elevationM: 740 },
          { id: 'gl-bienho', name: 'Xã Biển Hồ (Hồ Tơ Nưng - Đôi mắt Pleiku)', nameEn: 'Bien Ho Commune', type: 'xa', elevationM: 760, localMicroclimateNote: 'Miệng núi lửa cổ nghìn năm, gió lộng se lạnh về chiều tối' }
        ]
      }
    ]
  },
  {
    id: 'kontum',
    name: 'Kon Tum',
    nameEn: 'Kon Tum',
    region: 'central',
    regionNameVi: 'Bắc Tây Nguyên (Ngã Ba Đông Dương & Măng Đen)',
    regionNameEn: 'North Central Highlands (Mang Den Pine Forest)',
    lat: 14.3500,
    lng: 108.0000,
    capitalCity: 'TP. Kon Tum',
    districts: [
      {
        id: 'konplong',
        name: 'Huyện Kon Plông',
        nameEn: 'Kon Plong Pine Forest District',
        type: 'huyen',
        wards: [
          { id: 'kt-mangden', name: 'Thị trấn Măng Đen (Đà Lạt thứ hai của Tây Nguyên)', nameEn: 'Mang Den Eco Town', type: 'thi_tran', elevationM: 1250, localMicroclimateNote: 'Rừng thông bạt ngàn, sương mù dày, nhiệt độ trung bình 16 - 22°C' }
        ]
      },
      {
        id: 'kontum-city',
        name: 'Thành phố Kon Tum',
        nameEn: 'Kon Tum City',
        type: 'thanh_pho',
        wards: [
          { id: 'kt-quyetthang', name: 'Phường Quyết Thắng (Nhà Thờ Gỗ cổ)', nameEn: 'Quyet Thang Ward', type: 'phuong', elevationM: 525 }
        ]
      }
    ]
  },
  {
    id: 'lamdong',
    name: 'Lâm Đồng',
    nameEn: 'Lam Dong',
    region: 'central',
    regionNameVi: 'Tây Nguyên (Thành Phố Ngàn Hoa Đà Lạt)',
    regionNameEn: 'Southern Central Highlands (Da Lat City)',
    lat: 11.9404,
    lng: 108.4583,
    capitalCity: 'TP. Đà Lạt',
    districts: [
      {
        id: 'dalat-city',
        name: 'Thành phố Đà Lạt',
        nameEn: 'Da Lat City',
        type: 'thanh_pho',
        wards: [
          { id: 'dl-ward1', name: 'Phường 1 (Hồ Xuân Hương & Chợ Đà Lạt)', nameEn: 'Ward 1', type: 'phuong', elevationM: 1500, localMicroclimateNote: 'Ôn đới sương mù quanh năm, ban đêm se lạnh 13-16°C' },
          { id: 'dl-ward10', name: 'Phường 10 (Ga Đà Lạt & Quảng trường Lâm Viên)', nameEn: 'Ward 10', type: 'phuong', elevationM: 1520 },
          { id: 'dl-langbiang', name: 'Phường 7 (Đỉnh Langbiang 2.167m)', nameEn: 'Langbiang Mountain Ward', type: 'phuong', elevationM: 1850 }
        ]
      },
      {
        id: 'baoloc-city',
        name: 'Thành phố Bảo Lộc',
        nameEn: 'Bao Loc City',
        type: 'thanh_pho',
        wards: [
          { id: 'bl-ward1', name: 'Phường 1 (Thủ phủ chè B’lao)', nameEn: 'Ward 1', type: 'phuong', elevationM: 850 }
        ]
      }
    ]
  },

  // ==========================================
  // MIỀN NAM & ĐỒNG BẰNG SÔNG CỬU LONG
  // ==========================================
  {
    id: 'hochiminh',
    name: 'TP. Hồ Chí Minh',
    nameEn: 'Ho Chi Minh City',
    region: 'south',
    regionNameVi: 'Đông Nam Bộ (Đô Thị Đặc Biệt & Trung Tâm Kinh Tế)',
    regionNameEn: 'Southeast Hub (Special Megacity)',
    lat: 10.8231,
    lng: 106.6297,
    capitalCity: 'Quận 1',
    isMergedOrUpgraded: true,
    notes: 'Sắp xếp sáp nhập 80 phường tại các Quận 3, 4, 5, 10, Phú Nhuận, Bình Thạnh giai đoạn 2023-2025',
    districts: [
      {
        id: 'hcm-quan1',
        name: 'Quận 1',
        nameEn: 'District 1',
        type: 'quan',
        wards: [
          { id: 'hcm-q1-bennghe', name: 'Phường Bến Nghé (Phố đi bộ Nguyễn Huệ & UBND TP)', nameEn: 'Ben Nghe Ward', type: 'phuong', elevationM: 3 },
          { id: 'hcm-q1-benthanh', name: 'Phường Bến Thành (Chợ Bến Thành & Ga Metro)', nameEn: 'Ben Thanh Ward', type: 'phuong', elevationM: 4 },
          { id: 'hcm-q1-dakao', name: 'Phường Đa Kao', nameEn: 'Da Kao Ward', type: 'phuong', elevationM: 5 }
        ]
      },
      {
        id: 'hcm-thuduc',
        name: 'Thành phố Thủ Đức',
        nameEn: 'Thu Duc City',
        type: 'thanh_pho',
        wards: [
          { id: 'hcm-td-thuthiem', name: 'Phường Thủ Thiêm (Bán đảo Thủ Thiêm & Sông Sài Gòn)', nameEn: 'Thu Thiem Ward', type: 'phuong', elevationM: 1.5, localMicroclimateNote: 'Vùng trũng chịu ảnh hưởng trực tiếp triều cường sông Sài Gòn' },
          { id: 'hcm-td-thaodien', name: 'Phường Thảo Điền (Khu Quốc Hương)', nameEn: 'Thao Dien Ward', type: 'phuong', elevationM: 1.2, localMicroclimateNote: 'Điểm nóng ngập úng khi triều cường trạm Phú An >1.65m' },
          { id: 'hcm-td-hiepphu', name: 'Phường Hiệp Phú (Khu Công nghệ Cao TP.HCM)', nameEn: 'Hiep Phu High-Tech Ward', type: 'phuong', elevationM: 14 }
        ]
      },
      {
        id: 'hcm-quan3',
        name: 'Quận 3 (Mới sau sáp nhập các phường)',
        nameEn: 'District 3 (Post-merger Wards)',
        type: 'quan',
        isMergedUnit: true,
        mergedNote: 'Sắp xếp sáp nhập Phường 9 vào Phường 10 và các phường lân cận theo NQ UBTVQH',
        wards: [
          { id: 'hcm-q3-ward10', name: 'Phường 10 (Mới sau sáp nhập Phường 9)', nameEn: 'Ward 10 (Post-merger)', type: 'phuong', elevationM: 5, isMergedUnit: true },
          { id: 'hcm-q3-vothisau', name: 'Phường Võ Thị Sáu (Hồ Con Rùa)', nameEn: 'Vo Thi Sau Ward', type: 'phuong', elevationM: 6 }
        ]
      },
      {
        id: 'hcm-cangio',
        name: 'Huyện Cần Giờ',
        nameEn: 'Can Gio Mangrove Biosphere',
        type: 'huyen',
        wards: [
          { id: 'hcm-cg-canthanh', name: 'Thị trấn Cần Thạnh (Cửa biển Cần Giờ)', nameEn: 'Can Thanh Town', type: 'thi_tran', elevationM: 1.0, localMicroclimateNote: 'Cửa biển Đông, rừng ngập mặn điều hòa không khí trong lành' },
          { id: 'hcm-cg-longhoa', name: 'Xã Long Hòa (Khu dự trữ sinh quyển thế giới)', nameEn: 'Long Hoa Commune', type: 'xa', elevationM: 0.8 }
        ]
      }
    ]
  },
  {
    id: 'binhduong',
    name: 'Bình Dương',
    nameEn: 'Binh Duong',
    region: 'south',
    regionNameVi: 'Đông Nam Bộ (Thủ Phủ Công Nghiệp)',
    regionNameEn: 'Southeast Industrial Hub',
    lat: 10.9805,
    lng: 106.6519,
    capitalCity: 'TP. Thủ Dầu Một',
    districts: [
      {
        id: 'thudaumot-city',
        name: 'Thành phố Thủ Dầu Một',
        nameEn: 'Thu Dau Mot City',
        type: 'thanh_pho',
        wards: [
          { id: 'bd-phuhoa', name: 'Phường Phú Hòa (Thành phố Mới Bình Dương)', nameEn: 'Phu Hoa Ward', type: 'phuong', elevationM: 20 }
        ]
      },
      {
        id: 'dian-city',
        name: 'Thành phố Dĩ An',
        nameEn: 'Di An City',
        type: 'thanh_pho',
        wards: [
          { id: 'bd-dian-ward', name: 'Phường Dĩ An', nameEn: 'Di An Ward', type: 'phuong', elevationM: 25 }
        ]
      }
    ]
  },
  {
    id: 'dongnai',
    name: 'Đồng Nai',
    nameEn: 'Dong Nai',
    region: 'south',
    regionNameVi: 'Đông Nam Bộ (Đô Thị Biên Hòa & Sân Bay Long Thành)',
    regionNameEn: 'Southeast (Long Thanh Airport Hub)',
    lat: 10.9447,
    lng: 106.8243,
    capitalCity: 'TP. Biên Hòa',
    districts: [
      {
        id: 'bienhoa-city',
        name: 'Thành phố Biên Hòa',
        nameEn: 'Bien Hoa City',
        type: 'thanh_pho',
        wards: [
          { id: 'dn-trungdung', name: 'Phường Trung Dũng (Bờ Sông Đồng Nai)', nameEn: 'Trung Dung Ward', type: 'phuong', elevationM: 18 }
        ]
      },
      {
        id: 'longthanh',
        name: 'Huyện Long Thành',
        nameEn: 'Long Thanh Airport District',
        type: 'huyen',
        wards: [
          { id: 'dn-lt-thitran', name: 'Thị trấn Long Thành (Đại dự án Sân bay Quốc tế Long Thành)', nameEn: 'Long Thanh Town', type: 'thi_tran', elevationM: 15 }
        ]
      }
    ]
  },
  {
    id: 'bariavungtau',
    name: 'Bà Rịa - Vũng Tàu',
    nameEn: 'Ba Ria - Vung Tau',
    region: 'south',
    regionNameVi: 'Đông Nam Bộ (Thành Phố Biển & Côn Đảo)',
    regionNameEn: 'Southeast Coastal (Vung Tau & Con Dao)',
    lat: 10.3460,
    lng: 107.0843,
    capitalCity: 'TP. Bà Rịa',
    districts: [
      {
        id: 'vungtau-city',
        name: 'Thành phố Vũng Tàu',
        nameEn: 'Vung Tau City',
        type: 'thanh_pho',
        wards: [
          { id: 'vt-ward1', name: 'Phường 1 (Bãi Trước & Núi Lớn)', nameEn: 'Ward 1', type: 'phuong', elevationM: 5 },
          { id: 'vt-thangtam', name: 'Phường Thắng Tam (Bãi Sau & Tượng Chúa Kito)', nameEn: 'Thang Tam Ward', type: 'phuong', elevationM: 4, localMicroclimateNote: 'Gió biển thổi trực diện, sóng biển vừa và êm mùa khô' }
        ]
      },
      {
        id: 'condao',
        name: 'Huyện Côn Đảo',
        nameEn: 'Con Dao Island District',
        type: 'huyen',
        wards: [
          { id: 'vt-cd-thitran', name: 'Đảo Côn Sơn (Vườn Quốc Gia Côn Đảo & Nghĩa trang Hàng Dương)', nameEn: 'Con Son Island', type: 'thi_tran', elevationM: 5, localMicroclimateNote: 'Vùng biển sâu, dông lốc mạnh khi chuyển mùa' }
        ]
      }
    ]
  },
  {
    id: 'cantho',
    name: 'Cần Thơ',
    nameEn: 'Can Tho City',
    region: 'south',
    regionNameVi: 'Đồng Bằng Sông Cửu Long (Thủ Phủ Tây Đô)',
    regionNameEn: 'Mekong Delta Hub (Tay Do Capital)',
    lat: 10.0452,
    lng: 105.7469,
    capitalCity: 'Quận Ninh Kiều',
    districts: [
      {
        id: 'ct-ninhkieu',
        name: 'Quận Ninh Kiều',
        nameEn: 'Ninh Kieu District',
        type: 'quan',
        wards: [
          { id: 'ct-nk-tanan', name: 'Phường Tân An (Bến Ninh Kiều & Cầu Đi Bộ)', nameEn: 'Tan An Ward', type: 'phuong', elevationM: 1.6, localMicroclimateNote: 'Đỉnh triều cường Sông Hậu tràn qua kè các tuyến phố trung tâm' },
          { id: 'ct-nk-anlac', name: 'Phường An Lạc', nameEn: 'An Lac Ward', type: 'phuong', elevationM: 1.5 }
        ]
      },
      {
        id: 'ct-cairang',
        name: 'Quận Cái Răng',
        nameEn: 'Cai Rang District',
        type: 'quan',
        wards: [
          { id: 'ct-cr-lebinh', name: 'Phường Lê Bình (Chợ nổi Cái Răng di sản)', nameEn: 'Le Binh Ward', type: 'phuong', elevationM: 1.5 }
        ]
      }
    ]
  },
  {
    id: 'angiang',
    name: 'An Giang',
    nameEn: 'An Giang',
    region: 'south',
    regionNameVi: 'Đồng Bằng Sông Cửu Long (Đầu Nguồn Sông Tiền Sông Hậu & Thất Sơn)',
    regionNameEn: 'Mekong River Headwaters (Chau Doc & Sam Mountain)',
    lat: 10.3711,
    lng: 105.4323,
    capitalCity: 'TP. Long Xuyên',
    districts: [
      {
        id: 'chaudoc-city',
        name: 'Thành phố Châu Đốc',
        nameEn: 'Chau Doc Border City',
        type: 'thanh_pho',
        wards: [
          { id: 'ag-cd-nusam', name: 'Phường Núi Sam (Miếu Bà Chúa Xứ Núi Sam)', nameEn: 'Nui Sam Ward', type: 'phuong', elevationM: 284, localMicroclimateNote: 'Đầu nguồn mùa nước nổi, gió đồng bằng bát ngát' },
          { id: 'ag-cd-chauthu', name: 'Phường Châu Phú A (Ngã ba sông Châu Đốc)', nameEn: 'Chau Phu A Ward', type: 'phuong', elevationM: 2 }
        ]
      },
      {
        id: 'tinhbien',
        name: 'Thị xã Tịnh Biên',
        nameEn: 'Tinh Bien Border Town',
        type: 'thi_xa',
        wards: [
          { id: 'ag-tb-trarao', name: 'Xã Văn Giáo (Rừng tràm Trà Sư mùa nước nổi)', nameEn: 'Van Giao Tra Su Commune', type: 'xa', elevationM: 3 }
        ]
      }
    ]
  },
  {
    id: 'tiengiang',
    name: 'Tiền Giang',
    nameEn: 'Tien Giang',
    region: 'south',
    regionNameVi: 'Đồng Bằng Sông Cửu Long (Vựa Trái Cây & Sông Tiền)',
    regionNameEn: 'Mekong Delta (My Tho & Fruit Orchards)',
    lat: 10.3567,
    lng: 106.3570,
    capitalCity: 'TP. Mỹ Tho',
    districts: [
      {
        id: 'mytho-city',
        name: 'Thành phố Mỹ Tho',
        nameEn: 'My Tho City',
        type: 'thanh_pho',
        wards: [
          { id: 'tg-ward1', name: 'Phường 1 (Bến tàu du lịch Sông Tiền & Cồn Thới Sơn)', nameEn: 'Ward 1', type: 'phuong', elevationM: 3 }
        ]
      }
    ]
  },
  {
    id: 'kiengiang',
    name: 'Kiên Giang (Phú Quốc)',
    nameEn: 'Kien Giang (Phu Quoc Pearl Island)',
    region: 'south',
    regionNameVi: 'Tây Nam Bộ & Vịnh Thái Lan (Đảo Ngọc Phú Quốc)',
    regionNameEn: 'Southwest Delta & Gulf of Thailand',
    lat: 10.0125,
    lng: 105.0809,
    capitalCity: 'TP. Rạch Giá',
    districts: [
      {
        id: 'phuquoc-city',
        name: 'Thành phố Phú Quốc (Thành phố đảo đầu tiên)',
        nameEn: 'Phu Quoc Island City',
        type: 'thanh_pho',
        wards: [
          { id: 'pq-duongdong', name: 'Phường Dương Đông (Sông Dương Đông & Chợ Đêm)', nameEn: 'Duong Dong Ward', type: 'phuong', elevationM: 4, localMicroclimateNote: 'Gió mùa Tây Nam mang mây đối lưu mưa rào nhiệt đới về chiều' },
          { id: 'pq-anthoi', name: 'Phường An Thới (Cảng biển An Thới & Cáp treo Hòn Thơm)', nameEn: 'An Thoi Ward', type: 'phuong', elevationM: 8 },
          { id: 'pq-ganhdau', name: 'Xã Gành Dầu (Mũi Gành Dầu ngắm biển Campuchia)', nameEn: 'Ganh Dau Commune', type: 'xa', elevationM: 6 }
        ]
      },
      {
        id: 'rachgia-city',
        name: 'Thành phố Rạch Giá',
        nameEn: 'Rach Gia Coastal City',
        type: 'thanh_pho',
        wards: [
          { id: 'kg-vinhthanh', name: 'Phường Vĩnh Thanh (Cổng Tam Quan Rạch Giá)', nameEn: 'Vinh Thanh Ward', type: 'phuong', elevationM: 2 }
        ]
      }
    ]
  },
  {
    id: 'camau',
    name: 'Cà Mau',
    nameEn: 'Ca Mau',
    region: 'south',
    regionNameVi: 'Cực Nam Tổ Quốc (Đất Mũi Cà Mau & Rừng U Minh)',
    regionNameEn: 'Southernmost Cape of Vietnam',
    lat: 9.1769,
    lng: 105.1524,
    capitalCity: 'TP. Cà Mau',
    districts: [
      {
        id: 'camau-city',
        name: 'Thành phố Cà Mau',
        nameEn: 'Ca Mau City',
        type: 'thanh_pho',
        wards: [
          { id: 'cm-ward5', name: 'Phường 5 (Trung tâm TP)', nameEn: 'Ward 5', type: 'phuong', elevationM: 1.2 },
          { id: 'cm-ward2', name: 'Phường 2 (Bến xe & Chợ Cà Mau)', nameEn: 'Ward 2', type: 'phuong', elevationM: 1.1 }
        ]
      },
      {
        id: 'ngochien',
        name: 'Huyện Ngọc Hiển',
        nameEn: 'Ngoc Hien District',
        type: 'huyen',
        wards: [
          { id: 'cm-nh-datmui', name: 'Xã Đất Mũi (Mốc Tọa Độ Quốc Gia GPS 0001 Cực Nam)', nameEn: 'Dat Mui National GPS 0001 Marker', type: 'xa', elevationM: 0.8, localMicroclimateNote: 'Điểm mút cực Nam, tiếp giáp 2 vùng biển Đông và biển Tây, gió giật mạnh quanh năm' },
          { id: 'cm-nh-rachgoc', name: 'Thị trấn Rạch Gốc', nameEn: 'Rach Goc Town', type: 'thi_tran', elevationM: 1.0 }
        ]
      },
      {
        id: 'namcan',
        name: 'Huyện Năm Căn',
        nameEn: 'Nam Can Mangrove District',
        type: 'huyen',
        wards: [
          { id: 'cm-nc-thitran', name: 'Thị trấn Năm Căn (Ngã ba sông Cửa Lớn)', nameEn: 'Nam Can Town', type: 'thi_tran', elevationM: 1.0, localMicroclimateNote: 'Chế độ bán nhật triều không đều, dòng chảy sông Cửa Lớn rất xiết' }
        ]
      }
    ]
  },

  // ==========================================
  // BIỂN ĐẢO CHỦ QUYỀN VIỆT NAM (BIỂN ĐÔNG)
  // ==========================================
  {
    id: 'hoangsa',
    name: 'Quần đảo Hoàng Sa (Đà Nẵng)',
    nameEn: 'Paracel Islands (Da Nang City)',
    region: 'islands',
    regionNameVi: 'Chủ Quyền Biển Đảo Thiêng Liêng (Biển Đông)',
    regionNameEn: 'Sovereign Island Territory (East Sea)',
    lat: 16.5383,
    lng: 112.0253,
    capitalCity: 'Huyện Hoàng Sa',
    districts: [
      {
        id: 'hoangsa-district',
        name: 'Huyện đảo Hoàng Sa',
        nameEn: 'Hoang Sa Island District',
        type: 'huyen',
        wards: [
          { id: 'hs-daopattle', name: 'Đảo Hoàng Sa (Trạm Quan trắc Khí tượng Hải văn Quốc gia)', nameEn: 'Pattle Island', type: 'xa', elevationM: 3, localMicroclimateNote: 'Nhiệt độ mặt nước biển 29 - 31°C, sóng cao 3.0 - 5.0m khi có bão và KKL' },
          { id: 'hs-phulam', name: 'Đảo Phú Lâm', nameEn: 'Woody Island', type: 'xa', elevationM: 4 }
        ]
      }
    ]
  },
  {
    id: 'truongsa',
    name: 'Quần đảo Trường Sa (Khánh Hòa)',
    nameEn: 'Spratly Islands (Khanh Hoa Province)',
    region: 'islands',
    regionNameVi: 'Chủ Quyền Biển Đảo Cực Nam (Biển Đông)',
    regionNameEn: 'Sovereign Island Territory (Southern East Sea)',
    lat: 8.6444,
    lng: 111.9192,
    capitalCity: 'Huyện Trường Sa',
    districts: [
      {
        id: 'truongsa-district',
        name: 'Huyện đảo Trường Sa',
        nameEn: 'Truong Sa Island District',
        type: 'huyen',
        wards: [
          { id: 'ts-thitran', name: 'Thị trấn Trường Sa (Đảo Trường Sa Lớn - Trái tim Biển Đông)', nameEn: 'Truong Sa Lon Island Town', type: 'thi_tran', elevationM: 3.5, localMicroclimateNote: 'Nhiệt độ biển ấm 30.2°C, nắng gió quanh năm, dông tố bất chợt' },
          { id: 'ts-songtutay', name: 'Xã Song Tử Tây (Ngọn Hải đăng Song Tử Tây)', nameEn: 'Song Tu Tay Commune', type: 'xa', elevationM: 3.0 },
          { id: 'ts-sinhton', name: 'Xã Sinh Tồn', nameEn: 'Sinh Ton Commune', type: 'xa', elevationM: 2.8 }
        ]
      }
    ]
  }
];

export interface FlatLocationResult {
  provinceId: string;
  provinceName: string;
  districtId: string;
  districtName: string;
  wardId: string;
  wardName: string;
  region: 'north' | 'central' | 'south' | 'islands';
  elevationM: number;
  localNote?: string;
  isMergedUnit?: boolean;
  mergedNote?: string;
}

export function searchVietnamLocations(query: string): FlatLocationResult[] {
  if (!query || query.trim().length === 0) return [];

  const q = query.toLowerCase().trim();
  const results: FlatLocationResult[] = [];

  for (const prov of VIETNAM_ADMINISTRATIVE_DATA) {
    for (const dist of prov.districts) {
      for (const ward of dist.wards) {
        const match = 
          ward.name.toLowerCase().includes(q) ||
          ward.nameEn.toLowerCase().includes(q) ||
          dist.name.toLowerCase().includes(q) ||
          dist.nameEn.toLowerCase().includes(q) ||
          prov.name.toLowerCase().includes(q) ||
          prov.nameEn.toLowerCase().includes(q) ||
          prov.regionNameVi.toLowerCase().includes(q);

        if (match) {
          results.push({
            provinceId: prov.id,
            provinceName: prov.name,
            districtId: dist.id,
            districtName: dist.name,
            wardId: ward.id,
            wardName: ward.name,
            region: prov.region,
            elevationM: ward.elevationM,
            localNote: ward.localMicroclimateNote,
            isMergedUnit: ward.isMergedUnit || dist.isMergedUnit || prov.isMergedOrUpgraded,
            mergedNote: ward.mergedNote || dist.mergedNote || prov.notes
          });
        }
      }
    }
  }

  return results.slice(0, 20);
}
