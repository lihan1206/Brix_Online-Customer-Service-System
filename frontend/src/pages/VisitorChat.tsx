import { useState, useEffect, useRef, useCallback } from 'react';
import { Input, Button, message, Typography, Spin } from 'antd';
import { SendOutlined, CustomerServiceOutlined } from '@ant-design/icons';
import { visitorApi } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';
import MessageBubble from '../components/MessageBubble';

const { Title, Text } = Typography;

interface VisitorInfo {
    id: number;
    visitor_key: string;
    name: string;
}

interface SessionInfo {
    id: number;
    status: string;
    agent_id: number | null;
}

interface ChatMessage {
    id: number;
    session_id: number;
    sender_type: string;
    sender_id: number;
    content: string;
    msg_type: string;
    created_at: string;
}

export default function VisitorChat() {
    const [visitor, setVisitor] = useState<VisitorInfo | null>(null);
    const [session, setSession] = useState<SessionInfo | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;

    const handleWsMessage = useCallback(
        (msg: any) => {
            if (msg.type === 'new_message' && msg.message) {
                const newMsg = msg.message as ChatMessage;
                if (session && newMsg.session_id === session.id) {
                    setMessages((prev) => {
                        if (prev.some((m) => m.id === newMsg.id)) return prev;
                        return [...prev, newMsg];
                    });
                }
            }
        },
        [session]
    );

    const { connected, send: wsSend } = useWebSocket(wsUrl, handleWsMessage);

    useEffect(() => {
        initChat();
    }, []);

    // WebSocket 认证
    useEffect(() => {
        if (connected && visitor) {
            wsSend({ type: 'auth', role: 'visitor', visitor_key: visitor.visitor_key });
        }
    }, [connected, visitor, wsSend]);

    // 加入会话
    useEffect(() => {
        if (connected && session) {
            wsSend({ type: 'join', session_id: session.id });
        }
    }, [connected, session, wsSend]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const initChat = async () => {
        try {
            // 获取或创建访客身份
            let visitorKey = localStorage.getItem('visitor_key');
            if (!visitorKey) {
                visitorKey = 'v_' + Math.random().toString(36).substring(2, 15);
                localStorage.setItem('visitor_key', visitorKey);
            }

            const visitorRes: any = await visitorApi.init({ visitor_key: visitorKey });
            if (visitorRes.code === 200) {
                setVisitor(visitorRes.data);

                // 创建会话
                const sessionRes: any = await visitorApi.createSession(visitorRes.data.id);
                if (sessionRes.code === 200) {
                    setSession(sessionRes.data);

                    // 加载历史消息
                    const msgRes: any = await visitorApi.getMessages(sessionRes.data.id);
                    if (msgRes.code === 200) {
                        setMessages(msgRes.data?.list || []);
                    }
                }
            }
        } catch {
            message.error('初始化失败，请刷新重试');
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!inputValue.trim() || !session || !visitor) return;
        const content = inputValue.trim();
        setInputValue('');
        setSending(true);

        try {
            if (connected) {
                wsSend({
                    type: 'message',
                    session_id: session.id,
                    content,
                });
            } else {
                const res: any = await visitorApi.sendMessage({
                    session_id: session.id,
                    content,
                    visitor_id: visitor.id,
                });
                if (res.code === 200) {
                    setMessages((prev) => [...prev, res.data]);
                }
            }
        } catch {
            message.error('发送失败');
        } finally {
            setSending(false);
        }
    };

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}>
                <Spin size="large" />
            </div>
        );
    }

    return (
        <div
            style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: 480,
                    height: '85vh',
                    background: '#fff',
                    borderRadius: 20,
                    boxShadow: '0 25px 60px rgba(0, 0, 0, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                {/* 头部 */}
                <div
                    style={{
                        padding: '18px 24px',
                        background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                    }}
                >
                    <div
                        style={{
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            background: 'rgba(255,255,255,0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <CustomerServiceOutlined style={{ fontSize: 24 }} />
                    </div>
                    <div>
                        <Title level={5} style={{ color: '#fff', margin: 0 }}>
                            在线客服
                        </Title>
                        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                            {session?.status === 'active'
                                ? '客服已接入，请开始咨询'
                                : session?.status === 'waiting'
                                    ? '正在为您分配客服...'
                                    : '连接中...'}
                        </Text>
                    </div>
                    {connected && (
                        <div
                            style={{
                                marginLeft: 'auto',
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                background: '#4ade80',
                                boxShadow: '0 0 8px rgba(74, 222, 128, 0.5)',
                            }}
                        />
                    )}
                </div>

                {/* 消息区域 */}
                <div
                    style={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: '16px 20px',
                        background: '#fafbfe',
                    }}
                >
                    {/* 欢迎消息 */}
                    <div style={{ textAlign: 'center', padding: '12px 0 16px' }}>
                        <Text type="secondary" style={{ fontSize: 12, background: '#f0f0f0', padding: '4px 14px', borderRadius: 12 }}>
                            欢迎来到在线客服，有什么可以帮您的？
                        </Text>
                    </div>

                    {messages.map((msg) => (
                        <MessageBubble
                            key={msg.id}
                            content={msg.content}
                            senderType={msg.sender_type as any}
                            time={msg.created_at}
                            isOwn={msg.sender_type === 'visitor'}
                        />
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* 输入区域 */}
                <div
                    style={{
                        padding: '14px 18px',
                        borderTop: '1px solid #f0f0f0',
                        background: '#fff',
                        display: 'flex',
                        gap: 10,
                        alignItems: 'flex-end',
                    }}
                >
                    <Input.TextArea
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onPressEnter={(e) => {
                            if (!e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="输入您的问题..."
                        autoSize={{ minRows: 1, maxRows: 3 }}
                        style={{ borderRadius: 12 }}
                    />
                    <Button
                        type="primary"
                        icon={<SendOutlined />}
                        onClick={handleSend}
                        loading={sending}
                        style={{
                            borderRadius: 12,
                            height: 40,
                            minWidth: 40,
                            background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
                            border: 'none',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
