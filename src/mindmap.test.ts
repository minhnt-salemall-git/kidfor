import { describe, expect, it } from 'vitest';
import { drop, hitSlot, marks, ring, telex, toneOf } from './mindmap';

describe('mindmap', () => {
  it('xếp n ô quanh tâm, ô đầu ở đỉnh, theo chiều kim đồng hồ', () => {
    const pts = ring(8, 50, 37);
    expect(pts).toHaveLength(8);
    expect(pts[0].x).toBeCloseTo(0);
    expect(pts[0].y).toBeCloseTo(-37);
    expect(pts[2].x).toBeCloseTo(50); // bên phải
    expect(pts[2].y).toBeCloseTo(0);
    expect(pts[6].x).toBeCloseTo(-50); // bên trái
    expect(pts[4].y).toBeCloseTo(37); // dưới cùng
  });

  it('tô màu đúng chữ vừa học, kể cả khi mang dấu thanh', () => {
    const hit = (w: string) => marks(w, 'a').filter((m) => m.hit).map((m) => m.text).join('');
    expect(hit('ca')).toBe('a');
    expect(hit('quà')).toBe('à');
    expect(hit('ngà')).toBe('à');
    expect(marks('ngan', 'a').map((m) => m.text)).toEqual(['ng', 'a', 'n']);
  });

  it('chữ ghép là một khối: học n không tô n trong "ng", "nh"; học u không tô u trong "qu"', () => {
    const hit = (w: string, l: string) => marks(w, l).filter((m) => m.hit).map((m) => m.text);
    expect(hit('ngan', 'n')).toEqual(['n']); // chỉ n cuối
    expect(hit('nho', 'n')).toEqual([]);
    expect(hit('quà', 'u')).toEqual([]);
    expect(hit('chó', 'c')).toEqual([]);
    expect(hit('cốc', 'c')).toEqual(['c', 'c']);
    expect(hit('ếch', 'c')).toEqual([]);
    expect(hit('giỏ', 'g')).toEqual([]);
    expect(hit('gìn', 'i')).toEqual(['ì']); // "gi" + phụ âm cuối: i là nguyên âm, không phải chữ ghép
    expect(marks('gìn', 'huyen', 'tone').filter((m) => m.hit).map((m) => m.text)).toEqual(['ì']);
    expect(hit('ghế', 'g')).toEqual([]);
    expect(hit('ghế', 'ê')).toEqual(['ế']);
    expect(hit('trống', 'ô')).toEqual(['ố']);
    expect(hit('thỏ', 'o')).toEqual(['ỏ']);
  });

  it('bài phụ âm ghép: tô cả khối, đầu hoặc cuối tiếng; không tô khi là phần của chữ ghép dài hơn', () => {
    const hit = (w: string, l: string) => marks(w, l).filter((m) => m.hit).map((m) => m.text);
    expect(hit('chó', 'ch')).toEqual(['ch']);
    expect(hit('ếch', 'ch')).toEqual(['ch']);
    expect(hit('ngựa', 'ng')).toEqual(['ng']);
    expect(hit('trống', 'ng')).toEqual(['ng']);
    expect(hit('nghé', 'ng')).toEqual([]);
    expect(hit('nghé', 'ngh')).toEqual(['ngh']);
    expect(hit('giỏ', 'gi')).toEqual(['gi']);
    expect(hit('gìn', 'gi')).toEqual([]);
    expect(hit('quạt', 'qu')).toEqual(['qu']);
    expect(hit('hành', 'nh')).toEqual(['nh']);
    expect(hit('thỏ', 'h')).toEqual([]);
    expect(hit('Chó', 'ch')).toEqual(['Ch']);
  });

  it('bài q: q luôn đi với u, tô cả khối "qu"; bài y, p tô cả chữ ở cuối tiếng', () => {
    const hit = (w: string, l: string) => marks(w, l).filter((m) => m.hit).map((m) => m.text);
    expect(hit('quạt', 'q')).toEqual(['qu']);
    expect(hit('quà', 'u')).toEqual([]);
    expect(hit('máy bay', 'y')).toEqual(['y', 'y']);
    expect(hit('búp bê', 'p')).toEqual(['p']);
    expect(hit('đu đủ', 'đ')).toEqual(['đ', 'đ']);
  });

  it('chế độ dấu thanh: tô nguyên âm mang dấu của bài', () => {
    const hit = (w: string, t: string) => marks(w, t, 'tone').filter((m) => m.hit).map((m) => m.text);
    expect(hit('gà', 'huyen')).toEqual(['à']);
    expect(hit('ngựa', 'nang')).toEqual(['ự']);
    expect(hit('cá', 'huyen')).toEqual([]);
    expect(toneOf('bướm')).toBe('sac');
    expect(toneOf('ca')).toBe('ngang');
    expect(toneOf('sữa')).toBe('nga');
  });

  it('tên file theo Telex', () => {
    expect(telex('ca')).toBe('ca');
    expect(telex('cá')).toBe('cas');
    expect(telex('quà')).toBe('quaf');
    expect(telex('bướm')).toBe('buwowms');
    expect(telex('đũa')).toBe('dduax'); // đ → dd, ũ → u + x
    expect(telex('ngựa')).toBe('nguwaj');
    expect(telex('ếch')).toBe('eechs');
    expect(telex('ô')).toBe('oo');
    expect(telex('thỏ')).toBe('thor');
  });

  it('không nhầm a với ă, â (chỉ bỏ dấu thanh, không bỏ dấu mũ/trăng)', () => {
    expect(marks('ấm', 'a').some((m) => m.hit)).toBe(false);
    expect(marks('ăn', 'a').some((m) => m.hit)).toBe(false);
    expect(marks('ấm', 'â').filter((m) => m.hit).map((m) => m.text)).toEqual(['ấ']);
  });

  it('kéo thả: đúng ô → ok, sai ô → wrong, ra ngoài hoặc ô đã đầy → miss', () => {
    expect(drop([], 'ca', 'ca')).toBe('ok');
    expect(drop([], 'ca', 'gaf')).toBe('wrong');
    expect(drop([], 'ca', null)).toBe('miss');
    expect(drop(['gaf'], 'ca', 'gaf')).toBe('miss');
  });

  it('tìm ô dưới ngón tay', () => {
    const rects = [
      { id: 'a', left: 0, top: 0, right: 10, bottom: 10 },
      { id: 'b', left: 20, top: 0, right: 30, bottom: 10 },
    ];
    expect(hitSlot(5, 5, rects)).toBe('a');
    expect(hitSlot(25, 9, rects)).toBe('b');
    expect(hitSlot(15, 5, rects)).toBeNull();
  });
});
