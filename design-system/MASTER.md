# DESIGN SYSTEM MASTER — HỆ THỐNG CẢNH BÁO SỚM & PHÂN TÍCH KHỦNG HOẢNG TRUYỀN THÔNG (NHÓM 7)

> **File nguồn chuẩn (Global Source of Truth):** `design-system/MASTER.md`  
> **Được phân tích & tổng hợp từ:** Bộ skill `ui-ux-pro-max` (`--design-system`, `product`, `style`, `color`, `typography`, `chart`, `landing`, `ux`, `react`, `html-tailwind`)  
> **Tech Stack:** React 18+ · Vite · Tailwind CSS · Lucide React (SVG Icons) · Recharts · React Markdown  
> **Mô hình triển khai:** Build tĩnh (`npm run build` -> `dist/`) đóng gói Multi-stage Dockerfile vào `nhom7linux/crisis-gateway:latest` (FastAPI/Nginx trên Node 4, public qua Cloudflare Tunnel tại `https://news.megumi.id.vn`).

---

## 1. TỔNG QUAN SẢN PHẨM & KIẾN TRÚC THÔNG TIN (INFORMATION ARCHITECTURE)

### 1.1. Tổng quan dự án
- **Tên sản phẩm:** **News Crisis Radar — Nhóm 7** (*Hệ thống Thu thập Đa luồng Tin tức Thời gian thực, Phân tích Xu hướng Xã hội & Cảnh báo Khủng hoảng Truyền thông bằng AI Cục bộ*).
- **Nền tảng hạ tầng (5 Node Ubuntu Server qua Tailscale Mesh VPN):**
  - **Node 1 (`node1-collector`):** Quét đa luồng 15+ nguồn RSS báo chí mỗi 5 phút, lọc trùng SHA-256 qua SQLite.
  - **Node 2 (`node2-storage`):** Lưu trữ tập trung PostgreSQL 16 (`news_crisis_db`), hàng đợi Redis + Dead-Letter Queue (`news:queue:failed`), và kho NFS (`/srv/news_cluster`).
  - **Node 3 (`node3-ai`):** AI Cục bộ **Ollama** (`crisis-analyzer` / `qwen2.5:3b`) phân tích 100% tin miễn phí + **Gemini API** thẩm định chéo và soạn Dự thảo Thông cáo phản hồi cho các ca nghiêm trọng ($\ge 8$ điểm).
  - **Node 4 (`node4-gateway`):** Cổng Web Portal React + FastAPI + Nginx + Cloudflare Tunnel + Telegram Bot 2 chiều + `ntfy`.
  - **Node 5 (`node5-monitor`):** Giám sát hiệu năng & log tập trung bằng Prometheus, Grafana, Loki và kiểm thử bảo mật Kali Linux.

### 1.2. Đối tượng sử dụng chính (2 nhóm người dùng trên 1 lõi AI)

| Nhóm người dùng | Vai trò (`role`) | Đăng nhập | Nhu cầu & Bài toán giải quyết | Quyền truy cập trên Web |
| :--- | :--- | :---: | :--- | :--- |
| **1. Công dân, Tài xế & Đội Vận tải** | `public` | **Không** | Xem nhanh sự cố cháy nổ, tai nạn giao thông, ngập lụt, ngộ độc theo **Tỉnh/Thành phố & Tuyến đường** để chủ động phòng tránh. | Tab Giới thiệu, Hướng dẫn, Demo & **Tab Radar Đô thị** (lưu bộ lọc bằng `localStorage`). |
| **2. Chuyên viên PR / Ban Lãnh đạo** | `analyst` | **Có** *(Admin cấp)* | Theo dõi tin tiêu cực nhắm vào **Thương hiệu/Tổ chức/Ngành**; đọc **Dự thảo Thông cáo `.md`** do Gemini soạn; cập nhật tiến độ xử lý sự cố. | Toàn bộ khu vực Public + **Tab Giám sát Khủng hoảng PR** (xem `.md`, đổi `workflow_status`: `ACK` / `RESOLVED` / `FALSE_POSITIVE`). |
| **3. Quản trị hệ thống** | `admin` | **Có** | Vận hành cụm 5 Node, quản lý nguồn RSS, từ khóa `watch_keywords`, chỉnh ngưỡng cảnh báo, đẩy lại tin lỗi DLQ, cấp tài khoản `analyst`. | Toàn quyền + **Tab Quản trị (`/admin`)** + tạo tài khoản `analyst`. *(Không mở form tự đăng ký công khai).* |

