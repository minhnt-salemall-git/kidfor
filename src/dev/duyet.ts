// Trang duyệt ghi âm (chỉ bản dev): logic ghi kết quả duyệt vào public/audio/<thư mục>/meta.json.
// Thuần: không đọc/ghi tệp — plugin dev server (tools/duyet-plugin.mjs) lo phần tệp.
// Luật duyệt: docs/chuan-tieng-viet.md mục 5. Người lớn nghe rồi bấm; công cụ không tự duyệt thay.
export type AudioMeta = {
  id: string; file: string; chu: string; cachDoc?: string; nguon: string;
  nguoiDoc: string | null; nguoiDuyet: string | null; ngayDuyet: string | null;
  trangThai: string; ghiChu?: string;
};
export type ReviewInput = {
  file: string;
  action: 'duyet' | 'khong-dat' | 'bo-duyet';
  nguoiDuyet: string;
  nguoiDoc?: string;
  ghiChu?: string;
  /** Trang duyệt chỉ gửi true khi file đã được phát hết ít nhất một lần (người duyệt đã nghe). */
  daNghe?: boolean;
  /** Chuẩn mục 5: mỗi âm cần ít nhất 2 bản để chọn. 2 = đã so sánh 2 bản, 1 = chỉ có 1 bản (ghi rõ). */
  soBan?: 1 | 2;
};

export const AUDIO_DIRS = ['letters', 'tones', 'help', 'words', 'doc', 'en'] as const;

/** Thư mục chứa meta.json của file, hoặc null nếu đường dẫn không hợp lệ. */
export function metaPath(file: string): string | null {
  const m = /^(letters|tones|help|words|doc|en)\/[a-z0-9-]+\.mp3$/.exec(file);
  return m ? m[1] : null;
}

const clean = (s?: string | null) => (s ?? '').normalize('NFC').trim();

export function applyReview(list: AudioMeta[], input: ReviewInput, today: string): { list: AudioMeta[] } | { error: string } {
  const k = list.findIndex((m) => m.file === input.file);
  if (k < 0) return { error: `Không có ${input.file} trong meta.json` };
  const nguoiDuyet = clean(input.nguoiDuyet);
  if (!nguoiDuyet) return { error: 'Cần điền tên người duyệt' };
  const note = clean(input.ghiChu);
  const old = list[k];
  let next: AudioMeta;

  if (input.action === 'duyet') {
    const nguoiDoc = clean(input.nguoiDoc) || clean(old.nguoiDoc);
    if (!nguoiDoc) return { error: 'Cần điền người đọc (giọng trong file, hoặc "TTS <dịch vụ> (<giọng>)")' };
    if (input.daNghe !== true) return { error: 'Cần nghe hết file trước khi duyệt' };
    if (input.soBan !== 1 && input.soBan !== 2) return { error: 'Cần chọn: đã so sánh 2 bản, hay chỉ có 1 bản' };
    const head = `${nguoiDuyet} nghe duyệt ${today}, ${input.soBan === 2 ? 'đã so sánh 2 bản' : 'chỉ có 1 bản'}.`;
    // Giữ ghi chú cũ (nguồn, đường dẫn bản so sánh…); chỉ bỏ dấu TODO(chuan) vì việc nghe đã xong.
    const before = clean(old.ghiChu).replace(/TODO\(chuan\):\s*/g, '');
    next = { ...old, nguoiDoc, nguoiDuyet, ngayDuyet: today, trangThai: 'da-duyet',
      ghiChu: [head + (note ? ' ' + note : ''), before && `Trước đó: ${before}`].filter(Boolean).join(' | ') };
  } else {
    if (!note) return { error: 'Cần ghi lý do' };
    const label = input.action === 'khong-dat' ? 'Không đạt' : 'Bỏ duyệt';
    // Giữ ghi chú cũ (nguồn, bản so sánh…), thêm kết quả lần nghe này vào cuối.
    const line = `${label} (${nguoiDuyet}, ${today}): ${note}`;
    next = { ...old, nguoiDuyet: null, ngayDuyet: null, trangThai: 'chua-duyet', ghiChu: old.ghiChu ? `${old.ghiChu} | ${line}` : line };
  }
  return { list: list.map((m, j) => (j === k ? next : m)) };
}

/** Tên thư mục giọng trong audio-src/tts/<giọng>/ (ví dụ lan, universal). */
export const isVoice = (v: string) => /^[a-z0-9-]+$/.test(v);
/**
 * Giọng có trong audio-src/tts/<thư mục>/ (changes/2026-12-03-so-do-tu-mindmap.md). Giọng lạ: không cho đổi.
 * `xuLy`: bản đã qua tools/xu-ly-ban-tts.sh (ghi vào nguồn); không có = bản gốc chưa xử lý.
 * Sửa bộ lọc trong script thì phải sửa mô tả `xuLy` ở đây cho khớp.
 */
