<?php
// +----------------------------------------------------------------------
// | 消息模型
// +----------------------------------------------------------------------

namespace app\model;

use think\Model;

class Message extends Model
{
    protected $table = 'messages';

    protected $type = [
        'id' => 'integer',
        'session_id' => 'integer',
        'sender_id' => 'integer',
    ];

    /**
     * 关联会话
     */
    public function session()
    {
        return $this->belongsTo(ChatSession::class , 'session_id');
    }
}