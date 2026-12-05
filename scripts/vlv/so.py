"""Nét chữ số 0–9 từ Vở luyện viết 1 (KNTT, tập 1): tr. 6 (Bài mở đầu 5: 1–5) và tr. 11 (Bài 5 Ôn tập: 6–9, 0).

Khác chữ cái: chữ số trong vở không vẽ bằng chấm tròn mà bằng ĐƯỜNG NÉT ĐỨT (dashes .5 .5) đi dọc tâm nét, cỡ thật
(cao 2 li). Lấy đường nét đứt của chữ tô đầu tiên trong hàng (cạnh chữ mẫu), quy về li như inst.py
(y = 0 là đường kẻ đậm gần đáy chữ nhất). Đường cong Bézier của PDF được lấy mẫu dày (~0,1 li) — đúng hình trong vở,
không thêm điểm tự vẽ.

Thứ tự nét, điểm đặt bút, hướng đi: theo số + mũi tên của chữ mẫu (ô to cạnh hàng). Trong PDF, các đoạn của đường
nét đứt không luôn theo thứ tự viết (vd. 5, 7) hay đúng chiều (5, 8, 9, 0), nên SPEC ghi rõ đoạn nào, chiều nào.
Số 8, 9 (vòng trên), 0 là đường khép kín: điểm đặt bút là chỗ đường chấm chéo của chữ mẫu cắt nét (quy từ ô mẫu
sang chữ tô theo khung bao); với 8, 9 điểm này trùng chấm đặt bút in trong vở (kiểm ở dưới).

python -I so.py <pdf> <strokes.json>   — thêm "so-0" … "so-9" vào strokes.json (đầu ra của build.py)
"""
import json
import math
import os
import sys

import pymupdf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dots import LI, grid  # noqa: E402

SRC = 'Vở luyện viết 1 (KNTT) tập 1'
DASH = '[ .5 .5 ] 0'
# trang, thứ tự hàng trên trang (từ trên xuống)
WHERE = {'1': (6, 0), '2': (6, 1), '3': (6, 2), '4': (6, 3), '5': (6, 4),
         '6': (11, 0), '7': (11, 1), '8': (11, 2), '9': (11, 3), '0': (11, 4)}
# Mỗi nét: danh sách đoạn (số thứ tự đoạn trong đường nét đứt, 'r' = đi ngược chiều PDF).
# 'loop': nét khép kín — các đoạn tạo vòng, bắt đầu và kết thúc ở điểm đặt bút của chữ mẫu.
SPEC = {
    '1': [['0'], ['1']],                       # 1 xiên phải đi lên, 2 sổ thẳng xuống
    '2': [['0', '1', '2'], ['3']],             # 1 cong trên nối xiên trái xuống, 2 ngang
    '3': [['0'], ['1'], ['2', '3']],           # 1 ngang, 2 xiên trái, 3 cong phải
    '4': [['0'], ['1'], ['2']],                # 1 xiên trái, 2 ngang, 3 sổ thẳng
    '5': [['3'], ['2r'], ['1r', '0r']],        # 1 ngang, 2 thẳng xuống, 3 cong phải
    # một nét: cong trái xuống tận đáy rồi vòng ngược kim đồng hồ, dừng ở chỗ khép vòng bên trái. PDF vẽ vòng thuận
    # kim đồng hồ (đoạn 3–6) — viết liền theo mũi tên mẫu thì đi các đoạn đó theo chiều ngược lại.
    '6': [['0', '1', '2', '6r', '5r', '4r', '3r']],
    '7': [['1'], ['2'], ['0']],                # 1 ngang, 2 xiên trái, 3 ngang ngắn giữa
    '8': [('loop', ['7r', '6r', '5r', '4r', '3r', '2r', '1r', '0r'])],  # một nét, đi trái qua đỉnh
    '9': [('loop', ['6r', '5r', '4r', '3r']), ['2r', '1r', '0r']],      # 1 vòng (đi trái qua đỉnh), 2 nét móc xuống
    '0': [('loop', ['3r', '2r', '1r', '0r'])],  # một nét, đi trái qua đỉnh
}
NAME = {d: f'so-{d}' for d in SPEC}


def bez(p0, p1, p2, p3):
    n = max(2, math.ceil(math.dist(p0, p1) + math.dist(p1, p2) + math.dist(p2, p3)) * 2)  # ~0,07 li / bước
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * e
                  for a, b, c, e in zip(p0, p1, p2, p3)) for t in (i / n for i in range(n + 1))]


