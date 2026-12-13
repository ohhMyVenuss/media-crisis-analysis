export const DEMO_SUMMARY = {
  total_articles: 866,
  articles_last_hour: 48,
  pending_count: 0,
  dlq_count: 0,
  crisis_count: 19,
  urban_alert_count: 11,
  brand_alert_count: 8,
  sentiment_breakdown: {
    negative: 27.4,
    neutral: 53.8,
    positive: 18.8,
  },
  avg_local_latency_sec: 19.8,
  avg_cloud_latency_sec: 2.4,
  last_updated: '2026-12-10T17:10:00+07:00',
};

export const DEMO_TREND_SERIES = [
  { time: '08:00', total: 42, crisis: 2, urban: 3, positive: 11 },
  { time: '09:00', total: 65, crisis: 3, urban: 4, positive: 14 },
  { time: '10:00', total: 78, crisis: 2, urban: 2, positive: 19 },
  { time: '11:00', total: 91, crisis: 5, urban: 6, positive: 18 },
  { time: '12:00', total: 54, crisis: 1, urban: 2, positive: 13 },
  { time: '13:00', total: 68, crisis: 3, urban: 3, positive: 16 },
  { time: '14:00', total: 84, crisis: 4, urban: 5, positive: 17 },
  { time: '15:00', total: 73, crisis: 2, urban: 3, positive: 15 },
  { time: '16:00', total: 96, crisis: 5, urban: 6, positive: 20 },
  { time: '17:00', total: 61, crisis: 3, urban: 4, positive: 14 },
];

export const DEMO_LOCATION_STATS = [
  { name: 'TP.HCM', count: 14 },
  { name: 'Hà Nội', count: 11 },
  { name: 'Đồng Nai', count: 8 },
  { name: 'Ninh Bình', count: 5 },
  { name: 'Bình Dương', count: 4 },
];

export const DEMO_HEALTH = {
  overall: 'healthy',
  nodes: [
    {
      id: 'node1',
      hostname: 'node1-collector',
      role: 'Thu thập RSS (Cron */5 + SQLite)',
      ip: '100.101.245.105',
      status: 'online',
      latency_ms: 12,
    },
    {
      id: 'node2',
      hostname: 'node2-storage',
      role: 'PostgreSQL 16 + Redis DLQ + NFS',
      ip: '100.90.69.12',
      status: 'online',
      latency_ms: 8,
    },
    {
      id: 'node3',
      hostname: 'node3-ai',
      role: 'Ollama (crisis-analyzer) + Gemini API',
      ip: '100.73.254.63',
      status: 'online',
      latency_ms: 15,
    },
    {
      id: 'node4',
      hostname: 'node4-gateway',
      role: 'Nginx + FastAPI Docker + Telegram/ntfy',
      ip: '100.91.179.105',
      status: 'online',
      latency_ms: 5,
    },
    {
      id: 'node5',
      hostname: 'node5-monitor',
      role: 'Prometheus + Grafana + Loki + Kali Audit',
      ip: '100.109.49.81',
      status: 'online',
      latency_ms: 11,
    },
  ],
};

