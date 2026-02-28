<?php
// +----------------------------------------------------------------------
// | 聊天消息控制器
// +----------------------------------------------------------------------

namespace app\controller;

use app\BaseController;
use app\service\ChatService;
use think\facade\Log;

class Chat extends BaseController
{
    protected $chatService;

    protected function initialize()
    {
        $this->chatService = new ChatService();
    }

    /**
     * 发送消息
     * POST /api/message/send
     */
    public function send()
    {
        $data = $this->request->post();
        $this->validate($data, 'app\validate\MessageValidate');

        try {
            $senderType = $this->request->userRole ? 'agent' : 'visitor';
            $senderId = $this->request->userId ?? 0;

            $message = $this->chatService->sendMessage(
                (int)$data['session_id'],
                $senderType,
                (int)$senderId,
                $data['content'],
                $data['msg_type'] ?? 'text'
            );

            return $this->success($message, '发送成功');
        }
        catch (\Exception $e) {
            Log::error('发送消息失败: ' . $e->getMessage());
            return $this->error($e->getMessage());
        }
    }

    /**
     * 获取消息历史
     * GET /api/message/history/:session_id
     */
    public function history()
    {
        try {
            $sessionId = (int)$this->request->param('session_id');
            $page = (int)$this->request->get('page', 1);
            $pageSize = (int)$this->request->get('page_size', 50);

            $result = $this->chatService->getHistory($sessionId, $page, $pageSize);
            return $this->success($result);
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }
}