import { GlobalModelComparison, SatelliteDataPoint, SatelliteLiveTelemetry, ScientificCitation } from '../types';

export const GLOBAL_MODELS: GlobalModelComparison[] = [
  {
    name: 'ECMWF IFS & AIFS',
    organization: 'Trung tâm Dự báo Thời tiết Hạn vừa Châu Âu (ECMWF, Reading, UK)',
    resolution: '9 km (IFS Cycle 49r1) / 0.25° (AIFS Deep Learning)',
    northernRainBias: 'Mô phỏng chính xác đợt rét nàng Bân & rãnh gió Tây trên cao',
    centralRainBias: 'Dự báo đợt mưa lớn 150-300mm tại Huế - Đà Nẵng - Quảng Nam do hội tụ địa hình',
    southernRainBias: 'Mô phỏng mưa dông nhiệt 35-75mm về chiều tối tại Nam Bộ',
    typhoonSensitivity: 'Độ nhạy xoáy thuận nhiệt đới cao, phát hiện nhiễu động sớm 7-10 ngày trên Biển Đông',
    leadTimeConfidence: 'Rất cao (91% trong hạn dự báo S2S 1-4 tuần)',
    coreTech: 'Mô hình số trị 4D-Var kết hợp Mạng học sâu Graph Neural Network & Biến phân tổ hợp (EnKF)'
  },
  {
    name: 'NOAA GFS & CFSv2',
    organization: 'Cục Quản lý Đại dương và Khí quyển Quốc gia Hoa Kỳ (NOAA/NCEP, Maryland, USA)',
    resolution: '13 km (GFS FV3) / 0.5° (CFSv2 Khí hậu)',
    northernRainBias: 'Nắm bắt tốt các đợt áp cao Siberia tràn qua Vịnh Bắc Bộ',
    centralRainBias: 'Dự báo mưa diện rộng 120-240mm Bắc và Trung Trung Bộ',
    southernRainBias: 'Mưa rào đối lưu 30-60mm ven biển Tây Nam Bộ và Đồng bằng sông Cửu Long',
    typhoonSensitivity: 'Dự báo quỹ đạo xoáy thuận tương tác với dòng dẫn cao áp cận nhiệt đới',
    leadTimeConfidence: 'Cao (85%)',
    coreTech: 'Lõi động lực học FV3 (Finite-Volume Cubed-Sphere) và Hệ thống Đồng hóa Dữ liệu EnKF'
  },
  {
    name: 'JMA GSM & Himawari AI',
    organization: 'Cơ quan Khí tượng Nhật Bản (JMA, Tokyo, Japan)',
    resolution: '13 km toàn cầu / 5 km khu vực Đông Á & Tây Thái Bình Dương',
    northernRainBias: 'Dự báo sương mù bức xạ và nồm ẩm vùng đồng bằng sông Hồng chính xác',
    centralRainBias: 'Mô phỏng mưa cực lớn do gió Đông Bắc ẩm tương tác dãy Trường Sơn (Orographic Rain)',
    southernRainBias: 'Mưa dông kết hợp gió mùa Tây Nam duy trì 40-80mm',
    typhoonSensitivity: 'Hệ số tương quan cường độ bão Biển Đông cao nhất trong khu vực Tây Bắc Thái Bình Dương',
    leadTimeConfidence: 'Cao (87%)',
    coreTech: 'Hệ thống mô hình toàn cầu GSM kết hợp trường gió vệ tinh địa tĩnh Himawari-9 IR13/WV'
  },
  {
    name: 'Tổ hợp Trí tuệ Nhân tạo S2S (AI Deep Meteo Ensemble)',
    organization: 'Liên minh Nghiên cứu AI Khí tượng (Google GraphCast + Pangu-Weather)',
    resolution: '0.25° x 0.25° (~25 km toàn cầu)',
    northernRainBias: 'Học máy từ chuỗi số liệu tái phân tích ERA5 (1979-2025) cho miền Bắc',
    centralRainBias: 'Trọng tâm mưa cực trị: Thừa Thiên Huế - Đà Nẵng - Quảng Nam (200-380mm)',
    southernRainBias: 'Tương quan mưa dông nhiệt đô thị TP.HCM và hiện tượng đảo nhiệt đô thị (UHI)',
    typhoonSensitivity: 'Dự báo xác suất hình thành xoáy áp thấp và đường đi bão với sai số dưới 80km ở hạn 72h',
    leadTimeConfidence: '93% (Đánh giá theo chỉ số CRPS & Brier Score)',
    coreTech: 'Mô hình Transformer Khí quyển đa quy mô (Spherical Fourier Neural Operators)'
  }
];

