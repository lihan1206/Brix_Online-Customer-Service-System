import { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, message, Typography, Card } from 'antd';
import {
    UserAddOutlined,
    ReloadOutlined,
    DeleteOutlined,
    EditOutlined,
} from '@ant-design/icons';
import { agentApi } from '../services/api';
import DeleteConfirm from '../components/DeleteConfirm';

const { Title } = Typography;

interface Agent {
    id: number;
    username: string;
    nickname: string;
    role: string;
    status: string;
    max_sessions: number;
    active_sessions: number;
    created_at: string;
}

export default function AgentManage() {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleteModal, setDeleteModal] = useState<{ open: boolean; agent: Agent | null }>({
        open: false,
        agent: null,
    });
    const [deleteLoading, setDeleteLoading] = useState(false);

    useEffect(() => {
        loadAgents();
    }, []);

    const loadAgents = async () => {
        setLoading(true);
        try {
            const res: any = await agentApi.getList();
            if (res.code === 200) {
                setAgents(res.data || []);
            }
        } catch {
            message.error('加载失败');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteModal.agent) return;
        setDeleteLoading(true);
        try {
            const res: any = await agentApi.delete(deleteModal.agent.id);
            if (res.code === 200) {
                message.success('客服已删除');
                loadAgents();
                setDeleteModal({ open: false, agent: null });
            } else {
                message.error(res.msg || '删除失败');
            }
        } catch (err: any) {
            message.error(err?.msg || '删除失败');
        } finally {
            setDeleteLoading(false);
        }
    };

    const statusMap: Record<string, { color: string; text: string }> = {
        online: { color: 'green', text: '在线' },
        offline: { color: 'default', text: '离线' },
        busy: { color: 'orange', text: '忙碌' },
    };

    const roleMap: Record<string, { color: string; text: string }> = {
        admin: { color: 'purple', text: '管理员' },
        agent: { color: 'blue', text: '客服' },
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 60,
        },
        {
            title: '用户名',
            dataIndex: 'username',
            key: 'username',
            render: (text: string) => <span style={{ fontWeight: 600 }}>{text}</span>,
        },
        {
            title: '昵称',
            dataIndex: 'nickname',
            key: 'nickname',
        },
        {
            title: '角色',
            dataIndex: 'role',
            key: 'role',
            render: (role: string) => {
                const r = roleMap[role] || { color: 'default', text: role };
                return <Tag color={r.color} style={{ borderRadius: 6 }}>{r.text}</Tag>;
            },
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                const s = statusMap[status] || { color: 'default', text: status };
                return (
                    <Tag color={s.color} style={{ borderRadius: 6 }}>
                        <span style={{
                            display: 'inline-block',
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: s.color === 'green' ? '#52c41a' : s.color === 'orange' ? '#faad14' : '#d9d9d9',
                            marginRight: 6,
                        }} />
                        {s.text}
                    </Tag>
                );
            },
        },
        {
            title: '活跃会话',
            dataIndex: 'active_sessions',
            key: 'active_sessions',
            render: (count: number, record: Agent) => (
                <span>
                    <span style={{ fontWeight: 600, color: count > 0 ? '#4F46E5' : '#999' }}>{count}</span>
                    <span style={{ color: '#999' }}> / {record.max_sessions}</span>
                </span>
            ),
        },
        {
            title: '操作',
            key: 'action',
            width: 120,
            render: (_: unknown, record: Agent) => (
                <Space>
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        size="small"
                        onClick={() => setDeleteModal({ open: true, agent: record })}
                        style={{ borderRadius: 6 }}
                    >
                        删除
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <Title level={4} style={{ margin: 0, color: '#1a1a2e' }}>
                    👨‍💼 客服管理
                </Title>
                <Space>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={loadAgents}
                        style={{ borderRadius: 8 }}
                    >
                        刷新
                    </Button>
                </Space>
            </div>

            <Card
                style={{ borderRadius: 14, border: '1px solid #f0f0f0' }}
                styles={{ body: { padding: 0 } }}
            >
                <Table
                    columns={columns}
                    dataSource={agents}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        pageSize: 10,
                        showTotal: (total) => `共 ${total} 名客服`,
                    }}
                    style={{ borderRadius: 14, overflow: 'hidden' }}
                />
            </Card>

            <DeleteConfirm
                open={deleteModal.open}
                title="删除客服"
                content="删除后该客服的所有活跃会话将被关闭，此操作不可恢复。"
                itemName={deleteModal.agent ? `${deleteModal.agent.nickname} (${deleteModal.agent.username})` : ''}
                loading={deleteLoading}
                onConfirm={handleDelete}
                onCancel={() => setDeleteModal({ open: false, agent: null })}
            />
        </div>
    );
}
