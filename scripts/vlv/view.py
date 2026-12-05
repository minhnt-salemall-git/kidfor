"""Vẽ nét đã dựng: mỗi nét một màu, số thứ tự ở điểm đặt bút (chấm to), mũi tên ở cuối. python -I view.py <json> <out.png> [chữ...]"""
import json, math, sys
import pymupdf
data = json.load(open(sys.argv[1], encoding='utf-8'))
names = sys.argv[3:] or list(data)
S, COLS = 34, 6
cols = [(0.85, 0, 0), (0, 0.5, 0), (0, 0, 0.85), (0.8, 0.4, 0), (0.6, 0, 0.6), (0, 0.55, 0.55)]
W = max(9, math.ceil(max(p[0] for n in names for st in data[n]['strokes'] for p in st['points'])) + 1)  # vần rộng hơn 8 li
cw, ch = W * S, 9.5 * S
doc = pymupdf.open(); rows = math.ceil(len(names) / COLS)
P = doc.new_page(width=cw * COLS, height=ch * rows)
for n, name in enumerate(names):
    ox, oy = (n % COLS) * cw, (n // COLS) * ch
    T = lambda x, y: pymupdf.Point(ox + 0.5 * S + x * S, oy + 6.2 * S - y * S)
    for gy in range(-3, 6):
        P.draw_line(T(0, gy), T(W - 1, gy), color=(0.2, 0.2, 1) if gy == 0 else (0.85, 0.85, 0.85), width=1 if gy == 0 else 0.4)
    P.insert_text((ox + 4, oy + 12), name, fontsize=11, color=(0, 0, 0))
    for k, s in enumerate(data[name]['strokes']):
        c = cols[k % len(cols)]; pts = [T(*p) for p in s['points']]
        if len(pts) > 1: P.draw_polyline(pts, color=c, width=1.6)
        P.draw_circle(pts[0], 3.5, color=c, fill=c)
        P.insert_text(pts[0] + (4, -4), str(k + 1) + ('m' if s['kind'] == 'mark' else ''), fontsize=10, color=c)
        if len(pts) > 1:
            a, b = pts[-2], pts[-1]; ang = math.atan2(b.y - a.y, b.x - a.x)
            for d in (2.6, -2.6):
                P.draw_line(b, b - (7 * math.cos(ang + d / 6), 7 * math.sin(ang + d / 6)), color=c, width=1.6)
P.get_pixmap(dpi=72).save(sys.argv[2])
