import { useEffect, useReducer, useRef, useState } from 'react';
import type { Go } from '../App';
import { BOARD_STROKES, byId, mindmapBoards, S, SAMPLES } from '../content';
import { BASELINE, boardWidth, LI, LI_MAX, LI_MIN, offsetX } from '../content/board';
import { createTracker, demoAt, starsFor, type Pt } from '../tracing';
import { getValue, saveLetter, setValue } from '../db';
import { play } from '../audio';
import { Cat, Icon } from '../art';

/** Màu mực bé chọn để tô (chỉ là màu nét, không đổi hình chữ). Lưu số thứ tự trong cài đặt `inkColor`. */
export const INKS = [
  { color: '#4a90d9', label: 'Xanh dương' },
  { color: '#e5484d', label: 'Đỏ' },
  { color: '#2f9e44', label: 'Xanh lá' },
  { color: '#8e4ec6', label: 'Tím' },
  { color: '#f08c00', label: 'Cam' },
  { color: '#d6409f', label: 'Hồng' },
];

// Phần bảng nhìn thấy: khung ô li (y 40–360) cộng nửa bề rộng nét và chấm đặt bút, cho chữ to nhất có thể.
const VIEW_TOP = 20, VIEW_HEIGHT = 360;

const d = (pts: Pt[]) => (pts.length ? 'M' + pts.map((p) => p.join(' ')).join('L') : '');

/** Khung ô li: kẻ ngang mỗi li, đường kẻ 1 (y = 0) đậm; kẻ dọc mỗi li, khớp với gốc toạ độ của chữ. */
function Grid({ x0, width }: { x0: number; width: number }) {
  const top = BASELINE - LI_MAX * LI, bottom = BASELINE - LI_MIN * LI;
  const rows = Array.from({ length: LI_MAX - LI_MIN + 1 }, (_, k) => LI_MIN + k);
  const first = x0 - Math.floor(x0 / LI) * LI;
  const cols = Array.from({ length: Math.floor((width - first) / LI) + 1 }, (_, k) => first + k * LI);
  return (
    <g className="grid-li">
      {cols.map((x) => <line key={`c${x}`} x1={x} x2={x} y1={top} y2={bottom} />)}
      {rows.map((y) => <line key={`r${y}`} x1={0} x2={width} y1={BASELINE - y * LI} y2={BASELINE - y * LI} className={y === 0 ? 'base' : ''} />)}
    </g>
  );
}

