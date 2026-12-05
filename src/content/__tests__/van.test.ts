// Tab Vần: 125 vần Minh đưa 2026-12-05 (theo SHS Tiếng Việt 1 — KNTT), đợt 1 làm nhóm vần kết thúc bằng n, m.
import { describe, expect, it } from 'vitest';
import { ALL_VAN, BOARD_STROKES, byId, LESSONS, mindmapBoards, SAMPLES, VAN_LESSONS, VAN_NHOM } from '..';
import { createTracker } from '../../tracing';
import { marks, telex } from '../../mindmap';
import { BOARD } from '../board';
import { DRAFT } from '../strokes';
import vlv from '../strokes-vlv.json';
import mindmap from '../mindmap.json';

const isNfc = (s: string) => s === s.normalize('NFC');

// Danh sách đúng như Minh dán (nhóm → bài → vần). Bài 28 (ia, ua, ưa) gộp một dòng.
const EXPECTED: [string, [number, string][]][] = [
  ['n, m', [[31, 'an ăn ân'], [32, 'on ôn ơn'], [33, 'en ên in un'], [34, 'am ăm âm'], [36, 'om ôm ơm'], [37, 'em êm im um']]],
  ['i, y, o, u', [[38, 'ai ay ây'], [39, 'oi ôi ơi'], [41, 'ui ưi'], [42, 'ao eo'], [43, 'au âu êu'], [44, 'iu ưu']]],
  ['c, t, p', [[46, 'ac ăc âc'], [47, 'oc ôc uc ưc'], [48, 'at ăt ât'], [49, 'ot ôt ơt'], [51, 'et êt it'], [52, 'ut ưt'],
    [53, 'ap ăp âp'], [54, 'op ôp ơp'], [56, 'ep êp ip up']]],
  ['nh, ch, ng', [[57, 'anh ênh inh'], [58, 'ach êch ich'], [59, 'ang ăng âng'], [61, 'ong ông ung ưng']]],
  ['ia/iê, ua/uô, ưa/ươ', [[28, 'ia ua ưa'], [62, 'iêc iên iêp'], [63, 'iêng iêm yên'], [64, 'iêt iêu yêu'], [66, 'uôc uôm'],
    [67, 'uôn uông'], [68, 'uôt uôi'], [69, 'ươc ươm ươp'], [71, 'ươn ương'], [72, 'ươt ươi ươu']]],
  ['o, u', [[73, 'oa oe'], [74, 'oai oay oao'], [76, 'oan oăn oat oăt'], [77, 'oang oăng oanh oach'], [78, 'uê uy'],
    [79, 'uân uât uyên uyêt'], [81, 'uynh uych'], [82, 'uya uyu']]],
];

describe('danh sách vần (van.json)', () => {
  it('đủ 6 nhóm, 125 vần, đúng như danh sách Minh đưa; NFC, không trùng', () => {
    expect(VAN_NHOM.map((n) => n.am)).toEqual(EXPECTED.map(([am]) => am));
    VAN_NHOM.forEach((n, k) => expect(n.bai.map((b) => [b.bai, b.van.join(' ')])).toEqual(EXPECTED[k][1]));
    expect(ALL_VAN).toHaveLength(125);
    expect(new Set(ALL_VAN).size).toBe(125);
    expect(new Set(ALL_VAN.map(telex)).size).toBe(125); // tên file không trùng
    for (const v of ALL_VAN) expect(isNfc(v) && v === v.toLowerCase() && /^[a-zăâêôơưđ]+$/.test(v), v).toBe(true);
  });

  it('mỗi vần có ghi âm letters/van-<telex>.mp3, metadata đọc đúng vần', () => {
    const files = Object.keys(import.meta.glob('/public/audio/letters/*.mp3', { query: '?url', eager: true }));
    const meta = import.meta.glob('/public/audio/letters/meta.json', { import: 'default', eager: true })['/public/audio/letters/meta.json'] as
      { id: string; chu: string; cachDoc: string; nguon: string }[];
    for (const v of ALL_VAN) {
      const id = `van-${telex(v)}`;
      expect(files, `thiếu letters/${id}.mp3`).toContain(`/public/audio/letters/${id}.mp3`);
      const m = meta.find((x) => x.id === id);
      expect(m?.chu, id).toBe(v);
      expect(m!.cachDoc).toBe(v);
      expect(m!.nguon.trim()).not.toBe('');
    }
  });
});

