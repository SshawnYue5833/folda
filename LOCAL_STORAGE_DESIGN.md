# Folda — 本地存储设计 / Local Storage Design

## 严格约束

**所有日记文字、照片、视频、语音、手写图仅保存在用户设备本地。**
禁止并未实现：`wx.uploadFile`、云开发、自动备份/同步、第三方上传、外部 AI 媒体处理、任何隐藏网络请求。

## 媒体持久化流程

1. 来源：`wx.chooseMedia(...)`（照片/视频）、录音 `wx.getRecorderManager()`（aac）、手写 `wx.canvasToTempFilePath`（png）。
2. 拿到 **临时路径** 后立即 `FileSystemManager.copyFile` → `${wx.env.USER_DATA_PATH}/media/<id>.<ext>`。
3. 生成 `MediaRef`（含大小；仅持久路径有效，temp 路径绝不入库存放）。
4. 预览/回放/预览大图均使用持久路径。
5. 删除媒体或彻底删除日记时 `unlinkSync` 对应文件；恢复日记不触碰文件。

## 缺失媒体处理

详情/列表渲染前用 `accessSync` 检测文件存在性；不存在则显示占位框（demo 数据以 `demo://` 路径占位，同样走缺失分支）。

## 配额与清理

- `wx.getStorageInfoSync()` 报告 KV 存储（日记 JSON）占用；`readdirSync + statSync` 统计媒体目录字节。
- "清理未引用文件"：遍历媒体目录，对照全部日记的 `MediaRef.path` 集合，`unlinkSync` 未引用者。
- 软删除日记 30 天后，启动时 `purgeExpired(30)` 自动清理（连带孤儿媒体清理兜底）。

## 设备变更 / 数据丢失风险（须向用户说明）

- 清理微信数据、删除小程序、重装微信 → 本地日记与媒体**一并丢失**。
- 更换设备不会自动迁移；未来备份/同步将以需用户主动开启的独立功能提供。
- 以上风险在 `pages/privacy` 与 `pages/storage` 页面持久展示。

## 离线可用性

核心链路（浏览/写作/心情/搜索/回收站）零网络依赖；Mock AI 为本地确定性计算，亦离线可用。
