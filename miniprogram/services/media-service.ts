import { MediaAttachment, MediaType, StorageUsage } from '../models/index';
import { createId } from '../utils/id';
import { LocalMediaStorageService as LocalMediaStorageServiceContract } from './interfaces';
import { getStorageInfoSafe } from './storage';

const DEFAULT_EXTENSIONS: Record<MediaType, string> = {
  photo: 'jpg',
  video: 'mp4',
  audio: 'mp3',
  handwriting: 'png',
};

const MIME_TYPES: Record<MediaType, string> = {
  photo: 'image/jpeg',
  video: 'video/mp4',
  audio: 'audio/mpeg',
  handwriting: 'image/png',
};

const DIRECTORY_BY_TYPE: Record<MediaType, string> = {
  photo: 'photos',
  video: 'videos',
  audio: 'audio',
  handwriting: 'handwriting',
};

function safeExtension(path: string, type: MediaType): string {
  const match = String(path || '').match(/\.([a-zA-Z0-9]{1,8})(?:\?.*)?$/);
  if (!match) return DEFAULT_EXTENSIONS[type];
  const ext = match[1].toLowerCase();
  if (ext === 'jpeg') return 'jpg';
  return ext;
}

function getFs(): WechatMiniprogram.FileSystemManager {
  return wx.getFileSystemManager();
}

function fileSize(path: string): number {
  try {
    const stat = getFs().statSync(path) as WechatMiniprogram.Stats;
    return Number(stat.size) || 0;
  } catch (error) {
    return 0;
  }
}

function fileModifiedSeconds(path: string): number {
  try {
    const stat = getFs().statSync(path) as WechatMiniprogram.Stats;
    return Number(stat.lastModifiedTime) || 0;
  } catch (error) {
    return 0;
  }
}

function withTimeout<T>(promise: Promise<T>, fallback: T, ms = 1600): Promise<T> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: T) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(fallback), ms);
    promise.then(finish).catch(() => finish(fallback));
  });
}

function imageInfo(src: string): Promise<{ width: number; height: number } | null> {
  const operation = new Promise<{ width: number; height: number } | null>((resolve) => {
    if (!wx.getImageInfo) {
      resolve(null);
      return;
    }
    try {
      wx.getImageInfo({
        src,
        success: (res) => resolve({ width: res.width, height: res.height }),
        fail: () => resolve(null),
      });
    } catch (error) {
      resolve(null);
    }
  });
  return withTimeout(operation, null);
}

function videoInfo(src: string): Promise<{ width: number; height: number; duration: number } | null> {
  const operation = new Promise<{ width: number; height: number; duration: number } | null>((resolve) => {
    if (!wx.getVideoInfo) {
      resolve(null);
      return;
    }
    try {
      wx.getVideoInfo({
        src,
        success: (res) => resolve({ width: res.width, height: res.height, duration: res.duration }),
        fail: () => resolve(null),
      });
    } catch (error) {
      resolve(null);
    }
  });
  return withTimeout(operation, null);
}

function compressThumbnail(src: string, destPath: string): Promise<boolean> {
  const operation = new Promise<boolean>((resolve) => {
    if (!wx.compressImage) {
      resolve(false);
      return;
    }
    try {
      wx.compressImage({
        src,
        quality: 74,
        compressedWidth: 720,
        success: (res) => {
          try {
            getFs().copyFileSync(res.tempFilePath, destPath);
            resolve(true);
          } catch (error) {
            resolve(false);
          }
        },
        fail: () => resolve(false),
      });
    } catch (error) {
      resolve(false);
    }
  });
  return withTimeout(operation, false);
}

export class LocalMediaStorageService implements LocalMediaStorageServiceContract {
  private rootPath(): string {
    return `${wx.env.USER_DATA_PATH}/folda-media`;
  }

  private dirPath(type: MediaType | 'thumbs'): string {
    if (type === 'thumbs') return `${this.rootPath()}/thumbs`;
    return `${this.rootPath()}/${DIRECTORY_BY_TYPE[type]}`;
  }

  ensureDirectories(): void {
    const fs = getFs();
    const dirs = [this.rootPath(), ...Object.values(DIRECTORY_BY_TYPE).map((dir) => `${this.rootPath()}/${dir}`), this.dirPath('thumbs')];
    dirs.forEach((dir) => {
      try {
        fs.accessSync(dir);
      } catch (error) {
        try {
          fs.mkdirSync(dir, true);
        } catch (mkdirError) {
          // The next copy operation will surface a useful error if this failed.
        }
      }
    });
  }

