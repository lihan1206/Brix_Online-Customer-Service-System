<?php
// +----------------------------------------------------------------------
// | WebSocket 服务启动脚本
// +----------------------------------------------------------------------

require __DIR__ . '/vendor/autoload.php';

use Workerman\Worker;
use app\websocket\ChatHandler;

$ws_worker = new Worker('websocket://0.0.0.0:2346');
$ws_worker->count = 2;
$ws_worker->name = 'CustomerServiceWS';

$handler = new ChatHandler();

$ws_worker->onConnect = [$handler, 'onConnect'];
$ws_worker->onMessage = [$handler, 'onMessage'];
$ws_worker->onClose = [$handler, 'onClose'];

Worker::runAll();