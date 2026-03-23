# Image Background Remover 🔥

一键去除图片背景的在线工具

## 功能特性

- ✅ 拖拽或点击上传图片
- ✅ 支持 JPG、PNG、WEBP 格式
- ✅ 自动去除背景
- ✅ 前后对比展示
- ✅ 一键下载透明 PNG
- ✅ 响应式设计，支持移动端

## 技术栈

- **框架**: Next.js 14 (App Router)
- **样式**: Tailwind CSS
- **语言**: TypeScript
- **API**: Remove.bg API

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入你的 Remove.bg API Key：

```env
REMOVE_BG_API_KEY=你的API密钥
```

> 获取 API Key：https://www.remove.bg/api

### 3. 运行开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

### 4. 构建生产版本

```bash
npm run build
npm start
```

## 部署到 Cloudflare Pages

### 方法一：通过 GitHub 自动部署

1. 推送代码到 GitHub
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
3. Pages → 创建项目 → 连接 GitHub 仓库
4. 构建设置：
   - **构建命令**: `npm run build`
   - **输出目录**: `.next`
   - **环境变量**: 添加 `REMOVE_BG_API_KEY`
5. 保存并部署

### 方法二：使用 Wrangler CLI

```bash
# 安装 Wrangler
npm install -g wrangler

# 登录 Cloudflare
wrangler login

# 构建并部署
npm run build
wrangler pages deploy .next
```

## 项目结构

```
.
├── app/
│   ├── api/
│   │   └── remove-bg/
│   │       └── route.ts          # API Route (调用 remove.bg)
│   ├── globals.css               # 全局样式
│   ├── layout.tsx                # 根布局
│   └── page.tsx                  # 主页面
├── public/                       # 静态资源
├── .env.example                  # 环境变量示例
├── next.config.js                # Next.js 配置
├── tailwind.config.js            # Tailwind 配置
└── package.json

```

## API 限制

**Remove.bg 免费额度**：
- 50 次/月
- 预览分辨率（0.25 MP）

**付费方案**：
- $0.20 - $2.00 / 张（根据分辨率）
- 高清分辨率（25 MP）

详见：https://www.remove.bg/pricing

## 常见问题

### Q: 提示 "API 额度不足"？
A: 免费额度用完了，需要购买额度或等待下月重置。

### Q: 处理速度慢？
A: 取决于 remove.bg API 响应速度和图片大小，通常 2-5 秒。

### Q: 支持批量处理吗？
A: 当前 MVP 版本不支持，V2 会加入批量功能。

## 开发计划

- [x] 基础上传和去背景功能
- [x] 前后对比展示
- [x] 下载功能
- [ ] 用户登录（保存历史）
- [ ] 批量处理
- [ ] 图片编辑（裁剪、调整）
- [ ] 付费会员

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT

---

**技术支持**：姚路行 AI 编程公众号

**代码是炼出来的 🔥**
