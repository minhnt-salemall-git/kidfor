"""Nét vần từ Vở luyện viết 1 (KNTT, tập 1) — nhóm 1: vần kết thúc bằng n, m (Bài 31–37); nhóm 2: i, y, o, u (Bài 38–44).

Vần trong vở viết LIỀN bằng chữ chấm mờ (như chữ ghép). Chữ mẫu vần KHÔNG đánh số nét, nhưng chữ chấm mờ đầu hàng có
CHẤM TO (chấm tròn đặc ~1,4 pt) ở điểm đặt bút đầu vần, ở chỗ bắt đầu chữ sau (điểm nối) và ở điểm dừng bút cuối vần.
Cách dựng (Claude đề xuất 2026-12-05, chờ Minh / giáo viên xác nhận → mọi nét mang `nhap`):
  - Ngắt nét giữa hai chữ tại chấm to điểm nối: nét đầu của chữ sau đặt bút ở đó.
  - Trong mỗi chữ: số nét, điểm đặt bút, hướng đi như chữ mẫu chữ cái của vở (a tr. 7, o tr. 12, e tr. 10, i tr. 17,
    u ư tr. 19, n m tr. 22, y tr. 34): a = cong kín + móc ngược; o = cong kín; e = 1 nét; i = hất + móc ngược + chấm;
    u = hất + móc ngược + móc ngược; ư = u + râu; y = hất + móc ngược + khuyết dưới; n = móc xuôi + móc hai đầu;
    m = móc xuôi + móc xuôi + móc hai đầu.
  - Chữ đứng sau o (oi, ôi, ơi): nét đầu của chữ sau đặt bút ở điểm khép vòng o (như on); o đứng sau (ao, eo) viết
    như chữ mẫu o, đặt bút ở chấm to trên-phải.
  - Minh xác nhận 2026-12-05: râu ư trong vần đặt bút ở đầu nét móc ngược thứ hai như chữ ư lẻ; nối o → i (oi, ôi, ơi)
    là một nét liền có vòng nhỏ ở điểm khép o. Các câu hỏi khác (ngắt nét a/o → n, m; chấm i; dấu trăng) còn chờ → vẫn `nhap`.
  - Dấu phụ (mũ, trăng, râu, chấm i) viết sau khi xong cả vần (chuẩn mục 4); mũ 2 nét lên rồi xuống như ê/ô; râu từ
    trên xuống như ơ (tr. 15); trăng không có mũi tên (như ă).
Mỗi nét khai báo bằng các ĐIỂM MỐC (toạ độ li trên chữ chấm mờ, lấy từ dump); giữa hai mốc đi theo chuỗi chấm thật
(đường ngắn nhất trên đồ thị chấm, đi cùng cụm được ưu tiên). Toạ độ ra là chấm thật, không thêm điểm tự vẽ — trừ chấm i.

python -I van.py <pdf> <strokes.json>   — thêm "van-an" … vào strokes.json (đầu ra của build.py)
"""
import heapq
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inst import load  # noqa: E402

SRC = 'Vở luyện viết 1 (KNTT) tập 1'
NHAP = ('thứ tự nét vần: chữ mẫu vần không đánh số nét — ngắt nét tại chấm đặt bút của chữ chấm mờ, '
        'trong mỗi chữ theo chữ mẫu chữ cái')
NHAP_TRANG = 'hướng viết dấu trăng: sách không có mũi tên'


# --- mẫu nét từng chữ, theo vị trí của chữ trong vần (toạ độ li) ---
def a_(L):  # cong kín (đặt bút trên-phải, đi ngược kim đồng hồ) + móc ngược có đuôi nối
    return o_(L) + [('b', [(L + 1.5, 2.0), (L + 1.5, 0.41), (L + 2.44, 0.81)])]


def o_(L):
    return [('b', [(L + 1.25, 1.72), (L + 0.75, 1.97), (L, 1.0), (L + 0.75, 0.03), (L + 1.5, 1.0), (L + 1.25, 1.72)])]


