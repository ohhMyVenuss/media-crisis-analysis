export const QUICK_PROVINCES = [
  'Toàn quốc',
  'Hà Nội',
  'TP.HCM',
  'Đà Nẵng',
  'Hải Phòng',
  'Đồng Nai',
] as const;

export const PROVINCES_63 = [
  'Hà Nội',
  'TP.HCM',
  'Đà Nẵng',
  'Hải Phòng',
  'Cần Thơ',
  'An Giang',
  'Bà Rịa - Vũng Tàu',
  'Bắc Giang',
  'Bắc Kạn',
  'Bạc Liêu',
  'Bắc Ninh',
  'Bến Tre',
  'Bình Định',
  'Bình Dương',
  'Bình Phước',
  'Bình Thuận',
  'Cà Mau',
  'Cao Bằng',
  'Đắk Lắk',
  'Đắk Nông',
  'Điện Biên',
  'Đồng Nai',
  'Đồng Tháp',
  'Gia Lai',
  'Hà Giang',
  'Hà Nam',
  'Hà Tĩnh',
  'Hải Dương',
  'Hậu Giang',
  'Hòa Bình',
  'Hưng Yên',
  'Khánh Hòa',
  'Kiên Giang',
  'Kon Tum',
  'Lai Châu',
  'Lâm Đồng',
  'Lạng Sơn',
  'Lào Cai',
  'Long An',
  'Nam Định',
  'Nghệ An',
  'Ninh Bình',
  'Ninh Thuận',
  'Phú Thọ',
  'Phú Yên',
  'Quảng Bình',
  'Quảng Nam',
  'Quảng Ngãi',
  'Quảng Ninh',
  'Quảng Trị',
  'Sóc Trăng',
  'Sơn La',
  'Tây Ninh',
  'Thái Bình',
  'Thái Nguyên',
  'Thanh Hóa',
  'Thừa Thiên Huế',
  'Tiền Giang',
  'Trà Vinh',
  'Tuyên Quang',
  'Vĩnh Long',
  'Vĩnh Phúc',
  'Yên Bái',
] as const;

export const CITIZEN_CATEGORY_TABS = [
  'Tất cả',
  'Xã hội',
  'Kinh tế',
  'Đô thị & Giao thông',
  'Pháp luật',
  'Giải trí',
] as const;

export type CitizenCategoryTab = (typeof CITIZEN_CATEGORY_TABS)[number];

export interface CitizenArticle {
  id: number | string;
  title: string;
  summary: string;
  source_name: string;
  url: string;
  collected_at?: string;
  category?: string;
  incident_type?: string;
  location?: string;
  crisis_score?: number;
  alert_channel?: string;
  risk_summary?: string;
  recommendation?: string;
  target_entity?: string;
  workflow_status?: string;
  cloud_verified?: boolean;
  cloud_press_draft?: string | null;
}

const PROVINCE_ALIASES: Record<string, string[]> = {
  'TP.HCM': ['tp.hcm', 'tphcm', 'hồ chí minh', 'sài gòn', 'quận 7', 'bình thạnh', 'thủ đức'],
  'Hà Nội': ['hà nội', 'hn', 'hoàn kiếm', 'cầu giấy', 'đống đa', 'hà đông'],
  'Đà Nẵng': ['đà nẵng', 'sơn trà', 'hải châu', 'liên chiểu'],
  'Hải Phòng': ['hải phòng', 'đồ sơn', 'lê chân'],
  'Đồng Nai': ['đồng nai', 'biên hòa', 'long thành', 'ql51', 'quốc lộ 51', 'amata'],
  'Bà Rịa - Vũng Tàu': ['bà rịa', 'vũng tàu', 'phú mỹ'],
  'Thừa Thiên Huế': ['huế', 'thừa thiên huế'],
};

/**
 * Chuẩn hóa tên lĩnh vực của bài báo về 1 trong 5 nhóm hiển thị cho người dân.
 */
