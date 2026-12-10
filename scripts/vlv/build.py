"""Dựng nét chữ từ chữ chấm mờ của Vở luyện viết 1 (KNTT, tập 1).

Mỗi nét khai báo bằng các chấm mốc 'k.i' (cụm k, chấm thứ i — đọc trên thẻ card.py; 'k.-1' = chấm cuối).
Mốc viết '~k.i': bước thẳng từ mốc trước sang chấm đó (hai chấm kề nhau trên nét nhưng khác thứ tự trong cụm, vd.
chỗ nét cắt nhau của s) — không tìm đường, tránh đi ngược lại đường cũ.
Giữa hai mốc:
  - cùng cụm: đi theo đúng chuỗi chấm của cụm (cụm khép kín thì đi đường ngắn hơn quanh vòng);
  - khác cụm: đường ngắn nhất trên đồ thị chấm (cạnh nối các chấm cách nhau ≤ 0,3 li).
Toạ độ ra là CHẤM THẬT trong PDF quy về li (y = 0 là đường kẻ 1), không thêm điểm tự vẽ —
trừ chấm đơn (dấu chấm i, dấu nặng) ghi thành đoạn chạm 0,2 li để bé chạm-nhấc.

python -I build.py <pdf> <out.json> [chữ ...]
"""
import heapq
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inst import load  # noqa: E402

SRC = 'Vở luyện viết 1 (KNTT) tập 1'

