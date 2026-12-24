import { useEffect, useState } from 'react';
import type { Go } from '../App';
import { db, doneDocs, getValue, setValue } from '../db';
import { setVolume } from '../audio';
import { startRec, stopRec, type StartResult } from '../rec/recorder';
import Recordings from './Recordings';
import { Icon } from '../art';
import { SMALL } from '../stations';
import { byId, DIGITS, DOCS, DIGRAPHS, EN_LESSONS, LETTERS, TONE_LESSONS, VAN_LESSONS } from '../content';

const REC_ERRORS: Partial<Record<StartResult, string>> = {
  insecure: 'Trình duyệt chỉ cho dùng camera khi trang mở bằng địa chỉ https:// hoặc localhost.',
  unsupported: 'Trình duyệt này không ghi hình được. Bạn thử mở bằng Chrome, Edge hoặc Safari bản mới.',
  denied: 'Chưa có quyền dùng camera và micro. Bạn bấm nút ghi lần nữa, rồi chọn “Cho phép” khi trình duyệt hỏi. Nếu trình duyệt không hỏi, bạn xem quyền camera trong cài đặt của máy.',
  blocked: 'Trình duyệt đang chặn camera hoặc micro của trang này. Bạn bấm biểu tượng bên trái địa chỉ trang, cho phép cả camera và micro, tải lại trang rồi thử lại.',
  framed: 'Trang đang mở bên trong một ứng dụng khác nên không dùng được camera. Bạn mở địa chỉ này bằng trình duyệt như Chrome.',
  nocamera: 'Không tìm thấy camera hoặc micro. Máy cần có cả hai.',
  inuse: 'Camera hoặc micro không chạy. Có thể ứng dụng khác (như Zoom) đang dùng; bạn tắt ứng dụng đó rồi thử lại.',
  full: 'Máy sắp hết chỗ trống. Bạn xoá bớt bản ghi hoặc file khác rồi thử lại.',
  error: 'Không bắt đầu ghi được. Bạn tải lại trang rồi thử lại.',
};

type RecMode = 'off' | 'child' | 'both';
const REC_MODES: [RecMode, string][] = [['off', 'Không ghi hình'], ['child', 'Chỉ ghi bé, không ghi màn hình'], ['both', 'Ghi bé và màn hình bài học']];

/** Độ tuổi quyết định số toa mỗi lần (maxCars). Chỉ lưu số toa, không lưu tuổi của bé. */
const AGES: [number, string][] = [[SMALL, `3–4 tuổi: từng nhóm nhỏ, tối đa ${SMALL} bài mỗi lần`], [0, '5–6 tuổi: hiện đủ các bài']];

/** Câu báo nằm cuối trang cài đặt: cuộn tới, không thì trên màn thấp phụ huynh bấm mà không thấy gì. */
const showUp = (el: HTMLElement | null) => { el?.scrollIntoView({ block: 'nearest' }); };

const problem = () => [2 + Math.floor(Math.random() * 8), 2 + Math.floor(Math.random() * 8)];

/** Parent gate (a multiplication a 4–6 year old can't do), then settings. */
export default function Parent({ go, onOpen, onSaved }: { go: Go; onOpen: () => void; onSaved: () => void }) {
  const [[a, b], setProblem] = useState(problem);
  const [input, setInput] = useState('');
  const [wrong, setWrong] = useState(0);
  const [open, setOpen] = useState(false);

  const submit = () => {
    if (Number(input) === a * b) { stopRec(); onOpen(); return setOpen(true); }
    setInput('');
    if (wrong + 1 >= 3) { setProblem(problem()); setWrong(0); } else setWrong(wrong + 1);
  };

  if (open) return <Settings go={go} onSaved={onSaved} />;
  return (
    <div className="screen center">
      <header><button onClick={() => go({ name: 'picker' })} aria-label="Quay lại"><Icon name="back" /></button></header>
      <h1>Dành cho phụ huynh: {a} × {b} = {input || '?'}</h1>
      <div className="keypad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <button key={n} onClick={() => setInput(input + n)}>{n}</button>)}
        <button onClick={() => setInput(input.slice(0, -1))} aria-label="Xoá"><Icon name="erase" /></button>
        <button onClick={() => setInput(input + 0)}>0</button>
        <button className="primary" onClick={submit}>OK</button>
      </div>
    </div>
  );
}

