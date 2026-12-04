"""Ghi strokes.json (build.py + compose.py) thành src/content/strokes-vlv.json. python -I export.py <strokes.json> <out>"""
import json, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
tones = d.pop('_tones')
out = {
    'nguon': 'Vở luyện viết 1 — Kết nối tri thức với cuộc sống, tập 1 (bản PDF Minh đưa 2026-12-04)',
    'cachLay': 'Toạ độ là tâm các chấm của chữ chấm mờ trong vở, quy về li (1 li = ô nhỏ 2,5 mm; y = 0 là đường kẻ 1); '
               'thứ tự nét, điểm đặt bút, hướng đi theo số và mũi tên của chữ mẫu. Sinh bằng scripts/vlv/ — không sửa tay.',
    'chu': {},
    'dauThanh': {},
}
for k, v in d.items():
    out['chu'][k] = {'nguon': v['source'], 'net': [
        {'loai': s['kind'], **({'nhap': s['draft']} if s.get('draft') else {}), 'diem': s['points']} for s in v['strokes']]}
for k, v in tones.items():
    out['dauThanh'][k] = {'tren': v['on'], 'nguon': v['source'], 'nhap': v['draft'], 'diem': v['points']}
# mỗi nét một dòng cho dễ đọc diff
txt = json.dumps(out, ensure_ascii=False, indent=1)
import re
txt = re.sub(r'\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]', r'[\1, \2]', txt)
txt = re.sub(r'"diem": \[\s+((?:\[[^\]]+\],?\s*)+)\]', lambda m: '"diem": [' + re.sub(r'\s+', ' ', m.group(1)).strip() + ']', txt)
open(sys.argv[2], 'w', encoding='utf-8', newline='\n').write(txt + '\n')
print(len(out['chu']), 'letters', len(out['dauThanh']), 'tones')
