# Multi-stage Dockerfile (Frontend React + Nginx Reverse Proxy)
# Dùng ngay nếu chạy Frontend container riêng hoặc đứng trước FastAPI (127.0.0.1:8000) trên Node 4.

# === STAGE 1: Build tĩnh ứng dụng React + Vite + Tailwind CSS ===
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# === STAGE 2: Đóng gói nhẹ bằng Nginx phục vụ static dist/ + proxy /api & /health ===
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend-builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
