# Folda — 架构文档 / Architecture

## 技术栈

- 原生微信小程序框架（WXML / WXSS / JS 组件与页面）
- TypeScript（业务与数据层，`tsc --noEmit` 检查；DevTools 编译时转译）
- 无 npm 运行时依赖；无云函数；无外部请求

## 目录结构

```
miniprogram/
├── app.ts / app.json / app.wxss      # 启动：语言初始化 + 仓储初始化
├── styles/tokens.wxss                # 设计令牌（颜色/圆角/阴影）
├── models/                           # DiaryEntry / MoodRecord / AIAnalysis
├── i18n/                             # language.ts(detect/persist), locales/zh-CN.ts, locales/en.ts
├── utils/                            # id.ts, dates.ts(周历/月历/本地化格式化)
├── data/demo.ts                      # 双语确定性演示数据（14+ 天）
├── services/                         # 领域服务层
│   ├── interfaces.ts                 # 面向未来后端的接口定义
│   ├── container.ts                  # 轻量服务定位器
│   ├── journal-repository.ts         # 日记仓储（软删除/恢复/彻底删除/30天清理）
│   ├── mood-repository.ts            # 心情记录仓储
│   ├── settings-repository.ts        # 设置（语言/通知/AI语言偏好）
│   ├── media-service.ts              # 本地媒体持久化（temp→USER_DATA_PATH/media）
│   ├── ai-service.ts                 # MockAIAnalysisService（确定性，本地）
│   ├── speech-service.ts             # Mock 语音识别
│   ├── auth-service.ts               # Mock 会话
│   └── export-service.ts             # 占位导出（本地 JSON）
├── components/
│   ├── app-header/                   # 深色圆角页头（状态栏适配/返回键）
│   ├── mood-face/                    # 9 枚粗圆线稿 SVG 心情图标
│   └── mood-selector/                # 3×3 心情选择网格
├── custom-tab-bar/                   # 深藏青胶囊导航（活动项白圆底）
└── pages/
    ├── welcome/  diary/  editor/  detail/  handwriting/
    └── wellbeing/  insights/  profile/  settings/  search/  trash/  companion/  privacy/  storage/
```

## 分层

1. **表现层**：pages + components（WXML/WXSS/JS），只做渲染与交互转发。
2. **业务/数据层**：services/*（仓储、媒体、AI Mock），TypeScript，全部本地存储（wx.setStorageSync + FileSystemManager）。
3. **模型层**：models/*，纯类型与工厂函数。
4. **国际化层**：i18n/*，`t()` 返回当前语言字典；locale 持久化在 storage `folda_locale`。

## 关键设计

- **服务定位器**：`getContainer()` 惰性单例，页面按需取用；接口定义与 MVP 实现分离，后端化时只需替换实现。
- **媒体生命周期**：`chooseMedia/recorder/canvas → temp path → copyFile 到 USER_DATA_PATH/media/<id>.<ext> → MediaRef.path`；删除日记彻底删除时同步 unlink；孤儿清理比对引用集合。
- **AI 原文保护**：AI 结果存 `entry.ai`；采纳润色需显式确认；编辑正文后 `ai.outdated = true`。
- **软删除**：`deleted/deletedAt` 标记；`hardRemove` 彻底删除；`purgeExpired` 在启动时按 30 天清理。
