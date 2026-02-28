<?php
// +----------------------------------------------------------------------
// | 数据库种子脚本 - 填充演示数据
// +----------------------------------------------------------------------

echo "开始填充演示数据...\n";

$host = getenv('DB_HOST') ?: 'db';
$port = getenv('DB_PORT') ?: '3306';
$dbname = getenv('DB_NAME') ?: 'customer_service';
$user = getenv('DB_USER') ?: 'root';
$pass = getenv('DB_PASS') ?: 'root';

try {
    $pdo = new PDO(
        "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4",
        $user, $pass,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );

    // 检查是否已有数据
    $count = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    if ($count > 0) {
        echo "数据已存在，跳过填充。\n";
        exit(0);
    }

    // 插入管理员
    $adminPass = password_hash('123456', PASSWORD_BCRYPT);
    $pdo->exec("INSERT INTO users (username, password, nickname, role, status, max_sessions) VALUES
        ('admin', '{$adminPass}', '系统管理员', 'admin', 'offline', 10)");

    // 插入示例客服
    $agentPass = password_hash('123456', PASSWORD_BCRYPT);
    $pdo->exec("INSERT INTO users (username, password, nickname, role, status, max_sessions) VALUES
        ('agent01', '{$agentPass}', '客服小张', 'agent', 'offline', 5),
        ('agent02', '{$agentPass}', '客服小李', 'agent', 'offline', 5),
        ('agent03', '{$agentPass}', '客服小王', 'agent', 'offline', 5)");

    // 插入示例访客
    $pdo->exec("INSERT INTO visitors (visitor_key, name, ip) VALUES
        ('v_demo_001', '张先生', '192.168.1.100'),
        ('v_demo_002', '李女士', '192.168.1.101'),
        ('v_demo_003', '王同学', '192.168.1.102')");

    // 插入示例会话
    $pdo->exec("INSERT INTO chat_sessions (visitor_id, agent_id, status, started_at) VALUES
        (1, 2, 'active', '2024-01-15 10:30:00'),
        (2, 3, 'active', '2024-01-15 11:00:00'),
        (3, NULL, 'waiting', '2024-01-15 11:30:00')");

    // 插入示例消息
    $pdo->exec("INSERT INTO messages (session_id, sender_type, sender_id, content, msg_type, created_at) VALUES
        (1, 'visitor', 1, '你好，我想咨询一下产品的价格', 'text', '2024-01-15 10:30:00'),
        (1, 'agent', 2, '您好！很高兴为您服务，请问您对哪个产品感兴趣呢？', 'text', '2024-01-15 10:30:30'),
        (1, 'visitor', 1, '我想了解一下你们的企业版方案', 'text', '2024-01-15 10:31:00'),
        (1, 'agent', 2, '企业版方案包含以下功能：1. 无限坐席 2. 数据分析 3. API集成 4. 专属技术支持。价格为每月 ¥999/坐席', 'text', '2024-01-15 10:31:30'),
        (1, 'visitor', 1, '好的谢谢，我再考虑一下', 'text', '2024-01-15 10:32:00'),
        (2, 'visitor', 2, '请问退款流程是怎样的？', 'text', '2024-01-15 11:00:00'),
        (2, 'agent', 3, '您好！退款流程如下：1. 提交退款申请 2. 审核（1-3个工作日）3. 原路返还', 'text', '2024-01-15 11:00:30'),
        (2, 'visitor', 2, '大概多久能到账？', 'text', '2024-01-15 11:01:00'),
        (2, 'agent', 3, '一般3-5个工作日内到账，具体以银行处理速度为准。', 'text', '2024-01-15 11:01:30'),
        (3, 'visitor', 3, '你好，我想咨询一下技术对接的问题', 'text', '2024-01-15 11:30:00')");

    echo "演示数据填充完成！\n";
    echo "测试账号：\n";
    echo "  管理员: admin / 123456\n";
    echo "  客服01: agent01 / 123456\n";
    echo "  客服02: agent02 / 123456\n";
    echo "  客服03: agent03 / 123456\n";

}
catch (PDOException $e) {
    echo "数据库错误: " . $e->getMessage() . "\n";
    exit(1);
}