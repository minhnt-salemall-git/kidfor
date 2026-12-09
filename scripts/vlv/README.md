# Trích nét chữ từ Vở luyện viết 1

Sinh `src/content/strokes-vlv.json` từ **Vở luyện viết 1 — Kết nối tri thức với cuộc sống, tập 1** (PDF, Minh đưa
2026-12-04). File PDF có bản quyền: để ở `docs/references/` (đã gitignore), **không** đưa vào repo.

## Cách lấy

- Chữ chấm mờ trong ô luyện là các chấm tròn vector đặt dọc **đường tâm nét**. `dots.py` lấy tâm các chấm, nối thành
  chuỗi theo thứ tự vẽ, gom chuỗi gần nhau thành một chữ.
- Quy đổi: 1 li = ô nhỏ 7,0866 pt (2,5 mm); đường kẻ 1 là đường kẻ đậm có nhiều chấm nhất ngay trên nó (`inst.py`).
- Thứ tự nét, điểm đặt bút, hướng đi: đọc số và mũi tên trên chữ mẫu (`card.py` đặt chữ mẫu cạnh chấm đánh số), rồi
  khai báo mỗi nét bằng các chấm mốc trong `build.py` (`SPEC`). Giữa hai mốc, công cụ đi theo chuỗi chấm thật — không
  có điểm tự vẽ, trừ chấm đơn (dấu chấm i, dấu nặng) ghi thành đoạn chạm 0,2 li.
- `compose.py`: ă, â, dấu thanh lấy vị trí từ chữ chấm mờ trong từ (ăn, ân, bà, cá, cỏ, đỡ, nghệ). Sách **không có
  mũi tên** cho dấu trăng và dấu thanh → các nét đó mang `nhap` (app coi là `DRAFT`, chốt phát hành chặn).

- `so.py`: chữ số 0–9 (tr. 6: 1–5, tr. 11: 6–9, 0). Vở vẽ chữ số bằng **đường nét đứt** (không phải chấm tròn) dọc tâm
  nét: lấy đường đó ở chữ tô đầu hàng, quy về li; thứ tự và chiều nét theo số + mũi tên của chữ mẫu (khai báo trong `SPEC`).
  8, 9, 0 là vòng khép: điểm đặt bút = chỗ đường chấm chéo của chữ mẫu cắt nét (khớp chấm đặt bút in của 8, 9).

- `van.py`: vần (Bài 31–44, 46–49, 51–54, 56–59, 61). Vở viết vần liền; chữ mẫu vần không đánh số nét, chữ chấm mờ có chấm to ở điểm đặt bút
  (đầu vần, điểm nối sang chữ sau, cuối vần). Ngắt nét tại chấm to, trong mỗi chữ theo chữ mẫu chữ cái; mốc khai báo bằng
  toạ độ li, giữa hai mốc đi theo chuỗi chấm thật. Mọi nét vần mang `nhap` cho tới khi duyệt cách ngắt nét.
  Hàng ôc, ưc (tr. 54) không có chữ chấm mờ: ôc lấy trong chữ chấm mờ "cốc", ưc trong chữ chấm mờ "mực" (cùng trang).
  Bài 58 (tr. 66) không in chấm to nào: ngắt nét theo ac (Bài 46) và chữ mẫu ch (tr. 20) — c và khuyết h một nét.
  Bài 59 (tr. 67) cũng không có chấm to: ngắt nét như chữ mẫu ng (tr. 25) — móc n dừng chạm cong g; g = cong kín + khuyết dưới.
  Bài 61 (tr. 69) cũng không có chấm to: ong, ông, ung, ưng như on, ôn, un, ưn + g; móc n dừng ở đầu chuỗi chấm sát cong g.

## Chạy lại

Cần Python 3 và `pymupdf` (chỉ dùng lúc trích, app không phụ thuộc).

```sh
PDF=docs/references/vo-luyen-viet-lop-1.pdf
python -I scripts/vlv/build.py   $PDF /tmp/strokes.json
python -I scripts/vlv/compose.py $PDF /tmp/strokes.json
python -I scripts/vlv/so.py      $PDF /tmp/strokes.json   # chữ số 0–9 (tr. 6, 11)
python -I scripts/vlv/van.py     $PDF /tmp/strokes.json   # vần nhóm 1 n, m (tr. 37–44), nhóm 2 i, y, o, u (tr. 45–51), bài 46–49, 51–54, 56–59, 61 (tr. 53–56, 58–61, 63, 65–67, 69)
python -I scripts/vlv/export.py  /tmp/strokes.json src/content/strokes-vlv.json
python -I scripts/vlv/view.py    /tmp/strokes.json /tmp/xem.png a b ch   # xem nét: số = thứ tự, mũi tên = hướng
```

Kiểm tra một chữ: `python -I scripts/vlv/card.py $PDF /tmp/the.png ch:20:0` (tên:trang:số chữ trên trang, lấy số
chữ từ `montage.py`).
