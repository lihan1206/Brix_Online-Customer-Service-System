<?php
// +----------------------------------------------------------------------
// | 访客 API 控制器 (无需认证)
// +----------------------------------------------------------------------

namespace app\controller;

use app\BaseController;
use app\service\SessionService;
use app\service\ChatService;
use think\facade\Log;

class VisitorApi extends BaseController
{
    protected $sessionService;
    protected $chatService;

    protected function initialize()
    {
        $this->sessionService = new SessionService();
        $this->chatService = new ChatService();
    }

    /**
     * 访客初始化
     * POST /api/visitor/init
     */
    public function init()
    {
        try {
            $visitorKey = $this->request->post('visitor_key', '');
            $name = $this->request->post('name', '');

            if (empty($visitorKey)) {
                $visitorKey = 'v_' . md5(uniqid(mt_rand(), true));
            }

            $visitor = $this->sessionService->initVisitor(
                $visitorKey,
                $name,
                $this->request->ip(),
                $this->request->header('user-agent', '')
            );

            return $this->success($visitor);
        }
        catch (\Exception $e) {
            Log::error('访客初始化失败: ' . $e->getMessage());
            return $this->error($e->getMessage());
        }
    }

    /**
     * 访客创建会话
     * POST /api/visitor/session
     */
    public function createSession()
    {
        try {
            $visitorId = (int)$this->request->post('visitor_id');
            if ($visitorId <= 0) {
                return $this->error('访客ID无效');
            }

            $session = $this->sessionService->createSession($visitorId);
            return $this->success($session, '会话已创建');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 访客发送消息
     * POST /api/visitor/message
     */
    public function sendMessage()
    {
        try {
            $sessionId = (int)$this->request->post('session_id');
            $content = $this->request->post('content', '');
            $visitorId = (int)$this->request->post('visitor_id');
            $msgType = $this->request->post('msg_type', 'text');

            if (empty($content)) {
                return $this->error('消息内容不能为空');
            }

            $message = $this->chatService->sendMessage(
                $sessionId, 'visitor', $visitorId, $content, $msgType
            );

            return $this->success($message, '发送成功');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 访客获取消息历史
     * GET /api/visitor/messages/:session_id
     */
    public function getMessages()
    {
        try {
            $sessionId = (int)$this->request->param('session_id');
            $page = (int)$this->request->get('page', 1);

            $result = $this->chatService->getHistory($sessionId, $page);
            return $this->success($result);
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }
}