describe('bài tô vần — nhóm 1 (n, m), nhóm 2 (i, y, o, u)', () => {
  const NHOM1 = ('an ăn ân on ôn ơn en ên in un am ăm âm om ôm ơm em êm im um '
    + 'ai ay ây oi ôi ơi ui ưi ao eo au âu êu iu ưu').split(' ');
  // Trang Vở luyện viết 1 của từng bài.
  const PAGE: Record<number, number> = { 31: 37, 32: 38, 33: 39, 34: 41, 36: 43, 37: 44, 38: 45, 39: 46, 41: 48, 42: 49, 43: 50, 44: 51 };
  // Số nét = tổng số nét chữ mẫu của từng chữ (a 2, o 1, e 1, i 2 + chấm, u 3, ư 3 + râu, y 3, n 2, m 3) + dấu phụ (mũ 2, trăng 1, râu 1).
  const NET: Record<string, number> = {};
  const LETTER: Record<string, number> = { a: 2, ă: 3, â: 4, o: 1, ô: 3, ơ: 2, e: 1, ê: 3, i: 3, u: 3, ư: 4, y: 3, n: 2, m: 3 };
  for (const v of NHOM1) NET[v] = Array.from(v).reduce((n, c) => n + LETTER[c], 0);

  it('tab Vần có đúng 35 vần nhóm 1–2, theo thứ tự bài; tab Chữ không lẫn vần', () => {
    expect(VAN_LESSONS.map((l) => l.char)).toEqual(NHOM1);
    expect(VAN_LESSONS.map((l) => l.id)).toEqual(NHOM1.map((v) => `van-${telex(v)}`));
    expect(LESSONS.some((l) => l.kind === 'van')).toBe(false);
    for (const l of VAN_LESSONS) expect(byId(l.id)).toBe(l);
  });

  for (const l of VAN_LESSONS) {
    describe(l.char, () => {
      const bai = VAN_NHOM.flatMap((n) => n.bai).find((b) => b.van.includes(l.char))!.bai;

      it('loại van, NFC; đọc là chính vần, cách đọc chờ xác minh', () => {
        expect(l.kind).toBe('van');
        expect(isNfc(l.char) && isNfc(l.sound)).toBe(true);
        expect(l.sound).toBe(l.char);
        expect(l.upper).toBe(`Bài ${bai}`);
        expect(l.soundVerified).toBe(false);
      });

      it('nét lấy từ trang vần của Vở luyện viết 1 (đúng trang, đúng bài); còn nháp cho tới khi duyệt thứ tự nét', () => {
        const src = (vlv.chu as Record<string, { nguon: string; net: { nhap?: string }[] }>)[l.id];
        expect(src.nguon).toBe(`Vở luyện viết 1 (KNTT) tập 1, tr. ${PAGE[bai]} (vần ${l.char}, Bài ${bai})`);
        expect(src.net.every((n) => n.nhap)).toBe(true);
        l.strokes.forEach((s) => expect(s.source).toBe(DRAFT));
      });

      it('đúng số nét (ghép từ chữ mẫu từng chữ); chữ gốc trước, dấu phụ sau', () => {
        expect(l.strokes).toHaveLength(NET[l.char]);
        const rank = { base: 0, mark: 1, tone: 2 };
        const ranks = l.strokes.map((s) => rank[s.kind]);
        expect(ranks).toEqual([...ranks].sort());
        const marksN = l.strokes.filter((s) => s.kind === 'mark').length;
        const MARK: Record<string, number> = { ă: 1, â: 2, ô: 2, ơ: 1, ê: 2, i: 1, ư: 1 }; // trăng, mũ, râu, chấm i
        expect(marksN).toBe(Array.from(l.char).reduce((n, c) => n + (MARK[c] ?? 0), 0));
      });

      it('chữ gốc cao 2 li, ngồi trên đường kẻ 1 (±0,15 li; y có khuyết dưới 3 li); dấu phụ ở trên', () => {
        const ys = l.strokes.filter((s) => s.kind === 'base').flatMap((s) => s.points.map((p) => p[1]));
        expect(Math.abs(Math.min(...ys) - (l.char.endsWith('y') ? -3 : 0))).toBeLessThanOrEqual(0.15);
        expect(Math.abs(Math.max(...ys) - 2)).toBeLessThanOrEqual(0.15);
        for (const s of l.strokes.filter((s) => s.kind === 'mark')) for (const [, y] of s.points) expect(y).toBeGreaterThanOrEqual(1.5);
      });

      it('vần viết liền: nét cuối dừng bút ở đuôi bên phải, cao ~1 li (o: khép vòng ở điểm đặt bút trên-phải)', () => {
        const last = l.strokes.filter((s) => s.kind === 'base').at(-1)!.points;
        const end = last[last.length - 1];
        const xs = l.strokes.flatMap((s) => s.points.map((p) => p[0]));
        if (l.char.endsWith('o')) {
          expect(Math.hypot(end[0] - last[0][0], end[1] - last[0][1])).toBeLessThanOrEqual(0.05);
          expect(Math.abs(end[1] - 1.72)).toBeLessThanOrEqual(0.1);
          expect(Math.max(...xs) - end[0]).toBeLessThanOrEqual(0.3);
          return;
        }
        expect(end[0]).toBeCloseTo(Math.max(...xs), 1);
        expect(Math.abs(end[1] - 1)).toBeLessThanOrEqual(0.1);
      });

      it('nằm trong bảng tô và tô theo đúng nét thì xong bài', () => {
        BOARD_STROKES.get(l.id)!.flat().forEach(([x, y]) => expect(x >= 0 && x <= BOARD && y >= 0 && y <= BOARD).toBe(true));
        const ss = SAMPLES.get(l.id)!, tr = createTracker(ss);
        let r = '';
        for (const s of ss) { expect(tr.down(s[0])).toBe(true); s.forEach((p) => tr.move(p)); r = tr.up(s[s.length - 1]); }
        expect(r).toBe('done');
      });

      it('có trò nối hình: 2–5 từ, mỗi từ có vần (tô được), có ảnh', () => {
        const boards = mindmapBoards(l.id);
        expect(boards.map((b) => b.kind)).toEqual(['van']);
        const [b] = boards;
        expect(b.target).toBe(l.char);
        expect(b.audio).toBe(`letters/${l.id}`);
        expect(b.words.length).toBeGreaterThanOrEqual(2); // vần ít từ vẽ được (in, êm): 2 từ như bài ngh
        expect(b.words.length).toBeLessThanOrEqual(5);
        for (const w of b.words) {
          expect(marks(w.text, l.char, 'van').some((m) => m.hit), `${l.char}: ${w.text}`).toBe(true);
          expect(w.image, `thiếu src/assets/mindmap/${w.id}.svg`).toBeTruthy();
        }
      });
    });
  }

  // Râu ơ viết từ trên xuống (chuẩn mục 7) — cả trong vần ơn, ơm.
  it('hồi quy: râu ơ, ư trong vần là nét mark đầu, đi từ trên xuống, dừng chạm chữ gốc', () => {
    for (const id of ['van-own', 'van-owm', 'van-owi', 'van-uwi', 'van-uwu']) {
      const l = byId(id);
      const horn = l.strokes.filter((s) => s.kind === 'mark')[0];
      expect(horn.kind).toBe('mark');
      const [first, last] = [horn.points[0], horn.points[horn.points.length - 1]];
      expect(first[1]).toBeGreaterThan(last[1]);
      // như test chữ lẻ: đi lên qua đỉnh râu trước, rồi mới vòng sang phải và xuống (không vẽ ngược chiều)
      const top = horn.points.reduce((m, p) => (p[1] > m[1] ? p : m));
      const iTop = horn.points.indexOf(top);
      expect(top[0], id).toBeLessThan(Math.max(...horn.points.map((p) => p[0])));
      expect(horn.points.slice(iTop).every((p, k, a) => k === 0 || p[1] <= a[k - 1][1] + 0.02), id).toBe(true);
      const base = l.strokes.filter((s) => s.kind === 'base').flatMap((s) => s.points);
      expect(Math.min(...base.map((p) => Math.hypot(p[0] - last[0], p[1] - last[1])))).toBeLessThanOrEqual(0.3);
    }
  });

  // Cong kín của a, o: đặt bút trên-phải, đi sang trái qua đỉnh (ngược kim đồng hồ) như chữ mẫu a (tr. 7), o (tr. 12).
  it('cong a/o trong vần: đặt bút trên-phải, đi sang trái, khép vòng', () => {
    for (const l of VAN_LESSONS.filter((x) => /^[aăâoôơ]/.test(x.char))) {
      const s = l.strokes[0].points;
      const xs = s.map((p) => p[0]);
      expect(s[0][0], l.char).toBeGreaterThan((Math.min(...xs) + Math.max(...xs)) / 2);
      expect(s[0][1], l.char).toBeGreaterThan(1.5);
      expect(s[3][0], l.char).toBeLessThan(s[0][0]);
      expect(Math.hypot(s[0][0] - s.at(-1)![0], s[0][1] - s.at(-1)![1]), l.char).toBeLessThanOrEqual(0.05);
    }
  });

  it('o đứng sau (ao, eo): một nét cong kín, đặt bút trên-phải, đi sang trái như chữ mẫu o', () => {
    for (const id of ['van-ao', 'van-eo']) {
      const s = byId(id).strokes.filter((x) => x.kind === 'base').at(-1)!.points;
      expect(s[3][0]).toBeLessThan(s[0][0]);
      expect(s[0][1]).toBeGreaterThan(1.5);
    }
  });

  it('mindmap.json: danh sách từ vần ghi nguồn; Minh duyệt cho hiện trên web (2026-12-05), vẫn ghi chưa đối chiếu SHS', () => {
    const MAP = (mindmap as unknown as { van: Record<string, { nguon: string; daXacMinh: boolean; tu: string[] }> }).van;
    expect(Object.keys(MAP)).toEqual(VAN_LESSONS.map((l) => l.id));
    for (const e of Object.values(MAP)) {
      expect(e.nguon).toMatch(/chưa đối chiếu SHS/);
      expect(e.daXacMinh).toBe(true);
      expect(e.nguon).toMatch(/Minh duyệt cho hiện trên web/);
    }
  });
});
