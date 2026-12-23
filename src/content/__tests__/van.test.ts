// Tab Vần: 125 vần Minh đưa 2026-12-05 (theo SHS Tiếng Việt 1 — KNTT), đợt 1 làm nhóm vần kết thúc bằng n, m.
import { describe, expect, it } from 'vitest';
import { ALL_VAN, BOARD_STROKES, byId, LESSONS, mindmapBoards, SAMPLES, VAN_LESSONS, VAN_NHOM } from '..';
import { createTracker } from '../../tracing';
import { marks, telex } from '../../mindmap';
import { BOARD, boardWidth } from '../board';
import { DRAFT } from '../strokes';
import vlv from '../strokes-vlv.json';
import mindmap from '../mindmap.json';

const isNfc = (s: string) => s === s.normalize('NFC');

// Danh sách Minh dán (nhóm → bài → vần); từ Bài 66 số bài theo Vở luyện viết 1 (Minh quyết 2026-12-22). null: vở tập 1 không có trang riêng.
const EXPECTED: [string, [number | null, string][]][] = [
  ['n, m', [[31, 'an ăn ân'], [32, 'on ôn ơn'], [33, 'en ên in un'], [34, 'am ăm âm'], [36, 'om ôm ơm'], [37, 'em êm im um']]],
  ['i, y, o, u', [[38, 'ai ay ây'], [39, 'oi ôi ơi'], [41, 'ui ưi'], [42, 'ao eo'], [43, 'au âu êu'], [44, 'iu ưu']]],
  ['c, t, p', [[46, 'ac ăc âc'], [47, 'oc ôc uc ưc'], [48, 'at ăt ât'], [49, 'ot ôt ơt'], [51, 'et êt it'], [52, 'ut ưt'],
    [53, 'ap ăp âp'], [54, 'op ôp ơp'], [56, 'ep êp ip up']]],
  ['nh, ch, ng', [[57, 'anh ênh inh'], [58, 'ach êch ich'], [59, 'ang ăng âng'], [61, 'ong ông ung ưng']]],
  ['ia/iê, ua/uô, ưa/ươ', [[28, 'ia ua ưa'], [62, 'iêc iên iêp'], [63, 'iêng iêm yên'], [64, 'iêt iêu yêu'], [66, 'uôi uôm'],
    [67, 'uôc uôt'], [68, 'uôn uông'], [69, 'ươi ươu'], [71, 'ươc ươt'], [72, 'ươm ươp'], [73, 'ươn ương']]],
  ['o, u', [[74, 'oa oe'], [76, 'oan oăn oat oăt'], [77, 'oai uê uy'], [78, 'uân uât'],
    [79, 'uyên uyêt'], [81, 'uynh uych'], [82, 'uya uyu'], [null, 'oay oao oang oăng oanh oach']]],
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

  it('hồi quy: vần âm cuối c/t/p Minh trả lại khi TTS đọc chữ không dấu → ghi âm tạo bằng chữ mang dấu sắc Minh chọn', () => {
    // Minh trả lại bản gửi chữ không dấu ("không đúng" 2026-12-05; "phải là ác" 2026-12-22); tạo lại 2026-12-08 / 2026-12-22.
    const meta = import.meta.glob('/public/audio/letters/meta.json', { import: 'default', eager: true })['/public/audio/letters/meta.json'] as
      { id: string; nguon: string }[];
    const SENT: [string, string][] = [['at', 'át'], ['ăt', 'ắt'], ['ât', 'ất'], ['ăp', 'ắp'],
      ['ac', 'ác'], ['iêt', 'iết'], ['ưc', 'ức'], ['et', 'ét'], ['iêp', 'iếp']];
    for (const [v, s] of SENT) {
      const m = meta.find((x) => x.id === `van-${telex(v)}`);
      expect(m?.nguon.normalize('NFC'), v).toContain(`văn bản gửi TTS: "${s}"`);
    }
  });
});

