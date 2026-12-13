# Folda — 开发路线图 / Development Roadmap

## Phase 0 — 环境检查 ✔

- 仓库为空新起点（用户提交 a822f58 清空旧版），全新实现。
- WeChat DevTools 位于 D:\Programs\wechatDevTool（cli 可用）；AppID 沿用测试号 wxedd146e55d0489b3（发布前需换正式 AppID）。

## Phase 1 — 基础 ✔

- project.config.json / tsconfig / app.json（自定义 tabBar、custom 导航样式）
- 设计令牌（tokens.wxss）、全局样式与按钮体系
- i18n 框架（zh-CN / en 全键词典、检测/持久化/即时切换）
- 数据模型、服务接口与本地实现、Mock 服务、演示数据

## Phase 2 — 日记核心 ✔

- 深色圆角首页头部、周历/月历（今天高亮、琥珀圆点标注、导航与展开）
- 摘要卡（今日/照片/心情/本周，真实数据，无编造）
- 当日时间线、空状态与 CTA
- 3×3 心情选择器 + 9 枚 SVG 粗线稿心情图标
- 编辑器（草稿恢复）与详情页

## Phase 3 — 多媒体 ✔

- 照片选择/拍摄 → 持久化本地；视频选择（≤15s）；录音与回放；Canvas 手写
- 缺失文件占位、权限拒绝提示、媒体删除与孤儿清理

## Phase 4 — AI 与心情 ✔

- Mock AI：摘要/润色对比采纳/心情推断/事件/话题/反思问题；编辑后过时标记
- 身心页：打卡、历史、分布、反思、呼吸练习

## Phase 5 — 回顾 ✔

- 周/月柱状图、心情趋势、话题统计、月度小结、往年今日

## Phase 6 — 搜索与设置 ✔

- 全文搜索 + 多条件筛选；回收站（恢复/彻底删除/30天清算）
- 我的、设置（语言顺序固定 简体中文→English）、存储管理、隐私页、占位项（导出/同步/订阅）
- AI 伙伴（本地 Mock 对话页）

## Phase 7 — 验证与打磨 ✔

- tsc 通过 ✔；DevTools 编译通过 ✔；模拟器 E2E 14/14 通过 ✔（见 TESTING.md）
- 截图对比：深色头部、白卡片、胶囊导航、线稿心情图标均已核对并修复（返回箭头 viewBox、Tab 栏背景、相对日期、媒体按钮布局）
- 关键排障：DevTools 的 TS 插件运行时不可用 → 改为 `tsc` 预编译 JS；Babel（es6 增强）会注入 `@babel/runtime` 导致启动崩溃 → 关闭 es6/enhance；小程序 `require` 不支持目录 index → 全部改为显式 `/index`；miniprogram-automator 页节点 API 在本版失效 → 使用 CDP 驱动 E2E

## 发布前（用户操作项）

- 替换正式 AppID；真机测试相机/麦克风/视频播放/配额；按平台要求填写隐私权限描述。
