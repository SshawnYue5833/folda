"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RETENTION_DAYS = void 0;
exports.newMediaRef = newMediaRef;
exports.newEntry = newEntry;
exports.toDateKey = toDateKey;
exports.toHHmm = toHHmm;
// Folda data models
const id_1 = require("../utils/id");
exports.RETENTION_DAYS = 30;
function newMediaRef(kind, path, extra = {}) {
    return {
        id: (0, id_1.generateId)(),
        kind,
        path,
        createdAt: Date.now(),
        ...extra,
    };
}
function newEntry(partial = {}) {
    const now = new Date();
    return {
        id: (0, id_1.generateId)(),
        title: "",
        text: "",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        date: toDateKey(now),
        time: toHHmm(now),
        media: [],
        tags: [],
        favorite: false,
        deleted: false,
        ...partial,
    };
}
function toDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}
function toHHmm(d) {
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
