// Trang duyệt ghi âm cho người lớn — CHỈ bản dev (`pnpm dev`, mở http://localhost:5173/#duyet).
// Không có trong bản build: main.tsx chỉ nạp trang này khi import.meta.env.DEV.
// Người lớn nghe từng file rồi bấm Duyệt / Không đạt; công cụ chỉ ghi lại quyết định vào meta.json.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AUDIO_DIRS, currentVoice, VOICES, type AudioMeta, type ReviewInput } from './duyet';
import './duyet.css';

type Dir = (typeof AUDIO_DIRS)[number];
const DIR_NAME: Record<Dir, string> = { letters: 'Chữ cái', tones: 'Dấu thanh', help: 'Câu hướng dẫn', words: 'Từ', doc: 'Bài đọc', en: 'Tiếng Anh' };
const API = '/__duyet/audio';
const SWAP = '/__duyet/swap';
const post = (url: string, body: unknown) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then((x) => x.json()).catch((e) => ({ error: String(e) }));
const isRejected = (m: AudioMeta) => /Không đạt/.test(m.ghiChu ?? '') && m.trangThai !== 'da-duyet';
/** Giọng của file đang dùng, đoán theo người đọc "TTS speecher.org (Lan)" → lan. */
const sec = (d: number) => `${d.toFixed(2).replace('.', ',')} s`;
const isOk = (m: AudioMeta) => m.trangThai === 'da-duyet' && !!m.nguoiDoc && !!m.nguoiDuyet && !!m.ngayDuyet;

/** Phát một file; báo độ dài khi đọc xong thông tin, và báo khi phát HẾT (người duyệt đã nghe trọn). */
function usePlayer(onError: (s: string) => void) {
  const audio = useRef<HTMLAudioElement | null>(null);
  return (url: string, onEnded: () => void, onDuration: (d: number) => void) => {
    audio.current?.pause();
    const a = new Audio(`${url}?t=${Date.now()}`); // bỏ qua cache khi file vừa được thay
    a.onloadedmetadata = () => onDuration(a.duration);
    a.onended = onEnded;
    a.play().catch(() => onError('Không phát được file'));
    audio.current = a;
  };
}

