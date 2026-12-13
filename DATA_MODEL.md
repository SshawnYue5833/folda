# Folda — 数据模型 / Data Model

## DiaryEntry

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string | 唯一 ID（时间戳+计数+随机） |
| title / text | string | 用户原文（AI 永不覆盖，润色仅在显式采纳后写回 text） |
| createdAt / updatedAt | number | 毫秒时间戳 |
| date / time | string | 业务日期 `yyyy-MM-dd` / `HH:mm` |
| media | MediaRef[] | 本地媒体引用 |
| mood? / moodIntensity? | MoodId / 1–5 | 手动选择；AI 推断仅作建议存储于 ai.suggestedMood |
| location? | string | 可选 |
| tags | string[] | 标签 |
| favorite | boolean | 收藏 |
| ai? | AIAnalysis | 最近一次分析 |
| deleted / deletedAt? | boolean / number | 软删除标记 |

## MediaRef

| 字段 | 说明 |
|---|---|
| kind | photo / video / audio / handwriting |
| path | **持久化**本地路径 `USER_DATA_PATH/media/<id>.<ext>`（demo 数据为 `demo://` 占位，UI 显示"文件缺失"） |
| thumb? / duration? / size? | 视频缩略图 / 音视频秒数 / 字节 |

## AIAnalysis

summary、refinedText?、suggestedMood?、keyEvents[]、topics[]、reflectionQuestions[]、generatedAt、outdated（正文编辑后置 true）、appliedRefine。

## MoodRecord

id、date、time、mood（9 枚举）、intensity(1–5)、source(manual/ai)、note?、createdAt。

## 设置（folda_settings_v2）

locale（zh-CN|en）、notifications(bool)、aiResponseLocalePref(auto|zh-CN|en)。

## 存储键

| 键 | 内容 |
|---|---|
| folda_journal_v2 | 全部日记（含软删除） |
| folda_mood_v2 | 心情记录数组 |
| folda_settings_v2 | 设置 |
| folda_locale | 当前语言 |
| folda_draft | 编辑器草稿 |
| folda_session | Mock 会话 |
| folda_seeded | 演示数据已注入标记 |

## MoodId 枚举

happy / excited / calm / grateful / neutral / tired / anxious / sad / frustrated
