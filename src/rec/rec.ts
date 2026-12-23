// Ghi hình buổi học: phần logic thuần (test: rec.test.ts). Video chỉ nằm trong máy (CLAUDE.md nguyên tắc 3).

/** Một bản ghi. Độ dài và dung lượng cập nhật theo từng đoạn đã lưu, nên bản bị ngắt giữa chừng chỉ ngắn đi chứ không hỏng. */
export type Rec = { id: string; startedAt: number; durationMs: number; mime: string; bytes: number };

/** Một thay đổi trên màn hình do rrweb ghi (chỉ cần biết giờ; phần còn lại rrweb tự hiểu). */
export type ScreenEvent = { type: number; data: unknown; timestamp: number };

export const KEEP = 5;
export const KEEP_MS = 7 * 24 * 3_600_000;
export const MAX_MS = 30 * 60_000;
export const SLICE_MS = 5000; // lưu xuống máy mỗi 5 giây
export const RATE = { video: 500_000, audio: 64_000 }; // bit/giây
export const MIN_FREE = 200 * 1024 * 1024;

// mp4 trước: thư viện ảnh của máy mở được ngay. Safari chỉ nhận dạng không ghi codec.
const MIMES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'];
export const pickMime = (supported: (mime: string) => boolean) => MIMES.find(supported) ?? null;

/** Vì sao không mở được camera. `framed` = trang nằm trong khung của app khác (như cửa sổ xem trước của VS Code), `blocked` = trình duyệt đang chặn sẵn nên không hỏi nữa. */
export type CamError = 'denied' | 'blocked' | 'framed' | 'nocamera' | 'inuse' | 'error';
export const camError = (name: string, { framed, blocked }: { framed: boolean; blocked: boolean }): CamError =>
  name === 'NotAllowedError' ? (framed ? 'framed' : blocked ? 'blocked' : 'denied')
    : name === 'NotFoundError' ? 'nocamera'
      : name === 'NotReadableError' || name === 'AbortError' ? 'inuse' : 'error';

/** Id các bản phải xoá: quá 7 ngày, hoặc ngoài 5 bản mới nhất. */
export const toDelete = (recs: Rec[], now: number) =>
  [...recs].sort((a, b) => b.startedAt - a.startedAt).filter((r, k) => k >= KEEP || now - r.startedAt > KEEP_MS).map((r) => r.id);

export const enoughSpace = (e?: StorageEstimate) =>
  e?.quota === undefined || e.usage === undefined || e.quota - e.usage >= MIN_FREE;

export const grow = (r: Rec, bytes: number, durationMs: number): Rec => ({ ...r, bytes: r.bytes + bytes, durationMs });

/** Đồng hồ ghi: `base` = phần đã ghi xong, `since` = lúc bắt đầu ghi tiếp (null = đang tạm dừng). */
export type Clock = { base: number; since: number | null };
export const elapsed = (c: Clock, now: number) => c.base + (c.since === null ? 0 : now - c.since);
export const pauseClock = (c: Clock, now: number): Clock => ({ base: elapsed(c, now), since: null });
export const resumeClock = (c: Clock, now: number): Clock => (c.since === null ? { ...c, since: now } : c);
/** Giờ của một thay đổi trên màn hình, tính theo giờ video để hai phần chạy khớp nhau khi xem lại. */
export const screenTime = (startedAt: number, c: Clock, at: number) => startedAt + elapsed(c, at);
export const drifted = (screenMs: number, videoMs: number) => Math.abs(screenMs - videoMs) > 300;

export const clockText = (ms: number) => {
  const s = Math.floor(ms / 1000), p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 60))}:${p(s % 60)}`;
};

export const fileType = (mime: string) => mime.split(';')[0];

export function fileName(r: Rec) {
  const t = new Date(r.startedAt), p = (n: number) => String(n).padStart(2, '0');
  return `be-doc-${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}.${fileType(r.mime).split('/')[1]}`;
}
