# Folda — UI/UX 设计规范 / UI/UX Guidelines

## 设计语言来源

主参考：用户提供的三屏 mobile dashboard 截图（深色圆角头部 + 浅底 + 白卡片 + 蓝/琥珀点缀 + 胶囊导航）。
心情图标参考：粗描边圆角线稿图标系（bold rounded line-art）。

## 色彩令牌（styles/tokens.wxss）

| 用途 | 变量 | 值 |
|---|---|---|
| 主深色 | --c-dark | #202938 |
| 主蓝 | --c-blue | #2167F3 |
| 浅蓝底 | --c-blue-soft | #EAF1FF |
| 琥珀 | --c-amber | #F7BD55 |
| 浅琥珀 | --c-amber-soft | #FFF4DC |
| 页面底 | --c-bg | #F3F5F9 |
| 卡片 | --c-card | #FFFFFF |
| 主文字 | --c-text | #202633 |
| 次文字 | --c-text-2 | #858D9B |
| 边线 | --c-border | #E6E9EF |
| 成功 | --c-success | #88A77A |
| 危险 | --c-danger | #E47777 |

## 版式构成

- **深色页头 + 浅色正文**：Diary 首页、Profile 用大圆角(32rpx)深藏青头部面板；次级页面用共享 `app-header` 组件（含状态栏高度适配和返回键）。
- **日历卡跨沿**：Diary 首页白色日历卡 `translateY(40rpx)` 骑跨深色头与浅底交界，形成层次。
- **卡片**：radius 20rpx、`0 4rpx 20rpx rgba(32,41,56,.06)` 软阴影、内边距 24–30rpx。
- **摘要卡**：4 列网格，顶边 6rpx 蓝/琥珀/绿强调条。
- **胶囊导航**：深藏青圆角胶囊底部悬浮（fixed + safe-area），活动项白圆底 + 深色图标 + 上浮 4rpx，未激活灰蓝描边图标。

## 图标系统

- 全部图标为**内联 SVG data-URL**（无外部图片依赖、无 emoji 作为界面图标）。
- 心情 9 枚（`components/mood-face`）：粗描边(3.6)圆头圆角、纯线稿笑脸/心形，族内比例一致（48 viewBox）。
- Tab 图标 book/heart/chart/user：同风格 stroke 3.4。

## 按钮体系（app.wxss）

| 类型 | 样式 |
|---|---|
| .btn-primary | 蓝底白字，radius 44rpx |
| .btn-secondary | 白底深字 + 边线 |
| .btn-accent | 琥珀底深字 |
| .btn-disabled | 边线底、次文字色（保持可读） |
| .btn-sm | 64rpx 高、26rpx 字号 |

## 排版

- 系统字体栈 + PingFang SC/Microsoft YaHei 回退；等级：44(页标题)/38(问候)/34(输入)/30(卡标题)/28(正文)/26(次文)/24/22(辅助)。
- 数字强调：摘要卡 36–44rpx 粗体。

## 响应式与安全区

- tabBar 底部 `env(safe-area-inset-bottom)` 内边距；header 动态读取 statusBarHeight。
- 内容底 padding ≥200rpx 防胶囊导航遮挡；输入区为键盘留白；触控目标 ≥64rpx。
- 首屏为小屏设计基准（375–414pt），标题/按钮随容器伸缩。
