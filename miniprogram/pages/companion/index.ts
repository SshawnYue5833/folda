// companion: mock offline chat with deterministic empathetic responses
import { t, tLocale } from "../../i18n/index";
import { getContainer } from "../../services/container";

interface Msg {
  role: "user" | "ai";
  text: string;
}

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
    t: {} as any,
    msgs: [] as Msg[],
    input: "",
    scrollInto: "",
  },

  onShow() {
    const dict = t();
    if (!this.data.msgs.length) {
      this.setData({
        t: dict,
        msgs: [{ role: "ai", text: dict.companionIntro }],
      });
    } else {
      this.setData({ t: dict });
    }
  },

  onInput(e: any) {
    this.setData({ input: e.detail.value });
  },

  send() {
    const text = (this.data.input || "").trim();
    if (!text) return;
    const c = getContainer();
    // simple deterministic reply seeding: hash message + count
    const hash = text.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const pool = tLocale() === "zh-CN" ? ZH_REPLIES : EN_REPLIES;
    const reply = pool[hash % pool.length];
    const msgs = [...this.data.msgs, { role: "user", text } as Msg];
    this.setData({ msgs, input: "", scrollInto: "msg-bottom" });
    setTimeout(() => {
      this.setData({ msgs: [...this.data.msgs, { role: "ai", text: reply } as Msg], scrollInto: "msg-bottom" });
    }, 500);
  },
});
