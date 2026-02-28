# ============================================================
# ThinkPHP 6 后端 Dockerfile (Alpine)
# ============================================================

FROM php:8.1-cli-alpine

# 安装系统依赖和 PHP 扩展
RUN apk add --no-cache \
    libzip-dev \
    unzip \
    && docker-php-ext-install pdo_mysql pcntl posix

# 安装 Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /app

# 复制 composer 配置并安装依赖
COPY composer.json ./
RUN composer install --no-dev --optimize-autoloader --no-scripts --no-interaction 2>/dev/null || \
    composer install --no-dev --optimize-autoloader --no-scripts --no-interaction

# 复制应用代码
COPY . .

# 再次运行 composer 以刷新自动加载
RUN composer dump-autoload --optimize 2>/dev/null || true

# 设置权限
RUN mkdir -p runtime && chmod -R 777 runtime
RUN chmod +x entrypoint.sh entrypoint_ws.sh

EXPOSE 8434

CMD ["sh", "entrypoint.sh"]