def segs(x):
    out = []
    for it in x['items']:
        P = [(q.x, q.y) for q in it[1:] if hasattr(q, 'x')]
        out.append(bez(*P) if it[0] == 'c' else [P[0], P[-1]])
    return out


def rows(pg):
    """(đường nét đứt cỡ thật, chữ mẫu) theo từng hàng, từ trên xuống."""
    dr = pg.get_drawings()
    prac = sorted((x for x in dr if x['type'] == 's' and x.get('dashes') == DASH and 140 < x['rect'].x0 < 185
                   and x['rect'].height > 8), key=lambda x: x['rect'].y0)
    model = sorted((x for x in dr if x['type'] == 's' and x.get('dashes') in (None, '[] 0') and x['rect'].x0 < 125
                    and 0.9 < (x.get('width') or 0) < 1.1 and x['rect'].height > 20), key=lambda x: x['rect'].y0)
    diag = [x for x in dr if x['type'] == 's' and x.get('dashes') == '[ .7 1.05 ] 0' and x['rect'].x0 < 125
            and len(x['items']) == 1 and x['items'][0][0] == 'l' and x['rect'].width > 3 and x['rect'].height > 3]  # chỉ đường chéo
    return prac, model, diag


def model_start(m, diag):
    """Điểm đường chấm chéo của chữ mẫu cắt nét, tính theo tỉ lệ trong khung bao chữ mẫu."""
    R = m['rect']
    ln = next(x for x in diag if (R + (-1, -1, 1, 1)).contains(x['rect']))
    (a, b) = ln['items'][0][1], ln['items'][0][2]
    pts = [p for s in segs(m) for p in s if p[0] > (R.x0 + R.x1) / 2 and p[1] < (R.y0 + R.y1) / 2]

    def dl(p):
        vx, vy = b.x - a.x, b.y - a.y
        t = max(0, min(1, ((p[0] - a.x) * vx + (p[1] - a.y) * vy) / (vx * vx + vy * vy)))
        return math.hypot(p[0] - a.x - t * vx, p[1] - a.y - t * vy)
    s = min(pts, key=dl)
    return (s[0] - R.x0) / R.width, (s[1] - R.y0) / R.height


def chain(parts):
    pts = []
    for s in parts:
        pts += s if not pts else s[1:]
    return pts


def build(pdf, digit):
    page, row = WHERE[digit]
    pg = pymupdf.open(pdf)[page - 1]
    prac, model, diag = rows(pg)
    x, m = prac[row], model[row]
    ss = segs(x)
    R = x['rect']
    hs, vs = grid(pg)
    base = min(hs, key=lambda h: abs(h - R.y1))
    x0 = max([v for v in vs if v <= R.x0 + 0.5] or [R.x0])

    def pick(ref):
        s = ss[int(ref.rstrip('r'))]
        return s[::-1] if ref.endswith('r') else s
    strokes = []
    for st in SPEC[digit]:
        if isinstance(st, tuple):
            loop = chain([pick(r) for r in st[1]])
            if math.dist(loop[0], loop[-1]) > 0.05:
                raise SystemExit(f'{digit}: vòng không khép')
            loop = loop[:-1]
            u, v = model_start(m, diag)
            # khung bao của chính vòng (số 9: vòng trên — chữ mẫu cũng lấy khung cả chữ nên dùng khung cả chữ)
            sx, sy = R.x0 + u * R.width, R.y0 + v * R.height
            k = min(range(len(loop)), key=lambda i: math.dist(loop[i], (sx, sy)))
            pts = loop[k:] + loop[:k + 1]
        else:
            pts = chain([pick(r) for r in st])
        strokes.append({'kind': 'base', 'points': [[round((px - x0) / LI, 2), round((base - py) / LI, 2)] for px, py in pts]})
    # dời ngang: mép trái chữ ở x = 0,2 li (như build.py)
    minx = min(p[0] for s in strokes for p in s['points'])
    for s in strokes:
        s['points'] = [[round(px - minx + 0.2, 2), py] for px, py in s['points']]
    return {'page': page, 'source': f'{SRC}, tr. {page} (chữ số {digit})', 'strokes': strokes}


if __name__ == '__main__':
    pdf, path = sys.argv[1], sys.argv[2]
    res = json.load(open(path, encoding='utf-8'))
    for d in sorted(SPEC):
        res[NAME[d]] = build(pdf, d)
        s = res[NAME[d]]['strokes']
        ys = [p[1] for st in s for p in st['points']]
        print(NAME[d], 'net', len(s), 'y', min(ys), '..', max(ys), 'dat but', [st['points'][0] for st in s])
    json.dump(res, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
