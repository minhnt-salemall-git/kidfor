"""Tách chữ chấm mờ (dotted) từ Vở luyện viết 1: mỗi chấm là hình tròn tô kín ~0.8pt.
Dùng: python -I dots.py <pdf> <page> [<out.json>]
In ra các "cụm" chấm theo thứ tự vẽ trong PDF, kèm bbox (pt) và toạ độ li tương đối.
"""
import json
import sys

import pymupdf

LI = 7.0866


def dots(page):
    out = []
    for x in page.get_drawings():
        r = x['rect']
        if x['type'] == 'f' and 0.5 < r.width < 1.2 and 0.5 < r.height < 1.2 and len(x['items']) == 4:
            out.append(((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2))
        # chấm tròn rỗng (dấu chấm của i, dấu nặng) — đường kính ~1,42 pt
        elif x['type'] == 's' and 1.2 < r.width < 1.8 and 1.2 < r.height < 1.8 and len(x['items']) == 4:
            out.append(((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, 'dot'))
    return out


def grid(page):
    """Đường kẻ ngang/dọc liền (đậm) để biết đường kẻ 1 và lưới dọc."""
    hs, vs = set(), set()
    for x in page.get_drawings():
        if x.get('dashes') not in (None, '[] 0'):
            continue
        for it in x['items']:
            if it[0] == 'l':
                a, b = it[1], it[2]
                if abs(a.y - b.y) < 0.1 and abs(a.x - b.x) > 50:
                    hs.add(round(a.y, 2))
                if abs(a.x - b.x) < 0.1 and abs(a.y - b.y) > 50:
                    vs.add(round(a.x, 2))
    return sorted(hs), sorted(vs)


def clusters(pts, gap=2.6):
    """Nối chuỗi theo thứ tự vẽ: mỗi chấm nối vào chuỗi có chấm cuối gần nhất (≤ gap pt), không thì mở chuỗi mới.
    Xử lý được cả trang vẽ xen kẽ (chấm k của mọi bản sao, rồi chấm k+1)."""
    cs = []
    for p in pts:
        best, bd = None, gap
        for c in cs[-80:]:
            q = c[-1]
            dd = ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) ** 0.5
            if dd <= bd and len(p) == 2 and len(q) == 2:
                best, bd = c, dd
        if best is None:
            cs.append([p])
        else:
            best.append(p)
    return cs


if __name__ == '__main__':
    d = pymupdf.open(sys.argv[1])
    pg = d[int(sys.argv[2]) - 1]
    pts = dots(pg)
    hs, vs = grid(pg)
    cs = clusters(pts)
    print('dots', len(pts), 'clusters', len(cs))
    for i, c in enumerate(cs[:40]):
        xs = [p[0] for p in c]
        ys = [p[1] for p in c]
        print(i, len(c), [round(min(xs), 1), round(min(ys), 1), round(max(xs), 1), round(max(ys), 1)])
    if len(sys.argv) > 3:
        json.dump({'pts': pts, 'h': hs, 'v': vs}, open(sys.argv[3], 'w'))


def glyphs(cs, near=4.0):
    """Gom các cụm có bbox cách nhau ≤ near pt thành một chữ. Trả về danh sách [chỉ số cụm], theo dòng rồi cột."""
    bb = [(min(p[0] for p in c), min(p[1] for p in c), max(p[0] for p in c), max(p[1] for p in c)) for c in cs]
    par = list(range(len(cs)))

    def f(i):
        while par[i] != i:
            par[i] = par[par[i]]
            i = par[i]
        return i
    for i in range(len(cs)):
        for j in range(i + 1, len(cs)):
            a, b = bb[i], bb[j]
            dx = max(0, b[0] - a[2], a[0] - b[2])
            dy = max(0, b[1] - a[3], a[1] - b[3])
            lim = 9.0 if any(len(cs[k]) == 1 and len(cs[k][0]) == 3 for k in (i, j)) else near
            if dx <= lim and dy <= lim:
                par[f(i)] = f(j)
    g = {}
    for i in range(len(cs)):
        g.setdefault(f(i), []).append(i)
    out = list(g.values())

    def key(ids):
        y = max(bb[i][3] for i in ids)
        x = min(bb[i][0] for i in ids)
        return (round(y / 14.17), x)  # dòng ~2 li
    return sorted(out, key=key)
