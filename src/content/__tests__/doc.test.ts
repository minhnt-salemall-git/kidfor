// Bài đọc ôn vần Bài 31–79 (Minh yêu cầu 2026-12-22): đoạn ngắn chỉ gồm tiếng có vần bé đã học tới bài đó.
import { describe, expect, it } from 'vitest';
import { DOCS, VAN_NHOM } from '..';
import { cachBai, docParts, hocRoi, tiengLa } from '../../doc';
import { rhymeOf } from '../../mindmap';
import type { AudioMeta } from '../../dev/duyet';

const vanBai = (n: number) => VAN_NHOM.flatMap((g) => g.bai).find((b) => b.bai === n)?.van ?? [];
const metas = import.meta.glob('/public/audio/doc/meta.json', { import: 'default', eager: true })['/public/audio/doc/meta.json'] as AudioMeta[];
const files = Object.keys(import.meta.glob('/public/audio/doc/*.mp3', { query: '?url', eager: true }));

describe('tách vần, tiếng lạ', () => {
  it('rhymeOf bỏ âm đầu và dấu thanh, giữ dấu phụ', () => {
    const T: [string, string][] = [['Khướu', 'ươu'], ['quả', 'a'], ['quê', 'ê'], ['giàn', 'an'], ['gì', 'i'], ['yêu', 'yêu'], ['Huy', 'uy'],
      ['nghỉ', 'i'], ['thoắt', 'oăt'], ['chuyện', 'uyên'], ['ông', 'ông'], ['đường', 'ương']];
    for (const [s, v] of T) expect(rhymeOf(s), s).toBe(v);
  });
  it('tiengLa trả đúng tiếng có vần chưa học', () => {
    expect(tiengLa('Bé xem thuyền, hoa.', hocRoi(VAN_NHOM, 62))).toEqual(['thuyền', 'hoa']);
    expect(tiengLa('Bé xem thuyền, hoa.', hocRoi(VAN_NHOM, 79))).toEqual([]);
  });
  it('vần không có trong vở tập 1 (bai null) không bao giờ tính là đã học', () => {
    expect(hocRoi(VAN_NHOM, 99).has('oang')).toBe(false);
  });
  it('docParts: tô cả phần vần của bài, giữ nguyên chữ và dấu câu', () => {
    const p = docParts('Mẹ bảo: “Thuyền đấy!”', ['uyên']);
    expect(p.map((x) => x.text).join('')).toBe('Mẹ bảo: “Thuyền đấy!”');
    expect(p.filter((x) => x.hit).map((x) => x.text)).toEqual(['uyền']);
  });
});

describe('bài đọc (doc.json)', () => {
  it('mỗi bài vần 31–79 một đoạn, thêm đoạn ôn tập ở các bài 35, 40, … 75, theo thứ tự bài', () => {
    const co = VAN_NHOM.flatMap((g) => g.bai).filter((b) => b.bai !== null && b.bai >= 31 && b.bai <= 79).map((b) => b.bai!);
    expect(DOCS.map((d) => d.bai)).toEqual([...co, 35, 40, 45, 50, 55, 60, 65, 70, 75].sort((a, b) => a - b));
    expect(new Set(DOCS.map((d) => d.id)).size).toBe(DOCS.length);
  });

  for (const d of DOCS) {
    describe(`Bài ${d.bai} — ${d.ten}`, () => {
      const all = [d.ten, ...d.cau];
      it('NFC; 3–5 câu, mỗi câu ≤ 10 tiếng, viết hoa đầu câu, có dấu kết câu', () => {
        expect(d.cau.length).toBeGreaterThanOrEqual(3);
        expect(d.cau.length).toBeLessThanOrEqual(5);
        for (const c of all) { expect(c).toBe(c.normalize('NFC')); expect(c).not.toMatch(/\s{2}|^\s|\s$/); expect(c[0]).toBe(c[0].toUpperCase()); }
        for (const c of d.cau) { expect(c.split(' ').length, c).toBeLessThanOrEqual(10); expect(c).toMatch(/[.!?]”?$/); }
      });
      it('chỉ có tiếng mang vần đã học tới bài này', () => {
        for (const c of all) expect(tiengLa(c, hocRoi(VAN_NHOM, d.bai)), c).toEqual([]);
      });
      it('đoạn có đủ mọi vần của bài (ôn tập: mỗi bài được ôn có ít nhất một vần)', () => {
        const co = new Set(d.cau.flatMap((c) => c.split(' ')).map(rhymeOf));
        if (!d.onTap) { expect(d.van).toEqual(vanBai(d.bai)); for (const v of d.van) expect(co.has(v), v).toBe(true); return; }
        for (const n of cachBai(VAN_NHOM, d.onTap)) expect(vanBai(n).some((v) => co.has(v)), `Bài ${n}`).toBe(true);
        expect(d.van).toEqual(cachBai(VAN_NHOM, d.onTap).flatMap(vanBai));
      });
      it('mỗi câu và tên bài có file ghi âm, metadata đúng chữ, có nguồn; chưa duyệt thì không có tên người duyệt', () => {
        for (const [k, c] of all.entries()) {
          const f = `doc/${d.bai}-${k}.mp3`;
          expect(files).toContain(`/public/audio/${f}`);
          const m = metas.find((x) => x.file === f)!;
          expect(m.chu, f).toBe(c);
          expect(m.cachDoc, f).toBe(c);
          expect(m.nguon.trim()).not.toBe('');
          expect(!!m.nguoiDuyet && !!m.ngayDuyet, f).toBe(m.trangThai === 'da-duyet');
        }
      });
    });
  }
});
