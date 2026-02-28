<?php
// +----------------------------------------------------------------------
// | 会话服务
// +----------------------------------------------------------------------

namespace app\service;

use app\model\ChatSession;
use app\model\User;
use app\model\Visitor;
use think\facade\Db;
use think\facade\Log;

class SessionService
{
    /**
     * 创建/获取访客
     */
    public function initVisitor(string $visitorKey, string $name = '', string $ip = '', string $userAgent = ''): array
    {
        $visitor = Visitor::where('visitor_key', $visitorKey)->find();

        if (!$visitor) {
            $visitor = Visitor::create([
                'visitor_key' => $visitorKey,
                'name' => $name ?: '访客_' . substr($visitorKey, 0, 6),
                'ip' => $ip,
                'user_agent' => $userAgent,
            ]);
            Log::info("新访客创建: {$visitorKey}");
        }

        return $visitor->toArray();
    }

    /**
     * 创建会话并分配客服
     */
    public function createSession(int $visitorId): array
    {
        // 检查是否有未关闭的会话
        $existing = ChatSession::where('visitor_id', $visitorId)
            ->whereIn('status', ['waiting', 'active'])
            ->find();

        if ($existing) {
            return $existing->toArray();
        }

        // 寻找可用客服 (在线且会话数未满)
        $agent = $this->findAvailableAgent();

        $session = ChatSession::create([
            'visitor_id' => $visitorId,
            'agent_id' => $agent ? $agent->id : null,
            'status' => $agent ? 'active' : 'waiting',
        ]);

        if ($agent) {
            Log::info("会话 {$session->id} 已分配给客服 {$agent->nickname}");
        }
        else {
            Log::info("会话 {$session->id} 等待分配客服");
        }

        return $session->toArray();
    }

    /**
     * 寻找可用客服
     */
    private function findAvailableAgent(): ?User
    {
        $agents = User::where('status', 'online')
            ->whereIn('role', ['admin', 'agent'])
            ->select();

        foreach ($agents as $agent) {
            $activeCount = ChatSession::where('agent_id', $agent->id)
                ->where('status', 'active')
                ->count();
            if ($activeCount < $agent->max_sessions) {
                return $agent;
            }
        }

        return null;
    }

    /**
     * 获取会话列表 (客服视角)
     */
    public function getAgentSessions(int $agentId): array
    {
        $sessions = ChatSession::whereRaw("(agent_id = ? AND status = 'active') OR status = 'waiting'", [$agentId])
            ->with(['visitor'])
            ->order('started_at', 'desc')
            ->select()
            ->toArray();

        // 附加最后一条消息
        foreach ($sessions as $key => $session) {
            $sessions[$key]['last_message'] = Db::name('messages')
                ->where('session_id', $session['id'])
                ->order('created_at', 'desc')
                ->find() ?: null;
            $sessions[$key]['unread_count'] = Db::name('messages')
                ->where('session_id', $session['id'])
                ->where('sender_type', 'visitor')
                ->count();
        }

        return $sessions;
    }

    /**
     * 获取所有会话（管理员）
     */
    public function getAllSessions(string $status = ''): array
    {
        $query = ChatSession::with(['visitor', 'agent']);

        if ($status) {
            $query->where('status', $status);
        }

        $sessions = $query->order('started_at', 'desc')
            ->select()
            ->toArray();

        // 附加最后一条消息
        foreach ($sessions as $key => $session) {
            $sessions[$key]['last_message'] = Db::name('messages')
                ->where('session_id', $session['id'])
                ->order('created_at', 'desc')
                ->find() ?: null;
            $sessions[$key]['unread_count'] = Db::name('messages')
                ->where('session_id', $session['id'])
                ->where('sender_type', 'visitor')
                ->count();
        }

        return $sessions;
    }

    /**
     * 关闭会话
     */
    public function closeSession(int $sessionId): bool
    {
        $session = ChatSession::find($sessionId);
        if (!$session) {
            throw new \Exception('会话不存在');
        }

        $session->status = 'closed';
        $session->closed_at = date('Y-m-d H:i:s');
        $session->save();

        Log::info("会话 {$sessionId} 已关闭");

        return true;
    }

    /**
     * 删除会话
     */
    public function deleteSession(int $sessionId): bool
    {
        $session = ChatSession::find($sessionId);
        if (!$session) {
            throw new \Exception('会话不存在');
        }

        $session->delete();
        Log::info("会话 {$sessionId} 已删除");

        return true;
    }

    /**
     * 接入等待中的会话
     */
    public function acceptSession(int $sessionId, int $agentId): array
    {
        $session = ChatSession::find($sessionId);
        if (!$session) {
            throw new \Exception('会话不存在');
        }

        $session->agent_id = $agentId;
        $session->status = 'active';
        $session->save();

        Log::info("客服 {$agentId} 接入会话 {$sessionId}");

        return $session->toArray();
    }
}