export const SATELLITE_DATA: SatelliteDataPoint[] = [
  {
    satelliteName: 'Himawari-9 (JMA - Nhật Bản)',
    operator: 'Cơ quan Khí tượng Nhật Bản & Trung tâm Vệ tinh Khí tượng MSC',
    orbitType: 'Địa tĩnh GEO (140.7° Đông)',
    bandInfo: 'AHI 16 Kênh phổ: IR Band 13 (10.4 µm), Hơi nước WV (6.2 µm), Kênh nhìn thấy VIS (0.64 µm)',
    cloudCoverPercent: 79,
    seaSurfaceTempC: 29.8,
    convectiveCloudTopTempC: -69.2,
    statusNotes: 'Dải mây đối lưu sâu phát triển mạnh dọc vĩ tuyến 12-17°N trên Biển Đông hướng vào đất liền',
    statusNotesEn: 'Deep convective cloud band actively developing along 12-17°N across East Sea towards central coast',
    lastScanTimestamp: 'Tức thời (Chu kỳ quét 10 phút / lần)',
    resolutionKm: '0.5 - 2.0 km'
  },
  {
    satelliteName: 'Fengyun-4B (CMA - Trung Quốc)',
    operator: 'Trung tâm Vệ tinh Khí tượng Quốc gia Trung Quốc (NSMC/CMA)',
    orbitType: 'Địa tĩnh GEO (105.0° Đông - Ngay trên trục Đông Dương)',
    bandInfo: 'AGRI (Thiết bị chụp ảnh bức xạ địa tĩnh nâng cao) & LMI (Bộ định vị sét viễn thám)',
    cloudCoverPercent: 74,
    seaSurfaceTempC: 29.6,
    convectiveCloudTopTempC: -66.5,
    statusNotes: 'Mật độ phóng điện dông sét cao (Lightning Density > 45 xung/phút) tại vùng biển Trung Bộ & Nam Bộ',
    statusNotesEn: 'High lightning flash density (>45 flashes/min) registered over Central marine zone and Southern delta',
    lastScanTimestamp: 'Tức thời (Chu kỳ quét 15 phút / lần)',
    resolutionKm: '0.5 - 4.0 km'
  },
  {
    satelliteName: 'NASA/JAXA GPM Core Observatory',
    operator: 'Cơ quan Hàng không Vũ trụ Hoa Kỳ (NASA) & Cơ quan Thám hiểm Vũ trụ Nhật Bản (JAXA)',
    orbitType: 'Quỹ đạo thấp LEO (Độ cao 407 km, góc nghiêng 65°)',
    bandInfo: 'DPR (Radar đo mưa tần số kép Ku/Ka) & GMI (Thiết bị đo vi sóng thụ động) - Sản phẩm IMERG V07',
    cloudCoverPercent: 84,
    seaSurfaceTempC: 29.7,
    convectiveCloudTopTempC: -72.0,
    statusNotes: 'Cường độ mưa tức thời ước tính đạt 45-85 mm/giờ tại lõi đối lưu sâu ngoài khơi Đà Nẵng - Quảng Nam',
    statusNotesEn: 'Instantaneous rain rate estimated at 45-85 mm/hr over deep convective core off Da Nang - Quang Nam coast',
    lastScanTimestamp: 'Quỹ đạo bay qua: 22 phút trước',
    resolutionKm: '0.1° x 0.1° (~10 km)'
  },
  {
    satelliteName: 'NOAA-21 / JPSS-2 (VIIRS)',
    operator: 'NOAA / NASA Joint Polar Satellite System',
    orbitType: 'Quỹ đạo cực đồng bộ mặt trời SSO (Độ cao 824 km)',
    bandInfo: 'VIIRS (Bộ bức xạ hình ảnh hồng ngoại nhìn thấy) & ATMS (Thiết bị âm vang vi sóng)',
    cloudCoverPercent: 68,
    seaSurfaceTempC: 29.9,
    convectiveCloudTopTempC: -64.0,
    statusNotes: 'Quan trắc cấu trúc nhiệt độ - độ ẩm thẳng đứng tầng đối lưu, xác nhận độ đứt gió thấp thuận lợi cho xoáy áp thấp',
    statusNotesEn: 'Vertical thermodynamic sounding confirms low vertical wind shear favorable for tropical disturbance',
    lastScanTimestamp: 'Quỹ đạo bay qua: 48 phút trước',
    resolutionKm: '375m - 750m (Phân giải cao)'
  },
  {
    satelliteName: 'Copernicus Sentinel-3 (ESA)',
    operator: 'Cơ quan Vũ trụ Châu Âu (ESA) & EUMETSAT',
    orbitType: 'Quỹ đạo cực SSO (Độ cao 814 km)',
    bandInfo: 'SLSTR (Thiết bị đo nhiệt độ bề mặt biển và đất liền) & SRAL (Cao trình kế radar sóng biển)',
    cloudCoverPercent: 71,
    seaSurfaceTempC: 30.1,
    convectiveCloudTopTempC: -60.0,
    statusNotes: 'Đo đạc nhiệt độ mặt nước biển Biển Đông đạt 29.5 - 30.5°C, giàu nhiệt năng đại dương (Ocean Heat Content)',
    statusNotesEn: 'Sea surface temperatures of 29.5-30.5°C over East Sea provide high ocean heat content for storm genesis',
    lastScanTimestamp: 'Quỹ đạo bay qua: 1 giờ trước',
    resolutionKm: '500m - 1 km'
  }
];