def e_(E):  # đặt bút ở đầu nét (E, 0,32), lên vòng khuyết rồi cong xuống, dừng ở đuôi
    return [('b', [(E, 0.32), (E + 1.44, 1.67), (E + 0.23, 1.04), (E + 1.13, 0.06), (E + 2.15, 0.84)])]


def i_(I, J=None):  # J: các mốc nét hất khi đặt bút ở điểm khép vòng o (oi); mặc định hất từ (I − 0,5; 1)
    return [('b', (J or [(I - 0.5, 1.0)]) + [(I, 2.0)]), ('b', [(I, 2.0), (I, 0.41), (I + 1.0, 1.0)])]


def y_(Y):  # hất + móc ngược (lên tới đỉnh nét khuyết) + khuyết dưới (tr. 34)
    return [('b', [(Y - 0.5, 1.0), (Y, 2.0)]), ('b', [(Y, 2.0), (Y, 0.44), (Y + 1.48, 1.24), (Y + 1.48, 2.0)]),
            ('b', [(Y + 1.48, 2.0), (Y + 1.48, -1.0), (Y + 0.87, -3.0), (Y + 2.0, 1.0)])]


def rau_u(U):  # râu ư: từ đỉnh nét móc ngược thứ hai, vòng lên rồi xuống (tr. 19)
    return [('m', [(U + 1.5, 2.0), (U + 1.63, 2.31), (U + 1.65, 1.86)])]


def u_(U):
    return [('b', [(U - 0.5, 1.0), (U, 2.0)]), ('b', [(U, 2.0), (U, 0.46), (U + 1.43, 1.03), (U + 1.5, 2.0)]),
            ('b', [(U + 1.5, 2.0), (U + 1.5, 0.41), (U + 2.5, 1.0)])]


def n_(J, S):  # J: chấm to điểm nối (đặt bút nét 1); S: x của nét sổ
    return [('b', [J, (S - 0.36, 1.97), (S, 1.41), (S, 0.02)]),
            ('b', [(S + 0.14, 1.17), (S + 0.96, 1.97), (S + 1.51, 0.48), (S + 2.51, 1.0)])]


def m_(J, S):
    return [('b', [J, (S - 0.36, 1.97), (S, 1.41), (S, 0.02)]),
            ('b', [(S + 0.14, 1.19), (S + 0.92, 1.95), (S + 1.51, 1.36), (S + 1.51, 0.03)]),
            ('b', [(S + 1.64, 1.17), (S + 2.46, 1.97), (S + 3.0, 0.48), (S + 4.01, 1.0)])]


def mu(l, top, r):  # mũ: trái → đỉnh, đỉnh → phải (như ê tr. 10, ô tr. 13)
    return [('m', [l, top]), ('m', [top, r])]


def trang(l, r):
    return [('m!', [l, r])]


def rau(tip, foot):  # râu ơ: từ trên xuống, dừng chạm chữ gốc (tr. 15, chuẩn mục 7)
    return [('m', [tip, (2.02 + tip[0] - 1.68, 1.96), foot])]


CHAM = [('m', 'DOT')]

