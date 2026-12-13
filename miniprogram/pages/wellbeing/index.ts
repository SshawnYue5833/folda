// wellbeing: mood log, history, distribution, reflections, breathing exercise
import { t, tLocale } from "../../i18n/index";
import { getContainer } from "../../services/container";
import type { MoodRecord } from "../../models/index";
import { todayKey } from "../../utils/dates";
import { generateId } from "../../utils/id";

const MOODS = ["happy", "excited", "calm", "grateful", "neutral", "tired", "anxious", "sad", "frustrated"];

Page({
  data: {
    t: {} as any,
    statusBar: 44,
    todayMood: "",
    todayMoodLabel: "",
    history: [] as any[],
    distribution: [] as any[],
    prompt: "",
    phaseLabel: "",
    breathing: false,
    breathPhase: "",
    breathCount: 0,
    totalLogged: 0,
  },

  onLoad() {
    try {
      const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      this.setData({ statusBar: info.statusBarHeight || 44 });
    } catch (e) { /* default */ }
    this.refresh();
  },

  onShow() {
    this.refresh();
  },

  onHide() {
    this.stopBreath();
  },

  refresh() {
    const c = getContainer();
    const dict = t();
    const all = c.moodRepo.getAll();
    const todays = c.moodRepo.getByDate(todayKey());
    const todayMood = todays.length ? todays[todays.length - 1].mood : "";

    const history = all.slice(0, 14).map((r: MoodRecord) => ({
      ...r,
      moodLabel: dict["mood" + r.mood.charAt(0).toUpperCase() + r.mood.slice(1)],
      dateLine: `${r.date.slice(5)} ${r.time}`,
    }));

    const dist = MOODS.map((m) => ({
      mood: m,
      label: dict["mood" + m.charAt(0).toUpperCase() + m.slice(1)],
      count: all.filter((r) => r.mood === m).length,
    }));
    const maxC = Math.max(1, ...dist.map((d) => d.count));

    const dayIdx = Math.floor(Date.now() / 86400000) % dict.reflectionPrompts.length;
    const hour = new Date().getHours();
    const phaseLabel = hour < 12 ? dict.morningReflection : dict.eveningReflection;

    this.setData({
      t: dict,
      todayMood,
      todayMoodLabel: todayMood ? dict["mood" + todayMood.charAt(0).toUpperCase() + todayMood.slice(1)] : "",
      phaseLabel,
      history,
      distribution: dist.map((d) => ({ ...d, pct: Math.round((d.count / maxC) * 100) })),
      prompt: dict.reflectionPrompts[dayIdx],
      totalLogged: all.length,
    });
  },

  pickMood(e: any) {
    const mood = e.detail.mood;
    if (!mood) return;
    const c = getContainer();
    const now = new Date();
    const rec: MoodRecord = {
      id: generateId(),
      date: todayKey(),
      time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      mood: mood as any,
      intensity: 3,
      source: "manual",
      createdAt: now.getTime(),
    };
    c.moodRepo.add(rec);
    const dict = t();
    wx.showToast({ title: dict["mood" + mood.charAt(0).toUpperCase() + mood.slice(1)] + " ✓", icon: "none" });
    this.setData({ todayMood: mood });
    this.refresh();
  },

  startBreath() {
    if (this.data.breathing) {
      this.stopBreath();
      return;
    }
    this.setData({ breathing: true, breathPhase: this.data.t.breathIn, breathCount: 0 });
    const dict = t();
    const phases: [string, number][] = [
      [dict.breathIn, 4],
      [dict.breathHold, 4],
      [dict.breathOut, 6],
    ];
    let i = 0;
    const next = () => {
      if (!this.data.breathing) return;
      const [label, sec] = phases[i % 3];
      this.setData({ breathPhase: label });
      if (i % 3 === 2) this.setData({ breathCount: this.data.breathCount + 1 });
      this._breathTimer = setTimeout(next, sec * 1000);
      i += 1;
    };
    next();
  },

  stopBreath() {
    clearTimeout(this._breathTimer);
    if (this.data.breathing) this.setData({ breathing: false });
  },
});
