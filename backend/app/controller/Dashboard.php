<?php
// +----------------------------------------------------------------------
// | 数据概览控制器
// +----------------------------------------------------------------------

namespace app\controller;

use app\BaseController;
use app\service\ChatService;

class Dashboard extends BaseController
{
    /**
     * 获取统计数据
     * GET /api/dashboard/stats
     */
    public function stats()
    {
        try {
            $chatService = new ChatService();
            $stats = $chatService->getStats();
            return $this->success($stats);
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }
}