# id: (chữ, bài, trang, số chữ trên trang (montage), nét)
SPEC = {
    'van-an': ('an', 31, 37, 0, a_(2.5) + n_((5.0, 1.0), 6.0)),
    'van-awn': ('ăn', 31, 37, 4, a_(0) + n_((2.5, 1.0), 3.5) + trang((0.42, 2.66), (1.2, 2.66))),
    'van-aan': ('ân', 31, 37, 8, a_(1.5) + n_((4.0, 1.0), 5.0) + mu((1.93, 2.38), (2.32, 2.67), (2.71, 2.38))),
    'van-on': ('on', 32, 38, 0, o_(2.5) + n_((3.75, 1.72), 4.99)),
    'van-oon': ('ôn', 32, 38, 4, o_(0) + n_((1.25, 1.72), 2.49) + mu((0.38, 2.35), (0.77, 2.65), (1.16, 2.36))),
    'van-own': ('ơn', 32, 38, 8, o_(0.5) + n_((1.75, 1.72), 2.99) + rau((1.68, 2.15), (1.75, 1.72))),
    'van-en': ('en', 33, 39, 0, e_(3.77) + n_((6.01, 1.04), 7.01)),
    'van-een': ('ên', 33, 39, 4, e_(0.27) + n_((2.51, 1.04), 3.51) + mu((0.93, 2.35), (1.32, 2.65), (1.72, 2.36))),
    'van-in': ('in', 33, 39, 8, i_(4.0) + n_((5.0, 1.0), 6.0) + CHAM),
    'van-un': ('un', 33, 39, 12, u_(4.0) + n_((6.5, 1.0), 7.5)),
    'van-am': ('am', 34, 41, 0, a_(2.5) + m_((5.0, 1.0), 6.0)),
    'van-awm': ('ăm', 34, 41, 4, a_(0) + m_((2.5, 1.0), 3.5) + trang((0.42, 2.64), (1.21, 2.64))),
    'van-aam': ('âm', 34, 41, 8, a_(0.5) + m_((3.0, 1.0), 4.0) + mu((0.92, 2.37), (1.31, 2.67), (1.71, 2.37))),
    'van-om': ('om', 36, 43, 0, o_(2.5) + m_((3.75, 1.72), 4.99)),
    'van-oom': ('ôm', 36, 43, 4, o_(0) + m_((1.25, 1.72), 2.49) + mu((0.38, 2.35), (0.77, 2.65), (1.16, 2.36))),
    'van-owm': ('ơm', 36, 43, 8, o_(0.5) + m_((1.75, 1.72), 2.99) + rau((1.68, 2.15), (1.75, 1.72))),
    'van-em': ('em', 37, 44, 0, e_(3.77) + m_((6.01, 1.04), 7.01)),
    'van-eem': ('êm', 37, 44, 4, e_(0.27) + m_((2.51, 1.04), 3.51) + mu((0.93, 2.35), (1.32, 2.65), (1.72, 2.36))),
    'van-im': ('im', 37, 44, 8, i_(4.0) + m_((5.0, 1.0), 6.0) + CHAM),
    'van-um': ('um', 37, 44, 12, u_(4.0) + m_((6.5, 1.0), 7.5)),
    # nhóm 2
    'van-ai': ('ai', 38, 45, 0, a_(2.5) + i_(5.5, [(5.0, 1.01)]) + CHAM),
    'van-ay': ('ay', 38, 45, 4, a_(2.5) + y_(5.52)),
    'van-aay': ('ây', 38, 45, 8, a_(0) + y_(3.02) + mu((0.43, 2.39), (0.82, 2.68), (1.21, 2.39))),
    'van-oi': ('oi', 39, 46, 0, o_(2.5) + i_(5.0, [(3.75, 1.72), (3.77, 1.42)]) + CHAM),
    'van-ooi': ('ôi', 39, 46, 4, o_(0) + i_(2.5, [(1.25, 1.72), (1.27, 1.42)]) + mu((0.43, 2.34), (0.82, 2.64), (1.22, 2.34)) + CHAM),
    'van-owi': ('ơi', 39, 46, 8, o_(0.5) + i_(3.0, [(1.75, 1.72), (1.77, 1.42)]) + rau((1.68, 2.15), (1.75, 1.72)) + CHAM),
    'van-ui': ('ui', 41, 48, 0, u_(4.0) + i_(7.0) + CHAM),
    'van-uwi': ('ưi', 41, 48, 4, u_(0.5) + i_(3.5) + rau_u(0.5) + CHAM),
    'van-ao': ('ao', 42, 49, 0, a_(2.5) + o_(5.0)),
    'van-eo': ('eo', 42, 49, 4, e_(3.77) + o_(6.0)),
    'van-au': ('au', 43, 50, 0, a_(2.5) + u_(5.5)),
    'van-aau': ('âu', 43, 50, 4, a_(0) + u_(3.0) + mu((0.42, 2.35), (0.81, 2.65), (1.21, 2.35))),
    'van-eeu': ('êu', 43, 50, 8, e_(3.77) + u_(6.5) + mu((4.45, 2.35), (4.84, 2.65), (5.24, 2.35))),
    'van-iu': ('iu', 44, 51, 0, i_(4.0) + u_(5.5) + CHAM),
    'van-uwu': ('ưu', 44, 51, 4, u_(4.0) + u_(7.0) + rau_u(4.0)),
}


