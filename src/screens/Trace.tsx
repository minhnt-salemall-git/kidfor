import { useEffect, useReducer, useRef, useState } from 'react';
import type { Go } from '../App';
import { BOARD_STROKES, byId, mindmapBoards, S, SAMPLES } from '../content';
import { BASELINE, BOARD, LI, LI_MAX, LI_MIN, offsetX } from '../content/board';
import { createTracker, starsFor, type Pt } from '../tracing';
import { saveLetter } from '../db';
import { play } from '../audio';

const d = (pts: Pt[]) => (pts.length ? 'M' + pts.map((p) => p.join(' ')).join('L') : '');

/** Khung ô li: kẻ ngang mỗi li, đường kẻ 1 (y = 0) đậm; kẻ dọc mỗi li, khớp với gốc toạ độ của chữ. */
function Grid({ x0 }: { x0: number }) {
  const top = BASELINE - LI_MAX * LI, bottom = BASELINE - LI_MIN * LI;
  const rows = Array.from({ length: LI_MAX - LI_MIN + 1 }, (_, k) => LI_MIN + k);
  const first = x0 - Math.floor(x0 / LI) * LI;
  const cols = Array.from({ length: Math.floor((BOARD - first) / LI) + 1 }, (_, k) => first + k * LI);
  return (
    <g className="grid-li">
      {cols.map((x) => <line key={`c${x}`} x1={x} x2={x} y1={top} y2={bottom} />)}
      {rows.map((y) => <line key={`r${y}`} x1={0} x2={BOARD} y1={BASELINE - y * LI} y2={BASELINE - y * LI} className={y === 0 ? 'base' : ''} />)}
    </g>
  );
}

export default function Trace({ letterId, go }: { letterId: string; go: Go }) {
  const letter = byId(letterId);
  const samples = SAMPLES.get(letterId)!;
  const strokes = BOARD_STROKES.get(letterId)!;
  const [tracker, setTracker] = useState(() => createTracker(samples));
  const [, render] = useReducer((n: number) => n + 1, 0);
  const [miss, setMiss] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const hear = () => play(letter.kind === 'tone' ? `tones/${letter.tone}` : `letters/${letter.id}`);

  useEffect(() => { hear(); }, [letterId]);

  // Screen coordinates → the board's 400 × 400 box.
  const toBox = (e: { clientX: number; clientY: number }): Pt => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return [p.x, p.y];
  };

  const onDown = (e: React.PointerEvent) => {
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
  return (
    <div className="screen trace">
      <header>
        <button onClick={() => go({ name: 'picker' })} aria-label="Quay lại">⬅</button>
        <button onClick={hear} aria-label="Nghe">🔊</button>
        <button onClick={() => setTracker(createTracker(samples))} aria-label="Tô lại">↺</button>
        {/* Chữ in hoa chỉ để bé nhận mặt chữ; bé tô chữ viết thường (chuẩn mục 2). Bài dấu: tiếng + tên dấu. */}
        {letter.kind === 'tone'
          ? <span className="letter-pair" aria-hidden="true">{letter.char} <small>{letter.upper}</small></span>
          : <span className="letter-pair" aria-hidden="true">{letter.upper} {letter.char}</span>}
      </header>
      <svg ref={svg} className="board" viewBox={`0 0 ${BOARD} ${BOARD}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#4a90d9" />
          </marker>
        </defs>
        <Grid x0={offsetX(letter.strokes.map((st) => st.points))} />
        {strokes.map((st, k) => <path key={k} d={d(st)} className={k < cur ? 'stroke done' : 'stroke guide'} />)}
        {s && last && (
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
  );
}
