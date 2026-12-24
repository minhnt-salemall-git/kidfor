// Luật trò "Làm sơ đồ tư duy" của tab Tiếng Anh: bé kéo thẻ từ vào đúng nhánh quanh chủ đề. Thuần: không đụng tới giao diện, âm thanh.

export type Branch = { id: string; words: readonly string[] };

/** Bố cục sơ đồ (screens/EnMindmap.tsx) có chỗ cho tối đa 4 nhánh, mỗi nhánh 2 ô. */
export const MAP_LIMIT = { branches: 4, leaves: 2 };

export const branchOf = (branches: readonly Branch[], word: string) => branches.find((b) => b.words.includes(word))?.id;

/** Thả thẻ `word` vào nhánh `branch` (null = ra ngoài mọi nhánh). Ô nào trong đúng nhánh cũng nhận: bé không phải đoán thứ tự ô. */
export function dropWord(branches: readonly Branch[], placed: readonly string[], word: string, branch: string | null): 'ok' | 'wrong' | 'miss' {
  if (!branch || placed.includes(word)) return 'miss';
  return branchOf(branches, word) === branch ? 'ok' : 'wrong';
}

/** Các từ đã nằm trong nhánh, theo thứ tự bé đặt: từ thứ k vào ô thứ k của nhánh. */
export const leavesOf = <T extends string>(branches: readonly Branch[], placed: readonly T[], branch: string) => placed.filter((w) => branchOf(branches, w) === branch);

/** Lỗi dữ liệu sơ đồ: mỗi từ của bài phải ở đúng một nhánh, nhánh không rỗng, không có từ ngoài bài. */
export function mapErrors(branches: readonly Branch[], words: readonly string[]): string[] {
  const out: string[] = [];
  for (const w of words) {
    const n = branches.filter((b) => b.words.includes(w)).length;
    if (n === 0) out.push(`"${w}" không nằm ở nhánh nào`);
    if (n > 1) out.push(`"${w}" nằm ở ${n} nhánh`);
  }
  for (const b of branches) {
    if (!b.words.length) out.push(`nhánh ${b.id} rỗng`);
    for (const w of b.words) if (!words.includes(w)) out.push(`nhánh ${b.id} có từ lạ "${w}"`);
  }
  return out;
}
