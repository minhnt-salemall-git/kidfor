# 2026-12-22 — Tab Vần: Bài 66–79; tab Đọc: bài đọc ôn vần 62–79

## Yêu cầu
Minh: "số bài từ Bài 66 theo vở và Tạo bài đọc với vần ghép 62->79 thêm cho phần đọc đoạn văn theo các từ đã học để ôn luyện".

## Đã làm

### 1. Số bài theo vở
`src/content/van.json`: từ Bài 66 đổi số bài và cách ghép vần theo tiêu đề trang vở (tr. 78–102). Sáu vần oay, oao, oang, oăng, oanh,
oach không có trang riêng trong vở tập 1 → `bai: null`, chưa có nét, chưa hiện. Vẫn đủ 125 vần.

### 2. 27 vần mới (Bài 66–79)
- `scripts/vlv/van.py`, `mau.py` (mới), `README.md`, `strokes-vlv.json` (+27 mục, 135 mục cũ giống hệt).
- Bài 66–69 (tr. 78–84): có chữ chấm mờ, làm như các đợt trước.
- Bài 71–79 (tr. 89–102): vở không in chữ chấm mờ. Nét lấy từ đường tâm của **chữ mẫu** trong vở, thưa lại 0,18 li.
- Ngắt nét (đề xuất của Claude, mọi nét còn `nhap`): uô, ươ = u + ô/ơ, chữ sau đặt bút ở điểm khép vòng o; oa… có nét nối như oc;
  oe nối liền vào vòng khuyết e; uê, uyên, uyêt: ê đặt bút ở đầu vòng khuyết như iê, yê; ươ: râu ư rồi râu ơ.
- Bảng tô rộng thêm cho vần dài (`boardWidth` trong `board.ts`; `Trace.tsx`): uông, ương 11 li, uyên 12 li; vần khác giữ 10 li.
- `mindmap.json`: 27 bảng nháp, 63 từ. **In đậm** = từ trong vở. 52 ảnh SVG mới, 11 từ dùng lại ảnh và ghi âm đã có.

| Bài | Vần | Từ |
| --- | --- | --- |
| 66 | uôi | **con suối**, **buổi sáng**, chuối |
| 66 | uôm | **cánh buồm**, **quả muỗm** |
| 67 | uôc | **ngọn đuốc**, **viên thuốc**, cái cuốc |
| 67 | uôt | chuột, **tuốt lúa** |
| 68 | uôn | **cuộn chỉ**, chuồn chuồn |
| 68 | uông | **quả chuông**, **buồng chuối**, rau muống |
| 69 | ươi | **quả bưởi**, **tươi cười**, lưỡi |
| 69 | ươu | **ốc bươu**, **chim khướu**, con hươu |
| 71 | ươc | thước, cái lược |
| 71 | ươt | **lướt ván**, cầu trượt |
| 72 | ươm | bướm, hạt cườm |
| 72 | ươp | **giàn mướp**, ướp cá |
| 73 | ươn | **khu vườn**, con lươn, con vượn |
| 73 | ương | **con đường**, gương, giường |
| 74 | oa | hoa, cái loa, chìa khoá |
| 74 | oe | **chích choè**, xoè tay |
| 76 | oan | đoàn tàu, máy khoan |
| 76 | oăn | **tóc xoăn**, dây xoắn |
| 76 | oat | hoạt hình, đoạt cúp |
| 76 | oăt | **nhọn hoắt**, chỗ ngoặt |
| 77 | oai | **khoai**, xoài, điện thoại |
| 77 | uê | **vạn tuế**, hoa huệ |
| 77 | uy | **tàu thuỷ**, huy hiệu |
| 78 | uân | **tuần tra**, mùa xuân |
| 78 | uât | **võ thuật**, ảo thuật |
| 79 | uyên | thuyền, bóng chuyền |
| 79 | uyêt | trăng khuyết, tuyết rơi |

### 3. Tab Đọc (mới)
- `src/content/doc.json`: 17 đoạn, 3–5 câu: mỗi bài vần 62–79 một đoạn, thêm hai đoạn ôn ở Bài 70 và 75. Câu do Claude soạn, không lấy câu
  của SHS hay vở (chuẩn mục 1).
- `src/doc.ts`, `mindmap.ts` (`splitSyllable`, `rhymeOf`): tách vần, tìm tiếng có vần chưa học.
- `src/screens/Doc.tsx`: vần → từ có hình → đoạn văn; chạm đâu nghe đó, 🔊 đọc cả bài, câu đang đọc tô nền; phần vần tô đỏ. Không chấm giọng
  đọc vì app không dùng micro. Bấm "Bé đọc xong rồi" thì bài có ★ (`db.ts`, bảng `meta`), trang phụ huynh đếm số bài.
