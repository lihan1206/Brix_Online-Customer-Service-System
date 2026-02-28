#!/bin/sh
set -e

echo "============================================"
echo "  在线客服系统 - 后端服务启动"
echo "============================================"

# 等待 MySQL 就绪
echo "正在等待 MySQL 就绪..."
max_retries=30
retry_count=0
while [ $retry_count -lt $max_retries ]; do
    if php -r "try { new PDO('mysql:host=db;port=3306', 'root', 'root'); echo 'ok'; exit(0); } catch(Exception \$e) { exit(1); }" 2>/dev/null; then
        echo "MySQL 已就绪！"
        break
    fi
    retry_count=$((retry_count + 1))
    echo "等待 MySQL... (${retry_count}/${max_retries})"
    sleep 2
done

if [ $retry_count -eq $max_retries ]; then
    echo "错误: MySQL 连接超时"
    exit 1
fi

# 运行数据库种子脚本
echo "正在填充演示数据..."
php database/seed.php

echo "============================================"
echo "  HTTP API 服务启动在 0.0.0.0:8434"
echo "============================================"

# 启动 ThinkPHP HTTP 服务
php think run --host=0.0.0.0 --port=8434
