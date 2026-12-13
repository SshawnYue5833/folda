// Diary home — dark navy header, week strip calendar, summary cards, day timeline
import { t, tLocale } from "../../i18n/index";
import { getContainer } from "../../services/container";
import type { DiaryEntry } from "../../models/index";
import {
  weekStrip,
  monthGrid,
  monthTitle,
  fullDate,
  parseDateKey,
  todayKey,
  addDays,
  relativeDay,
  toKey,
  type DayCell,
} from "../../utils/dates";
import { goEditor, goDetail } from "../../services/navigation";

function keyOf(d: Date): string {
  return toKey(d);
}

Page({
  data: {
    t: {} as any,
    statusBarH: 44,
    greeting: "",
    monthYear: "",
    weekCells: [] as DayCell[],
    monthCells: [] as DayCell[][],
    expanded: false,
    selectedDate: "",
    selectedFull: "",
    weekdayLabel: "",
    relative: "",
    isToday: false,
    summary: [] as { key: string; label: string; value: string; accent: string }[],
    entries: [] as any[],
    entryCount: 0,
  },

  onLoad() {
    try {
      const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      this.setData({ statusBarH: info.statusBarHeight || 44 });
    } catch (e) {
      /* default */
    }
    this.setData({ selectedDate: todayKey() });
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const c = getContainer();
    const dict = t();
    const selected = this.data.selectedDate || todayKey();
    const entriesByDate = c.journalRepo.getEntriesByDate();

    const week = weekStrip(parseDateKey(selected), entriesByDate);
    const d = parseDateKey(selected);
    const monthCells = monthGrid(d.getFullYear(), d.getMonth() + 1, entriesByDate);

    const h = new Date().getHours();
    const greeting = h < 12 ? dict.greetingMorning : h < 18 ? dict.greetingAfternoon : dict.greetingEvening;

    const all = c.journalRepo.getAll();
    const todayEntries = all.filter((e) => e.date === todayKey()).length;
    const photos = all.reduce(
      (n, e) => n + e.media.filter((m) => m.kind === "photo" || m.kind === "handwriting").length,
      0
    );
    const now = Date.now();
    const weekCount = all.filter((e) => {
      const diff = (now - parseDateKey(e.date).getTime()) / 86400000;
      return diff >= -1 && diff <= 7;
    }).length;

    let moodVal = "—";
    const todays = c.moodRepo.getByDate(todayKey());
    if (todays.length) {
      const m = todays[todays.length - 1].mood;
      moodVal = dict["mood" + m.charAt(0).toUpperCase() + m.slice(1)];
    }

    const dayEntries = c.journalRepo.getByDate(selected);
    const wd = d.getDay();

    this.setData({
      t: dict,
      greeting,
      monthYear: monthTitle(d.getFullYear(), d.getMonth() + 1),
      weekCells: week,
      monthCells,
      selectedDate: selected,
      selectedFull: fullDate(selected, wd),
      weekdayLabel: dict.weekdays[wd],
      relative: relativeDay(selected) || "",
      isToday: selected === todayKey(),
      summary: [
        { key: "today", label: dict.todayEntries, value: String(todayEntries), accent: "blue" },
        { key: "photos", label: dict.photosCaptured, value: String(photos), accent: "amber" },
        { key: "mood", label: dict.moodOverview, value: moodVal, accent: "green" },
        { key: "week", label: dict.memoriesThisWeek, value: String(weekCount), accent: "blue" },
      ],
      entries: dayEntries.map((e) => this.decorate(e, dict)),
      entryCount: dayEntries.length,
    });
  },

  decorate(e: DiaryEntry, dict: any) {
    return {
      id: e.id,
      title: e.title || (tLocale() === "zh-CN" ? "无标题" : "Untitled"),
      preview: e.text.length > 60 ? e.text.slice(0, 60) + "…" : e.text,
      time: e.time,
      mood: e.mood,
      moodLabel: e.mood ? dict["mood" + e.mood.charAt(0).toUpperCase() + e.mood.slice(1)] : "",
      photos: e.media.filter((m) => m.kind === "photo" || m.kind === "handwriting").slice(0, 3),
      hasVideo: e.media.some((m) => m.kind === "video"),
      hasAudio: e.media.some((m) => m.kind === "audio"),
      favorite: e.favorite,
      hasAI: !!e.ai && !e.ai.outdated,
    };
  },

  shiftWeek(n: number) {
    const d = parseDateKey(this.data.selectedDate);
    const sel = addDays(d, n);
    this.setData({ selectedDate: keyOf(sel) });
    this.refresh();
  },

  prevWeek() {
    this.shiftWeek(-7);
  },

  nextWeek() {
    this.shiftWeek(7);
  },

  goToday() {
    this.setData({ selectedDate: todayKey() });
    this.refresh();
  },

  toggleExpand() {
    this.setData({ expanded: !this.data.expanded });
  },

  tapDay(e: any) {
    this.setData({ selectedDate: e.currentTarget.dataset.date, expanded: false });
    this.refresh();
  },

  createEntry() {
    goEditor(undefined, this.data.selectedDate);
  },

  openEntry(e: any) {
    goDetail(e.currentTarget.dataset.id);
  },
});