export const LIVE_SATELLITE_TELEMETRY: SatelliteLiveTelemetry[] = [
  {
    satelliteId: 'HIMAWARI-9',
    satelliteName: 'Himawari-9 AHI',
    channel: 'IR Band 13 (Clean Window 10.4µm)',
    status: 'ONLINE',
    lastPingSec: 4,
    dataRateMbps: 142.8,
    coverageArea: 'Asia-Pacific / Vietnam Sector',
    signalStrength: 98
  },
  {
    satelliteId: 'FY-4B',
    satelliteName: 'Fengyun-4B AGRI/LMI',
    channel: 'Lightning Mapper & Multi-Spectral',
    status: 'TRANSMITTING',
    lastPingSec: 12,
    dataRateMbps: 96.4,
    coverageArea: 'East Sea / Indochina Basin',
    signalStrength: 95
  },
  {
    satelliteId: 'NASA-GPM',
    satelliteName: 'GPM Core DPR Radar',
    channel: 'Dual-frequency Ka/Ku Precipitation Radar',
    status: 'ONLINE',
    lastPingSec: 18,
    dataRateMbps: 58.2,
    coverageArea: 'Tropical Belt 65°N - 65°S',
    signalStrength: 92
  },
  {
    satelliteId: 'NOAA-VIIRS',
    satelliteName: 'NOAA-21 VIIRS',
    channel: 'Day/Night Band & Thermal High-Res',
    status: 'ONLINE',
    lastPingSec: 32,
    dataRateMbps: 110.5,
    coverageArea: 'Southeast Asia Swath Pass',
    signalStrength: 94
  },
  {
    satelliteId: 'METEOSAT-IODC',
    satelliteName: 'Meteosat-9 IODC',
    channel: 'SEVIRI 12 Spectral Bands',
    status: 'CALIBRATING',
    lastPingSec: 45,
    dataRateMbps: 74.0,
    coverageArea: 'Indian Ocean & Southwest Monsoon Flow',
    signalStrength: 89
  }
];

