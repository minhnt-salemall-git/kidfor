// Bản ghi hình nằm ở CSDL riêng: openDb (db.ts) xoá cả CSDL khi mở lỗi, và video lớn không được làm hỏng tiến độ học.
import Dexie, { type Table } from 'dexie';
import { fileType, toDelete, type Rec, type ScreenEvent } from './rec';

class RecDB extends Dexie {
  recs!: Table<Rec, string>;
  chunks!: Table<{ id?: number; recId: string; data: Blob }, number>;
  screens!: Table<{ id?: number; recId: string; data: Blob }, number>;
  constructor() {
    super('betoChuRec');
    this.version(1).stores({ recs: 'id', chunks: '++id, recId' });
    this.version(2).stores({ screens: '++id, recId' });
  }
}
const db = new RecDB();

/** Nén các thay đổi màn hình của một đoạn. Máy cũ không có CompressionStream thì để nguyên. */
export const packScreen = (events: ScreenEvent[]) => {
  const raw = new Blob([JSON.stringify(events)]);
  return window.CompressionStream
    ? new Response(raw.stream().pipeThrough(new CompressionStream('gzip')), { headers: { 'content-type': 'application/gzip' } }).blob()
    : Promise.resolve(raw);
};
const unpackScreen = (b: Blob): Promise<ScreenEvent[]> =>
  (b.type === 'application/gzip' ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))) : new Response(b)).json();

/** Lưu một đoạn video, phần màn hình cùng đoạn và số liệu mới của bản ghi. */
export const saveChunk = (rec: Rec, data: Blob, screen: Blob | null) =>
  db.transaction('rw', db.recs, db.chunks, db.screens, async () => {
    await db.chunks.add({ recId: rec.id, data });
    if (screen) await db.screens.add({ recId: rec.id, data: screen });
    await db.recs.put(rec);
  });

export const deleteRecs = (ids: string[]) =>
  db.transaction('rw', db.recs, db.chunks, db.screens, async () => {
    await db.screens.where('recId').anyOf(ids).delete();
    await db.chunks.where('recId').anyOf(ids).delete();
    await db.recs.bulkDelete(ids);
  });

/** Xoá các bản quá hạn hoặc quá số lượng. */
export const tidyRecs = async () => {
  const ids = toDelete(await db.recs.toArray(), Date.now());
  if (ids.length) await deleteRecs(ids);
};

export const listRecs = async () => (await db.recs.toArray()).sort((a, b) => b.startedAt - a.startedAt);

/** Ghép các đoạn thành một video (cùng recId thì chỉ mục trả về theo thứ tự lưu). */
export const recVideo = async (rec: Rec) =>
  new Blob((await db.chunks.where('recId').equals(rec.id).toArray()).map((c) => c.data), { type: fileType(rec.mime) });

/** Các thay đổi màn hình của bản ghi, theo thứ tự thời gian. Bản không ghi được màn hình thì rỗng. */
export const recScreen = async (rec: Rec) =>
  (await Promise.all((await db.screens.where('recId').equals(rec.id).toArray()).map((s) => unpackScreen(s.data)))).flat();
