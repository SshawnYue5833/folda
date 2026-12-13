"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalMediaStorage = void 0;
const index_1 = require("../models/index");
const storage_1 = require("./storage");
const id_1 = require("../utils/id");
const MEDIA_DIR = `${storage_1.USER_DATA_PATH}/media`;
function ensureDir() {
    const f = (0, storage_1.fsm)();
    try {
        f.accessSync(MEDIA_DIR);
    }
    catch (e) {
        try {
            f.mkdirSync(MEDIA_DIR, true);
        }
        catch (e2) {
            /* may exist concurrently */
        }
    }
}
function extOf(path, kind) {
    const m = /\.([a-zA-Z0-9]{1,5})$/.exec(path);
    if (m)
        return m[1];
    const fallback = {
        photo: "jpg",
        video: "mp4",
        audio: "aac",
        handwriting: "png",
    };
    return fallback[kind];
}
class LocalMediaStorage {
    persist(tempPath, kind) {
        return new Promise((resolve, reject) => {
            ensureDir();
            const f = (0, storage_1.fsm)();
            const dest = `${MEDIA_DIR}/${(0, id_1.generateId)()}.${extOf(tempPath, kind)}`;
            f.copyFile({
                srcPath: tempPath,
                destPath: dest,
                success: () => {
                    let size;
                    try {
                        size = f.statSync(dest).size;
                    }
                    catch (e) {
                        /* size optional */
                    }
                    resolve((0, index_1.newMediaRef)(kind, dest, { size }));
                },
                fail: (err) => reject(err),
            });
        });
    }
    remove(ref) {
        try {
            (0, storage_1.fsm)().unlinkSync(ref.path);
        }
        catch (e) {
            /* file may already be gone */
        }
    }
    exists(path) {
        try {
            (0, storage_1.fsm)().accessSync(path);
            return true;
        }
        catch (e) {
            return false;
        }
    }
    totalBytes() {
        ensureDir();
        let total = 0;
        try {
            const files = (0, storage_1.fsm)().readdirSync(MEDIA_DIR);
            for (const name of files) {
                try {
                    total += (0, storage_1.fsm)().statSync(`${MEDIA_DIR}/${name}`).size;
                }
                catch (e) {
                    /* skip */
                }
            }
        }
        catch (e) {
            /* dir empty */
        }
        return total;
    }
    /** Remove media files not referenced by any entry. Returns count removed. */
    cleanOrphans(referencedPaths) {
        const refSet = new Set(referencedPaths);
        let removed = 0;
        try {
            const files = (0, storage_1.fsm)().readdirSync(MEDIA_DIR);
            for (const name of files) {
                const full = `${MEDIA_DIR}/${name}`;
                if (!refSet.has(full)) {
                    try {
                        (0, storage_1.fsm)().unlinkSync(full);
                        removed += 1;
                    }
                    catch (e) {
                        /* skip */
                    }
                }
            }
        }
        catch (e) {
            /* dir empty */
        }
        return removed;
    }
    allPaths() {
        const out = [];
        try {
            out.push(...(0, storage_1.fsm)().readdirSync(MEDIA_DIR).map((n) => `${MEDIA_DIR}/${n}`));
        }
        catch (e) {
            /* empty */
        }
        return out;
    }
}
exports.LocalMediaStorage = LocalMediaStorage;
