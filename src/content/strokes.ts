// Nét chữ viết thường, toạ độ tính bằng ĐƠN VỊ LI (docs/chuan-tieng-viet.md mục 3–4):
// x sang phải, y = 0 là đường kẻ ngang 1 (đường kẻ đậm dưới), đi lên là dương.
// Thứ tự trong mảng = thứ tự viết: nét chữ gốc ('base') → dấu phụ ('mark') → dấu thanh ('tone').
//
// TODO(chuan): TOÀN BỘ toạ độ dưới đây là BẢN NHÁP để có khung ô li và chữ thường chạy được.
// Chưa đối chiếu điểm đặt bút / hướng đi / điểm dừng bút với quy trình viết trong mẫu chữ
// QĐ 31/2002/QĐ-BGDĐT và Vở Tập viết 1. Khi giáo viên duyệt từng chữ, thay `DRAFT` bằng nguồn thật
// (ví dụ 'QĐ 31/2002 tr. 12; Vở TV1 tập 1 tr. 5') — `npm run content:check` liệt kê các nét còn nháp.
import type { Pt } from '../tracing';

export type StrokeKind = 'base' | 'mark' | 'tone';
export type Stroke = { kind: StrokeKind; points: Pt[]; source: string };

export const DRAFT = 'TODO(chuan): nháp, chưa đối chiếu mẫu chữ QĐ 31/2002';

