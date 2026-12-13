"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalSettingsRepository = void 0;
const storage_1 = require("./storage");
const KEY = "folda_settings_v2";
const DEFAULTS = {
    locale: "zh-CN",
    notifications: false,
    aiResponseLocalePref: "auto",
};
class LocalSettingsRepository {
    constructor() {
        this.data = { ...DEFAULTS };
    }
    init() {
        this.data = { ...DEFAULTS, ...(0, storage_1.getJSON)(KEY, {}) };
    }
    persist() {
        (0, storage_1.setJSON)(KEY, this.data);
    }
    get() {
        return { ...this.data };
    }
    update(patch) {
        this.data = { ...this.data, ...patch };
        this.persist();
    }
    locale() {
        return this.data.locale;
    }
    setLocale(l) {
        if (l === "zh-CN" || l === "en") {
            this.data.locale = l;
            this.persist();
        }
    }
    t(key) {
        // delegated to i18n; kept for interface compatibility
        const dict = require("../i18n/index").t();
        const v = dict[key];
        return typeof v === "string" ? v : key;
    }
    reset() {
        this.data = { ...DEFAULTS };
        this.persist();
    }
}
exports.LocalSettingsRepository = LocalSettingsRepository;
