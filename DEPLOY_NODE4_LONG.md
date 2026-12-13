# Hướng dẫn Triển khai Giao diện React v1.3.2 lên `https://news.megumi.id.vn/` (Node 4)

Tài liệu này dành cho **Long (Node 4 - Gateway)** để triển khai giao diện **News Crisis Radar** (React + Vite + Tailwind CSS) đồng bộ với Backend FastAPI **v1.3.2** trên domain `https://news.megumi.id.vn/`.

---

## 1. Các tính năng & API v1.3.2 đã tích hợp trong Frontend

1. **Cơ chế chống mất dữ liệu thật khi mạng chậm (`useResilientPolling` + `SyncStatusBadge`):**
   - Toàn bộ các trang real-time (**Overview**, **Radar Đô thị**, **Giám sát PR**, **Quản trị**) đều dùng `useResilientPolling` kèm cache `sessionStorage` (30 phút) theo từng phiên tài khoản.
   - Khi Backend bận hoặc trả `502`/`503`/`504` tạm thời, giao diện **giữ nguyên dữ liệu thật gần nhất** (tuyệt đối không nháy sang dữ liệu giả) và tự phục hồi khi mạng ổn định lại.
2. **Không gian Giám sát PR (`#/pr` — Master–Detail 2 cột phẳng 4 màu):**
   - Tích hợp `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/articles` (gửi kèm `Authorization: Bearer <token>` để nhận `handled_by`, `handled_at`), `PUT /api/admin/articles/{id}/workflow`, `GET /api/admin/articles/{id}/report`.
   - Áp dụng **Cổng lọc từ khóa Thương hiệu cứng** (tự động lọc bỏ tin xã hội/hình sự không khớp bộ từ khóa `BRAND` / `COMPETITOR` / `INDUSTRY_RISK` / `AREA` đặc thù) và tự tổng hợp **Bản tin Giám sát 24h (6 mục cá nhân hóa Thương hiệu)** nếu endpoint `daily-briefs` chưa mở.
3. **Không gian Quản trị Hệ thống (`#/admin` — 4 tầng độc lập):**
   - Tách riêng Banner Hạ tầng Toàn hệ thống (5 chỉ số toàn cục) và Lưới Hồ sơ từng Thương hiệu độc lập (trích xuất từ nhóm `BRAND` trong `watch_keywords`), hỗ trợ tạo tài khoản `analyst`/`admin` kèm nạp nhanh 4 nhóm từ khóa.

### Lưu ý nhỏ cho Backend Node 4 (Long kiểm tra thêm nếu cần)
- **`GET /api/admin/keywords`:** Khuyến nghị cho phép `role IN ('admin', 'analyst')` được đọc (chỉ `POST`/`PUT`/`DELETE` giữ cho `admin`) để tài khoản `pr_vietjet` thấy đúng số từ khóa thật thay vì dùng cache.
- **`GET /api/admin/reports/daily-briefs` & `GET /api/admin/reports/{filename}`:** Nếu Long mở 2 route đọc file `daily_brief_*.md` từ `/srv/news_cluster/reports/`, thanh **Bản tin sáng 07:30** trên Web sẽ nạp trực tiếp bản tin từ Node 3 (hiện tại nếu trả `404`, Web tự tổng hợp 6 mục tương đương từ dữ liệu API 24h).
- **Thư mục `public/animations/`:** Chứa 3 file hoạt họa trang Overview (`Business Analytics.mp4`, `Mobile Notification.mp4`, `hero-social.lottie` — tổng ~1.2 MB), đã cấu hình cache 7 ngày trong `nginx.conf`.

---

## 2. Lấy mã nguồn trên Node 4 (`node4-gateway`)

```bash
git clone https://github.com/ohhMyVenuss/media-crisis-analysis.git
cd media-crisis-analysis
```

*(Nếu đã clone trước đó, chạy `git pull origin main`.)*

---

## 3. Triển khai lên `https://news.megumi.id.vn/`

### Cách 1: Chạy bằng Docker Multi-stage (Khuyến nghị)

