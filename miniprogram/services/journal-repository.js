"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalJournalRepository = void 0;
const index_1 = require("../models/index");
const storage_1 = require("./storage");
const KEY = "folda_journal_v2";
class LocalJournalRepository {
    constructor() {
        this.store = { entries: [], mediaIndex: {} };
    }
    init() {
        this.store = (0, storage_1.getJSON)(KEY, { entries: [], mediaIndex: {} });
        if (!this.store.entries || !this.store.entries.length) {
            this.store = { entries: [], mediaIndex: {} };
        }
        this.purgeExpired(index_1.RETENTION_DAYS);
    }
    persist() {
        (0, storage_1.setJSON)(KEY, this.store);
    }
    getAll() {
        return this.store.entries.filter((e) => !e.deleted);
    }
    getById(id) {
        return this.store.entries.find((e) => e.id === id && !e.deleted) || null;
    }
    getByDate(date) {
        return this.getAll()
            .filter((e) => e.date === date)
            .sort((a, b) => (a.time < b.time ? 1 : -1));
    }
    getEntriesByDate() {
        const map = {};
        for (const e of this.getAll())
            map[e.date] = true;
        return map;
    }
    /**
     * Save semantics:
     * - If entry id exists: replace (edit).
     * - Else: insert.
     */
    save(entry) {
        const idx = this.store.entries.findIndex((e) => e.id === entry.id);
        entry.updatedAt = Date.now();
        if (idx >= 0) {
            // mark AI outdated when text changed
            const prev = this.store.entries[idx];
            if (prev.ai && prev.text !== entry.text) {
                entry.ai = { ...prev.ai, outdated: true };
            }
            this.store.entries[idx] = entry;
        }
        else {
            this.store.entries.push(entry);
        }
        this.persist();
    }
    softDelete(id) {
        const e = this.getById(id);
        if (!e)
            return;
        e.deleted = true;
        e.deletedAt = Date.now();
        this.persist();
    }
    getDeleted() {
        return this.store.entries.filter((e) => e.deleted);
    }
    restore(id) {
        const e = this.store.entries.find((x) => x.id === id);
        if (!e)
            return;
        e.deleted = false;
        e.deletedAt = undefined;
        this.persist();
    }
    /** Hard-remove an entry from the store entirely (permanent delete). */
    hardRemove(id) {
        const idx = this.store.entries.findIndex((e) => e.id === id);
        if (idx < 0)
            return null;
        const [removed] = this.store.entries.splice(idx, 1);
        this.persist();
        return removed;
    }
    purgeExpired(retentionDays) {
        const cutoff = Date.now() - retentionDays * 86400000;
        const expired = this.store.entries.filter((e) => e.deleted && (e.deletedAt || 0) < cutoff);
        if (expired.length) {
            this.store.entries = this.store.entries.filter((e) => !(e.deleted && (e.deletedAt || 0) < cutoff));
            this.persist();
        }
        return expired;
    }
    search(query, filters) {
        const q = (query || "").trim().toLowerCase();
        let results = this.getAll();
        if (filters.from)
            results = results.filter((e) => e.date >= filters.from);
        if (filters.to)
            results = results.filter((e) => e.date <= filters.to);
        if (filters.mood)
            results = results.filter((e) => e.mood === filters.mood);
        if (filters.favoritesOnly)
            results = results.filter((e) => e.favorite);
        if (filters.hasPhoto)
            results = results.filter((e) => e.media.some((m) => m.kind === "photo"));
        if (filters.hasVideo)
            results = results.filter((e) => e.media.some((m) => m.kind === "video"));
        if (filters.hasAudio)
            results = results.filter((e) => e.media.some((m) => m.kind === "audio"));
        if (q) {
            results = results.filter((e) => e.title.toLowerCase().includes(q) ||
                e.text.toLowerCase().includes(q) ||
                e.tags.some((tag) => tag.toLowerCase().includes(q)));
        }
        return results.sort((a, b) => (a.date === b.date ? (a.time < b.time ? 1 : -1) : a.date < b.date ? 1 : -1));
    }
    storageBytes() {
        try {
            const info = wx.getStorageInfoSync();
            return (info.currentSize || 0) * 1024;
        }
        catch (e) {
            return 0;
        }
    }
    reset() {
        this.store = { entries: [], mediaIndex: {} };
        this.persist();
    }
    /** Replace entire store (for demo data seeding / reset). */
    replaceAll(entries) {
        this.store = { entries, mediaIndex: {} };
        this.persist();
    }
    /** All entries including deleted (storage page stats). */
    countAll() {
        const total = this.store.entries.filter((e) => !e.deleted).length;
        const deleted = this.store.entries.filter((e) => e.deleted).length;
        const withMedia = this.store.entries.filter((e) => !e.deleted && e.media.length > 0).length;
        return { total, deleted, withMedia };
    }
}
exports.LocalJournalRepository = LocalJournalRepository;
