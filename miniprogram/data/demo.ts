// Deterministic demo data: demo user, 14+ days of history, mixed media/moods/AI states
import type { DiaryEntry, MoodRecord, MoodId } from "../models/index";
import { newEntry, newMediaRef, toDateKey, toHHmm } from "../models/index";

interface Seed {
  daysAgo: number;
  time: string;
  title: string;
  text: string;
  mood?: MoodId;
  tags: string[];
  favorite?: boolean;
  mediaKinds?: ("photo" | "audio")[]; // only kinds safe in demo (no binary assets shipped)
  withAI?: boolean;
  delete?: boolean;
}

const ZH_SEEDS: Seed[] = [
  { daysAgo: 0, time: "08:15", title: "清晨的咖啡", text: "早起煮了一杯手冲，豆子是上周买的耶加雪菲。窗外有阳光，整个人都平静下来了。", mood: "calm", tags: ["咖啡", "早晨"], favorite: true, withAI: true },
  { daysAgo: 0, time: "20:40", title: "加班后的夜跑", text: "虽然很累，但跑完五公里之后整个人都轻松了。晚风很舒服。", mood: "tired", tags: ["运动"] },
  { daysAgo: 1, time: "12:30", title: "和妈妈的通话", text: "妈妈说家里的花开了，让我有空回去看看。挂了电话心里暖暖的，很感恩。", mood: "grateful", tags: ["家人"], favorite: true, withAI: true },
  { daysAgo: 1, time: "19:05", title: "项目终于上线", text: "忙了两个月的版本终于上线了！团队一起吃了顿火锅庆祝，超级开心。", mood: "excited", tags: ["工作", "朋友"], mediaKinds: ["photo"], withAI: true },
  { daysAgo: 2, time: "09:00", title: "雨天的通勤", text: "下班路上下雨，没带伞，淋了一点。不过雨声听起来挺治愈。", mood: "neutral", tags: ["天气"] },
  { daysAgo: 3, time: "15:20", title: "面试没过", text: "准备了那么久还是没过，有点沮丧。但面试官说我的基础不错，再试试别的机会吧。", mood: "frustrated", tags: ["学习", "工作"] },
  { daysAgo: 3, time: "22:00", title: "深夜的书", text: "失眠，索性起来看书。读到 很喜欢的一句：把日子过成自己喜欢的样子。", mood: "calm", tags: ["学习"] },
  { daysAgo: 4, time: "10:30", title: "公园的野餐", text: "天气超好，和朋友去公园野餐。拍了好多照片，笑得很开心！", mood: "happy", tags: ["朋友", "美食"], favorite: true, mediaKinds: ["photo", "photo", "audio"], withAI: true },
  { daysAgo: 5, time: "14:00", title: "莫名的焦虑", text: "周一综合征，一想到接下来的安排就有点焦虑。深呼吸几次，慢慢好一些。", mood: "anxious", tags: ["心情"] },
  { daysAgo: 6, time: "18:40", title: "一个人看电影", text: "看了部老电影散场的时候有点难过，结局太让人心疼了。", mood: "sad", tags: ["电影"] },
  { daysAgo: 7, time: "11:00", title: "周末的早午餐", text: "睡到自然醒，给自己做了brunch。简单但满足。", mood: "happy", tags: ["美食"], mediaKinds: ["photo"] },
  { daysAgo: 8, time: "16:45", title: "学做面包", text: "第一次做吐司，发酵失败两次，第三次终于成功了！", mood: "excited", tags: ["美食", "学习"] },
  { daysAgo: 9, time: "13:10", title: "平平无奇的一天", text: "上班，开会，回家。普通的一天。", mood: "neutral", tags: [] },
  { daysAgo: 10, time: "09:25", title: "体检报告", text: "体检结果都正常，虚惊一场。以后还是要早点睡。", mood: "grateful", tags: [] },
  { daysAgo: 11, time: "20:15", title: "被这条视频笑死", text: "朋友发来一段猫猫视频，笑到停不下来。", mood: "happy", tags: ["朋友"], mediaKinds: ["photo"] },
  { daysAgo: 12, time: "17:30", title: "加班的雨夜", text: "加班到很晚，出门的时候雨还没停，特别累。", mood: "tired", tags: ["工作"] },
  { daysAgo: 13, time: "10:00", title: "老照片", text: "整理相册翻到三年前的旅行照片，那时候真开心啊。", mood: "grateful", tags: ["旅行"], favorite: true, mediaKinds: ["photo"] },
  { daysAgo: 14, time: "15:00", title: "被误解的委屈", text: "说清楚就好多了，但当下真的很难过。", mood: "sad", tags: ["朋友"] },
];

