// Luật trò "Điền chữ còn thiếu" (tab Tiếng Anh, bài ck · qu). Thuần: không đụng tới giao diện, âm thanh.

export type Gap = { pre: string; gap: string; post: string };

/** Tách từ quanh âm đang học: duck → du + ck, quilt → qu + ilt. Từ phải chứa đúng một lần một âm trong `sounds`;
 *  không thì báo lỗi, vì không biết chỗ nào là chỗ trống. */
export function gapOf(word: string, sounds: readonly string[]): Gap {
  const hits: { sound: string; at: number }[] = [];
  for (const sound of sounds) {
    for (let at = word.indexOf(sound); at >= 0; at = word.indexOf(sound, at + 1)) hits.push({ sound, at });
  }
  if (hits.length !== 1) throw new Error(`"${word}" phải có đúng một chỗ ${sounds.join(' hoặc ')}`);
  const { sound, at } = hits[0];
  return { pre: word.slice(0, at), gap: sound, post: word.slice(at + sound.length) };
}

/** Chỉ có hai miếng chữ, đoán bừa cũng đúng một nửa, nên tính sao chặt hơn trò heo đất: không sai = 3, sai 1–2 lần = 2, nhiều hơn = 1. */
export const phonicsStars = (misses: number) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
