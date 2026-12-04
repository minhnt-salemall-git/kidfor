# 2026-12-03 — Trò "Sơ đồ từ" (mindmap kéo hình vào đúng chữ) sau mỗi bài chữ

## Làm gì

- Luồng mới: Tô chữ xong → **Sơ đồ từ** (nếu chữ có danh sách từ) → Thưởng. Chữ chưa có danh sách thì đi thẳng tới Thưởng
  (không tự nghĩ từ — nguyên tắc 2).
- Màn hình theo ảnh mẫu `img/image.png`: chữ vừa học ở giữa (ô xanh), 8 hình elip xung quanh có mũi tên đỏ, mỗi ô có từ
  (chữ vừa học tô đỏ, kể cả khi mang dấu thanh: "quà" tô "à"; "â/ă" không bị tính là "a") và khung nét đứt để thả hình.
  Khay hình ở dưới, xáo không trùng vị trí. Đếm "x / 8", nút 🔊 hướng dẫn, "Chơi lại", ⬅ về trang chọn chữ.
- Hai cách chơi: **kéo thả** (pointer events, chạy được trên cảm ứng) hoặc **chạm hình rồi chạm ô**. Thả sai → hình rung,
  quay về khay, lời động viên (cam, không đỏ); thả đúng → hình vào ô, lời khen, phát `words/<id>`. Chạm ô chữ cũng phát âm từ.
- Dữ liệu chữ a (do chủ dự án đưa): ca, cá, gà, na, bà, quà, ngan, ngà — `src/content/mindmap.json`, `daXacMinh: false`.
- 8 ảnh SVG tự vẽ (không lấy từ sách, không tải ngoài) trong `src/assets/mindmap/<id>.svg`, id theo Telex.
  Vite nhúng thành data URI → hợp CSP `img-src 'self' data:`.
- Sửa kèm: `.feedback` thêm `pointer-events: none` — trước đó khung lời khen che khay hình và nuốt mất lần chạm.

## File

- Mới: `src/mindmap.ts`, `src/mindmap.test.ts`, `src/screens/Mindmap.tsx`, `src/content/mindmap.json`, `src/assets/mindmap/*.svg` (8)
- Sửa: `src/App.tsx`, `src/screens/Trace.tsx`, `src/content/index.ts`, `src/content/strings.ts`, `src/styles.css`,
  `src/content/__tests__/content.test.ts`

## Test

- `src/mindmap.test.ts`: xếp vòng, tô chữ vừa học (có dấu thanh / phân biệt a-ă-â), kết quả thả, tìm ô dưới ngón tay.
- content:check: mỗi chữ có nguồn, 2–8 từ, không trùng, NFC, chữ thường, từ chứa chữ vừa học, có ảnh, SVG không link ngoài;
  `release:check` chặn danh sách chưa đối chiếu SHS.
- `vitest` 154/154, `tsc` OK. Thử trên trình duyệt 1180×820: kéo sai bị từ chối, kéo đúng / chạm-chạm được tính, 8/8 → Thưởng.

## Câu hỏi mở

- TODO(chuan): danh sách từ của chữ a chưa đối chiếu SHS bài 1. Bé mới học chữ a mà các từ đã có c, g, n, b, qu, ng — giữ hay
  chỉ dùng từ trong bài 1–3?
- "ca" (cái ca) và "ngà" (ngà voi) dễ nhầm hình với "cốc" và "voi" — cần người duyệt xem hình có đủ rõ.
- Chưa có ghi âm `words/<id>.mp3` cho 8 từ và `help/mindmap.mp3` — hiện im lặng (cấm TTS).
- Các chữ khác chưa có danh sách từ → trò này chưa hiện; cần chủ dự án/giáo viên cung cấp.

## Review (vi-chuan-reviewer): CHƯA ĐẠT → đã sửa phần chặn

- Đã sửa: `mindmapWords()` theo cách của `audio.ts` — bản dev hiện danh sách chưa duyệt để người lớn xem; **bản build chỉ hiện
  danh sách `daXacMinh: true`**, nếu không thì Tô chữ đi thẳng sang Thưởng. Hiện chữ a chưa duyệt → bản build chưa có trò này.
