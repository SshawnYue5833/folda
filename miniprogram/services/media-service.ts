import type { MediaRef, MediaKind } from "../models/index";
import { newMediaRef } from "../models/index";
import { fsm, USER_DATA_PATH } from "./storage";
import type { LocalMediaStorageService } from "./interfaces";
import { generateId } from "../utils/id";

const MEDIA_DIR = `${USER_DATA_PATH}/media`;

function ensureDir(): void {
  const f = fsm();
  try {
    f.accessSync(MEDIA_DIR);
  } catch (e) {
    try {
      f.mkdirSync(MEDIA_DIR, true);
    } catch (e2) {
      /* may exist concurrently */
    }
  }
}

function extOf(path: string, kind: MediaKind): string {
  const m = /\.([a-zA-Z0-9]{1,5})$/.exec(path);
  if (m) return m[1];
  const fallback: Record<MediaKind, string> = {
    photo: "jpg",
    video: "mp4",
    audio: "aac",
    handwriting: "png",
  };
  return fallback[kind];
}

export class LocalMediaStorage implements LocalMediaStorageService {
  persist(tempPath: string, kind: MediaKind): Promise<MediaRef> {
    return new Promise((resolve, reject) => {
      ensureDir();
      const f = fsm();
      const dest = `${MEDIA_DIR}/${generateId()}.${extOf(tempPath, kind)}`;
      f.copyFile({
        srcPath: tempPath,
        destPath: dest,
        success: () => {
          let size: number | undefined;
          try {
            size = f.statSync(dest).size;
          } catch (e) {
            /* size optional */
          }
          resolve(newMediaRef(kind, dest, { size }));
        },
        fail: (err: any) => reject(err),
      });
    });
  }

  remove(ref: MediaRef): void {
    try {
      fsm().unlinkSync(ref.path);
    } catch (e) {
      /* file may already be gone */
    }
  }

  exists(path: string): boolean {
    try {
      fsm().accessSync(path);
      return true;
    } catch (e) {
      return false;
    }
  }

  totalBytes(): number {
    ensureDir();
    let total = 0;
    try {
      const files: any[] = fsm().readdirSync(MEDIA_DIR) as any[];
      for (const name of files) {
        try {
          total += fsm().statSync(`${MEDIA_DIR}/${name}`).size;
        } catch (e) {
          /* skip */
        }
      }
    } catch (e) {
      /* dir empty */
    }
    return total;
  }

  /** Remove media files not referenced by any entry. Returns count removed. */
  cleanOrphans(referencedPaths: string[]): number {
    const refSet = new Set(referencedPaths);
    let removed = 0;
    try {
      const files: any[] = fsm().readdirSync(MEDIA_DIR) as any[];
      for (const name of files) {
        const full = `${MEDIA_DIR}/${name}`;
        if (!refSet.has(full)) {
          try {
            fsm().unlinkSync(full);
            removed += 1;
          } catch (e) {
            /* skip */
          }
        }
      }
    } catch (e) {
      /* dir empty */
    }
    return removed;
  }

  allPaths(): string[] {
    const out: string[] = [];
    try {
      out.push(...(fsm().readdirSync(MEDIA_DIR) as any[]).map((n) => `${MEDIA_DIR}/${n}`));
    } catch (e) {
      /* empty */
    }
    return out;
  }
}