function Row({ m, alts, reviewer, onSaved }: { m: AudioMeta; alts: string[]; reviewer: string; onSaved: (m: AudioMeta) => void }) {
  const [nguoiDoc, setNguoiDoc] = useState(m.nguoiDoc ?? '');
  useEffect(() => setNguoiDoc(m.nguoiDoc ?? ''), [m.nguoiDoc]);
  const [dur, setDur] = useState<number>();
  const [altHeard, setAltHeard] = useState<Record<string, boolean>>({});
  const [altDur, setAltDur] = useState<Record<string, number>>({});
  const [ghiChu, setGhiChu] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [heard, setHeard] = useState(false); // đã phát HẾT file ít nhất một lần trong lần mở trang này
  const [soBan, setSoBan] = useState<1 | 2>(1); // mặc định "Chỉ có 1 bản" (Minh yêu cầu 2026-12-04); đổi nếu đã so sánh 2 bản
  const play = usePlayer(setErr);
  const listen = () => play(`/audio/${m.file}`, () => setHeard(true), setDur);
  const listenAlt = (v: string) => play(`/__duyet/alt/${v}/${m.file}`,
    () => setAltHeard((h) => ({ ...h, [v]: true })), (d) => setAltDur((x) => ({ ...x, [v]: d })));
  // Chữ cái đang là giọng người: chưa cho đổi sang TTS khi chưa chốt một giọng (chuẩn mục 5 [XÁC MINH]).
  const others = m.file.startsWith('letters/') ? [] : Object.keys(VOICES).filter((v) => alts.includes(v) && v !== currentVoice(m));

  const swap = async (v: string) => {
    if (!confirm(`Dùng bản ${VOICES[v].label} thay cho file đang dùng? Bản đang dùng được cất vào audio-src/da-thay/. File mới phải nghe lại và duyệt.`)) return;
    setBusy(true); setErr('');
    const r = await post(SWAP, { file: m.file, voice: v, nguoiDuyet: reviewer });
    setBusy(false);
    if (r.error) return setErr(r.error);
    setHeard(false); setDur(undefined); setAltHeard({}); setSoBan(2); // vừa nghe hết cả bản cũ lẫn bản mới (nút đổi đòi cả hai)
    onSaved(r.entry);
  };

  const submit = async (action: ReviewInput['action']) => {
    if (action === 'duyet' && nguoiDoc.trim().toLowerCase() === reviewer.trim().toLowerCase()
      && !confirm(`Người đọc trùng người duyệt (${reviewer}). Giọng trong file đúng là của ${reviewer}?`)) return;
    setBusy(true); setErr('');
    const body: ReviewInput = { file: m.file, action, nguoiDuyet: reviewer, nguoiDoc, ghiChu, daNghe: heard, soBan };
    const r = await post(API, body);
    setBusy(false);
    if (r.error) setErr(r.error);
    else { setGhiChu(''); setSoBan(1); onSaved(r.entry); }
  };

  const ok = isOk(m);
  return (
    <li className={ok ? 'dy-row ok' : 'dy-row'}>
      <button className="dy-play" onClick={listen} aria-label={`Nghe ${m.chu}`}>▶</button>
      <div className="dy-word">
        <b>{m.chu}</b>
        {m.cachDoc && m.cachDoc !== m.chu && <span>đọc: “{m.cachDoc}”</span>}
        <code>{m.file}</code>
        {dur !== undefined && <small>dài {sec(dur)}</small>}
      </div>
      <div className="dy-info">
        <div><small>Nguồn:</small> {m.nguon}</div>
        {m.ghiChu && <div><small>Ghi chú:</small> {m.ghiChu}</div>}
        {ok && <div className="dy-badge">✓ Đã duyệt — {m.nguoiDuyet}, {m.ngayDuyet}</div>}
        {!ok && others.map((v) => (
          <div key={v} className="dy-alt">
            <button onClick={() => listenAlt(v)}>▶ {VOICES[v].label}</button>
            {altDur[v] !== undefined && <small>dài {sec(altDur[v])}</small>}
            <button disabled={busy || !heard || !altHeard[v] || !reviewer.trim()} onClick={() => swap(v)}
              title={!heard ? 'Nghe hết bản đang dùng (▶ lớn) trước' : !altHeard[v] ? 'Nghe hết bản này trước' : ''}>Dùng bản này</button>
          </div>
        ))}
      </div>
      <div className="dy-form">
        <label className="dy-field">Người đọc — giọng trong file (không phải người duyệt)
          <input value={nguoiDoc} onChange={(e) => setNguoiDoc(e.target.value)} placeholder='Tên người thu âm, hoặc "TTS <dịch vụ> (<giọng>)"' />
        </label>
        {!ok && (
          <div className="dy-ban">
            <label><input type="radio" checked={soBan === 2} onChange={() => setSoBan(2)} /> Đã so sánh 2 bản</label>
            <label><input type="radio" checked={soBan === 1} onChange={() => setSoBan(1)} /> Chỉ có 1 bản</label>
          </div>
        )}
        <input value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} placeholder="Ghi chú / lý do không đạt" />
        <div className="dy-actions">
          {!ok && <button disabled={busy || !heard} className="dy-yes" onClick={() => submit('duyet')}
            title={!heard ? 'Bấm ▶ nghe hết file trước' : ''}>✓ Duyệt</button>}
          {!ok && <button disabled={busy} className="dy-no" onClick={() => submit('khong-dat')}>✗ Không đạt</button>}
          {ok && <button disabled={busy} className="dy-no" onClick={() => submit('bo-duyet')}>Bỏ duyệt</button>}
        </div>
        {!ok && !heard && <div className="dy-hint">Bấm ▶ và nghe hết file thì mới duyệt được.</div>}
        {err && <div className="dy-err">{err}</div>}
      </div>
    </li>
  );
}

