export const PR_DAILY_BRIEFS = [
  {
    filename: 'daily_brief_20261212.md',
    dateLabel: '12/12/2026',
    summary:
      'Ghi nhận 48 tin mới trong 24h; nổi bật 2 cụm khẩn cấp (ngộ độc KCN Đồng Nai 9.1đ, tin đồn bảo mật ngân hàng số 8.6đ).',
    content: `# BẢN TIN TỔNG HỢP ĐIỀU HÀNH TRUYỀN THÔNG (12/12/2026 · 07:30)

## 1. Toàn cảnh Truyền thông 24 giờ qua
- **Tổng lượng tin đã xử lý:** 48 bản tin từ 15 tòa soạn báo chí chính thống.
- **Phân bổ sắc thái:** 27.4% Tiêu cực · 53.8% Trung lập · 18.8% Tích cực.
- **Số cụm sự vụ cần lưu ý:** 06 cụm sự vụ (trong đó 03 cụm đạt ngưỡng khẩn cấp ≥ 8.0/10 đã qua thẩm định chéo Gemini API).

## 2. Điểm nóng Thương hiệu & Ngành (PR Priority)
1. **[9.1/10 · 4 đầu báo] Nghi vấn ngộ độc thực phẩm tại KCN Đồng Nai:** Tốc độ lan truyền nhanh trong 3 giờ qua; đã có sẵn Dự thảo Thông cáo phản hồi tại \`crisis_article_412.md\`.
2. **[8.6/10 · 3 đầu báo] Tin đồn rò rỉ dữ liệu ứng dụng ngân hàng số:** Mức độ ảnh hưởng niềm tin người dùng cao, khuyến nghị phát thông báo đính chính chính thức trong 30 phút.
3. **[8.2/10 · 3 đầu báo] Đối thủ thu hồi lô sản phẩm thực phẩm:** Đã tiếp nhận theo dõi (\`ACK\`), tận dụng cơ hội truyền thông minh bạch quy trình kiểm định nội bộ.

## 3. Điểm nóng An toàn Đô thị (Urban Radar)
- **Đồng Nai (QL51):** Ùn tắc kéo dài > 3km do va chạm giao thông giờ cao điểm.
- **TP.HCM (Q.7, Bình Thạnh):** Triều cường gây ngập cục bộ các tuyến trục chính.

## 4. Khuyến nghị Hành động Hôm nay
1. Ưu tiên xử lý 2 cụm \`OPEN\` mức ≥ 8.0 trước 09:00 sáng theo quy trình SLA.
2. Duyệt và phát hành thông cáo đính chính cho cụm tin đồn bảo mật ngân hàng số.
3. Rà soát và đánh dấu \`FALSE_POSITIVE\` với các tin hội nghị y khoa bị nhận nhầm từ khóa.`,
  },
  {
    filename: 'daily_brief_20261211.md',
    dateLabel: '11/12/2026',
    summary:
      'Ghi nhận 41 tin trong 24h; 01 sự cố cháy di tích Ninh Bình (8.4đ) và 01 cảnh báo ngập cục bộ TP.HCM.',
    content: `# BẢN TIN TỔNG HỢP ĐIỀU HÀNH TRUYỀN THÔNG (11/12/2026 · 07:30)

## 1. Toàn cảnh Truyền thông 24 giờ qua
- **Tổng lượng tin đã xử lý:** 41 bản tin.
- **Tỷ lệ xử lý SLA đúng hạn:** 92% hồ sơ được tiếp nhận trong vòng 20 phút.

## 2. Điểm nóng chính
- Sự cố cháy công trình lâu đời tại Ninh Bình thu hút sự chú ý lớn trên truyền thông địa phương.
- Chưa ghi nhận khủng hoảng trực tiếp nhắm vào thương hiệu lõi.`,
  },
  {
    filename: 'daily_brief_20261210.md',
    dateLabel: '10/12/2026',
    summary:
      'Ghi nhận 39 tin trong 24h; xu hướng truyền thông ổn định, 100% sự vụ được đóng đúng SLA.',
    content: `# BẢN TIN TỔNG HỢP ĐIỀU HÀNH TRUYỀN THÔNG (10/12/2026 · 07:30)

## 1. Toàn cảnh Truyền thông 24 giờ qua
- **Tổng lượng tin đã xử lý:** 39 bản tin.
- **Trạng thái hàng đợi:** 0 tin lỗi DLQ, toàn bộ hồ sơ đã được phân loại hoàn chỉnh.`,
  },
];

