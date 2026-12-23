import { useEffect, useRef, useState } from 'react';
import type { Replayer } from 'rrweb';
import { clockText, drifted, type Rec, type ScreenEvent } from '../rec/rec';

type Size = { width: number; height: number };
const META = 4; // loại sự kiện của rrweb mang cỡ màn hình lúc ghi

/** Video ghi theo đoạn có thể không có độ dài: tua tới cuối một lần để trình duyệt tự tính, rồi về đầu. */
export const findLength = (v: HTMLVideoElement) => {
  if (v.duration !== Infinity) return;
  v.addEventListener('durationchange', () => { v.currentTime = 0; }, { once: true });
  v.currentTime = 1e9;
};

/** Xem lại kiểu Zoom: màn hình bài học ở giữa, mặt bé ở góc. Video là đồng hồ chính, màn hình chạy theo. */
export default function Replay({ rec, events, url }: { rec: Rec; events: ScreenEvent[]; url: string }) {
  const stage = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null);
  const player = useRef<Replayer | null>(null);
  const [size, setSize] = useState<Size>(() => (events.find((e) => e.type === META)?.data as Size | undefined) ?? { width: 1024, height: 768 });
  const [scale, setScale] = useState(0);
  const [ms, setMs] = useState(0);
  const [playing, setPlaying] = useState(false);

  /** Vị trí của màn hình ứng với giờ video hiện tại. */
  const at = () => Math.max(0, rec.startedAt + video.current!.currentTime * 1000 - events[0].timestamp);

  useEffect(() => {
    let gone = false;
    Promise.all([import('rrweb'), import('rrweb/dist/style.css')]).then(([{ Replayer }]) => {
      if (gone) return;
      const r = new Replayer(events as ConstructorParameters<typeof Replayer>[0], {
        root: root.current!, showWarning: false, triggerFocus: false,
        mouseTail: false,
        insertStyleRules: ['.rec-panel, .rec-note { display: none !important; }'], // đã có video bé ở góc
      });
      r.on('resize', (s) => setSize(s as Size));
      player.current = r;
      if (video.current!.paused) r.pause(at()); else r.play(at());
    });
    return () => { gone = true; player.current?.destroy(); player.current = null; };
  }, [events]);

  useEffect(() => {
    const fit = () => setScale(Math.min(stage.current!.clientWidth / size.width, stage.current!.clientHeight / size.height));
    const o = new ResizeObserver(fit);
    o.observe(stage.current!);
    return () => o.disconnect();
  }, [size]);

  const run = () => player.current?.play(at());
  const hold = () => player.current?.pause(at());
  const toggle = () => { const v = video.current!; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  return (
    <>
      <div className="rp-stage" ref={stage}>
        <div className="rp-frame" style={{ width: size.width * scale, height: size.height * scale }}>
          <div ref={root} className="rp-screen" style={{ transform: `scale(${scale})` }} />
          <video ref={video} src={url} playsInline onLoadedMetadata={(e) => findLength(e.currentTarget)}
            onPlaying={() => { setPlaying(true); run(); }} onPause={() => { setPlaying(false); hold(); }} onWaiting={hold}
            onSeeked={(e) => { setMs(e.currentTarget.currentTime * 1000); if (e.currentTarget.paused) hold(); else run(); }}
            onTimeUpdate={(e) => {
              setMs(e.currentTarget.currentTime * 1000);
              const r = player.current;
              // Qua thay đổi cuối cùng (vd. bé ngồi đọc, không chạm) thì đồng hồ của rrweb đứng lại: giữ nguyên màn hình, đừng dựng lại.
              if (r && !e.currentTarget.paused && at() < r.getMetaData().totalTime && drifted(r.getCurrentTime(), at())) run();
            }} />
        </div>
      </div>
      <div className="rp-ctl">
        <button onClick={toggle} aria-label={playing ? 'Tạm dừng' : 'Phát'}>
          <svg viewBox="0 0 24 24">{playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}</svg>
        </button>
        <input type="range" min={0} max={rec.durationMs} step={100} value={Math.min(ms, rec.durationMs)} aria-label="Tua"
          onChange={(e) => { setMs(+e.target.value); video.current!.currentTime = +e.target.value / 1000; }} />
        <span>{clockText(ms)} / {clockText(rec.durationMs)}</span>
      </div>
    </>
  );
}