export default function DuyetAudio() {
  const [data, setData] = useState<(Record<Dir, AudioMeta[]> & { alts: Record<string, string[]> }) | null>(null);
  const [dir, setDir] = useState<Dir>('letters');
  const [showAll, setShowAll] = useState(false);
  const [onlyRejected, setOnlyRejected] = useState(false);
  const [reviewer, setReviewer] = useState(() => localStorage.getItem('duyet.nguoiDuyet') ?? '');
  const [loadErr, setLoadErr] = useState('');

  useEffect(() => {
    fetch(API).then((r) => r.json()).then(setData).catch((e) => setLoadErr(String(e)));
  }, []);
  useEffect(() => { localStorage.setItem('duyet.nguoiDuyet', reviewer); }, [reviewer]);

  const rows = useMemo(() => (data ? data[dir].filter((m) => (showAll || !isOk(m)) && (!onlyRejected || isRejected(m))) : []), [data, dir, showAll, onlyRejected]);
  const saved = (m: AudioMeta) => setData((d) => d && { ...d, [dir]: d[dir].map((x) => (x.file === m.file ? m : x)) });

  if (loadErr) return <div className="dy"><p className="dy-err">Không đọc được meta.json: {loadErr}. Trang này chỉ chạy với `pnpm dev`.</p></div>;
  if (!data) return <div className="dy"><p>Đang tải…</p></div>;

  return (
    <div className="dy">
      <header className="dy-head">
        <h1>Duyệt ghi âm</h1>
        <label>Người duyệt: <input value={reviewer} onChange={(e) => setReviewer(e.target.value)} placeholder="Tên người duyệt" /></label>
        <label><input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Hiện cả file đã duyệt</label>
        <label><input type="checkbox" checked={onlyRejected} onChange={(e) => setOnlyRejected(e.target.checked)} /> Chỉ file không đạt</label>
        <a href="#">← Về app</a>
      </header>
      <details className="dy-rules">
        <summary>Khi nghe, kiểm tra (chuẩn mục 5)</summary>
        <ul>
          <li>Đọc <b>theo âm</b>, không đọc tên chữ: b → “bờ”, c → “cờ”. Chữ ghép và chữ đặc biệt gọi đúng như sách.</li>
          <li>Rõ 6 thanh; phân biệt l/n, s/x, tr/ch, r/d/gi.</li>
          <li>Đúng chữ/từ (file chữ cái cắt tự động có thể lệch sang chữ bên cạnh).</li>
          <li>Không cụt đầu/cuối, âm lượng đều. Mỗi âm nên có 2 bản để chọn — nếu chỉ có 1 bản, ghi rõ vào ghi chú.</li>
        </ul>
      </details>
      <nav className="dy-tabs">
        {AUDIO_DIRS.map((k) => {
          const left = data[k].filter((m) => !isOk(m)).length;
          const bad = data[k].filter(isRejected).length;
          return (
            <button key={k} className={k === dir ? 'on' : ''} onClick={() => setDir(k)}>
              {DIR_NAME[k]} <small>{left ? `còn ${left}/${data[k].length}` : `xong ${data[k].length}`}{bad ? ` · ${bad} không đạt` : ''}</small>
            </button>
          );
        })}
      </nav>
      {!reviewer.trim() && <p className="dy-err">Điền tên người duyệt ở trên trước khi bấm Duyệt.</p>}
      {rows.length ? <ul className="dy-list">{rows.map((m) => <Row key={m.file} m={m} alts={data.alts[m.file] ?? []} reviewer={reviewer} onSaved={saved} />)}</ul>
        : <p>Không còn file nào chưa duyệt trong mục này. 🎉</p>}
    </div>
  );
}