- Đã sửa: "Chơi lại" thành `line(...)` có ghi âm `help/play-again`.
- Còn mở (theo reviewer):
  - `release:check` chỉ chạy khi gọi riêng, chưa gắn vào `build` (giống chặn ghi âm hiện có).
  - "Kéo hình vào đúng **chữ**" hay "đúng **từ**"? Ô đích là từ. Đang giữ câu theo ảnh mẫu, chờ giáo viên chốt.
  - `marks()` so từng ký tự: khi thêm chữ n/g/u sẽ tô nhầm n, g trong "ng", "gh", "gi" và u trong "qu" — cần quy tắc chữ ghép
    và test trước khi thêm chữ thứ hai.
  - Font hệ thống ra chữ a hai tầng, khác mẫu chữ viết (a một tầng) — giống Picker/Trace hiện nay.
  - Tô đỏ cả "à" (gồm dấu huyền) có đúng cách dạy không? "na" (Bắc) / "mãng cầu" (Nam): bộ sách dùng từ nào?
  - Dấu huyền (bài 2) và dấu sắc (bài 3) học sau chữ a — 5/8 từ mang thanh bé chưa học.

## Lượt 2 (cùng ngày) — quyết định của Minh

- Câu hướng dẫn đổi thành **"Kéo hình vào đúng từ"**.
- Giữ tô đỏ cả chữ mang dấu thanh ("à" trong gà, bà, quà, ngà); giữ 8 từ có dấu.
- Chữ ở giữa sơ đồ hiện **cả hai kiểu**: chữ in "a" (vàng) và chữ viết tay một tầng (trắng). Chữ viết tay vẽ từ chính dữ liệu nét
  bé vừa tô (`BOARD_STROKES`), không lấy từ font máy tính.
- **Bỏ luật cấm TTS** (Minh chọn). Luật mới trong CLAUDE.md và chuẩn mục 5: được dùng file mp3 tạo bằng TTS, ghi nguồn trong meta.json,
  người lớn nghe duyệt trước khi phát hành; không gọi TTS lúc app chạy.
- Ghi âm tạo trên speecher.org, 2 giọng: "Vietnamese (Universal)" và "Lan". Giọng Lan chỉ dài 0,24–0,31 s/từ, nghi bị cắt cụt →
  app dùng **Universal**. Đã cắt khoảng lặng, loudnorm −16 LUFS, mono 24 kHz 96 kbps.
  - `public/audio/words/{ca,cas,gaf,na,baf,quaf,ngan,ngaf}.mp3`, `public/audio/help/{mindmap,play-again}.mp3` + `meta.json` (`chua-duyet`).
  - Bản gốc 2 giọng: `audio-src/tts/{universal,lan}/` (không đóng gói). Trang nghe đối chiếu: `audio-src/kiem-tra-tu.html`.
- Test mới: mỗi từ / câu hướng dẫn có mp3 + meta khớp chữ; `release:check` chặn ghi âm từ/hướng dẫn chưa duyệt.
- `vitest` 156/156, `tsc` OK.

## Câu hỏi mở (lượt 2)

- Cần người nghe 10 file (`audio-src/kiem-tra-tu.html`) và điền người duyệt / ngày duyệt — trước đó bản build vẫn im lặng.
- Mỗi âm theo chuẩn cần ≥ 2 bản để chọn: hiện có 2 giọng khác nhau, nhưng luật "một giọng cho cả app" — chọn Universal hay Lan?
- Ghi âm chữ cái hiện là giọng người (hn_bang_chu_cai.mp3), từ là giọng TTS → app chưa đúng "một giọng". Có tạo lại chữ cái bằng TTS không?
  (TTS đọc chữ đơn dễ đọc tên chữ "bê" thay vì âm "bờ".)
- Lời khen / động viên / hướng dẫn khác (`praise/`, `encourage/`, `help/pick`…) vẫn chưa có file.

## Review lượt 2 (vi-chuan-reviewer)

