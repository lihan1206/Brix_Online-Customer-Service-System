<?php
// +----------------------------------------------------------------------
// | 消息验证器
// +----------------------------------------------------------------------

namespace app\validate;

use think\Validate;

class MessageValidate extends Validate
{
    protected $rule = [
        'session_id' => 'require|integer|gt:0',
        'content' => 'require|max:5000',
        'msg_type' => 'in:text,image,file',
    ];

    protected $message = [
        'session_id.require' => '会话ID不能为空',
        'session_id.integer' => '会话ID格式错误',
        'session_id.gt' => '会话ID格式错误',
        'content.require' => '消息内容不能为空',
        'content.max' => '消息内容不能超过5000个字符',
        'msg_type.in' => '消息类型不正确',
    ];
}