# kind: b = base, m = mark (dấu phụ), t = tone (dấu thanh)
SPEC = {
    # chữ cái
    'a': (7, 0, [('b', '0.3 0.0 0.21 0.15 0.9 0.3'), ('b', '1.0 1.-1')]),
    'b': (8, 0, [('b', '0.0 0.-1')]),
    'c': (9, 0, [('b', '0.0 0.-1')]),
    'e': (10, 0, [('b', '0.-1 0.0')]),
    'e-circ': (10, 11, [('b', '0.-1 0.0'), ('m', '1.-1 1.3'), ('m', '1.3 1.0')]),
    'o': (12, 0, [('b', '0.3 0.0 0.21 0.15 0.9 0.3')]),
    'o-circ': (13, 0, [('b', '0.3 0.0 0.21 0.15 0.9 0.3'), ('m', '1.-1 1.3'), ('m', '1.3 1.0')]),
    'd': (14, 0, [('b', '0.3 0.0 0.21 0.15 0.9 0.3'), ('b', '1.-1 1.0 2.0 2.-1')]),
    'dd': (14, 11, [('b', '0.3 0.0 0.21 0.15 0.9 0.3'), ('b', '3.-1 3.3 1.5 1.0 4.0 4.-1'),
                    ('m', '3.0 3.2 1.7 2.0')]),  # nét 2 qua 1.5 (chấm nét sổ ở 3 li), không lệch sang gạch ngang 1.6
    'o-horn': (15, 0, [('b', '0.3 0.0 0.21 0.15 0.9 0.3'), ('m', '1.-1 1.0')]),
    'i': (17, 0, [('b', '1.-1 1.0'), ('b', '1.0 0.0 0.-1'), ('m', 'DOT')]),
    'k': (17, 15, [('b', '0.-1 0.0'), ('b', '1.0 1.-1')]),
    'h': (18, 0, [('b', '0.0 0.-1'), ('b', '1.-1 1.0')]),
    'l': (18, 11, [('b', '0.0 0.-1 1.0 1.-1')]),
    'u': (19, 0, [('b', '3.-1 3.0'), ('b', '4.0 4.-1 1.0'), ('b', '1.0 0.0 0.-1')]),
    'u-horn': (19, 11, [('b', '3.-1 3.0'), ('b', '4.0 4.-1 1.0'), ('b', '1.0 0.0 0.-1'), ('m', '1.0 1.-1')]),
    'm': (22, 0, [('b', '2.-1 2.0 1.0'), ('b', '1.6 1.12 0.24 0.-1'), ('b', '0.24 0.18 0.0')]),
    'n': (22, 10, [('b', '2.-1 2.0 1.0'), ('b', '0.24 0.18 0.0')]),
    'g': (23, 0, [('b', '1.2 1.0 1.24 1.18 1.15 1.12 1.2'), ('b', '2.-1 2.0 0.3 0.18 0.33 0.-1')]),
    'r': (27, 0, [('b', '0.0 0.-1')]),
    's': (27, 11, [('b', '0.0 0.-1 ~0.11 1.0 1.-1')]),  # hết vòng nhỏ: qua chấm giao (0.11) sang nét cong phải
    't': (28, 0, [('b', '0.-1 0.0'), ('b', '1.0 1.-1'), ('b', '2.0 2.-1')]),
    'v': (33, 0, [('b', '0.-1 0.0')]),
    'x': (33, 11, [('b', '1.0 1.-1'), ('b', '0.0 0.-1')]),
    'y': (34, 0, [('b', '0.0 0.6'), ('b', '0.6 0.18 0.24 1.0'), ('b', '1.0 0.33 0.48 0.66 0.-1')]),
    # chữ ghép (trang riêng: nét đi liền qua các chữ con)
    'ch': (20, 0, [('b', '0.0 0.15 0.27 0.45 0.60 0.-1'), ('b', '1.0 1.6 1.-1')]),
    'kh': (20, 6, [('b', '0.0 0.12 0.21 0.30 0.-1'), ('b', '1.0 1.6 1.21 1.30 1.51 1.-1'), ('b', '2.0 2.6 2.-1')]),
    'gi': (23, 11, [('b', '5.2 5.0 5.24 5.18 5.15 5.12 5.2'), ('b', '6.-1 6.0 4.3 4.18 4.33 4.39 4.-1 2.-1 2.0'),
                    ('b', '1.0 1.-1'), ('m', 'DOT')]),
    'gh': (24, 0, [('b', '0.6 0.9 3.0 3.6 3.12 3.18 3.20 0.4 0.6'),  # khép vòng g qua 0.4, không lên chấm 0.3
                   ('b', '0.0 1.0 1.18 1.33 1.39 1.57 1.63 1.72 1.-1'),
                   ('b', '2.25 2.18 2.6 2.0')]),
    'nh': (24, 6, [('b', '4.-1 4.0 3.-1 3.0'), ('b', '2.24 2.18 2.6 2.0 0.6 0.15 0.24 0.36 0.-1'),
                   ('b', '1.27 1.18 1.6 1.0')]),
    'ng': (25, 0, [('b', '2.-1 2.0 1.0'), ('b', '0.24 0.15 0.0'), ('b', '4.2 4.0 4.24 4.18 4.15 4.12 4.2'),
                   ('b', '5.-1 5.0 3.6 3.18 3.33 3.-1')]),
    'ngh': (25, 6, [('b', '4.-1 4.0 3.-1 3.0'), ('b', '2.24 2.18 2.6 2.0'), ('b', '6.2 6.0 6.24 6.18 6.15 6.12 6.2'),
                    ('b', '7.-1 7.0 5.6 5.18 5.33 5.39 0.0 0.3 0.6 0.9 0.24 0.30 0.39 0.-1'),
                    ('b', '1.27 1.18 1.6 1.0')]),
    'tr': (28, 11, [('b', '0.-1 0.0'), ('b', '1.0 1.-1'), ('b', '2.0 2.-1')]),
    'th': (29, 0, [('b', '2.-1 2.0'), ('b', '3.0 3.15 3.21 0.0 0.3 0.6 0.9 0.24 0.30 0.39 0.-1'),
                   ('b', '1.27 1.18 1.6 1.0'), ('b', '4.0 4.-1')]),
    'ph': (32, 0, [('b', '4.-1 4.0'), ('b', '2.0 2.-1'), ('b', '3.24 3.15 3.6 3.0 0.0 0.3 0.6 0.9 0.24 0.30 0.39 0.-1'),
                   ('b', '1.27 1.18 1.6 1.0')]),
    'qu': (32, 6, [('b', '0.3 0.0 0.21 0.15 0.9 0.3'), ('b', '1.0 1.-1'), ('b', '5.6 5.0'), ('b', '6.0 6.-1 3.0'),
                   ('b', '3.0 2.0 2.-1')]),
}
# p, q đứng riêng: lấy các nét đầu của ph, qu (tài liệu không có bài p, q riêng)
# Vở không có chữ mẫu p, q riêng: cắt phần p, q từ chữ ghép ph, qu.
NOTE = {'p': ' (phần p của chữ ghép ph)', 'q': ' (phần q của chữ ghép qu)'}
SPEC['p'] = (32, 0, [('b', '4.-1 4.0'), ('b', '2.0 2.-1'), ('b', '3.24 3.15 3.6 3.0')])
SPEC['q'] = (32, 6, [('b', '0.3 0.0 0.21 0.15 0.9 0.3'), ('b', '1.0 1.-1')])


