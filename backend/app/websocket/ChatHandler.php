<?php
// +----------------------------------------------------------------------
// | WebSocket 聊天处理器
// +----------------------------------------------------------------------

namespace app\websocket;

use Workerman\Connection\TcpConnection;

class ChatHandler
{
    /**
     * 已认证的连接 [connectionId => ['type' => 'agent|visitor', 'id' => userId, 'connection' => conn]]
     */
    private $clients = [];

    /**
     * 会话订阅 [sessionId => [connectionId => connection]]
     */
    private $sessionSubscribers = [];

    /**
     * PDO 连接
     */
    private $pdo = null;

    private function getDb()
    {
        if ($this->pdo === null) {
            $host = getenv('DB_HOST') ?: 'db';
            $port = getenv('DB_PORT') ?: '3306';
            $dbname = getenv('DB_NAME') ?: 'customer_service';
            $user = getenv('DB_USER') ?: 'root';
            $pass = getenv('DB_PASS') ?: 'root';

            $this->pdo = new \PDO(
                "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4",
                $user,
                $pass,
            [\PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION]
                );
        }
        return $this->pdo;
    }

    public function onConnect(TcpConnection $connection)
    {
        $connection->send(json_encode([
            'type' => 'connected',
            'msg' => '连接成功',
        ], JSON_UNESCAPED_UNICODE));
    }

    public function onMessage(TcpConnection $connection, $data)
    {
        $msg = json_decode($data, true);
        if (!$msg || !isset($msg['type'])) {
            $connection->send(json_encode(['type' => 'error', 'msg' => '无效消息格式'], JSON_UNESCAPED_UNICODE));
            return;
        }

        switch ($msg['type']) {
            case 'auth':
                $this->handleAuth($connection, $msg);
                break;
            case 'join':
                $this->handleJoin($connection, $msg);
                break;
            case 'message':
                $this->handleMessage($connection, $msg);
                break;
            case 'ping':
                $connection->send(json_encode(['type' => 'pong']));
                break;
        }
    }

    public function onClose(TcpConnection $connection)
    {
        $connId = $connection->id;

        // 从所有会话订阅中移除
        foreach ($this->sessionSubscribers as $sessionId => &$subscribers) {
            unset($subscribers[$connId]);
        }

        // 如果是客服，更新为离线
        if (isset($this->clients[$connId]) && $this->clients[$connId]['type'] === 'agent') {
            try {
                $db = $this->getDb();
                $stmt = $db->prepare("UPDATE users SET status = 'offline' WHERE id = ?");
                $stmt->execute([$this->clients[$connId]['id']]);
            }
            catch (\Exception $e) {
            // 静默处理
            }
        }

        unset($this->clients[$connId]);
    }

    private function handleAuth(TcpConnection $connection, array $msg)
    {
        $connId = $connection->id;

        if (isset($msg['role']) && $msg['role'] === 'visitor') {
            $visitorKey = $msg['visitor_key'] ?? '';
            if (empty($visitorKey)) {
                $connection->send(json_encode(['type' => 'error', 'msg' => '访客标识不能为空'], JSON_UNESCAPED_UNICODE));
                return;
            }
            try {
                $db = $this->getDb();
                $stmt = $db->prepare("SELECT id FROM visitors WHERE visitor_key = ?");
                $stmt->execute([$visitorKey]);
                $visitor = $stmt->fetch(\PDO::FETCH_ASSOC);

                if ($visitor) {
                    $this->clients[$connId] = [
                        'type' => 'visitor',
                        'id' => (int)$visitor['id'],
                        'connection' => $connection,
                    ];
                    $connection->send(json_encode([
                        'type' => 'auth_success',
                        'user_id' => (int)$visitor['id'],
                        'role' => 'visitor',
                    ], JSON_UNESCAPED_UNICODE));
                }
                else {
                    $connection->send(json_encode(['type' => 'error', 'msg' => '访客不存在'], JSON_UNESCAPED_UNICODE));
                }
            }
            catch (\Exception $e) {
                $connection->send(json_encode(['type' => 'error', 'msg' => '认证失败'], JSON_UNESCAPED_UNICODE));
            }
        }
        else {
            // Agent auth via token (simplified: just use user_id)
            $userId = (int)($msg['user_id'] ?? 0);
            if ($userId <= 0) {
                $connection->send(json_encode(['type' => 'error', 'msg' => '用户ID无效'], JSON_UNESCAPED_UNICODE));
                return;
            }

            try {
                $db = $this->getDb();
                $stmt = $db->prepare("SELECT id, nickname FROM users WHERE id = ?");
                $stmt->execute([$userId]);
                $user = $stmt->fetch(\PDO::FETCH_ASSOC);

                if ($user) {
                    $this->clients[$connId] = [
                        'type' => 'agent',
                        'id' => (int)$user['id'],
                        'connection' => $connection,
                    ];

                    $stmt = $db->prepare("UPDATE users SET status = 'online' WHERE id = ?");
                    $stmt->execute([$userId]);

                    $connection->send(json_encode([
                        'type' => 'auth_success',
                        'user_id' => (int)$user['id'],
                        'role' => 'agent',
                    ], JSON_UNESCAPED_UNICODE));
                }
                else {
                    $connection->send(json_encode(['type' => 'error', 'msg' => '用户不存在'], JSON_UNESCAPED_UNICODE));
                }
            }
            catch (\Exception $e) {
                $connection->send(json_encode(['type' => 'error', 'msg' => '认证失败'], JSON_UNESCAPED_UNICODE));
            }
        }
    }

