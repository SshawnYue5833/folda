import type { MoodRecord } from "../models/index";
import { getJSON, setJSON } from "./storage";
import type { MoodRepository } from "./interfaces";

const KEY = "folda_mood_v2";

export class LocalMoodRepository implements MoodRepository {
  private records: MoodRecord[] = [];

  init(): void {
    this.records = getJSON<MoodRecord[]>(KEY, []);
    if (!Array.isArray(this.records)) this.records = [];
  }

  private persist(): void {
    setJSON(KEY, this.records);
  }

  getAll(): MoodRecord[] {
    return [...this.records].sort((a, b) => (a.date === b.date ? (a.time < b.time ? 1 : -1) : a.date < b.date ? 1 : -1));
  }

  getByDate(date: string): MoodRecord[] {
    return this.records.filter((r) => r.date === date);
  }

  add(record: MoodRecord): void {
    this.records.push(record);
    this.persist();
  }

  remove(id: string): void {
    this.records = this.records.filter((r) => r.id !== id);
    this.persist();
  }

  reset(): void {
    this.records = [];
    this.persist();
  }

  replaceAll(records: MoodRecord[]): void {
    this.records = records;
    this.persist();
  }
}
