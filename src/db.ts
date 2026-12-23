// Learning state, on the device only (spec §7). Nothing here identifies the child.
import Dexie, { type Table } from 'dexie';

export type Progress = { letterId: string; stars: number; attempts: number; bestDeviation: number; completedAt: number };
export type ReviewSession = { id?: number; wordIds: string[]; results: Record<string, number>; startedAt: number; finishedAt?: number };
type KV = { key: string; value: number };

class DB extends Dexie {
  progress!: Table<Progress, string>;
  reviewSessions!: Table<ReviewSession, number>;
  settings!: Table<KV, string>;
  meta!: Table<KV, string>;
  constructor() {
    super('betoChu');
    this.version(1).stores({ progress: 'letterId', reviewSessions: '++id', settings: 'key', meta: 'key' });
  }
}

export const db = new DB();

/** Open the DB; if it is corrupt, start over rather than crash. */
export const openDb = () => db.open().catch(() => db.delete().then(() => db.open()));

// recScreen: ghi hình buổi học có kèm màn hình bài học không (1 = có, 0 = chỉ ghi bé).
export const DEFAULTS = { sessionMinutes: 15, volume: 1, inkColor: 0, recScreen: 1, lastReviewAt: 0, starsTotal: 0 };
type Key = keyof typeof DEFAULTS;
const table = (k: Key) => (k === 'sessionMinutes' || k === 'volume' || k === 'inkColor' || k === 'recScreen' ? db.settings : db.meta);

export const getValue = async (k: Key) => (await table(k).get(k))?.value ?? DEFAULTS[k];
export const setValue = (k: Key, value: number) => table(k).put({ key: k, value });

/** Save a finished letter. completedAt keeps the first completion so re-tracing doesn't count as new. */
export const saveLetter = (letterId: string, stars: number, deviation: number) =>
  db.transaction('rw', db.progress, async () => {
    const old = await db.progress.get(letterId);
    await db.progress.put({
      letterId,
      stars: Math.max(stars, old?.stars ?? 0),
      attempts: (old?.attempts ?? 0) + 1,
      bestDeviation: Math.min(deviation, old?.bestDeviation ?? Infinity),
      completedAt: old?.completedAt ?? Date.now(),
    });
  });

/** Bài đọc đã đọc xong: lưu trong bảng meta, khoá là id bài đọc ("doc-62"). */
export const markDoc = (id: string) => db.meta.put({ key: id, value: Date.now() });
export const doneDocs = async () => new Set((await db.meta.where('key').startsWith('doc-').primaryKeys()) as string[]);

export const BONUS_STARS = 5;

/** Close a review session. Stars are added exactly once, however many times it is replayed. */
export const finishReview = (id: number, lastCompletedAt: number, results: Record<string, number>) =>
  db.transaction('rw', db.reviewSessions, db.meta, async () => {
    const s = await db.reviewSessions.get(id);
    if (!s || s.finishedAt) return;
    await db.reviewSessions.update(id, { finishedAt: Date.now(), results });
    await setValue('lastReviewAt', lastCompletedAt);
    await setValue('starsTotal', (await getValue('starsTotal')) + BONUS_STARS);
  });
