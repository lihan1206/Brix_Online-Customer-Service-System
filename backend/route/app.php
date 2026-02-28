<?php
// +----------------------------------------------------------------------
// | 路由定义
// +----------------------------------------------------------------------

use think\facade\Route;

// 公开接口 (无需认证)
Route::group('api', function () {
    // 认证
    Route::post('auth/login', 'Auth/login');
    Route::post('auth/register', 'Auth/register');

    // 访客接口
    Route::post('visitor/init', 'VisitorApi/init');
    Route::post('visitor/session', 'VisitorApi/createSession');
    Route::post('visitor/message', 'VisitorApi/sendMessage');
    Route::get('visitor/messages/:session_id', 'VisitorApi/getMessages');
});

// 需要认证的接口
Route::group('api', function () {
    // 用户信息
    Route::get('auth/info', 'Auth/info');
    Route::post('auth/logout', 'Auth/logout');

    // 会话管理
    Route::get('session/list', 'Session/list');
    Route::put('session/close/:id', 'Session/close');
    Route::delete('session/:id', 'Session/delete');
    Route::put('session/accept/:id', 'Session/accept');

    // 消息
    Route::post('message/send', 'Chat/send');
    Route::get('message/history/:session_id', 'Chat/history');

    // 客服状态更新（所有客服可用）
    Route::put('agent/status', 'Agent/updateStatus');

    // 统计面板
    Route::get('dashboard/stats', 'Dashboard/stats');
})->middleware(\app\middleware\JwtAuth::class);

// 管理员专用接口
Route::group('api', function () {
    // 客服管理（仅管理员）
    Route::get('agent/list', 'Agent/list');
    Route::put('agent/:id', 'Agent/update');
    Route::delete('agent/:id', 'Agent/delete');
})->middleware([\app\middleware\JwtAuth::class, \app\middleware\AdminAuth::class]);

// OPTIONS 预检请求
Route::options('api/:path', function () {
    return response('', 204);
})->pattern(['path' => '.*']);

// 默认首页
Route::get('/', function () {
    return json([
    'code' => 200,
    'msg' => '在线客服系统 API',
    'data' => ['version' => '1.0.0'],
    ]);
});