- `audio.ts`: `say`, `hush` (đọc câu dài, câu sau cắt câu trước).
- `Picker.tsx`, `App.tsx`, `Parent.tsx`, `strings.ts`, `styles.css`. Bản build chỉ hiện đoạn `daXacMinh: true`; chưa có đoạn nào thì ẩn cả tab.
- Trang duyệt có thêm mục "Bài đọc" (`src/dev/duyet.ts`, `DuyetAudio.tsx`, `tools/xu-ly-ban-tts.sh`).

### 4. Ghi âm
138 bản TTS speecher.org Universal: 52 từ (`words/`), 86 câu và tên bài (`doc/`). Bản nào cũng khác bản bỏ dấu. meta `chua-duyet`.

### 5. Sửa kèm
- Điện thoại dọc: tên vần dài và "Ngh ngh" làm thanh đầu màn tô tràn ngang; màn xoay ngang dư 2 px. Đã sửa trong `styles.css`.
- `core.test.ts`: test tô mẫu gọi `expect` ở từng bước nên quá 5 s khi máy bận; gom lỗi rồi so một lần, vẫn kiểm từng bước.

## Test
- `doc.test.ts` (mới): mọi tiếng trong đoạn đều có vần đã học tới bài đó; đoạn đủ vần của bài; có ghi âm và metadata đúng chữ. Test này bắt
  được đoạn Bài 70 thiếu vần của Bài 67 → thêm "luộc ngô".
- `van.test.ts`: số bài mới, trang nguồn, số nét, uô/ươ, oa/oe, uê/uyên/uyêt, bề ngang bảng.
- `content.test.ts` bắt được nét hất của ươu đi lố 0,01 li rồi quay lại → sửa mốc.
- Mở bằng Chrome ẩn trên dev server ở 1024×768, 390×844, 360×640, 844×390: không tràn, không gửi yêu cầu ra ngoài, không lỗi console.

## Còn mở
- Minh duyệt: 27 bảng từ, 17 đoạn đọc, 138 ghi âm (`#duyet`). Bản build chưa hiện các phần này; riêng bài tô 27 vần thì hiện ngay như các đợt trước.
- Giáo viên xem: cách ngắt nét các vần chỉ có chữ mẫu (nhất là oa có nét nối riêng, oe liền); thứ tự râu ư → râu ơ → chấm i.
- TODO(chuan): oay, oao, oang, oăng, oanh, oach và Bài 81, 82 nằm ở đâu trong SHS.
- Tab Đọc chưa có câu hướng dẫn riêng bằng giọng nói (đang dùng câu chung của trang chọn bài).
- Bài 62–64 (`changes/2026-12-22-van-bai-62-64.md`) và phần này chưa commit.

## vi-chuan-reviewer và /code-review
- Lần đầu KHÔNG ĐẠT, 2 lỗi chặn, đã sửa:
  - Ghi sai trang nguồn của 10 từ (từ nằm ở trang "tt" kế tiếp) → sửa `mindmap.json` và số chép cứng trong test.
  - Vòng o của uôi, uôc, ươi, ươu rẽ sang chấm đuôi u (0,07 li) → sửa mốc, bỏ điểm lặp, thêm test hồi quy.
- Góp ý đã sửa: uôm, uôn, uông có vòng nhỏ ở điểm khép o đúng chuỗi chấm của vở; vẽ lại ốc bươu, con lươn, buồng chuối, đoạt cúp; đoạn đọc
  Bài 62, 76, 77 (tạo lại 6 ghi âm); ghi nguồn "chuột, thước, hoa, thuyền" là rút gọn từ từ trong vở.
- Chưa sửa, cần Minh quyết: on, ôn, om, ôm, ong, ông cũ cũng thiếu vòng nhỏ ở điểm khép o; râu ư ở ưi, ưu, ươi, ươu dừng cách thân u ~0,15 li
  (đúng chuỗi chấm của vở, khác chữ mẫu).
- Giáo viên xem thêm: dấu ngoặc kép, hai chấm, chấm than trong bài đọc bé đã học chưa; "muỗm, khướu, hoa huệ, vạn tuế" có lạ với bé không;
  ảnh "viên thuốc" có dễ tưởng là kẹo không.
- `/code-review low`: 1 lỗi ở `Doc.tsx` (đang lưu mà màn đóng thì app tự nhảy trang; lưu lỗi thì nút kẹt) → đã sửa.
- Duyệt lại: ĐẠT. Siết test vòng nhỏ (kiểm theo x), hạ tay chạm cúp ở `ddoatj-cups.svg`. Sau cùng: toàn bộ 1177 test đạt, `tsc` và `vite build` OK.