- Mã nguồn, dữ liệu, chặn phát hành: ĐẠT. Chặn duy nhất: chuẩn mục 5 tự mâu thuẫn (vẫn ghi "giọng người thật", quy tắc 2 bản) → đã viết lại
  mục 5: giọng người **hoặc** TTS đã duyệt; một giọng cho cả app là mục tiêu phát hành (đang `[XÁC MINH]`); `nguoiDoc` với TTS;
  quy tắc 2 bản áp dụng cho TTS (2 giọng/thiết lập, bản không chọn để trong `audio-src/`).
- Reviewer nhắc: `Written` dùng nét chữ a đang là bản nháp (`DRAFT`) — lỗi có từ trước, giờ hiện thêm ở màn Sơ đồ từ.
- Reviewer nhắc: dòng cuối CLAUDE.md `![alt text](image.png)` trỏ tới file không có — dòng do người dùng thêm, chưa động vào.

## Lượt 3 — mở trò cho các chữ và dấu thanh, đợt 1

Minh chọn: vẽ SVG theo đợt; Claude soạn nháp danh sách từ (`daXacMinh: false` → chỉ hiện ở bản dev).

- **Đợt 1:** 7 chữ đã đối chiếu SHS (b, c, e, ê, o, ô, ơ) + 5 dấu thanh. Dấu gắn vào bài theo bảng mục 6
  (`lessons.json` thêm trường `dau`): b → huyền, c → sắc, o → hỏi, ô → nặng, ơ → ngã. Tên dấu lấy từ `noiDung` của bài
  (bài 7 ghi "dấu chấm", nên hiện "dấu chấm", không tự đổi thành "dấu nặng").
- Luồng: Tô chữ → sơ đồ chữ → (nếu bài có dấu) sơ đồ dấu → Thưởng.
- `marks()`: chữ ghép là một khối (ngh, ng, nh, gh, kh, ph, th, tr, ch, qu, gi đầu; ng, nh, ch cuối) — học n không tô n trong "ng",
  học c không tô c trong "ch"; chế độ dấu tô nguyên âm mang dấu. Test hồi quy trong `src/mindmap.test.ts`.
- Tên ảnh/ghi âm tự sinh theo Telex (`telex()`, có test) — `mindmap.json` chỉ còn ghi chữ.
- Ô giữa sơ đồ dấu: dấu vẽ bằng SVG (font máy đặt `◌̀` lệch) + tên dấu. TODO(chuan): đối chiếu hình dấu với mẫu chữ.
- 72 ảnh SVG mới (tổng 80), dùng chung giữa các bài (ví dụ "cá" cho a, c, dấu sắc). Đã sửa sau khi xem: cổ cò, quả khế, ốc, vở (thêm ô li).
- Ghi âm: 72 từ + 5 tên dấu, TTS speecher.org 2 giọng; giọng Lan vẫn cụt (TB 0,24 s/từ) → dùng Universal (TB 0,79 s).
  `public/audio/words/` (80), `public/audio/tones/` (5) + meta.json `chua-duyet`. Trang nghe: `audio-src/kiem-tra-tu.html` (87 mục).
- Test: 162/162, `tsc` OK. Chạy thử 1180×820: sơ đồ b (8/8) → sơ đồ dấu huyền (8/8) → Thưởng.

### Danh sách nháp (cần giáo viên duyệt)

| Bài | Từ |
| --- | --- |
| b | bà, bò, bé, bi, bóng, bút, bướm, bơ |
| c | cá, cò, cờ, cua, cú, cam, cây, cốc |
| e | xe, mẹ, ve, kẹo, kem, mèo, len, vẹt |
| ê | dê, bê, ếch, lê, khế, nến, ghế, lều |
| o | chó, thỏ, voi, nho, ong, sóc, lọ, cỏ |
| ô | ô, bố, hổ, ốc, tôm, chổi, gối, trống |
| ơ | cờ, nơ, vở, phở, cơm, dơi, lợn, ớt |
| dấu huyền | gà, bà, bò, cò, mèo, dừa, rùa, đèn |
| dấu sắc | cá, lá, chó, cú, bé, khế, sóc, nấm |
| dấu hỏi | thỏ, cỏ, hổ, rổ, chổi, phở, vở, tủ |
| dấu ngã | mũ, đũa, sữa, võng, ngỗng, gỗ, lưỡi, rễ |
| dấu chấm (nặng) | mẹ, kẹo, lọ, lợn, ngựa, vịt, quạt, chuột |

