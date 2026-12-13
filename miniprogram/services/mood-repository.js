"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalMoodRepository = void 0;
const storage_1 = require("./storage");
const KEY = "folda_mood_v2";
class LocalMoodRepository {
    constructor() {
        this.records = [];
    }
    init() {
        this.records = (0, storage_1.getJSON)(KEY, []);
        if (!Array.isArray(this.records))
            this.records = [];
    }
    persist() {
        (0, storage_1.setJSON)(KEY, this.records);
    }
    getAll() {
        return [...this.records].sort((a, b) => (a.date === b.date ? (a.time < b.time ? 1 : -1) : a.date < b.date ? 1 : -1));
    }
    getByDate(date) {
        return this.records.filter((r) => r.date === date);
    }
    add(record) {
        this.records.push(record);
        this.persist();
    }
    remove(id) {
        this.records = this.records.filter((r) => r.id !== id);
        this.persist();
    }
    reset() {
        this.records = [];
        this.persist();
    }
    replaceAll(records) {
        this.records = records;
        this.persist();
    }
}
exports.LocalMoodRepository = LocalMoodRepository;
