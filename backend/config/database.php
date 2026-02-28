<?php
// +----------------------------------------------------------------------
// | 数据库配置
// +----------------------------------------------------------------------

return [
    'default' => env('database.driver', 'mysql'),
    'connections' => [
        'mysql' => [
            'type' => env('database.type', 'mysql'),
            'hostname' => env('database.hostname', 'db'),
            'database' => env('database.database', 'customer_service'),
            'username' => env('database.username', 'root'),
            'password' => env('database.password', 'root'),
            'hostport' => env('database.hostport', '3306'),
            'charset' => 'utf8mb4',
            'prefix' => '',
            'deploy' => 0,
            'rw_separate' => false,
            'master_num' => 1,
            'fields_strict' => true,
            'break_reconnect' => false,
            'trigger_sql' => env('app.debug', true),
            'fields_cache' => false,
        ],
    ],
];