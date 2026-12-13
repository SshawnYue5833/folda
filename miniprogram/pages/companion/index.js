"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// companion: mock offline chat with deterministic empathetic responses
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const ZH_REPLIES = [
    "听起来今天是充实的一天。想多说说吗？",
    "谢谢你愿意分享。不管是好是坏，记下来就是善待自己。",
    "我听到了。如果那是辛苦的，请记得对自己温柔一点。",
    "这很值得记录。你打算怎么庆祝或休息一下呢？",
    "每个人都会有这样的时刻，你并不孤单。",
];
const EN_REPLIES = [
    "Sounds like a full day. Want to tell me more?",
    "Thanks for sharing. Writing it down — good or bad — is a kindness to yourself.",
    "I hear you. If today was hard, be gentle with yourself.",
    "That's worth recording. How will you celebrate or rest?",
    "Everyone has moments like this. You're not alone.",
];
Page({
    data: {
        t: {},
        msgs: [],
        input: "",
        scrollInto: "",
    },
    onShow() {
        const dict = (0, index_1.t)();
        if (!this.data.msgs.length) {
            this.setData({
                t: dict,
                msgs: [{ role: "ai", text: dict.companionIntro }],
            });
        }
        else {
            this.setData({ t: dict });
        }
    },
    onInput(e) {
        this.setData({ input: e.detail.value });
    },
    send() {
        const text = (this.data.input || "").trim();
        if (!text)
            return;
        const c = (0, container_1.getContainer)();
        // simple deterministic reply seeding: hash message + count
        const hash = text.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
        const pool = (0, index_1.tLocale)() === "zh-CN" ? ZH_REPLIES : EN_REPLIES;
        const reply = pool[hash % pool.length];
        const msgs = [...this.data.msgs, { role: "user", text }];
        this.setData({ msgs, input: "", scrollInto: "msg-bottom" });
        setTimeout(() => {
            this.setData({ msgs: [...this.data.msgs, { role: "ai", text: reply }], scrollInto: "msg-bottom" });
        }, 500);
    },
});
