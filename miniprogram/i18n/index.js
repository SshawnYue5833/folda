"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.en = exports.zhCN = void 0;
exports.initLocale = initLocale;
exports.t = t;
exports.tLocale = tLocale;
exports.localeVersion = localeVersion;
exports.changeLocale = changeLocale;
const zh_CN_1 = require("./locales/zh-CN");
Object.defineProperty(exports, "zhCN", { enumerable: true, get: function () { return zh_CN_1.zhCN; } });
const en_1 = require("./locales/en");
Object.defineProperty(exports, "en", { enumerable: true, get: function () { return en_1.en; } });
const language_1 = require("./language");
const DICTS = {
    "zh-CN": zh_CN_1.zhCN,
    en: en_1.en,
};
function initLocale() {
    return new Promise((resolve) => {
        // getAppBaseInfo may be async-safe enough; wrap to guard odd runtimes
        try {
            (0, language_1.detectLocale)();
        }
        catch (e) {
            (0, language_1.setLocale)("zh-CN");
        }
        resolve();
    });
}
function t() {
    return DICTS[(0, language_1.getLocale)()];
}
function tLocale() {
    return (0, language_1.getLocale)();
}
function localeVersion() {
    return (0, language_1.getLocaleVersion)();
}
function changeLocale(l) {
    (0, language_1.setLocale)(l);
    return (0, language_1.getLocaleVersion)();
}
