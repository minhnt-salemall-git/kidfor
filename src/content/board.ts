// Chỗ DUY NHẤT quy đổi li → toạ độ bảng tô (khung 400 × 400 mà tracing engine dùng).
import type { Pt } from '../tracing';

export const BOARD = 400;
/** Số px của bảng cho 1 li. */
export const LI = 40;
/** Phạm vi ô li vẽ trên bảng: từ -3 li (đáy nét khuyết dưới) đến 5 li (đầu nét khuyết trên). */
export const LI_MIN = -3;
export const LI_MAX = 5;
/** Toạ độ y trên bảng của đường kẻ 1 (y = 0 li). */
export const BASELINE = (BOARD - (LI_MAX - LI_MIN) * LI) / 2 + LI_MAX * LI;

/** Bề ngang bảng: 10 li; vần dài (uông, ương, uyên) thêm ô li cho đủ chỗ, mỗi bên hở ít nhất ~0,25 li. */
export function boardWidth(strokes: Pt[][]): number {
  const xs = strokes.flat().map((p) => p[0]);
  return Math.max(BOARD, Math.ceil(Math.max(...xs) - Math.min(...xs) + 0.9) * LI);
}

/** Độ lệch ngang để chữ nằm giữa bảng; làm tròn theo li để đường kẻ dọc khớp với chữ. */
export function offsetX(strokes: Pt[][]): number {
  const xs = strokes.flat().map((p) => p[0]);
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
  return boardWidth(strokes) / 2 - Math.round(mid * 2) / 2 * LI;
}

export const toBoard = (strokes: Pt[][]): Pt[][] => {
  const x0 = offsetX(strokes);
  return strokes.map((s) => s.map(([x, y]): Pt => [x0 + x * LI, BASELINE - y * LI]));
};
