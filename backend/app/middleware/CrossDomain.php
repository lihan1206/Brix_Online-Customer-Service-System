<?php
// +----------------------------------------------------------------------
// | 跨域中间件
// +----------------------------------------------------------------------

namespace app\middleware;

use think\Response;

class CrossDomain
{
    public function handle($request, \Closure $next)
    {
        // OPTIONS 预检请求直接返回
        if ($request->method(true) === 'OPTIONS') {
            $response = Response::create('', 'html', 204);
        }
        else {
            $response = $next($request);
        }

        $response->header([
            'Access-Control-Allow-Origin' => '*',
            'Access-Control-Allow-Headers' => 'Authorization, Content-Type, If-Match, If-Modified-Since, If-None-Match, If-Unmodified-Since, X-Requested-With, Token',
            'Access-Control-Allow-Methods' => 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
            'Access-Control-Max-Age' => '3600',
            'Access-Control-Allow-Credentials' => 'true',
        ]);

        return $response;
    }
}