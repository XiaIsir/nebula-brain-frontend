<h1 align="center">
  ⬡ NEBULA AI-Brain · 全息学习终端
</h1>

<p align="center">
  <b>量子虚空 · 神经接入协议 v3.0</b><br>
  <sub>基于 RAG + AI 的知识增强型智能学习系统 · 前端</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.2-00f2ff?logo=vue.js" />
  <img src="https://img.shields.io/badge/Vite-3.0-00f2ff?logo=vite" />
  <img src="https://img.shields.io/badge/Element_Plus-2.4-00f2ff?logo=element" />
  <img src="https://img.shields.io/badge/ECharts-5.5-00f2ff" />
</p>

---

## 项目简介

NEBULA AI-Brain 是面向技术团队的**赛博全息风格 AI 知识增强终端**。通过 RAG 架构将本地代码文档、技术文章转化为可检索、可测验、可对话的知识网络。

- 📡 **RAG 流式对话** — 上传 .md/.txt 自动向量化，SSE 实时流式 Markdown 渲染
- 🎯 **AI 出题系统** — 从知识库随机出题 → AI 批改 → 掌握度图谱
- 🧬 **知识反应堆** — ECharts 仪表盘实时展示掌握率
- 🔥 **热点流** — 后端定时生成技术热点，一键转为学习任务
- 📂 **目录吞噬** — 拖拽文件夹批量入库

---

## 快速开始

```bash
git clone https://github.com/XiaIsir/nebula-brain-frontend.git
cd nebula-brain-frontend
npm install
npm run dev        # → http://localhost:5173
```

```bash
# 生产构建
npm run build
npm run preview
```

---

## 技术栈

| 层 | 技术 |
|----|------|
| 框架 | Vue 3.2 Composition API |
| 构建 | Vite 3 |
| UI | Element Plus 2.4 + 自定义全息暗色主题 (60+ 选择器覆盖) |
| 图表 | ECharts 5.5 |
| Markdown | markdown-it 流式渲染 |
| 路由 | Vue Router 4 + 全局 Token 导航守卫 |
| HTTP | Axios (Token 自动注入 + 401 拦截) |
| WebSocket | 原生 WebSocket (掌握度实时广播) |

---

## 项目结构

```
src/
├── api/                  # API 接口层
│   ├── brain.js          # 数字大脑 (RAG/出题/热点/统计)
│   ├── ai.js             # AI 智能问答 (SSE Stream)
│   └── dept.js/emp.js    # 部门/员工 CRUD
├── assets/
│   └── nebula-theme.css  # 全息暗色主题 (CSS 变量 + 关键帧动画)
├── components/
│   ├── CountTo.vue       # 数字滚动动画
│   ├── EnergyBar.vue     # 能量槽进度条
│   └── TerminalUser.vue  # 终端用户信息
├── router/index.js       # 路由配置 + Token 导航守卫
├── utils/request.js      # Axios 实例
└── views/
    ├── login/            # 全息登录页 (Canvas 粒子 + SVG 六边形)
    ├── layout/           # 智控中枢布局 (Header + 侧边栏 + 主区域)
    ├── brain/            # 数字大脑 (三栏: 导航 + RAG 对话 + 统计)
    ├── ai/chat/          # AI 智能问答
    └── dept/emp/report/  # 管理视图
```

---

## 关键设计

### 全息暗色主题
- `App.vue` 全局覆盖 60+ Element Plus 选择器
- `:root` CSS 变量在 EP 之后加载确保级联正确
- 侧边栏 `transform: translate3d(0,0,0)` GPU 合成层隔离

### 路由转场
- `expand-from-corner` 动画：右下角 0→1 缩放 + blur(20px) 淡入
- 子路由 `matched[0].path` key 策略确保 LayoutView 不销毁

### 流式渲染
- SSE `data:` 前缀过滤 + 每 15 字符实时 Markdown 渲染
- 流式打字光标 ▌ 闪烁，完成后移除

### 交互效果
- 统计卡片 hover 光晕上浮 + 交错入场动画
- 菜单点击涟漪 (radial-gradient) + 知识反应堆悬浮光晕

---

## 关联项目

| 项目 | 地址 |
|------|------|
| 后端 API | [web-ai-project](https://github.com/XiaIsir/web-ai-project) |

---

<p align="center">
  <sub>Built with ⬡ by NEBULA Quantum Engine v2</sub>
</p>
