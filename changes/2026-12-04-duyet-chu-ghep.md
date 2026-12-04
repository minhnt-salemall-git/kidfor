# 2026-12-04 — Ghi nhận duyệt phụ âm ghép

Minh: "m đã duyệt xong" — chọn phạm vi: 11 ghi âm chữ ghép, 26 ghi âm từ chữ ghép, nét 11 chữ ghép. Người duyệt: Minh.

## Đã làm

- `public/audio/letters/meta.json`: ch, gh, gi, kh, ng, ngh, nh, ph, qu, th, tr → `trangThai: da-duyet`,
  `nguoiDuyet: Minh`, `ngayDuyet: 2026-12-04`. Cách đọc giữ nguyên như đã ghi âm (gh "gờ", ngh "ngờ", gi "di", qu "quờ").
- `public/audio/words/meta.json`: 26 file ghi âm từ mới của lượt 9 (caf-phee … truwngs) → đã duyệt như trên.
- `src/content/index.ts`: nét bài chữ ghép mang nguồn `DIGRAPH_SOURCE` (Mẫu chữ QĐ 31/2002 — Minh đối chiếu) thay cho `DRAFT`;
  `soundVerified: true`. TODO(chuan) còn lại: thứ tự bài chữ ghép trong SHS.
- `src/content/__tests__/content.test.ts`: test chữ ghép kiểm tra nguồn đã duyệt và `soundVerified`.

Không đổi: danh sách từ kéo hình (`mindmap.json`, `daXacMinh` vẫn false), các chữ cái đơn, bài dấu thanh.

## Test

- `vitest run`: 246/246. `tsc --noEmit`: OK.
- `release:check`: 11 chữ ghép không còn trong danh sách chặn; vẫn chặn nét nháp của 29 chữ + bài dấu, ghi âm chưa duyệt khác,
  từ sơ đồ chưa duyệt.

## Còn mở

- Thứ tự bài chữ ghép trong SHS; cách gọi gh/ngh/gi/qu theo SHS (giữ TODO(chuan) hẹp — Minh duyệt theo bản ghi).
- vi-chuan-reviewer: ĐẠT, không chặn. Nên sửa: `DIGRAPH_SOURCE` thiếu số trang mẫu chữ / Vở Tập viết.
- Mâu thuẫn cần Minh chốt: nét chữ con trong bài chữ ghép là nét của c, h, g, i, k, n, p, q, t, r (vẫn DRAFT ở bài chữ đơn).
  Duyệt luôn 10 chữ đơn này, hay bài chữ ghép quay về nháp?
- Viết rời 0,5 li, không nét nối — có đúng cách Vở Tập viết 1 trình bày không?
- Danh sách từ kéo hình của chữ ghép (chưa duyệt).

## Cập nhật — tài liệu chuẩn Vở luyện viết 1

Minh đưa `img/vo-luyen-viet-lop-1.pdf` (Vở luyện viết 1, KNTT, tập 1, 105 trang): "tài liệu chuẩn về cách viết các nét,
các chữ, dấu, sử dụng tài liệu này để dựng cho chính xác".

- Tài liệu viết chữ ghép LIỀN có nét nối (ch tr. 20: c nét 1, h nét 2 nối từ đuôi c). Bản viết rời 0,5 li sai →
  nét 11 chữ ghép quay về `DRAFT`; `soundVerified` giữ true (ghi âm đã duyệt). Test chữ ghép kiểm tra lại DRAFT.
- Tài liệu có số thứ tự nét + mũi tên ở chữ mẫu, chữ chấm mờ là chấm tròn vector đặt theo đường tâm nét → lấy được toạ độ thật.
- Thứ tự bài theo tài liệu: Bài 14 ch kh · 17 g gi · 18 gh nh · 19 ng ngh · 22 t tr · 23 th ia · 26 ph qu.
- 246/246, tsc OK. Chờ Minh chốt kế hoạch dựng lại nét.

## Dựng lại nét theo Vở luyện viết 1 (Minh "đồng ý" kế hoạch)

Làm:
- Công cụ `scripts/vlv/` (Python + pymupdf, chỉ dùng lúc trích): lấy tâm chấm của chữ chấm mờ → toạ độ li (1 li = ô nhỏ
  7,0866 pt; đường kẻ 1 = kẻ đậm dưới chữ). Thứ tự nét, điểm đặt bút, hướng đi đọc từ số + mũi tên chữ mẫu, khai báo
  bằng chấm mốc trong `build.py`; giữa hai mốc đi theo chuỗi chấm thật. Chạy lại cho ra file giống hệt từng byte.
