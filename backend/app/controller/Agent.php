<?php
// +----------------------------------------------------------------------
// | 客服管理控制器
// +----------------------------------------------------------------------

namespace app\controller;

use app\BaseController;
use app\model\User;
use app\model\ChatSession;
use think\facade\Log;

class Agent extends BaseController
{
    /**
     * 获取客服列表
     * GET /api/agent/list
     */
    public function list()
    {
        try {
            $agents = User::order('created_at', 'desc')->select()->toArray();

            // 附加活跃会话数
            foreach ($agents as &$agent) {
                $agent['active_sessions'] = ChatSession::where('agent_id', $agent['id'])
                    ->where('status', 'active')
                    ->count();
            }

            return $this->success($agents);
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 更新客服状态
     * PUT /api/agent/status
     */
    public function updateStatus()
    {
        try {
            $userId = $this->request->userId;
            $status = $this->request->put('status');

            if (!in_array($status, ['online', 'offline', 'busy'])) {
                return $this->error('无效的状态值');
            }

            $user = User::find($userId);
            if (!$user) {
                return $this->error('用户不存在', 404);
            }

            $user->status = $status;
            $user->save();

            Log::info("客服 {$user->nickname} 状态更新为: {$status}");

            return $this->success(['status' => $status], '状态更新成功');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 删除客服
     * DELETE /api/agent/:id
     */
    public function delete()
    {
        try {
            $id = (int)$this->request->param('id');

            $user = User::find($id);
            if (!$user) {
                return $this->error('客服不存在', 404);
            }

            // 不允许删除自己
            if ($id === $this->request->userId) {
                return $this->error('不能删除自己的账号');
            }

            // 关闭该客服的所有活跃会话
            ChatSession::where('agent_id', $id)
                ->where('status', 'active')
                ->update([
                'status' => 'closed',
                'closed_at' => date('Y-m-d H:i:s'),
            ]);

            $user->delete();

            Log::info("客服已删除: ID={$id}, 用户名={$user->username}");

            return $this->success(null, '客服已删除');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 更新客服信息
     * PUT /api/agent/:id
     */
    public function update()
    {
        try {
            $id = (int)$this->request->param('id');
            $data = $this->request->put();

            $user = User::find($id);
            if (!$user) {
                return $this->error('客服不存在', 404);
            }

            $allowedFields = ['nickname', 'role', 'max_sessions'];
            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
                    $user->$field = $data[$field];
                }
            }

            // 如果提供了新密码
            if (!empty($data['password'])) {
                $user->password = password_hash($data['password'], PASSWORD_BCRYPT);
            }

            $user->save();

            return $this->success($user->toArray(), '更新成功');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }
}