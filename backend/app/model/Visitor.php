<?php
// +----------------------------------------------------------------------
// | 访客模型
// +----------------------------------------------------------------------

namespace app\model;

use think\Model;

class Visitor extends Model
{
    protected $table = 'visitors';

    protected $type = [
        'id' => 'integer',
    ];

    /**
     * 关联会话
     */
    public function sessions()
    {
        return $this->hasMany(ChatSession::class , 'visitor_id');
    }
}