const L = (...n: number[]): Pt[] => Array.from({ length: n.length / 2 }, (_, k) => [n[2 * k], n[2 * k + 1]]);
/** Cung elip, góc tính bằng độ theo hệ y hướng lên (0 = phải, 90 = trên); a1 > a0 là ngược chiều kim đồng hồ. */
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, steps = 24): Pt[] =>
  Array.from({ length: steps + 1 }, (_, k) => {
    const a = ((a0 + ((a1 - a0) * k) / steps) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });

const base = (...parts: Pt[][]): Stroke => ({ kind: 'base', points: parts.flat(), source: DRAFT });
const mark = (...parts: Pt[][]): Stroke => ({ kind: 'mark', points: parts.flat(), source: DRAFT });

// --- Các nét cơ bản (dựng lại theo tên nét trong mẫu chữ, KHÔNG lấy từ font máy tính) ---
/** Móc ngược phải ở chân nét sổ tại x = s: vòng xuống chạm đường kẻ 1 rồi hất lên. */
const hook = (s: number) => [...arc(s + 0.4, 0.4, 0.4, 0.4, 180, 360), [s + 0.5, 0.9] as Pt];
/** Nét cong kín (o, a, d, q, g): đặt bút ở góc trên phải, đưa bút sang trái. */
const closed = (start = 60) => arc(1, 1, 0.8, 1, start, start + 360, 40);
/** Nét khuyết trên, chân nét sổ tại x = s, đầu khuyết chạm 5 li. */
const loopUp = (s: number) => [...L(s - 0.3, 1.5), ...arc(s + 0.3, 4.7, 0.3, 0.3, 0, 180)];
/** Nét khuyết dưới từ đường kẻ 3 tại x = s, đáy khuyết ở -3 li. */
const loopDown = (s: number) => [...L(s, 2, s, -2.7), ...arc(s - 0.3, -2.7, 0.3, 0.3, 0, -180), ...L(s + 0.5, -0.6)];
/** Nét móc hai đầu bắt đầu từ chân trái x = s (nét lượn trên rồi móc ngược phải). */
const arch = (s: number) => [...L(s, 1.2), ...arc(s + 0.4, 1.5, 0.4, 0.5, 180, 0), ...L(s + 0.8, 0.4)];

// --- Dấu phụ (mục 4.2): viết sau khi xong chữ gốc ---
const hat = (c: number) => mark(L(c - 0.4, 2.4, c, 2.9, c + 0.4, 2.4)); // mũ â ê ô
const breve = (c: number) => mark(arc(c, 2.9, 0.4, 0.4, 180, 360)); // trăng ă
/** Râu ơ ư: viết TỪ TRÊN XUỐNG, kết thúc chạm đầu nét chữ gốc (mục 7, lỗi Minh chỉ ra). */
const horn = (x: number, y: number) => mark(L(x + 0.35, y + 0.5, x + 0.25, y + 0.15, x, y));

const a = [base(closed()), base(L(1.8, 2, 1.8, 0.4), hook(1.8))];
const o = [base(arc(1, 1, 0.8, 1, 90, 450, 40))];
const e = [base(L(0.25, 0.9, 1.3, 1.6), arc(0.85, 1, 0.6, 1, 40, 330))];
const d = [base(closed()), base(L(1.8, 4, 1.8, 0.4), hook(1.8))];
const u = [base(L(0.1, 1.4, 0.4, 2, 0.4, 0.6), arc(0.8, 0.6, 0.4, 0.6, 180, 360), L(1.2, 2, 1.2, 0.4), hook(1.2))];

export const STROKES: Record<string, Stroke[]> = {
  a,
  'a-breve': [...a, breve(1)],
  'a-circ': [...a, hat(1)],
  b: [base(loopUp(0.6), L(0.6, 0.3), arc(1.15, 0.9, 0.55, 0.9, 200, 450), L(1.0, 1.65, 1.5, 1.75))],
  c: [base(L(1.45, 1.55, 1.55, 1.7), arc(1, 1, 0.75, 1, 40, 320))],
  d,
  dd: [...d, mark(L(1.3, 3, 2.3, 3))],
  e,
  'e-circ': [...e, hat(0.85)],
  g: [base(closed()), base(loopDown(1.8))],
  h: [base(loopUp(0.6), L(0.6, 0), arch(0.6), hook(1.4))],
  i: [base(L(0.2, 1.2, 0.7, 2, 0.7, 0.4), hook(0.7)), mark(L(0.7, 3.1, 0.72, 2.9))],
  k: [base(loopUp(0.6), L(0.6, 0, 0.6, 1.0, 1.1, 1.8, 1.5, 1.7, 1.4, 1.3, 0.95, 1.05, 1.3, 0.5), hook(1.3))],
  l: [base(loopUp(0.6), L(0.6, 0.4), hook(0.6))],
  m: [base(L(0.1, 1.6, 0.5, 2, 0.5, 0), arc(0.9, 1.5, 0.4, 0.5, 180, 0), L(1.3, 0), arch(1.3), hook(2.1))],
  n: [base(L(0.1, 1.6, 0.5, 2, 0.5, 0), arch(0.5), hook(1.3))],
  o,
  'o-circ': [...o, hat(1)],
  'o-horn': [...o, horn(1.6, 1.75)],
  p: [base(L(0.1, 1.4, 0.5, 2, 0.5, -2)), base(arch(0.5), hook(1.3))],
  q: [base(closed()), base(L(1.8, 2, 1.8, -2))],
  r: [base(L(0.1, 1.0, 0.6, 2.5, 0.45, 2.2, 0.75, 2.05), arc(1.05, 1.6, 0.3, 0.45, 120, 0), L(1.35, 0.4), hook(1.35))],
  s: [base(L(0.1, 1.0, 0.8, 2.5, 0.55, 2.0), arc(0.65, 1, 0.6, 1, 90, -160))],
  t: [base(L(0.3, 1.6, 0.7, 3, 0.7, 0.4), hook(0.7)), base(L(0.2, 2, 1.3, 2))],
  u,
  'u-horn': [...u, horn(1.2, 2)],
  v: [base(L(0.1, 1.5, 0.35, 2, 0.55, 1.6, 0.55, 0.6), arc(1.0, 0.6, 0.45, 0.6, 180, 360), L(1.45, 1.75, 1.3, 1.85, 1.65, 2))],
  x: [base(arc(0.3, 1, 0.55, 1, 100, -100)), base(arc(1.4, 1, 0.55, 1, 80, 280))],
  y: [base(L(0.1, 1.4, 0.4, 2, 0.4, 0.6), arc(0.8, 0.6, 0.4, 0.6, 180, 360), L(1.2, 2), loopDown(1.2))],
};

// --- Dấu thanh (mục 4.3): viết SAU CÙNG, khi xong chữ gốc và dấu phụ; nhỏ cỡ 1/2 đơn vị chữ (~1 li) ---
// TODO(chuan): BẢN NHÁP do Claude dựng theo yêu cầu của Minh (2026-12-03). Chưa đối chiếu điểm đặt bút, hướng đi,
// độ nghiêng và vị trí dấu với mẫu chữ QĐ 31/2002 / Vở Tập viết 1 — giáo viên duyệt rồi thay `DRAFT` bằng nguồn thật.
export type ToneKey = 'huyen' | 'sac' | 'hoi' | 'nga' | 'nang';
const toneStroke = (points: Pt[]): Stroke => ({ kind: 'tone', points, source: DRAFT });

/** Nét dấu thanh đặt trên chữ có các nét `letter`, cách đỉnh chữ ~0,5 li (dấu chấm — nặng — đặt dưới đường kẻ 1). */
export function toneOn(letter: Stroke[], tone: ToneKey): Stroke {
  // Tâm ngang theo nét gốc đầu tiên (thân tròn của a, o), không tính nét móc bên phải của a.
  const base = letter.find((s) => s.kind === 'base')!.points;
  const all = letter.flatMap((s) => s.points);
  const c = (Math.min(...base.map((p) => p[0])) + Math.max(...base.map((p) => p[0]))) / 2;
  const top = Math.max(...all.map((p) => p[1])); // trên cả dấu phụ (mũ ô)
  switch (tone) {
    case 'huyen': return toneStroke(L(c - 0.35, top + 1.15, c + 0.15, top + 0.55)); // trên trái → xuống phải
    case 'sac': return toneStroke(L(c + 0.35, top + 1.15, c - 0.15, top + 0.55)); // trên phải → xuống trái
    case 'hoi': return toneStroke([...arc(c, top + 1.05, 0.3, 0.25, 160, -60, 12), [c + 0.02, top + 0.5]]); // móc, không chấm
    case 'nga': return toneStroke(Array.from({ length: 13 }, (_, k): Pt => [c - 0.55 + (1.1 * k) / 12, top + 0.75 + 0.22 * Math.sin((2 * Math.PI * k) / 12)]));
    case 'nang': return toneStroke(L(c, -0.45, c + 0.02, -0.65)); // chấm dưới chữ, như chấm i
  }
}