### Câu hỏi mở (lượt 3)

- Từ nháp chứa chữ/dấu bé chưa học (khó tránh với bài đầu) — giáo viên chọn lại theo SHS.
- Từ dễ nhầm hình: bê/bò, vịt/ngan/ngỗng, cốc/ca, lọ, rễ, lưỡi, gỗ — cần người xem ảnh.
- "cờ" vẽ cờ đỏ sao vàng — có giữ không?
- Đợt 2: 21 chữ chưa đối chiếu SHS (ă, â, d, đ, g, h, i, k, l, m, n, p, q, r, s, t, u, ư, v, x, y).

### Review lượt 3 (vi-chuan-reviewer): ĐẠT

- Đã sửa theo góp ý: "gi" chỉ là chữ ghép khi sau nó là nguyên âm ("giỏ"); "gìn" → g + ì + n. Thêm test hồi quy, và test
  content kiểm mỗi từ của bài dấu tô được ít nhất một chữ mang dấu. 162/162.
- Reviewer hỏi: bài 7 là "dấu chấm" hay "dấu nặng"? Bảng mục 6 ghi "dấu chấm" (đã đối chiếu) nên app đang theo; cần chụp trang SHS.
- Reviewer gợi ý thay từ khó vẽ / dễ nhầm: rễ, lọ, ve, lưỡi, bơ (2 nghĩa), ô (trùng chữ giữa sơ đồ), bê (đọc giống tên chữ b), ca/cá.

## Lượt 4 — màn hình nhỏ

- Lỗi: màn nhỏ không thấy khay ảnh, không cuộn được (sơ đồ chiếm hết chiều cao, khay bị đẩy ra ngoài).
- Sửa (`Mindmap.tsx` thêm khung `.mm-body` / `.mm-stage`; `styles.css`):
  - Sơ đồ co theo chỗ trống bằng container query (`width: min(100cqw, 160cqh)`, giữ 16:10); chữ trong sơ đồ tính theo `cqw`.
  - `max-height: 760px` hoặc `max-width: 900px`: khay ảnh thành **cột phải** 2 × 4, ảnh tự co để 8 ảnh vừa khít — không cần cuộn
    (cuộn và kéo cùng một ngón tay dễ làm bé rối). Nút tiêu đề nhỏ lại.
  - Màn dọc hẹp: khay 4 × 2 ở dưới.
- Kiểm tra (Playwright): 667×375, 844×390, 1024×600, 390×844, 1180×820 — đủ 8 ảnh và 8 ô nằm trọn trong màn, không cuộn,
  kéo thả 1 hình vào đúng ô được tính. 162/162 test, `tsc` OK.
- Không đổi chữ/âm/nội dung → không cần vi-chuan-reviewer.

## Lượt 5 — cột phải có thanh cuộn (theo yêu cầu Minh)

- "Cột phải thừa" trong ảnh Minh gửi: là cửa sổ Chrome của Playwright với khung nhìn bị ép 1180×820 lúc chạy thử
  (app chỉ vẽ trong 1180px, và vì "màn lớn" nên hiện khay ở dưới). Đã đóng cửa sổ đó.
- Đổi màn nhỏ: khay ảnh ở cột phải, thẻ ảnh cao cố định 88px, cột **có thanh cuộn** (`overflow-y: auto`) thay cho ép ảnh co nhỏ.
  Cảm ứng: `touch-action: pan-y` — vuốt dọc trong cột là cuộn, kéo ngang sang trái là kéo ảnh.