### 1.3. Cấu trúc trang & Luồng trải nghiệm (Pattern: *Enterprise Gateway + Executive Data-Dense Dashboard*)

1. **Top Navigation Bar (Sticky `64px`):**
   - Logo SVG (`ShieldAlert` / Radar mark) + Tên hệ thống.
   - Điều hướng chính: `Tổng quan & Kiến trúc` · `Radar Đô thị (Public)` · `Giám sát PR` · `Quản trị` (chỉ hiện theo quyền) · `Hướng dẫn`.
   - Trạng thái cụm trực tiếp (Live pill: `5 Nodes Online` / `/health`) + Nút **Đăng nhập (`analyst`/`admin`)** hoặc Badge user đang đăng nhập + Đăng xuất.
2. **Khu vực Landing & Giới thiệu (Cho người lần đầu truy cập — có thể thu gọn/chuyển tab nhanh vào Dashboard):**
   - **Hero Section:** Tiêu đề giá trị cốt lõi + 2 CTA rõ ràng: **"Mở Radar Đô thị ngay"** (Primary `#F59E0B`) và **"Đăng nhập Bộ phận PR / Quản trị"** (Secondary).
   - **Đối tượng sử dụng ("Bạn là ai?"):** 2 thẻ chọn nhanh (Path Selection) dẫn thẳng tới Tab Radar Đô thị hoặc Tab PR.
   - **Hướng dẫn sử dụng 3 bước (Onboarding Guide):**
     - *Cho Người dân / Vận tải:* (1) Chọn Tỉnh/Loại sự cố trên Web -> (2) Lưu bộ lọc tự động -> (3) Nhắn `/theodoi <Tỉnh>` cho Telegram Bot để nhận cảnh báo đẩy.
     - *Cho Bộ phận PR / Tổ chức:* (1) Admin cấu hình từ khóa thương hiệu -> (2) Nhận cảnh báo + mở Dự thảo `.md` khi điểm $\ge 8$ -> (3) Bấm `Nhận xử lý` / `Đã xử lý` / `Báo động giả`.
   - **Demo kết quả trực quan & Luồng chạy 5 Node:** Sơ đồ trực quan hóa hành trình 1 bài báo (RSS -> Redis -> Ollama/Gemini -> Cảnh báo) kèm **Biểu đồ Demo/Live** (Recharts: Xu hướng tin & ca khủng hoảng theo giờ, Tỷ lệ sắc thái, Top địa bàn nóng).
3. **Không gian Vận hành Chính (Workspace Tabs):**
   - **Tab A — Radar Đô thị & Giao thông (Public):** Bộ lọc Địa bàn + Loại sự cố + Tìm kiếm + KPI Row (tối đa 4–5 thẻ) + Thẻ sự cố nổi bật + Bảng dữ liệu responsive.
   - **Tab B — Giám sát Khủng hoảng PR (Role `analyst` / `admin`):** Danh sách tin khớp `BRAND_PR`/`BOTH`, hiển thị `brand_relevance`, nút mở **Slide-over Drawer / Modal** đọc đẹp file Dự thảo `.md` (render bằng `react-markdown`) + 3 nút chuyển `workflow_status`.
   - **Tab C — Quản trị Hệ thống (`/admin`, Role `admin`):** Bảng sức khỏe 5 Node, CRUD `rss_sources`, CRUD `watch_keywords` (`BRAND` / `AREA`), `system_settings`, DLQ `news:queue:failed` (nút Retry DLQ), và quản lý tài khoản `analyst`.

