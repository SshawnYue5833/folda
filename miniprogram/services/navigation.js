"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Routes = void 0;
exports.goEditor = goEditor;
exports.goDetail = goDetail;
// Navigation helper — keeps page paths in one place
exports.Routes = {
    welcome: "/pages/welcome/index",
    diary: "/pages/diary/index",
    editor: "/pages/editor/index",
    detail: "/pages/detail/index",
    wellbeing: "/pages/wellbeing/index",
    insights: "/pages/insights/index",
    profile: "/pages/profile/index",
    settings: "/pages/settings/index",
    search: "/pages/search/index",
    trash: "/pages/trash/index",
};
function goEditor(entryId, date) {
    const q = entryId ? `id=${entryId}` : date ? `date=${date}` : "";
    wx.navigateTo({ url: q ? `${exports.Routes.editor}?${q}` : exports.Routes.editor });
}
function goDetail(entryId) {
    wx.navigateTo({ url: `${exports.Routes.detail}?id=${entryId}` });
}