- Kiểm tra: 1353×640 (cỡ cửa sổ của Minh) cột phải đủ 8 ảnh; 667×375 và 844×390 cột cuộn được, cuộn xuống rồi kéo đủ 8/8;
  390×844 (dọc) khay dưới 4 × 2. 162/162 test, `tsc` OK.
- Chưa thử trên máy cảm ứng thật (Playwright chỉ giả lập chuột).

## Lượt 6 — bài tô dấu thanh trên ô li (Minh: "tự tạo dấu thanh và bài học, viết trên ô li như chữ cái")

- Nét dấu: `toneOn()` trong `src/content/strokes.ts`, nét `kind: 'tone'`, `source: DRAFT` + TODO(chuan) — theo đúng cách các
  nét chữ đang làm: chỉ là bản nháp, `release:check` chặn cho tới khi giáo viên đối chiếu mẫu chữ 2002.
  Huyền: trên trái → xuống phải; sắc: trên phải → xuống trái; hỏi: móc không chấm; ngã: gợn sóng trái → phải; nặng: chấm dưới
  chữ (như chấm i). Cao/rộng ≤ 1,2 li, cách đỉnh chữ ~0,5 li (đã nâng lên sau khi thấy dấu huyền sát nét móc a).
- Bài học (`TONE_LESSONS`, `LESSONS` trong `src/content/index.ts`): mỗi dấu một bài, ngay sau chữ của bài trong SHS;
  bé tô cả tiếng: chữ gốc → dấu phụ → dấu thanh sau cùng (mục 4): à (bài b), á (bài c), ỏ (o), ộ (ô), ỡ (ơ).
  Tên dấu lấy từ tên bài ("dấu chấm" cho bài 7). TODO(chuan): việc chọn tiếng để tô là đề xuất, cần giáo viên xác nhận.
- Màn: chọn bài hiện ô dấu (nền vàng) xen giữa chữ; màn tô hiện "à dấu huyền", nghe `tones/<dấu>`; Thưởng hiện tiếng + tên dấu;
  "Chữ tiếp" đi theo `LESSONS`. Trò kéo hình của dấu chuyển sang sau bài tô dấu (bài chữ chỉ còn sơ đồ chữ).
  Ôn tập 5 từ chỉ tính bài chữ; màn phụ huynh đếm riêng "x/29 chữ, y/5 dấu thanh".
- Test mới (`content.test.ts` "bài tô dấu thanh"): mỗi dấu một bài đúng chỗ; tiếng đúng dấu, NFC; thứ tự base → mark → tone,
  đúng 1 nét dấu; dấu nhỏ và đúng vị trí (trên chữ / nặng dưới đường kẻ 1); nằm trong bảng; tô theo nét thì xong bài;
  chốt phát hành chặn nét nháp. 188/188, `tsc` OK.
- Sau khi xem ảnh: nới dấu ngã (rộng 1,1 li, sóng 0,22) và dấu hỏi cho dễ thấy; dấu chấm (nặng) vẫn bị chấm "bắt đầu" che
  (giống chấm chữ i hiện nay) — để giáo viên xem.
- Chạy thử Playwright: tô 5 bài dấu (à, á, ỏ, ộ, ỡ) → sang đúng sơ đồ dấu; màn chọn bài hiện ô dấu nền vàng xen đúng chỗ.

### Review lượt 6 (vi-chuan-reviewer): ĐẠT ở mức bản nháp

