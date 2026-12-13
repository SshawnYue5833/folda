"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockAIAnalysisService = void 0;
const index_1 = require("../i18n/index");
/** Deterministic hash → stable mock output per entry text. */
function hash(s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++)
        h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h;
}
const MOOD_KEYWORDS = {
    happy: ["开心", "笑", "快乐", "happy", "joy", "smile"],
    excited: ["兴奋", "激动", "期待", "excited", "thrilled", "can't wait"],
    calm: ["平静", "安静", "放松", "calm", "peaceful", "relaxed"],
    grateful: ["感谢", "感恩", "grateful", "thankful", "blessed"],
    neutral: ["平常", "普通", "normal", "usual", "ordinary"],
    tired: ["累", "疲惫", "tired", "exhausted", "sleepy"],
    anxious: ["焦虑", "紧张", "担心", "anxious", "worried", "nervous"],
    sad: ["难过", "伤心", "哭", "sad", "cry", "unhappy"],
    frustrated: ["沮丧", "烦", "受挫", "frustrated", "annoyed", "stuck"],
};
function detectMood(text) {
    const lower = text.toLowerCase();
    let best;
    let bestScore = 0;
    for (const [mood, words] of Object.entries(MOOD_KEYWORDS)) {
        const score = words.reduce((acc, w) => acc + (lower.includes(w) ? 1 : 0), 0);
        if (score > bestScore) {
            best = mood;
            bestScore = score;
        }
    }
    return best;
}
function topicsOf(text) {
    const candidates = ["工作", "家人", "朋友", "旅行", "美食", "运动", "天气", "学习", "电影", "音乐",
        "work", "family", "friends", "travel", "food", "sports", "weather", "study", "movie", "music"];
    const lower = text.toLowerCase();
    return candidates.filter((c) => lower.includes(c)).slice(0, 4);
}
function sentencesOf(text) {
    return text
        .split(/[。！？.!?\n]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 2);
}
class MockAIAnalysisService {
    constructor(settings) {
        this.settings = settings;
    }
    resolveLocale(entry) {
        const pref = this.settings.get().aiResponseLocalePref;
        if (pref !== "auto") {
            (0, index_1.changeLocale)(pref);
            return;
        }
        // preference "auto": use current UI locale (set at launch) — diary-lang detection is best-effort
        (0, index_1.changeLocale)((0, index_1.tLocale)());
    }
    async analyze(entry) {
        // Simulated deterministic processing delay
        await new Promise((r) => setTimeout(r, 600));
        this.resolveLocale(entry);
        const dict = (0, index_1.t)();
        const seed = hash(entry.text + entry.title);
        const allText = `${entry.title} ${entry.text}`;
        const mood = detectMood(allText) || entry.mood || "neutral";
        const sents = sentencesOf(entry.text);
        const topicWords = topicsOf(allText);
        const summaryTemplates = {
            "zh-CN": [
                (s) => `这是一篇关于${topicWords[0] || "日常生活"}的日记。${s}`,
                (s) => `你记录了${entry.date}的一天。${s}`,
            ],
            en: [
                (s) => `A diary entry about ${topicWords[0] || "daily life"}. ${s}`,
                (s) => `You recorded your day on ${entry.date}. ${s}`,
            ],
        };
        const firstSentence = sents[0] || "";
        const summary = summaryTemplates[(0, index_1.tLocale)() === "zh-CN" ? "zh-CN" : "en"][seed % 2](firstSentence);
        const refined = (0, index_1.tLocale)() === "zh-CN"
            ? `${firstSentence}${entry.text.length > 40 ? "……" : ""}（润色：语句更加流畅，情感的表达也更细腻了。）`
            : `${firstSentence}${entry.text.length > 40 ? "…" : ""} (Refined: smoother sentences, more nuanced feeling.)`;
        const keyEvents = sents.slice(0, 2);
        const topics = topicWords.length ? topicWords : [(0, index_1.tLocale)() === "zh-CN" ? "日常" : "daily life"];
        const questions = (0, index_1.tLocale)() === "zh-CN"
            ? [
                "今天最令你印象深刻的是什么？",
                "如果重来一次，你会做些什么不一样的事？",
                "此刻的你，想对明天的自己说什么？",
            ]
            : [
                "What stood out most today?",
                "If you could redo today, what would you do differently?",
                "What would you like to tell tomorrow's you?",
            ];
        return {
            summary,
            refinedText: refined,
            suggestedMood: mood,
            keyEvents,
            topics,
            reflectionQuestions: questions,
            generatedAt: Date.now(),
            outdated: false,
            appliedRefine: false,
        };
    }
}
exports.MockAIAnalysisService = MockAIAnalysisService;
