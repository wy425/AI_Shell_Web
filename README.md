# AI Shell Web

AI Shell Web 是一个基于 **Vue 3** 构建的 AI 对话终端应用，专为华为云开发者设计，提供智能命令生成、技能管理、最佳实践等功能。

## 业务内容

### 核心功能模块

1. **AI 对话终端** - 支持自然语言输入和命令行模式，智能生成华为云相关命令（ECS、OBS、VPC、CES等）
2. **技能中心** - 管理华为云技能扩展，支持安装/卸载技能插件
3. **最佳实践** - 从 API 获取实验案例，提供详细的操作指南
4. **文件管理** - 资源管理器和代码编辑器（基于 Monaco Editor）
5. **会话管理** - 创建、切换、删除对话会话，自动生成会话标题
6. **主题切换** - 支持明暗主题切换，设置自动保存到本地存储

## 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | Vue | ^3.5.13 |
| 语言 | TypeScript | ~5.8.3 |
| 构建工具 | Vite | ^6.3.5 |
| 状态管理 | Pinia | ^2.3.0 |
| 样式 | Tailwind CSS | ^3.4.17 |
| 图标 | lucide-vue-next | ^0.511.0 |
| 终端 | xterm.js | ^6.0.0 |
| 代码编辑器 | @guolao/vue-monaco-editor | ^1.5.4 |
| Markdown | markdown-it | ^14.1.0 |

## 项目结构

```
AI_Shell_Web_V3/
├── docs/                     # 文档资源
│   ├── images/               # PRD截图
│   └── PRD.md                # 产品需求文档
├── public/                   # 静态资源
├── src/
│   ├── assets/               # 静态资源文件
│   ├── components/           # 组件目录（16个核心组件）
│   │   ├── ShellTerminal.vue       # AI对话终端
│   │   ├── MessageBubble.vue       # 消息气泡组件
│   │   ├── SessionsPanel.vue       # 会话面板
│   │   ├── SessionItem.vue         # 会话项组件
│   │   ├── SkillCenter.vue         # 技能中心
│   │   ├── SkillCenterDetail.vue   # 技能详情
│   │   ├── ExtendsHub.vue          # 扩展中心
│   │   ├── SkillDetail.vue         # 技能信息详情
│   │   ├── BestPractices.vue       # 最佳实践列表
│   │   ├── BestPracticesDetail.vue # 实践详情
│   │   ├── FileExplorer.vue        # 文件资源管理器
│   │   ├── FileEditor.vue          # 文件编辑器
│   │   ├── Settings.vue            # 设置面板
│   │   ├── SettingsMenu.vue        # 设置菜单
│   │   ├── HelpCenter.vue          # 帮助中心
│   │   └── ModelSelector.vue       # 模型选择器
│   ├── composables/          # 组合式函数
│   │   └── useTheme.ts             # 主题切换
│   ├── lib/                  # 工具函数
│   │   └── utils.ts                # 通用工具函数
│   ├── store/                # Pinia状态管理
│   │   ├── sessionsStore.ts        # 会话状态
│   │   ├── filesStore.ts           # 文件状态
│   │   ├── settingsStore.ts        # 设置状态
│   │   ├── extendsStore.ts         # 扩展/技能状态
│   │   └── shellStore.ts           # 终端状态
│   ├── types/                # TypeScript类型定义
│   │   └── practice.ts             # 最佳实践类型
│   ├── App.vue               # 主应用组件
│   ├── main.ts               # 应用入口
│   └── index.css             # 全局样式
└── 配置文件                   # vite.config.ts, tsconfig.json, tailwind.config.js等
```

## 快速开始

### 环境要求

- Node.js >= 20.x
- npm >= 10.x

### 安装依赖

```bash
# 克隆项目
git clone <repository-url>
cd AI_Shell_Web_V3

# 安装依赖
npm install
```

### 启动开发服务器

```bash
npm run dev
```

启动后访问 `http://localhost:5173` 查看应用。

### 命令说明

| 命令 | 含义 | 使用场景 |
|------|------|----------|
| `npm run dev` | 启动开发服务器 | 日常开发，支持热更新 |
| `npm run build` | 构建生产版本 | 部署前打包 |
| `npm run preview` | 预览构建结果 | 验证生产构建 |
| `npm run lint` | ESLint 代码检查 | 代码质量检查 |
| `npm run check` | TypeScript 类型检查 | 类型错误排查 |

### 开发模式

开发服务器启动后：
- 支持 **HMR（热模块替换）**，修改代码后自动刷新页面
- 终端输出编译错误和警告信息
- 默认监听端口 `5173`，可通过 `--port` 参数修改

### 生产构建

```bash
npm run build
```

构建产物输出到 `dist/` 目录，包含：
- 压缩后的 JavaScript 和 CSS 文件
- 静态资源（图片、字体等）
- HTML 入口文件

### 预览构建结果

```bash
npm run preview
```

用于验证生产构建是否正常，启动后访问显示的 URL。

## API 代理配置

项目配置了 API 代理，开发环境下 `/api/hands-on` 请求会转发到华为云实验平台：

```
/api/hands-on → https://devstation-svc.connect.huaweicloud.com/open-web-guest/v1/handson
```

此配置在 [vite.config.ts](vite.config.ts) 中定义。

## 核心特性

1. **双模式终端** - 支持自然语言对话和命令行两种交互方式
2. **华为云集成** - 预置多个华为云技能（计费查询、OBS管理、ECS告警等）
3. **文件操作集成** - 命令执行结果自动保存为文件
4. **技能扩展系统** - 可安装/卸载的技能插件机制
5. **完整主题系统** - 支持明暗主题切换，设置持久化到 localStorage
6. **响应式设计** - 适配桌面和移动端

## 许可证

MIT