  async persistTempFile(
    tempPath: string,
    type: MediaType,
    options?: {
      durationSeconds?: number;
      width?: number;
      height?: number;
      sizeBytes?: number;
      thumbTempPath?: string;
      mimeType?: string;
    }
  ): Promise<MediaAttachment> {
    if (!tempPath) {
      const error: any = new Error('Missing temporary media path');
      error.code = 'missing-temp-path';
      throw error;
    }
    this.ensureDirectories();
    const fs = getFs();
    const id = createId('media');
    const ext = safeExtension(tempPath, type);
    const fileName = `${id}.${ext}`;
    const dir = this.dirPath(type);
    const localPath = `${dir}/${fileName}`;
    try {
      fs.copyFileSync(tempPath, localPath);
    } catch (error) {
      const message = String((error as any)?.errMsg || (error as any)?.message || error);
      const quota = /quota|exceed|full|space|storage/i.test(message);
      const wrapped: any = new Error(message || 'Unable to persist media');
      wrapped.code = quota ? 'quota' : 'copy-failed';
      throw wrapped;
    }

    let width = options?.width;
    let height = options?.height;
    let durationSeconds = options?.durationSeconds;
    let thumbPath = '';

    if (type === 'photo') {
      if (!width || !height) {
        const info = await imageInfo(localPath);
        if (info) {
          width = info.width;
          height = info.height;
        }
      }
      const thumbCandidate = `${this.dirPath('thumbs')}/${id}.jpg`;
      if (await compressThumbnail(localPath, thumbCandidate)) {
        thumbPath = thumbCandidate;
      } else {
        thumbPath = localPath;
      }
    } else if (type === 'video') {
      if (!width || !height || !durationSeconds) {
        const info = await videoInfo(localPath);
        if (info) {
          width = width || info.width;
          height = height || info.height;
          durationSeconds = durationSeconds || info.duration;
        }
      }
      if (options?.thumbTempPath) {
        const posterPath = `${this.dirPath('thumbs')}/${id}-poster.jpg`;
        try {
          fs.copyFileSync(options.thumbTempPath, posterPath);
          thumbPath = posterPath;
        } catch (error) {
          thumbPath = '/assets/images/video-placeholder.png';
        }
      } else {
        thumbPath = '/assets/images/video-placeholder.png';
      }
    } else if (type === 'handwriting') {
      if (!width || !height) {
        const info = await imageInfo(localPath);
        if (info) {
          width = info.width;
          height = info.height;
        }
      }
      thumbPath = localPath;
    } else {
      thumbPath = '';
    }

    return {
      id,
      type,
      localPath,
      thumbPath: thumbPath || undefined,
      durationSeconds,
      width,
      height,
      sizeBytes: options?.sizeBytes || fileSize(localPath),
      mimeType: options?.mimeType || MIME_TYPES[type],
      createdAt: new Date().toISOString(),
    };
  }

  async deleteAttachment(attachment: MediaAttachment): Promise<void> {
    if (!attachment) return;
    const paths = [attachment.localPath, attachment.thumbPath].filter(
      (path, index, all) => Boolean(path) && all.indexOf(path) === index
    );
    for (const path of paths) {
      await this.deleteByPath(path);
    }
  }

  async deleteByPath(path: string): Promise<void> {
    if (!this.isManagedPath(path)) return;
    try {
      getFs().unlinkSync(path);
    } catch (error) {
      // A missing file already satisfies the deletion request.
    }
  }

  exists(path: string): boolean {
    if (!path) return false;
    if (path.indexOf('/assets/') === 0) return true;
    if (!this.isPersistentPath(path)) return false;
    try {
      getFs().accessSync(path);
      return true;
    } catch (error) {
      return false;
    }
  }

  async verifyAttachments(attachments: MediaAttachment[]): Promise<MediaAttachment[]> {
    return (attachments || []).map((attachment) => ({
      ...attachment,
      missing: !this.exists(attachment.localPath),
    }));
  }

  async getUsage(): Promise<StorageUsage> {
    const files = this.listManagedFiles();
    let mediaBytes = 0;
    files.forEach((path) => {
      mediaBytes += fileSize(path);
    });
    const info = getStorageInfoSafe();
    const metadataBytes = Number(info.currentSize || 0) * 1024;
    const storageLimitBytes = Number(info.limitSize || 0) * 1024;
    return {
      metadataBytes,
      mediaBytes,
      mediaFiles: files.length,
      totalBytes: metadataBytes + mediaBytes,
      storageLimitBytes,
    };
  }

  listManagedFiles(): string[] {
    const files: string[] = [];
    const walk = (dir: string, depth: number) => {
      if (depth > 4) return;
      let names: string[] = [];
      try {
        names = getFs().readdirSync(dir);
      } catch (error) {
        return;
      }
      names.forEach((name) => {
        const path = `${dir}/${name}`;
        try {
          const stat = getFs().statSync(path) as WechatMiniprogram.Stats;
          if (stat.isDirectory()) walk(path, depth + 1);
          else files.push(path);
        } catch (error) {
          // Skip entries that disappear while scanning.
        }
      });
    };
    walk(this.rootPath(), 0);
    return files;
  }

  isManagedPath(path: string): boolean {
    return Boolean(path) && path.indexOf(`${this.rootPath()}/`) === 0;
  }

  isPersistentPath(path: string): boolean {
    return Boolean(path) && path.indexOf(wx.env.USER_DATA_PATH) === 0;
  }

  async clearAllMedia(): Promise<void> {
    const files = this.listManagedFiles();
    files.forEach((path) => {
      try {
        getFs().unlinkSync(path);
      } catch (error) {
        // Continue cleaning the remaining files.
      }
    });
  }

  async cleanupOrphans(
    referencedPaths: string[],
    minimumAgeMinutes = 60
  ): Promise<{ count: number; bytes: number }> {
    const referenced: Record<string, boolean> = {};
    (referencedPaths || []).forEach((path) => {
      if (path) referenced[path] = true;
    });
    const threshold = Date.now() - Math.max(0, minimumAgeMinutes) * 60000;
    let count = 0;
    let bytes = 0;
    const files = this.listManagedFiles();
    for (const path of files) {
      if (referenced[path]) continue;
      const modified = fileModifiedSeconds(path);
      if (modified && modified * 1000 > threshold) continue;
      const size = fileSize(path);
      try {
        getFs().unlinkSync(path);
        count += 1;
        bytes += size;
      } catch (error) {
        // Leave files that cannot be removed for a later cleanup.
      }
    }
    return { count, bytes };
  }
}
