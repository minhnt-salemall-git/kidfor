import { useEffect, useState } from 'react';
import { home, type Go } from '../App';
import { db, doneDocs, getValue, setValue } from '../db';
import { setVolume } from '../audio';
import { startRec, stopRec, type StartResult } from '../rec/recorder';
import Recordings from './Recordings';
import { byId, DIGITS, DOCS, DIGRAPHS, LETTERS, TONE_LESSONS, VAN_LESSONS } from '../content';

const REC_ERRORS: Partial<Record<StartResult, string>> = {
  unsupported: 'Máy hoặc trình duyệt này không ghi hình được.',
  denied: 'Chưa có quyền dùng camera và micro. Bạn cho phép trong cài đặt của trình duyệt rồi thử lại.',
  nocamera: 'Không tìm thấy camera hoặc micro.',
  full: 'Máy sắp hết chỗ trống. Bạn xoá bớt bản ghi hoặc file khác rồi thử lại.',
  error: 'Không mở được camera. Có thể ứng dụng khác đang dùng camera.',
};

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
      <header><button onClick={() => home(go)} aria-label="Quay lại">⬅</button></header>
      <h1>Dành cho phụ huynh: {a} × {b} = {input || '?'}</h1>
      <div className="keypad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <button key={n} onClick={() => setInput(input + n)}>{n}</button>)}
        <button onClick={() => setInput(input.slice(0, -1))} aria-label="Xoá">⌫</button>
        <button onClick={() => setInput(input + 0)}>0</button>
        <button className="primary" onClick={submit}>OK</button>
      </div>
    </div>
  );
}

function Settings({ go, onSaved }: { go: Go; onSaved: () => void }) {
  const [minutes, setMinutes] = useState(15);
  const [volume, setVol] = useState(1);
  const [recScreen, setRecScreen] = useState(1); // 1 = ghi cả màn hình bài học, 0 = chỉ ghi bé
  const [docs, setDocs] = useState(0);
  const [recs, setRecs] = useState(false); // đang xem các bản ghi
  const [busy, setBusy] = useState(false); // đang chờ phụ huynh cho phép camera
  const [recError, setRecError] = useState('');
  const [stats, setStats] = useState({ done: 0, tones: 0, digraphs: 0, digits: 0, van: 0, stars: 0, reviews: 0 });

  useEffect(() => {
    getValue('sessionMinutes').then(setMinutes);
    getValue('volume').then(setVol);
    getValue('recScreen').then(setRecScreen);
    doneDocs().then((s) => setDocs(DOCS.filter((d) => s.has(d.id)).length));
    Promise.all([db.progress.toArray(), getValue('starsTotal'), db.reviewSessions.filter((s) => !!s.finishedAt).count()])
      .then(([ps, bonus, reviews]) => setStats({ done: ps.filter((p) => byId(p.letterId)?.kind === 'letter').length, tones: ps.filter((p) => byId(p.letterId)?.kind === 'tone').length, digraphs: ps.filter((p) => byId(p.letterId)?.kind === 'digraph').length, digits: ps.filter((p) => byId(p.letterId)?.kind === 'digit').length, van: ps.filter((p) => byId(p.letterId)?.kind === 'van').length, stars: ps.reduce((n, p) => n + p.stars, bonus), reviews }));
  }, []);

  const save = async () => {
    await setValue('sessionMinutes', minutes);
    await setValue('volume', volume);
    await setValue('recScreen', recScreen);
    setVolume(volume);
    onSaved();
    home(go);
  };

  const record = async () => {
    setBusy(true);
    setRecError('');
    const r = await startRec(recScreen === 1);
    setBusy(false);
    if (r === 'ok') await save();
    else setRecError(REC_ERRORS[r] ?? '');
  };

  if (recs) return <Recordings onBack={() => setRecs(false)} />;
  return (
    <div className="screen settings">
      <h1>Cài đặt</h1>
      <p>Bé đã tô {stats.done}/{LETTERS.length} chữ, {stats.tones}/{TONE_LESSONS.length} dấu thanh, {stats.digraphs}/{DIGRAPHS.length} chữ ghép, {stats.digits}/{DIGITS.length} chữ số, {stats.van}/{VAN_LESSONS.length} vần,{DOCS.length > 0 && ` ${docs}/${DOCS.length} bài đọc,`} {stats.reviews} lần ôn tập, tổng {stats.stars} ⭐.</p>
      <label>Thời gian mỗi phiên: {minutes} phút
        <input type="range" min={5} max={30} step={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} />
      </label>
      <label>Âm lượng: {Math.round(volume * 100)}%
        <input type="range" min={0} max={1} step={0.1} value={volume} onChange={(e) => setVol(+e.target.value)} />
      </label>
      <div className="rec-box">
        <fieldset disabled={busy}>
          <legend>Khi ghi hình</legend>
          <label><input type="radio" name="rec" checked={recScreen === 1} onChange={() => setRecScreen(1)} /> Ghi bé và màn hình bài học</label>
          <label><input type="radio" name="rec" checked={recScreen === 0} onChange={() => setRecScreen(0)} /> Chỉ ghi bé, không ghi màn hình</label>
        </fieldset>
        <button onClick={record} disabled={busy}>🎥 Ghi hình buổi này</button>
        <button onClick={() => setRecs(true)} disabled={busy}>Bản ghi</button>
        <small>Ghi mặt và giọng bé trong lúc học. Video chỉ nằm trong máy này. Khi bạn vào lại trang này, app sẽ dừng ghi.</small>
        {recError && <small role="alert">{recError}</small>}
      </div>
      <button className="primary" onClick={save} disabled={busy}>Lưu và quay lại</button>
    </div>
  );
}
