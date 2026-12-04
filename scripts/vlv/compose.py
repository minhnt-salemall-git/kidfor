"""Thêm ă, â và dấu thanh vào strokes.json, lấy vị trí/hình dạng từ chữ chấm mờ trong từ của Vở luyện viết 1.
Dấu canh theo tâm ngang của thân nguyên âm trong từ; y giữ nguyên (cùng đường kẻ 1).
python -I compose.py <pdf> <strokes.json>
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inst import load  # noqa: E402

SRC = 'Vở luyện viết 1 (KNTT) tập 1'
pdf, path = sys.argv[1], sys.argv[2]
data = json.load(open(path, encoding='utf-8'))


def cx(pts):
    xs = [p[0] for p in pts]
    return (min(xs) + max(xs)) / 2


def body_cx(name):
    """Tâm ngang thân tròn (nét đầu tiên) của chữ đã dựng."""
    return cx(data[name]['strokes'][0]['points'])


def take(page, gid, body, mark, body_filter=None):
    _, _, _, _, li = load(pdf, page, gid)
    b = [p for k in body for p in li[k]]
    if body_filter:
        b = [p for p in b if body_filter(p)]
    return cx(b), [list(p) for p in li[mark]]


def moved(pts, dx):
    return [[round(x + dx, 2), round(y, 2)] for x, y in pts]


# ă: thân a (tr. 7) + trăng trong "ăn" (tr. 37). Hướng viết dấu trăng: sách không có mũi tên.
c, br = take(37, 4, [2], 4)
a = data['a']
data['a-breve'] = {'page': 37, 'source': f'{SRC}, tr. 7 (a), tr. 37 (vị trí dấu trăng trong "ăn")',
                   'strokes': a['strokes'] + [{'kind': 'mark', 'points': moved(br, body_cx('a') - c),
                                               'draft': 'hướng viết dấu trăng: sách không có mũi tên'}]}
# â: thân a + mũ trong "ân" (tr. 37); mũ viết 2 nét như chữ mẫu ê (tr. 10), ô (tr. 13): lên đỉnh rồi xuống.
c, hat = take(37, 8, [2], 4)
hat = sorted(hat, key=lambda p: p[0])  # trái → phải
apex = max(range(len(hat)), key=lambda i: hat[i][1])
dx = body_cx('a') - c
data['a-circ'] = {'page': 37, 'source': f'{SRC}, tr. 7 (a), tr. 37 (vị trí mũ trong "ân"), tr. 10, 13 (thứ tự nét mũ)',
                  'strokes': a['strokes'] + [{'kind': 'mark', 'points': moved(hat[:apex + 1], dx)},
                                             {'kind': 'mark', 'points': moved(hat[apex:], dx)}]}

# Dấu thanh cho bài tô dấu (à á ỏ ộ ỡ). Hướng viết: sách không có mũi tên → để nháp.
TONES = {
    #        trang, chữ, cụm thân, cụm dấu, chữ đích, từ
    'huyen': (8, 15, [0], 4, 'a', 'bà'),
    'sac': (9, 15, [0], 3, 'a', 'cá'),
    'hoi': (12, 15, [0], 1, 'o', 'cỏ'),
    'nga': (15, 22, [6, 5], 0, 'o-horn', 'đỡ'),
    'nang': (25, 21, [7], 11, 'o-circ', 'nghệ'),
}
data['_tones'] = {}
for key, (page, gid, body, mark, on, word) in TONES.items():
    flt = (lambda p: p[0] > 4.95 and p[1] > 0.5) if key == 'nga' else None  # bỏ nét nối từ đ sang ơ
    c, pts = take(page, gid, body, mark, flt)
    pts = moved(pts, body_cx(on) - c)
    if key == 'hoi':  # giữ hướng của bản nháp cũ (từ trên xuống); hướng thật chưa có nguồn
        pts = pts[::-1]
    if len(pts) == 1:  # dấu nặng: chấm tròn → đoạn chạm 0,2 li
        x, y = pts[0]
        pts = [[x, round(y + 0.1, 2)], [x, round(y - 0.1, 2)]]
    data['_tones'][key] = {'on': on, 'points': pts, 'source': f'{SRC}, tr. {page} (vị trí, hình dạng dấu trong "{word}")',
                           'draft': 'hướng viết dấu thanh: sách không có mũi tên'
                           + ('; vị trí lấy dưới chữ ê của "nghệ", chuyển sang ô' if key == 'nang' else '')}
    print(key, on, pts[0], '..', pts[-1], len(pts))
json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
