import { useEffect, useState } from 'react';
import { fileName, KEEP, type Rec, type ScreenEvent } from '../rec/rec';
import { deleteRecs, listRecs, recScreen, recVideo, tidyRecs } from '../rec/recDb';
import { stopRec } from '../rec/recorder';
import Replay, { findLength } from './Replay';
import { Icon } from '../art';

const when = (r: Rec) => new Date(r.startedAt).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const long = (r: Rec) => { const s = Math.round(r.durationMs / 1000); return `${Math.floor(s / 60)} phút ${s % 60} giây`; };
const size = (r: Rec) => `${(r.bytes / 1024 / 1024).toFixed(1)} MB`;
// iPad tự nhận là máy Mac, nhưng máy Mac không có màn cảm ứng.
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Các bản ghi hình: xem lại, lưu vào máy, xoá. Chỉ mở từ trang Cài đặt, sau cổng phụ huynh. */
export default function Recordings({ onBack }: { onBack: () => void }) {
  const [recs, setRecs] = useState<Rec[] | null>(null);
  const [open, setOpen] = useState<{ rec: Rec; video: Blob; events: ScreenEvent[] } | null>(null);
  const [msg, setMsg] = useState('');

  const refresh = () => listRecs().then(setRecs);
  const fail = () => { setRecs((r) => r ?? []); setMsg('Không đọc được bản ghi trong máy.'); };
  useEffect(() => { stopRec().then(() => tidyRecs()).then(refresh).catch(fail); }, []);

  const remove = async (list: Rec[], ask: string) => {
    if (!window.confirm(ask)) return;
    await deleteRecs(list.map((r) => r.id)).then(refresh).catch(fail);
  };

  if (open) return <Player {...open} onBack={() => setOpen(null)} />;
  return (
    <div className="screen settings">
      <header><button onClick={onBack} aria-label="Quay lại"><Icon name="back" /></button><h1>Bản ghi</h1></header>
      <p>Bản ghi chỉ nằm trong máy này. App giữ {KEEP} bản mới nhất và tự xoá sau 7 ngày.</p>
      {msg && <p role="alert">{msg}</p>}
      {recs?.length === 0 && <p>Chưa có bản ghi nào.</p>}
      {recs?.map((r) => (
        <div className="rec-row" key={r.id}>
          <span>{when(r)}<small>{long(r)}, {size(r)}</small></span>
          <button onClick={() => Promise.all([recVideo(r), recScreen(r)]).then(([video, events]) => setOpen({ rec: r, video, events })).catch(fail)}>Xem</button>
          <button onClick={() => remove([r], `Xoá bản ghi ${when(r)}?`)}>Xoá</button>
        </div>
      ))}
      {recs && recs.length > 1 && <button onClick={() => remove(recs, `Xoá cả ${recs.length} bản ghi?`)}>Xoá hết</button>}
    </div>
  );
}

function Player({ rec, video, events, onBack }: { rec: Rec; video: Blob; events: ScreenEvent[]; onBack: () => void }) {
  const [url, setUrl] = useState<string>();
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const u = URL.createObjectURL(video);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [video]);

  const save = async () => {
    const name = fileName(rec);
    const file = new File([video], name, { type: video.type });
    // iPad/iPhone: app cài ngoài màn hình chính không tải file về được, phải qua bảng chia sẻ của máy.
    if (isIOS() && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] })
        .catch((e: Error) => { if (e.name !== 'AbortError') setMsg('Không lưu được. Bạn thử lại nhé.'); });
      return;
    }
    const a = document.createElement('a');
    a.href = url!;
    a.download = name;
    a.click();
    setMsg(`Đang lưu ${name} vào thư mục Tải xuống.`);
  };

  return (
    <div className={events.length ? 'screen replay' : 'screen settings'}>
      <header>
        <button onClick={onBack} aria-label="Quay lại"><Icon name="back" /></button>
        <h1>{when(rec)}</h1>
        <button className="primary" onClick={save} disabled={!url}>Lưu vào máy</button>
      </header>
      {url && (events.length
        ? <Replay rec={rec} events={events} url={url} />
        : <video className="rec-video" src={url} controls playsInline onLoadedMetadata={(e) => findLength(e.currentTarget)} />)}
      {msg && <p role="status">{msg}</p>}
      <p><small>File lưu vào máy là video bé kèm tiếng, chưa có màn hình bài học. File đã lưu không tự xoá. iCloud hoặc Google Photos trên máy có thể tự đưa file lên mạng.</small></p>
    </div>
  );
}
