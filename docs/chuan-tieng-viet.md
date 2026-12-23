# Chuẩn tiếng Việt cho app Bé tập tô chữ

Tài liệu này là **nguồn sự thật** cho mọi thứ liên quan đến chữ viết, nét, phát âm và thứ tự học.
Agent và người đều phải theo. Mục nào ghi `[XÁC MINH]` là chưa đối chiếu xong với sách — không được dùng
vào dữ liệu phát hành cho đến khi có người duyệt.

## 1. Nguồn chuẩn (theo thứ tự ưu tiên)

1. **Mẫu chữ viết trong trường tiểu học** — Quyết định 31/2002/QĐ-BGDĐT ngày 14/6/2002 của Bộ GD&ĐT.
   Quy định hình dáng chữ, kích cỡ theo ô li, quy trình đưa bút.
2. **Tiếng Việt 1 — Kết nối tri thức với cuộc sống** (NXB Giáo dục Việt Nam), SHS tập 1–2 và **Vở Tập viết 1**.
   Quy định thứ tự bài học, cách đọc âm, từ khoá minh hoạ, kiểu chữ dạy viết.
3. Ý kiến duyệt của giáo viên lớp 1 / mầm non đang dạy bộ sách này.
4. Sửa lỗi Minh đã chỉ ra (mục 6).

Bản quyền: ảnh chụp/scan sách chỉ để đối chiếu nội bộ trong `docs/references/` (đã thêm vào `.gitignore`
nếu repo công khai). **Không** đưa ảnh, bài đọc hay tranh của sách vào app.

## 2. Kiểu chữ dạy tô

- Sách Kết nối tri thức dạy **viết chữ thường** trước (ví dụ mục tiêu bài Ơ: "viết đúng chữ ơ… kiểu chữ thường").
  Chữ in hoa (A, B…) chỉ dùng để **nhận biết**.
- Vì vậy màn Tô chữ dùng **chữ viết thường theo mẫu chữ 2002**, trên **khung ô li**. Chữ in hoa xuất hiện
  bên cạnh để bé nhận mặt chữ, không bắt bé tô.
- Chữ viết hoa (mẫu chữ hoa) để giai đoạn sau MVP.

## 3. Ô li và chiều cao chữ

Hệ toạ độ nét chữ tính bằng **đơn vị li**: `y = 0` là đường kẻ ngang 1 (đường kẻ đậm dưới), đi lên là dương.
Bề rộng tính theo đường kẻ dọc.

Nhóm chiều cao chữ thường `[XÁC MINH với mẫu chữ 2002 trước khi dùng]`:

| Cao | Chữ |
| --- | --- |
| 2 li | a ă â c e ê i m n o ô ơ u ư v x |
| 2,5 li | r s |
| 3 li | t |
| 4 li | d đ p q (p, q phần dưới hạ xuống dưới đường kẻ 1) |
| 5 li | b h k l; g y (phần khuyết dưới hạ xuống dưới đường kẻ 1) |

`pnpm content:check` phải kiểm tra bounding box mỗi chữ khớp nhóm chiều cao (sai số ±0,15 li).

## 4. Thứ tự viết một chữ

1. **Chữ gốc trước, viết liền mạch** theo quy trình đưa bút của mẫu chữ (đặt bút ở đâu, rê bút ra sao, dừng bút ở đâu).
2. **Dấu phụ của chữ sau** khi xong chữ gốc: mũ (â, ê, ô), trăng (ă), râu (ơ, ư), nét ngang (đ).
3. **Dấu thanh sau cùng** (nếu bài có tiếng mang dấu thanh). Dấu chữ, dấu thanh nhỏ khoảng 1/2 đơn vị chữ, đặt đúng vị trí.

Trong dữ liệu, mỗi nét có `kind`: `"base"` | `"mark"` | `"tone"`, và mảng `strokes` phải theo đúng thứ tự trên.
Bộ kiểm tra từ chối dữ liệu có nét `mark` đứng trước nét `base` cuối cùng.

Mỗi nét ghi rõ: điểm đặt bút, hướng đi, điểm dừng bút — bằng toạ độ li, lấy từ quy trình viết của mẫu chữ,
**không** suy ra từ font chữ máy tính.

## 5. Phát âm

- **Đọc theo âm như sách**, không đọc tên chữ cái: chữ b đọc là "bờ", c là "cờ" (không phải "bê", "xê").
  Cách gọi âm của các chữ ghép và chữ đặc biệt (gh, ngh, q/qu, gi…) lấy đúng theo SHS `[XÁC MINH từng chữ]`.
- **Nguồn giọng:** giọng người thật **hoặc** file tạo bằng TTS (Minh quyết định ngày 03/12/2026, thay luật cấm TTS cũ).
  Dù nguồn nào cũng phải phát âm chuẩn tiếng Việt phổ thông, rõ 6 thanh, phân biệt rõ l/n, s/x, tr/ch, r/d/gi.
  TTS chỉ được dùng dưới dạng file mp3 tạo sẵn trong `public/audio/`; **không gọi TTS lúc app chạy** (`speechSynthesis`).
  TTS tiếng Việt dễ đọc sai thanh và đọc tên chữ thay vì âm, nên file TTS cũng phải qua người duyệt như file thu giọng người.
