"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// detail: view an entry; favorite, edit, delete, manual AI analysis with refine apply
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const navigation_1 = require("../../services/navigation");
Page({
    data: {
        t: {},
        entry: null,
        photos: [],
        hasVideo: false,
        hasAudio: false,
        audioPlaying: false,
        aiState: "none",
        showCompare: false,
    },
    onLoad(options) {
        this._id = options.id;
        this._audio = wx.createInnerAudioContext();
        this.refresh();
    },
    onUnload() {
        try {
            this._audio.destroy();
        }
        catch (e) { /* ignore */ }
    },
    onShow() {
        this.refresh();
    },
    refresh() {
        const c = (0, container_1.getContainer)();
        const dict = (0, index_1.t)();
        const e = c.journalRepo.getById(this._id);
        if (!e) {
            wx.showToast({ title: dict.empty, icon: "none" });
            setTimeout(() => wx.navigateBack(), 500);
            return;
        }
        const mo = e.mood ? dict["mood" + e.mood.charAt(0).toUpperCase() + e.mood.slice(1)] : "";
        const locale = (0, index_1.tLocale)();
        this._localeAtLoad = locale;
        this.setData({
            t: dict,
            entry: {
                ...e,
                moodLabel: mo,
                dateLine: `${e.date} ${e.time}`,
                aiSummary: e.ai && e.ai.summary,
                aiRefined: e.ai && e.ai.refinedText,
                aiQuestions: (e.ai && e.ai.reflectionQuestions) || [],
                aiTopics: (e.ai && e.ai.topics) || [],
                aiKeyEvents: (e.ai && e.ai.keyEvents) || [],
                suggestedMoodLabel: e.ai && e.ai.suggestedMood ? dict["mood" + e.ai.suggestedMood.charAt(0).toUpperCase() + e.ai.suggestedMood.slice(1)] : "",
            },
            photos: e.media.filter((m) => m.kind === "photo" || m.kind === "handwriting").map((m) => ({
                ...m,
                missing: m.path.startsWith("demo://") || !c.mediaService.exists(m.path),
            })),
            hasVideo: e.media.some((m) => m.kind === "video"),
            hasAudio: e.media.some((m) => m.kind === "audio"),
            audioPlaying: false,
            aiState: e.ai ? (e.ai.outdated ? "done" : "done") : "none",
        });
    },
    toggleFav() {
        const c = (0, container_1.getContainer)();
        const e = c.journalRepo.getById(this._id);
        if (!e)
            return;
        e.favorite = !e.favorite;
        c.journalRepo.save(e);
        this.refresh();
    },
    edit() {
        (0, navigation_1.goEditor)(this._id);
    },
    deleteEntry() {
        const dict = this.data.t;
        wx.showModal({
            title: dict.deleteEntry,
            content: dict.deleteConfirm,
            confirmColor: "#E47777",
            success: (res) => {
                if (res.confirm) {
                    (0, container_1.getContainer)().journalRepo.softDelete(this._id);
                    wx.navigateBack();
                }
            },
        });
    },
    previewPhoto(e) {
        const i = e.currentTarget.dataset.i;
        const photos = this.data.photos.filter((p) => !p.missing);
        if (!photos.length)
            return;
        wx.previewImage({
            urls: photos.map((p) => p.path),
            current: photos[Math.min(i, photos.length - 1)].path,
        });
    },
    playVideo() {
        var _a;
        const vid = (_a = (0, container_1.getContainer)().journalRepo.getById(this._id)) === null || _a === void 0 ? void 0 : _a.media.find((m) => m.kind === "video");
        if (vid && !vid.path.startsWith("demo://")) {
            wx.previewMedia({ urls: [{ url: vid.path, type: "video" }] });
        }
        else {
            wx.showToast({ title: this.data.t.notSupported, icon: "none" });
        }
    },
    playAudio() {
        const e = (0, container_1.getContainer)().journalRepo.getById(this._id);
        const aud = e && e.media.find((m) => m.kind === "audio");
        if (!aud || aud.path.startsWith("demo://")) {
            wx.showToast({ title: (0, index_1.t)().notSupported, icon: "none" });
            return;
        }
        if (this.data.audioPlaying) {
            this._audio.stop();
            this.setData({ audioPlaying: false });
            return;
        }
        this._audio.src = aud.path;
        this._audio.onError(() => wx.showToast({ title: (0, index_1.t)().playFailed, icon: "none" }));
        this._audio.onEnded(() => this.setData({ audioPlaying: false }));
        this._audio.play();
        this.setData({ audioPlaying: true });
    },
    // ---- AI ----
    async generateAI() {
        const c = (0, container_1.getContainer)();
        if (this.data.aiState === "processing")
            return;
        this.setData({ aiState: "processing" });
        try {
            const e = c.journalRepo.getById(this._id);
            if (!e)
                return;
            const analysis = await c.aiService.analyze(e);
            e.ai = { ...analysis };
            c.journalRepo.save(e);
            this.setData({ aiState: "done" });
            this.refresh();
        }
        catch (err) {
            this.setData({ aiState: "failed" });
        }
    },
    toggleCompare() {
        this.setData({ showCompare: !this.data.showCompare });
    },
    applyRefine() {
        const c = (0, container_1.getContainer)();
        const e = c.journalRepo.getById(this._id);
        if (!e || !e.ai || !e.ai.refinedText)
            return;
        e.text = e.ai.refinedText;
        e.ai.appliedRefine = true;
        c.journalRepo.save(e);
        wx.showToast({ title: (0, index_1.t)().aiApplied, icon: "success" });
        this.refresh();
    },
});
