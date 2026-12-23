// Pure helpers for the reading lessons (tab Đọc): which syllables a child can already read, and which part to colour.
import { rhymeOf, splitSyllable } from './mindmap';

type Nhom = { bai: { bai: number | null; van: string[] }[] }[];
/** Vần chỉ có một nguyên âm (ba, bé, bi…): học xong trước Bài 31. */
const DON = ['a', 'e', 'ê', 'i', 'o', 'ô', 'ơ', 'u', 'ư', 'y'];

/** Mọi vần bé đã học khi xong bài số `bai`. */
export const hocRoi = (nhom: Nhom, bai: number) =>
  new Set([...DON, ...nhom.flatMap((n) => n.bai).filter((b) => b.bai !== null && b.bai <= bai).flatMap((b) => b.van)]);

/** Số các bài vần nằm trong khoảng ôn [từ, đến]. */
export const cachBai = (nhom: Nhom, [tu, den]: [number, number]) =>
  nhom.flatMap((n) => n.bai).filter((b) => b.bai !== null && b.bai >= tu && b.bai <= den).map((b) => b.bai!);

const WORD = /\p{L}+/gu;

/** Các tiếng trong câu có vần chưa học. */
export const tiengLa = (cau: string, hoc: Set<string>) =>
  (cau.normalize('NFC').match(WORD) ?? []).filter((t) => !hoc.has(rhymeOf(t)));

/** Cắt câu thành từng mẩu; `hit` = phần vần (kể cả dấu thanh) của các vần đang ôn. */
export function docParts(cau: string, van: string[]) {
  const out: { text: string; hit: boolean }[] = [];
  for (const t of cau.normalize('NFC').split(/(\p{L}+)/u).filter(Boolean)) {
    if (!/\p{L}/u.test(t) || !van.includes(rhymeOf(t))) { out.push({ text: t, hit: false }); continue; }
    const [dau, vanCo] = splitSyllable(t);
    if (dau) out.push({ text: dau, hit: false });
    out.push({ text: vanCo, hit: true });
  }
  return out;
}