- `src/content/strokes-vlv.json` (sinh tự động): 29 chữ cái + 11 chữ ghép (viết liền, có nét nối) + 5 dấu thanh;
  mỗi chữ ghi trang nguồn. p, q lấy từ trang ph, qu (tr. 32) — vở không có bài p, q riêng; ă, â lấy dấu từ "ăn", "ân" (tr. 37).
- `strokes.ts` đọc JSON, bỏ nét vẽ tay. Nét không có mũi tên trong vở (dấu trăng ă, 5 dấu thanh) giữ `DRAFT`.
- `index.ts`: chữ ghép dùng nét của chính nó; thứ tự theo vở ch kh gi gh nh ng ngh tr th ph qu.
- `tracing.ts`: râu ư (hai đầu cách ~0,2 li) không còn bị coi là nét khép kín → vẫn kiểm hướng.

File: `src/content/strokes-vlv.json` (mới), `src/content/strokes.ts`, `src/content/index.ts`, `src/tracing.ts`,
`src/content/__tests__/content.test.ts`, `src/core.test.ts`, `scripts/vlv/*` (mới).

Test (viết trước, đỏ rồi xanh): số nét theo chữ mẫu cho 29 chữ + 11 chữ ghép, nguồn có số trang, râu ơ/ư từ trên xuống
dừng chạm chữ gốc, thứ tự chữ ghép theo vở, tô nét khép kín / chấm / râu ư.
- `vitest run`: 239/239. `tsc --noEmit`: OK.
- `release:check`: không còn chặn nét chữ cái/chữ ghép; còn chặn dấu thanh + dấu trăng (nháp), cách đọc chưa xác minh
  (ă â k q y), ghi âm chưa duyệt, từ sơ đồ chưa duyệt.

Còn mở:
- Hướng viết 5 dấu thanh và dấu trăng (vở không có mũi tên). Dấu nặng mượn vị trí dưới ê của "nghệ".
- Vở xếp chữ ghép xen giữa chữ đơn (vd. ch kh sau u ư) và không có bài ă, â, p, q riêng; app tạm để khối chữ ghép cuối.
- File PDF có bản quyền: chuyển `img/` vào `docs/references/` (gitignore), không commit.
- vi-chuan-reviewer: nét 40 chữ ĐẠT. Chặn: PDF trong `img/` chưa gitignore → đã thêm `img/`, `be-to-chu-agents.zip` vào
  `.gitignore`. Đã sửa: nhãn nguồn p, q ghi "phần p/q của chữ ghép ph/qu"; nét 2 của i đặt bút ở đường kẻ 3 như chữ mẫu.

## Prompt: "dấu sắc chưa có trò kéo hình, lỗi responsive các màn lặp lại"

- Dấu sắc: không tái hiện được. Bản dev tô xong á → vào trò kéo hình 8 từ (cá lá chó cú bé khế sóc nấm), chụp ở
  1353×729, 1920×900, 1024×768, 768×1024, 667×375 đều vừa. Lưu ý: bản build (`pnpm build`/preview) ẩn MỌI danh sách từ
  chưa duyệt (`daXacMinh: false`) — hiện chưa danh sách nào được duyệt. Thêm test: 5 bài dấu đều có trò, 8 từ đúng dấu.
- Màn Ôn tập (giới thiệu, Nối từ, Tìm từ, Ghép chữ, Nhận quà) chưa có bố cục co giãn: nhỏ trên màn rộng, cột Nối từ lệch
  hàng, điện thoại ngang phải cuộn. Thêm class `review` (Review.tsx) + CSS theo đơn vị màn (styles.css). Đã chụp 5 cỡ,
  không nút nào tràn màn.
- File: `src/screens/Review.tsx`, `src/styles.css`, `src/content/__tests__/content.test.ts`, `.gitignore`,
  `scripts/vlv/build.py`, `src/content/strokes-vlv.json`. Test: 240/240, tsc OK.

## Prompt: "Trang chủ web phải là trang danh sách chữ cái"

- `src/App.tsx`: mở app luôn vào màn chọn chữ (trước đây vào thẳng Ôn tập nếu đủ 5 chữ chờ ôn). Ôn tập vẫn được mời khi
  về trang chủ từ màn Thưởng / Phụ huynh / sau Ôn tập (`home()`), không đổi.
- Kiểm tra: dữ liệu đang có bài ôn chờ → tải lại trang vào "Bé chọn chữ nào?". vitest 240/240, tsc OK.
- Câu hỏi: có muốn thêm nút "Ôn tập" trên màn chọn chữ khi có bài chờ ôn không?