- **Một giọng cho toàn bộ app** — mục tiêu khi phát hành. Đang chuyển đổi: chữ cái là giọng người (`letters/`), từ và câu
  hướng dẫn là TTS (`words/`, `help/`) `[XÁC MINH: chốt một giọng]`.
- Mỗi file âm thanh có metadata: chữ/từ, cách đọc ghi bằng chữ (ví dụ `"bờ"`), nguồn, người đọc, người duyệt, ngày duyệt.
  Với file TTS, `nguoiDoc` ghi `"TTS <dịch vụ> (<tên giọng>)"`.
- **Ít nhất 2 bản cho mỗi âm**, người duyệt chọn bản đúng: với giọng người là 2 lần thu; với TTS là 2 lần tạo (hai giọng hoặc
  hai thiết lập), bản không chọn để trong `audio-src/` (không đóng gói). Chuẩn hoá âm lượng, cắt khoảng lặng đầu/cuối.

## 6. Thứ tự bài học và từ khoá

Theo thứ tự bài trong SHS Tiếng Việt 1 tập 1 Kết nối tri thức. Đã đối chiếu được:

| Bài | Nội dung |
| --- | --- |
| 1 | A, a |
| 2 | B, b, dấu huyền |
| 3 | C, c, dấu sắc |
| 4 | E, e, Ê, ê |
| 5 | Ôn tập và kể chuyện |
| 6 | O, o, dấu hỏi |
| 7 | Ô, ô, dấu chấm |
| 9 | Ơ, ơ, dấu ngã |

Các bài còn lại: `[XÁC MINH]` — Minh điền từ sách vào `src/content/lessons.json`, mỗi dòng kèm số trang.
Nhóm 5 từ để ôn tập lấy theo thứ tự bài, không tự sắp lại. Từ khoá minh hoạ ưu tiên từ có trong bài của sách.

## 7. Lỗi đã biết phải sửa

| Chữ | Lỗi | Đúng | Nguồn |
| --- | --- | --- | --- |
| ư / Ư | Nét râu vẽ sai hướng | Nét râu (móc) viết **từ trên xuống**, sau khi viết xong chữ gốc u | Minh chỉ ra, đối chiếu lại vị trí đặt bút với mẫu chữ |
| (mọi chữ) | Nét lấy từ chữ in hoa (C) | Dùng chữ viết thường theo mẫu chữ 2002 | Mục 2 |
| s, đ, gh, ôc, ơn, ơm | Nét đi ngược hướng: s đi hết vòng nhỏ rồi quay ngược lại cả vòng; đ, gh, ôc, ơn, ơm đi lố một chấm rồi lùi về | Hướng nét liền mạch theo chuỗi chấm của chữ chấm mờ, không gấp ngược quá 120° — test `content.test.ts` ("không nét nào … quay ngược hướng") | vi-chuan-reviewer 2026-12-07 (`changes/2026-12-07-*.md`) |

Thêm dòng mới mỗi khi phát hiện lỗi. Mỗi lỗi phải có test hồi quy trong `src/content/__tests__/`.

## 8. Unicode

- Mọi chuỗi tiếng Việt chuẩn hoá **NFC** khi build. So sánh trong trò Ghép chữ dùng NFC.
- Không tách dấu thanh thành ký tự tổ hợp riêng trong dữ liệu hiển thị.

## 9. Tab Tiếng Anh

Minh quyết định ngày 23/12/2026: app có thêm tab Tiếng Anh, bài đầu là 7 từ về tiền (trò "Cho heo đất ăn").
Ngoài hai ngoại lệ về âm thanh dưới đây, tab này không thay đổi luật nào ở mục 1–8.

- **Tách riêng:** bài tiếng Anh chỉ nằm ở tab Tiếng Anh, không chen vào thứ tự bài và trò ôn tập tiếng Việt.
- **Từ và phiên âm:** lấy từ danh sách Minh đưa, giọng Mỹ. Không tự thêm từ, phiên âm. Không ghi cách đọc tiếng Anh bằng chữ
  tiếng Việt (kiểu "quó-tờ"), vì bé đang học đọc âm tiếng Việt.
- **Lời tiếng Việt đi kèm** (dịch, hướng dẫn) theo đúng mục 5 và mục 8.
- **Âm thanh:** như mục 5: file mp3 tạo sẵn trong `public/audio/en/`, có metadata, có người nghe duyệt. Bản build chỉ hiện bài
  khi mọi file của bài đã duyệt.
- **Ngoại lệ về giọng đọc** (Minh chốt ngày 23/12/2026): câu tiếng Anh dùng một giọng Anh Mỹ thống nhất, nên không áp dụng hai ý "một giọng cho
  toàn bộ app" và "phát âm chuẩn tiếng Việt" của mục 5.
- **Ngoại lệ về số bản ghi** (Minh chốt ngày 23/12/2026): bài Money và câu hướng dẫn của tab (19 file) chỉ cần 1 bản mỗi câu, không cần 2 bản
  như mục 5. Vẫn phải có người nghe duyệt từng file. Các yêu cầu khác của mục 5 giữ nguyên.
