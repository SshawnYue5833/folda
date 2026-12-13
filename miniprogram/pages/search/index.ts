// search: local search + filters
import { t, tLocale } from "../../i18n/index";
import { getContainer } from "../../services/container";
import { fullDate, parseDateKey } from "../../utils/dates";
import { goDetail } from "../../services/navigation";
import type { SearchFilters } from "../../services/interfaces";
import type { MoodId } from "../../models/index";

const MOODS: MoodId[] = ["happy", "excited", "calm", "grateful", "neutral", "tired", "anxious", "sad", "frustrated"];

Page({
  data: {
    t: {} as any,
    query: "",
    filters: {} as SearchFilters,
    filtersActive: false,
    showFilterPanel: false,
    moodOptions: [] as { id: string; label: string }[],
    results: [] as any[],
    searched: false,
  },

  onLoad() {
    const dict = t();
    this.setData({
      t: dict,
      moodOptions: MOODS.map((m) => ({
        id: m,
        label: dict["mood" + m.charAt(0).toUpperCase() + m.slice(1)],
      })),
    });
  },

  onQuery(e: any) {
    this.setData({ query: e.detail.value });
    this.runSearch();
  },

  togglePanel() {
    this.setData({ showFilterPanel: !this.data.showFilterPanel });
  },

  setFilter(e: any) {
    const { key, value } = e.currentTarget.dataset;
    const filters: any = { ...this.data.filters };
    if (filters[key] === value) delete filters[key];
    else filters[key] = value;
    this.setData({ filters });
    this.runSearch();
  },

  clearFilters() {
    this.setData({ filters: {} });
    this.runSearch();
  },

  filtersCount() {
    return Object.keys(this.data.filters).length;
  },

  runSearch() {
    const c = getContainer();
    const filters = this.data.filters as SearchFilters;
    const results = c.journalRepo.search(this.data.query, filters);
    const dict = t();
    this.setData({
      searched: true,
      filtersActive: Object.keys(filters).length > 0,
      results: results.map((e) => ({
        id: e.id,
        title: e.title || (tLocale() === "zh-CN" ? "无标题" : "Untitled"),
        date: e.date,
        time: e.time,
        preview: e.text.length > 50 ? e.text.slice(0, 50) + "…" : e.text,
        mood: e.mood,
        photoCount: e.media.filter((m) => m.kind === "photo" || m.kind === "handwriting").length,
      })),
    });
  },

  open(e: any) {
    goDetail(e.currentTarget.dataset.id);
  },
});
