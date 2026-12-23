import { describe, expect, it } from 'vitest';
import { applyReview, applySwap, currentVoice, isVoice, metaPath, type AudioMeta } from './duyet';

const entry = (over: Partial<AudioMeta> = {}): AudioMeta => ({
  id: 'a', file: 'letters/a.mp3', chu: 'a', cachDoc: 'a', nguon: 'bản thu',
  nguoiDoc: null, nguoiDuyet: null, ngayDuyet: null, trangThai: 'chua-duyet', ghiChu: 'TODO(chuan): nghe lại', ...over,
});
const TODAY = '2026-12-04';

describe('duyệt ghi âm', () => {
  const ok = { file: 'letters/a.mp3', action: 'duyet', nguoiDoc: 'Cô Lan', nguoiDuyet: 'Minh', daNghe: true, soBan: 2 } as const;

  it('duyệt: điền đủ người đọc, người duyệt, ngày duyệt, trạng thái; ghi số bản đã so sánh; giữ ghi chú cũ, bỏ dấu TODO', () => {
    const r = applyReview([entry()], ok, TODAY);
    expect(r).toEqual({ list: [entry({ nguoiDoc: 'Cô Lan', nguoiDuyet: 'Minh', ngayDuyet: TODAY, trangThai: 'da-duyet',
      ghiChu: 'Minh nghe duyệt 2026-12-04, đã so sánh 2 bản. | Trước đó: nghe lại' })] });
  });

  it('duyệt: giữ người đọc đã có, thêm ghi chú riêng, ghi rõ khi chỉ có 1 bản', () => {
    const r = applyReview([entry({ nguoiDoc: 'TTS x', ghiChu: undefined })], { ...ok, nguoiDoc: '', soBan: 1, ghiChu: 'Rõ thanh.' }, TODAY);
    expect('list' in r && r.list[0]).toMatchObject({ nguoiDoc: 'TTS x', trangThai: 'da-duyet', ghiChu: 'Minh nghe duyệt 2026-12-04, chỉ có 1 bản. Rõ thanh.' });
  });

  it('không duyệt khi thiếu người duyệt, người đọc, chưa nghe hết file, hoặc chưa chọn số bản', () => {
    expect(applyReview([entry()], { ...ok, nguoiDuyet: '  ' }, TODAY)).toHaveProperty('error');
    expect(applyReview([entry()], { ...ok, nguoiDoc: '' }, TODAY)).toHaveProperty('error');
    expect(applyReview([entry()], { ...ok, daNghe: false }, TODAY)).toHaveProperty('error');
    expect(applyReview([entry()], { ...ok, soBan: undefined }, TODAY)).toHaveProperty('error');
  });

  it('không đạt: bắt buộc ghi lý do, giữ ghi chú cũ, trạng thái vẫn là chưa duyệt', () => {
    expect(applyReview([entry()], { file: 'letters/a.mp3', action: 'khong-dat', nguoiDuyet: 'Minh' }, TODAY)).toHaveProperty('error');
    const r = applyReview([entry()], { file: 'letters/a.mp3', action: 'khong-dat', nguoiDuyet: 'Minh', ghiChu: 'đọc thành "a" của chữ ă' }, TODAY);
    expect('list' in r && r.list[0]).toMatchObject({ trangThai: 'chua-duyet', nguoiDuyet: null, ngayDuyet: null, ghiChu: 'TODO(chuan): nghe lại | Không đạt (Minh, 2026-12-04): đọc thành "a" của chữ ă' });
  });

  it('bỏ duyệt đưa file về chưa duyệt', () => {
    const ok = entry({ nguoiDoc: 'Cô Lan', nguoiDuyet: 'Minh', ngayDuyet: TODAY, trangThai: 'da-duyet' });
    const r = applyReview([ok], { file: 'letters/a.mp3', action: 'bo-duyet', nguoiDuyet: 'Minh', ghiChu: 'nghe lại thấy sai thanh' }, TODAY);
    expect('list' in r && r.list[0]).toMatchObject({ trangThai: 'chua-duyet', nguoiDuyet: null, ngayDuyet: null, nguoiDoc: 'Cô Lan' });
  });

  it('chỉ sửa đúng file được chọn, chuỗi lưu ở dạng NFC', () => {
    const other = entry({ id: 'b', file: 'letters/b.mp3', chu: 'b' });
    const r = applyReview([entry(), other], { ...ok, nguoiDoc: 'Cô Lan' }, TODAY);
    expect('list' in r && r.list[1]).toEqual(other);
    expect('list' in r && r.list[0].nguoiDoc).toBe('Cô Lan'.normalize('NFC'));
    expect(applyReview([other], ok, TODAY)).toHaveProperty('error');
  });

  it('đường dẫn meta.json chỉ nhận thư mục âm thanh hợp lệ, chặn đi ra ngoài', () => {
    expect(metaPath('letters/a.mp3')).toBe('letters');
    expect(metaPath('words/caf-phee.mp3')).toBe('words');
    expect(metaPath('en/piggy-bank.mp3')).toBe('en');
    expect(metaPath('../src/a.mp3')).toBeNull();
    expect(metaPath('letters/../../x.mp3')).toBeNull();
    expect(metaPath('other/a.mp3')).toBeNull();
  });
});