export const DEMO_ARTICLES = [
  {
    id: 412,
    source_name: 'Tuổi Trẻ Online',
    title: 'Hơn 50 công nhân nhập viện nghi ngộ độc thực phẩm sau bữa trưa tại khu công nghiệp',
    summary:
      'Chiều nay, trung tâm y tế tiếp nhận hàng loạt công nhân có triệu chứng đau bụng, buồn nôn nghi liên quan suất ăn công nghiệp cung cấp bởi doanh nghiệp đối tác.',
    url: 'https://tuoitre.vn',
    collected_at: '2026-12-10T16:45:00+07:00',
    status: 'PROCESSED',
    category: 'Y tế',
    sentiment: 'Tiêu cực',
    crisis_score: 9,
    incident_type: 'Y tế - Ngộ độc',
    location: 'Đồng Nai',
    target_entity: 'Khu công nghiệp Amata / Suất ăn công nghiệp',
    brand_relevance: 9,
    alert_channel: 'BOTH',
    workflow_status: 'OPEN',
    handled_by: null,
    ai_model_used: 'crisis-analyzer',
    ai_latency_sec: 18.4,
    cloud_verified: true,
    cloud_latency_sec: 2.1,
    risk_summary:
      'Nguy cơ mất an toàn vệ sinh thực phẩm quy mô lớn gây ảnh hưởng sức khỏe tập thể và uy tín chuỗi cung ứng suất ăn.',
    recommendation:
      'Phối hợp y tế địa phương lấy mẫu kiểm nghiệm, tạm ngưng lô thực phẩm liên quan và phát thông cáo minh bạch trong 2 giờ.',
    cloud_press_draft: `# BÁO CÁO KHỦNG HOẢNG & DỰ THẢO PHẢN HỒI (ARTICLE #412)

- **Thẩm định chéo (Gemini API):** Xác nhận mức độ nghiêm trọng **9/10** — Sự cố y tế tập thể có khả năng lan truyền mạnh trên mạng xã hội.
- **Kênh kích hoạt:** \`BOTH\` (Radar Đô thị Đồng Nai + Giám sát Khủng hoảng PR).

---

## Dự thảo Thông cáo Phản hồi Nhanh (Press Response Draft)

### Tiêu đề: Thông tin chính thức về việc phối hợp chăm sóc y tế cho người lao động tại khu công nghiệp

**Thông điệp chính thức:**
Ngay khi ghi nhận các trường hợp công nhân có biểu hiện rối loạn tiêu hóa sau ca ăn trưa, Ban Quản lý và đơn vị liên quan đã khẩn trương đưa toàn bộ người lao động tới cơ sở y tế gần nhất để theo dõi, đồng thời niêm phong toàn bộ mẫu lưu thực phẩm để cơ quan chức năng kiểm nghiệm độc lập. Sức khỏe và sự an toàn của người lao động là ưu tiên tuyệt đối của chúng tôi.

### 3 bước hành động khẩn cấp trong 2 giờ tới:
1. **Y tế & Hỗ trợ trực tiếp:** Cử đại diện túc trực tại bệnh viện, chi trả toàn bộ viện phí ban đầu và cập nhật tình hình từng ca bệnh mỗi 60 phút.
2. **Minh bạch nguồn cung:** Tạm đình chỉ dây chuyền bếp ăn liên quan để phục vụ điều tra và công bố công khai kết quả xét nghiệm khi có kết luận từ Chi cục An toàn Vệ sinh Thực phẩm.
3. **Đầu mối phát ngôn thống nhất:** Thiết lập đường dây nóng nội bộ cho gia đình công nhân và chỉ định 01 người phát ngôn chính thức làm việc với báo chí.`,
  },
  {
    id: 409,
    source_name: 'VnExpress',
    title: 'Cháy nhà thờ hơn 100 năm tuổi ở Ninh Bình, khói bốc cao hàng chục mét',
    summary:
      'Ngọn lửa bùng phát mạnh tại khu vực mái gỗ nhà thờ cổ ở Ninh Bình khiến người dân xung quanh phải hỗ trợ di dời tài sản, lực lượng PCCC điều nhiều xe chuyên dụng tiếp cận.',
    url: 'https://vnexpress.net',
    collected_at: '2026-12-10T16:12:00+07:00',
    status: 'PROCESSED',
    category: 'Xã hội',
    sentiment: 'Tiêu cực',
    crisis_score: 9,
    incident_type: 'Cháy nổ',
    location: 'Ninh Bình',
    target_entity: 'Công trình di tích địa phương',
    brand_relevance: 2,
    alert_channel: 'URBAN_SAFETY',
    workflow_status: 'ACK',
    handled_by: 'analyst_01',
    ai_model_used: 'crisis-analyzer',
    ai_latency_sec: 21.1,
    cloud_verified: false,
    cloud_latency_sec: 0,
    risk_summary: 'Cháy lớn công trình lâu đời gây nguy hiểm khu dân cư lân cận và ách tắc giao thông quanh hiện trường.',
    recommendation: 'Cảnh báo người dân tránh tuyến đường xung quanh hiện trường để nhường đường cho xe chữa cháy.',
    cloud_press_draft: null,
  },
  {
    id: 405,
    source_name: 'VnExpress',
    title: 'Ôtô con và xe tải va chạm mạnh tại ngã tư, ùn tắc kéo dài trên Quốc lộ 51',
    summary:
      'Vụ va chạm giữa xe tải và ôtô con tại nút giao trên Quốc lộ 51 đoạn qua Đồng Nai khiến làn xe hướng về TP.HCM ùn ứ hơn 3 km vào giờ cao điểm.',
    url: 'https://vnexpress.net',
    collected_at: '2026-12-10T15:40:00+07:00',
    status: 'PROCESSED',
    category: 'Giao thông',
    sentiment: 'Tiêu cực',
    crisis_score: 7,
    incident_type: 'Giao thông',
    location: 'Đồng Nai - QL51',
    target_entity: null,
    brand_relevance: 1,
    alert_channel: 'URBAN_SAFETY',
    workflow_status: 'OPEN',
    handled_by: null,
    ai_model_used: 'crisis-analyzer',
    ai_latency_sec: 16.5,
    cloud_verified: false,
    cloud_latency_sec: 0,
    risk_summary: 'Ùn tắc nghiêm trọng trên tuyến vận tải huyết mạch Quốc lộ 51 hướng TP.HCM.',
    recommendation: 'Điều hướng xe tải và người dân di chuyển theo tuyến tránh trong 2 giờ tới.',
    cloud_press_draft: null,
  },
  {
    id: 398,
    source_name: 'Thanh Niên',
    title: 'Lan truyền tin đồn sai sự thật về lỗi bảo mật ứng dụng ngân hàng số gây hoang mang người dùng',
    summary:
      'Một số tài khoản mạng xã hội chia sẻ ảnh chụp màn hình cắt ghép cho rằng hệ thống ngân hàng bị rò rỉ dữ liệu khách hàng khiến lượng lớn người gọi tổng đài xác minh.',
    url: 'https://thanhnien.vn',
    collected_at: '2026-12-10T14:55:00+07:00',
    status: 'PROCESSED',
    category: 'Công nghệ',
    sentiment: 'Tiêu cực',
    crisis_score: 8,
    incident_type: 'Thương hiệu - Tổ chức',
    location: 'TP.HCM',
    target_entity: 'Ngân hàng số / Hệ thống thanh toán',
    brand_relevance: 8,
    alert_channel: 'BRAND_PR',
    workflow_status: 'OPEN',
    handled_by: null,
    ai_model_used: 'crisis-analyzer',
    ai_latency_sec: 19.2,
    cloud_verified: true,
    cloud_latency_sec: 2.5,
    risk_summary: 'Tin đồn thất thiệt về an toàn dữ liệu có thể kích hoạt làn sóng rút tiền hoặc mất niềm tin khách hàng.',
    recommendation: 'Phát hành ngay thông báo đính chính kỹ thuật trên ứng dụng và fanpage chính thức.',
    cloud_press_draft: `# BÁO CÁO KHỦNG HOẢNG & DỰ THẢO PHẢN HỒI (ARTICLE #398)

- **Thẩm định chéo (Gemini API):** Xác nhận mức độ nghiêm trọng **8/10** — Rủi ro lan truyền tin giả ảnh hưởng trực tiếp niềm tin khách hàng tài chính.

---

## Dự thảo Thông cáo Đính chính An toàn Hệ thống

**Thông điệp chính thức:**
Hệ thống ngân hàng số vẫn đang vận hành an toàn, ổn định và được bảo vệ nhiều lớp theo chuẩn bảo mật quốc tế. Các hình ảnh lan truyền trên mạng xã hội là thông tin cắt ghép không đúng sự thật; toàn bộ dữ liệu và tài sản của khách hàng hoàn toàn an toàn.

### Hành động đề xuất:
1. Gửi thông báo In-App và SMS/Zalo chính thức trấn an khách hàng trong 30 phút.
2. Lưu trữ bằng chứng các nguồn phát tán tin giả để phối hợp cơ quan chức năng xử lý.
3. Tăng cường trực tổng đài hỗ trợ giải đáp 24/7.`,
  },
  {
    id: 392,
    source_name: 'Tuổi Trẻ Online',
    title: 'Triều cường kết hợp mưa lớn gây ngập sâu nhiều tuyến đường khu vực quận 7 và Bình Thạnh',
    summary:
      'Nước dâng nhanh vào cuối buổi chiều khiến nhiều đoạn đường Huỳnh Tấn Phát, Nguyễn Hữu Cảnh ngập 30-45cm, xe máy chết máy hàng loạt.',
    url: 'https://tuoitre.vn',
    collected_at: '2026-12-10T14:15:00+07:00',
    status: 'PROCESSED',
    category: 'Xã hội',
    sentiment: 'Tiêu cực',
    crisis_score: 6,
    incident_type: 'Ngập lụt',
    location: 'TP.HCM',
    target_entity: 'Quận 7, Bình Thạnh',
    brand_relevance: 0,
    alert_channel: 'URBAN_SAFETY',
    workflow_status: 'OPEN',
    handled_by: null,
    ai_model_used: 'crisis-analyzer',
    ai_latency_sec: 15.8,
    cloud_verified: false,
    cloud_latency_sec: 0,
    risk_summary: 'Ngập cục bộ giờ tan tầm gây kẹt xe và nguy hiểm cho xe hai bánh.',
    recommendation: 'Cảnh báo người đi làm tránh tuyến Huỳnh Tấn Phát và Nguyễn Hữu Cảnh khung 16h30–19h.',
    cloud_press_draft: null,
  },
  {
    id: 388,
    source_name: 'VnExpress',
    title: 'Hội nghị khoa học APAAACI 2026 khai mạc tại Việt Nam với hơn 1.000 chuyên gia y tế',
    summary:
      'Sự kiện quy tụ các chuyên gia dị ứng - miễn dịch lâm sàng chia sẻ nghiên cứu mới và hợp tác đào tạo nhân lực y tế chất lượng cao.',
    url: 'https://vnexpress.net',
    collected_at: '2026-12-10T13:30:00+07:00',
    status: 'PROCESSED',
    category: 'Y tế',
    sentiment: 'Tích cực',
    crisis_score: 2,
    incident_type: 'Khác',
    location: 'Hà Nội',
    target_entity: 'Hội nghị APAAACI 2026',
    brand_relevance: 1,
    alert_channel: 'NONE',
    workflow_status: 'FALSE_POSITIVE',
    handled_by: 'admin',
    ai_model_used: 'crisis-analyzer',
    ai_latency_sec: 17.3,
    cloud_verified: false,
    cloud_latency_sec: 0,
    risk_summary: 'Sự kiện học thuật quốc tế tích cực, không có rủi ro truyền thông.',
    recommendation: 'Lưu trữ làm dữ liệu thống kê xu hướng ngành Y tế.',
    cloud_press_draft: null,
  },
  {
    id: 381,
    source_name: 'Dân Trí',
    title: 'Lắp đặt hệ thống tường chống ồn dài 6,2 km dọc đường trên cao Quốc lộ 51',
    summary:
      'Dự án nhằm giảm thiểu tiếng ồn và ánh sáng phương tiện vào ban đêm, cải thiện môi trường sống cho hàng nghìn hộ dân ven tuyến.',
    url: 'https://dantri.com.vn',
    collected_at: '2026-12-10T12:10:00+07:00',
    status: 'PROCESSED',
    category: 'Giao thông',
    sentiment: 'Tích cực',
    crisis_score: 2,
    incident_type: 'Khác',
    location: 'Đồng Nai',
    target_entity: null,
    brand_relevance: 0,
    alert_channel: 'NONE',
    workflow_status: 'RESOLVED',
    handled_by: 'analyst_01',
    ai_model_used: 'crisis-analyzer',
    ai_latency_sec: 16.0,
    cloud_verified: false,
    cloud_latency_sec: 0,
    risk_summary: 'Tin hạ tầng dân sinh tích cực, không có nguy cơ khủng hoảng.',
    recommendation: 'Không cần hành động ứng phó.',
    cloud_press_draft: null,
  },
];

