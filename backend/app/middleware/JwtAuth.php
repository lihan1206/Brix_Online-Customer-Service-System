<?php
// +----------------------------------------------------------------------
// | JWT 认证中间件
// +----------------------------------------------------------------------

namespace app\middleware;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use think\facade\Log;

class JwtAuth
{
    public function handle($request, \Closure $next)
    {
        $token = $request->header('Authorization', '');
        if (strpos($token, 'Bearer ') === 0) {
            $token = substr($token, 7);
        }

        if (empty($token)) {
            return json(['code' => 401, 'msg' => '请先登录', 'data' => null], 401);
        }

        try {
            $secret = env('jwt.secret', 'customer_service_jwt_secret_key_2024');
            $decoded = JWT::decode($token, new Key($secret, 'HS256'));
            $request->userId = $decoded->user_id;
            $request->userRole = $decoded->role;
            $request->username = $decoded->username;
        }
        catch (\Exception $e) {
            Log::error('JWT验证失败: ' . $e->getMessage());
            return json(['code' => 401, 'msg' => '登录已过期，请重新登录', 'data' => null], 401);
        }

        return $next($request);
    }
}