- Đã sửa: bài dấu `soundVerified: false` (ghi âm tones/* chưa duyệt); tâm dấu theo thân tròn (nét gốc đầu) thay vì cả nét móc a.
- Còn mở: `build` chưa chạy `release:check` (nét nháp vẫn hiện ở bản build, như chữ cái hiện nay) — nên nối vào build/CI.
- Câu hỏi giáo viên: "dấu chấm" hay "dấu nặng"; vị trí dấu trên a / trên mũ ô; hướng viết từng dấu, dấu nặng là chấm hay nét ngắn,
  cách đường kẻ 1 bao xa; tô "à/á" hay cả tiếng "bà/cá"; cỡ dấu 0,8–1,1 li có đúng "1/2 đơn vị chữ".

## Lượt 7 — trang chủ và màn tô chữ chạy tốt trên mọi cỡ màn (Minh: "chưa responsive… trang chi tiết luôn giữa màn, không cần cuộn")

- Lỗi tìm thấy: trên điện thoại, ô ở trang chủ bị bẹp, chữ in hoa / tên dấu tràn ra ngoài ô; màn tô khi điện thoại xoay ngang
  bị thanh nút chiếm chỗ, khung ô li nhỏ.
- Sửa (`src/styles.css`, thêm class `picker` / `trace` trong `Picker.tsx`, `Trace.tsx`; không đổi nét, ô li hay chuỗi tiếng Việt):
  `.app` cao `100dvh`; lưới chữ `grid-auto-rows: max-content` và tự cuộn bên trong; màn ≤600px rộng hoặc ≤500px cao thì ô,
  chữ, nút nhỏ lại (nút vẫn ≥52px); điện thoại xoay ngang: nút dồn thành cột trái, khung ô li dùng hết chiều cao.
- Kiểm bằng Playwright ở 360×640, 375×667, 390×844, 667×375, 844×390, 768×1024, 1024×768, 1366×768, 1920×1080:
  không màn nào cuộn trang, 0 ô tràn chữ, khung ô li nằm giữa (lệch 31px khi xoay ngang vì cột nút bên trái);
  tô hết chữ a ở 667×375 và 375×667 → sang trò kéo hình. Test 188/188, `tsc` OK.
- Không gọi vi-chuan-reviewer: chỉ đổi bố cục CSS, không chạm nét, khung ô li, âm thanh hay chuỗi tiếng Việt.

## Lượt 8 — trò kéo hình cho 21 chữ còn lại (Minh: "chữ ă, â chưa có trò kéo hình, vẫn dùng trò cũ")

- `src/content/mindmap.json`: thêm ă, â, d, đ, g, h, i, k, l, m, n, p, q, r, s, t, u, ư, v, x, y — 4–6 từ mỗi chữ,
  "Claude soạn nháp… chưa đối chiếu SHS", `daXacMinh: false` (chỉ hiện ở bản dev, chốt phát hành chặn).
- `src/mindmap.ts` `marks()`: bài q tô cả khối "qu" (q luôn đi với u); test mới trong `src/mindmap.test.ts`
  (quạt/q, máy bay/y, búp bê/p, đu đủ/đ).
- 46 ảnh SVG mới (`src/assets/mindmap/`), cùng kiểu đợt 1; dùng lại ảnh cũ khi trùng từ (cây, nấm, dê, gà…).
- 46 ghi âm TTS speecher.org giọng Universal (`public/audio/words/`, meta `chua-duyet`); bản giọng Lan trong `audio-src/`.
- Câu hỏi cho giáo viên: ảnh "quả" dễ bị đọc là "cam"; "khăn" (khăn mặt) và "tai", "tay" có rõ không; bài p chỉ có
  "pin" đứng đầu, còn lại p cuối tiếng (bắp, hộp, dép, búp bê); bài y dùng y cuối tiếng (cây, mây, váy, tay, máy bay).
- Chạy thử: tô ă, â, q → sơ đồ (ă/ắ, â/ấ, "qu" tô đỏ) → kéo đủ hình → Thưởng. Test 189/189, `tsc` OK.

### Review lượt 8 (vi-chuan-reviewer): ĐẠT cho bản dev (release:check vẫn chặn đúng)

- Đã sửa: bỏ "dù" khỏi bài u (hình cái ô trùng từ "ô" của bài ô; miền Bắc gọi là ô) — xoá duf.svg, duf.mp3, mục meta.
- Câu hỏi giáo viên: "bắp" (từ miền Nam, phổ thông là "ngô"); "mẹ", "quả", "gỗ", "lọ", "len", "ve", "hành" khó vẽ rõ;
  dừa/dứa cùng bảng; bài q tô cả "qu" và cách đọc; bài p có dạy cùng "ph" không; bài y toàn y cuối vần (thêm "y tá"?);
  bài i nhiều i cuối vần; từ có vần bé chưa học tới (trăng, khăn, gấu); nghe duyệt 45 file TTS mới.

## Lượt 9 — phụ âm ghép ch, gh, gi, kh, ng, ngh, nh, ph, qu, th, tr (Minh: "làm tiếp với phụ âm ghép")

- Bài tô (`DIGRAPHS`, `src/content/index.ts`; `kind: 'digraph'`): bé tô từng chữ con, chữ trước xong mới sang chữ sau,
  giữ nguyên nét và thứ tự nét của bài chữ cái, đặt cách nhau 0,5 li. Đứng sau 29 chữ, theo thứ tự Minh đưa.
  TODO(chuan): thứ tự bài trong SHS; nét nối và khoảng cách chữ theo mẫu chữ 2002 (nháp viết rời); cách đọc
  (chờ, gờ, di, khờ, ngờ, ngờ, nhờ, phờ, quờ, thờ, trờ — gh/ngh có gọi "gờ kép/ngờ kép"? gi đọc "di"?), `soundVerified: false`.
- Ghi âm cách đọc: `public/audio/letters/{ch,gh,…}.mp3` (TTS Universal, chua-duyet), meta thêm 11 mục.
- Trò kéo hình (`mindmap.json`, nháp): ch: chó, chổi, chuột, ếch, chuối, chim · gh: ghế, ghẹ, ghim · gi: giỏ, giày, giường, giun ·
  kh: khế, khăn, khỉ, khoai · ng: ngựa, ngỗng, ngô, ong, trống, răng · ngh: nghé, nghệ · nh: nho, nhà, nhện, nhãn, kính, hành ·
  ph: phở, phao, phích, cà phê · qu: quà, quạt, quần, quạ, quýt · th: thỏ, thuyền, thìa, thước · tr: trống, trăng, trứng, trâu, tre.
  Bỏ "quả" khỏi bảng qu (trùng hình quả màu cam với "quýt"); không dùng "ngan" ở bảng ng (giống hình "ngỗng").
- `marks()`: khối chữ ghép được tô khi đúng bằng chữ ghép của bài (ng không tô trong "ngh", gi không tô trong "gì").
- 25 ảnh SVG mới (+ ngô dùng hình bắp), 26 ghi âm từ. Trang chủ: ô chữ ghép nền xanh nhạt; phụ huynh đếm riêng chữ ghép.
- Test mới: `mindmap.test.ts` (chữ ghép), `content.test.ts` "bài phụ âm ghép" (11 bài, nét ghép đúng thứ tự, trái → phải,
  trong bảng, tô xong bài, có ghi âm + meta, mỗi từ tô được chữ ghép). 235/235, `tsc` OK.
- Chạy thử: ngh (1024×768), ch (667×375), qu (390×844): tô xong → sơ đồ (khối chữ ghép tô đỏ) → kéo đủ → Thưởng.

### Review lượt 9 (vi-chuan-reviewer): lần 1 CHƯA ĐẠT → đã sửa → ĐẠT ở mức bản nháp

- Đã sửa: chốt phát hành quét mọi bài (`LESSONS`), không chỉ 29 chữ; mọi nét chữ ghép mang `DRAFT` (phần ghép chưa đối chiếu,
  kể cả khi chữ con đã duyệt), có test; từ khoá kh → khỉ 🐒 (⭐ dễ hiểu là "khế"/điểm); ngh bỏ emoji 🐃 (trâu, không phải nghé).
  246/246; `--mode release` liệt kê đủ ch…tr.
- Câu hỏi giáo viên: cách đọc gh/ngh ("gờ kép"?), gi ("di"?), qu; thứ tự bài chữ ghép trong SHS; nét nối và khoảng cách chữ
  con; nét ngang của t trong th/tr viết lúc nào; có giữ từ có chữ ghép ở cuối (ong, trống, răng, kính, hành, ếch) không;
  "cà phê", "nghệ", "ghẹ", "ghim", "phích", "thìa" có hợp với trẻ không.
