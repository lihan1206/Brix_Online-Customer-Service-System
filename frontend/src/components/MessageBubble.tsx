import dayjs from 'dayjs';

interface MessageBubbleProps {
    content: string;
    senderType: 'visitor' | 'agent' | 'system';
    time: string;
    isOwn: boolean;
}

export default function MessageBubble({ content, senderType, time, isOwn }: MessageBubbleProps) {
    if (senderType === 'system') {
        return (
            <div style={{
                textAlign: 'center',
                padding: '8px 0',
            }}>
                <span style={{
                    display: 'inline-block',
                    padding: '4px 16px',
                    background: '#f0f0f0',
                    borderRadius: 12,
                    fontSize: 12,
                    color: '#999',
                }}>
                    {content}
                </span>
            </div>
        );
    }

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: isOwn ? 'flex-end' : 'flex-start',
                padding: '4px 0',
                marginBottom: 4,
            }}
        >
            <div style={{ maxWidth: '70%' }}>
                <div
                    style={{
                        padding: '10px 16px',
                        borderRadius: isOwn ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: isOwn
                            ? 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)'
                            : '#f4f4f8',
                        color: isOwn ? '#fff' : '#333',
                        fontSize: 14,
                        lineHeight: 1.6,
                        wordBreak: 'break-word',
                        boxShadow: isOwn
                            ? '0 4px 12px rgba(79, 70, 229, 0.25)'
                            : '0 2px 8px rgba(0,0,0,0.06)',
                    }}
                >
                    {content}
                </div>
                <div
                    style={{
                        fontSize: 11,
                        color: '#bbb',
                        marginTop: 4,
                        textAlign: isOwn ? 'right' : 'left',
                        paddingLeft: isOwn ? 0 : 4,
                        paddingRight: isOwn ? 4 : 0,
                    }}
                >
                    {dayjs(time).format('HH:mm')}
                </div>
            </div>
        </div>
    );
}