---

## 2. BẢNG MÀU CHUẨN (COLOR SYSTEM)

**Triết lý màu:** *High-Trust Operational Light Mode* kết hợp Header/Hero Navy sâu (`#0F172A`) — đảm bảo khả năng đọc văn bản báo chí tiếng Việt lâu không mỏi mắt (WCAG AA/AAA >= 4.5:1), đồng thời tách biệt rõ các mức độ cảnh báo khủng hoảng.

### 2.1. Màu thương hiệu & Bề mặt (Brand & Surface Tokens)

| Vai trò (Role) | Mã Hex | CSS Variable | Tailwind Class gợi ý | Mục đích sử dụng |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Dark (Nav/Hero)** | `#0F172A` | `--color-navy-900` | `bg-slate-900` | Top Navbar, Hero Banner, Footer, tiêu đề nhấn mạnh |
| **Primary Brand** | `#1E40AF` | `--color-primary` | `bg-blue-800` / `text-blue-800` | Nút phụ viền đậm, tiêu đề section, active tab indicator |
| **Secondary / Interactive** | `#3B82F6` | `--color-secondary` | `bg-blue-500` / `text-blue-600` | Đường biểu đồ chính, link bài báo, focus ring |
| **CTA / Highlight** | `#F59E0B` | `--color-cta` | `bg-amber-500` | Nút hành động chính (Primary CTA), điểm nhấn quan trọng |
| **CTA Hover** | `#D97706` | `--color-cta-hover` | `hover:bg-amber-600` | Trạng thái hover của nút CTA |
| **Page Background** | `#F8FAFC` | `--color-background` | `bg-slate-50` | Nền toàn trang (dịu mắt, tách khỏi thẻ trắng) |
| **Card / Panel Surface** | `#FFFFFF` | `--color-surface` | `bg-white` | Thẻ KPI, bảng dữ liệu, modal, drawer |
| **Subtle Surface** | `#F1F5F9` | `--color-surface-muted` | `bg-slate-100` | Header bảng (`thead`), ô code/log, nền filter bar |
| **Border Default** | `#E2E8F0` | `--color-border` | `border-slate-200` | Viền thẻ, viền bảng, ô input (luôn rõ trên nền sáng) |
| **Text Primary** | `#0F172A` | `--color-text` | `text-slate-900` | Tiêu đề bài báo, số liệu KPI, nội dung chính (tương phản ~15:1) |
| **Text Heading Accent** | `#1E3A8A` | `--color-text-brand` | `text-blue-900` | Tiêu đề mục phân tích/tổng quan |
| **Text Muted / Secondary** | `#475569` | `--color-text-muted` | `text-slate-600` | Nhãn phụ, thời gian, tên nguồn báo *(tối thiểu slate-600 trên nền trắng)* |

### 2.2. Thang màu Ngữ nghĩa Mức độ Khủng hoảng & Trạng thái (Semantic Severity Tokens)

> **Quy tắc bắt buộc (Accessibility):** Không bao giờ chỉ dùng màu sắc để báo mức độ nguy hiểm — luôn đi kèm **số điểm (`9/10`), nhãn văn bản (`Khẩn cấp`) và icon SVG**.

