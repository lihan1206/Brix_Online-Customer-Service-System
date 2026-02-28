<?php
// +----------------------------------------------------------------------
// | 认证服务
// +----------------------------------------------------------------------

namespace app\service;

use app\model\User;
use Firebase\JWT\JWT;
use think\facade\Log;

class AuthService
{
    /**
     * 用户登录
     */
    public function login(string $username, string $password): array
    {
        $user = User::where('username', $username)->find();

        if (!$user) {
            throw new \Exception('用户不存在');
        }

        if (!password_verify($password, $user->getData('password'))) {
            throw new \Exception('密码错误');
        }

        // 更新在线状态
        $user->status = 'online';
        $user->save();

        $token = $this->generateToken($user);

        Log::info("用户登录成功: {$username}");

        return [
            'token' => $token,
            'userInfo' => $user->toArray(),
        ];
    }

    /**
     * 用户注册
     */
    public function register(string $username, string $password, string $nickname, string $role = 'agent'): array
    {
        $exists = User::where('username', $username)->find();
        if ($exists) {
            throw new \Exception('用户名已存在');
        }

        $user = User::create([
            'username' => $username,
            'password' => password_hash($password, PASSWORD_BCRYPT),
            'nickname' => $nickname,
            'role' => $role,
            'status' => 'online',
        ]);

        $token = $this->generateToken($user);

        Log::info("用户注册成功: {$username}");

        return [
            'token' => $token,
            'userInfo' => $user->hidden(['password'])->toArray(),
        ];
    }

    /**
     * 生成 JWT Token
     */
    private function generateToken(User $user): string
    {
        $secret = env('jwt.secret', 'customer_service_jwt_secret_key_2024');
        $payload = [
            'user_id' => $user->id,
            'username' => $user->username,
            'role' => $user->role,
            'iat' => time(),
            'exp' => time() + (int)env('jwt.expire', 86400),
        ];

        return JWT::encode($payload, $secret, 'HS256');
    }

    /**
     * 获取用户信息
     */
    public function getUserInfo(int $userId): ?array
    {
        $user = User::find($userId);
        return $user ? $user->toArray() : null;
    }
}