# HƯỚNG DẪN BÀN GIAO & TRIỂN KHAI GIAO DIỆN REACT LÊN NODE 4 (NGÔ PHẠM VIẾT LONG)

Repo này chứa mã nguồn giao diện Web Portal mới (**React + Vite + Tailwind CSS**) được xây dựng theo chuẩn `design-system/MASTER.md` cho mô hình **2 trong 1** (Radar Đô thị Public + Giám sát Khủng hoảng PR phân quyền + Admin Panel).

---

## 1. Hai cách triển khai lên Node 4 (`node4-gateway`)

### Cách A — Đóng gói gộp thẳng vào container `nhom7linux/crisis-gateway:latest` *(Khuyên dùng)*
1. Tạo cấu trúc 2 thư mục `frontend/` (clone repo này vào) và `backend/` (code FastAPI hiện tại của Long).
2. Dùng file `Dockerfile.fastapi-combined` làm `Dockerfile` ở thư mục gốc.
3. Trong `backend/main.py`, đặt đoạn sau ở **cuối cùng** (sau toàn bộ các route `/api/*` và `/health`):
   ```python
   from fastapi.staticfiles import StaticFiles
   app.mount("/", StaticFiles(directory="static", html=True), name="frontend")
   ```
4. Build & chạy lại container giữ nguyên `--network host`:
   ```bash
   docker build -t nhom7linux/crisis-gateway:latest .
   docker push nhom7linux/crisis-gateway:latest
   docker stop nhom7-gateway && docker rm nhom7-gateway
   docker run -d --name nhom7-gateway \
     --network host \
     -e UVICORN_HOST=127.0.0.1 \
     -e UVICORN_PORT=8000 \
     --env-file /srv/news_project/.env \
     -v /srv/news_cluster:/srv/news_cluster \
     -v /var/log/news_cluster:/var/log/news_cluster \
     --restart unless-stopped nhom7linux/crisis-gateway:latest
   ```
   -> Không phải sửa cấu hình Nginx trên Host hay Cloudflare Tunnel.

### Cách B — Chạy `Dockerfile` (Nginx + Static `dist/`) trực tiếp trên Node 4
Nếu muốn Nginx phục vụ thẳng static React (chỉ proxy `/api/` và `/health` vào FastAPI `127.0.0.1:8000`):
```bash
docker build -t nhom7linux/crisis-web-ui:latest .
docker run -d --name nhom7-web-ui --network host --restart unless-stopped nhom7linux/crisis-web-ui:latest
```
*(Lưu ý tắt Nginx trên host hoặc dùng file `nginx.conf` có sẵn ghép vào `/etc/nginx/sites-available/news_cluster` để tránh đụng cổng `80`).*

---

## 2. Hợp đồng API FastAPI cần khớp với giao diện React

1. **Public:**
   - `GET /health` -> trả `{ "overall": "healthy", "nodes": [...] }` (nếu giữ format cũ giao diện vẫn tự fallback).
   - `GET /api/stats/summary` -> trả `total_articles`, `articles_last_hour`, `pending_count`, `dlq_count`, `crisis_count`, `urban_alert_count`, `brand_alert_count`, `sentiment_breakdown`.
   - `GET /api/articles?page=1&limit=50&q=&sentiment=&min_score=&location=&incident_type=&alert_channel=`
2. **Đăng nhập phân quyền (`admin_users.role` = `'admin'` | `'analyst'`):**
   - `POST /api/auth/login` (body `{ username, password }`) -> trả `{ "access_token": "...", "username": "...", "role": "admin" | "analyst" }`.
3. **PR & Admin (`Authorization: Bearer <token>`):**
   - `GET /api/admin/articles/{id}/report` -> trả `{ "content": "<nội dung file .md trên NFS hoặc cloud_press_draft>" }`.
   - `PUT /api/admin/articles/{id}/workflow` -> body `{ "workflow_status": "OPEN|ACK|RESOLVED|FALSE_POSITIVE", "handled_by": "..." }`.
   - *(Chỉ `role == 'admin'`, trả `403` nếu `analyst` gọi)*: `GET/POST/DELETE /api/admin/sources`, `GET/POST/DELETE /api/admin/keywords` (hỗ trợ `keyword_type`: `BRAND` / `AREA`), `GET/PUT /api/admin/settings`, `POST /api/admin/dlq/retry`, `GET/POST /api/admin/users`.