const EN_SEEDS: Seed[] = [
  { daysAgo: 0, time: "08:15", title: "Morning coffee", text: "Woke up early and made a pour-over with the Yirgacheffe beans from last week. Sunlight through the window calmed everything down.", mood: "calm", tags: ["coffee", "morning"], favorite: true, withAI: true },
  { daysAgo: 0, time: "20:40", title: "Night run after work", text: "Exhausted, but five kilometers in I felt lighter. The evening breeze was wonderful.", mood: "tired", tags: ["sports"] },
  { daysAgo: 1, time: "12:30", title: "Call with mom", text: "Mom said the flowers at home are blooming and told me to visit soon. Felt so warm and grateful after the call.", mood: "grateful", tags: ["family"], favorite: true, withAI: true },
  { daysAgo: 1, time: "19:05", title: "The project finally shipped", text: "Two months of work went live today! The team celebrated with hotpot. So happy!", mood: "excited", tags: ["work", "friends"], mediaKinds: ["photo"], withAI: true },
  { daysAgo: 2, time: "09:00", title: "Rainy commute", text: "It rained on the way home and I forgot my umbrella. Got a bit soaked, but the rain sounded soothing.", mood: "neutral", tags: ["weather"] },
  { daysAgo: 3, time: "15:20", title: "Didn't pass the interview", text: "Prepared for so long and still didn't get it. Frustrated. But the interviewer said my fundamentals are solid — onward.", mood: "frustrated", tags: ["work", "study"] },
  { daysAgo: 3, time: "22:00", title: "Late night book", text: "Couldn't sleep, so I read instead. A line I loved: live your days the way you love.", mood: "calm", tags: ["study"] },
  { daysAgo: 4, time: "10:30", title: "Picnic in the park", text: "Perfect weather. Picnic with friends in the park. Took so many photos and laughed so much!", mood: "happy", tags: ["friends", "food"], favorite: true, mediaKinds: ["photo", "photo", "audio"], withAI: true },
  { daysAgo: 5, time: "14:00", title: "That Monday anxiety", text: "Monday blues. Thinking about the week ahead made me anxious. A few deep breaths helped.", mood: "anxious", tags: ["mood"] },
  { daysAgo: 6, time: "18:40", title: "Movie alone", text: "Watched an old film. The ending left me sad — my heart ached for the characters.", mood: "sad", tags: ["movie"] },
  { daysAgo: 7, time: "11:00", title: "Weekend brunch", text: "Slept in, made myself brunch. Simple but satisfying.", mood: "happy", tags: ["food"], mediaKinds: ["photo"] },
  { daysAgo: 8, time: "16:45", title: "Bread, attempt three", text: "First time making toast. Two failed ferments, but the third one finally worked!", mood: "excited", tags: ["food", "study"] },
  { daysAgo: 9, time: "13:10", title: "An uneventful day", text: "Work, meetings, home. An ordinary day.", mood: "neutral", tags: [] },
  { daysAgo: 10, time: "09:25", title: "Check-up results", text: "Everything normal — false alarm. Should sleep earlier from now on.", mood: "grateful", tags: [] },
  { daysAgo: 11, time: "20:15", title: "Cat video of the year", text: "A friend sent a cat video and I couldn't stop laughing.", mood: "happy", tags: ["friends"], mediaKinds: ["photo"] },
  { daysAgo: 12, time: "17:30", title: "Overtime rain", text: "Worked late. The rain was still falling when I left. So tired.", mood: "tired", tags: ["work"] },
  { daysAgo: 13, time: "10:00", title: "Old photos", text: "Organizing the album and found travel photos from three years ago. What a happy time.", mood: "grateful", tags: ["travel"], favorite: true, mediaKinds: ["photo"] },
  { daysAgo: 14, time: "15:00", title: "Misunderstood", text: "It got sorted out after we talked, but in the moment it really hurt.", mood: "sad", tags: ["friends"] },
];

/**
 * Build demo entries & mood records.
 * mediaKinds "photo"/"audio" are seeded as media entries with a placeholder path that
 * the demo seeds as MISSING on purpose — detail page handles missing files gracefully.
 */
export function buildDemoData(zh: boolean): { entries: DiaryEntry[]; moods: MoodRecord[] } {
  const seeds = zh ? ZH_SEEDS : EN_SEEDS;
  const entries: DiaryEntry[] = [];
  const moods: MoodRecord[] = [];
  let counter = 0;
  for (const seed of seeds) {
    counter += 1;
    const d = new Date();
    d.setDate(d.getDate() - seed.daysAgo);
    const [h, mi] = seed.time.split(":");
    d.setHours(parseInt(h, 10), parseInt(mi, 10), 0, 0);
    const media = (seed.mediaKinds || []).map((kind) =>
      newMediaRef(kind, `demo://missing/${seed.daysAgo}-${counter}-${kind}`, { size: 0 })
    );
    const entry = newEntry({
      title: seed.title,
      text: seed.text,
      createdAt: d.getTime(),
      date: toDateKey(d),
      time: toHHmm(d),
      media,
      mood: seed.mood,
      tags: seed.tags,
      favorite: !!seed.favorite,
      updatedAt: d.getTime(),
    });
    // Demo media paths are placeholders (no real binaries shipped). Mark size 0 so
    // detail view can show a "file missing" placeholder instead of broken images.
    entry.ai = seed.withAI
      ? {
          summary: "",
          keyEvents: [],
          topics: [],
          reflectionQuestions: [],
          generatedAt: d.getTime(),
          outdated: false,
        }
      : undefined;
    entries.push(entry);
    if (seed.mood) {
      moods.push({
        id: `mood-${seed.daysAgo}-${counter}`,
        date: entry.date,
        time: entry.time,
        mood: seed.mood,
        intensity: ((seed.daysAgo + counter) % 5) + 1,
        source: "manual",
        createdAt: d.getTime(),
      });
    }
  }
  // one soft-deleted entry
  const del = newEntry({ title: zh ? "随手记（已删除）" : "Quick note (deleted)", text: zh ? "测试回收站" : "trash test" });
  del.deleted = true;
  del.deletedAt = Date.now() - 2 * 86400000;
  entries.push(del);
  return { entries, moods };
}