export const VOICES: Record<string, { service: string; name: string; short: string; label: string; xuLy?: string }> = {
  lan: { service: 'speecher.org', name: 'Lan', short: 'Lan', label: 'Lan (gốc)' },
  'lan-xl': { service: 'speecher.org', name: 'Lan', short: 'Lan', label: 'Lan (đã xử lý)',
    xuLy: 'fade vào 30 ms, fade ra 40 ms cuối, thêm 180 ms lặng cuối, loudnorm −16 LUFS, mono 24 kHz 96 kbps; không cắt khoảng lặng đầu' },
  'lan-cham': { service: 'speecher.org', name: 'Lan', short: 'Lan', label: 'Lan (chậm 85%)',
    xuLy: 'fade vào 30 ms, fade ra 40 ms cuối, thêm 180 ms lặng cuối rồi chậm còn 85% (giữ cao độ, lặng thành ~212 ms), loudnorm −16 LUFS, mono 24 kHz 96 kbps; không cắt khoảng lặng đầu' },
  universal: { service: 'speecher.org', name: 'Vietnamese (Universal)', short: 'Universal', label: 'Universal (gốc)' },
  // Tab Tiếng Anh: giọng Anh-Anh của speecher.org (tl=en trùng từng byte với tl=en-GB, kiểm 2026-12-24). Gốc ở audio-src/tts/english/.
  'english-xl': { service: 'speecher.org', name: 'British (Received Pronunciation)', short: 'British', label: 'Anh-Anh (đã xử lý)',
    xuLy: 'fade vào 30 ms, fade ra 40 ms cuối, thêm 180 ms lặng cuối, loudnorm −16 LUFS, mono 24 kHz 96 kbps; không cắt khoảng lặng đầu' },
  'english-cham': { service: 'speecher.org', name: 'British (Received Pronunciation)', short: 'British', label: 'Anh-Anh (chậm 85%)',
    xuLy: 'fade vào 30 ms, fade ra 40 ms cuối, thêm 180 ms lặng cuối rồi chậm còn 85% (giữ cao độ, lặng thành ~212 ms), loudnorm −16 LUFS, mono 24 kHz 96 kbps; không cắt khoảng lặng đầu' },
};

/** Giọng của file đang dùng: theo đường dẫn audio-src/tts/<giọng>/ trong nguồn, nếu không thì theo "(Lan)" trong người đọc. */
export function currentVoice(m: AudioMeta): string | undefined {
  const fromPath = /audio-src\/tts\/([a-z0-9-]+)\//.exec(m.nguon)?.[1];
  if (fromPath && fromPath in VOICES) return fromPath;
  const doc = (m.nguoiDoc ?? '').toLowerCase();
  return Object.keys(VOICES).find((v) => !VOICES[v].xuLy && doc.includes(`(${VOICES[v].short.toLowerCase()})`));
}

export type SwapInput = { file: string; voice: string; nguoiDuyet: string; backup?: string };

/**
 * Đổi file đang dùng sang bản khác trong audio-src/tts/<giọng>/ (plugin chép file, cất bản cũ vào `backup`).
 * File mới chưa ai duyệt: trạng thái về chua-duyet, người lớn phải nghe lại và bấm Duyệt.
 */
export function applySwap(list: AudioMeta[], input: SwapInput, today: string): { list: AudioMeta[] } | { error: string } {
  const k = list.findIndex((m) => m.file === input.file);
  if (k < 0) return { error: `Không có ${input.file} trong meta.json` };
  const v = isVoice(input.voice) ? VOICES[input.voice] : undefined;
  if (!v) return { error: 'Tên giọng không hợp lệ hoặc chưa có trong danh sách giọng' };
  const nguoiDuyet = clean(input.nguoiDuyet);
  if (!nguoiDuyet) return { error: 'Cần điền tên người duyệt' };
  const old = list[k];
  if (old.trangThai === 'da-duyet') return { error: 'File đã duyệt: bấm Bỏ duyệt trước khi đổi bản' };
  const line = `Đổi sang bản ${v.label} (${nguoiDuyet}, ${today}), ${v.xuLy ? 'đã xử lý' : 'bản gốc chưa cắt khoảng lặng/chuẩn hoá âm lượng'}`
    + `${input.backup ? `; bản cũ cất ở ${input.backup}` : ''}; nguồn trước: ${old.nguon}. Cần nghe lại và duyệt.`;
  const next: AudioMeta = { ...old,
    nguon: `TTS ${v.service}, giọng '${v.name}' — bản audio-src/tts/${input.voice}/${input.file}${v.xuLy ? ` (${v.xuLy})` : ''}`,
    nguoiDoc: `TTS ${v.service} (${v.short})`, nguoiDuyet: null, ngayDuyet: null, trangThai: 'chua-duyet',
    ghiChu: old.ghiChu ? `${old.ghiChu} | ${line}` : line };
  return { list: list.map((m, j) => (j === k ? next : m)) };
}
