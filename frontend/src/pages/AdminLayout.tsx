import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Badge, Typography, Space, message } from 'antd';
import {
    DashboardOutlined,
    CustomerServiceOutlined,
    TeamOutlined,
    LogoutOutlined,
    UserOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    BellOutlined,
} from '@ant-design/icons';
import { getUserInfo, clearAuth } from '../utils/auth';
import { authApi, sessionApi } from '../services/api';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export default function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);
    // 先从 localStorage 读取，避免闪烁
    const [userInfo, setUserInfo] = useState<any>(getUserInfo());
    const [waitingCount, setWaitingCount] = useState(0);

    useEffect(() => {
        // 从后端重新获取用户信息，确保 role 字段是最新的
        loadUserInfo();
        loadWaitingCount();
        const timer = setInterval(loadWaitingCount, 15000);
        return () => clearInterval(timer);
    }, []);

    const loadUserInfo = async () => {
        try {
            const res: any = await authApi.getInfo();
            if (res.code === 200 && res.data) {
                setUserInfo(res.data);
                // 同时更新 localStorage
                localStorage.setItem('userInfo', JSON.stringify(res.data));
            }
        } catch {
            // 静默处理
        }
    };

    const loadWaitingCount = async () => {
        try {
            const res: any = await sessionApi.getList('waiting');
            if (res.code === 200 && Array.isArray(res.data)) {
                setWaitingCount(res.data.length);
            }
        } catch {
            // 静默处理
        }
    };

    const handleLogout = async () => {
        try {
            await authApi.logout();
        } catch {
            // 忽略
        }
        clearAuth();
        message.success('已退出登录');
        navigate('/login');
    };

    // 仅管理员可见客服管理菜单
    const menuItems = [
        {
            key: '/dashboard',
            icon: <DashboardOutlined />,
            label: '数据概览',
        },
        {
            key: '/workbench',
            icon: <Badge count={waitingCount} size="small" offset={[6, 0]}>
                <CustomerServiceOutlined style={{ fontSize: 16 }} />
            </Badge>,
            label: '客服工作台',
        },
        // 仅管理员可见
        ...(userInfo?.role === 'admin' ? [{
            key: '/agents',
            icon: <TeamOutlined />,
            label: '客服管理',
        }] : []),
    ];

    const userMenuItems = [
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: '退出登录',
            danger: true,
            onClick: handleLogout,
        },
    ];

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                trigger={null}
                width={240}
                style={{
                    background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
                    boxShadow: '2px 0 12px rgba(0,0,0,0.15)',
                }}
                theme="dark"
            >
                <div
                    style={{
                        height: 64,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                    }}
                >
                    <CustomerServiceOutlined
                        style={{ fontSize: collapsed ? 24 : 28, color: '#818cf8', marginRight: collapsed ? 0 : 10 }}
                    />
                    {!collapsed && (
                        <Text strong style={{ color: '#fff', fontSize: 16, whiteSpace: 'nowrap' }}>
                            在线客服系统
                        </Text>
                    )}
                </div>

                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => navigate(key)}
                    style={{
                        background: 'transparent',
                        borderRight: 'none',
                        marginTop: 8,
                    }}
                />
            </Sider>

            <Layout>
                <Header
                    style={{
                        background: '#fff',
                        padding: '0 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                        height: 64,
                        position: 'sticky',
                        top: 0,
                        zIndex: 100,
                    }}
                >
                    <div
                        style={{ cursor: 'pointer', fontSize: 18 }}
                        onClick={() => setCollapsed(!collapsed)}
                    >
                        {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    </div>

                    <Space size={20}>
                        <Badge count={waitingCount} overflowCount={99} onClick={() => navigate('/workbench')} style={{ cursor: 'pointer' }}>
                            <BellOutlined style={{ fontSize: 18, color: '#666' }} />
                        </Badge>

                        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                            <Space style={{ cursor: 'pointer' }}>
                                <Avatar
                                    icon={<UserOutlined />}
                                    style={{
                                        background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
                                    }}
                                />
                                <Text>{userInfo?.nickname || userInfo?.username || '用户'}</Text>
                            </Space>
                        </Dropdown>
                    </Space>
                </Header>

                <Content
                    style={{
                        margin: 20,
                        padding: 24,
                        background: '#f5f5fa',
                        borderRadius: 12,
                        minHeight: 'calc(100vh - 104px)',
                    }}
                >
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
}
