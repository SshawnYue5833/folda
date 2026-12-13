// editor: create/edit a diary entry — text, photos, video, voice, handwriting, mood, tags
import { t, tLocale } from "../../i18n/index";
import { getContainer } from "../../services/container";
import type { DiaryEntry, MediaRef } from "../../models/index";
import { newEntry, newMediaRef, toDateKey, toHHmm } from "../../models/index";
import { goDetail, Routes } from "../../services/navigation";

const DRAFT_KEY = "folda_draft";

interface Recorder extends Record<string, any> {}

Page({
  data: {
    t: {} as any,
    isEdit: false,
    entryId: "",
    date: "",
    time: "",
    title: "",
    text: "",
    tags: [] as string[],
    tagInput: "",
    mood: "",
    moodLabel: "",
    intensity: 3,
    showIntensity: false,
    photos: [] as (MediaRef & { missing?: boolean })[],
    videos: [] as (MediaRef & { missing?: boolean })[],
    audios: [] as (MediaRef & { missing?: boolean; playing?: boolean })[],
    recording: false,
    recordSeconds: 0,
    location: "",
    saving: false,
  },

  onLoad(options: any) {
    const c = getContainer();
    const dict = t();
    const editId = options && options.id;
    if (editId) {
      const e = c.journalRepo.getById(editId);
      if (e) {
        this._entry = e;
        this.setData({
          t: dict,
          isEdit: true,
          entryId: e.id,
          date: e.date,
          time: e.time,
          title: e.title,
          text: e.text,
          tags: [...e.tags],
          mood: e.mood || "",
          moodLabel: e.mood ? dict["mood" + e.mood.charAt(0).toUpperCase() + e.mood.slice(1)] : "",
          intensity: e.moodIntensity || 3,
          photos: this.checkMedia(e.media, ["photo", "handwriting"]),
          videos: this.checkMedia(e.media, ["video"]),
          audios: this.checkMedia(e.media, ["audio"]),
          location: e.location || "",
        });
        return;
      }
    }
    // new entry: pre-fill date or restore draft
    const now = new Date();
    let date = (options && options.date) || toDateKey(now);
    if (!options || !options.date) date = toDateKey(now);
    this.setData({
      t: dict,
      isEdit: false,
      date,
      time: toHHmm(now),
    });
    this.restoreDraft();
  },

  checkMedia(media: MediaRef[], kinds: string[]) {
    const c = getContainer();
    return media
      .filter((m) => kinds.includes(m.kind))
      .map((m) => ({ ...m, missing: m.path.startsWith("demo://") || !c.mediaService.exists(m.path) }));
  },

  onUnload() {
    // autosave draft on exit (new entries only)
    if (!this.data.isEdit && (this.data.title || this.data.text || this.data.photos.length || this.data.audios.length)) {
      this.saveDraft();
    }
    this.stopRecording(false);
  },

  saveDraft() {
    try {
      wx.setStorageSync(DRAFT_KEY, JSON.stringify({
        date: this.data.date,
        title: this.data.title,
        text: this.data.text,
        tags: this.data.tags,
        mood: this.data.mood,
      }));
    } catch (e) { /* ignore */ }
  },

  restoreDraft() {
    try {
      const raw = wx.getStorageSync(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && d.date === this.data.date) {
        this.setData({
          title: d.title || "",
          text: d.text || "",
          tags: d.tags || [],
          mood: d.mood || "",
          moodLabel: d.mood ? t()["mood" + d.mood.charAt(0).toUpperCase() + d.mood.slice(1)] : "",
        });
        wx.showToast({ title: t().draftRestored, icon: "none" });
      }
    } catch (e) { /* ignore */ }
  },

  clearDraft() {
    try { wx.removeStorageSync(DRAFT_KEY); } catch (e) { /* ignore */ }
  },

  // ---- inputs ----
  onTitle(e: any) { this.setData({ title: e.detail.value }); },
  onText(e: any) { this.setData({ text: e.detail.value }); },
  onTagInput(e: any) { this.setData({ tagInput: e.detail.value }); },
  addTag() {
    const v = (this.data.tagInput || "").trim();
    if (v && !this.data.tags.includes(v)) {
      this.setData({ tags: [...this.data.tags, v], tagInput: "" });
    }
  },
  removeTag(e: any) {
    const i = e.currentTarget.dataset.i;
    const tags = [...this.data.tags];
    tags.splice(i, 1);
    this.setData({ tags });
  },

  onMoodChange(e: any) {
    const mood = e.detail.mood;
    const dict = t();
    this.setData({
      mood,
      moodLabel: mood ? dict["mood" + mood.charAt(0).toUpperCase() + mood.slice(1)] : "",
      showIntensity: !!mood,
    });
  },
  onIntensity(e: any) {
    this.setData({ intensity: Number(e.detail.value) });
  },

  // ---- media ----
  addPhoto() {
    wx.chooseMedia({
      count: 9,
      mediaType: ["image"],
      sourceType: ["album", "camera"],
      success: async (res) => {
        const c = getContainer();
        const added: MediaRef[] = [];
        for (const f of res.tempFiles) {
          try {
            added.push(await c.mediaService.persist(f.tempFilePath, "photo"));
          } catch (err) {
            wx.showToast({ title: t().mediaSaveFailed, icon: "none" });
          }
        }
        this.setData({ photos: [...this.data.photos, ...added.map((m) => ({ ...m, missing: false }))] });
      },
      fail: (err) => {
        if (err && /auth|permission/i.test(JSON.stringify(err))) {
          wx.showToast({ title: t().permDenied, icon: "none" });
        }
      },
    });
  },

  addVideo() {
    wx.chooseMedia({
      count: 1,
      mediaType: ["video"],
      sourceType: ["album", "camera"],
      maxDuration: 15,
      success: async (res) => {
        const c = getContainer();
        const f = res.tempFiles[0];
        try {
          const ref = await c.mediaService.persist(f.tempFilePath, "video");
          this.setData({ videos: [...this.data.videos, { ...ref, missing: false }] });
        } catch (err) {
          wx.showToast({ title: t().mediaSaveFailed, icon: "none" });
        }
      },
    });
  },

  // ---- voice ----
  toggleRecord() {
    if (this.data.recording) {
      this.stopRecording(true);
    } else {
      this.startRecording();
    }
  },

  startRecording() {
    const rec = wx.getRecorderManager();
    this._recorder = rec;
    rec.onStart(() => {
      this.setData({ recording: true, recordSeconds: 0 });
      this._recordTimer = setInterval(() => {
        this.setData({ recordSeconds: this.data.recordSeconds + 1 });
      }, 1000);
    });
    rec.onStop(async (res: any) => {
      clearInterval(this._recordTimer);
      this.setData({ recording: false });
      if (!res.tempFilePath || !res.duration) return;
      if (res.duration < 500) return; // ignore taps
      const c = getContainer();
      try {
        const ref = await c.mediaService.persist(res.tempFilePath, "audio");
        this.setData({
          audios: [...this.data.audios, { ...ref, duration: Math.round(res.duration / 1000), missing: false, playing: false }],
        });
      } catch (err) {
        wx.showToast({ title: t().recordFailed, icon: "none" });
      }
    });
    rec.onError(() => {
      clearInterval(this._recordTimer);
      this.setData({ recording: false });
      wx.showToast({ title: t().recordFailed, icon: "none" });
    });
    rec.start({ duration: 60000, format: "aac" });
  },

  stopRecording(save: boolean) {
    clearInterval(this._recordTimer);
    if (this.data.recording && this._recorder) {
      this._recorder.stop();
    }
    this.setData({ recording: false });
  },

  playAudio(e: any) {
    const i = e.currentTarget.dataset.i;
    const item = this.data.audios[i];
    if (!item || item.missing) return;
    const ctx = (this._audioCtx = this._audioCtx || wx.createInnerAudioContext());
    ctx.stop();
    ctx.src = item.path;
    ctx.onEnded(() => {
      const audios = [...this.data.audios];
      audios[i] = { ...audios[i], playing: false };
      this.setData({ audios });
    });
    ctx.onError(() => wx.showToast({ title: t().playFailed, icon: "none" }));
    ctx.play();
    const audios = [...this.data.audios];
    audios[i] = { ...audios[i], playing: true };
    this.setData({ audios });
  },

  removeMedia(e: any) {
    const { list, i } = e.currentTarget.dataset;
    const arr = [...(this as any).data[list]] as (MediaRef & { missing?: boolean })[];
    const [removed] = arr.splice(i, 1);
    if (removed && !removed.missing && !removed.path.startsWith("demo://")) {
      getContainer().mediaService.remove(removed);
    }
    this.setData({ [list]: arr } as any);
  },

  previewPhoto(e: any) {
    const i = e.currentTarget.dataset.i;
    const urls = this.data.photos.filter((p) => !p.missing).map((p) => p.path);
    const idx = Math.min(i, urls.length - 1);
    if (urls.length) wx.previewImage({ urls, current: urls[idx] });
  },

  goHandwriting() {
    // dedicated handwriting page; result comes back via event channel
    const ch = this.getOpenerEventChannel && this.getOpenerEventChannel();
    if (ch) (this as any)._currentEventChannel = ch;
    wx.navigateTo({
      url: "/pages/handwriting/index",
      events: {
        handwritingDone: async (tempPath: string) => {
          const c = getContainer();
          try {
            const ref = await c.mediaService.persist(tempPath, "handwriting");
            this.setData({ photos: [...this.data.photos, { ...ref, missing: false }] });
          } catch (e) {
            wx.showToast({ title: t().mediaSaveFailed, icon: "none" });
          }
        },
      },
    });
  },

  // ---- save ----
  async save() {
    if (this.data.saving) return;
    const c = getContainer();
    this.setData({ saving: true });
    try {
      const media = [...this.data.photos, ...this.data.videos, ...this.data.audios];
      let entry: DiaryEntry;
      if (this.data.isEdit && this._entry) {
        entry = {
          ...this._entry,
          title: this.data.title.trim(),
          text: this.data.text,
          media,
          mood: (this.data.mood || undefined) as any,
          moodIntensity: this.data.mood ? this.data.intensity : undefined,
          tags: this.data.tags,
          location: this.data.location || undefined,
        };
      } else {
        entry = newEntry({
          title: this.data.title.trim(),
          text: this.data.text,
          date: this.data.date,
          time: this.data.time,
          media,
          mood: (this.data.mood || undefined) as any,
          moodIntensity: this.data.mood ? this.data.intensity : undefined,
          tags: this.data.tags,
          location: this.data.location || undefined,
        });
        // manual mood also recorded to mood history
        if (this.data.mood) {
          c.moodRepo.add({
            id: "mr-" + entry.id,
            date: entry.date,
            time: entry.time,
            mood: this.data.mood as any,
            intensity: this.data.intensity,
            source: "manual",
            createdAt: Date.now(),
          });
        }
      }
      c.journalRepo.save(entry);
      this.clearDraft();
      this.setData({ saving: false });
      wx.showToast({ title: t().saved, icon: "success" });
      setTimeout(() => {
        wx.navigateBack();
      }, 600);
    } catch (err) {
      this.setData({ saving: false });
      wx.showToast({ title: t().saveFailed, icon: "none" });
    }
  },
} as any);
