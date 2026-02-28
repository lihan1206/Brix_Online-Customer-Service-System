<?php
// +----------------------------------------------------------------------
// | 会话模型
// +----------------------------------------------------------------------

namespace app\model;

use think\Model;

class ChatSession extends Model
{
    protected $table = 'chat_sessions';

    protected $type = [
        'id' => 'integer',
        'visitor_id' => 'integer',
        'agent_id' => 'integer',
    ];

    /**
     * 关联访客
     */
    public function visitor()
    {
        return $this->belongsTo(Visitor::class , 'visitor_id');
    }

    /**
     * 关联客服
     */
    public function agent()
    {
        return $this->belongsTo(User::class , 'agent_id');
    }

    /**
     * 关联消息
     */
    public function messages()
    {
        return $this->hasMany(Message::class , 'session_id');
    }

    /**
     * 获取最后一条消息
     */
    public function getLastMessageAttr($value, $data)
    {
        $msg = Message::where('session_id', $data['id'])
            ->order('created_at', 'desc')
            ->find();
        return $msg ? $msg->toArray() : null;
    }

    /**
     * 获取未读消息数
     */
    public function getUnreadCountAttr($value, $data)
    {
        return Message::where('session_id', $data['id'])
            ->where('sender_type', 'visitor')
            ->count();
    }
}