import axios from 'axios';
import { getToken } from '../utils/auth';

const api = axios.create({
    baseURL: '/api',
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
});

// 请求拦截器 - 自动附加 Token
api.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 响应拦截器 - 统一处理错误
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('userInfo');
            window.location.href = '/login';
        }
        return Promise.reject(error.response?.data || error);
    }
);

// ========== 认证 ==========
export const authApi = {
    login: (data: { username: string; password: string }) =>
        api.post('/auth/login', data),
    register: (data: { username: string; password: string; nickname: string }) =>
        api.post('/auth/register', data),
    getInfo: () => api.get('/auth/info'),
    logout: () => api.post('/auth/logout'),
};

// ========== 会话 ==========
export const sessionApi = {
    getList: (status?: string) =>
        api.get('/session/list', { params: { status } }),
    close: (id: number) => api.put(`/session/close/${id}`),
    delete: (id: number) => api.delete(`/session/${id}`),
    accept: (id: number) => api.put(`/session/accept/${id}`),
};

// ========== 消息 ==========
export const messageApi = {
    send: (data: { session_id: number; content: string; msg_type?: string }) =>
        api.post('/message/send', data),
    getHistory: (sessionId: number, page?: number) =>
        api.get(`/message/history/${sessionId}`, { params: { page } }),
};

// ========== 客服管理 ==========
export const agentApi = {
    getList: () => api.get('/agent/list'),
    updateStatus: (status: string) => api.put('/agent/status', { status }),
    update: (id: number, data: Record<string, unknown>) => api.put(`/agent/${id}`, data),
    delete: (id: number) => api.delete(`/agent/${id}`),
};

// ========== 统计 ==========
export const dashboardApi = {
    getStats: () => api.get('/dashboard/stats'),
};

// ========== 访客 ==========
export const visitorApi = {
    init: (data: { visitor_key?: string; name?: string }) =>
        api.post('/visitor/init', data),
    createSession: (visitorId: number) =>
        api.post('/visitor/session', { visitor_id: visitorId }),
    sendMessage: (data: { session_id: number; content: string; visitor_id: number }) =>
        api.post('/visitor/message', data),
    getMessages: (sessionId: number, page?: number) =>
        api.get(`/visitor/messages/${sessionId}`, { params: { page } }),
};

export default api;
