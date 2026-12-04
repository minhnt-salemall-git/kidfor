// Nét chữ viết thường, toạ độ tính bằng ĐƠN VỊ LI (docs/chuan-tieng-viet.md mục 3–4):
// x sang phải, y = 0 là đường kẻ ngang 1 (đường kẻ đậm dưới), đi lên là dương.
// Thứ tự trong mảng = thứ tự viết: nét chữ gốc ('base') → dấu phụ ('mark') → dấu thanh ('tone').
//
// Nguồn: Vở luyện viết 1 — Kết nối tri thức với cuộc sống, tập 1 (Minh đưa 2026-12-04: "tài liệu chuẩn về cách viết
// các nét, các chữ, dấu"). Dữ liệu trong strokes-vlv.json SINH TỰ ĐỘNG bằng scripts/vlv/ từ chữ chấm mờ của vở
// (toạ độ thật, quy về li), thứ tự nét và hướng đi theo số + mũi tên của chữ mẫu — không sửa tay.
// Nét nào sách không có mũi tên (dấu trăng của ă, các dấu thanh) mang `DRAFT` để chốt phát hành chặn.
import type { Pt } from '../tracing';
import vlv from './strokes-vlv.json';

export type StrokeKind = 'base' | 'mark' | 'tone';
export type Stroke = { kind: StrokeKind; points: Pt[]; source: string };

export const DRAFT = 'TODO(chuan): nháp, chưa đối chiếu mẫu chữ QĐ 31/2002';

type VlvStroke = { loai: StrokeKind; nhap?: string; diem: number[][] };
const chu = vlv.chu as Record<string, { nguon: string; net: VlvStroke[] }>;

/** Nét của một chữ (chữ cái hoặc chữ ghép) theo id trong strokes-vlv.json. */
export const STROKES: Record<string, Stroke[]> = Object.fromEntries(
  Object.entries(chu).map(([id, c]) => [id, c.net.map((n): Stroke => ({
    kind: n.loai,
    points: n.diem.map(([x, y]): Pt => [x, y]),
    // TODO(chuan): n.nhap nói rõ phần chưa có nguồn (vd. hướng viết dấu trăng — sách không có mũi tên).
    source: n.nhap ? DRAFT : c.nguon,
  }))]),
);

// --- Dấu thanh (mục 4.3): viết SAU CÙNG, khi xong chữ gốc và dấu phụ ---
// Vị trí và hình dạng lấy từ dấu trong từ của vở (bà, cá, cỏ, đỡ, nghệ), canh theo tâm thân nguyên âm.
// TODO(chuan): hướng viết dấu thanh — vở không có mũi tên cho dấu; giữ hướng của bản nháp cũ (huyền, sắc, hỏi từ trên
// xuống; ngã trái → phải). Dấu nặng lấy vị trí dưới chữ ê của "nghệ" rồi chuyển sang ô. Giáo viên xác nhận.
export type ToneKey = 'huyen' | 'sac' | 'hoi' | 'nga' | 'nang';
const dauThanh = vlv.dauThanh as Record<ToneKey, { tren: string; nguon: string; nhap: string; diem: number[][] }>;

/** Nét dấu thanh đặt trên chữ có id `on` (đúng chữ đã dùng khi lấy vị trí trong vở). */
export function toneOn(on: string, tone: ToneKey): Stroke {
  const t = dauThanh[tone];
  if (t.tren !== on) throw new Error(`dấu ${tone} lấy vị trí trên chữ ${t.tren}, không phải ${on}`);
  return { kind: 'tone', points: t.diem.map(([x, y]): Pt => [x, y]), source: DRAFT };
}
