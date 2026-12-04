"""Ghép overlay số CHỮ (glyph) của nhiều trang. python -I montage.py <pdf> <out.png> p1 p2 ..."""
import os, sys
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dots import clusters, dots, glyphs
src = pymupdf.open(sys.argv[1]); out = pymupdf.open(); Y0 = float(os.environ.get("Y0", "50"))
pages = [int(p) for p in sys.argv[3:]]
CW, CH = 300, 470
P = out.new_page(width=CW * len(pages), height=CH + 14)
for k, p in enumerate(pages):
    pg = src[p - 1]
    cs = clusters(dots(pg))
    for gi, ids in enumerate(glyphs(cs)):
        x = min(q[0] for i in ids for q in cs[i]); y = min(q[1] for i in ids for q in cs[i])
        pg.insert_text((x - 1, y - 0.8), str(gi), fontsize=6, color=(1, 0, 0))
    P.show_pdf_page(pymupdf.Rect(k * CW, 14, (k + 1) * CW, 14 + CH), src, p - 1, clip=pymupdf.Rect(60, Y0, 360, Y0 + 470))
    P.insert_text((k * CW + 5, 11), f'trang {p}', fontsize=10, color=(0, 0, 1))
P.get_pixmap(dpi=190).save(sys.argv[2])
