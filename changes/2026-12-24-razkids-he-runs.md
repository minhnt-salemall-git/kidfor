# 2026-12-24 — Sách Raz-Kids "He Runs" (cuốn thứ ba, Level A)

Prompt (Minh): "làm tiếp bài raz_la03_heruns"

## Đã làm
Thêm cuốn **He Runs** theo đúng khung của hai cuốn trước (`changes/2026-12-24-razkids-level-a.md`): một toa, hai bước "Đọc sách" và "Sơ đồ".
Toa đứng sau Spring Weather, trước Hello, Butterfly (thứ tự giáo án: la01, la02, la03, la04).

- **Dữ liệu sách** (`src/content/english.ts`, `HE_RUNS_BOOK`): tên sách và 8 trang chép nguyên văn PDF `raz_la03_heruns.pdf`:
  "He runs to the bus." / train / boat / plane / school / store / pool, trang cuối "He runs home." (không có "to the").
  Từ chính là danh từ cuối câu. Nghĩa tiếng Việt do Claude viết, có `TODO(chuan)` chờ Minh duyệt (xem "Còn mở").
- **Hình** (`src/bookArt.tsx`): 8 hình đồ vật và nơi chốn, 1 bìa, tự vẽ bằng SVG kiểu đồ chơi nhựa, không lấy tranh trong sách:
  - xe buýt trường học vàng; tàu hoả tím có cần lấy điện, kéo một toa, chạy trên đường ray;
  - thuyền buồm thân đỏ trên sóng; máy bay trắng cánh xanh;
  - trường học tường vàng mái đỏ, có đồng hồ và cột cờ; cửa hàng có mái hiên sọc, biển hiệu, tủ kính bày sách;
  - bể bơi có thang và phao; ngôi nhà nhỏ mái cam có ống khói;
  - bìa: cậu bé búp bê áo xanh lá đeo ba lô đỏ, chạy trên đường cong về ngôi nhà.
  Thêm hàm dùng chung cho cuốn này: `Wheel`, `Road`, `Runner` (búp bê đang chạy). Hình cũ của Carlos và Spring không đổi.
- **Âm thanh**: 20 file mới, giọng Anh-Anh `tl=en-GB`, mỗi file 2 bản (thường `audio-src/tts/english-xl/en/`, chậm 85% `audio-src/tts/english-cham/en/`).
  Gồm "He Runs", 8 câu, và các từ he, runs, to, bus, train, boat, plane, school, store, pool, home. "the" đã có từ Spring Weather nên dùng lại.
  Bản thường chép vào `public/audio/en/`. Thêm 20 mục `chua-duyet` vào `public/audio/en/meta.json`.
  Lúc ghi, Minh đang duyệt file ở `#duyet`. Script đọc file, chỉ nối thêm, kiểm file không đổi ngay trước khi ghi.
  Các mục Minh đã duyệt (49) giữ nguyên từng byte.
- **Tài liệu**: thêm ghi chú He Runs và câu hỏi về nghĩa vào mục Raz-Kids của `docs/chuan-tieng-viet.md`.

## File đã đổi
- `src/content/english.ts`: thêm `HE_RUNS_BOOK`, thêm bài `en-book-he-runs` vào `ALL_EN_LESSONS`.
- `src/content/__tests__/english.test.ts`: thêm cuốn mới vào các test sách (nguyên văn, nghĩa, thứ tự, hình, metadata, ghi âm, ẩn bài khi thiếu duyệt).
- `src/bookArt.tsx`: 8 hình, 1 bìa, các hàm vẽ mới.
- `public/audio/en/meta.json`: 20 mục mới. `public/audio/en/*.mp3`: 20 file mới.
- `docs/chuan-tieng-viet.md`: mục Raz-Kids.
- `audio-src/tts/english*/en/`: 20 × 3 file (không nằm trong git).

## Kiểm tra
- Test viết trước: sau khi thêm dữ liệu sách, 3 test hỏng đúng chỗ còn thiếu (hình, metadata, file âm thanh). Thêm hình và âm thanh xong thì qua.
- `vitest run`: 1410/1410 (13 file). `tsc --noEmit` không lỗi. `vite build` thành công.
- Chrome (dev server có sẵn ở cổng 5174), mở trong một tab riêng để không đụng tab duyệt ghi âm Minh đang dùng:
  - Xem 9 hình phóng to. Sửa sau lần xem đầu: tàu hoả trông giống xe buýt màu tím (thêm cần lấy điện, toa kéo theo); nước dưới thuyền tràn
    ra sát mép ô (bo lại trong khung); cậu bé ở bìa to quá, tay đè lên vệt gió (thu nhỏ, dời vệt gió).
  - Đo 6 cỡ màn (1024×768, 768×1024, 390×844, 360×640, 844×390, 640×360) ở trang "He runs to the school." (câu dài nhất) và ở sơ đồ:
    không tràn, không cuộn, ô không chồng nhau, chữ vừa ô, thẻ hình nằm trong khay. Ở 640×360, câu dài nhất xuống 3 dòng nhưng vẫn nằm trọn trong trang.
  - Chơi trọn ván: 8 hình vào đúng ô, hiện "Hooray! You did it!". "Thuyết trình" đọc đúng thứ tự (tên sách, bus, train…), bấm "Dừng" thì dừng.
  - Bìa trên toa tàu (76 px) vẫn nhìn rõ. Toa "He Runs" rộng như toa thường.
- Không gọi vi-chuan-reviewer: bài tab Tiếng Anh, theo lời Minh dặn ngày 24/12/2026.
- `/code-review low` (3 file đã đổi): không báo lỗi, nhưng chạy rất ngắn (4 lệnh, 19 giây), nên chưa coi là đã được review kỹ.

## Còn mở
- **Nghe duyệt 20 file mới ở `#duyet`** (mục Tiếng Anh). Bản build ẩn toa He Runs cho tới khi duyệt đủ. Nghe kỹ các từ đọc riêng
  "he", "to", "runs": "to" đọc rời nghe giống "two".
- **Nghĩa tiếng Việt** chờ Minh duyệt: bus "xe buýt", train "tàu hoả", boat "thuyền", plane "máy bay", school "trường học",
  store "cửa hàng" (tranh sách là hiệu sách; hay ghi "hiệu sách"?), pool "bể bơi", home "nhà" (câu là "chạy về nhà"; hay ghi "về nhà"?).
- Còn 4 cuốn chưa làm: Vegetables, I Love Flowers, My Room, Going Places. Hello, Butterfly và I Save Money chưa có bước đọc sách.
  Buổi 19 (ôn tập) và buổi 20 (kiểm tra) chưa làm.
