"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalExportService = void 0;
const container_1 = require("./container");
const storage_1 = require("./storage");
class LocalExportService {
    async exportDiaries() {
        const c = (0, container_1.getContainer)();
        const entries = c.journalRepo.getAll();
        try {
            const dest = `${storage_1.USER_DATA_PATH}/folda-export-${Date.now()}.json`;
            (0, storage_1.fsm)().writeFileSync(dest, JSON.stringify(entries, null, 2), "utf-8");
            return dest;
        }
        catch (e) {
            return null;
        }
    }
}
exports.LocalExportService = LocalExportService;
