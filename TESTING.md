# Folda — 测试文档 / Testing

## 静态检查

- `npm run build`（tsc 生成 CommonJS JS）✔
- `npm run typecheck` ✔

## 微信开发者工具 E2E（已执行，2026-12-09）

DevTools 2.02.2609250 + 基础库 3.10.3，模拟器（iPhone 12/13 mini）。
运行方式：以 `--remote-debugging-port=9223` 启动 DevTools，`cli auto` 打开项目，执行 `node scripts/e2e-cdp.mjs`。
动作通过真实页面处理器驱动，断言读取渲染层 DOM、本地存储与截图（截图保存在 `e2e-shots/`）。

**结果：14/14 通过**

| # | 用例 | 验证点 | 结果 |
|---|---|---|---|
| 1 | 首次启动欢迎页 | 标题/副标题渲染；语言选项恰为 简体中文 + English（无日语） | ✔ |
| 2 | 进入应用 + 演示数据 | 周历 7 天、摘要卡 4 张、时间线有今日条目 | ✔ |
| 3 | 日历交互 | 上一周切换、回到今天、展开月历（35 格） | ✔ |
| 4 | 新建日记 | 标题/正文/心情/标签保存，时间线可见 | ✔ |
| 5 | 手动 AI | 生成后出现 5 个 AI 区块；**原文未被修改** | ✔ |
| 6 | 编辑日记 | 保存后 AI 分析标记为过时 | ✔ |
| 7 | 身心 | 心情打卡写入今日；呼吸练习启停与阶段文案 | ✔ |
| 8 | 回顾 | 周/月柱图 + 月度小结渲染 | ✔ |
| 9 | 搜索 | 关键字命中 E2E 日记 | ✔ |
| 10 | 回收站 | 删除 → 回收站 → 恢复（2→1） | ✔ |
| 11 | 语言切换 | en ⇄ zh-CN 即时生效，`folda_locale` 持久化 | ✔ |
| 12 | 本地持久化 | `folda_journal_v2` 中 19 条有效日记 | ✔ |
| 13 | 存储管理 | 用量 3 行 + 未引用媒体清理 | ✔ |
| 14 | AI 伙伴 | 本地 Mock 对话产生 AI 回复 | ✔ |

### 已在模拟器中确认的视觉要点

- 深藏青圆角头部 + 浅灰背景 + 白色圆角卡片 + 蓝/琥珀强调
- 深藏青胶囊导航，活动项白色圆底 + 深色图标
- 9 枚粗圆线稿心情图标（SVG data-URL），无 emoji 图标
- 中文与英文界面截图：`e2e-shots/14-settings-zh.png`、`12-settings-en.png`、`13-diary-en.png`

### 无上传核验

`grep wx.uploadFile / wx.cloud / wx.request` 于 `miniprogram/` → 无命中。全部媒体仅经 `copyFile` 写入 `USER_DATA_PATH/media/`。

### 环境限制与说明

- **miniprogram-automator 在本版 DevTools 中不可用**（`App.getPageStack` 可返回路由，但 `Page.getData/Page.getElement` 报 "page node not found"）。E2E 改用 DevTools 的 CDP 端点直接驱动，见 `scripts/e2e-cdp.mjs`。
- 本机 DevTools 偶发丢弃合成触摸事件，故动作经由页面处理器执行；欢迎页、心情、保存等真实点击路径亦在多次运行中验证通过。
- Demo 数据的媒体为 `demo://` 占位路径，界面显示"缺失"占位属预期。

## 真机仍待验证

- 真实相机拍摄 / 相册选择与本地保存质量
- 麦克风录音权限弹窗与回放
- 视频编解码兼容性
- 存储配额边界与大批量媒体清理
- 上线前需将测试 AppID 替换为正式 AppID，并填写平台隐私权限说明
