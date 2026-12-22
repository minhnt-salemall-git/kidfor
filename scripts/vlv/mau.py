"""Chữ MẪU của vở (tr. 89 trở đi không có chữ chấm mờ): chữ mẫu là đường vector 1 pt vẽ dọc ĐƯỜNG TÂM nét, nên lấy thẳng
đường đó, chia đều 0,05 li thành chuỗi điểm — dùng thay chuỗi chấm trong van.py. Toạ độ li như inst.py.
Dùng: python -I mau.py <pdf> <page>   — in từng chữ mẫu cỡ lớn ở hàng đầu trang (số thứ tự, khung li, chấm rời)
"""
import math
import os
import sys

import pymupdf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dots import LI, grid  # noqa: E402

BUOC = 0.05  # li


def bez(p, n=40):
    a, b, c, d = p
    return [((1 - t) ** 3 * a.x + 3 * (1 - t) ** 2 * t * b.x + 3 * (1 - t) * t * t * c.x + t ** 3 * d.x,
             (1 - t) ** 3 * a.y + 3 * (1 - t) ** 2 * t * b.y + 3 * (1 - t) * t * t * c.y + t ** 3 * d.y)
            for t in (k / n for k in range(n + 1))]


def paths(pg):
    """Các đường tâm nét cỡ lớn (nét 1 pt) ở hàng đầu trang; mỗi đường là chuỗi điểm pt dày."""
    out = []
    for x in pg.get_drawings():
        if x['type'] != 's' or not 0.9 < (x.get('width') or 0) < 1.1 or x['rect'].y0 > 150 or x['rect'].x0 < 70:
            continue
        cur = []
        for it in x['items']:
            seg = bez(it[1:5]) if it[0] == 'c' else [(it[1].x, it[1].y), (it[2].x, it[2].y)] if it[0] == 'l' else None
            if seg is None:
                continue
            if cur and math.dist(cur[-1], seg[0]) > 0.05:
                out.append(cur)
                cur = []
            cur += seg if not cur else seg[1:]
        if cur:
            out.append(cur)
    return out


def even(pts, step):
    """Chia đều theo độ dài, giữ hai đầu."""
    L = [0.0]
    for a, b in zip(pts, pts[1:]):
        L.append(L[-1] + math.dist(a, b))
    n = max(1, round(L[-1] / step))
    out, k = [], 0
    for i in range(n + 1):
        s = L[-1] * i / n
        while k < len(L) - 2 and L[k + 1] < s:
            k += 1
        t = 0 if L[k + 1] == L[k] else (s - L[k]) / (L[k + 1] - L[k])
        out.append((pts[k][0] + t * (pts[k + 1][0] - pts[k][0]), pts[k][1] + t * (pts[k + 1][1] - pts[k][1])))
    return out


def words(pg, gap=5.0):
    """Gom đường thành từng chữ mẫu theo khoảng trống ngang > gap pt, trái → phải."""
    ps = sorted(paths(pg), key=lambda p: min(q[0] for q in p))
    out, right = [], -1e9
    for p in ps:
        if min(q[0] for q in p) > right + gap:
            out.append([])
            right = -1e9
        out[-1].append(p)
        right = max(right, max(q[0] for q in p))
    return out


def load(pdf, page, k):
    pg = pymupdf.open(pdf)[page - 1]
    ps = words(pg)[k]
    hs, vs = grid(pg)
    base = max(hs, key=lambda y: sum(1 for p in ps for q in even(p, 1.0) if y - 2 * LI - 1 <= q[1] <= y + 1))
    xmin = min(q[0] for p in ps for q in p)
    x0 = max([v for v in vs if v <= xmin + 0.5] or [xmin])
    li = []
    for p in ps:
        long = sum(math.dist(a, b) for a, b in zip(p, p[1:]))
        q = even(p, BUOC * LI) if long > 0.3 * LI else [p[0]]
        c = [[round((x - x0) / LI, 3), round((base - y) / LI, 3)] for x, y in q]
        li.append([[sum(a[0] for a in c) / len(c), sum(a[1] for a in c) / len(c)]] if long <= 0.3 * LI else c)
    xs = [q[0] for c in li for q in c]
    for d in pg.get_drawings():  # chấm i in bằng hình tròn đặc ở 2,5 li, không phải đường tâm nét
        r = d['rect']
        if d['type'] == 'f' and 1.2 < r.width < 2.2 and 1.2 < r.height < 2.2:
            x, y = ((r.x0 + r.x1) / 2 - x0) / LI, (base - (r.y0 + r.y1) / 2) / LI
            if min(xs) < x < max(xs) and 2.4 < y < 2.7:
                li.append([[round(x, 3), round(y, 3)]])
    return pg, ps, base, x0, li


if __name__ == '__main__':
    n = len(words(pymupdf.open(sys.argv[1])[int(sys.argv[2]) - 1]))
    for k in range(n):
        li = load(sys.argv[1], int(sys.argv[2]), k)[4]
        xs = [p[0] for c in li for p in c]
        print('chu', k, 'rong', round(max(xs) - min(xs), 2), 'cum', len(li))
        for c in li:
            print('   ', len(c), ' '.join(f'({p[0]:.2f},{p[1]:.2f})' for p in (c[:: max(1, len(c) // 7)] + [c[-1]])))
