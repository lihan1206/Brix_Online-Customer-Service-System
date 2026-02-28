<?php
// +----------------------------------------------------------------------
// | 用户验证器
// +----------------------------------------------------------------------

namespace app\validate;

use think\Validate;

class UserValidate extends Validate
{
    protected $rule = [
        'username' => 'require|min:3|max:50|alphaDash',
        'password' => 'require|min:6|max:32',
        'nickname' => 'require|max:50',
    ];

    protected $message = [
        'username.require' => '用户名不能为空',
        'username.min' => '用户名至少3个字符',
        'username.max' => '用户名最多50个字符',
        'username.alphaDash' => '用户名只能包含字母、数字、下划线和破折号',
        'password.require' => '密码不能为空',
        'password.min' => '密码至少6个字符',
        'password.max' => '密码最多32个字符',
        'nickname.require' => '昵称不能为空',
        'nickname.max' => '昵称最多50个字符',
    ];

    protected $scene = [
        'login' => ['username', 'password'],
        'register' => ['username', 'password', 'nickname'],
    ];
}