<?php
// +----------------------------------------------------------------------
// | 聊天服务
// +----------------------------------------------------------------------

namespace app\service;

use app\model\Message;
use app\model\ChatSession;
use think\facade\Db;
use think\facade\Log;

class ChatService
{
    /**
     * 发送消息
     */
    public function sendMessage(int $sessionId, string $senderType, int $senderId, string $content, string $msgType = 'text'): array
    {
        $session = ChatSession::find($sessionId);
        if (!$session) {
            throw new \Exception('会话不存在');
        }

        if ($session->status === 'closed') {
            throw new \Exception('会话已关闭');
        }

        $message = Message::create([
            'session_id' => $sessionId,
            'sender_type' => $senderType,
            'sender_id' => $senderId,
            'content' => $content,
            'msg_type' => $msgType,
        ]);

        Log::info("消息发送: session={$sessionId}, type={$senderType}, id={$senderId}");

        return $message->toArray();
    }

    /**
     * 获取消息历史
     */
    public function getHistory(int $sessionId, int $page = 1, int $pageSize = 50): array
    {
        $total = Message::where('session_id', $sessionId)->count();

        $messages = Message::where('session_id', $sessionId)
            ->order('created_at', 'asc')
            ->page($page, $pageSize)
            ->select()
            ->toArray();

        return [
            'list' => $messages,
            'total' => $total,
            'page' => $page,
            'page_size' => $pageSize,
        ];
    }

    /**
     * 获取统计数据
     */
    public function getStats(): array
    {
        $today = date('Y-m-d');

        return [
            'total_sessions' => ChatSession::count(),
            'active_sessions' => ChatSession::where('status', 'active')->count(),
            'waiting_sessions' => ChatSession::where('status', 'waiting')->count(),
            'today_sessions' => ChatSession::whereDay('started_at', $today)->count(),
            'total_messages' => Message::count(),
            'today_messages' => Message::whereDay('created_at', $today)->count(),
            'online_agents' => Db::name('users')->where('status', 'online')->count(),
            'total_agents' => Db::name('users')->count(),
            'total_visitors' => Db::name('visitors')->count(),
        ];
    }
}