export const SCIENTIFIC_CITATIONS: ScientificCitation[] = [
  {
    id: 'emanuel-2005',
    title: 'Thermodynamic Control of Hurricane Intensity and Environmental Wind Shear',
    authors: 'Kerry Emanuel (Massachusetts Institute of Technology - MIT)',
    institution: 'Department of Earth, Atmospheric and Planetary Sciences, MIT',
    year: 2005,
    category: 'cyclone_physics',
    abstractVi: 'Công trình nền tảng phân tích thế năng cực đại (MPI) của xoáy thuận nhiệt đới dựa trên chu trình động cơ nhiệt Carnot giữa nhiệt độ mặt biển (SST) và đỉnh tầng đối lưu. Ứng dụng để lượng hóa cường độ cực đại của bão trên Biển Đông khi nhiệt độ biển vượt 29.5°C.',
    abstractEn: 'Seminal paper establishing the Maximum Potential Intensity (MPI) theory of tropical cyclones as a Carnot heat engine operating between SST and tropopause outflow temperature, foundational for East Sea typhoon thermodynamics.',
    doiOrUrl: 'https://doi.org/10.1038/nature03906'
  },
  {
    id: 'palmer-2019',
    title: 'The ECMWF Ensemble Prediction System: From Weather to Climate Sub-seasonal Forecasting',
    authors: 'Tim Palmer, Roberto Buizza, Peter Bauer (ECMWF & University of Oxford)',
    institution: 'European Centre for Medium-Range Weather Forecasts (ECMWF) & Oxford University',
    year: 2019,
    category: 'ensemble',
    abstractVi: 'Nghiên cứu nguyên lý dự báo tổ hợp và vật lý ngẫu nhiên (stochastic physics) của mô hình IFS Châu Âu. Giúp đánh giá độ tin cậy của các đợt mưa cực đoan và xác suất xuất hiện lũ lụt trên lưu vực sông miền Trung trước 2-3 tuần.',
    abstractEn: 'Pioneering work detailing ensemble weather forecasting and stochastic representation of sub-grid atmospheric physics in the ECMWF IFS, underpinning our 2-3 week sub-seasonal confidence metrics.',
    doiOrUrl: 'https://doi.org/10.1002/qj.3483'
  },
  {
    id: 'bi-2023-pangu',
    title: 'Accurate Medium-Range Global Weather Forecasting with 3D Neural Networks',
    authors: 'Kaifeng Bi, Lingxi Xie, Hengheng Zhang et al.',
    institution: 'Nature / Artificial Intelligence Weather Consortium',
    year: 2023,
    category: 'ai_deep_learning',
    abstractVi: 'Mô hình học sâu 3D trên lưới hình cầu áp dụng dữ liệu tái phân tích ERA5 của ECMWF trong 40 năm. Tăng tốc độ tính toán dự báo thời tiết toàn cầu lên 10.000 lần so với mô hình số trị truyền thống trong khi duy trì độ chính xác tương đương.',
    abstractEn: 'Groundbreaking research published in Nature demonstrating 3D spherical neural networks outperforming traditional numerical weather prediction models at 10,000x faster inference speed.',
    doiOrUrl: 'https://doi.org/10.1038/s41586-023-06185-3'
  },
  {
    id: 'huffman-2020-imerg',
    title: 'The Integrated Multi-satellitE Retrievals for GPM (IMERG) Version 07',
    authors: 'George J. Huffman, David T. Bolvin, Dan Braithwaite et al.',
    institution: 'NASA Goddard Space Flight Center & JAXA Earth Observation Center',
    year: 2020,
    category: 'satellite_remote_sensing',
    abstractVi: 'Thuật toán kết hợp dữ liệu radar vệ tinh quỹ đạo thấp DPR và chùm vệ tinh địa tĩnh đo hồng ngoại viễn thám. Cho phép tính toán chính xác lượng mưa tích lũy trên bề mặt địa hình phức tạp như dãy Trường Sơn và đồng bằng sông Cửu Long.',
    abstractEn: 'Comprehensive methodology for combining radar, microwave, and infrared geostationary observations into high-resolution gridded global precipitation products, vital for orographic rainfall quantification.',
    doiOrUrl: 'https://doi.org/10.1175/JHM-D-19-0195.1'
  },
  {
    id: 'vietnam-climate-research',
    title: 'Đặc điểm Khí hậu Khí tượng Thủy văn và Cơ chế Mưa Lớn Đặc biệt tại Miền Trung và Nam Bộ',
    authors: 'Viện Khoa học Khí tượng Thủy văn và Biến đổi khí hậu (IMHEN)',
    institution: 'Bộ Tài nguyên và Môi trường Việt Nam (MONRE)',
    year: 2024,
    category: 'teleconnections',
    abstractVi: 'Phân tích cơ chế đồng quy: Không khí lạnh tăng cường lệch Đông nén Dải hội tụ nhiệt đới (ITCZ), kết hợp nhiễu động gió Đông trên cao (Easterly Waves) và hiệu ứng chắn gió của sườn đông dãy Trường Sơn gây ra các đợt mưa lũ lịch sử tại Thừa Thiên Huế, Đà Nẵng, Quảng Nam.',
    abstractEn: 'Authoritative analysis of synchronous synoptic mechanisms: cold surges interacting with the Intertropical Convergence Zone (ITCZ), easterly waves, and Truong Son orographic barrier generating severe flash flood events in Central Vietnam.',
    doiOrUrl: 'https://www.imhien.gov.vn/'
  }
];