def snap_ref(li, ref):
    k, i = ref.split('.')
    k, i = int(k), int(i)
    return k, (i if i >= 0 else len(li[k]) + i)


def closed(c):
    return len(c) > 12 and math.dist(c[0], c[-1]) < 0.3


def path(li, a, b):
    (ka, ia), (kb, ib) = a, b
    if ka == kb:
        c = li[ka]
        n = len(c)
        if closed(c):
            fwd = (ib - ia) % n
            bwd = (ia - ib) % n
            if fwd <= bwd:
                return [c[(ia + s) % n] for s in range(fwd + 1)]
            return [c[(ia - s) % n] for s in range(bwd + 1)]
        step = 1 if ib >= ia else -1
        return [c[j] for j in range(ia, ib + step, step)]
    # Dijkstra trên đồ thị chấm
    nodes = [(k, i) for k, c in enumerate(li) for i in range(len(c))]
    pos = {(k, i): li[k][i] for k, i in nodes}
    adj = {u: [] for u in nodes}
    for k, c in enumerate(li):
        for i in range(len(c) - 1):
            adj[(k, i)].append((k, i + 1))
            adj[(k, i + 1)].append((k, i))
    for x in range(len(nodes)):
        for y in range(x + 1, len(nodes)):
            u, v = nodes[x], nodes[y]
            if u[0] != v[0] and math.dist(pos[u], pos[v]) <= 0.3:
                adj[u].append(v)
                adj[v].append(u)
    dist = {a: 0.0}
    prev = {}
    q = [(0.0, a)]
    while q:
        d, u = heapq.heappop(q)
        if u == b:
            break
        if d > dist.get(u, 1e9):
            continue
        for v in adj[u]:
            nd = d + math.dist(pos[u], pos[v])
            if nd < dist.get(v, 1e9):
                dist[v] = nd
                prev[v] = u
                heapq.heappush(q, (nd, v))
    if b not in dist:
        raise SystemExit(f'không nối được {a} → {b}')
    out = [b]
    while out[-1] != a:
        out.append(prev[out[-1]])
    return [pos[u] for u in reversed(out)]


def build(pdf, name):
    page, gid, strokes = SPEC[name]
    _, _, _, _, li = load(pdf, page, gid)
    out = []
    for kind, wp in strokes:
        if wp == 'DOT':
            # chấm tròn rỗng cao nhất trong chữ (dấu chấm của i)
            dots = [c[0] for c in li if len(c) == 1]
            x, y = max(dots, key=lambda p: p[1])
            pts = [[x, y + 0.1], [x, y - 0.1]]
        else:
            toks = wp.split()
            refs = [snap_ref(li, r.lstrip('~')) for r in toks]
            pts = []
            for a, b, tb in zip(refs, refs[1:], toks[1:]):
                seg = [li[a[0]][a[1]], li[b[0]][b[1]]] if tb.startswith('~') else path(li, a, b)
                pts += seg if not pts else seg[1:]
        out.append({'kind': {'b': 'base', 'm': 'mark', 't': 'tone'}[kind], 'points': [list(p) for p in pts]})
    # dời ngang: mép trái chữ ở x = 0,2 li
    minx = min(p[0] for s in out for p in s['points'])
    for s in out:
        s['points'] = [[round(x - minx + 0.2, 2), round(y, 2)] for x, y in s['points']]
    note = NOTE.get(name, '')
    return {'page': page, 'source': f'{SRC}, tr. {page}{note}', 'strokes': out}


if __name__ == '__main__':
    pdf, outp = sys.argv[1], sys.argv[2]
    names = sys.argv[3:] or list(SPEC)
    res = {}
    for n in names:
        res[n] = build(pdf, n)
        s = res[n]['strokes']
        ys = [p[1] for st in s for p in st['points'] if st['kind'] == 'base']
        print(n, 'strokes', len(s), 'y', round(min(ys), 2), '..', round(max(ys), 2), [len(st['points']) for st in s])
    json.dump(res, open(outp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
