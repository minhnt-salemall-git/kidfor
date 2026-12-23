// Ghi mặt và giọng bé bằng camera, micro của máy; nếu phụ huynh chọn thì ghi cả màn hình bài học và chỗ chạm bằng rrweb (web trên máy tính bảng không quay màn hình được). Chỉ phụ huynh bật (screens/Parent.tsx); không có gì được gửi đi đâu.
import { mixWith } from '../audio';
import { camError, elapsed, enoughSpace, grow, MAX_MS, pauseClock, pickMime, RATE, resumeClock, screenTime, SLICE_MS, type CamError, type Clock, type Rec, type ScreenEvent } from './rec';
import { packScreen, saveChunk, tidyRecs } from './recDb';

export type StartResult = 'ok' | 'busy' | 'insecure' | 'unsupported' | 'full' | CamError;

/** Buổi đang ghi. Mỗi lần đổi trạng thái là một object mới, để màn hình biết mà vẽ lại. */
type Live = { cam: MediaStream; paused: boolean; clock: Clock; mr: MediaRecorder; stop: () => void; limit: (ms: number | null) => void; snapshot: () => void };
/** Trình duyệt đang chặn sẵn camera hoặc micro cho trang này? (trình duyệt cũ không trả lời được thì coi như không) */
async function isBlocked() {
  try {
    const all = await Promise.all(['camera', 'microphone'].map((name) => navigator.permissions.query({ name: name as PermissionName })));
    return all.some((p) => p.state === 'denied');
  } catch { return false; }
}

let live: Live | null = null;
let starting = false;
let closing = Promise.resolve(true); // xong khi đoạn cuối của bản vừa dừng đã lưu; false = có đoạn không lưu được
const subs = new Set<() => void>();
const setLive = (l: Live | null) => { live = l; subs.forEach((f) => f()); };

export const liveRec = () => live;
export const isRecording = () => live !== null;
export const onRecording = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** Dừng ghi (nếu đang ghi) và chờ lưu xong. Gọi bao nhiêu lần cũng được. */
export const stopRec = () => { live?.stop(); return closing; };

/** Tạm dừng hoặc ghi tiếp. Lúc tạm dừng, hình và tiếng không vào video. */
export function togglePause() {
  if (!live || live.mr.state === 'inactive') return;
  const now = Date.now();
  if (live.paused) {
    live.mr.resume();
    live.limit(MAX_MS - elapsed(live.clock, now));
    setLive({ ...live, paused: false, clock: resumeClock(live.clock, now) });
    live.snapshot(); // màn hình có thể đã đổi lúc tạm dừng
  } else {
    live.mr.requestData(); // lưu ngay phần vừa ghi, lỡ app bị tắt lúc tạm dừng
    live.mr.pause();
    live.limit(null); // giới hạn tính theo độ dài video, không tính lúc tạm dừng
    setLive({ ...live, paused: true, clock: pauseClock(live.clock, now) });
  }
}

/** Bắt đầu ghi. `withScreen` = ghi cả màn hình bài học, không thì chỉ ghi mặt và giọng bé. */
export async function startRec(withScreen: boolean): Promise<StartResult> {
  if (live || starting) return 'busy';
  if (!isSecureContext) return 'insecure'; // không mở qua https/localhost thì trình duyệt không cho dùng camera
  const mime = navigator.mediaDevices && window.MediaRecorder ? pickMime((m) => MediaRecorder.isTypeSupported(m)) : null;
  if (!mime) return 'unsupported';
  starting = true;
  let release = () => {};
  try {
    const cam = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } },
      audio: true,
    });
    release = () => cam.getTracks().forEach((t) => t.stop());
    await closing;
    await tidyRecs();
    if (!enoughSpace(await navigator.storage?.estimate?.())) { release(); return 'full'; }
    if (document.hidden) { release(); return 'error'; }
    const screen = withScreen ? await import('rrweb').catch(() => null) : null; // không nạp được thì vẫn ghi video bé
    const mix = mixWith(cam);
    release = () => { cam.getTracks().forEach((t) => t.stop()); mix.stop(); };
    record(new MediaStream([...cam.getVideoTracks(), ...mix.stream.getAudioTracks()]), cam, mime, release, screen);
    navigator.storage?.persist?.().catch(() => {}); // xin trình duyệt đừng tự dọn; không được thì thôi
    return 'ok';
  } catch (e) {
    release();
    console.warn('Không bắt đầu ghi hình được:', e);
    return camError((e as Error).name, { framed: window.self !== window.top, blocked: await isBlocked() });
  } finally {
    starting = false;
  }
}

