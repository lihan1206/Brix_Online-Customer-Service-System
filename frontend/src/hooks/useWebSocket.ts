import { useEffect, useRef, useCallback, useState } from 'react';

interface WebSocketMessage {
    type: string;
    [key: string]: unknown;
}

interface UseWebSocketReturn {
    connected: boolean;
    send: (data: WebSocketMessage) => void;
    lastMessage: WebSocketMessage | null;
}

export function useWebSocket(
    url: string,
    onMessage?: (msg: WebSocketMessage) => void
): UseWebSocketReturn {
    const wsRef = useRef<WebSocket | null>(null);
    const [connected, setConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
    const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();
    const onMessageRef = useRef(onMessage);

    onMessageRef.current = onMessage;

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;

        try {
            const ws = new WebSocket(url);

            ws.onopen = () => {
                setConnected(true);
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data) as WebSocketMessage;
                    setLastMessage(data);
                    onMessageRef.current?.(data);
                } catch {
                    // 忽略解析错误
                }
            };

            ws.onclose = () => {
                setConnected(false);
                // 自动重连
                reconnectTimer.current = setTimeout(() => {
                    connect();
                }, 3000);
            };

            ws.onerror = () => {
                ws.close();
            };

            wsRef.current = ws;
        } catch {
            // 连接失败，稍后重试
            reconnectTimer.current = setTimeout(connect, 3000);
        }
    }, [url]);

    useEffect(() => {
        connect();

        return () => {
            clearTimeout(reconnectTimer.current);
            wsRef.current?.close();
        };
    }, [connect]);

    const send = useCallback((data: WebSocketMessage) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(data));
        }
    }, []);

    return { connected, send, lastMessage };
}