export default function Trace({ letterId, go }: { letterId: string; go: Go }) {
  const letter = byId(letterId);
  const samples = SAMPLES.get(letterId)!;
  const strokes = BOARD_STROKES.get(letterId)!;
  const li = letter.strokes.map((st) => st.points), width = boardWidth(li);
  const [tracker, setTracker] = useState(() => createTracker(samples));
  const [, render] = useReducer((n: number) => n + 1, 0);
  const [miss, setMiss] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const [ink, setInk] = useState(0);
  // Tô mẫu: bút chạy theo đúng thứ tự nét trong dữ liệu chữ. demoStart = thời điểm bắt đầu (null = không chạy).
  const [demoStart, setDemoStart] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const hear = () => play(letter.kind === 'tone' ? `tones/${letter.tone}` : `letters/${letter.id}`);
  const showDemo = () => { setTracker(createTracker(samples)); setDemoStart(performance.now()); setNow(performance.now()); };

  useEffect(() => { getValue('inkColor').then((k) => setInk(k % INKS.length)); }, []);
  useEffect(() => { hear(); showDemo(); }, [letterId]);
  useEffect(() => {
    if (demoStart === null) return;
    let raf = 0;
    const tick = (t: number) => {
      setNow(t);
      if (demoAt(samples, t - demoStart).done) setDemoStart(null);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [demoStart, samples]);

  const pickInk = (k: number) => { setInk(k); setValue('inkColor', k); };

  // Screen coordinates → the board's box (400 cao, rộng ≥ 400).
  const toBox = (e: { clientX: number; clientY: number }): Pt => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return [p.x, p.y];
  };

  const onDown = (e: React.PointerEvent) => {
    setDemoStart(null); // bé chạm vào bảng thì dừng tô mẫu và tô luôn
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!tracker.down(toBox(e))) {
      setMiss((n) => n + 1);
      play(S.startHere.audio);
    }
    render();
  };
  const onMove = (e: React.PointerEvent) => {
    if (tracker.index < 0) return;
    for (const ev of e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) tracker.move(toBox(ev));
    render();
  };
  const onUp = async (e: React.PointerEvent) => {
    if (tracker.index < 0) return;
    const r = tracker.up(toBox(e));
    render();
    if (r === 'done') {
      const dev = tracker.deviation();
      const stars = starsFor(dev);
      await saveLetter(letterId, stars, dev); // save before showing the reward
      // Chữ có danh sách từ thì chơi Sơ đồ từ trước khi nhận thưởng.
      go(mindmapBoards(letterId).length ? { name: 'mindmap', letterId, stars, step: 0 } : { name: 'reward', letterId, stars });
    }
  };

  const cur = tracker.stroke;
  const s = samples[cur];
  const last = s ? s[s.length - 1] : null;
  const demo = demoStart === null ? null : demoAt(samples, now - demoStart);
  const ds = demo && samples[demo.stroke];
  const pen = ds && ds[Math.max(0, demo!.index)];
  return (
    <div className="screen trace">
      <header>
        <button onClick={() => go({ name: 'picker' })} aria-label="Quay lại"><Icon name="back" /></button>
        <button className="sun" onClick={hear} aria-label="Nghe"><Icon name="sound" /></button>
        <button className="coral" onClick={() => setTracker(createTracker(samples))} aria-label="Tô lại"><Icon name="redo" /></button>
        <button className="leaf" onClick={showDemo} aria-label="Xem cách tô"><Icon name="eye" /></button>
      </header>
      <aside>
        {/* Chữ in hoa chỉ để bé nhận mặt chữ; bé tô chữ viết thường (chuẩn mục 2). Bài dấu: tiếng + tên dấu. Chữ số: số + tên số. Vần: vần + số bài. */}
        {letter.kind === 'tone' || letter.kind === 'digit' || letter.kind === 'van'
          ? <span className="letter-pair" aria-hidden="true">{letter.char} <small>{letter.upper}</small></span>
          : <span className={letter.char.length > 1 ? 'letter-pair many' : 'letter-pair'} aria-hidden="true"><span>{letter.upper}</span> <span>{letter.char}</span></span>}
        <div className="ink-list" role="group" aria-label="Chọn màu">
          {INKS.map((c, k) => (
            <button key={c.color} onClick={() => pickInk(k)} aria-label={c.label} aria-pressed={k === ink} className={k === ink ? 'on' : ''} style={{ background: c.color }} />
          ))}
        </div>
      </aside>
      <div className="easel">
      <svg ref={svg} className={demo ? 'board demo' : 'board'} style={{ '--ink': INKS[ink].color } as React.CSSProperties} viewBox={`0 ${VIEW_TOP} ${width} ${VIEW_HEIGHT}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0L10 5L0 10z" style={{ fill: "var(--ink, #4a90d9)" }} />
          </marker>
        </defs>
        <Grid x0={offsetX(li)} width={width} />
        {demo ? (
          <>
            {strokes.map((st, k) => <path key={k} d={d(st)} className={k < demo.stroke ? 'stroke done' : 'stroke guide'} />)}
            {ds && pen && (
              <>
                <path d={d(ds.slice(0, demo.index + 1))} className="stroke done" />
                <g className="start">
                  <circle cx={ds[0][0]} cy={ds[0][1]} r="13" />
                  <text x={ds[0][0]} y={ds[0][1] + 5}>{demo.stroke + 1}</text>
                </g>
                <circle cx={pen[0]} cy={pen[1]} r="11" className="pen" />
              </>
            )}
          </>
        ) : strokes.map((st, k) => <path key={k} d={d(st)} className={k < cur ? 'stroke done' : 'stroke guide'} />)}
        {!demo && s && last && (
          <>
            <path d={d(s.slice(0, tracker.index + 1))} className="stroke done" />
            <path d={d(tracker.trail)} className="finger" />
            <path d={d(s.slice(4, 12))} className="arrow" markerEnd="url(#arrow)" />
            <circle cx={last[0]} cy={last[1]} r="8" className="end" />
            <g key={miss} className={miss ? 'start flash' : 'start'}>
              <circle cx={s[0][0]} cy={s[0][1]} r="13" />
              <text x={s[0][0]} y={s[0][1] + 5}>{cur + 1}</text>
            </g>
          </>
        )}
      </svg>
      </div>
      <Cat />
    </div>
  );
}
