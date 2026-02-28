<?php
// +----------------------------------------------------------------------
// | 管理员权限中间件
// +----------------------------------------------------------------------

namespace app\middleware;

class AdminAuth
{
    public function handle($request, \Closure $next)
    {
        // 检查用户角色是否为管理员
        if (!isset($request->userRole) || $request->userRole !== 'admin') {
            return json([
                'code' => 403,
                'msg' => '无权访问，仅限管理员',
                'data' => null
            ], 403);
        }

        return $next($request);
    }
}
