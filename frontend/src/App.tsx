import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { isAuthenticated, getUserInfo } from './utils/auth';
import { authApi } from './services/api';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import AdminLayout from './pages/AdminLayout';
import Dashboard from './pages/Dashboard';
import Workbench from './pages/Workbench';
import AgentManage from './pages/AgentManage';
import VisitorChat from './pages/VisitorChat';

function PrivateRoute({ children }: { children: React.ReactNode }) {
    return isAuthenticated() ? <>{children}</> : <Navigate to="/login" replace />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
    const [checking, setChecking] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const checkAdminRole = async () => {
            if (!isAuthenticated()) {
                setChecking(false);
                return;
            }

            // 先检查 localStorage 中的角色
            const cachedUserInfo = getUserInfo();
            if (cachedUserInfo?.role === 'admin') {
                setIsAdmin(true);
                setChecking(false);
                return;
            }

            // 如果 localStorage 中没有 role 或不是 admin，从后端重新获取
            try {
                const res: any = await authApi.getInfo();
                if (res.code === 200 && res.data) {
                    localStorage.setItem('userInfo', JSON.stringify(res.data));
                    setIsAdmin(res.data.role === 'admin');
                }
            } catch {
                setIsAdmin(false);
            } finally {
                setChecking(false);
            }
        };

        checkAdminRole();
    }, []);

    if (checking) {
        return null; // 或者返回一个加载指示器
    }

    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
}

function App() {
    return (
        <ErrorBoundary>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/visitor" element={<VisitorChat />} />
                <Route
                    path="/"
                    element={
                        <PrivateRoute>
                            <AdminLayout />
                        </PrivateRoute>
                    }
                >
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="workbench" element={<Workbench />} />
                    <Route path="agents" element={
                        <AdminRoute>
                            <AgentManage />
                        </AdminRoute>
                    } />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </ErrorBoundary>
    );
}

export default App;
