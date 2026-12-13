# Folda — API Specification（未来后端接口 / Future Backend Interfaces Only）

> 仅为未来扩展预留的接口设计文档。**MVP 不实现任何后端**；全部功能本地运行。
> 未来若提供同步/AI 服务，必须满足：默认关闭、用户显式开启、e2e 加密考虑、不含隐藏上传。

## 1. AuthenticationService（现为 Mock）

```
POST /v1/auth/session        → { userId, token, expiresAt }
DELETE /v1/auth/session      → 204
```

## 2. SyncService（JournalRepository 的远端镜像，可选）

```
GET  /v1/entries?since=<ts>           → EntryDTO[]（增量）
PUT  /v1/entries/:id                  → 200（幂等 upsert）
DELETE /v1/entries/:id?hard=true      → 204
```

EntryDTO 与本地 DiaryEntry 同构；媒体以内容寻址 `sha256` 引用。

## 3. MediaService（可选，用户开启同步后）

```
POST /v1/media                        → { id, uploadUrl }（预签名直传）
GET  /v1/media/:id                    → 302 → 预签名下载地址
```

限制：仅用户显式开启云备份时使用；本地副本永远保留。

## 4. AIAnalysisService（现为 Mock）

```
POST /v1/ai/analyze        body: { text, lang }   → AnalysisDTO
POST /v1/ai/refine         body: { text, lang }   → { refined }
```

约束：不得用于训练；响应语言 = 用户 aiResponseLocalePref。

## 5. ExportService

```
GET /v1/export               → application/json 全量快照
```

## 统一约定

- 认证：Bearer token；所有接口可整体禁用（离线模式默认值）。
- 错误：`{ code, message, locale }`；message 按 zh-CN/en 本地化。
- 本文档不构成任何 MvP 实现承诺。
