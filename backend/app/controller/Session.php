<?php
// +----------------------------------------------------------------------
// | 会话控制器
// +----------------------------------------------------------------------

namespace app\controller;

use app\BaseController;
use app\service\SessionService;
use think\facade\Log;

class Session extends BaseController
{
    protected $sessionService;

    protected function initialize()
    {
        $this->sessionService = new SessionService();
    }

    /**
     * 获取会话列表
     * GET /api/session/list
     */
    public function list()
    {
        try {
            $userId = $this->request->userId;
            $role = $this->request->userRole;

            if ($role === 'admin') {
                $status = $this->request->get('status', '');
                $sessions = $this->sessionService->getAllSessions($status);
            }
            else {
                $sessions = $this->sessionService->getAgentSessions($userId);
            }

            return $this->success($sessions);
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 关闭会话
     * PUT /api/session/close/:id
     */
    public function close()
    {
        try {
            $id = (int)$this->request->param('id');
            $this->sessionService->closeSession($id);
            return $this->success(null, '会话已关闭');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 删除会话
     * DELETE /api/session/:id
     */
    public function delete()
    {
        try {
            $id = (int)$this->request->param('id');
            $this->sessionService->deleteSession($id);
            return $this->success(null, '会话已删除');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 接入会话
     * PUT /api/session/accept/:id
     */
    public function accept()
    {
        try {
            $id = (int)$this->request->param('id');
            $agentId = $this->request->userId;
            $session = $this->sessionService->acceptSession($id, $agentId);
            return $this->success($session, '已接入会话');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }
}