    private function handleJoin(TcpConnection $connection, array $msg)
    {
        $sessionId = (int)($msg['session_id'] ?? 0);
        $connId = $connection->id;

        if ($sessionId <= 0) {
            $connection->send(json_encode(['type' => 'error', 'msg' => '无效的会话ID'], JSON_UNESCAPED_UNICODE));
            return;
        }

        if (!isset($this->sessionSubscribers[$sessionId])) {
            $this->sessionSubscribers[$sessionId] = [];
        }

        $this->sessionSubscribers[$sessionId][$connId] = $connection;

        $connection->send(json_encode([
            'type' => 'joined',
            'session_id' => $sessionId,
        ], JSON_UNESCAPED_UNICODE));
    }

    private function handleMessage(TcpConnection $connection, array $msg)
    {
        $connId = $connection->id;
        $sessionId = (int)($msg['session_id'] ?? 0);
        $content = $msg['content'] ?? '';

        if (!isset($this->clients[$connId])) {
            $connection->send(json_encode(['type' => 'error', 'msg' => '请先认证'], JSON_UNESCAPED_UNICODE));
            return;
        }

        if ($sessionId <= 0 || empty($content)) {
            $connection->send(json_encode(['type' => 'error', 'msg' => '参数不完整'], JSON_UNESCAPED_UNICODE));
            return;
        }

        $client = $this->clients[$connId];
        $senderType = $client['type'];
        $senderId = $client['id'];

        try {
            // 存储消息到数据库
            $db = $this->getDb();
            $stmt = $db->prepare(
                "INSERT INTO messages (session_id, sender_type, sender_id, content, msg_type, created_at) VALUES (?, ?, ?, ?, 'text', NOW())"
            );
            $stmt->execute([$sessionId, $senderType, $senderId, $content]);
            $messageId = (int)$db->lastInsertId();

            $messageData = [
                'type' => 'new_message',
                'message' => [
                    'id' => $messageId,
                    'session_id' => $sessionId,
                    'sender_type' => $senderType,
                    'sender_id' => $senderId,
                    'content' => $content,
                    'msg_type' => 'text',
                    'created_at' => date('Y-m-d H:i:s'),
                ],
            ];
            $payload = json_encode($messageData, JSON_UNESCAPED_UNICODE);

            $sentToConns = [];
            // 广播给所有订阅者
            if (isset($this->sessionSubscribers[$sessionId])) {
                foreach ($this->sessionSubscribers[$sessionId] as $subConnId => $subConn) {
                    $subConn->send($payload);
                    $sentToConns[$subConnId] = true;
                }
            }

            // 获取 session agent_id
            $stmt = $db->prepare('SELECT agent_id FROM chat_sessions WHERE id = ?');
            $stmt->execute([$sessionId]);
            $sessionInfo = $stmt->fetch(\PDO::FETCH_ASSOC);
            $agentId = $sessionInfo ? $sessionInfo['agent_id'] : null;

            // 广播给负责的客服，或所有客服（如果未分配）
            foreach ($this->clients as $cId => $client) {
                if ($client['type'] === 'agent' && !isset($sentToConns[$cId])) {
                    if (!$agentId || $agentId == $client['id']) {
                        $client['connection']->send($payload);
                    }
                }
            }
        }
        catch (\Exception $e) {
            $connection->send(json_encode(['type' => 'error', 'msg' => '消息发送失败'], JSON_UNESCAPED_UNICODE));
        }
    }
}