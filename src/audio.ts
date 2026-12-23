// Web Audio for low latency. Plays ONLY pre-recorded files public/audio/<file>.mp3 (real human voice).
// No text-to-speech anywhere (docs/chuan-tieng-viet.md mục 5): a missing file plays nothing.
let ctx: AudioContext | null = null;
let gain: GainNode;
let volume = 1;
const buffers = new Map<string, Promise<AudioBuffer | null>>();

// Chuẩn mục 5: chỉ phát cho bé file đã có người đọc, người duyệt, ngày duyệt (meta.json cạnh file).
// Bản dev phát mọi file để người lớn nghe và duyệt; bản build chỉ phát file đã duyệt.
type Meta = { file: string; trangThai: string; nguoiDoc: string | null; nguoiDuyet: string | null; ngayDuyet: string | null };
const metas = import.meta.glob<Meta[]>('/public/audio/**/meta.json', { import: 'default', eager: true });
const approved = new Set(Object.values(metas).flat()
  .filter((m) => m.trangThai === 'da-duyet' && m.nguoiDoc && m.nguoiDuyet && m.ngayDuyet)
  .map((m) => m.file.replace(/\.mp3$/, '')));
export const canPlay = (file: string) => import.meta.env.DEV || approved.has(file);

/** Browsers only allow audio after a user gesture: call on the first touch. */
export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext();
    gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);
  }
  ctx.resume();
}

export function setVolume(v: number) {
  volume = v;
  if (ctx) gain.gain.value = v;
}

function load(file: string) {
  if (!buffers.has(file)) {
    buffers.set(file, fetch(`/audio/${file}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((b) => ctx!.decodeAudioData(b))
      .catch(() => {
        if (import.meta.env.DEV) console.warn(`Thiếu file ghi âm: public/audio/${file}.mp3`);
        return null;
      }));
  }
  return buffers.get(file)!;
}

/** Play a recorded file, e.g. play('letters/b'). */
export async function play(file: string) {
  if (!ctx || !canPlay(file)) return;
  const buf = await load(file);
  if (buf) source(buf).start();
}

/** Trộn micro với tiếng app thành một luồng để ghi hình. Luồng này không phát ra loa. */
export function mixWith(mic: MediaStream) {
  unlockAudio();
  const out = ctx!.createMediaStreamDestination(), src = ctx!.createMediaStreamSource(mic);
  src.connect(out);
  gain.connect(out);
  return { stream: out.stream, stop: () => { src.disconnect(); gain.disconnect(out); } };
}

function source(buf: AudioBuffer) {
  const src = ctx!.createBufferSource();
  src.buffer = buf;
  src.connect(gain);
  return src;
}

/** Tiếng "keng" khi đồng xu rơi vào heo đất: tạo bằng dao động, không phải lời nói nên không cần file. */
export function ding() {
  if (!ctx) return;
  for (const [hz, wait] of [[1568, 0], [2349, 0.07]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait;
    o.type = 'triangle';
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    o.connect(g).connect(gain);
    o.start(t);
    o.stop(t + 0.75);
  }
}

let talk: AudioBufferSourceNode | null = null;
let turn = 0;
/** Dừng câu đang đọc (nếu có). */
export function hush() {
  turn++;
  talk?.stop();
  talk = null;
}

/** Đọc một câu dài: dừng câu trước, xong khi hết file (hoặc bị câu khác cắt ngang). */
export async function say(file: string) {
  hush();
  if (!ctx || !canPlay(file)) return;
  const me = turn, buf = await load(file);
  if (!buf || me !== turn) return;
  const src = talk = source(buf);
  await new Promise<void>((done) => { src.onended = () => done(); src.start(); });
}
