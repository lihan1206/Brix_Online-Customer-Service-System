<?php
// +----------------------------------------------------------------------
// | 用户模型
// +----------------------------------------------------------------------

namespace app\model;

use think\Model;

class User extends Model
{
    protected $table = 'users';

    protected $hidden = ['password'];

    protected $type = [
        'id' => 'integer',
        'max_sessions' => 'integer',
    ];

    /**
     * 获取用户的活跃会话数
     */
    public function getActiveSessionCountAttr($value, $data)
    {
        return ChatSession::where('agent_id', $data['id'])
            ->where('status', 'active')
            ->count();
    }

    /**
     * 关联会话
     */
    public function sessions()
    {
        return $this->hasMany(ChatSession::class , 'agent_id');
    }
}