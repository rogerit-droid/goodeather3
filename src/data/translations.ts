import { Language } from '../types';

export const UI_TEXT = {
  vi: {
    appTitle: 'GoodEather',
    versionBadge: 'v5.2.0 Enterprise',
    creatorBadge: 'Tác giả: Roger Chen',
    subtitle: 'Công cụ tra cứu thời tiết 34 Tỉnh thành & Phường xã sau sáp nhập | Số liệu tham khảo từ mô hình Open-Meteo, Lịch Âm & Lễ Lớn, liên kết bản đồ thời tiết Windy',
    dateSelectorLabel: 'Thời điểm tra cứu:',
    pickAnyDate: 'Chọn ngày bất kỳ để tra cứu:',
    customDate: 'Tùy chọn ngày',
    presetToday: 'Hôm nay',
    presetOct6: '06/10/2026 (Kịch bản mưa lớn tham khảo)',
    presetOct7: '07/10/2026 (Kịch bản mưa & triều tham khảo)',
    presetWinterCold: '15/01 (Kịch bản rét tham khảo)',
    presetSummerHeat: '20/05 (Kịch bản nắng nóng tham khảo)',
    syncSatellites: 'Đồng Bộ Vệ Tinh',
    syncing: 'Đang quét dữ liệu...',
    lastSync: 'Cập nhật:',
    nextScanIn: 'Lượt quét kế tiếp sau:',
    aiConsult: 'Hỏi đáp tham khảo',
    audioBriefing: 'Phát Thanh',
    speaking: 'Đang phát...',
    securityInfo: 'Bảo Mật & Tác Giả',
    searchPlaceholder: 'Tìm nhanh tỉnh, thành phố, đảo (ví dụ: Hà Nội, Huế, TP.HCM, Hoàng Sa, Đà Lạt)...',
    googleWorkspace: 'Google Workspace',
    calendarBtn: 'Google Calendar',
    gmailBtn: 'Gửi Gmail',
    
    tabs: {
      map: 'Bản Đồ 34 Tỉnh Thành (Đồ Họa Chuẩn)',
      stations: 'Ma Trận Trạm 34 Tỉnh Thành & Xã Phường',
      models: 'Mô Hình Số Trị Toàn Cầu (ECMWF, GFS, JMA)',
      satellite: 'Viễn Thám Vệ Tinh (Himawari-9, FY-4B, GPM)',
      research: 'Kho Tri Thức Khoa Học & Vệ Tinh'
    },

    regions: {
      all: 'Tất Cả 3 Miền',
      north: 'Miền Bắc',
      central: 'Miền Trung & Tây Nguyên',
      south: 'Miền Nam (Đông & Tây)',
      islands: 'Biển Đông & Hải Đảo'
    },

    metrics: {
      tempRange: 'Biên độ nhiệt',
      rainfall24h: 'Tổng mưa 24h',
      feelsLike: 'Cảm giác như',
      humidity: 'Độ ẩm không khí',
      pressure: 'Áp suất khí quyển',
      wind: 'Gió mặt đất',
      windGust: 'Gió giật mạnh',
      pop: 'Xác suất mưa',
      uvIndex: 'Chỉ số UV cực đại',
      floodRisk: 'Nguy cơ lũ lụt',
      landslideRisk: 'Nguy cơ sạt lở',
      marineAlert: 'Chỉ số hải văn (mô hình)',
      tideAlert: 'Đỉnh triều (mô hình)'
    },

    riskLevels: {
      critical: 'Mô hình: cao (không phải cấp báo động chính thức)',
      high: 'Mô hình: trung bình-cao (không chính thức)',
      moderate: 'Mô hình: trung bình (không chính thức)',
      low: 'Mô hình: thấp (không chính thức)',
      none: 'Không có dữ liệu mô hình'
    },

    inspector: {
      stationDetail: 'Hồ Sơ Trạm Khí Tượng Quan Trắc',
      hourlyTrend: 'Diễn Biến Nhiệt Độ & Lượng Mưa 24 Giờ',
      modelComparison: 'Độ Lệch Dự Báo Mưa Giữa 4 Mô Hình Toàn Cầu',
      advisoryNotice: 'Khuyến cáo dân sinh và sản xuất'
    },

    securityModal: {
      title: 'Hồ Sơ Bảo Mật & Xác Thực Bản Quyền Hệ Thống GoodEather',
      authorLabel: 'Kỹ sư Thiết kế & Phát triển:',
      authorName: 'Roger Chen (Lead AI Meteorological Systems Architect)',
      authorEmail: 'tranthanh071990qt@gmail.com',
      systemVersion: 'Phiên bản Hệ thống: GoodEather v5.0.0 Enterprise Release (Cross-Platform Windows, Linux, Apple, Android)',
      encryptionProtocol: 'Kết nối HTTPS/TLS được cung cấp bởi nền tảng lưu trữ; cần cấu hình và kiểm tra tại môi trường triển khai.',
      apiArchitecture: 'API có giới hạn kích thước request và rate limit cơ bản theo tiến trình; xác thực/ phân quyền máy chủ cần cấu hình Firebase Admin trước khi mở các API tính phí.',
      complianceStandards: 'Không tuyên bố chứng nhận ISO/IEC 27001; dữ liệu khí tượng chỉ là thông tin tham khảo từ mô hình, không phải dự báo chính thức.',
      dataIntegrity: 'Tính toàn vẹn dữ liệu: chưa triển khai cơ chế checksum/anti-tampering toàn hệ thống.',
      close: 'Đóng cửa sổ'
    }
  },

  en: {
    appTitle: 'GoodEather',
    versionBadge: 'v5.2.0 Enterprise',
    creatorBadge: 'Author: Roger Chen',
    subtitle: 'Vietnam weather lookup for 34 restructured provinces & post-merger wards | Reference data from Open-Meteo models, Lunar Calendar & Holidays, and Windy weather-map links',
    dateSelectorLabel: 'Lookup time:',
    pickAnyDate: 'Select any date to look up:',
    customDate: 'Custom Date',
    presetToday: 'Today',
    presetOct6: '06/10/2026 (Reference heavy-rain scenario)',
    presetOct7: '07/10/2026 (Reference rain & tide scenario)',
    presetWinterCold: '15/01 (Reference cold scenario)',
    presetSummerHeat: '20/05 (Reference heat scenario)',
    syncSatellites: 'Sync Satellites',
    syncing: 'Scanning telemetry...',
    lastSync: 'Updated:',
    nextScanIn: 'Next orbit pass in:',
    aiConsult: 'Reference Q&A',
    audioBriefing: 'Audio Briefing',
    speaking: 'Playing...',
    securityInfo: 'Security & Author',
    searchPlaceholder: 'Quick search province, city, island (e.g. Hanoi, Hue, HCMC, Paracel, Da Lat)...',
    googleWorkspace: 'Google Workspace',
    calendarBtn: 'Google Calendar',
    gmailBtn: 'Send Gmail',

    tabs: {
      map: '34-Province Map (Benchmark Graphics)',
      stations: '34-Province & Ward Observation Grid',
      models: 'Global Numerical Models (ECMWF, GFS, JMA)',
      satellite: 'Satellite Remote Sensing (Himawari-9, FY-4B, GPM)',
      research: 'Scientific Research & Citations'
    },

    regions: {
      all: 'All 3 Regions',
      north: 'Northern Vietnam',
      central: 'Central Vietnam & Highlands',
      south: 'Southern Vietnam (Delta)',
      islands: 'East Sea & Islands'
    },

    metrics: {
      tempRange: 'Temperature Range',
      rainfall24h: '24h Total Rainfall',
      feelsLike: 'Feels Like',
      humidity: 'Relative Humidity',
      pressure: 'Barometric Pressure',
      wind: 'Surface Wind',
      windGust: 'Maximum Wind Gust',
      pop: 'Precipitation Probability',
      uvIndex: 'Peak UV Index',
      floodRisk: 'Flood Risk Level',
      landslideRisk: 'Landslide Risk Level',
      marineAlert: 'Marine indicator (model)',
      tideAlert: 'Peak tide (model)'
    },

    riskLevels: {
      critical: 'Model: high (not an official alarm level)',
      high: 'Model: moderate-high (not official)',
      moderate: 'Model: moderate (not official)',
      low: 'Model: low (not official)',
      none: 'No model data'
    },

    inspector: {
      stationDetail: 'Meteorological Observation Dossier',
      hourlyTrend: '24-Hour Temperature & Rainfall Evolution',
      modelComparison: 'Rainfall Ensemble Bias Among 4 Global Models',
      advisoryNotice: 'Civilian & Maritime Advisory'
    },

    securityModal: {
      title: 'Security Architecture & Authorship Verification - GoodEather',
      authorLabel: 'Design & Systems Lead:',
      authorName: 'Roger Chen (Lead AI Meteorological Systems Architect)',
      authorEmail: 'tranthanh071990qt@gmail.com',
      systemVersion: 'System Version: GoodEather v5.0.0 Enterprise Release (Cross-Platform Windows, Linux, Apple, Android)',
      encryptionProtocol: 'HTTPS/TLS is provided by the hosting platform; verify the deployed environment configuration.',
      apiArchitecture: 'The API has request-size limits and a basic per-process rate limiter; configure Firebase Admin authorization before exposing paid endpoints.',
      complianceStandards: 'No ISO/IEC 27001 certification is claimed; meteorological data should be checked against official issuing sources.',
      dataIntegrity: 'Data integrity: system-wide checksum and anti-tampering verification are not yet implemented.',
      close: 'Close Window'
    }
  }
};
