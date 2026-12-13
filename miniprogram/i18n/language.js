"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLocale = getLocale;
exports.setLocale = setLocale;
exports.getLocaleVersion = getLocaleVersion;
exports.detectLocale = detectLocale;
exports.isSupported = isSupported;
const KEY = "folda_locale";
const SUPPORTED = ["zh-CN", "en"];
let current = "zh-CN";
let version = 0;
function getLocale() {
    return current;
}
function setLocale(l) {
    if (!SUPPORTED.includes(l))
        l = "zh-CN";
    if (l !== current)
        version += 1;
    current = l;
    try {
        wx.setStorageSync(KEY, l);
    }
    catch (e) {
        /* storage may fail; keep in-memory value */
    }
}
function getLocaleVersion() {
    return version;
}
/** First launch: detect system language, map to supported locale, persist. */
function detectLocale() {
    try {
        const stored = wx.getStorageSync(KEY);
        if (stored === "zh-CN" || stored === "en")
            return stored;
    }
    catch (e) {
        /* fall through to detection */
    }
    let detected = "";
    try {
        const app = wx.getAppBaseInfo ? wx.getAppBaseInfo() : wx.getSystemInfoSync();
        detected = (app.language || "").toLowerCase();
    }
    catch (e) {
        detected = "";
    }
    const mapped = detected.startsWith("zh") ? "zh-CN" : detected.startsWith("en") ? "en" : "zh-CN";
    setLocale(mapped);
    return mapped;
}
function isSupported(l) {
    return SUPPORTED.includes(l);
}
