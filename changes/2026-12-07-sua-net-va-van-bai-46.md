# 2026-12-07 — Sửa 3 nét chữ cái đi ngược hướng; Tab Vần Bài 46 (ac, ăc, âc)

## Yêu cầu
Minh: "fix lỗi này [đ nét 2, s nét 1, gh nét 1 có thể đi ngược hướng] và làm tiếp Bài 46 (ac, ăc, âc)".
Tiếp theo `2026-12-07-van-bai-47.md`.

## 1. Sửa nét chữ cái (scripts/vlv/build.py)
Nguyên nhân đều do mốc khai báo, không phải chấm của vở:
- **s** nét 1: hết vòng nhỏ (0,86; 2,15) công cụ tìm đường ngắn nhất tới đầu nét cong phải nên **đi ngược lại cả vòng**
  (gấp 180°). Thêm cú pháp mốc `~k.i` = bước thẳng sang chấm kề (không tìm đường): `0.0 0.-1 ~0.11 1.0 1.-1` — qua chấm
  giao (1,0; 1,99) như chữ chấm mờ tr. 27.
- **đ** nét 2: mốc `1.6` (chấm gạch ngang 4,16; 3,01) → `1.5` (chấm nét sổ 4,0; 3,01). Bỏ đoạn lệch 0,17 li.
- **gh** nét 1: khép vòng g `3.20 → 0.4` thay vì lên chấm nét khuyết `0.3` rồi lùi.
- `strokes-vlv.json`: chỉ 3 nét này đổi (mất điểm lố).
- Test viết trước (`content.test.ts`): không nét nào (chữ, chữ ghép, dấu, chữ số, vần) gấp ngược quá 120° — trước khi
  sửa báo đúng 3 chỗ `dd nét 2`, `s nét 1`, `gh nét 1`.

## 2. Bài 46 (Vở luyện viết tr. 53)
- Chữ chấm mờ đủ 3 vần. Chấm to ac: đặt bút a (3,75; 1,72), **điểm nối** (5,0; 1,01) = cuối móc a, đặt bút c (6,23; 1,75),
  dừng (6,48; 0,52) → dựng như uc: a (cong kín + móc ngược dừng ở điểm nối) + c đặt bút lại. ăc + trăng, âc + mũ theo chữ
  chấm mờ. Nét: ac 3, ăc 4, âc 5. Mọi nét `nhap`.
- `van.py`: `a_c`; `no_backtrack` bỏ thêm chấm trùng ở **cuối** nét (cụm vẽ 2 lần chấm nối) → 20 nét vần cũ mất 1 điểm
  trùng cuối, cùng hình (hết mũi tên lạ cuối nét trên `view.py`). Thử bỏ mọi chấm trùng thì đổi giữa nét oi… → không làm.
- `mindmap.json` (nháp, `daXacMinh: false`):

| Vần | Từ |
| --- | --- |
| ac | bác sĩ, lạc đà, củ lạc |
| ăc | mắc áo (có trong vở tr. 53), tắc kè |
| âc | quả gấc (có trong vở tr. 53), bậc thang (mang vần ang — Bài 59) |

- **oc**: "móc áo" → **"móc câu"** — ảnh mắc áo chuyển cho "mắc áo" (vở dùng từ này cho ăc), tránh 2 bảng cùng một ảnh.
  Bỏ `words/mocs-aos.mp3`.
- 7 ảnh mới: bác sĩ, lạc đà, củ lạc, tắc kè, quả gấc, bậc thang, móc câu; `mocs-aos.svg` → `mawcs-aos.svg`.
  "quả gấc" vẽ lần đầu giống quả dâu → vẽ lại vỏ gai + nửa quả ruột đỏ.
- 8 ghi âm TTS speecher.org Universal (cùng cách xử lý đợt bài 47), meta `chua-duyet`.
- Test `van.test.ts`: 42 vần, trang 53, ac/ăc/âc vào test hướng nét c và "móc dừng ở chấm nối".

## Test
- `npx vitest run`: 599/599. `tsc --noEmit`: OK. `vite build`: OK.

## vi-chuan-reviewer: ĐẠT (bản dev), không lỗi chặn
Đã làm theo góp ý: thêm dòng lỗi "nét đi ngược hướng" vào `docs/chuan-tieng-viet.md` mục 7 (trỏ tới test hồi quy);
ghi nguồn "quả gấc" có trong vở; trả `build.py` về xuống dòng CRLF như cũ (diff còn 17 dòng).
Chưa làm: bỏ chấm trùng ở đầu / giữa nét vần (vô hại, hình đúng, test qua) — để việc riêng vì đổi nhiều nét cũ.
Câu hỏi cho giáo viên: ngắt nét a → c; chiều viết dấu trăng (vở không có mũi tên); từ SHS bài 46, thay "bậc thang"?;
"móc câu" cho oc có hợp không.

## Còn mở
- TODO(chuan): ngắt nét a → c (như u → c, o → c) chờ giáo viên.
- Từ nháp cần đối chiếu SHS bài 46; "bậc thang" mang vần chưa học; ăc, âc chỉ 2 từ.
- 8 ghi âm chưa duyệt (trang `#duyet`); chỉ 1 bản Universal.
- Chưa commit.
