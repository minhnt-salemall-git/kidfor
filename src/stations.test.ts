import { describe, expect, it } from 'vitest';
import { DIGITS, DOCS, EN_LESSONS, LESSONS, VAN_LESSONS } from './content';
import { findPage, groupsOf, nextLesson, openPage, paginate, SMALL, type Tab } from './stations';

const ALL: Record<Tab, { id: string }[]> = { chu: LESSONS, so: DIGITS, van: VAN_LESSONS, doc: DOCS, en: EN_LESSONS };
const TABS = Object.keys(ALL) as Tab[];
const ids = (cars: { id: string }[]) => cars.map((c) => c.id);

describe('lọc bài theo nhóm', () => {
  it.each(TABS)('tab %s, chế độ đầy đủ: "Tất cả" đứng đầu, là một đoàn tàu đúng thứ tự bài', (tab) => {
    const [all] = groupsOf(tab, 0);
    expect(all.id).toBe('all');
    expect(all.pages.map(ids)).toEqual([ids(ALL[tab])]);
  });

  it('tab Chữ có ba nhóm: chữ cái, dấu thanh, chữ ghép; trong nhóm vẫn theo thứ tự bài', () => {
    const g = groupsOf('chu', 0);
    expect(g.map((x) => x.id)).toEqual(['all', 'letter', 'tone', 'digraph']);
    g.slice(1).forEach((x) => expect(x.pages).toEqual([LESSONS.filter((l) => l.kind === x.id)]));
  });

  it('id nhóm không trùng nhau (nhớ ga bé chọn theo id)', () => {
    for (const tab of TABS) for (const max of [0, SMALL]) {
      const all = groupsOf(tab, max).map((g) => g.id);
      expect(new Set(all).size).toBe(all.length);
    }
  });
});

describe('nhóm nhỏ cho bé 3–4 tuổi', () => {
  it('chia đều, giữ thứ tự, không đoạn nào quá số toa cho phép', () => {
    expect(paginate([1, 2, 3, 4, 5, 6, 7], 3)).toEqual([[1, 2, 3], [4, 5], [6, 7]]);
    expect(paginate([1, 2], 6)).toEqual([[1, 2]]);
    expect(paginate([], 6)).toEqual([]);
  });

  it.each(TABS)('tab %s: tối đa 6 toa mỗi lần, không mất, không lặp bài nào', (tab) => {
    const pages = groupsOf(tab, SMALL).flatMap((g) => g.pages);
    pages.forEach((p) => expect(p.length).toBeLessThanOrEqual(6));
    expect(ids(pages.flat()).sort()).toEqual(ids(ALL[tab]).sort());
  });
});

describe('ga đang mở', () => {
  const g = groupsOf('chu', SMALL);
  it('tìm đúng ga của một bài; bài không có thì null', () => {
    expect(findPage(g, 'a')).toEqual([0, 0]);
    expect(findPage(g, 'dau-huyen')).toEqual([1, 0]);
    expect(findPage(g, 'qu')).toEqual([2, 1]);
    expect(findPage(g, undefined)).toBeNull();
    expect(findPage(g, 'khong-co')).toBeNull();
  });
  it('bé chưa chọn thì theo bài học tiếp; đã chọn thì giữ; ga không còn (phụ huynh đổi chế độ) thì lại theo bài học tiếp', () => {
    expect(openPage(g, undefined, 'dau-huyen')).toEqual([1, 0]);
    expect(openPage(g, ['digraph', 1], 'dau-huyen')).toEqual([2, 1]);
    expect(openPage(g, ['all', 0], 'dau-huyen')).toEqual([1, 0]);
    expect(openPage(groupsOf('chu', 0), ['digraph', 1], 'dau-huyen')).toEqual([0, 0]);
    expect(openPage(g, undefined, undefined)).toEqual([0, 0]); // đã học hết
  });
});

describe('bài tiếp theo', () => {
  // Dấu thanh nằm ở nhóm riêng, nhưng SHS dạy dấu huyền cùng bài với b (chuẩn mục 6): chia nhóm không được đẩy dấu ra sau 29 chữ.
  it('chia nhóm không đổi thứ tự SHS: sau b là dấu huyền ở nhóm Dấu thanh, rồi về c ở nhóm Chữ cái', () => {
    const g = groupsOf('chu', SMALL);
    const next = (...done: string[]) => { const id = nextLesson('chu', new Set(done)); return [id, g[findPage(g, id)![0]].id]; };
    expect(next()).toEqual(['a', 'letter']);
    expect(next('a', 'b')).toEqual(['dau-huyen', 'tone']);
    expect(next('a', 'b', 'dau-huyen')).toEqual(['c', 'letter']);
  });
  it.each(TABS)('tab %s: học lần lượt theo bài tiếp thì đi đúng thứ tự bài, hết bài thì không còn', (tab) => {
    const done = new Set<string>(), went: string[] = [];
    for (let id = nextLesson(tab, done); id; id = nextLesson(tab, done)) { went.push(id); done.add(id); }
    expect(went).toEqual(ids(ALL[tab]));
  });
});
