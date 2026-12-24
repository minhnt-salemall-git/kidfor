// Luật trò đọc sách và sơ đồ một-nhánh-mỗi-trang của tab Tiếng Anh (sách Raz-Kids). Thuần: không đụng tới giao diện, âm thanh.
// Phần thả thẻ vào nhánh dùng chung enMindmap.ts: mỗi trang là một nhánh chỉ có từ chính của trang.
import type { EnBook } from './content';

/** Sơ đồ có chỗ cho 4–10 nhánh (sách Level A có 7–10 trang). */
export const BOOK_LIMIT = { min: 4, max: 10 };

/** Tên file ghi âm từ chữ: "I get my backpack." → "i-get-my-backpack". */
export const slug = (s: string) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const enAudio = (s: string) => `en/${slug(s)}`;

/** Một mẩu của câu: từ (có file đọc) hoặc dấu câu (không có). `key`: từ chính của trang. */
export type Token = { text: string; audio?: string; key?: true };
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Tách câu thành từ để bé chạm nghe từng từ. Từ chính nhiều chữ ("chile pepper") là một khối, khớp không phân biệt hoa thường. */
export function tokens(text: string, key: string): Token[] {
  const re = new RegExp(`(?<![A-Za-z])(${esc(key)})(?![A-Za-z])|[A-Za-z][A-Za-z'’]*|[^\\sA-Za-z]+`, 'gi');
  return [...text.matchAll(re)].map((m) => (m[1] ? { text: m[0], audio: enAudio(m[0]), key: true }
    : /^[A-Za-z]/.test(m[0]) ? { text: m[0], audio: enAudio(m[0]) } : { text: m[0] }));
}

/** Mọi file một cuốn cần: tên sách, câu từng trang, từng từ trong câu. Không lặp, giữ thứ tự gặp. */
export function bookAudio(book: EnBook): string[] {
  const all = [enAudio(book.title), ...book.pages.flatMap((p) => [enAudio(p.text), ...tokens(p.text, p.key).flatMap((t) => (t.audio ? [t.audio] : []))])];
  return [...new Set(all)];
}

/** Lỗi dữ liệu sách: số trang vừa sơ đồ, từ chính có trong câu và không trùng, chữ sạch, có nghĩa tiếng Việt. */
export function bookErrors(book: EnBook): string[] {
  const out: string[] = [], seen = new Set<string>();
  if (!/^[A-Za-z][A-Za-z ,.!?'’-]*$/.test(book.title)) out.push('tên sách có chữ ngoài a–z');
  const n = book.pages.length;
  if (n < BOOK_LIMIT.min || n > BOOK_LIMIT.max) out.push(`cần ${BOOK_LIMIT.min}–${BOOK_LIMIT.max} trang, có ${n}`);
  book.pages.forEach((p, k) => {
    const at = `trang ${k + 1}`;
    if (!/^[A-Za-z]+( [A-Za-z]+)*$/.test(p.key)) { out.push(`${at}: tên file ghi âm sai "${enAudio(p.key)}"`); return; }
    if (p.text !== p.text.trim() || /\s{2}/.test(p.text)) out.push(`${at}: câu thừa dấu cách`);
    if (!tokens(p.text, p.key).some((t) => t.key)) out.push(`${at}: câu không có từ "${p.key}"`);
    if (seen.has(p.key.toLowerCase())) out.push(`${at}: từ "${p.key}" trùng trang khác`);
    seen.add(p.key.toLowerCase());
    if (!p.vi.trim()) out.push(`${at}: thiếu nghĩa tiếng Việt`);
    else if (p.vi !== p.vi.normalize('NFC')) out.push(`${at}: nghĩa tiếng Việt chưa NFC`);
  });
  return out;
}

export type P = [number, number];
/** Khung sơ đồ theo đơn vị riêng (màn ngang 160 × 100, màn dọc 100 × 160): các ô nằm trên một vòng quanh tên sách ở giữa,
 *  vòng là siêu elip |x/rx|^e + |y/ry|^e = 1 (e = 2 là elip; e càng lớn càng gần hình chữ nhật bo góc, hợp với ô chữ nhật).
 *  `slot`, `hub`: cỡ ô và cỡ tên sách. rx, ry, e dò bằng máy cho khe hẹp nhất giữa các ô (4–10 ô) rộng nhất: 2,5 đơn vị ở màn ngang,
 *  1,5 ở màn dọc. Test kiểm 4–10 ô không chồng nhau, không chạm tên sách, không ra ngoài khung. */
export type Frame = { w: number; h: number; rx: number; ry: number; e: number; slot: P; hub: P };
export const FRAMES: Record<'land' | 'port', Frame> = {
  land: { w: 160, h: 100, rx: 64, ry: 32, e: 4.5, slot: [26, 19], hub: [40, 30] },
  port: { w: 100, h: 160, rx: 35, ry: 69, e: 4, slot: [27, 19], hub: [36, 30] },
};

/** n chỗ cách đều theo chu vi vòng, chỗ đầu ở đỉnh rồi theo chiều kim đồng hồ: trang 1 ở trên cùng, bé đọc vòng như kim đồng hồ. */
export function spokes(n: number, f: Frame): P[] {
  const N = 1440, pts: P[] = [], len = [0], bend = (c: number) => Math.sign(c) * Math.abs(c) ** (2 / f.e);
  for (let i = 0; i <= N; i++) {
    const t = -Math.PI / 2 + (i / N) * 2 * Math.PI;
    pts.push([f.w / 2 + f.rx * bend(Math.cos(t)), f.h / 2 + f.ry * bend(Math.sin(t))]);
    if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return Array.from({ length: n }, (_, k) => {
    const want = (k / n) * len[N], i = Math.max(len.findIndex((l) => l >= want), 1);
    const r = k ? (want - len[i - 1]) / (len[i] - len[i - 1]) : 0, [a, b] = k ? [pts[i - 1], pts[i]] : [pts[0], pts[0]];
    return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
  });
}