function Settings({ go, onSaved }: { go: Go; onSaved: () => void }) {
  const [minutes, setMinutes] = useState(15);
  const [volume, setVol] = useState(1);
  const [cars, setCars] = useState(0);
  const [rec, setRec] = useState<RecMode>('off'); // không nhớ lần trước: mỗi buổi phụ huynh tự chọn ghi
  const [docs, setDocs] = useState(0);
  const [recs, setRecs] = useState(false); // đang xem các bản ghi
  const [busy, setBusy] = useState(false); // đang chờ phụ huynh cho phép camera
  const [recError, setRecError] = useState('');
  const [stats, setStats] = useState({ done: 0, tones: 0, digraphs: 0, digits: 0, van: 0, en: 0, stars: 0, reviews: 0 });

  useEffect(() => {
    getValue('sessionMinutes').then(setMinutes);
    getValue('volume').then(setVol);
    getValue('maxCars').then(setCars);
    doneDocs().then((s) => setDocs(DOCS.filter((d) => s.has(d.id)).length));
    Promise.all([db.progress.toArray(), getValue('starsTotal'), db.reviewSessions.filter((s) => !!s.finishedAt).count()])
      .then(([ps, bonus, reviews]) => setStats({ done: ps.filter((p) => byId(p.letterId)?.kind === 'letter').length, tones: ps.filter((p) => byId(p.letterId)?.kind === 'tone').length, digraphs: ps.filter((p) => byId(p.letterId)?.kind === 'digraph').length, digits: ps.filter((p) => byId(p.letterId)?.kind === 'digit').length, van: ps.filter((p) => byId(p.letterId)?.kind === 'van').length, en: EN_LESSONS.filter((l) => ps.some((p) => p.letterId === l.id)).length, stars: ps.reduce((n, p) => n + p.stars, bonus), reviews }));
  }, []);

  const save = async () => {
    await setValue('sessionMinutes', minutes);
    await setValue('volume', volume);
    await setValue('maxCars', cars);
    setVolume(volume);
    onSaved();
    go({ name: 'picker' }); // không qua home(): phụ huynh vừa cài đặt xong, chưa phải lúc mời bé ôn tập
  };

  const record = async () => {
    if (busy) return;
    setBusy(true);
    setRecError('');
    const r = await startRec(rec === 'both');
    setBusy(false);
    if (r === 'ok') await save();
    else setRecError(REC_ERRORS[r] ?? '');
  };

  if (recs) return <Recordings onBack={() => setRecs(false)} />;
  return (
    <div className="screen settings">
      <h1>Cài đặt</h1>
      <p>Bé đã học {stats.done}/{LETTERS.length} chữ, {stats.tones}/{TONE_LESSONS.length} dấu thanh, {stats.digraphs}/{DIGRAPHS.length} chữ ghép, {stats.digits}/{DIGITS.length} chữ số, {stats.van}/{VAN_LESSONS.length} vần,{DOCS.length > 0 && ` ${docs}/${DOCS.length} bài đọc,`}{EN_LESSONS.length > 0 && ` ${stats.en}/${EN_LESSONS.length} bài tiếng Anh,`} {stats.reviews} lần ôn tập, tổng {stats.stars} ⭐.</p>
      <label>Thời gian mỗi phiên: {minutes} phút
        <input type="range" min={5} max={30} step={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} />
      </label>
      <label>Âm lượng: {Math.round(volume * 100)}%
        <input type="range" min={0} max={1} step={0.1} value={volume} onChange={(e) => setVol(+e.target.value)} />
      </label>
      <div className="rec-box">
        <fieldset disabled={busy}>
          <legend>Độ tuổi của bé</legend>
          {AGES.map(([n, text]) => (
            <label key={n}><input type="radio" name="train" checked={cars === n} onChange={() => setCars(n)} /> {text}</label>
          ))}
        </fieldset>
      </div>
      <div className="rec-box">
        <fieldset disabled={busy}>
          <legend>Ghi hình buổi này</legend>
          {REC_MODES.map(([mode, text]) => (
            <label key={mode}><input type="radio" name="rec" checked={rec === mode} onChange={() => { setRec(mode); setRecError(''); }} /> {text}</label>
          ))}
        </fieldset>
        <button onClick={() => setRecs(true)} disabled={busy}>Bản ghi</button>
        <small>Ghi mặt và giọng bé trong lúc học. Video chỉ nằm trong máy này. Khi bạn vào lại trang này, app sẽ dừng ghi.</small>
      </div>
      {busy && <p ref={showUp} className="rec-msg" role="status">Đang mở camera. Nếu trình duyệt hỏi, bạn chọn “Cho phép” để dùng camera và micro.</p>}
      {recError && <p ref={showUp} className="rec-msg bad" role="alert">{recError}</p>}
      <button className="primary" onClick={rec === 'off' ? save : record} disabled={busy}>{rec === 'off' ? 'Lưu và quay lại' : '🎥 Lưu và bắt đầu ghi'}</button>
    </div>
  );
}