function record(stream: MediaStream, cam: MediaStream, mimeType: string, release: () => void, rrweb: typeof import('rrweb') | null) {
  const mr = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: RATE.video, audioBitsPerSecond: RATE.audio });
  let rec: Rec = { id: crypto.randomUUID(), startedAt: Date.now(), durationMs: 0, mime: mr.mimeType || mimeType, bytes: 0 };
  let writes = Promise.resolve(), failed = false, length = 0, screen: ScreenEvent[] = [];
  mr.ondataavailable = ({ data }) => {
    if (!data.size) return;
    if (live?.mr === mr) length = elapsed(live.clock, Date.now()); // đoạn cuối tới sau khi dừng: `stop` đã chốt độ dài
    const ms = length, events = screen;
    screen = [];
    writes = writes.then(async () => {
      if (failed) return; // thiếu một đoạn thì các đoạn sau không phát được
      const pack = events.length ? await packScreen(events) : null;
      const next = grow(rec, data.size + (pack?.size ?? 0), ms);
      await saveChunk(next, data, pack);
      const first = !rec.bytes;
      rec = next;
      if (first) await tidyRecs().catch(() => {}); // có bản mới rồi mới xoá bản thừa, để không ghi được thì không mất bản cũ
    }).catch(() => { failed = true; stop(); }); // hết chỗ: dừng, giữ phần đã lưu
  };
  const stopped = new Promise<void>((done) => { mr.onstop = () => { done(); stop(); }; });

  let ended = false, timer = 0, stopScreen: (() => void) | undefined;
  const limit = (ms: number | null) => { clearTimeout(timer); if (ms !== null) timer = window.setTimeout(stop, ms); };
  const stop = () => {
    if (ended) return;
    ended = true;
    stopScreen?.();
    if (live?.mr === mr) length = elapsed(live.clock, Date.now());
    limit(null);
    document.removeEventListener('visibilitychange', onHide);
    closing = stopped.then(() => { release(); return writes; }).then(() => !failed);
    if (mr.state !== 'inactive') mr.stop();
    setLive(null);
  };
  const onHide = () => { if (document.hidden) stop(); };
  mr.onerror = stop;
  cam.getTracks().forEach((t) => { t.onended = stop; }); // rút camera, thu hồi quyền
  mr.start(SLICE_MS);
  limit(MAX_MS);
  document.addEventListener('visibilitychange', onHide);
  setLive({ cam, paused: false, clock: { base: 0, since: Date.now() }, mr, stop, limit, snapshot: () => { if (stopScreen) rrweb?.record.takeFullSnapshot(); } });
  stopScreen = rrweb?.record({
    emit: (e) => { if (live?.mr === mr && !live.paused) screen.push({ ...e, timestamp: screenTime(rec.startedAt, live.clock, e.timestamp) }); },
    sampling: { mousemove: false }, // không lưu đường di chuột, di tay; nét bé tô vẫn thấy vì nó nằm trong bài
    blockClass: 'rec-panel', // khung camera có video riêng rồi
    checkoutEveryNms: 60_000, // mỗi phút một ảnh gốc, để tua không phải dựng lại từ đầu
    errorHandler: () => true, // lỗi khi ghi màn hình không được làm hỏng bài học
  });
}