`Dockerfile` đã cấu hình sẵn 2 stage (`node:20-alpine` build `dist/` -> `nginx:1.27-alpine` phục vụ static + reverse proxy `/api/` và `/health` tới `127.0.0.1:8000`).

```bash
# 1. Build Docker image
docker build -t news-crisis-frontend:v1.3.2 .

# 2. Chạy container với --network host để Nginx trong container gọi thẳng FastAPI 127.0.0.1:8000
docker rm -f news-frontend 2>/dev/null || true
docker run -d \
  --name news-frontend \
  --restart unless-stopped \
  --network host \
  news-crisis-frontend:v1.3.2
```

> **Lưu ý cổng 80:** Nếu trên Node 4 đang có sẵn Nginx host chiếm cổng `80`, hãy tắt/sửa Nginx host trỏ vào cổng khác, **hoặc** dùng Cách 2 bên dưới để Nginx host phục vụ trực tiếp thư mục `dist/`. Nếu Cloudflare Tunnel (`cloudflared`) đang trỏ vào `http://127.0.0.1:8000`, hãy trỏ ingress của `news.megumi.id.vn` sang `http://127.0.0.1:80` (Nginx container sẽ phục vụ Frontend ở `/` và tự proxy `/api/` + `/health` về `127.0.0.1:8000`).

---

### Cách 2: Build tĩnh `dist/` & phục vụ qua Nginx host sẵn có

```bash
npm ci
npm run build

# Copy dist/ sang thư mục web root của Nginx
sudo mkdir -p /var/www/news-frontend
sudo rm -rf /var/www/news-frontend/*
sudo cp -r dist/* /var/www/news-frontend/
```

Trong file cấu hình Nginx site (`news.megumi.id.vn`), dùng cấu hình tương đương `nginx.conf`:

```nginx
server {
    listen 80;
    server_name news.megumi.id.vn;

    root /var/www/news-frontend;
    index index.html;

    location /animations/ {
        expires 7d;
        add_header Cache-Control "public" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header Referrer-Policy "strict-origin-when-cross-origin" always;
        try_files $uri =404;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location = /health {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Sau đó kiểm tra và reload Nginx:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

---

## 4. Checklist Kiểm thử Sau khi Deploy

1. Mở `https://news.megumi.id.vn/`:
   - Thanh trạng thái hiển thị `LIVE · 5/5 Nodes` và 3 hoạt họa Overview hiển thị bình thường.
   - Dữ liệu `urban_alert_count`, `brand_alert_count`, `avg_local_latency_sec`, `avg_cloud_latency_sec` hiển thị đúng số thực từ PostgreSQL.
2. Mở tab **Radar Đô thị** (chưa đăng nhập):
   - Nhãn `SyncStatusBadge` hiển thị `Trực tuyến · Cập nhật HH:mm:ss`.
   - `handled_by` và `handled_at` ở trạng thái ẩn/null cho khách.
3. Đăng nhập tài khoản **`pr_vietjet`** (`analyst`) và mở tab **Giám sát PR**:
   - `POST /api/auth/login` trả về `200 OK` và lưu JWT; F5 trang gọi `GET /api/auth/me` giữ nguyên phiên.
   - Hàng đợi chỉ hiển thị các bài liên quan hồ sơ **Vietjet / Hàng không** (không lẫn tin xã hội ngoài ngành).
   - Bấm **`Nhận xử lý`** -> `PUT /api/admin/articles/{id}/workflow` trả về `200 OK`, đồng bộ 2 chiều với nút bấm trên **Nhóm PR Telegram**.
   - Bấm **`Đọc & Sao chép Brief →`** -> hiển thị bản tin 24h 6 mục cho **Vietjet**.
4. Đăng nhập tài khoản **`admin`** và mở tab **Quản trị**:
   - Thấy rõ 2 tầng tách biệt: Banner Hạ tầng Toàn cục + Lưới Hồ sơ Thương hiệu (`Vietjet`, `Vietjet Air`), cùng 4 tab CRUD (`Hạ tầng 5 Node`, `Từ khóa giám sát`, `Nguồn tin RSS`, `Tài khoản & Phân quyền`).
