export function getToken(): string | null {
    return localStorage.getItem('token');
}

export function setToken(token: string): void {
    localStorage.setItem('token', token);
}

export function removeToken(): void {
    localStorage.removeItem('token');
}

export function getUserInfo(): Record<string, unknown> | null {
    const info = localStorage.getItem('userInfo');
    if (info) {
        try {
            return JSON.parse(info);
        } catch {
            return null;
        }
    }
    return null;
}

export function setUserInfo(info: Record<string, unknown>): void {
    localStorage.setItem('userInfo', JSON.stringify(info));
}

export function clearAuth(): void {
    removeToken();
    localStorage.removeItem('userInfo');
}

export function isAuthenticated(): boolean {
    return !!getToken();
}