export const PR_DEFAULT_KEYWORDS = [
  { id: 101, keyword: 'Vietjet', keyword_type: 'BRAND', threshold: 7, weight: 5, is_active: true },
  { id: 102, keyword: 'Vietjet Air', keyword_type: 'BRAND', threshold: 7, weight: 5, is_active: true },
  { id: 103, keyword: 'Vietnam Airlines', keyword_type: 'COMPETITOR', threshold: 6, weight: 3, is_active: true },
  { id: 104, keyword: 'Bamboo Airways', keyword_type: 'COMPETITOR', threshold: 6, weight: 3, is_active: true },
  { id: 105, keyword: 'Vietravel Airlines', keyword_type: 'COMPETITOR', threshold: 6, weight: 3, is_active: true },
  { id: 106, keyword: 'chậm chuyến', keyword_type: 'INDUSTRY_RISK', threshold: 7, weight: 4, is_active: true },
  { id: 107, keyword: 'hủy chuyến', keyword_type: 'INDUSTRY_RISK', threshold: 7, weight: 4, is_active: true },
  { id: 108, keyword: 'sự cố kỹ thuật máy bay', keyword_type: 'INDUSTRY_RISK', threshold: 8, weight: 5, is_active: true },
  { id: 109, keyword: 'hãng hàng không', keyword_type: 'INDUSTRY_RISK', threshold: 6, weight: 4, is_active: true },
  { id: 110, keyword: 'sân bay Tân Sơn Nhất', keyword_type: 'AREA', threshold: 6, weight: 3, is_active: true },
  { id: 111, keyword: 'sân bay Nội Bài', keyword_type: 'AREA', threshold: 6, weight: 3, is_active: true },
];

