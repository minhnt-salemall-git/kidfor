// Plugin chỉ chạy khi `pnpm dev` (apply: 'serve'): API cho trang duyệt ghi âm (src/dev/DuyetAudio.tsx).
// Không có trong bản build. Chỉ nhận yêu cầu cùng nguồn (chặn trang web khác gửi lệnh duyệt hộ).
import { copyFile, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { applyReview, applySwap, AUDIO_DIRS, isVoice, metaPath } from '../src/dev/duyet.ts';

const API = '/__duyet/audio';
const ALT = '/__duyet/alt'; // GET /__duyet/alt/<giọng>/<thư mục>/<tên>.mp3 — nghe bản khác trong audio-src/tts/
const SWAP = '/__duyet/swap'; // POST { file, voice, nguoiDuyet } — dùng bản khác thay cho file đang dùng

/** Ngày theo giờ máy, dạng YYYY-MM-DD. */
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const send = (res, code, body) => {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
};

const readBody = (req) => new Promise((ok, fail) => {
  let s = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { s += c; if (s.length > 64_000) req.destroy(); });
  req.on('end', () => ok(s));
  req.on('error', fail);
});

const exists = (p) => stat(p).then(() => true, () => false);

/** Bắt buộc Sec-Fetch-Site: same-origin (trình duyệt tự gắn) — chặn cả trang khác lẫn script/curl duyệt hộ. */
const sameOrigin = (req) => {
  const origin = req.headers.origin;
  return req.headers['sec-fetch-site'] === 'same-origin' && (!origin || new URL(origin).host === req.headers.host)
    && String(req.headers['content-type']).startsWith('application/json');
};

export function duyetAudio() {
  let root = '';
  // Tệp do chính trang duyệt vừa ghi: không để Vite tải lại trang (audio.ts nạp meta.json qua import.meta.glob).
  const justWrote = new Map();
  const metaFile = (dir) => resolve(root, 'public/audio', dir, 'meta.json');
  const ttsDir = () => resolve(root, 'audio-src/tts');

  const voices = async () => (await readdir(ttsDir(), { withFileTypes: true }).catch(() => []))
    .filter((d) => d.isDirectory() && isVoice(d.name)).map((d) => d.name);

  /** Đọc meta.json, sửa bằng `change`, ghi lại giữ kiểu xuống dòng sẵn có (letters/ là CRLF, còn lại LF). */
  const updateMeta = async (dir, change) => {
    const text = await readFile(metaFile(dir), 'utf8');
    const r = change(JSON.parse(text));
    if ('error' in r) return r;
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    justWrote.set(metaFile(dir), Date.now());
    await writeFile(metaFile(dir), (JSON.stringify(r.list, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
    return r;
  };

  return {
    name: 'duyet-audio',
    apply: 'serve',
    configResolved(c) { root = c.root; },
    handleHotUpdate(ctx) {
      const t = justWrote.get(resolve(ctx.file));
      if (t && Date.now() - t < 3000) return [];
    },
    configureServer(server) {
      server.middlewares.use(API, async (req, res) => {
        try {
          if (req.method === 'GET') {
            const out = {}, alts = {};
            const vs = await voices();
            for (const dir of AUDIO_DIRS) {
              out[dir] = JSON.parse(await readFile(metaFile(dir), 'utf8'));
              for (const m of out[dir]) {
                const have = [];
                for (const v of vs) if (await exists(resolve(ttsDir(), v, m.file))) have.push(v);
                if (have.length) alts[m.file] = have;
              }
            }
            return send(res, 200, { ...out, alts });
          }
          if (req.method !== 'POST') return send(res, 405, { error: 'Chỉ GET/POST' });
          if (!sameOrigin(req)) return send(res, 403, { error: 'Chỉ nhận yêu cầu từ chính trang duyệt' });
          const input = JSON.parse(await readBody(req));
          const dir = metaPath(String(input.file));
          if (!dir) return send(res, 400, { error: 'Đường dẫn file không hợp lệ' });
          const r = await updateMeta(dir, (list) => applyReview(list, input, today()));
          if ('error' in r) return send(res, 400, r);
          return send(res, 200, { entry: r.list.find((m) => m.file === input.file) });
        } catch (e) {
          return send(res, 500, { error: String(e) });
        }
      });

      server.middlewares.use(ALT, async (req, res) => {
        try {
          const [, voice, ...rest] = decodeURIComponent((req.url ?? '').split('?')[0]).split('/');
          const f = rest.join('/');
          if (!isVoice(voice ?? '') || !metaPath(f)) return send(res, 400, { error: 'Đường dẫn không hợp lệ' });
          const p = resolve(ttsDir(), voice, f);
          if (!(await exists(p))) return send(res, 404, { error: 'Không có bản này' });
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Cache-Control', 'no-store');
          res.end(await readFile(p));
        } catch (e) {
          send(res, 500, { error: String(e) });
        }
      });

      server.middlewares.use(SWAP, async (req, res) => {
        try {
          if (req.method !== 'POST') return send(res, 405, { error: 'Chỉ POST' });
          if (!sameOrigin(req)) return send(res, 403, { error: 'Chỉ nhận yêu cầu từ chính trang duyệt' });
          const input = JSON.parse(await readBody(req));
          const f = String(input.file), voice = String(input.voice);
          const dir = metaPath(f);
          if (!dir || !isVoice(voice)) return send(res, 400, { error: 'Đường dẫn không hợp lệ' });
          const src = resolve(ttsDir(), voice, f);
          if (!(await exists(src))) return send(res, 404, { error: 'Không có bản này' });
          // Cất bản đang dùng (đã cắt khoảng lặng, chuẩn hoá âm lượng — khác bản gốc) trước khi thay.
          const stamp = new Date().toISOString().replace(/[:.]/g, '-');
          const backup = `audio-src/da-thay/${stamp}/${f}`;
          const check = applySwap(JSON.parse(await readFile(metaFile(dir), 'utf8')), { ...input, backup }, today());
          if ('error' in check) return send(res, 400, check);
          const live = resolve(root, 'public/audio', f);
          await mkdir(dirname(resolve(root, backup)), { recursive: true });
          await copyFile(live, resolve(root, backup));
          justWrote.set(live, Date.now());
          await copyFile(src, live);
          const r = await updateMeta(dir, (list) => applySwap(list, { ...input, backup }, today()));
          if ('error' in r) return send(res, 400, r);
          return send(res, 200, { entry: r.list.find((m) => m.file === f) });
        } catch (e) {
          return send(res, 500, { error: String(e) });
        }
      });
    },
  };
}
