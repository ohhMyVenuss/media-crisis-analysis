# News Crisis Radar — Web Portal (Nhóm 7)

Giao diện Web Portal (**React + Vite + Tailwind CSS**) cho hệ thống thu thập tin tức đa luồng & cảnh báo sớm sự cố đô thị / khủng hoảng truyền thông bằng AI cục bộ trên cụm 5 máy chủ Ubuntu Server.

## Tính năng chính
- **Tổng quan, Kiến trúc 5 Node & Hướng dẫn 3 bước:** Giới thiệu trực quan luồng xử lý End-to-End, đối tượng sử dụng và biểu đồ phân tích mẫu (`Recharts`).
- **Radar Đô thị & Giao thông (Công khai):** Tra cứu sự cố cháy nổ, giao thông, ngập lụt, ngộ độc theo tỉnh/thành phố, lưu bộ lọc vào `localStorage`, tạo nhanh lệnh `/theodoi` cho Telegram Bot.
- **Giám sát Khủng hoảng PR (Phân quyền `analyst` / `admin`):** Xem độ liên quan thương hiệu, đọc & copy **Dự thảo Thông cáo phản hồi (`.md`)** do Gemini API soạn thảo, cập nhật trạng thái xử lý (`ACK`, `RESOLVED`, `FALSE_POSITIVE`).
- **Admin Control Panel (`admin`):** Giám sát sức khỏe 5 Node, CRUD nguồn RSS, CRUD từ khóa (`BRAND` / `AREA`), chỉnh ngưỡng báo động, Retry DLQ và cấp tài khoản nội bộ (không mở tự đăng ký công khai).

## Chạy phát triển cục bộ
```bash
npm install
npm run dev
```

## Build tĩnh & Triển khai (Node 4)
```bash
npm run build
```
Xem chi tiết đóng gói Docker multi-stage và hợp đồng API FastAPI trong [HANDOFF_LONG.md](./HANDOFF_LONG.md) và quy chuẩn thiết kế tại [design-system/MASTER.md](./design-system/MASTER.md).
