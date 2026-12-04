import { getCurrentLocale } from '../i18n/index';
import { toDateKey } from '../utils/dates';
import { pad2 } from '../utils/dates';
import { ExportService } from './interfaces';
import { LocalJournalRepository } from './journal-repository';
import { LocalMoodRepository } from './mood-repository';
import { LocalSettingsRepository } from './settings-repository';
import { MockAuthenticationService } from './auth-service';
import { getStorageInfoSafe } from './storage';

/**
 * Export is explicit and local. It creates a metadata backup in the Mini
 * Program's user data directory and never uploads it. Media binaries are not
 * copied into the JSON export.
 */
export class LocalExportService implements ExportService {
  private journal: LocalJournalRepository;
  private moods: LocalMoodRepository;
  private settings: LocalSettingsRepository;
  private auth: MockAuthenticationService;

  constructor(
    journal: LocalJournalRepository,
    moods: LocalMoodRepository,
    settings: LocalSettingsRepository,
    auth: MockAuthenticationService
  ) {
    this.journal = journal;
    this.moods = moods;
    this.settings = settings;
    this.auth = auth;
  }

  async exportData(): Promise<{ filePath: string; fileName: string; bytes: number }> {
    const now = new Date();
    const datePart = `${toDateKey(now).replace(/-/g, '')}-${pad2(now.getHours())}${pad2(now.getMinutes())}`;
    const fileName = `folda-export-${datePart}.json`;
    const exportDir = `${wx.env.USER_DATA_PATH}/exports`;
    const fs = wx.getFileSystemManager();
    if (!this.existsDirectory(exportDir)) {
      fs.mkdirSync(exportDir, true);
    }
    const payload = {
      app: 'Folda',
      schemaVersion: 1,
      exportedAt: now.toISOString(),
      locale: getCurrentLocale(),
      note: 'Local metadata export. Media binaries are not included.',
      user: this.auth.getCurrentUser(),
      settings: this.settings.get(),
      entries: this.journal.listAll(true),
      moods: this.moods.listAll(),
      storageInfo: getStorageInfoSafe(),
    };
    const content = JSON.stringify(payload, null, 2);
    const filePath = `${exportDir}/${fileName}`;
    fs.writeFileSync(filePath, content, 'utf8');
    let bytes = 0;
    try {
      const stat = fs.statSync(filePath) as WechatMiniprogram.Stats;
      bytes = Number(stat.size) || content.length;
    } catch (error) {
      bytes = content.length;
    }
    return { filePath, fileName, bytes };
  }

  private existsDirectory(path: string): boolean {
    try {
      wx.getFileSystemManager().accessSync(path);
      return true;
    } catch (error) {
      return false;
    }
  }
}
