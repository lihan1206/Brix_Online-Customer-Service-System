<?php
// +----------------------------------------------------------------------
// | 日志配置
// +----------------------------------------------------------------------

return [
    'default' => env('log.channel', 'file'),
    'channels' => [
        'file' => [
            'type' => 'file',
            'path' => '',
            'single' => false,
            'apart_level' => [],
            'max_files' => 0,
            'json' => false,
            'processor' => null,
            'close' => false,
            'format' => '[%s][%s] %s',
            'realtime_write' => false,
        ],
    ],
];