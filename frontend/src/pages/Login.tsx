import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message, Tabs } from 'antd';
import { UserOutlined, LockOutlined, SmileOutlined, CustomerServiceOutlined } from '@ant-design/icons';
import { authApi } from '../services/api';
import { setToken, setUserInfo } from '../utils/auth';

const { Title, Text } = Typography;

export default function Login() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('login');

    const onLogin = async (values: { username: string; password: string }) => {
        setLoading(true);
        try {
            const res: any = await authApi.login(values);
            if (res.code === 200) {
                setToken(res.data.token);
                setUserInfo(res.data.userInfo);
                message.success('登录成功，欢迎回来！');
                navigate('/dashboard');
            } else {
                message.error(res.msg || '登录失败');
            }
        } catch (err: any) {
            message.error(err?.msg || '登录失败，请检查账号密码');
        } finally {
            setLoading(false);
        }
    };

    const onRegister = async (values: { username: string; password: string; nickname: string }) => {
        setLoading(true);
        try {
            const res: any = await authApi.register(values);
            if (res.code === 200) {
                setToken(res.data.token);
                setUserInfo(res.data.userInfo);
                message.success('注册成功！');
                navigate('/dashboard');
            } else {
                message.error(res.msg || '注册失败');
            }
        } catch (err: any) {
            message.error(err?.msg || '注册失败');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* 装饰圆 */}
            <div style={{
                position: 'absolute', width: 400, height: 400, borderRadius: '50%',
                background: 'rgba(255,255,255,0.05)', top: -100, right: -100,
            }} />
            <div style={{
                position: 'absolute', width: 300, height: 300, borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)', bottom: -80, left: -80,
            }} />

            <Card
                style={{
                    width: 440,
                    borderRadius: 20,
                    boxShadow: '0 25px 60px rgba(0, 0, 0, 0.2)',
                    border: 'none',
                    backdropFilter: 'blur(10px)',
                }}
                styles={{ body: { padding: '40px 36px 32px' } }}
            >
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div
                        style={{
                            width: 64,
                            height: 64,
                            borderRadius: 16,
                            background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 16px',
                            boxShadow: '0 8px 24px rgba(79, 70, 229, 0.3)',
                        }}
                    >
                        <CustomerServiceOutlined style={{ fontSize: 32, color: '#fff' }} />
                    </div>
                    <Title level={3} style={{ margin: 0, color: '#1a1a2e' }}>
                        在线客服系统
                    </Title>
                    <Text type="secondary" style={{ fontSize: 14 }}>
                        实时沟通，高效服务
                    </Text>
                </div>

                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    centered
                    items={[
                        {
                            key: 'login',
                            label: '登录',
                            children: (
                                <Form onFinish={onLogin} size="large" autoComplete="off">
                                    <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
                                        <Input prefix={<UserOutlined />} placeholder="用户名" style={{ borderRadius: 10, height: 46 }} />
                                    </Form.Item>
                                    <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                                        <Input.Password prefix={<LockOutlined />} placeholder="密码" style={{ borderRadius: 10, height: 46 }} />
                                    </Form.Item>
                                    <Form.Item style={{ marginBottom: 8 }}>
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            loading={loading}
                                            block
                                            style={{
                                                height: 46,
                                                borderRadius: 10,
                                                fontWeight: 600,
                                                fontSize: 15,
                                                background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                                                border: 'none',
                                            }}
                                        >
                                            登 录
                                        </Button>
                                    </Form.Item>

                                </Form>
                            ),
                        },
                        {
                            key: 'register',
                            label: '注册',
                            children: (
                                <Form onFinish={onRegister} size="large" autoComplete="off">
                                    <Form.Item name="username" rules={[
                                        { required: true, message: '请输入用户名' },
                                        { min: 3, message: '用户名至少3个字符' },
                                    ]}>
                                        <Input prefix={<UserOutlined />} placeholder="用户名" style={{ borderRadius: 10, height: 46 }} />
                                    </Form.Item>
                                    <Form.Item name="nickname" rules={[{ required: true, message: '请输入昵称' }]}>
                                        <Input prefix={<SmileOutlined />} placeholder="昵称" style={{ borderRadius: 10, height: 46 }} />
                                    </Form.Item>
                                    <Form.Item name="password" rules={[
                                        { required: true, message: '请输入密码' },
                                        { min: 6, message: '密码至少6个字符' },
                                    ]}>
                                        <Input.Password prefix={<LockOutlined />} placeholder="密码" style={{ borderRadius: 10, height: 46 }} />
                                    </Form.Item>
                                    <Form.Item>
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            loading={loading}
                                            block
                                            style={{
                                                height: 46,
                                                borderRadius: 10,
                                                fontWeight: 600,
                                                fontSize: 15,
                                                background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                                                border: 'none',
                                            }}
                                        >
                                            注 册
                                        </Button>
                                    </Form.Item>
                                </Form>
                            ),
                        },
                    ]}
                />
            </Card>
        </div>
    );
}
