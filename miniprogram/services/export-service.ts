// ExportService — MVP placeholder. Writes a JSON snapshot to local storage only.
import type { ExportService } from "./interfaces";
import { getContainer } from "./container";
import { fsm, USER_DATA_PATH } from "./storage";

export class LocalExportService implements ExportService {
  async exportDiaries(): Promise<string | null> {
    const c = getContainer();
    const entries = c.journalRepo.getAll();
    try {
      const dest = `${USER_DATA_PATH}/folda-export-${Date.now()}.json`;
      fsm().writeFileSync(dest, JSON.stringify(entries, null, 2), "utf-8");
      return dest;
    } catch (e) {
      return null;
    }
  }
}
