import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { clockText, elapsed } from '../rec/rec';
import { liveRec, onRecording, stopRec, togglePause } from '../rec/recorder';

/** Khung camera nổi khi đang ghi hình: thấy hình trực tiếp, kéo đi chỗ khác được, tạm dừng, dừng (hỏi lại để bé khỏi bấm nhầm). */
export default function RecPanel() {
  const live = useSyncExternalStore(onRecording, liveRec);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null); // null = góc dưới bên phải
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState('');
  const [, tick] = useState(0);
  const box = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null);
  const grab = useRef<{ x: number; y: number } | null>(null), was = useRef(false);
  const cam = live?.cam, on = !!live;

  useEffect(() => { if (video.current && cam) video.current.srcObject = cam; }, [cam]);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(t);
  }, [on]);
  // Dừng vì bất cứ lý do gì (bấm nút, hết giờ, hết chỗ) đều báo kết quả lưu.
  useEffect(() => {
    if (on) { was.current = true; setNote(''); return; }
    if (!was.current) return;
    was.current = false;
    setAsking(false);
    let t = 0, gone = false;
    stopRec().then((ok) => {
      if (gone) return;
      setNote(ok ? '✅ Đã lưu bản ghi' : '⚠️ Chưa lưu được hết bản ghi');
      t = window.setTimeout(() => setNote(''), 3000);
    });
    return () => { gone = true; clearTimeout(t); };
  }, [on]);

  const move = (x: number, y: number) => {
    const b = box.current!;
    setPos({ x: Math.max(0, Math.min(x, innerWidth - b.offsetWidth)), y: Math.max(0, Math.min(y, innerHeight - b.offsetHeight)) });
  };
  useEffect(() => {
    const fit = () => { if (box.current && pos) move(pos.x, pos.y); }; // xoay máy: không để khung ra ngoài màn hình
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [pos]);

  if (!live) return note ? <div className="rec-note" role="status">{note}</div> : null;
  return (
    <div ref={box} className={live.paused ? 'rec-panel paused' : 'rec-panel'} style={pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined}
      onPointerDown={(e) => {
        if ((e.target as Element).closest('button')) return;
        const r = box.current!.getBoundingClientRect();
        grab.current = { x: e.clientX - r.x, y: e.clientY - r.y };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => { if (grab.current) move(e.clientX - grab.current.x, e.clientY - grab.current.y); }}
      onPointerUp={() => { grab.current = null; }} onPointerCancel={() => { grab.current = null; }}>
      <video ref={video} autoPlay muted playsInline />
      <span className="rec-time">{live.paused ? '⏸' : <i />} {clockText(elapsed(live.clock, Date.now()))}</span>
      {asking ? (
        <div className="rec-ctl">
          <span>Dừng ghi?</span>
          <button onClick={() => stopRec()}>Dừng</button>
          <button onClick={() => { setAsking(false); if (live.paused) togglePause(); }}>Ghi tiếp</button>
        </div>
      ) : (
        <div className="rec-ctl">
          <button onClick={togglePause} aria-label={live.paused ? 'Ghi tiếp' : 'Tạm dừng ghi'}>
            <svg viewBox="0 0 24 24">{live.paused ? <path d="M7 4l13 8-13 8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}</svg>
          </button>
          <button onClick={() => setAsking(true)} aria-label="Dừng ghi"><svg viewBox="0 0 24 24"><path d="M5 5h14v14H5z" /></svg></button>
        </div>
      )}
    </div>
  );
}
