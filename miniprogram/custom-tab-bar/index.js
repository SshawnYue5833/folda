"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Capsule tab bar — dark navy rounded capsule, active icon in white circle
const index_1 = require("../i18n/index");
const TABS = [
    { path: "/pages/diary/index", icon: "book", labelKey: "tabDiary" },
    { path: "/pages/wellbeing/index", icon: "heart", labelKey: "tabWellbeing" },
    { path: "/pages/insights/index", icon: "chart", labelKey: "tabInsights" },
    { path: "/pages/profile/index", icon: "user", labelKey: "tabProfile" },
];
const ICONS = {
    book: '<path d="M10 6h20a4 4 0 0 1 4 4v24H14a4 4 0 0 1-4-4V6z"/><path d="M10 30a4 4 0 0 1 4-4h20"/>',
    heart: '<path d="M24 38s-13-7.9-13-17.5A7.5 7.5 0 0 1 24 15a7.5 7.5 0 0 1 13 5.5C37 30.1 24 38 24 38z"/>',
    chart: '<path d="M9 36V22M19.5 36V12M30 36v-9M40 36V17M6 36h36"/>',
    user: '<circle cx="24" cy="17" r="7"/><path d="M11 38c2.5-7 7.5-10 13-10s10.5 3 13 10"/>',
};
function svgUrl(body, stroke) {
    const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(raw);
}
Component({
    data: { selected: 0, list: [] },
    lifetimes: {
        attached() {
            this.rebuild();
        },
    },
    methods: {
        rebuild() {
            const dict = (0, index_1.t)();
            this.setData({
                list: TABS.map((x, i) => ({
                    path: x.path,
                    label: dict[x.labelKey],
                    icon: svgUrl(ICONS[x.icon], i === this.data.selected ? "#202938" : "#C6CDD8"),
                })),
            });
        },
        setActive(i) {
            if (this.data.selected !== i) {
                this.setData({ selected: i });
                this.rebuild();
            }
            else {
                this.rebuild();
            }
        },
        switchTab(e) {
            wx.switchTab({ url: TABS[e.currentTarget.dataset.idx].path });
        },
    },
});
