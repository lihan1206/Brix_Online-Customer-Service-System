# 在线客服系统

基于 ThinkPHP 6 + React + Ant Design 的实时在线客服系统，支持 WebSocket 即时通讯。

## 🛠 技术栈
- **Frontend**: React 18 + TypeScript + Ant Design 5 + Vite
- **Backend**: ThinkPHP 6 (PHP 8.1)
- **WebSocket**: Workerman 4
- **Database**: MySQL 8.0

## How to Run
1. 确保 Docker Desktop 已启动
2. 在根目录执行：
```bash
docker compose up --build
```
3. 等待所有服务启动完成（首次约 2-3 分钟）
4. 打开浏览器访问前端页面

## Services
- **前端页面**: http://localhost:3434
- **访客聊天**: http://localhost:3434/visitor
- **后端 API**: http://localhost:8434
- **WebSocket**: ws://localhost:2346
- **数据库**: localhost:3306 (user: root / pass: root)

## 🧪 测试账号
| 角色 | 用户名 | 密码 |
|:---|:---|:---|
| 管理员 | admin | 123456 |
| 客服01 | agent01 | 123456 |
| 客服02 | agent02 | 123456 |
| 客服03 | agent03 | 123456 |

## Verification

### 步骤 1：登录系统
访问 http://localhost:3434 ，用 `admin / 123456` 登录，进入管理后台。

### 步骤 2：查看数据概览
> 首页展示今日会话、活跃会话、在线客服等统计数据。

### 步骤 3：客服工作台
> 进入"客服工作台"，左侧显示会话列表，点击会话可查看/发送消息。

### 步骤 4：访客发起咨询
> 打开新标签页访问 http://localhost:3434/visitor ，以访客身份发送消息。

### 步骤 5：实时聊天
> 在访客页面发送消息，客服工作台应实时接收到新消息；反之亦然。

### 步骤 6：客服管理
> 进入"客服管理"页面，查看客服列表，可删除客服（有精美确认弹窗）。

## 📁 项目结构
```
├── frontend/          # React 前端
│   ├── src/
│   │   ├── pages/     # 页面组件
│   │   ├── components/# 通用组件
│   │   ├── services/  # API 服务
│   │   └── hooks/     # 自定义 Hooks
│   ├── Dockerfile
│   └── nginx.conf
├── backend/           # ThinkPHP 6 后端
│   ├── app/
│   │   ├── controller/# 控制器
│   │   ├── model/     # ORM 模型
│   │   ├── service/   # 业务逻辑
│   │   ├── middleware/ # 中间件
│   │   └── websocket/ # WebSocket 处理
│   ├── config/        # 配置文件
│   ├── route/         # 路由定义
│   └── Dockerfile
├── database/          # 数据库初始化
│   └── init.sql
└── docker-compose.yml # 容器编排
```