| Mức độ / Trạng thái | Màu chính (Hex) | Nền Badge (Hex) | Chữ Badge (Hex) | Ý nghĩa sử dụng |
| :--- | :--- | :--- | :--- | :--- |
| **Mức 1–3 (Thấp / Tích cực)** | `#16A34A` | `#DCFCE7` | `#166534` | Tin tích cực, ổn định, hoặc Node `ONLINE` / `RESOLVED` |
| **Mức 4–5 (Trung bình)** | `#2563EB` | `#DBEAFE` | `#1E40AF` | Tin trung lập, sự cố nhỏ đang theo dõi (`ACK`) |
| **Mức 6–7 (Cảnh báo cao)** | `#EA580C` | `#FFEDD5` | `#9A3412` | Ngưỡng bắn cảnh báo (`>= 7`) & sự cố đô thị cần chú ý |
| **Mức 8–10 (Khủng hoảng khẩn cấp)** | `#DC2626` | `#FEE2E2` | `#991B1B` | Kích hoạt Gemini API thẩm định + Dự thảo `.md` (`>= 8`), DLQ lỗi |
| **Báo động giả (`FALSE_POSITIVE`)** | `#64748B` | `#F1F5F9` | `#334155` | Đã xác minh là tin báo nhầm bởi bộ phận PR |

### 2.3. Bảng màu Biểu đồ (Chart Palette — Recharts / Chart.js)
- **Series 1 (Tổng tin thu thập):** `#3B82F6` (Blue 500, fill gradient 20% opacity)
- **Series 2 (Ca khủng hoảng $\ge 7$):** `#DC2626` (Red 600, kèm dot marker nổi bật)
- **Series 3 (Sắc thái Tích cực):** `#16A34A` (Green 600)
- **Series 4 (Sắc thái Trung lập):** `#64748B` (Slate 500)
- **Series 5 (Sắc thái Tiêu cực):** `#EA580C` (Orange 600)
- **Gridlines biểu đồ:** `#E2E8F0` nét đứt (`strokeDasharray="3 3"`), trục tọa độ `#475569`.

---

## 3. HỆ THỐNG CHỮ VIẾT (TYPOGRAPHY SYSTEM)

Tổng hợp từ 2 cặp font khuyến nghị của `ui-ux-pro-max` (*Vietnamese Friendly* + *Dashboard Data*) để giải quyết đồng thời 2 bài toán: **hiển thị dấu tiếng Việt báo chí sắc nét** và **căn thẳng hàng số liệu/log kỹ thuật**.

### 3.1. Bộ Font Chuẩn
- **Heading Font (`font-heading`):** **`Be Vietnam Pro`** (Weights: `500, 600, 700`) — Thiết kế tối ưu cho dấu tiếng Việt, hiện đại, chắc chắn.
- **Body / UI Font (`font-sans`):** **`Noto Sans`** (Weights: `400, 500, 600, 700`) — Rõ nét ở cỡ nhỏ `12px–14px` cho bảng tin tức dày đặc và văn bản thông cáo `.md`.
- **Monospace / Telemetry (`font-mono`):** **`Fira Code`** (Weights: `400, 500, 600`) — Dùng cho điểm số (`9/10`), thời gian phản hồi (`15.58s`), timestamp, tên hostname (`node3-ai`), lệnh Telegram (`/theodoi`), và bảng DLQ.

