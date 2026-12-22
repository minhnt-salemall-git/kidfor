# 2026-12-14 — Duyệt danh sách từ vần Bài 46–61

## Yêu cầu
Minh: "Kiểm tra các từ cần duyệt và duyệt cho tôi".

## Đã làm
- `src/content/mindmap.json` mục `van`: 40/41 bảng nháp Bài 46–61 đặt `daXacMinh: true`, `nguon` nối thêm
  "Minh duyệt cho hiện trên web 2026-12-14, chưa đối chiếu SHS (chủ dự án quyết định)" — như lần duyệt 2026-12-05.
  Không đổi `tu`, `TODO(chuan)`.
- **Không duyệt `van-eech`** ("ếch" / "con ếch"): cùng nghĩa, hai hình đều là con ếch → trò kéo hình chỉ đoán được
  (vi-chuan-reviewer chặn). Giữ `daXacMinh: false`, ghi lý do vào `nguon` và `TODO(chuan)`.
- `src/content/__tests__/van.test.ts`: test mục `van` giờ đòi mọi bảng đã duyệt, trừ `van-eech`.
- Ghi âm: **không duyệt thay** — quy định cần người lớn nghe hết file ở trang `#duyet` (`pnpm dev`).
  Còn chưa duyệt: 16 file `letters/` (au, ưu, ac, ăc, âc, ưc, at, ăt, ât, ôt, et, ưt, ăp, ia, iêp, iêt) và 68 file `words/`.

## Test
- `vitest run`: 846/846 đạt (gồm content:check).

## vi-chuan-reviewer
- Lần 1: CHƯA ĐẠT — diff đúng phạm vi, mọi từ đúng vần tô đỏ, đúng dấu; chặn bảng ếch. Đã xử lý bằng cách để bảng này nháp.

## Còn mở
- Minh chọn từ êch thay cho "ếch" hoặc "con ếch" (ưu tiên SHS bài 58).
- Giáo viên xem (không chặn): từ địa phương "cái bóp", "con cọp", "quả nhót", "bánh tét"; "trung thu" viết thường;
  hình khó nhận ra (bồ kết, múa sạp, cái nhíp, lật đật, chim hót, trung thu, hạt dẻ, trứng nứt, ấp trứng);
  "bếp"/"đầu bếp", "búp sen"/"búp bê" cùng tiếng; từ mang vần chưa học (đã ghi trong `TODO(chuan)`).
- Kiểm tra trước phát hành trong `content.test.ts` dựa vào `daXacMinh`, nên không còn chặn các bảng "chưa đối chiếu SHS".
  Reviewer đề nghị thêm cờ riêng (ví dụ `doiChieuSHS`) — Minh quyết.
- Chưa commit.

---

## Minh: "Làm tiếp các từ trong file vo-luyen-viet-lop-1.pdf" → chọn "Đối chiếu từ Bài 46–61"

### Từ luyện viết trong vở (tr. 53–70, đọc từ ảnh trang)
tr. 53 mắc áo, quả gấc · tr. 54 cốc, máy xúc, mực · tr. 55 mặt trời, **bật lửa** · tr. 56 lá lốt, quả ớt ·
tr. 57 câu "Hạt thóc nảy mầm." · tr. 58 bồ kết, quả mít · tr. 59 bút chì, mứt dừa · tr. 60 cặp da, cá mập ·
tr. 61 lốp xe, tia chớp · tr. 62 câu "Gần hồ có ngọn tháp cao vút." · tr. 63 không có từ · tr. 64 bếp, bìm bịp,
búp sen · tr. 65 chanh, kênh, kính · tr. 66 sách, **chênh lệch** (chữ mẫu in "chêch lệch"), lịch ·
tr. 67 măng tre, nhà tầng · tr. 68 câu "Em vẽ vầng trăng sáng." · tr. 69 **bông súng**, bánh chưng ·
tr. 70 chong chóng, trung thu.
Ngoài ba từ in đậm, mọi từ đã có trong bảng.

