#!/bin/sh
set -e

echo "============================================"
echo "  WebSocket 服务启动"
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

echo "============================================"
echo "  WebSocket 服务启动在 0.0.0.0:2346"
echo "============================================"

php start_ws.php start