**Google Fonts CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600;700&family=Fira+Code:wght@400;500;600&family=Noto+Sans:wght@400;500;600;700&display=swap');
```

**Cấu hình Tailwind (`tailwind.config.js` hoặc `@theme` Tailwind v4):**
```js
fontFamily: {
  heading: ['"Be Vietnam Pro"', '"Noto Sans"', 'sans-serif'],
  sans: ['"Noto Sans"', '"Be Vietnam Pro"', 'sans-serif'],
  mono: ['"Fira Code"', 'monospace'],
}
```

### 3.2. Thang cỡ chữ (Type Scale)

| Cấp độ | Font | Cỡ chữ (`rem` / `px`) | Weight | Line Height | Áp dụng |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Hero Title (`h1`)** | `Be Vietnam Pro` | `2rem–2.5rem` (`32–40px`) | `700` | `1.2` | Tiêu đề trang chủ / Hero Gateway |
| **Section Title (`h2`)** | `Be Vietnam Pro` | `1.375rem–1.5rem` (`22–24px`) | `700` | `1.3` | Tiêu đề từng phân khu (Radar, Hướng dẫn, Demo) |
| **Card / Panel Title (`h3`)** | `Be Vietnam Pro` | `1.0625rem–1.125rem` (`17–18px`) | `600` | `1.35` | Tiêu đề bảng, Modal Dự thảo `.md`, Card đối tượng |
| **KPI Metric Value** | `Fira Code` | `1.75rem–2.25rem` (`28–36px`) | `600` | `1.1` | Số tổng tin, số ca khủng hoảng (`tabular-nums`) |
| **Body Default** | `Noto Sans` | `0.9375rem–1rem` (`15–16px`) | `400` | `1.6` | Đoạn văn hướng dẫn, tóm tắt bài báo, nội dung `.md` |
| **Table / Dense UI** | `Noto Sans` | `0.875rem` (`14px`) | `400/500` | `1.45` | Dòng dữ liệu bảng tin tức, filter controls |
| **Badge / Micro / Meta** | `Noto Sans` / `Fira Code` | `0.75rem` (`12px`) | `500/600` | `1.3` | Badge mức độ, nguồn báo, timestamp, latency |

---

## 4. QUY TẮC KHOẢNG CÁCH, LƯỚI & HIỆU ỨNG (SPACING, LAYOUT & ELEVATION)

### 4.1. Thang khoảng cách (4px / 8px Base Grid)

| Token | Giá trị | Tailwind | Quy tắc áp dụng |
| :--- | :--- | :--- | :--- |
| `--space-xs` | `4px` (`0.25rem`) | `gap-1` / `p-1` | Khoảng cách giữa icon và chữ trong badge nhỏ |
| `--space-sm` | `8px` (`0.5rem`) | `gap-2` / `p-2` | Khoảng cách giữa các tag, nút inline trong 1 cụm, khoảng cách ô bảng gọn |
| `--space-md` | `16px` (`1rem`) | `gap-4` / `p-4` | Khoảng cách giữa các thẻ KPI, padding card nhỏ trên mobile, padding input |
| `--space-lg` | `24px` (`1.5rem`) | `gap-6` / `p-6` | Padding chuẩn cho Card nội dung (`p-5 md:p-6`), khoảng cách giữa các khối widget |
| `--space-xl` | `32px` (`2rem`) | `gap-8` / `p-8` | Padding Modal/Drawer (`p-6 md:p-8`), khoảng cách giữa các nhóm chức năng |
| `--space-2xl` | `48px` (`3rem`) | `py-12` | Khoảng cách dọc giữa các Section lớn |
| `--space-3xl` | `64px` (`4rem`) | `py-16` | Padding vùng Hero Banner |

### 4.2. Quy tắc Bố cục & Responsive (Layout Grid)
- **Container thống nhất:** Toàn bộ trang dùng chung **`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`** (không trộn `max-w-5xl` với `max-w-7xl` gây lệch mép thẳng hàng).
- **Sticky Navbar Compensation:** Navbar cao cố định `h-16` (`64px`), vùng nội dung chính luôn đặt `pt-16` hoặc tách hẳn khỏi header; các anchor link (như `#huong-dan`, `#demo`) đặt `scroll-mt-20` để không bị che tiêu đề khi cuộn tới.
- **Lưới KPI (Executive Row):** Tối đa **4–5 thẻ** trên 1 hàng (`grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4`).
- **Lưới Bảng & Biểu đồ:** Grid 12 cột (`grid-cols-1 lg:grid-cols-12 gap-6`): Biểu đồ xu hướng `col-span-8` + Top Địa bàn/Loại sự cố `col-span-4`.
- **Responsive Table:** Mọi bảng dữ liệu phải bọc trong `overflow-x-auto` trên mobile hoặc chuyển sang dạng Card List dưới breakpoint `md` (`768px`) — tuyệt đối không để tràn ngang viewport ở `375px`.
- **Breakpoints chuẩn kiểm thử:** `375px` (Mobile) · `768px` (Tablet) · `1024px` (Laptop) · `1440px` (Desktop).

### 4.3. Bo góc, Đổ bóng & Chuyển động (Radius, Elevation & Motion)

