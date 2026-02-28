<?php
// +----------------------------------------------------------------------
// | 应用异常处理类
// +----------------------------------------------------------------------

namespace app;

use think\db\exception\DataNotFoundException;
use think\db\exception\ModelNotFoundException;
use think\exception\Handle;
use think\exception\HttpException;
use think\exception\HttpResponseException;
use think\exception\ValidateException;
use think\Response;
use Throwable;

class ExceptionHandle extends Handle
{
    /**
     * 不需要记录信息的异常类列表
     */
    protected $ignoreReport = [
        HttpException::class ,
        HttpResponseException::class ,
        ModelNotFoundException::class ,
        DataNotFoundException::class ,
        ValidateException::class ,
    ];

    /**
     * 记录异常信息
     */
    public function report(Throwable $exception): void
    {
        parent::report($exception);
    }

    /**
     * Render 异常为 JSON 响应
     */
    public function render($request, Throwable $e): Response
    {
        // 验证异常
        if ($e instanceof ValidateException) {
            return json([
                'code' => 422,
                'msg' => $e->getError(),
                'data' => null
            ], 422);
        }

        // HTTP 异常
        if ($e instanceof HttpException) {
            return json([
                'code' => $e->getStatusCode(),
                'msg' => $e->getMessage(),
                'data' => null
            ], $e->getStatusCode());
        }

        // 数据未找到
        if ($e instanceof ModelNotFoundException || $e instanceof DataNotFoundException) {
            return json([
                'code' => 404,
                'msg' => '数据不存在',
                'data' => null
            ], 404);
        }

        // 其他异常
        return json([
            'code' => 500,
            'msg' => env('app.debug') ? $e->getMessage() : '服务器内部错误',
            'data' => null
        ], 500);
    }
}