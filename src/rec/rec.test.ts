import { describe, expect, it } from 'vitest';
import { clockText, drifted, elapsed, enoughSpace, fileName, fileType, grow, camError, KEEP, KEEP_MS, MAX_MS, MIN_FREE, pauseClock, pickMime, RATE, resumeClock, screenTime, toDelete, type Rec } from './rec';

const NOW = new Date(2026, 11, 23, 19, 5).getTime();
const rec = (id: string, ageMs: number): Rec => ({ id, startedAt: NOW - ageMs, durationMs: 1000, mime: 'video/mp4', bytes: 1 });
const HOUR = 3_600_000;

describe('ghi hình: chọn định dạng', () => {
  it('ưu tiên mp4, không có thì webm, không ghi được gì thì null', () => {
    expect(pickMime(() => true)).toMatch(/^video\/mp4/);
    expect(pickMime((m) => m.startsWith('video/webm'))).toMatch(/^video\/webm/);
    expect(pickMime(() => false)).toBeNull();
  });
});

describe('ghi hình: vì sao không mở được camera', () => {
  const at = { framed: false, blocked: false };
  it('phân biệt vừa từ chối, trình duyệt đang chặn, và trang nằm trong khung của app khác', () => {
    expect(camError('NotAllowedError', at)).toBe('denied');
    expect(camError('NotAllowedError', { ...at, blocked: true })).toBe('blocked');
    expect(camError('NotAllowedError', { framed: true, blocked: true })).toBe('framed');
  });
  it('không có camera, camera đang bận, lỗi khác', () => {
    expect(camError('NotFoundError', at)).toBe('nocamera');
    expect(camError('NotReadableError', at)).toBe('inuse');
    expect(camError('AbortError', at)).toBe('inuse');
    expect(camError('TypeError', at)).toBe('error');
  });
});

describe('ghi hình: tự xoá', () => {
  it('giữ các bản mới nhất, xoá bản cũ khi quá số lượng, không phụ thuộc thứ tự đầu vào', () => {
    const recs = [3, 1, 6, 2, 5, 4].map((h) => rec(`r${h}`, h * HOUR));
    expect(toDelete(recs, NOW)).toEqual(['r6']);
    expect(recs.length - 1).toBe(KEEP);
  });
  it('xoá bản quá 7 ngày dù chưa đủ 5 bản; đúng 7 ngày thì còn giữ', () => {
    expect(toDelete([rec('moi', HOUR), rec('vua-du', KEEP_MS), rec('cu', KEEP_MS + 1)], NOW)).toEqual(['cu']);
  });
  it('không có bản nào thì không xoá gì', () => expect(toDelete([], NOW)).toEqual([]));
});

describe('ghi hình: chỗ trống', () => {
  it('chặn khi còn dưới mức tối thiểu; máy không cho biết thì vẫn cho ghi', () => {
    expect(enoughSpace({ quota: MIN_FREE + 10, usage: 10 })).toBe(true);
    expect(enoughSpace({ quota: MIN_FREE + 10, usage: 11 })).toBe(false);
    expect(enoughSpace(undefined)).toBe(true);
    expect(enoughSpace({})).toBe(true);
  });
  it('mức tối thiểu đủ cho một bản dài nhất', () => {
    expect(((RATE.video + RATE.audio) / 8) * (MAX_MS / 1000)).toBeLessThan(MIN_FREE);
  });
});

describe('ghi hình: bản ghi và file', () => {
  it('mỗi đoạn cộng dung lượng và độ dài, nên bản bị ngắt giữa chừng vẫn đúng số liệu', () => {
    const a = { ...rec('a', 0), durationMs: 0, bytes: 0 };
    const b = grow(grow(a, 100, 5000), 50, 7000);
    expect(b).toEqual({ ...a, bytes: 150, durationMs: 7000 });
    expect(a.bytes).toBe(0);
  });
  it('tên file theo giờ máy, đuôi theo định dạng', () => {
    expect(fileName(rec('a', 0))).toBe('be-doc-2026-12-23-1905.mp4');
    expect(fileName({ ...rec('a', 0), mime: 'video/webm;codecs=vp8,opus' })).toBe('be-doc-2026-12-23-1905.webm');
    expect(fileType('video/webm;codecs=vp8,opus')).toBe('video/webm');
  });
});

describe('ghi hình: đồng hồ khi tạm dừng', () => {
  const start = resumeClock({ base: 0, since: null }, 1000);
  it('lúc tạm dừng không tính giờ, ghi tiếp thì đếm tiếp', () => {
    expect(elapsed(start, 6000)).toBe(5000);
    const paused = pauseClock(start, 6000);
    expect(elapsed(paused, 99_000)).toBe(5000);
    expect(elapsed(resumeClock(paused, 100_000), 102_000)).toBe(7000);
  });
  it('tạm dừng hay ghi tiếp hai lần liền không làm sai giờ', () => {
    const paused = pauseClock(start, 6000);
    expect(pauseClock(paused, 9000)).toEqual(paused);
    expect(resumeClock(start, 9000)).toEqual(start);
  });
  it('mốc của màn hình theo giờ video: đoạn tạm dừng không tạo khoảng trống', () => {
    const paused = pauseClock(start, 6000);
    expect(screenTime(1000, start, 6000)).toBe(6000);
    expect(screenTime(1000, resumeClock(paused, 100_000), 100_500)).toBe(6500);
  });
  it('chỉ chỉnh màn hình khi lệch video quá 300 ms', () => {
    expect([drifted(1000, 1300), drifted(1301, 1000), drifted(1000, 1301)]).toEqual([false, true, true]);
  });
  it('hiện phút:giây', () => {
    expect([0, 59_999, 60_000, 754_000].map(clockText)).toEqual(['00:00', '00:59', '01:00', '12:34']);
  });
});
