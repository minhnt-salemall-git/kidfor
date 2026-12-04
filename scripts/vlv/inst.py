"""Một chữ chấm mờ: các cụm [c0, c0+n) trên trang. Quy đổi sang li (y lên trên, y=0 là đường kẻ 1).
Dùng: python -I inst.py <pdf> <page> <glyph> <out.png> [baseline_pt]
In JSON: {"base": baseline_pt, "x0": vline_pt, "clusters": [[[x,y],...], ...]} (li, làm tròn 0.01)
"""
import json
import os
import sys

import pymupdf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dots import LI, clusters, dots, glyphs, grid  # noqa: E402


def load(pdf, page, gid, base=None):
    """gid: số chữ (glyph) trên trang, theo montage.py. Trả về các cụm của chữ, theo thứ tự vẽ."""
    pg = pymupdf.open(pdf)[page - 1]
    allc = clusters(dots(pg))
    cs = [allc[i] for i in sorted(glyphs(allc)[gid])]
    hs, vs = grid(pg)
    allp = [p for c in cs for p in c]
    if base is None:
        # đường kẻ đậm làm đường kẻ 1: nhiều chấm nhất nằm trong thân chữ [L - 2 li, L]
        base = max(hs, key=lambda L: sum(1 for _, y, *_ in allp if L - 2 * LI - 1 <= y <= L + 1))
    xmin = min(p[0] for p in allp)
    x0 = max([v for v in vs if v <= xmin + 0.5] or [xmin])
    li = [[[round((x - x0) / LI, 3), round((base - y) / LI, 3)] for x, y, *_ in c] for c in cs]
    return pg, cs, base, x0, li


def render(pdf, page, gid, out, base=None):
    pg, cs, base, x0, li = load(pdf, page, gid, base)
    W = 640
    S = 70  # px mỗi li
    doc = pymupdf.open()
    xs = [p[0] for c in li for p in c]
    ys = [p[1] for c in li for p in c]
    lx0, lx1 = min(0, min(xs)) - 0.5, max(xs) + 0.6
    ly0, ly1 = min(-0.5, min(ys)) - 0.3, max(ys) + 0.5
    w, h = (lx1 - lx0) * S, (ly1 - ly0) * S
    P = doc.new_page(width=max(w, 200), height=h)

    def T(x, y):
        return pymupdf.Point((x - lx0) * S, (ly1 - y) * S)
    import math
    for gy in range(math.floor(ly0), math.ceil(ly1) + 1):
        P.draw_line(T(lx0, gy), T(lx1, gy), color=(0.2, 0.2, 1) if gy == 0 else (0.75, 0.75, 0.75), width=1.2 if gy == 0 else 0.5)
    for gx in range(math.floor(lx0), math.ceil(lx1) + 1):
        P.draw_line(T(gx, ly0), T(gx, ly1), color=(0.75, 0.75, 0.75), width=0.5)
    cols = [(0.9, 0, 0), (0, 0.55, 0), (0, 0, 0.9), (0.8, 0.4, 0), (0.6, 0, 0.6), (0, 0.6, 0.6)]
    for k, c in enumerate(li):
        col = cols[k % len(cols)]
        for i, (x, y) in enumerate(c):
            P.draw_circle(T(x, y), 2.2 if i else 4, color=col, fill=col)
            if i % 2 == 0 or i == len(c) - 1:
                P.insert_text(T(x, y) + (3, -3), f'{k}.{i}', fontsize=7, color=col)
    P.get_pixmap(dpi=96).save(out)
    return base, x0, li


if __name__ == '__main__':
    a = sys.argv
    b = float(a[5]) if len(a) > 5 else None
    base, x0, li = render(a[1], int(a[2]), int(a[3]), a[4], b)
    print(json.dumps({'base': base, 'x0': x0, 'sizes': [len(c) for c in li]}))
