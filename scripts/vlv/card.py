"""Thẻ đối chiếu: chữ mẫu (có số nét, mũi tên) + chữ chấm mờ đánh số trên lưới li.
python -I card.py <pdf> <out.png> name:page:glyph[:modelIndex] ...
modelIndex: thứ tự chữ mẫu (hình tô đậm lớn) trên trang, mặc định 0.
"""
import math
import os
import sys

import pymupdf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inst import load  # noqa: E402

PDF = sys.argv[1]
src = pymupdf.open(PDF)


def models(pg):
    ms = [x['rect'] for x in pg.get_drawings() if x['rect'].height > 20 and 6 < x['rect'].width < 200 and x['rect'].x0 < 200
          and ((x['type'] == 'f' and len(x['items']) > 8 and x.get('fill') != (1.0, 1.0, 1.0))
               or ('s' in x['type'] and (x.get('width') or 0) >= 1.5))]
    # gộp các phần chạm nhau (chữ mẫu có thể gồm nhiều hình)
    out = []
    for r in sorted(ms, key=lambda r: (r.y0, r.x0)):
        for k, o in enumerate(out):
            if (o + (-6, -6, 6, 6)).intersects(r):
                out[k] = o | r
                break
        else:
            out.append(pymupdf.Rect(r))
    return out


specs = [s.split(':') for s in sys.argv[3:]]
S = 60  # px / li trên thẻ
out = pymupdf.open()
cards = []
for sp in specs:
    name, page, gid = sp[0], int(sp[1]), int(sp[2])
    mi = int(sp[3]) if len(sp) > 3 else 0
    pg = src[page - 1]
    ms = models(pg)
    m = ms[mi] + (-14, -14, 14, 10) if mi < len(ms) else None
    _, _, _, _, li = load(PDF, page, gid)
    cards.append((name, page, m, li))

W = 0
H = 0
lay = []
for name, page, m, li in cards:
    xs = [p[0] for c in li for p in c]
    ys = [p[1] for c in li for p in c]
    lx0, lx1 = math.floor(min(xs)) - 0.3, max(xs) + 0.8
    ly0, ly1 = min(-0.5, min(ys)) - 0.3, max(ys) + 0.4
    mw = m.width * 3 if m else 0
    mh = m.height * 3 if m else 0
    w = mw + 20 + (lx1 - lx0) * S
    h = max(mh, (ly1 - ly0) * S) + 24
    lay.append((lx0, lx1, ly0, ly1, mw, mh, w, h))
    W = max(W, w)
    H += h
P = out.new_page(width=W + 10, height=H + 10)
y = 5
for (name, page, m, li), (lx0, lx1, ly0, ly1, mw, mh, w, h) in zip(cards, lay):
    P.insert_text((5, y + 12), f'{name}  (trang {page})', fontsize=12, color=(0, 0, 1))
    top = y + 20
    if m:
        P.show_pdf_page(pymupdf.Rect(5, top, 5 + mw, top + mh), src, page - 1, clip=m)
    ox = 5 + mw + 20

    def T(x, yy):
        return pymupdf.Point(ox + (x - lx0) * S, top + (ly1 - yy) * S)
    for gy in range(math.floor(ly0), math.ceil(ly1) + 1):
        P.draw_line(T(lx0, gy), T(lx1, gy), color=(0.2, 0.2, 1) if gy == 0 else (0.8, 0.8, 0.8), width=1 if gy == 0 else 0.4)
    for gx in range(math.floor(lx0), math.ceil(lx1) + 1):
        P.draw_line(T(gx, ly0), T(gx, ly1), color=(0.8, 0.8, 0.8), width=0.4)
    cols = [(0.9, 0, 0), (0, 0.55, 0), (0, 0, 0.9), (0.8, 0.4, 0), (0.6, 0, 0.6), (0, 0.6, 0.6), (0.4, 0.4, 0)]
    for k, c in enumerate(li):
        col = cols[k % len(cols)]
        for i, (x, yy) in enumerate(c):
            P.draw_circle(T(x, yy), 3.2 if i == 0 else 1.6, color=col, fill=col)
            if i % 3 == 0 or i == len(c) - 1:
                P.insert_text(T(x, yy) + (2.5, -2.5), f'{k}.{i}', fontsize=6, color=col)
    y += h
P.get_pixmap(dpi=100).save(sys.argv[2])
