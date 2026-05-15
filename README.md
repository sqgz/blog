# SecNotes — 网络安全学习博客

基于 Astro SSR 构建的个人网络安全学习博客，支持后台草稿管理、Markdown 编辑、评论等功能。

## 技术栈

- **框架**: Astro (SSR standalone 模式)
- **内容**: MDX
- **数据库**: PostgreSQL 16 + Prisma ORM
- **编辑器**: EasyMDE (Markdown 编辑器，支持拖拽上传图片)
- **部署**: Nginx 反向代理 + PM2 进程管理

## 功能

- MDX 博客文章，支持代码高亮
- 后台管理面板：草稿编写、编辑、发布/取消发布
- EasyMDE Markdown 编辑器，支持图片拖拽上传和粘贴
- 文章标签与分类
- 评论系统（需登录）
- RSS 订阅
- 图片管理
- 访问频率限制

## 快速开始

```bash
# 安装依赖
npm install

# 启动 PostgreSQL（Docker）
docker compose up -d

# 初始化数据库
npx prisma migrate dev

# 启动开发服务器
npm run dev

# 运行测试
npm test
```

## 环境变量

复制 `.env.example` 为 `.env` 并填写实际值：

| 变量 | 说明 |
|---|---|
| `DATABASE_URL` | PostgreSQL 连接字符串 |
| `SESSION_SECRET` | 会话加密密钥（至少 32 位随机字符） |
| `ADMIN_EMAIL` | 管理员登录邮箱 |
| `SITE_URL` | 站点完整 URL（如 `http://127.0.0.1:4321`） |

## 项目结构

```
src/
├── components/       # Astro 组件（博客卡片、评论区等）
├── layouts/          # 页面布局
├── pages/            # 页面与 API 路由
│   ├── admin/        # 后台管理页面
│   ├── api/          # API 接口
│   ├── posts/        # 文章详情
│   └── tags/         # 标签页
├── server/           # 服务端逻辑（认证、评论、草稿、限流）
├── styles/           # 全局样式
└── utils/            # 工具函数
prisma/
└── schema.prisma     # 数据库模型定义
```

## 部署

项目通过 Python paramiko 脚本部署到服务器，构建在服务器端完成。

```bash
npm run build          # 类型检查 + 构建
npm run preview        # 预览构建结果
```

## License

MIT