describe('đổi sang bản ghi âm khác', () => {
  const tts = entry({ id: 'pin', file: 'words/pin.mp3', chu: 'pin', nguoiDoc: 'TTS speecher.org (Universal)', ghiChu: 'Không đạt (Minh, 2026-12-04): chưa đọc đúng p' });

  it('đổi bản: về chưa duyệt, ghi nguồn và người đọc mới, giữ ghi chú cũ và chỗ cất bản cũ', () => {
    const r = applySwap([tts], { file: 'words/pin.mp3', voice: 'lan', backup: 'audio-src/da-thay/words/pin.mp3', nguoiDuyet: 'Minh' }, TODAY);
    expect('list' in r && r.list[0]).toEqual({ ...tts,
      nguon: "TTS speecher.org, giọng 'Lan' — bản audio-src/tts/lan/words/pin.mp3",
      nguoiDoc: 'TTS speecher.org (Lan)', nguoiDuyet: null, ngayDuyet: null, trangThai: 'chua-duyet',
      ghiChu: 'Không đạt (Minh, 2026-12-04): chưa đọc đúng p | Đổi sang bản Lan (gốc) (Minh, 2026-12-04), bản gốc chưa cắt khoảng lặng/chuẩn hoá âm lượng; '
        + 'bản cũ cất ở audio-src/da-thay/words/pin.mp3; nguồn trước: bản thu. Cần nghe lại và duyệt.' });
  });

  it('cần người duyệt, giọng có trong danh sách, file có trong meta.json và chưa duyệt', () => {
    expect(applySwap([tts], { file: 'words/pin.mp3', voice: 'lan', nguoiDuyet: ' ' }, TODAY)).toHaveProperty('error');
    expect(applySwap([tts], { file: 'words/pin.mp3', voice: '../x', nguoiDuyet: 'Minh' }, TODAY)).toHaveProperty('error');
    expect(applySwap([tts], { file: 'words/rau.mp3', voice: 'lan', nguoiDuyet: 'Minh' }, TODAY)).toHaveProperty('error');
    expect(applySwap([tts], { file: 'words/pin.mp3', voice: 'giong-la', nguoiDuyet: 'Minh' }, TODAY)).toHaveProperty('error');
    expect(applySwap([{ ...tts, trangThai: 'da-duyet' }], { file: 'words/pin.mp3', voice: 'lan', nguoiDuyet: 'Minh' }, TODAY)).toHaveProperty('error');
  });

  it('bản đã xử lý: ghi cách xử lý vào nguồn, người đọc vẫn là giọng Lan', () => {
    const r = applySwap([tts], { file: 'words/pin.mp3', voice: 'lan-xl', nguoiDuyet: 'Minh' }, TODAY);
    const m = 'list' in r ? r.list[0] : null;
    expect(m?.nguoiDoc).toBe('TTS speecher.org (Lan)');
    expect(m?.nguon).toBe("TTS speecher.org, giọng 'Lan' — bản audio-src/tts/lan-xl/words/pin.mp3 (fade vào 30 ms, fade ra 40 ms cuối, thêm 180 ms lặng cuối, loudnorm −16 LUFS, mono 24 kHz 96 kbps; không cắt khoảng lặng đầu)");
    expect(m?.ghiChu).toContain('Đổi sang bản Lan (đã xử lý) (Minh, 2026-12-04), đã xử lý; nguồn trước: bản thu.');
    expect(m && currentVoice(m)).toBe('lan-xl');
  });

  it('nhận ra giọng đang dùng', () => {
    expect(currentVoice(tts)).toBe('universal');
    expect(currentVoice(entry({ nguoiDoc: 'TTS speecher.org (Lan)' }))).toBe('lan');
    expect(currentVoice(entry({ nguoiDoc: 'Cô Lan' }))).toBeUndefined();
  });

  it('tên giọng: chỉ chữ thường, số, gạch ngang', () => {
    expect(isVoice('lan')).toBe(true);
    expect(isVoice('universal')).toBe(true);
    expect(isVoice('../lan')).toBe(false);
    expect(isVoice('Lan')).toBe(false);
  });
});