export const PR_DEMO_CLUSTERS = [
  {
    id: 412,
    event_cluster_key: '20261212_y_te_ngo_doc_kcn_dong_nai',
    title: 'Hơn 50 công nhân nhập viện nghi ngộ độc thực phẩm sau bữa trưa tại KCN Đồng Nai',
    brand_relevance: 9.1,
    crisis_score: 9,
    entity_type: 'BRAND',
    matched_keyword: 'suất ăn công nghiệp',
    target_entity: 'Đơn vị cung cấp suất ăn KCN Amata',
    location: 'Đồng Nai',
    incident_type: 'Y tế - Ngộ độc',
    lead_source: 'Tuổi Trẻ Online',
    media_velocity: 4,
    collected_at: '2026-12-12T18:45:00+07:00',
    cloud_verified: true,
    workflow_status: 'OPEN',
    handled_by: null,
    handled_at: null,
    report_filename: 'crisis_article_412.md',
    ai_summary:
      'Cụm tin tức y tế tập thể đang lan tỏa nhanh trên 4 tòa soạn lớn trong 2 giờ qua. Nguy cơ ảnh hưởng trực tiếp tới uy tín vận hành bếp ăn và chuỗi cung ứng.',
    gemini_assessment:
      'Thẩm định chéo Gemini API xác nhận rủi ro thực tế mức 9.1/10 (không phải báo động giả). Cần phản hồi minh bạch nguồn mẫu kiểm nghiệm và công bố đầu mối hỗ trợ y tế ngay.',
    report_markdown: `# BÁO CÁO KHỦNG HOẢNG & DỰ THẢO PHẢN HỒI (CỤM #412)

- **Mã cụm:** \`20261212_y_te_ngo_doc_kcn_dong_nai\`
- **Mức độ thẩm định Gemini:** **9.1 / 10** · Tốc độ lan truyền: **4 đầu báo / 2 giờ**

---

## 1. Thông cáo Báo chí Dự kiến
Ngay sau khi ghi nhận một số công nhân có biểu hiện rối loạn tiêu hóa sau ca ăn trưa ngày 12/12, đơn vị đã phối hợp với Ban Quản lý Khu công nghiệp đưa toàn bộ người lao động đến cơ sở y tế theo dõi kịp thời và niêm phong toàn bộ mẫu lưu thực phẩm phục vụ kiểm nghiệm độc lập.

## 2. Thông điệp Cốt lõi (Key Messages)
- Sức khỏe và sự an toàn của người lao động là ưu tiên cao nhất.
- Minh bạch hoàn toàn kết quả xét nghiệm từ cơ quan chuyên môn.
- Tạm ngưng dây chuyền bếp liên quan để rà soát toàn diện quy trình an toàn vệ sinh thực phẩm.

## 3. Q&A Nội bộ cho Người phát ngôn
- **Hỏi:** Có phải do nguyên liệu đầu vào kém chất lượng không?
- **Đáp:** Hiện toàn bộ mẫu lưu đang được Chi cục An toàn Vệ sinh Thực phẩm kiểm nghiệm; chúng tôi sẽ công bố công khai ngay khi có kết luận chính thức.

## 4. Trích dẫn Bằng chứng Báo chí
- *Tuổi Trẻ Online (18:45):* "Trung tâm y tế tiếp nhận hàng loạt ca có triệu chứng đau bụng..."
- *VnExpress (19:02):* "Cơ quan chức năng niêm phong mẫu thức ăn lưu tại bếp ăn KCN..."`,
    articles_in_cluster: [
      { id: 412, source_name: 'Tuổi Trẻ Online', published_time: '18:45', title: 'Hơn 50 công nhân nhập viện nghi ngộ độc thực phẩm sau bữa trưa tại KCN', url: 'https://tuoitre.vn' },
      { id: 414, source_name: 'VnExpress', published_time: '19:02', title: 'Niêm phong mẫu thức ăn lưu sau vụ nghi ngộ độc tại Đồng Nai', url: 'https://vnexpress.net' },
      { id: 416, source_name: 'Thanh Niên', published_time: '19:18', title: 'Sở Y tế Đồng Nai vào cuộc điều tra nguyên nhân vụ công nhân nhập viện', url: 'https://thanhnien.vn' },
      { id: 418, source_name: 'Người Lao Động', published_time: '19:35', title: 'Sức khỏe các công nhân nghi ngộ độc ở KCN cơ bản ổn định', url: 'https://nld.com.vn' },
    ],
    sla_history: [
      { time: '18:45', actor: 'Hệ thống AI (Node 3)', action: 'OPEN', note: 'Phát hiện cụm sự kiện mức 9.1/10 · Đã kích hoạt Gemini API xuất file .md' },
    ],
  },
  {
    id: 398,
    event_cluster_key: '20261212_ro_ri_du_lieu_ngan_hang_so',
    title: 'Lan truyền tin đồn sai sự thật về lỗi bảo mật ứng dụng ngân hàng số gây hoang mang người dùng',
    brand_relevance: 8.6,
    crisis_score: 9,
    entity_type: 'INDUSTRY_RISK',
    matched_keyword: 'rò rỉ dữ liệu',
    target_entity: 'Hệ thống Ngân hàng số & Thanh toán',
    location: 'TP.HCM',
    incident_type: 'An ninh - Lừa đảo',
    lead_source: 'Thanh Niên',
    media_velocity: 3,
    collected_at: '2026-12-12T17:55:00+07:00',
    cloud_verified: true,
    workflow_status: 'OPEN',
    handled_by: null,
    handled_at: null,
    report_filename: 'crisis_article_398.md',
    ai_summary:
      'Ảnh chụp màn hình cắt ghép lan truyền gây áp lực lên tổng đài chăm sóc khách hàng. Cần thông cáo đính chính kỹ thuật ngay để chặn hiệu ứng tâm lý đám đông.',
    gemini_assessment:
      'Gemini xác nhận đây là tin đồn thất thiệt có tác động rủi ro cao (8.6/10) lên niềm tin tài chính. Khuyến nghị phát thông báo In-App + Báo chí chính thống.',
    report_markdown: `# BÁO CÁO KHỦNG HOẢNG & DỰ THẢO PHẢN HỒI (CỤM #398)

- **Mã cụm:** \`20261212_ro_ri_du_lieu_ngan_hang_so\`
- **Mức độ thẩm định Gemini:** **8.6 / 10** · Tốc độ lan truyền: **3 đầu báo / 2 giờ**

---

## 1. Thông cáo Đính chính An toàn Hệ thống
Hệ thống ngân hàng số vẫn đang vận hành bình thường, an toàn và tuân thủ các tiêu chuẩn bảo mật nhiều lớp. Các hình ảnh lan truyền trên mạng xã hội là thông tin cắt ghép sai sự thật; toàn bộ dữ liệu và tài sản của khách hàng được bảo vệ tuyệt đối.

## 2. Khuyến nghị Xử lý
1. Đẩy thông báo xác thực In-App tới người dùng trong 30 phút.
2. Lưu trữ bằng chứng các nguồn phát tán tin giả phối hợp cơ quan chức năng.`,
    articles_in_cluster: [
      { id: 398, source_name: 'Thanh Niên', published_time: '17:55', title: 'Cảnh báo tin đồn cắt ghép về lỗi bảo mật ứng dụng ngân hàng số', url: 'https://thanhnien.vn' },
      { id: 401, source_name: 'VnExpress', published_time: '18:20', title: 'Chuyên gia an ninh mạng phân tích ảnh giả mạo lộ dữ liệu tài khoản', url: 'https://vnexpress.net' },
      { id: 403, source_name: 'Dân Trí', published_time: '18:40', title: 'Khuyến cáo khách hàng chỉ cập nhật thông tin từ kênh chính thức', url: 'https://dantri.com.vn' },
    ],
    sla_history: [
      { time: '17:55', actor: 'Hệ thống AI (Node 3)', action: 'OPEN', note: 'Khởi tạo hồ sơ sau thẩm định Gemini (8.6/10)' },
    ],
  },
  {
    id: 395,
    event_cluster_key: '20261212_thu_hoi_san_pham_thuc_pham_x',
    title: 'Doanh nghiệp đối thủ thông báo thu hồi tự nguyện một lô sản phẩm đóng hộp do lỗi bao bì',
    brand_relevance: 8.2,
    crisis_score: 8,
    entity_type: 'COMPETITOR',
    matched_keyword: 'thu hồi sản phẩm',
    target_entity: 'Doanh nghiệp cùng ngành Thực phẩm',
    location: 'Hà Nội',
    incident_type: 'Thương hiệu - Tổ chức',
    lead_source: 'Dân Trí',
    media_velocity: 3,
    collected_at: '2026-12-12T16:30:00+07:00',
    cloud_verified: true,
    workflow_status: 'ACK',
    handled_by: 'analyst_01',
    handled_at: '12/12 17:05',
    report_filename: 'crisis_article_395.md',
    ai_summary:
      'Sự cố xảy ra ở đối thủ cùng ngành nhưng có thể kéo theo tâm lý nghi ngờ chung của người tiêu dùng đối với nhóm hàng đóng hộp.',
    gemini_assessment:
      'Gemini đánh giá mức độ tác động gián tiếp 8.2/10. Khuyến nghị chuẩn bị sẵn nội dung khẳng định quy trình kiểm định chất lượng của thương hiệu mình.',
    report_markdown: `# PHÂN TÍCH RỦI RO NGÀNH & THÔNG ĐIỆP DỰ PHÒNG (CỤM #395)

- **Loại theo dõi:** Đối thủ cùng ngành (\`COMPETITOR\`)

## Thông điệp Chủ động
Toàn bộ sản phẩm của chúng tôi đều trải qua 3 lớp kiểm tra bao bì và tiệt trùng tự động trước khi xuất xưởng, không nằm trong diện ảnh hưởng của đợt thu hồi đang được nhắc tới trên thị trường.`,
    articles_in_cluster: [
      { id: 395, source_name: 'Dân Trí', published_time: '16:30', title: 'Thông báo thu hồi lô sản phẩm đóng hộp bị lỗi mép nắp', url: 'https://dantri.com.vn' },
      { id: 396, source_name: 'Tuổi Trẻ Online', published_time: '17:00', title: 'Người tiêu dùng quan tâm quy trình kiểm định thực phẩm đóng hộp', url: 'https://tuoitre.vn' },
      { id: 397, source_name: 'VnExpress', published_time: '17:22', title: 'Cơ quan quản lý giám sát chặt việc thu hồi sản phẩm lỗi', url: 'https://vnexpress.net' },
    ],
    sla_history: [
      { time: '16:30', actor: 'Hệ thống AI (Node 3)', action: 'OPEN', note: 'Ghi nhận cụm sự kiện đối thủ (8.2/10)' },
      { time: '17:05', actor: 'analyst_01', action: 'ACK', note: 'Đã tiếp nhận theo dõi phản ứng người tiêu dùng' },
    ],
  },
  {
    id: 389,
    event_cluster_key: '20261212_tai_nan_ql51_dong_nai',
    title: 'Va chạm giao thông tại nút giao Quốc lộ 51 khiến xe chở hàng hóa lưu thông chậm hơn 2 giờ',
    brand_relevance: 7.1,
    crisis_score: 7,
    entity_type: 'AREA',
    matched_keyword: 'Quốc lộ 51',
    target_entity: 'Tuyến vận tải Quốc lộ 51',
    location: 'Đồng Nai',
    incident_type: 'Giao thông',
    lead_source: 'VnExpress',
    media_velocity: 2,
    collected_at: '2026-12-12T15:10:00+07:00',
    cloud_verified: false,
    workflow_status: 'OPEN',
    handled_by: null,
    handled_at: null,
    report_filename: null,
    ai_summary:
      'Sự cố giao thông trên tuyến huyết mạch khu vực kho vận. Mức 7.1/10 chưa kích hoạt tự động Gemini, chủ yếu cảnh báo đội điều phối giao nhận.',
    gemini_assessment: null,
    report_markdown: null,
    articles_in_cluster: [
      { id: 389, source_name: 'VnExpress', published_time: '15:10', title: 'Ùn tắc kéo dài trên Quốc lộ 51 sau va chạm xe tải', url: 'https://vnexpress.net' },
      { id: 390, source_name: 'Thanh Niên', published_time: '15:32', title: 'CSGT điều tiết phân luồng qua khu vực ngã tư QL51', url: 'https://thanhnien.vn' },
    ],
    sla_history: [
      { time: '15:10', actor: 'Hệ thống AI (Node 3)', action: 'OPEN', note: 'Cảnh báo nhanh mức 7.1/10 theo địa bàn AREA' },
    ],
  },
  {
    id: 382,
    event_cluster_key: '20261212_ngap_lut_binh_thanh_tphcm',
    title: 'Triều cường dâng cao gây ngập cục bộ một số tuyến đường khu vực TP.HCM cuối giờ chiều',
    brand_relevance: 6.4,
    crisis_score: 6,
    entity_type: 'AREA',
    matched_keyword: 'TP.HCM',
    target_entity: 'Khu vực TP.HCM',
    location: 'TP.HCM',
    incident_type: 'Ngập lụt',
    lead_source: 'Tuổi Trẻ Online',
    media_velocity: 2,
    collected_at: '2026-12-12T14:20:00+07:00',
    cloud_verified: false,
    workflow_status: 'RESOLVED',
    handled_by: 'admin',
    handled_at: '12/12 15:05',
    report_filename: null,
    ai_summary:
      'Ngập cục bộ khung giờ tan tầm, đã thông báo cho bộ phận điều vận nội bộ chuyển lộ trình giao hàng.',
    gemini_assessment: null,
    report_markdown: null,
    articles_in_cluster: [
      { id: 382, source_name: 'Tuổi Trẻ Online', published_time: '14:20', title: 'Triều cường gây ngập một số tuyến đường Bình Thạnh, Quận 7', url: 'https://tuoitre.vn' },
      { id: 383, source_name: 'Người Lao Động', published_time: '14:48', title: 'Nước rút dần sau khi triều cường đạt đỉnh', url: 'https://nld.com.vn' },
    ],
    sla_history: [
      { time: '14:20', actor: 'Hệ thống AI (Node 3)', action: 'OPEN', note: 'Phát hiện cảnh báo nhanh mức 6.4/10' },
      { time: '15:05', actor: 'admin', action: 'RESOLVED', note: 'Đã gửi thông báo điều chỉnh lộ trình cho đội xe' },
    ],
  },
  {
    id: 375,
    event_cluster_key: '20261212_hoi_nghi_apaaaci_2026',
    title: 'Hội nghị khoa học y khoa quốc tế APAAACI 2026 thảo luận phòng ngừa dị ứng thực phẩm',
    brand_relevance: 6.2,
    crisis_score: 6,
    entity_type: 'BRAND',
    matched_keyword: 'ngộ độc thực phẩm',
    target_entity: 'Hội nghị học thuật APAAACI',
    location: 'Hà Nội',
    incident_type: 'Khác',
    lead_source: 'VnExpress',
    media_velocity: 1,
    collected_at: '2026-12-12T11:30:00+07:00',
    cloud_verified: false,
    workflow_status: 'FALSE_POSITIVE',
    handled_by: 'analyst_01',
    handled_at: '12/12 12:00',
    report_filename: null,
    ai_summary:
      'Bài viết mang tính chất học thuật tích cực, khớp nhầm từ khóa nhạy cảm về thực phẩm.',
    gemini_assessment: null,
    report_markdown: null,
    articles_in_cluster: [
      { id: 375, source_name: 'VnExpress', published_time: '11:30', title: 'Hội nghị khoa học APAAACI 2026 khai mạc tại Hà Nội', url: 'https://vnexpress.net' },
    ],
    sla_history: [
      { time: '11:30', actor: 'Hệ thống AI (Node 3)', action: 'OPEN', note: 'Khớp từ khóa theo dõi mức 6.2/10' },
      { time: '12:00', actor: 'analyst_01', action: 'FALSE_POSITIVE', note: 'Tin hội nghị khoa học tích cực, không phải khủng hoảng' },
    ],
  },
];
