# ============================================================
# React 前端 Dockerfile (多阶段构建)
# ============================================================

# 构建阶段
FROM node:20-alpine AS builder
WORKDIR /app

# 配置 npm 镜像加速
RUN npm config set registry https://registry.npmmirror.com

# 安装依赖
COPY package.json package-lock.json* ./
RUN npm install

# 构建
COPY . .
RUN npm run build

# 生产阶段
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
