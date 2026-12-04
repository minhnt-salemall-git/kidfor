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

## Chạy lại

Cần Python 3 và `pymupdf` (chỉ dùng lúc trích, app không phụ thuộc).

```sh
PDF=docs/references/vo-luyen-viet-lop-1.pdf
python -I scripts/vlv/build.py   $PDF /tmp/strokes.json
python -I scripts/vlv/compose.py $PDF /tmp/strokes.json
python -I scripts/vlv/export.py  /tmp/strokes.json src/content/strokes-vlv.json
python -I scripts/vlv/view.py    /tmp/strokes.json /tmp/xem.png a b ch   # xem nét: số = thứ tự, mũi tên = hướng
```

Kiểm tra một chữ: `python -I scripts/vlv/card.py $PDF /tmp/the.png ch:20:0` (tên:trang:số chữ trên trang, lấy số
chữ từ `montage.py`).
