import { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Spin, Typography } from 'antd';
import {
    MessageOutlined,
    TeamOutlined,
    CustomerServiceOutlined,
    ClockCircleOutlined,
    UserOutlined,
    CheckCircleOutlined,
    RiseOutlined,
    ThunderboltOutlined,
} from '@ant-design/icons';
import { dashboardApi } from '../services/api';

const { Title } = Typography;

interface Stats {
    total_sessions: number;
    active_sessions: number;
    waiting_sessions: number;
    today_sessions: number;
    total_messages: number;
    today_messages: number;
    online_agents: number;
    total_agents: number;
    total_visitors: number;
}

export default function Dashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
        const timer = setInterval(loadStats, 30000);
        return () => clearInterval(timer);
    }, []);

    const loadStats = async () => {
        try {
            const res: any = await dashboardApi.getStats();
            if (res.code === 200) {
                setStats(res.data);
            }
        } catch {
            // 静默
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <Spin size="large" />
            </div>
        );
    }

    const cards = [
        {
            title: '今日会话',
            value: stats?.today_sessions || 0,
            icon: <ThunderboltOutlined />,
            color: '#4F46E5',
            gradient: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
        },
        {
            title: '活跃会话',
            value: stats?.active_sessions || 0,
            icon: <CustomerServiceOutlined />,
            color: '#059669',
            gradient: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
        },
        {
            title: '等待接入',
            value: stats?.waiting_sessions || 0,
            icon: <ClockCircleOutlined />,
            color: '#D97706',
            gradient: 'linear-gradient(135deg, #D97706 0%, #F59E0B 100%)',
        },
        {
            title: '在线客服',
            value: stats?.online_agents || 0,
            icon: <UserOutlined />,
            color: '#2563EB',
            gradient: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
        },
    ];

    const infoCards = [
        {
            title: '总会话数',
            value: stats?.total_sessions || 0,
            icon: <CheckCircleOutlined style={{ fontSize: 24, color: '#6366F1' }} />,
        },
        {
            title: '今日消息',
            value: stats?.today_messages || 0,
            icon: <MessageOutlined style={{ fontSize: 24, color: '#F59E0B' }} />,
        },
        {
            title: '总消息数',
            value: stats?.total_messages || 0,
            icon: <RiseOutlined style={{ fontSize: 24, color: '#10B981' }} />,
        },
        {
            title: '客服总数',
            value: stats?.total_agents || 0,
            icon: <TeamOutlined style={{ fontSize: 24, color: '#EC4899' }} />,
        },
        {
            title: '访客总数',
            value: stats?.total_visitors || 0,
            icon: <UserOutlined style={{ fontSize: 24, color: '#8B5CF6' }} />,
        },
    ];

    return (
        <div>
            <Title level={4} style={{ marginBottom: 24, color: '#1a1a2e' }}>
                📊 数据概览
            </Title>

            <Row gutter={[20, 20]} style={{ marginBottom: 24 }}>
                {cards.map((card) => (
                    <Col xs={24} sm={12} lg={6} key={card.title}>
                        <Card
                            style={{
                                borderRadius: 16,
                                border: 'none',
                                background: card.gradient,
                                boxShadow: `0 6px 20px ${card.color}33`,
                                overflow: 'hidden',
                            }}
                            styles={{ body: { padding: '24px' } }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 }}>
                                        {card.title}
                                    </div>
                                    <div style={{ color: '#fff', fontSize: 36, fontWeight: 700, lineHeight: 1 }}>
                                        {card.value}
                                    </div>
                                </div>
                                <div
                                    style={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: 14,
                                        background: 'rgba(255,255,255,0.2)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: 24,
                                        color: '#fff',
                                    }}
                                >
                                    {card.icon}
                                </div>
                            </div>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row gutter={[20, 20]}>
                {infoCards.map((card) => (
                    <Col xs={12} sm={8} lg={4} key={card.title}>
                        <Card
                            style={{
                                borderRadius: 14,
                                border: '1px solid #f0f0f0',
                                textAlign: 'center',
                                transition: 'all 0.3s ease',
                                cursor: 'default',
                            }}
                            hoverable
                            styles={{ body: { padding: '20px 16px' } }}
                        >
                            <div style={{ marginBottom: 12 }}>{card.icon}</div>
                            <Statistic
                                title={<span style={{ fontSize: 13, color: '#888' }}>{card.title}</span>}
                                value={card.value}
                                valueStyle={{ fontSize: 28, fontWeight: 700, color: '#1a1a2e' }}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>
        </div>
    );
}