def graph(li):
    """Đồ thị chấm: nối chấm liền nhau trong cụm (giá = độ dài) và chấm khác cụm cách ≤ 0,3 li (giá ×3 + 0,2 để ưu
    tiên đi cùng cụm — tránh nhảy sang nét khác chạy sát bên, vd. cong a và nét móc a cùng ở x = 4)."""
    pos = {(k, i): tuple(p) for k, c in enumerate(li) for i, p in enumerate(c)}
    adj = {u: [] for u in pos}
    for k, c in enumerate(li):
        for i in range(len(c) - 1):
            w = math.dist(c[i], c[i + 1])
            adj[(k, i)].append(((k, i + 1), w))
            adj[(k, i + 1)].append(((k, i), w))
        if len(c) > 12 and math.dist(c[0], c[-1]) < 0.3:  # cụm khép kín (vòng o, a): nối chấm cuối với chấm đầu
            w = math.dist(c[0], c[-1])
            adj[(k, 0)].append(((k, len(c) - 1), w))
            adj[(k, len(c) - 1)].append(((k, 0), w))
    nodes = list(pos)
    for x in range(len(nodes)):
        for y in range(x + 1, len(nodes)):
            u, v = nodes[x], nodes[y]
            d = math.dist(pos[u], pos[v])
            if u[0] != v[0] and d <= 0.3:
                adj[u].append((v, 3 * d + 0.2))
                adj[v].append((u, 3 * d + 0.2))
    return pos, adj


def snap(pos, p):
    u = min(pos, key=lambda u: math.dist(pos[u], p))
    if math.dist(pos[u], p) > 0.06:
        raise SystemExit(f'mốc {p} không trùng chấm nào (gần nhất {pos[u]})')
    return u


def shortest(pos, adj, a, b):
    dist, prev, q = {a: 0.0}, {}, [(0.0, a)]
    while q:
        d, u = heapq.heappop(q)
        if u == b:
            break
        if d > dist.get(u, 1e9):
            continue
        for v, w in adj[u]:
            if d + w < dist.get(v, 1e9):
                dist[v], prev[v] = d + w, u
                heapq.heappush(q, (d + w, v))
    if b not in dist:
        raise SystemExit(f'không nối được {pos[a]} → {pos[b]}')
    out = [b]
    while out[-1] != a:
        out.append(prev[out[-1]])
    return [pos[u] for u in reversed(out)]


def build(pdf, vid):
    text, bai, page, gid, strokes = SPEC[vid]
    _, _, _, _, li = load(pdf, page, gid)
    pos, adj = graph(li)
    out = []
    for kind, wp in strokes:
        if wp == 'DOT':  # chấm i: chấm đơn cao nhất → đoạn chạm 0,2 li (như build.py)
            x, y = max((c[0] for c in li if len(c) == 1), key=lambda p: p[1])
            pts = [[x, y + 0.1], [x, y - 0.1]]
        else:
            refs = [snap(pos, p) for p in wp]
            pts = []
            for a, b in zip(refs, refs[1:]):
                seg = shortest(pos, adj, a, b)
                pts += seg if not pts else seg[1:]
        s = {'kind': 'base' if kind == 'b' else 'mark', 'points': [list(p) for p in pts],
             'draft': NHAP_TRANG if kind == 'm!' else NHAP}
        out.append(s)
    minx = min(p[0] for s in out for p in s['points'])
    for s in out:
        s['points'] = [[round(x - minx + 0.2, 2), round(y, 2)] for x, y in s['points']]
    return {'page': page, 'source': f'{SRC}, tr. {page} (vần {text}, Bài {bai})', 'strokes': out}


if __name__ == '__main__':
    pdf, path = sys.argv[1], sys.argv[2]
    res = json.load(open(path, encoding='utf-8'))
    for vid in SPEC:
        res[vid] = build(pdf, vid)
        s = res[vid]['strokes']
        print(vid, 'net', len(s), [len(st['points']) for st in s])
    json.dump(res, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