export function resolveCitizenCategory(article: CitizenArticle): Exclude<CitizenCategoryTab, 'Tất cả'> {
  const cat = (article.category || '').toLowerCase();
  const inc = (article.incident_type || '').toLowerCase();
  const title = (article.title || '').toLowerCase();

  if (
    cat.includes('giải trí') ||
    cat.includes('văn hóa') ||
    cat.includes('âm nhạc') ||
    cat.includes('đời sống') ||
    cat.includes('du lịch') ||
    cat.includes('thể thao')
  ) {
    return 'Giải trí';
  }

  if (
    cat.includes('pháp luật') ||
    cat.includes('an ninh') ||
    inc.includes('an ninh') ||
    inc.includes('lừa đảo') ||
    title.includes('khởi tố') ||
    title.includes('lừa đảo') ||
    title.includes('bắt giữ')
  ) {
    return 'Pháp luật';
  }

  if (
    cat.includes('kinh tế') ||
    cat.includes('tài chính') ||
    cat.includes('thị trường') ||
    cat.includes('doanh nghiệp') ||
    cat.includes('công nghệ') ||
    inc.includes('thương hiệu')
  ) {
    return 'Kinh tế';
  }

  if (
    cat.includes('giao thông') ||
    cat.includes('đô thị') ||
    inc.includes('giao thông') ||
    inc.includes('cháy nổ') ||
    inc.includes('ngập lụt') ||
    title.includes('quốc lộ') ||
    title.includes('ùn tắc') ||
    title.includes('triều cường') ||
    title.includes('cháy')
  ) {
    return 'Đô thị & Giao thông';
  }

  return 'Xã hội';
}

/**
 * Chỉ gắn badge điểm rủi ro đối với tin thuộc nhóm biến động/sự cố thực tế (>= 7.5/10),
 * tránh gắn nhầm nhãn cảnh báo cho tin đời sống/giải trí nhẹ nhàng.
 */
export function shouldShowRiskBadge(article: CitizenArticle): boolean {
  const score = Number(article.crisis_score || 0);
  if (score < 7.5) return false;

  const citizenCat = resolveCitizenCategory(article);
  if (citizenCat === 'Giải trí') return false;

  const inc = (article.incident_type || '').toLowerCase();
  const isUrbanOrImpact =
    citizenCat === 'Đô thị & Giao thông' ||
    citizenCat === 'Pháp luật' ||
    citizenCat === 'Kinh tế' ||
    inc.includes('cháy') ||
    inc.includes('giao thông') ||
    inc.includes('ngập') ||
    inc.includes('ngộ độc') ||
    inc.includes('an ninh') ||
    inc.includes('thương hiệu');

  return isUrbanOrImpact;
}

/**
 * Kiểm tra bài báo có khớp địa phương người dùng đang chọn hay không.
 */
export function matchesProvince(article: CitizenArticle, province: string): boolean {
  if (!province || province === 'Toàn quốc') return true;
  const hay = `${article.location || ''} ${article.title || ''} ${article.summary || ''}`.toLowerCase();
  const aliases = PROVINCE_ALIASES[province] || [province.toLowerCase()];
  return aliases.some((alias) => hay.includes(alias));
}

/**
 * Định dạng thời gian tương đối súc tích cho người đọc.
 */