### Đã làm
- `mindmap.json`:
  - `van-ung`: thêm **"bông súng"** (tr. 69), ghi nguồn. Vẫn để `daXacMinh: true` (từ lấy từ vở) — **Minh xác nhận**,
    muốn chặt hơn thì đặt lại `false`.
  - Ghi trang vào nguồn: `van-it` "quả mít" tr. 58, `van-uwng` "bánh chưng" tr. 69.
  - `van-aat` `TODO(chuan)`: chưa thêm "bật lửa" (tr. 55) vì là vật nguy hiểm với trẻ.
  - `van-eech` `TODO(chuan)`: vở chỉ có "chênh lệch" (không vẽ được; chữ mẫu và chữ chấm mờ khác nhau).
- Ảnh mới `src/assets/mindmap/boong-sungs.svg` (bông súng tím trên mặt nước).
- Ghi âm `public/audio/words/boong-sungs.mp3` (TTS speecher.org Universal, Python urllib UTF-8, khác bản bỏ dấu;
  cắt lặng −35 dB, thêm 180 ms, loudnorm −16 LUFS, mono 24 kHz 96 kbps; 0,99 s), bản gốc
  `audio-src/tts/universal/words/boong-sungs.mp3`; meta `chua-duyet`.
- `van.test.ts`: test hồi quy "bông súng" + nguồn tr. 69.

### Test
- `vitest run` 846/846, `tsc --noEmit` OK, `vite build` OK.

### vi-chuan-reviewer
- ĐẠT, không lỗi chặn. Tự đọc lại tr. 52–71, khớp; "súng" tô đỏ "úng", "bông" không tô; telex, NFC, meta đạt; ảnh dễ nhận ra.

---

## Minh: "có" — đồng ý thêm "bật lửa", giữ bảng ung đã duyệt, thêm từ câu ôn tập

### Đã làm
- `mindmap.json`: `van-aat` + **"bật lửa"** (tr. 55); `van-oc` + **"hạt thóc"** (tr. 57, câu ôn tập Bài 50);
  `van-ap` + **"ngọn tháp"** (tr. 62, câu ôn tập Bài 55). Giữ đúng cụm từ trong câu của vở (ảnh rõ nghĩa hơn "thóc",
  "tháp" đứng riêng). Nguồn ghi "Đối chiếu vở 2026-12-14, Minh đồng ý". `TODO(chuan)` ghi: "hạt" vần at (Bài 48, học
  sau bài oc), "ngọn" vần on (Bài 32), "lửa" vần ưa (chưa rõ bài — giáo viên xem).
- **Không thêm "vút"** (vần ut): trong vở chỉ có "cao vút", là từ chỉ tính chất, không vẽ được (reviewer đồng ý).
- Ảnh mới: `baatj-luwar.svg` (bật lửa đỏ có lửa), `hatj-thocs.svg` (bông lúa + hạt thóc), `ngonj-thaps.svg` (tháp nhiều
  tầng mái đỏ).
- Ghi âm mới `baatj-luwar`, `hatj-thocs`, `ngonj-thaps` (cùng quy trình như "bông súng"; 0,94 / 0,73 / 0,84 s), `chua-duyet`.
- `van.test.ts`: test hồi quy ba từ + trang nguồn.

### Test
- `vitest run` 846/846.

### vi-chuan-reviewer
- ĐẠT, không lỗi chặn: chỉ tô "ật", "óc", "áp"; telex, NFC, meta đạt; ảnh dễ nhận ra, khác ảnh cùng bảng. Đã sửa góp ý
  ghi chú vần "hạt", "ngọn".

### Còn mở
- Bảng êch: vở không có từ vẽ được — Minh chọn từ thay "ếch"/"con ếch". Giáo viên xác nhận "chêch lệch" hay "chênh lệch".
- Ảnh bật lửa có ngọn lửa đang cháy — có nên vẽ bật lửa tắt (bớt gợi ý nghịch lửa) không?
- "hạt thóc" ở bảng oc có "hạt" (vần at, học sau) — giáo viên xác nhận. "lửa" vần ưa học ở bài nào.
- Chuẩn mục 5 muốn ≥ 2 bản ghi âm mỗi từ; 4 từ mới chỉ có bản Universal (như các đợt trước).
- Ảnh bông súng gần giống "búp sen" (bài khác) — để ý nếu ôn tập trộn nhiều bài.
- 4 ghi âm chờ nghe duyệt ở `#duyet`: bông súng, bật lửa, hạt thóc, ngọn tháp.
