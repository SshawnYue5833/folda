"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.USER_DATA_PATH = void 0;
exports.getJSON = getJSON;
exports.setJSON = setJSON;
exports.removeKey = removeKey;
exports.fsm = fsm;
// Thin-safe wrapper over wx storage & filesystem
function getJSON(key, fallback) {
    try {
        const raw = wx.getStorageSync(key);
        if (!raw)
            return fallback;
        return JSON.parse(raw);
    }
    catch (e) {
        return fallback;
    }
}
function setJSON(key, value) {
    try {
        wx.setStorageSync(key, JSON.stringify(value));
        return true;
    }
    catch (e) {
        return false;
    }
}
function removeKey(key) {
    try {
        wx.removeStorageSync(key);
    }
    catch (e) {
        /* ignore */
    }
}
function fsm() {
    return wx.getFileSystemManager();
}
exports.USER_DATA_PATH = wx.env.USER_DATA_PATH;