| Thành phần | Border Radius | Shadow | Transition |
| :--- | :--- | :--- | :--- |
| **Badge / Pill** | `rounded-full` (`9999px`) | Không shadow | `transition-colors duration-150` |
| **Button / Input / Select** | `rounded-lg` (`8px`) | `shadow-xs` (`0 1px 2px rgba(0,0,0,0.05)`) | `transition-colors duration-200` |
| **Card / Panel / Table Wrapper** | `rounded-xl` (`12px`) | `shadow-sm` + `border border-slate-200` | `hover:shadow-md transition-shadow duration-200` |
| **Modal / Slide-over Drawer** | `rounded-2xl` (`16px`) | `shadow-xl` (`0 20px 25px rgba(0,0,0,0.12)`) | `150–250ms ease-out` (tôn trọng `prefers-reduced-motion`) |

---

## 5. ĐẶC TẢ COMPONENT CỐT LÕI (REACT + TAILWIND)

1. **CrisisScoreBadge:** Hiển thị cả số (`8/10`), chữ (`Khẩn cấp`), và icon SVG (`AlertTriangle` / `Flame` / `ShieldCheck`) với nền semantic tương ứng.
2. **ArticleDetailDrawer (cho PR & Đọc nhanh):**
   - Dùng `<dialog>` chuẩn HTML hoặc Slide-over Drawer có phím `Esc` đóng nhanh, focus trap và backdrop `bg-slate-900/50 backdrop-blur-xs`.
   - Phần Tab PR hiển thị tab chuyển đổi giữa **Tóm tắt AI Local (Ollama)** và **Dự thảo Thông cáo Phản hồi (`.md` từ Gemini/NFS)** kèm nút **Copy Markdown** và **3 nút Workflow** (`ACK`, `RESOLVED`, `FALSE_POSITIVE`).
3. **ArchitectureLiveFlow (Demo trực quan cho người mới):**
   - Sơ đồ 5 bước (`Node 1 RSS` -> `Node 2 PG/Redis` -> `Node 3 Ollama/Gemini` -> `Node 4 Web/Bot` -> `Node 5 Monitor`) với số liệu live hoặc dữ liệu mẫu khi chưa có kết nối.
4. **RoleGuard (`Public` / `analyst` / `admin`):**
   - Ẩn hoàn toàn nút cấu hình nhạy cảm và không gọi API `/api/admin/*` khi user chưa đăng nhập hoặc chỉ là `analyst` (tránh báo lỗi `403` thừa trên console).
5. **Loading & Empty States:**
   - Skeleton loader cho thẻ KPI và bảng tin khi đang gọi `/api/articles` (tránh giao diện trắng trơn gây hiểu nhầm web hỏng như lỗi trước đây).
   - Khi API lỗi / Node 2 gián đoạn: Hiện **Banner cảnh báo thân thiện** (*"Không thể kết nối tới máy chủ dữ liệu — vui lòng thử lại"*) kèm nút **Thử lại** thay vì để màn hình trắng!

---

## 6. ANTI-PATTERNS CẦN TRÁNH TUYỆT ĐỐI

### 6.1. Anti-Patterns về Nghiệp vụ & Dữ liệu
- ❌ **Trộn lẫn tin PR doanh nghiệp và tin kẹt xe/tai nạn đô thị vào chung 1 luồng cảnh báo:** Bắt buộc tách 2 Tab và bộ lọc riêng (`Radar Đô thị` vs `Giám sát PR`).
- ❌ **Mở form "Đăng ký tài khoản" tự do cho trang PR/Admin:** Vi phạm bảo mật — chỉ `admin` được cấp tài khoản `analyst`; người dân không cần đăng nhập để xem Radar Đô thị.
- ❌ **Hiển thị trang trắng khi API lỗi hoặc đang tải (`White Screen / Empty Table`):** Luôn có Skeleton Loading, Empty State rõ ràng và Error Fallback Banner có nút Retry.
- ❌ **Cập nhật chậm / thiếu tự động làm mới:** Cần có nút bật/tắt Auto-refresh (`30s–60s`) hoặc chỉ báo thời gian cập nhật lần cuối, kèm nút tạm dừng nếu có biểu đồ động (Accessibility).
- ❌ **Chỉ báo mức độ khủng hoảng bằng mỗi màu đỏ/xanh:** Người mù màu hoặc màn hình kém sẽ không phân biệt được — luôn kèm điểm số và nhãn chữ.

