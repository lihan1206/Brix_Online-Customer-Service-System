import { useState, useEffect, useRef, useCallback } from 'react';
import { Input, Button, Empty, Badge, Spin, Tooltip, Tag, message, Avatar } from 'antd';
import {
    SendOutlined,
    UserOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ReloadOutlined,
    CustomerServiceOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { sessionApi, messageApi } from '../services/api';
import { getUserInfo } from '../utils/auth';
import { useWebSocket } from '../hooks/useWebSocket';
import MessageBubble from '../components/MessageBubble';
import DeleteConfirm from '../components/DeleteConfirm';

interface Session {
    id: number;
    visitor_id: number;
    agent_id: number;
    status: string;
    started_at: string;
    visitor?: { id: number; name: string; visitor_key: string };
    last_message?: { content: string; created_at: string } | null;
    unread_count?: number;
}

interface Message {
    id: number;
    session_id: number;
    sender_type: string;
    sender_id: number;
    content: string;
    msg_type: string;
    created_at: string;
}

export default function Workbench() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [currentSession, setCurrentSession] = useState<Session | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [loadingSessions, setLoadingSessions] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);
    const [deleteModal, setDeleteModal] = useState<{ open: boolean; session: Session | null }>({
        open: false,
        session: null,
    });
    const [deleteLoading, setDeleteLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const userInfo = getUserInfo() as any;

    const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;

    const handleWsMessage = useCallback(
        (msg: any) => {
            if (msg.type === 'update_sessions') {
                loadSessions();
            } else if (msg.type === 'new_message' && msg.message) {
                const newMsg = msg.message as Message;
                if (currentSession && newMsg.session_id === currentSession.id) {
                    setMessages((prev) => {
                        if (prev.some((m) => m.id === newMsg.id)) return prev;
                        return [...prev, newMsg];
                    });
                }
                // 更新会话列表和最新消息
                loadSessions();
            }
        },
        [currentSession]
    );

    const { connected, send: wsSend } = useWebSocket(wsUrl, handleWsMessage);

    // WebSocket 认证
    useEffect(() => {
        if (connected && userInfo?.id) {
            wsSend({ type: 'auth', role: 'agent', user_id: userInfo.id });
        }
    }, [connected, userInfo?.id, wsSend]);

    // 加入会话房间
    useEffect(() => {
        if (connected && currentSession) {
            wsSend({ type: 'join', session_id: currentSession.id });
        }
    }, [connected, currentSession, wsSend]);

    useEffect(() => {
        loadSessions();
        const timer = setInterval(loadSessions, 10000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadSessions = async () => {
        try {
            const res: any = await sessionApi.getList();
            if (res.code === 200) {
                setSessions(res.data || []);
            }
        } catch {
            // 静默
        } finally {
            setLoadingSessions(false);
        }
    };

    const loadMessages = async (sessionId: number) => {
        setLoadingMessages(true);
        try {
            const res: any = await messageApi.getHistory(sessionId);
            if (res.code === 200) {
                setMessages(res.data?.list || []);
            }
        } catch {
            message.error('加载消息失败');
        } finally {
            setLoadingMessages(false);
        }
    };

    const selectSession = (session: Session) => {
        setCurrentSession(session);
        loadMessages(session.id);
    };

    const handleSend = async () => {
        if (!inputValue.trim() || !currentSession) return;
        const content = inputValue.trim();
        setInputValue('');
        setSending(true);

        try {
            // 通过 WebSocket 发送
            if (connected) {
                wsSend({
                    type: 'message',
                    session_id: currentSession.id,
                    content,
                });
            } else {
                // 降级到 HTTP
                const res: any = await messageApi.send({
                    session_id: currentSession.id,
                    content,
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

    const handleCloseSession = async (session: Session) => {
        try {
            const res: any = await sessionApi.close(session.id);
            if (res.code === 200) {
                message.success('会话已关闭');
                loadSessions();
                if (currentSession?.id === session.id) {
                    setCurrentSession(null);
                    setMessages([]);
                }
            }
        } catch {
            message.error('关闭失败');
        }
    };

    const handleAccept = async (session: Session) => {
        try {
            const res: any = await sessionApi.accept(session.id);
            if (res.code === 200) {
                message.success('已接入会话');
                loadSessions();
            }
        } catch {
            message.error('接入失败');
        }
    };

    const handleDeleteConfirm = async () => {
        if (!deleteModal.session) return;
        setDeleteLoading(true);
        try {
            const res: any = await sessionApi.delete(deleteModal.session.id);
            if (res.code === 200) {
                message.success('会话已删除');
                loadSessions();
                if (currentSession?.id === deleteModal.session.id) {
                    setCurrentSession(null);
                    setMessages([]);
                }
                setDeleteModal({ open: false, session: null });
            }
        } catch {
            message.error('删除失败');
        } finally {
            setDeleteLoading(false);
        }
    };

    const statusConfig: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
        active: { color: '#52c41a', text: '进行中', icon: <CheckCircleOutlined /> },
        waiting: { color: '#faad14', text: '等待中', icon: <ClockCircleOutlined /> },
        closed: { color: '#999', text: '已关闭', icon: <CloseCircleOutlined /> },
    };

    return (
        <div style={{ display: 'flex', height: 'calc(100vh - 148px)', gap: 16 }}>
            {/* 左侧会话列表 */}
            <div
                style={{
                    width: 320,
                    background: '#fff',
                    borderRadius: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                    overflow: 'hidden',
                }}
            >
                <div
                    style={{
                        padding: '16px 20px',
                        borderBottom: '1px solid #f0f0f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <span style={{ fontWeight: 600, fontSize: 16, color: '#1a1a2e' }}>
                        会话列表
                    </span>
                    <Tooltip title="刷新">
                        <Button
                            type="text"
                            icon={<ReloadOutlined />}
                            onClick={loadSessions}
                            size="small"
                        />
                    </Tooltip>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                    {loadingSessions ? (
                        <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
                    ) : sessions.length === 0 ? (
                        <Empty description="暂无会话" style={{ marginTop: 60 }} />
                    ) : (
                        sessions.map((session) => {
                            const sc = statusConfig[session.status] || statusConfig.active;
                            const isActive = currentSession?.id === session.id;
                            return (
                                <div
                                    key={session.id}
                                    onClick={() => selectSession(session)}
                                    style={{
                                        padding: '12px 14px',
                                        borderRadius: 10,
                                        cursor: 'pointer',
                                        marginBottom: 4,
                                        background: isActive
                                            ? 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)'
                                            : 'transparent',
                                        border: isActive ? '1px solid #C7D2FE' : '1px solid transparent',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isActive) e.currentTarget.style.background = '#fafafa';
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!isActive) e.currentTarget.style.background = 'transparent';
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <Badge dot color={sc.color} offset={[-2, 2]}>
                                            <Avatar
                                                icon={<UserOutlined />}
                                                size={40}
                                                style={{ background: '#e8e8f0', color: '#666' }}
                                            />
                                        </Badge>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontWeight: 600, fontSize: 14, color: '#333' }}>
                                                    {session.visitor?.name || `访客 #${session.visitor_id}`}
                                                </span>
                                                <Tag
                                                    color={sc.color}
                                                    style={{ borderRadius: 6, fontSize: 11, margin: 0, lineHeight: '18px' }}
                                                >
                                                    {sc.text}
                                                </Tag>
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 12,
                                                    color: '#999',
                                                    marginTop: 4,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {session.last_message?.content || '暂无消息'}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4, marginTop: 8 }}>
                                        {session.status === 'waiting' && (
                                            <Button
                                                type="primary"
                                                size="small"
                                                onClick={(e) => { e.stopPropagation(); handleAccept(session); }}
                                                style={{ borderRadius: 6, fontSize: 12 }}
                                            >
                                                接入
                                            </Button>
                                        )}
                                        {session.status === 'active' && (
                                            <Button
                                                size="small"
                                                onClick={(e) => { e.stopPropagation(); handleCloseSession(session); }}
                                                style={{ borderRadius: 6, fontSize: 12 }}
                                            >
                                                结束
                                            </Button>
                                        )}
                                        <Button
                                            size="small"
                                            danger
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setDeleteModal({ open: true, session });
                                            }}
                                            style={{ borderRadius: 6, fontSize: 12 }}
                                        >
                                            删除
                                        </Button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* 右侧聊天窗口 */}
            <div
                style={{
                    flex: 1,
                    background: '#fff',
                    borderRadius: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                    overflow: 'hidden',
                }}
            >
                {currentSession ? (
                    <>
                        {/* 聊天头部 */}
                        <div
                            style={{
                                padding: '14px 20px',
                                borderBottom: '1px solid #f0f0f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <Avatar icon={<UserOutlined />} style={{ background: '#4F46E5' }} />
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: 15 }}>
                                        {currentSession.visitor?.name || `访客 #${currentSession.visitor_id}`}
                                    </div>
                                    <div style={{ fontSize: 12, color: '#999' }}>
                                        会话开始于 {dayjs(currentSession.started_at).format('MM-DD HH:mm')}
                                    </div>
                                </div>
                            </div>
                            <Tag color={statusConfig[currentSession.status]?.color}>
                                {statusConfig[currentSession.status]?.text}
                            </Tag>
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
                            {loadingMessages ? (
                                <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
                            ) : messages.length === 0 ? (
                                <Empty description="暂无消息" style={{ marginTop: 80 }} />
                            ) : (
                                messages.map((msg) => (
                                    <MessageBubble
                                        key={msg.id}
                                        content={msg.content}
                                        senderType={msg.sender_type as any}
                                        time={msg.created_at}
                                        isOwn={msg.sender_type === 'agent'}
                                    />
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* 输入区域 */}
                        {currentSession.status === 'active' && (
                            <div
                                style={{
                                    padding: '14px 20px',
                                    borderTop: '1px solid #f0f0f0',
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
                                    placeholder="输入消息... (Enter 发送，Shift+Enter 换行)"
                                    autoSize={{ minRows: 1, maxRows: 4 }}
                                    style={{ borderRadius: 10 }}
                                />
                                <Button
                                    type="primary"
                                    icon={<SendOutlined />}
                                    onClick={handleSend}
                                    loading={sending}
                                    style={{
                                        borderRadius: 10,
                                        height: 40,
                                        minWidth: 80,
                                        background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
                                        border: 'none',
                                    }}
                                >
                                    发送
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    <div
                        style={{
                            flex: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column',
                            color: '#ccc',
                        }}
                    >
                        <CustomerServiceOutlined style={{ fontSize: 80, marginBottom: 16, color: '#ddd' }} />
                        <span style={{ fontSize: 16, color: '#bbb' }}>选择一个会话开始聊天</span>
                        {connected && (
                            <Tag color="green" style={{ marginTop: 12 }}>WebSocket 已连接</Tag>
                        )}
                    </div>
                )}
            </div>

            <DeleteConfirm
                open={deleteModal.open}
                title="删除会话"
                content="删除后所有聊天记录将被清除，此操作不可恢复。"
                itemName={deleteModal.session?.visitor?.name || `会话 #${deleteModal.session?.id}`}
                loading={deleteLoading}
                onConfirm={handleDeleteConfirm}
                onCancel={() => setDeleteModal({ open: false, session: null })}
            />
        </div>
    );
}
