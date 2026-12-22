# 2026-12-22 — Tạo lại ghi âm 5 vần theo cách đọc Minh chọn

## Yêu cầu
Minh (đang duyệt ở `#duyet`): "tìm lại file đọc từ ac đọc là ác, iêt đọc iết, ưc đọc ức, et đọc ét, iêp đọc iếp".

## Đã làm
- Tạo lại 5 ghi âm vần bằng TTS speecher.org Universal. Gửi chữ có dấu sắc giống như at → "át", ăp → "ắp" (2026-12-08):

  | file | vần | chữ gửi TTS | bản gốc | bản dùng |
  | --- | --- | --- | --- | --- |
  | `letters/van-ac.mp3` | ac | ác | 0,60 s | 0,44 s |
  | `letters/van-ieet.mp3` | iêt | iết | 0,62 s | 0,43 s |
  | `letters/van-uwc.mp3` | ưc | ức | 0,58 s | 0,38 s |
  | `letters/van-et.mp3` | et | ét | 0,65 s | 0,42 s |
  | `letters/van-ieep.mp3` | iêp | iếp | 0,62 s | 0,43 s |

- **Cách tạo:**
  - Gọi bằng Python `urllib`; danh sách chữ lấy từ file UTF-8 NFC, không truyền qua Git Bash.
  - Mỗi bản đều khác bản gửi chữ đã bỏ dấu (ac, iet, uc, et, iep).
  - Cắt khoảng lặng đầu/cuối ở −35 dB, thêm 180 ms, loudnorm −16 LUFS, mono 24 kHz, 96 kbps.
- **Nơi lưu:**
  - Bản gốc: `audio-src/tts/universal/letters/`.
  - Bản cũ 2026-12-05: cất ở `audio-src/tts/universal-cu/letters/<id>.{goc,dung}-2026-12-05.mp3`.
- **`public/audio/letters/meta.json`:**
  - 5 mục này có `nguon` mới, ghi rõ chữ đã gửi TTS.
  - `ghiChu` ghi lý do tạo lại. Bỏ dòng "Không đạt" cũ để trang `#duyet` hiện chúng là bản mới chờ nghe.
  - `trangThai: chua-duyet`. Minh cần nghe duyệt lại.
- Không đụng các mục Minh đã duyệt hôm nay (159/165 đã duyệt). Vần ia vẫn chờ duyệt vì Minh chưa nêu cách đọc.

## Test
- `npx vitest run`: 846/846.

## vi-chuan-reviewer
- ĐẠT, không lỗi chặn.
- **Đo bằng máy (không thay việc nghe):**
  - Cả 5 bản mới là một âm tiết, cao độ đi lên rồi dừng gọn, giống át, ắp đã duyệt.
  - Bản 12-05: ac và ưc tách hai đoạn tiếng; iêt, et, iêp cao độ phẳng.
- Gửi TTS chữ mang dấu sắc chưa có nguồn SHS. Đây là quyết định của chủ dự án, cần giáo viên xác nhận.

## Sau review (cùng ngày)
- **Minh đã bấm duyệt cả 5 bản mới trên `#duyet`:**
  - ưc và et: người duyệt "minh".
  - ac, iêt, iêp: người duyệt "MIN".
  - letters: 165/165 đã duyệt, kể cả ia.
- **Sửa theo góp ý reviewer:**
  - `ghiChu` của 5 mục trích nguyên lời Minh ("không đúng"; "phải là ác"). Bỏ chữ "đọc sai" do Claude viết.
  - `ghiChu` ghi thêm chỗ bản gốc và bản cũ. Không đổi trạng thái duyệt hay dòng duyệt của Minh.
- **Bản giọng Lan cũ:** chuyển `van-ac`, `van-ieet`, `van-ieep` từ `audio-src/tts/lan/letters/` sang `audio-src/tts/lan-cu/letters/<id>.2026-12-05.mp3`.
  - Các bản này gửi chữ không dấu, đọc kiểu đã bị trả lại.
  - Trang `#duyet` không còn gợi ý "Dùng bản này" cho chúng.
- **`src/content/index.ts`:** thêm `TODO(chuan)` về cách đọc vần có âm cuối c/t/p.
- **`van.test.ts`:** thêm test hồi quy. Test đòi `nguon` của 9 vần (at ăt ât ăp ac iêt ưc et iêp) ghi `văn bản gửi TTS: "<chữ dấu sắc>"`, để lần tạo lại sau không quay về chữ không dấu.
- **Test:** `npx vitest run` 847/847; `tsc --noEmit` OK.
  - Lần chạy đầu có 1 test lỗi thoáng qua (máy đang chạy dev server, 43 s).
  - Không biết tên test lỗi: lần đó chỉ lấy dòng tóm tắt, và lỗi không lặp lại.
  - Chạy lại 3 lần đều đạt.

## vi-chuan-reviewer lần 2 (phần sửa sau review)
- ĐẠT, không lỗi chặn. Đã xử lý các góp ý:
  - **`ghiChu` của 5 mục:** trả phần "Trước đó: …" về đúng như lúc Minh bấm duyệt. Nối thêm `| Ghi thêm sau duyệt (Claude, 2026-12-22): …`, trong đó có:
    - Lời Minh nguyên văn lấy từ dòng trang `#duyet` ghi: "không đúng" (Minh, 2026-12-05) và "phải là ác" (minh, 2026-12-22).
    - Chỗ bản gốc.
    - Chỗ cất bản Lan cũ.
  - **`src/content/index.ts`:** bỏ câu cũ "Ghi âm vần chưa duyệt". Thay bằng "Minh đã nghe duyệt (xong 2026-12-22), chưa đối chiếu SHS".

## Còn mở
- Chuẩn mục 5 cần ≥ 2 bản ghi âm mỗi vần; hiện chỉ có bản Universal.
- Giáo viên xác nhận vần "ac" đọc giống hệt tiếng "ác" (TODO(chuan) ở `src/content/index.ts`).
- `cachDoc` vẫn là vần ("ac"). Nếu chốt quy ước, có thể ghi "ác" để trang `#duyet` hiện đúng chữ cần nghe; cần Minh quyết.
- **Reviewer báo, chờ Minh quyết, Claude không sửa:**
  - `words/meta.json`: 68 mục `da-duyet` ("minh", 2026-12-22) thiếu câu "… nghe duyệt …, chỉ có 1 bản" mà trang `#duyet` luôn ghi, và có 28 dòng thụt lề lạ. Có vẻ được sửa tay, không qua trang.
  - Tên người duyệt lẫn "Minh" / "minh" / "MIN".
  - van-awc, van-aac, van-uwt: đã duyệt nhưng vẫn ghi "Không đạt … không đúng", audio vẫn là bản 12-05. van-aac còn ghi chú lẻ "ấc".
  - Nhiều vần âm cuối tắc đã duyệt (bản 12-05) có cao độ phẳng như các bản vừa bị trả: ưt, ôc, ot, ơt, êt, ap, ơp, êp, êch, iêc, uôc, ươc, ươp, ươt, oăt, uât, uyêt. Minh có muốn nghe lại không?
  - File chưa theo dõi không do Claude tạo: `docs/ac.mp3`, trùng từng byte với bản gốc "ác"; `docs/kidfor.mp3`; `docs/passdb.txt`. Không commit; nên đưa ra khỏi `docs/` hoặc thêm vào `.gitignore`.
- Chưa commit.
