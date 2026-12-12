# Hướng dẫn Triển khai Giao diện React v1.3.2 lên `https://news.megumi.id.vn/` (Node 4)

Tài liệu này dành cho **Long (Node 4 - Gateway)** để triển khai giao diện **News Crisis Radar** (React + Vite + Tailwind CSS) đồng bộ với Backend FastAPI **v1.3.2** trên domain `https://news.megumi.id.vn/`.

---

## 1. Tóm tắt API v1.3.2 đã tích hợp trong Frontend

Frontend đã chuẩn hóa đầy đủ dữ liệu và header theo đặc tả Backend v1.3.2:
- `POST /api/auth/login` -> `{ access_token, token_type, username, role }`
- `GET /api/auth/me` -> `{ username, role }` (gửi kèm `Authorization: Bearer <token>` khi tải trang để xác thực phiên)
- `GET /api/articles` -> hỗ trợ đầy đủ bộ lọc `location`, `incident_type`, `alert_channel`, `workflow_status`, `min_score`, `sentiment`, `q`.
  - Khi chưa đăng nhập: không gửi `Authorization`, `handled_by` và `handled_at` nhận `null`.
  - Khi đã đăng nhập: tự động gắn `Authorization: Bearer <token>` và re-fetch `/api/articles` để nhận `handled_by`, `handled_at`.
- `PUT /api/admin/articles/{id}/workflow` -> `{ workflow_status: "OPEN" | "ACK" | "RESOLVED" | "FALSE_POSITIVE" }` (`analyst` + `admin`).
- `GET /api/admin/articles/{id}/report` -> `{ article_id, content }` (đọc `.md` từ NFS, fallback `cloud_press_draft`).
- `GET / POST /api/admin/users` -> chỉ `admin` (`analyst` nhận `403`).
- `GET /api/stats/summary` -> đọc `urban_alert_count`, `brand_alert_count`, `avg_local_latency_sec`, `avg_cloud_latency_sec`, `sentiment_percent`.

> **Lưu ý về thư mục `public/animations/`:** Thư mục này chứa 3 file hoạt họa của trang Overview (`Business Analytics.mp4`, `Mobile Notification.mp4`, `hero-social.lottie` — tổng ~1.2 MB). Tất cả đều được giữ trong `dist/animations/` khi build và được `nginx.conf` phục vụ kèm cache tĩnh 7 ngày.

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
   - Thanh trạng thái hiển thị `LIVE · 5/5 Nodes` (không phải `DEMO`).
   - Dữ liệu `urban_alert_count`, `brand_alert_count`, `avg_local_latency_sec`, `avg_cloud_latency_sec` hiển thị đúng số thực từ PostgreSQL.
2. Mở tab **Radar Đô thị** (chưa đăng nhập):
   - Lọc theo `location`, `incident_type`, `alert_channel` hoạt động bình thường.
   - `handled_by` và `handled_at` ở trạng thái ẩn/null cho khách.
3. Đăng nhập tài khoản **`analyst`** và mở tab **Giám sát PR**:
   - `POST /api/auth/login` trả về `200 OK` và lưu JWT; F5 trang gọi `GET /api/auth/me` giữ nguyên phiên.
   - Bấm **`Nhận xử lý (ACK)`** -> `PUT /api/admin/articles/{id}/workflow` trả về `200 OK`, cập nhật `handled_by` và `handled_at`.
   - Mở Ngăn trượt hồ sơ -> Tab 2 tải nội dung `.md` từ `GET /api/admin/articles/{id}/report`.
4. Đăng nhập tài khoản **`admin`** và mở tab **Quản trị**:
   - `GET/POST /api/admin/users` hoạt động bình thường (`analyst` sẽ nhận `403`).