describe('bài tô vần — nhóm 1 (n, m), nhóm 2 (i, y, o, u), nhóm 3 bài 46–56 (ac ăc âc oc ôc uc ưc at ăt ât ot ôt ơt et êt it ut ưt ap ăp âp op ôp ơp ep êp ip up), nhóm 4 bài 57–61 (anh ênh inh ach êch ich ang ăng âng ong ông ung ưng), nhóm 5 bài 62–73, nhóm 6 bài 74–79', () => {
  const NHOM1 = ('an ăn ân on ôn ơn en ên in un am ăm âm om ôm ơm em êm im um '
    + 'ai ay ây oi ôi ơi ui ưi ao eo au âu êu iu ưu ac ăc âc oc ôc uc ưc at ăt ât ot ôt ơt et êt it ut ưt ap ăp âp op ôp ơp ep êp ip up anh ênh inh ach êch ich ang ăng âng ong ông ung ưng iêc iên iêp iêng iêm yên iêt iêu yêu '
    + 'uôi uôm uôc uôt uôn uông ươi ươu ươc ươt ươm ươp ươn ương oa oe oan oăn oat oăt oai uê uy uân uât uyên uyêt').split(' ');
  // Trang Vở luyện viết 1 của từng bài. Từ tr. 89 vở không in chữ chấm mờ: nét lấy từ chữ mẫu.
  const PAGE: Record<number, number> = { 31: 37, 32: 38, 33: 39, 34: 41, 36: 43, 37: 44, 38: 45, 39: 46, 41: 48, 42: 49, 43: 50, 44: 51, 46: 53, 47: 54, 48: 55, 49: 56, 51: 58, 52: 59, 53: 60, 54: 61, 56: 63, 57: 65, 58: 66, 59: 67, 61: 69, 62: 71, 63: 73, 64: 75, 66: 78, 67: 80, 68: 82, 69: 84, 71: 89, 72: 90, 73: 92, 74: 94, 76: 96, 77: 98, 78: 100, 79: 102 };
  // Số nét = tổng số nét chữ mẫu của từng chữ (a 2, o 1, e 1, i 2 + chấm, u 3, ư 3 + râu, y 3, n 2, m 3, c 1, t 3, p 3, h 2, g 2) + dấu phụ
  // (mũ 2, trăng 1, râu 1). o → c (oc, ôc): thêm 1 nét nối — vở có chấm to ở điểm khép o, ở điểm nối trên thân c và ở
  // điểm đặt bút riêng của c (trên-phải), nên nét nối dừng ở điểm nối rồi c đặt bút lại.
  const NET: Record<string, number> = {};
  // o → a (oa, oan…): thêm 1 nét nối như oc. o → e (oe): nét nối đi liền vào vòng khuyết e nên không thêm.
  // nh, ch (anh … ich): móc hai đầu n / c và khuyết trên của h là MỘT nét như chữ mẫu nh (tr. 24), ch (tr. 20) → bớt 1.
  const LETTER: Record<string, number> = { a: 2, ă: 3, â: 4, o: 1, ô: 3, ơ: 2, e: 1, ê: 3, i: 3, u: 3, ư: 4, y: 3, n: 2, m: 3, c: 1, t: 3, p: 3, h: 2, g: 2 };
  for (const v of NHOM1) NET[v] = Array.from(v).reduce((n, c) => n + LETTER[c], 0) + (/[oôơ]c$/.test(v) || /^oa|^oă/.test(v) ? 1 : 0) - (/[nc]h$/.test(v) ? 1 : 0);

  it('tab Vần có đúng 112 vần (nhóm 1–2, bài 46–79), theo thứ tự bài; tab Chữ không lẫn vần', () => {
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
        expect(src.nguon).toBe(`Vở luyện viết 1 (KNTT) tập 1, tr. ${PAGE[bai!]} (vần ${l.char}, Bài ${bai}${bai! >= 71 ? ', chữ mẫu' : ''})`);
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

      it('chữ gốc cao 2 li, ngồi trên đường kẻ 1 (±0,15 li; y, g có khuyết dưới 3 li; t cao 3 li; h cao 5 li; p sổ xuống 2 li dưới đường kẻ 1); dấu phụ ở trên', () => {
        const ys = l.strokes.filter((s) => s.kind === 'base').flatMap((s) => s.points.map((p) => p[1]));
        expect(Math.abs(Math.min(...ys) - (/[yg]/.test(l.char) ? -3 : l.char.endsWith('p') ? -2 : 0))).toBeLessThanOrEqual(0.15);
        expect(Math.abs(Math.max(...ys) - (l.char.endsWith('t') ? 3 : l.char.endsWith('h') ? 5 : 2))).toBeLessThanOrEqual(0.15);
        for (const s of l.strokes.filter((s) => s.kind === 'mark')) for (const [, y] of s.points) expect(y).toBeGreaterThanOrEqual(1.5);
      });

      it('vần viết liền: nét cuối dừng bút ở đuôi bên phải, cao ~1 li (o: khép vòng ở điểm đặt bút trên-phải; c, e, ê: chấm dừng ~0,5 li; t: nét ngang viết sau cùng nên xét nét sổ móc)', () => {
        const last = l.strokes.filter((s) => s.kind === 'base').at(l.char.endsWith('t') ? -2 : -1)!.points;
        const end = last[last.length - 1];
        const xs = l.strokes.flatMap((s) => s.points.map((p) => p[0]));
        if (l.char.endsWith('o')) {
          expect(Math.hypot(end[0] - last[0][0], end[1] - last[0][1])).toBeLessThanOrEqual(0.05);
          expect(Math.abs(end[1] - 1.72)).toBeLessThanOrEqual(0.1);
          expect(Math.max(...xs) - end[0]).toBeLessThanOrEqual(0.3);
          return;
        }
        expect(end[0]).toBeCloseTo(Math.max(...xs), 1);
        expect(Math.abs(end[1] - (/[ceê]$/.test(l.char) ? 0.52 : 1))).toBeLessThanOrEqual(0.1);
      });

      it('nằm trong bảng tô và tô theo đúng nét thì xong bài', () => {
        const w = boardWidth(l.strokes.map((s) => s.points));
        BOARD_STROKES.get(l.id)!.flat().forEach(([x, y]) => expect(x >= 9 && x <= w - 9 && y >= 0 && y <= BOARD).toBe(true));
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
    for (const id of ['van-own', 'van-owm', 'van-owi', 'van-uwi', 'van-uwu', 'van-uwc', 'van-owt', 'van-uwt', 'van-owp',
      'van-uwowi', 'van-uwowu', 'van-uwowc', 'van-uwowt', 'van-uwowm', 'van-uwowp', 'van-uwown', 'van-uwowng']) {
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

  // Bài 47 (tr. 54): chữ c như chữ mẫu c (tr. 9) — đặt bút ở chấm to trên-phải, cong trái qua đỉnh, dừng ở chấm dưới-phải.
  it('c trong vần (ac ăc âc oc ôc uc ưc): một nét cong trái, đặt bút trên-phải, qua đỉnh sang trái rồi xuống, dừng dưới-phải', () => {
    for (const id of ['van-ac', 'van-awc', 'van-aac', 'van-oc', 'van-ooc', 'van-uc', 'van-uwc']) {
      const c = byId(id).strokes.filter((x) => x.kind === 'base').at(-1)!.points;
      const xs = c.map((p) => p[0]);
      const [s, e] = [c[0], c.at(-1)!];
      expect(Math.abs(s[1] - 1.75), id).toBeLessThanOrEqual(0.1);
      expect(s[0] - Math.min(...xs), id).toBeGreaterThan(1.1); // đặt bút bên phải thân c
      const top = c.reduce((m, p) => (p[1] > m[1] ? p : m));
      const left = c.reduce((m, p) => (p[0] < m[0] ? p : m));
      expect(c.indexOf(top), id).toBeLessThan(c.indexOf(left)); // qua đỉnh trước rồi mới tới bên trái
      expect(top[1], id).toBeGreaterThan(1.9);
      expect(Math.abs(left[1] - 1), id).toBeLessThanOrEqual(0.25);
      expect(e[0], id).toBeGreaterThan(left[0] + 1.2);
    }
  });

  it('o → c (oc, ôc): nét nối đặt bút ở điểm khép vòng o, vòng nhỏ, dừng trên thân c (chấm to điểm nối)', () => {
    for (const id of ['van-oc', 'van-ooc']) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base).toHaveLength(3);
      const [o, noi, c] = base.map((x) => x.points);
      expect(Math.hypot(noi[0][0] - o[0][0], noi[0][1] - o[0][1]), id).toBeLessThanOrEqual(0.05);
      const e = noi.at(-1)!;
      expect(Math.min(...c.map((p) => Math.hypot(p[0] - e[0], p[1] - e[1]))), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(e[1] - 1.56), id).toBeLessThanOrEqual(0.1);
      expect(Math.min(...noi.map((p) => p[1])), id).toBeLessThan(1.45); // vòng nhỏ đi xuống dưới điểm khép
    }
  });

  it('ac ăc âc, uc ưc: nét móc cuối của a / u dừng ở chấm nối trên thân c (~1 li), c đặt bút lại ở trên-phải', () => {
    for (const id of ['van-ac', 'van-awc', 'van-aac', 'van-uc', 'van-uwc']) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      const [u3, c] = base.slice(-2).map((x) => x.points);
      const e = u3.at(-1)!;
      expect(Math.abs(e[1] - 1), id).toBeLessThanOrEqual(0.1);
      expect(Math.min(...c.map((p) => Math.hypot(p[0] - e[0], p[1] - e[1]))), id).toBeLessThanOrEqual(0.05);
    }
  });

  // Bài 48 (tr. 55): t như chữ mẫu t (tr. 28) — 1 hất lên tới 2 li, 2 nét sổ từ 3 li xuống rồi móc ngược, 3 nét ngang
  // trái → phải ở 2 li. Chữ chấm mờ at có chấm to ở điểm nối (5; 1) = đầu nét hất t, và ở cuối nét móc t (1 li).
  // Bài 51 (tr. 58): et, êt như en (e dừng ở đuôi, t đặt bút hất ở chấm nối 1 li); it như in (móc i dừng ở chấm nối).
  // Bài 52 (tr. 59): ut, ưt như un (móc cuối của u dừng ở chấm nối).
  it('t trong vần (at ăt ât et êt it ut ưt): hất từ chấm nối 1 li lên 2 li, sổ từ 3 li xuống rồi móc dừng ~1 li, ngang trái → phải ở 2 li', () => {
    for (const id of ['van-at', 'van-awt', 'van-aat', 'van-et', 'van-eet', 'van-it', 'van-ut', 'van-uwt']) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      const [moc, hat, so, ngang] = base.slice(-4).map((x) => x.points);
      const [h0, h1] = [hat[0], hat.at(-1)!];
      expect(Math.abs(h0[1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(h1[1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(h1[0] - h0[0], id).toBeCloseTo(0.5, 1);
      // a dừng ở cuối nét móc, hất của t đặt bút ở chấm nối ngay đó
      expect(Math.hypot(moc.at(-1)![0] - h0[0], moc.at(-1)![1] - h0[1]), id).toBeLessThanOrEqual(0.25);
      expect(Math.abs(so[0][1] - 3), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(so[0][0] - h1[0]), id).toBeLessThanOrEqual(0.05);
      expect(Math.min(...so.map((p) => p[1])), id).toBeLessThan(0.15);
      expect(Math.abs(so.at(-1)![1] - 1), id).toBeLessThanOrEqual(0.1);
      expect(so.at(-1)![0] - so[0][0], id).toBeCloseTo(1, 1);
      for (const p of ngang) expect(Math.abs(p[1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(ngang.at(-1)![0] - ngang[0][0], id).toBeCloseTo(1, 1);
      expect(ngang[0][0], id).toBeLessThan(so[0][0]);
      expect(ngang.at(-1)![0], id).toBeGreaterThan(so[0][0]);
    }
  });

  // Bài 49 (tr. 56): như oi — nét hất của t đặt bút ở điểm khép vòng o (chấm to), vòng nhỏ xuống dưới rồi lên tới chấm to
  // giao điểm 2 li của t; sau đó sổ móc, ngang như chữ mẫu t (tr. 28).
  it('o → t (ot ôt ơt): hất t đặt bút ở điểm khép vòng o, vòng nhỏ, lên tới 2 li ở nét sổ; sổ từ 3 li, móc dừng ~1 li; ngang ở 2 li', () => {
    for (const id of ['van-ot', 'van-oot', 'van-owt']) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base, id).toHaveLength(4);
      const [o, hat, so, ngang] = base.map((x) => x.points);
      expect(Math.hypot(hat[0][0] - o[0][0], hat[0][1] - o[0][1]), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(hat[0][1] - 1.72), id).toBeLessThanOrEqual(0.05);
      expect(Math.min(...hat.map((p) => p[1])), id).toBeLessThan(1.5); // vòng nhỏ đi xuống dưới điểm khép
      const h1 = hat.at(-1)!;
      expect(Math.abs(h1[1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(so[0][0] - h1[0]), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(so[0][1] - 3), id).toBeLessThanOrEqual(0.05);
      expect(Math.min(...so.map((p) => p[1])), id).toBeLessThan(0.15);
      expect(Math.abs(so.at(-1)![1] - 1), id).toBeLessThanOrEqual(0.1);
      for (const p of ngang) expect(Math.abs(p[1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(ngang[0][0], id).toBeLessThan(so[0][0]);
      expect(ngang.at(-1)![0], id).toBeGreaterThan(so[0][0]);
    }
  });

  // Bài 53 (tr. 60): p như chữ mẫu p (phần p của "ph", tr. 32) — 1 hất lên tới 2 li, 2 sổ thẳng từ 2 li xuống 2 li dưới
  // đường kẻ 1, 3 móc hai đầu đặt bút trên nét sổ (1 li), lên đỉnh 2 li rồi xuống, móc dừng ~1 li. Chữ chấm mờ ap có
  // chấm to ở điểm nối (5; 1) = đầu nét hất p (như at: a đủ móc ngược, chữ sau đặt bút ở chấm nối) và ở cuối móc p.
  it('p trong vần (ap ăp âp): hất từ chấm nối 1 li lên 2 li, sổ thẳng 2 li → −2 li, móc hai đầu từ nét sổ (1 li) lên 2 li, dừng ~1 li bên phải', () => {
    for (const id of ['van-ap', 'van-awp', 'van-aap']) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base, id).toHaveLength(5);
      const [, moc, hat, so, hai] = base.map((x) => x.points);
      const [h0, h1] = [hat[0], hat.at(-1)!];
      expect(Math.abs(h0[1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(h1[1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(h1[0] - h0[0], id).toBeCloseTo(0.5, 1);
      expect(Math.hypot(moc.at(-1)![0] - h0[0], moc.at(-1)![1] - h0[1]), id).toBeLessThanOrEqual(0.25);
      expect(Math.hypot(so[0][0] - h1[0], so[0][1] - h1[1]), id).toBeLessThanOrEqual(0.05);
      for (const p of so) expect(Math.abs(p[0] - so[0][0]), id).toBeLessThanOrEqual(0.02); // sổ thẳng
      expect(Math.abs(so.at(-1)![1] + 2), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(hai[0][0] - so[0][0]), id).toBeLessThanOrEqual(0.1); // đặt bút trên nét sổ
      expect(Math.abs(hai[0][1] - 1), id).toBeLessThanOrEqual(0.05);
      const top = hai.reduce((m, p) => (p[1] > m[1] ? p : m));
      expect(top[1], id).toBeGreaterThan(1.9);
      expect(Math.min(...hai.map((p) => p[1])), id).toBeLessThan(0.15);
      expect(Math.abs(hai.at(-1)![1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(hai.at(-1)![0] - so[0][0], id).toBeCloseTo(2.5, 1);
    }
  });

  // Bài 54 (tr. 61): như ot — chấm to ở điểm khép o, ở đầu nét sổ p (2 li), ở cuối móc p; không có hất p riêng: nét hất
  // p đặt bút ở điểm khép vòng o, vòng nhỏ xuống rồi lên tới đầu nét sổ; sau đó sổ, móc hai đầu như p của ap (Bài 53).
  it('o → p (op ôp ơp): hất p đặt bút ở điểm khép vòng o, vòng nhỏ, lên tới 2 li ở nét sổ; sổ thẳng tới −2 li; móc hai đầu từ nét sổ', () => {
    for (const id of ['van-op', 'van-oop', 'van-owp']) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base, id).toHaveLength(4);
      const [o, hat, so, hai] = base.map((x) => x.points);
      expect(Math.hypot(hat[0][0] - o[0][0], hat[0][1] - o[0][1]), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(hat[0][1] - 1.72), id).toBeLessThanOrEqual(0.05);
      expect(Math.min(...hat.map((p) => p[1])), id).toBeLessThan(1.5); // vòng nhỏ đi xuống dưới điểm khép
      const h1 = hat.at(-1)!;
      expect(Math.abs(h1[1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(Math.hypot(so[0][0] - h1[0], so[0][1] - h1[1]), id).toBeLessThanOrEqual(0.05);
      for (const p of so) expect(Math.abs(p[0] - so[0][0]), id).toBeLessThanOrEqual(0.02);
      expect(Math.abs(so.at(-1)![1] + 2), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(hai[0][0] - so[0][0]), id).toBeLessThanOrEqual(0.1);
      expect(Math.abs(hai[0][1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(Math.max(...hai.map((p) => p[1])), id).toBeGreaterThan(1.9);
      expect(Math.min(...hai.map((p) => p[1])), id).toBeLessThan(0.15);
      expect(Math.abs(hai.at(-1)![1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(hai.at(-1)![0] - so[0][0], id).toBeCloseTo(2.5, 1);
    }
  });

  // Bài 56 (tr. 63): như et, êt, it, ut (Bài 51–52) — chữ trước dừng ở đuôi, p đặt bút hất ở chấm to điểm nối 1 li; sổ, móc
  // hai đầu như p của ap (Bài 53). ep 4 nét, êp 6, ip 6 (gồm chấm i), up 6.
  it('p sau e, ê, i, u (ep êp ip up): hất từ chấm nối 1 li lên 2 li, sổ thẳng 2 li → −2 li, móc hai đầu từ nét sổ (1 li), dừng ~1 li bên phải', () => {
    for (const [id, n] of [['van-ep', 4], ['van-eep', 4], ['van-ip', 5], ['van-up', 6]] as const) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base, id).toHaveLength(n);
      const [truoc, hat, so, hai] = base.slice(-4).map((x) => x.points);
      const [h0, h1] = [hat[0], hat.at(-1)!];
      expect(Math.abs(h0[1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(h1[1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(h1[0] - h0[0], id).toBeCloseTo(0.5, 1);
      expect(Math.hypot(truoc.at(-1)![0] - h0[0], truoc.at(-1)![1] - h0[1]), id).toBeLessThanOrEqual(0.25);
      expect(Math.hypot(so[0][0] - h1[0], so[0][1] - h1[1]), id).toBeLessThanOrEqual(0.05);
      for (const p of so) expect(Math.abs(p[0] - so[0][0]), id).toBeLessThanOrEqual(0.02);
      expect(Math.abs(so.at(-1)![1] + 2), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(hai[0][0] - so[0][0]), id).toBeLessThanOrEqual(0.1);
      expect(Math.abs(hai[0][1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(Math.max(...hai.map((p) => p[1])), id).toBeGreaterThan(1.9);
      expect(Math.min(...hai.map((p) => p[1])), id).toBeLessThan(0.15);
      expect(Math.abs(hai.at(-1)![1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(hai.at(-1)![0] - so[0][0], id).toBeCloseTo(2.5, 1);
    }
  });

  // Bài 57 (tr. 65): an, ên, in + h; nh như chữ mẫu nh (tr. 24): móc hai đầu n đi liền lên khuyết h (chấm to cuối móc n
  // (8,52; 1) chỉ là điểm đi qua). Khuyết h như chữ mẫu h (tr. 18): hất lên 5 li, vòng trái, sổ thẳng xuống đường kẻ 1;
  // móc hai đầu đặt bút trên nét khuyết (1 li).
  // Bài 58 (tr. 66): KHÔNG có chấm to. a, i dừng ở chỗ chạm thân c (~1 li) như ac (Bài 46); c + khuyết h một nét rồi móc hai
  // đầu, như chữ mẫu ch (tr. 20); e dừng ở đuôi chạm thân c. anh 5 nét, ênh 6, inh 6, ach 4, êch 5, ich 5.
  const khuyetH = (id: string, dat: number[]) => {
    const base = byId(id).strokes.filter((x) => x.kind === 'base');
    const [kh, hai] = base.slice(-2).map((x) => x.points);
    const top = Math.max(...kh.map((p) => p[1]));
    expect(Math.abs(top - 5), id).toBeLessThanOrEqual(0.1);
    const so = kh.slice(kh.findIndex((p) => p[1] === top));
    const stem = so.at(-1)!;
    expect(Math.abs(stem[1]), id).toBeLessThanOrEqual(0.05);
    for (const p of so.filter((p) => p[1] < 3.7)) expect(Math.abs(p[0] - stem[0]), id).toBeLessThanOrEqual(0.02); // sổ thẳng
    expect(Math.hypot(kh[0][0] - dat[0], kh[0][1] - dat[1]), `${id} đặt bút`).toBeLessThanOrEqual(0.05);
    expect(Math.abs(hai[0][0] - stem[0]), id).toBeLessThanOrEqual(0.1);
    expect(Math.abs(hai[0][1] - 1), id).toBeLessThanOrEqual(0.05);
    expect(Math.max(...hai.map((p) => p[1])), id).toBeGreaterThan(1.9);
    expect(Math.min(...hai.map((p) => p[1])), id).toBeLessThan(0.15);
    expect(Math.abs(hai.at(-1)![1] - 1), id).toBeLessThanOrEqual(0.05);
    expect(hai.at(-1)![0] - stem[0], id).toBeCloseTo(2.5, 1);
  };

  it('anh ênh inh: móc hai đầu n đi liền lên khuyết h (một nét, như nh tr. 24), khuyết 5 li, móc hai đầu h dừng 1 li', () => {
    for (const [id, n] of [['van-anh', 5], ['van-eenh', 4], ['van-inh', 5]] as const) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base, id).toHaveLength(n);
      const xuoi = base.at(-3)!.points, kh = base.at(-2)!.points; // móc xuôi n; móc hai đầu n + khuyết h
      khuyetH(id, kh[0]);
      expect(Math.abs(kh[0][0] - xuoi.at(-1)![0]), `${id}: móc n đặt bút trên nét móc xuôi`).toBeLessThanOrEqual(0.2);
      expect(Math.abs(kh[0][1] - 1.17), id).toBeLessThanOrEqual(0.05);
      const top = kh.findIndex((p) => p[1] === Math.max(...kh.map((q) => q[1])));
      const len = kh.slice(0, top);
      expect(Math.max(...len.slice(0, len.findIndex((p) => p[1] < 0.15)).map((p) => p[1])), id).toBeGreaterThan(1.9); // vòng móc n
      const stem = kh.at(-1)![0]; // đi qua chấm to cuối móc n (8,52; 1) = 0,48 li trái nét sổ h
      expect(len.some((p) => Math.hypot(p[0] - (stem - 0.48), p[1] - 1) <= 0.05), `${id}: qua chấm to cuối móc n`).toBe(true);
    }
  });

  it('ach êch ich: c đặt bút trên-phải (1,75 li), vòng trái qua chỗ chạm chữ trước rồi lên khuyết h một nét (như ch tr. 20)', () => {
    const chu = vlv.chu as Record<string, { net: { nhap?: string }[] }>;
    for (const [id, n] of [['van-ach', 4], ['van-eech', 3], ['van-ich', 4]] as const) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base, id).toHaveLength(n);
      const ch = base.at(-2)!.points, truoc = base.at(-3)!.points;
      expect(Math.abs(ch[0][1] - 1.75), id).toBeLessThanOrEqual(0.05);
      const trai = Math.min(...ch.filter((p) => p[1] < 2.1).map((p) => p[0])); // mép trái thân c
      expect(ch[0][0] - trai, id).toBeCloseTo(1.23, 1);
      expect(Math.abs(truoc.at(-1)![0] - trai), `${id}: chữ trước dừng chạm thân c`).toBeLessThanOrEqual(0.15);
      expect(Math.abs(truoc.at(-1)![1] - 0.95), id).toBeLessThanOrEqual(0.15);
      khuyetH(id, ch[0]);
      expect(chu[id].net.every((x) => /tr\. 66 không có chấm to/.test(x.nhap!)), id).toBe(true);
    }
  });

  // Bài 59 (tr. 67): an, ăn, ân + g, KHÔNG có chấm to. Như ng (tr. 25, đánh số): móc hai đầu n dừng ở chỗ chạm cong g (1 li,
  // đầu chuỗi chấm của vở), g như chữ mẫu g (tr. 23): 1 cong kín đặt bút trên-phải, 2 khuyết dưới từ 2 li xuống −3 li rồi
  // lên dừng 1 li. ang 6 nét, ăng 7, âng 8.
  it('ang ăng âng: n dừng chạm cong g (1 li); g = cong kín (đặt bút ~1,85 li, khép vòng) + khuyết dưới 2 li → −3 li → 1 li', () => {
    const chu = vlv.chu as Record<string, { net: { nhap?: string }[] }>;
    for (const id of ['van-ang', 'van-awng', 'van-aang']) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base, id).toHaveLength(6);
      const [moc, cong, kh] = base.slice(-3).map((x) => x.points);
      const trai = Math.min(...cong.map((p) => p[0]));
      expect(Math.hypot(moc.at(-1)![0] - trai, moc.at(-1)![1] - 1), `${id}: n dừng chạm cong g`).toBeLessThanOrEqual(0.05);
      expect(Math.abs(cong[0][1] - 1.85), id).toBeLessThanOrEqual(0.05);
      expect(Math.hypot(cong.at(-1)![0] - cong[0][0], cong.at(-1)![1] - cong[0][1]), `${id}: khép vòng`).toBeLessThanOrEqual(0.05);
      expect(cong[1][0], `${id}: cong đi sang trái`).toBeLessThan(cong[0][0]);
      expect(Math.max(...cong.map((p) => p[0])) - trai, id).toBeCloseTo(1.5, 1);
      const stem = kh[0][0];
      expect(Math.abs(kh[0][1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(stem - trai, id).toBeCloseTo(1.5, 1);
      for (const p of kh.filter((p) => p[1] >= -1.5 && p[0] >= stem - 0.1 && kh.indexOf(p) < kh.findIndex((q) => q[1] < -2.9)))
        expect(Math.abs(p[0] - stem), id).toBeLessThanOrEqual(0.03); // sổ thẳng
      expect(Math.abs(Math.min(...kh.map((p) => p[1])) + 3), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(kh.at(-1)![1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(kh.at(-1)![0] - stem, id).toBeCloseTo(0.5, 1);
      expect(chu[id].net.filter((x) => !/dấu trăng/.test(x.nhap!)).every((x) => /tr\. 67 không có chấm to/.test(x.nhap!)), id).toBe(true); // trăng: nháp riêng
    }
  });

  // Bài 61 (tr. 69): on, ôn, un, ưn + g, KHÔNG có chấm to. n như on, ôn (đặt bút ở điểm khép vòng o), un, ưn (Bài 32–33);
  // móc hai đầu n dừng ở đầu chuỗi chấm sát cong g (như ng tr. 25); g như ang (Bài 59). ong 5 nét, ông 7, ung 7, ưng 8.
  it('ong ông ung ưng: n như on, ôn, un, ưn; móc n dừng sát cong g (~1 li); g = cong kín + khuyết dưới như ang', () => {
    const chu = vlv.chu as Record<string, { net: { nhap?: string }[] }>;
    for (const [id, n] of [['van-ong', 5], ['van-oong', 5], ['van-ung', 7], ['van-uwng', 7]] as const) {
      const base = byId(id).strokes.filter((x) => x.kind === 'base');
      expect(base, id).toHaveLength(n);
      const [xuoi, moc, cong, kh] = base.slice(-4).map((x) => x.points);
      if (id.startsWith('van-o')) {
        const o = base[0].points;
        expect(Math.hypot(xuoi[0][0] - o[0][0], xuoi[0][1] - o[0][1]), `${id}: n đặt bút ở điểm khép vòng o`).toBeLessThanOrEqual(0.05);
      }
      const trai = Math.min(...cong.map((p) => p[0]));
      const e = moc.at(-1)!;
      expect(Math.abs(e[1] - 1), `${id}: móc n dừng ~1 li`).toBeLessThanOrEqual(0.2);
      expect(Math.hypot(e[0] - trai, e[1] - 1), `${id}: móc n dừng sát cong g`).toBeLessThanOrEqual(0.2);
      expect(Math.abs(cong[0][1] - 1.85), id).toBeLessThanOrEqual(0.05);
      expect(Math.hypot(cong.at(-1)![0] - cong[0][0], cong.at(-1)![1] - cong[0][1]), `${id}: khép vòng`).toBeLessThanOrEqual(0.05);
      expect(cong[1][0], `${id}: cong đi sang trái`).toBeLessThan(cong[0][0]);
      const stem = kh[0][0];
      expect(Math.abs(kh[0][1] - 2), id).toBeLessThanOrEqual(0.05);
      expect(stem - trai, id).toBeCloseTo(1.5, 1);
      expect(Math.abs(Math.min(...kh.map((p) => p[1])) + 3), id).toBeLessThanOrEqual(0.05);
      expect(Math.abs(kh.at(-1)![1] - 1), id).toBeLessThanOrEqual(0.05);
      expect(kh.at(-1)![0] - stem, id).toBeCloseTo(0.5, 1);
      expect(chu[id].net.filter((x) => !/dấu trăng/.test(x.nhap!)).every((x) => /tr\. 69 không có chấm to/.test(x.nhap!)), id).toBe(true);
    }
  });

  // Bài 62–64 (tr. 71, 73, 75): vở in chấm to ở đầu vòng khuyết e (iêc, iên, iêp, yên) → ê đặt bút đúng chỗ móc i / khuyết y dừng.
  it('iê, yê: ê đặt bút ở chỗ móc i / khuyết y dừng (~0,33 li), vòng lên phải rồi sang trái; chấm i viết trước mũ ê', () => {
    const chu = vlv.chu as Record<string, { net: { nhap?: string }[] }>;
    const ids = ['ieec', 'ieen', 'ieep', 'ieeng', 'ieem', 'yeen', 'ieet', 'ieeu', 'yeeu'];
    for (const k of ids) {
      const id = `van-${k}`, y = k.startsWith('y');
      const base = byId(id).strokes.filter((s) => s.kind === 'base').map((s) => s.points);
      const truoc = base[y ? 2 : 1], e = base[y ? 3 : 2];
      expect(truoc.at(-1), id).toEqual(e[0]);
      expect(Math.abs(e[0][1] - 0.33), id).toBeLessThanOrEqual(0.02);
      const dinh = e.findIndex((p) => p[1] === Math.max(...e.map((q) => q[1])));
      const phai = e.findIndex((p) => p[0] === Math.max(...e.slice(0, dinh + 1).map((q) => q[0])));
      expect(phai > 0 && phai < dinh, `${id}: lên bên phải trước, tới đỉnh sau`).toBe(true);
      expect(Math.min(...e.slice(dinh).map((p) => p[0])), `${id}: từ đỉnh vòng sang trái`).toBeLessThanOrEqual(e[0][0]);
      expect(Math.min(...e.slice(dinh).map((p) => p[1])), `${id}: chạm đường kẻ 1`).toBeLessThanOrEqual(0.1);
      expect(e.at(-1)![1], `${id}: đuôi e dừng ~1 li`).toBeGreaterThanOrEqual(0.8);
      if (y) expect(Math.min(...truoc.map((p) => p[1])), `${id}: khuyết dưới 3 li`).toBeLessThanOrEqual(-2.9);
      const m = byId(id).strokes.filter((s) => s.kind === 'mark').map((s) => s.points);
      expect(m, id).toHaveLength(y ? 2 : 3);
      for (let i = 1; i < m.length; i++) expect(m[i][0][0], `${id}: dấu phụ trái → phải`).toBeGreaterThan(m[i - 1][0][0]);
      if (['ieeng', 'ieem', 'ieet', 'ieeu', 'yeeu'].includes(k)) expect(chu[id].net.every((n) => /không có chấm to/.test(n.nhap!)), id).toBe(true);
    }
    // iêc: đuôi e đi tới chấm nối trên thân c (1 li), c đặt bút lại ở trên-phải.
    const c = byId('van-ieec').strokes.filter((s) => s.kind === 'base').map((s) => s.points);
    const noi = c[2].at(-1)!;
    expect(Math.abs(noi[1] - 1)).toBeLessThanOrEqual(0.05);
    expect(Math.min(...c[3].map((p) => Math.hypot(p[0] - noi[0], p[1] - noi[1])))).toBeLessThanOrEqual(0.2);
    expect(c[3][0][1]).toBeGreaterThanOrEqual(1.7);
  });

  // Bài 66–73: uô, ươ viết như u rồi ô/ơ; chữ sau đặt bút ở điểm khép vòng o. Bài 71 trở đi vở chỉ có chữ mẫu.
  it('uô, ươ: móc cuối u dừng chạm thân o (~1 li); chữ sau đặt bút ở điểm khép vòng o; ươ: râu ư rồi râu ơ, trước chấm i', () => {
    const chu = vlv.chu as Record<string, { net: { nhap?: string }[] }>;
    const ls = VAN_LESSONS.filter((l) => /^(uô|ươ)/.test(l.char));
    expect(ls).toHaveLength(14);
    for (const l of ls) {
      const base = l.strokes.filter((s) => s.kind === 'base').map((s) => s.points), m = l.strokes.filter((s) => s.kind === 'mark').map((s) => s.points);
      const [, , u3, o, sau] = base, trai = Math.min(...o.map((p) => p[0]));
      // hồi quy (vi-chuan-reviewer 2026-12-22): vòng o từng rẽ sang chấm đuôi u rồi quay lại — mép trái phải trùng đáy + 0,75 li, không điểm lặp
      const day = o.reduce((a, p) => (p[1] < a[1] ? p : a));
      expect(day[0] - trai, `${l.char}: vòng o không lấn sang u`).toBeLessThanOrEqual(0.78);
      for (let i = 1; i < o.length; i++) expect(Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]), `${l.char}: điểm lặp ${i}`).toBeGreaterThan(0.02);
      if (/[mng]$/.test(l.char)) expect(Math.min(...sau.slice(0, 4).map((p) => p[0])), `${l.char}: vòng nhỏ lùi sang trái điểm khép`).toBeLessThanOrEqual(sau[0][0] - 0.02);
      expect(Math.hypot(u3.at(-1)![0] - trai, u3.at(-1)![1] - 1), `${l.char}: u chạm o`).toBeLessThanOrEqual(0.1);
      expect(Math.hypot(sau[0][0] - o[0][0], sau[0][1] - o[0][1]), `${l.char}: đặt bút ở điểm khép`).toBeLessThanOrEqual(0.1);
      for (let i = 1; i < m.length; i++) expect(m[i][0][0], `${l.char}: dấu phụ trái → phải`).toBeGreaterThan(m[i - 1][0][0]);
      expect(chu[l.id].net.every((n) => (Number(/\d+/.exec(l.upper)![0]) >= 71 ? /CHỮ MẪU/ : /không có chấm to/).test(n.nhap!)), l.char).toBe(true);
    }
  });

  it('oa…, oe: sau vòng o là nét nối từ điểm khép; oa… nối tới thân a rồi a đặt bút lại; oe đi liền vào vòng khuyết e', () => {
    for (const l of VAN_LESSONS.filter((x) => /^o[aăe]/.test(x.char))) {
      const [o, noi, a] = l.strokes.filter((s) => s.kind === 'base').map((s) => s.points);
      expect(Math.hypot(noi[0][0] - o[0][0], noi[0][1] - o[0][1]), l.char).toBeLessThanOrEqual(0.05);
      if (l.char === 'oe') { expect(noi.at(-1)![0]).toBeCloseTo(Math.max(...noi.map((p) => p[0])), 1); continue; }
      expect(Math.min(...a.map((p) => Math.hypot(p[0] - noi.at(-1)![0], p[1] - noi.at(-1)![1]))), `${l.char}: nối chạm thân a`).toBeLessThanOrEqual(0.1);
      expect(a[0][0] - Math.min(...a.map((p) => p[0])), `${l.char}: a đặt bút trên-phải`).toBeGreaterThan(1);
    }
  });

  it('uê, uyên, uyêt: ê đặt bút đúng chỗ nét trước dừng (~0,33 li); khuyết dưới y xuống 3 li; các nét u → y nối nhau', () => {
    for (const [id, k] of [['van-uee', 3], ['van-uyeen', 6], ['van-uyeet', 6]] as const) {
      const base = byId(id).strokes.filter((s) => s.kind === 'base').map((s) => s.points);
      expect(Math.hypot(base[k][0][0] - base[k - 1].at(-1)![0], base[k][0][1] - base[k - 1].at(-1)![1]), id).toBeLessThanOrEqual(0.03);
      expect(Math.abs(base[k][0][1] - 0.32), id).toBeLessThanOrEqual(0.03);
    }
    for (const id of ['van-uy', 'van-uyeen', 'van-uyeet']) {
      const base = byId(id).strokes.filter((s) => s.kind === 'base').map((s) => s.points);
      expect(Math.min(...base[5].map((p) => p[1])), id).toBeLessThanOrEqual(-2.9);
      for (const k of [1, 3, 4, 5]) expect(Math.hypot(base[k][0][0] - base[k - 1].at(-1)![0], base[k][0][1] - base[k - 1].at(-1)![1]), `${id} nét ${k + 1}`).toBeLessThanOrEqual(0.05);
    }
  });

  it('bảng tô rộng thêm cho vần dài (uông, ương, uyên), vần khác giữ 400', () => {
    const rong = VAN_LESSONS.filter((l) => boardWidth(l.strokes.map((s) => s.points)) > BOARD).map((l) => l.char);
    expect(rong).toEqual(expect.arrayContaining(['uông', 'ương', 'uyên']));
    for (const l of VAN_LESSONS.filter((x) => !rong.includes(x.char))) expect(boardWidth(l.strokes.map((s) => s.points))).toBe(BOARD);
  });

  it('ôc, ưc: hàng vần không có chữ chấm mờ — lấy trong "cốc", "mực" cùng trang, nét nháp ghi rõ', () => {
    const chu = vlv.chu as Record<string, { net: { nhap?: string }[] }>;
    expect(chu['van-ooc'].net.every((n) => /cốc/.test(n.nhap!))).toBe(true);
    expect(chu['van-uwc'].net.every((n) => /mực/.test(n.nhap!))).toBe(true);
  });

  // vi-chuan-reviewer 2026-12-07: nét o của ôc từng đi lố một chấm rồi quay về ở cuối (bắt điểm trên chữ "cốc").
  it('hồi quy: không nét vần nào quay ngược hướng (góc giữa hai đoạn liền nhau < 150°)', () => {
    for (const l of VAN_LESSONS) {
      for (const [k, s] of l.strokes.entries()) {
        const p = s.points;
        for (let i = 1; i + 1 < p.length; i++) {
          const [ux, uy, vx, vy] = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]];
          const [lu, lv] = [Math.hypot(ux, uy), Math.hypot(vx, vy)];
          if (lu < 1e-6 || lv < 1e-6) continue;
          expect((ux * vx + uy * vy) / (lu * lv), `${l.char} nét ${k + 1}, điểm ${i}`).toBeGreaterThan(Math.cos((150 * Math.PI) / 180));
        }
      }
    }
  });

  it('mindmap.json: danh sách từ vần ghi nguồn; Minh duyệt cho hiện trên web (2026-12-05; bài 46–61 ngày 2026-12-14), vẫn ghi chưa đối chiếu SHS', () => {
    const MAP = (mindmap as unknown as { van: Record<string, { nguon: string; daXacMinh: boolean; tu: string[] }> }).van;
    expect(Object.keys(MAP)).toEqual(VAN_LESSONS.map((l) => l.id));
    // Đối chiếu Vở luyện viết 2026-12-14: từ chữ chấm mờ của vở có trong bảng, nguồn ghi trang.
    expect(MAP['van-ung'].tu).toContain('bông súng');
    expect(MAP['van-ung'].nguon).toMatch(/"bông súng" \(Vở luyện viết tr\. 69\)/);
    for (const [id, tu, trang] of [['van-aat', 'bật lửa', 55], ['van-oc', 'hạt thóc', 57], ['van-ap', 'ngọn tháp', 62]] as const) {
      expect(MAP[id].tu, id).toContain(tu);
      expect(MAP[id].nguon, id).toContain(`"${tu}" (Vở luyện viết tr. ${trang}`);
    }
    // Bài 62–64: từ trong vở có trong bảng, nguồn ghi trang.
    for (const [id, tu, trang] of [['van-ieen', 'biển', 71], ['van-ieep', 'sò điệp', 71], ['van-ieen', 'kiến lửa', 72], ['van-ieeng', 'sầu riêng', 73],
      ['van-ieem', 'cá kiếm', 73], ['van-yeen', 'yến', 73], ['van-ieeng', 'củ riềng', 74], ['van-ieem', 'cái liềm', 74], ['van-ieet', 'nhiệt kế', 75],
      ['van-yeeu', 'yêu chiều', 75], ['van-ieeu', 'con diều', 76]] as const) {
      expect(MAP[id].tu, id).toContain(tu);
      expect(MAP[id].nguon, id).toContain(`"${tu}" (Vở luyện viết tr. ${trang}`);
    }
    // Bài 66–79: từ trong vở có trong bảng, nguồn ghi trang.
    for (const [id, tu, trang] of [['van-uooi', 'con suối', 78], ['van-uoom', 'cánh buồm', 79], ['van-uooc', 'ngọn đuốc', 80], ['van-uoon', 'cuộn chỉ', 82],
      ['van-uwowu', 'ốc bươu', 84], ['van-uwowt', 'lướt ván', 89], ['van-uwowp', 'giàn mướp', 91], ['van-uwown', 'khu vườn', 93], ['van-oe', 'chích choè', 94],
      ['van-oawn', 'tóc xoăn', 97], ['van-uy', 'tàu thuỷ', 99], ['van-uaat', 'võ thuật', 101]] as const) {
      expect(MAP[id].tu, id).toContain(tu);
      expect(MAP[id].nguon, id).toContain(`"${tu}" (Vở luyện viết tr. ${trang}`);
    }
    // "ếch" / "con ếch" cùng hình: chờ Minh đổi một từ (2026-12-14). Bài 62–79: bảng mới, chờ Minh duyệt (2026-12-22).
    const CHO_DUYET = ['van-eech', 'van-ieec', 'van-ieen', 'van-ieep', 'van-ieeng', 'van-ieem', 'van-yeen', 'van-ieet', 'van-ieeu', 'van-yeeu',
      ...VAN_LESSONS.filter((l) => Number(/\d+/.exec(l.upper)![0]) >= 66).map((l) => l.id)];
    for (const [id, e] of Object.entries(MAP)) {
      expect(e.nguon, id).toMatch(/chưa đối chiếu SHS/);
      if (CHO_DUYET.includes(id)) { expect(e.daXacMinh, id).toBe(false); continue; }
      expect(e.daXacMinh, id).toBe(true);
      expect(e.nguon, id).toMatch(/Minh duyệt cho hiện trên web/);
    }
  });
});
