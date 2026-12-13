"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// mood-selector: 3x3 grid of mood-face + localized label
const index_1 = require("../../i18n/index");
const MOODS = ["happy", "excited", "calm", "grateful", "neutral", "tired", "anxious", "sad", "frustrated"];
Component({
    properties: {
        value: { type: String, value: "" },
    },
    data: { items: [], t: {} },
    lifetimes: {
        attached() {
            this.build();
        },
    },
    observers: {
        value() {
            this.build();
        },
    },
    methods: {
        build() {
            const dict = (0, index_1.t)();
            this.setData({
                t: dict,
                items: MOODS.map((m) => ({
                    id: m,
                    label: dict["mood" + m.charAt(0).toUpperCase() + m.slice(1)],
                })),
            });
        },
        tap(e) {
            const id = e.currentTarget.dataset.id;
            this.triggerEvent("change", { mood: id === this.data.value ? "" : id });
        },
    },
});
