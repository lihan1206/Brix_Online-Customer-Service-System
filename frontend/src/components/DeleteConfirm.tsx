import { Modal, Typography, Space } from 'antd';
import { ExclamationCircleFilled, DeleteOutlined } from '@ant-design/icons';

const { Text, Paragraph } = Typography;

interface DeleteConfirmProps {
    open: boolean;
    title?: string;
    content?: string;
    itemName?: string;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function DeleteConfirm({
    open,
    title = '确认删除',
    content = '此操作不可恢复，确定要继续吗？',
    itemName,
    loading = false,
    onConfirm,
    onCancel,
}: DeleteConfirmProps) {
    return (
        <Modal
            open={open}
            onCancel={onCancel}
            onOk={onConfirm}
            confirmLoading={loading}
            okText="确认删除"
            cancelText="取消"
            okButtonProps={{
                danger: true,
                style: {
                    borderRadius: 8,
                    fontWeight: 600,
                },
            }}
            cancelButtonProps={{
                style: { borderRadius: 8 },
            }}
            centered
            width={420}
            styles={{
                body: { padding: '24px 0' },
            }}
        >
            <div style={{ textAlign: 'center' }}>
                <div
                    style={{
                        width: 72,
                        height: 72,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px',
                        boxShadow: '0 8px 24px rgba(255, 107, 107, 0.35)',
                        animation: 'pulse 2s ease-in-out infinite',
                    }}
                >
                    <DeleteOutlined style={{ fontSize: 32, color: '#fff' }} />
                </div>

                <Typography.Title level={4} style={{ marginBottom: 8, color: '#1a1a2e' }}>
                    {title}
                </Typography.Title>

                {itemName && (
                    <div
                        style={{
                            background: '#fff5f5',
                            border: '1px solid #ffc9c9',
                            borderRadius: 8,
                            padding: '10px 16px',
                            marginBottom: 12,
                        }}
                    >
                        <Space>
                            <ExclamationCircleFilled style={{ color: '#ff6b6b' }} />
                            <Text strong style={{ color: '#c92a2a' }}>
                                {itemName}
                            </Text>
                        </Space>
                    </div>
                )}

                <Paragraph type="secondary" style={{ marginBottom: 0, fontSize: 14 }}>
                    {content}
                </Paragraph>
            </div>

            <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
        </Modal>
    );
}