export const DEMO_SOURCES = [
  { id: 1, name: 'VnExpress - Tin mới nhất', rss_url: 'https://vnexpress.net/rss/tin-moi-nhat.rss', category_hint: 'Tổng hợp', is_active: true },
  { id: 2, name: 'Tuổi Trẻ - Thời sự', rss_url: 'https://tuoitre.vn/rss/thoi-su.rss', category_hint: 'Xã hội', is_active: true },
  { id: 3, name: 'Thanh Niên - Sức khỏe', rss_url: 'https://thanhnien.vn/rss/suc-khoe.rss', category_hint: 'Y tế', is_active: true },
  { id: 4, name: 'Dân Trí - Giao thông', rss_url: 'https://dantri.com.vn/rss/xa-hoi/giao-thong.rss', category_hint: 'Giao thông', is_active: true },
];

export const DEMO_KEYWORDS = [
  { id: 1, keyword: 'Vietjet', weight: 5, keyword_type: 'BRAND', is_active: true },
  { id: 2, keyword: 'Vietjet Air', weight: 5, keyword_type: 'BRAND', is_active: true },
  { id: 3, keyword: 'Vietnam Airlines', weight: 3, keyword_type: 'COMPETITOR', is_active: true },
  { id: 4, keyword: 'Bamboo Airways', weight: 3, keyword_type: 'COMPETITOR', is_active: true },
  { id: 5, keyword: 'chậm chuyến', weight: 4, keyword_type: 'INDUSTRY_RISK', is_active: true },
  { id: 6, keyword: 'sự cố kỹ thuật', weight: 5, keyword_type: 'INDUSTRY_RISK', is_active: true },
  { id: 7, keyword: 'Tân Sơn Nhất', weight: 3, keyword_type: 'AREA', is_active: true },
  { id: 8, keyword: 'TP.HCM', weight: 3, keyword_type: 'AREA', is_active: true },
];

export const DEMO_SETTINGS = {
  crisis_alert_threshold: '7',
  cloud_verify_threshold: '8',
  collector_interval_min: '5',
};

export const DEMO_USERS = [
  { id: 1, username: 'admin', role: 'admin', created_at: '2026-11-23T08:00:00+07:00' },
  { id: 2, username: 'analyst_01', role: 'analyst', created_at: '2026-12-10T10:00:00+07:00' },
  { id: 3, username: 'pr_vietjet', role: 'analyst', created_at: '2026-12-13T05:50:00+07:00' },
];