export function formatRelativeTime(isoString?: string): string {
  if (!isoString) return 'Mới cập nhật';
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return 'Mới cập nhật';

  const diffMin = Math.max(1, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays <= 7) return `${diffDays} ngày trước`;

  return new Date(ts).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Định dạng địa bàn gọn gàng để hiển thị trên thẻ và modal.
 */
export function formatDisplayLocation(location?: string): string {
  if (!location || location === 'Không rõ') return 'Toàn quốc';
  return location;
}

/**
 * Chuyển hóa nội dung gợi ý theo văn phong gần gũi, hữu ích với người dân.
 */
export function getCitizenAdviceText(article: CitizenArticle): string {
  const rec = (article.recommendation || '').trim();
  if (rec) return rec;

  const citizenCat = resolveCitizenCategory(article);
  if (citizenCat === 'Đô thị & Giao thông') {
    return 'Người dân di chuyển qua khu vực này nên theo dõi bản đồ giao thông, chọn lộ trình thay thế và dành thêm thời gian dự phòng.';
  }
  if (citizenCat === 'Pháp luật') {
    return 'Cảnh giác trước các đường link hoặc cuộc gọi lạ liên quan đến sự việc; chỉ kiểm chứng thông tin qua cơ quan chức năng chính thống.';
  }
  if (citizenCat === 'Kinh tế') {
    return 'Theo dõi thông báo chính thức từ doanh nghiệp và cơ quan quản lý trước khi thực hiện các giao dịch hoặc quyết định tài chính liên quan.';
  }
  return 'Tiếp tục theo dõi các bản tin cập nhật tiếp theo để nắm bắt thông tin chính xác và chủ động sắp xếp sinh hoạt phù hợp.';
}

/**
 * Dữ liệu bổ sung chỉ dùng khi hệ thống ở chế độ dự phòng (demo offline)
 * nhằm đảm bảo mọi nhóm chủ đề người dân quan tâm đều có nội dung minh họa thực tế.
 */
export const CITIZEN_EXTRA_DEMO_ARTICLES: CitizenArticle[] = [
  {
    id: 901,
    source_name: 'VnExpress',
    title: 'Đà Nẵng phân luồng giao thông khu vực cầu Rồng phục vụ lễ hội ánh sáng cuối tuần',
    summary:
      'Sở Giao thông Vận tải Đà Nẵng thông báo hạn chế một số phương tiện qua trục đường Bạch Đằng và Trần Hưng Đạo từ 18h00 đến 22h30 các tối cuối tuần.',
    url: 'https://vnexpress.net',
    collected_at: '2026-12-12T06:40:00+07:00',
    category: 'Đô thị',
    incident_type: 'Giao thông',
    location: 'Đà Nẵng',
    crisis_score: 7.6,
    alert_channel: 'URBAN_SAFETY',
    risk_summary:
      'Lưu lượng người dân và du khách tập trung đông quanh khu vực trung tâm có thể gây ùn ứ cục bộ vào khung giờ cao điểm buổi tối.',
    recommendation:
      'Người dân và du khách nên gửi xe tại các bãi đỗ vành đai ngoài khu vực cấm đường hoặc ưu tiên phương tiện công cộng khi tham dự lễ hội.',
  },
  {
    id: 902,
    source_name: 'Tuổi Trẻ Online',
    title: 'Cảnh báo thủ đoạn giả danh nhân viên điện lực gọi điện yêu cầu cài ứng dụng lạ ở Hà Nội',
    summary:
      'Công an TP Hà Nội ghi nhận nhiều phản ánh về các cuộc gọi mạo danh đơn vị cung cấp điện, gửi đường link cài đặt phần mềm nhằm chiếm quyền kiểm soát điện thoại.',
    url: 'https://tuoitre.vn',
    collected_at: '2026-12-12T06:15:00+07:00',
    category: 'Pháp luật',
    incident_type: 'An ninh - Lừa đảo',
    location: 'Hà Nội',
    crisis_score: 8.6,
    alert_channel: 'URBAN_SAFETY',
    risk_summary:
      'Nguy cơ mất an toàn tài khoản ngân hàng và dữ liệu cá nhân nếu người dân làm theo hướng dẫn cài tệp tin ngoài kho ứng dụng chính thức.',
    recommendation:
      'Tuyệt đối không bấm vào đường link lạ, không cung cấp mã OTP và chỉ thanh toán tiền điện qua các kênh chính thống của ngân hàng hoặc EVN.',
  },
  {
    id: 903,
    source_name: 'CafeF',
    title: 'Giá vàng miếng và tỷ giá có nhịp điều chỉnh nhẹ trong phiên giao dịch sáng cuối tuần',
    summary:
      'Thị trường vàng trong nước ghi nhận biên độ chênh lệch mua - bán thu hẹp nhẹ khi nguồn cung tại các hệ thống kinh doanh lớn ổn định trở lại.',
    url: 'https://cafef.vn',
    collected_at: '2026-12-12T05:50:00+07:00',
    category: 'Kinh tế',
    incident_type: 'Khác',
    location: 'Toàn quốc',
    crisis_score: 5.2,
    alert_channel: 'NONE',
    risk_summary:
      'Biến động giá trong biên độ hẹp, mang tính điều chỉnh kỹ thuật theo diễn biến thị trường quốc tế.',
    recommendation:
      'Người dân có nhu cầu giao dịch nên theo dõi chênh lệch mua - bán niêm yết tại các đơn vị được cấp phép để tránh rủi ro ngắn hạn.',
  },
  {
    id: 904,
    source_name: 'Thanh Niên',
    title: 'Không gian âm nhạc cộng đồng miễn phí thu hút hàng nghìn bạn trẻ tại phố đi bộ',
    summary:
      'Chuỗi biểu diễn nhạc acoustic cuối tuần kết hợp triển lãm nhiếp ảnh đô thị tạo điểm hẹn văn hóa nhẹ nhàng cho người dân thành phố.',
    url: 'https://thanhnien.vn',
    collected_at: '2026-12-12T05:20:00+07:00',
    category: 'Giải trí',
    incident_type: 'Khác',
    location: 'TP.HCM',
    crisis_score: 1.5,
    alert_channel: 'NONE',
    risk_summary:
      'Hoạt động văn hóa giải trí lành mạnh, góp phần làm phong phú đời sống tinh thần người dân dịp cuối tuần.',
    recommendation:
      'Khán giả tham dự nên có mặt sớm trước 19h để chọn vị trí thuận lợi và giữ gìn vệ sinh chung tại khu vực phố đi bộ.',
  },
  {
    id: 905,
    source_name: 'VietnamNet',
    title: 'Hải Phòng mở rộng tuyến xe buýt điện kết nối trung tâm thành phố với khu du lịch Đồ Sơn',
    summary:
      'Tuyến buýt điện mới vận hành với tần suất 15 phút/chuyến giúp người dân và du khách di chuyển thuận tiện, giảm tải phương tiện cá nhân.',
    url: 'https://vietnamnet.vn',
    collected_at: '2026-12-12T04:45:00+07:00',
    category: 'Đô thị',
    incident_type: 'Giao thông',
    location: 'Hải Phòng',
    crisis_score: 2.8,
    alert_channel: 'NONE',
    risk_summary:
      'Tín hiệu tích cực giúp cải thiện kết nối giao thông công cộng và giảm ùn tắc tuyến ven biển dịp cuối tuần.',
    recommendation:
      'Người dân có thể tra cứu lộ trình các điểm dừng mới trên ứng dụng giao thông công cộng của thành phố để sử dụng thuận tiện.',
  },
  {
    id: 906,
    source_name: 'Dân Trí',
    title: 'Triển lãm phim tài liệu và nghệ thuật thị giác mở cửa tự do đón khách tham quan',
    summary:
      'Hơn 40 tác phẩm nhiếp ảnh và phim ngắn về ký ức đô thị Việt Nam được giới thiệu tới công chúng trong không gian mở suốt hai tuần.',
    url: 'https://dantri.com.vn',
    collected_at: '2026-12-11T22:10:00+07:00',
    category: 'Giải trí',
    incident_type: 'Khác',
    location: 'Hà Nội',
    crisis_score: 1.2,
    alert_channel: 'NONE',
    risk_summary:
      'Sự kiện văn hóa cộng đồng mở cửa tự do, phù hợp cho gia đình và sinh viên tham quan cuối tuần.',
    recommendation:
      'Bạn có thể đăng ký khung giờ tham quan trực tuyến để được hướng dẫn viên thuyết minh chi tiết về các tác phẩm.',
  },
];