### 6.2. Anti-Patterns về UI/UX & Code React/Tailwind
- ❌ **Dùng Emoji làm icon giao diện (`🚨 🔥 ⚙️ 📊`):** Trông thiếu chuyên nghiệp và lệch font giữa Windows/Linux/Mobile -> bắt buộc dùng bộ **Lucide React SVG** đồng bộ kích thước (`w-4 h-4`, `w-5 h-5`).
- ❌ **Thiếu `cursor-pointer` trên thẻ, tab, nút lọc hoặc hàng bảng bấm được.**
- ❌ **Hiệu ứng hover làm xô lệch bố cục (`scale-105` hoặc đổi border width từ `1px` sang `2px`):** Dùng đổi màu nền, đổi `border-color`, hoặc `shadow-md` mượt trong `150–300ms`.
- ❌ **Chữ mờ tương phản thấp trên nền sáng (`text-slate-400` cho văn bản nội dung):** Thân chữ nhỏ trên nền trắng `#FFFFFF`/`#F8FAFC` tối thiểu phải là `text-slate-600` (`#475569`) hoặc đậm hơn để đạt WCAG 4.5:1.
- ❌ **Bỏ qua `overflow-x-auto` trên bảng hoặc tạo thanh cuộn ngang toàn trang ở màn hình `375px`.**
- ❌ **Đặt `useEffect` fetch tràn lan hoặc lưu dữ liệu suy diễn được (derived state) vào `useState`:** Tính trực tiếp trong render / `useMemo`, chuẩn hóa gọi API qua custom hook sạch sẽ.
- ❌ **Hardcode URL backend `http://127.0.0.1:8000` khi build production:** Dùng đường dẫn tương đối (`/api/...`, `/health`) để chạy mượt trên cả `vite dev` (qua proxy) và domain `https://news.megumi.id.vn`.

---

## 7. PRE-DELIVERY CHECKLIST (KIỂM TRA TRƯỚC KHI BÀN GIAO CHO LONG)

- [ ] Toàn bộ icon dùng SVG từ `lucide-react` (0 emoji làm icon UI).
- [ ] Mọi thành phần tương tác có `cursor-pointer`, trạng thái `:focus-visible` rõ ràng cho bàn phím, transition `150–300ms`.
- [ ] Tương phản chữ đạt >= 4.5:1 (`#0F172A` cho chữ chính, `#475569` cho chữ phụ trên nền `#F8FAFC`/`#FFFFFF`).
- [ ] Giao diện kiểm tra đầy đủ ở `375px`, `768px`, `1024px`, `1440px` — không tràn ngang, bảng cuộn mượt hoặc chuyển card trên mobile.
- [ ] Có đủ 5 phần: Tổng quan 5 Node · Đối tượng sử dụng · Hướng dẫn 3 bước · Demo trực quan & Biểu đồ · 2 Tab vận hành (`Radar Đô thị` + `PR` phân quyền) & `/admin`.
- [ ] Trạng thái Loading (Skeleton), Empty và Error Fallback (khi mất kết nối Node 2) hoạt động không gây trắng trang.
- [ ] Build `npm run build` ra `dist/` không có lỗi TypeScript/Vite, mọi API call dùng relative path `/api/*`.
- [ ] Đã chuẩn bị sẵn `Dockerfile` multi-stage sạch sẽ để Long build `nhom7linux/crisis-gateway:latest` không lỗi routing khi F5.
