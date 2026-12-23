// Màn chọn bài: lọc bài theo nhóm, chia nhóm thành từng đoạn tàu ngắn cho bé nhỏ. Không đổi thứ tự bài học.
import { DIGITS, DOCS, EN_LESSONS, LESSONS, S, VAN_LESSONS, VAN_NHOM, type DocLesson, type EnLesson, type Letter } from './content';

export type Tab = 'chu' | 'so' | 'van' | 'doc' | 'en';
export type Car = Letter | DocLesson | EnLesson;
/** Một nút lọc dưới tab. `kind` = màu của nút; `pages` = các ga, chỉ nhiều hơn một khi phụ huynh chọn nhóm nhỏ. */
export type Group = { id: string; kind: string; label: string; pages: Car[][] };

/** Số toa tối đa mỗi ga ở chế độ nhóm nhỏ (Cài đặt của phụ huynh); 0 = đầy đủ, không chia. */
export const SMALL = 6;

/** Chia đều thành các ga không quá `max` toa: 29 chữ, tối đa 6 thành 6, 6, 6, 6, 5. */
export function paginate<T>(cars: T[], max: number): T[][] {
  const n = Math.ceil(cars.length / max), out: T[][] = [];
  for (let k = 0, at = 0; k < n; k++) {
    const len = Math.ceil((cars.length - at) / (n - k));
    out.push(cars.slice(at, (at += len)));
  }
  return out;
}

const CARS: Record<Tab, Car[]> = { chu: LESSONS, so: DIGITS, van: VAN_LESSONS, doc: DOCS, en: EN_LESSONS };

/** Bài bé học tiếp: bài đầu tiên chưa xong theo thứ tự bài của cả tab, không tính riêng từng nhóm
 *  (dấu huyền ở nhóm khác nhưng vẫn học ngay sau b). */
export const nextLesson = (tab: Tab, done: { has(id: string): boolean }): string | undefined => CARS[tab].find((c) => !done.has(c.id))?.id;

/** Các nút lọc của một tab. Đầy đủ: "Tất cả" rồi tới từng nhóm. Nhóm nhỏ: chỉ các nhóm, mỗi nhóm chia thành ga ngắn. */
export function groupsOf(tab: Tab, max: number): Group[] {
  const group = (id: string, kind: string, label: string, cars: Car[]): Group => ({ id, kind, label, pages: max ? paginate(cars, max) : [cars] });
  const letters = (kind: Letter['kind'], label: string) => group(kind, kind, label, LESSONS.filter((l) => l.kind === kind));
  const parts = tab === 'chu' ? [letters('letter', S.groupLetters), letters('tone', S.groupTones), letters('digraph', S.groupDigraphs)]
    : tab === 'van' ? VAN_NHOM.flatMap((n) => {
      const van = new Set(n.bai.flatMap((b) => b.van)), cars = VAN_LESSONS.filter((l) => van.has(l.char));
      const label = `${cars[0]?.char} … ${cars[cars.length - 1]?.char}`;
      return cars.length ? [group(label, 'van', label, cars)] : [];
    }) : [];
  return max && parts.length ? parts : [group('all', 'all', S.groupAll, CARS[tab]), ...parts];
}

/** [nhóm, ga] đầu tiên có bài `id`, hoặc null. */
export function findPage(groups: Group[], id: string | undefined): [number, number] | null {
  for (let g = 0; g < groups.length; g++) {
    const p = groups[g].pages.findIndex((cars) => cars.some((c) => c.id === id));
    if (p >= 0) return [g, p];
  }
  return null;
}

/** Ga đang mở: ga bé tự chọn (id nhóm, số ga) nếu còn có, không thì ga có bài học tiếp. */
export function openPage(groups: Group[], picked: [string, number] | undefined, current: string | undefined): [number, number] {
  const g = picked ? groups.findIndex((x) => x.id === picked[0]) : -1;
  return g >= 0 && groups[g].pages[picked![1]] ? [g, picked![1]] : findPage(groups, current) ?? [0, 0];
}
