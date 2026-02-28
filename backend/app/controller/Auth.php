<?php
// +----------------------------------------------------------------------
// | 认证控制器
// +----------------------------------------------------------------------

namespace app\controller;

use app\BaseController;
use app\service\AuthService;
use think\facade\Log;

class Auth extends BaseController
{
    protected $authService;

    protected function initialize()
    {
        $this->authService = new AuthService();
    }

    /**
     * 登录
     * POST /api/auth/login
     */
    public function login()
    {
        $data = $this->request->post();
        $this->validate($data, 'app\validate\UserValidate.login');

        try {
            $result = $this->authService->login($data['username'], $data['password']);
            return $this->success($result, '登录成功');
        }
        catch (\Exception $e) {
            Log::error('登录失败: ' . $e->getMessage());
            return $this->error($e->getMessage());
        }
    }

    /**
     * 注册
     * POST /api/auth/register
     */
    public function register()
    {
        $data = $this->request->post();
        $this->validate($data, 'app\validate\UserValidate.register');

        try {
            $result = $this->authService->register(
                $data['username'],
                $data['password'],
                $data['nickname'],
                $data['role'] ?? 'agent'
            );
            return $this->success($result, '注册成功');
        }
        catch (\Exception $e) {
            Log::error('注册失败: ' . $e->getMessage());
            return $this->error($e->getMessage());
        }
    }

    /**
     * 获取当前用户信息
     * GET /api/auth/info
     */
    public function info()
    {
        try {
            $userId = $this->request->userId;
            $info = $this->authService->getUserInfo($userId);
            if (!$info) {
                return $this->error('用户不存在', 404);
            }
            return $this->success($info);
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }

    /**
     * 退出登录
     * POST /api/auth/logout
     */
    public function logout()
    {
        try {
            $userId = $this->request->userId;
            $user = \app\model\User::find($userId);
            if ($user) {
                $user->status = 'offline';
                $user->save();
            }
            return $this->success(null, '已退出登录');
        }
        catch (\Exception $e) {
            return $this->error($e->getMessage());
        }
    }
}