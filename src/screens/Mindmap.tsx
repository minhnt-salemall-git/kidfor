// Sơ đồ từ: sau khi tô xong một chữ, bé kéo hình vào đúng từ có chữ vừa học. Có thể chạm hình rồi chạm ô thay cho kéo.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Go } from '../App';
import { BOARD_STROKES, byId, S, type Board, type MapWord } from '../content';
import { derange } from '../review';
import { drop, hitSlot, marks, REVEAL_MS, ring, type Tone } from '../mindmap';
import { play } from '../audio';
import { useFeedback } from '../ui';
import { Icon } from '../art';

// Sơ đồ có tỉ lệ cố định 160 × 100 để mũi tên SVG và ô HTML dùng chung một hệ toạ độ.
const W = 160, H = 100;
const COLORS = ['orange', 'yellow', 'green', 'purple'].map((c) => [`var(--${c})`, `var(--${c}-d)`]); // viền, cạnh dưới
const pct = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

/** Từ tâm một thẻ đi về hướng (dx, dy): đi bao nhiêu phần đường thì ra khỏi thẻ (nửa rộng hw, nửa cao hh). */
const leave = (dx: number, dy: number, hw: number, hh: number) => Math.min(hw / Math.abs(dx || 1e-9), hh / Math.abs(dy || 1e-9));

type Drag = { id: string; x: number; y: number; x0: number; y0: number };
const sayWord = (w: MapWord) => play(`words/${w.id}`);

// Dấu thanh đứng một mình, vẽ to cho bé nhìn rõ (font máy không đặt dấu đúng chỗ khi không có nguyên âm).
// TODO(chuan): đối chiếu hình dáng dấu với mẫu chữ 2002 / Vở Tập viết 1.
const TONE_SHAPES: Record<Exclude<Tone, 'ngang'>, string> = {
  huyen: 'M14 8L34 40', // gạch xiên từ trên trái xuống phải
  sac: 'M34 8L14 40', // gạch xiên từ trên phải xuống trái
  hoi: 'M14 16Q14 6 24 6T34 16Q34 24 24 26V36', // móc như dấu hỏi nhỏ, không chấm
  nga: 'M6 30Q14 14 24 24T42 18', // gợn sóng
  nang: '', // chấm tròn
};
function ToneMark({ tone }: { tone: Tone }) {
  return (
    <svg className="mm-mark" viewBox="0 0 48 48" aria-hidden="true">
      {tone === 'nang' ? <circle cx="24" cy="24" r="8" /> : <path d={TONE_SHAPES[tone as Exclude<Tone, 'ngang'>]} />}
    </svg>
  );
}

/** Chữ viết tay theo mẫu chữ (a một tầng), vẽ từ chính dữ liệu nét bé vừa tô — không lấy từ font máy tính (chuẩn mục 4). */
function Written({ id }: { id: string }) {
  const ss = BOARD_STROKES.get(id)!;
  const xs = ss.flat().map((p) => p[0]), ys = ss.flat().map((p) => p[1]);
  const pad = 14, x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
  const box = `${x0} ${y0} ${Math.max(...xs) + pad - x0} ${Math.max(...ys) + pad - y0}`;
  return (
    <svg className="mm-written" viewBox={box} aria-hidden="true">
      {ss.map((st, k) => <path key={k} d={'M' + st.map((p) => p.join(' ')).join('L')} />)}
    </svg>
  );
}

/** Từ có chữ / dấu vừa học tô đỏ. */
const Word = ({ w, board }: { w: MapWord; board: Board }) => (
  <>{marks(w.text, board.target, board.kind).map((m, j) => <span key={j} className={m.hit ? 'hit' : ''}>{m.text}</span>)}</>
);

export default function Mindmap({ letterId, board, onDone, go }: { letterId: string; board: Board; onDone: () => void; go: Go }) {
  const letter = byId(letterId);
  const { words } = board;
  const [round, setRound] = useState(0);
  const tray = useMemo(() => derange(words), [words, round]);
  const nodes = useMemo(() => ring(words.length, 62, 37.5).map((p) => ({ x: W / 2 + p.x, y: H / 2 + p.y })), [words]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [fb, feedback] = useFeedback();
  const slots = useRef(new Map<string, HTMLElement>());
  // Ghép đúng: hiện to chữ + ảnh trong REVEAL_MS để bé nhớ lại; chạm để đóng sớm.
  const [reveal, setRevealState] = useState<{ word: MapWord; last: boolean } | null>(null);
  const revealRef = useRef(reveal);
  const setReveal = (r: typeof reveal) => { revealRef.current = r; setRevealState(r); };
  const revealTimer = useRef(0), sayTimer = useRef(0), doneTimer = useRef(0);

  useEffect(() => { play(S.mindmapTitle.audio); }, []);
  useEffect(() => () => [revealTimer, sayTimer, doneTimer].forEach((t) => clearTimeout(t.current)), []);

  const closeReveal = () => {
    clearTimeout(revealTimer.current);
    const last = revealRef.current?.last;
    setReveal(null);
    if (last) doneTimer.current = window.setTimeout(onDone, 300);
  };

  const restart = () => { [revealTimer, sayTimer, doneTimer].forEach((t) => clearTimeout(t.current)); setReveal(null); setPlaced([]); setPicked(null); setRound(round + 1); };

  const place = (imageId: string, slotId: string | null) => {
    const r = drop(placed, imageId, slotId);
    if (r === 'miss') return;
    setPicked(null);
    if (r === 'wrong') {
      setShake(imageId);
      setTimeout(() => setShake(null), 500);
      return feedback(false);
    }
    feedback(true);
    const word = words.find((w) => w.id === imageId)!;
    const next = [...placed, imageId];
    setPlaced(next);
    // Lời khen phát trước, đọc từ ngay sau để không chồng tiếng.
    clearTimeout(sayTimer.current);
    sayTimer.current = window.setTimeout(() => sayWord(word), 700);
    setReveal({ word, last: next.length === words.length });
    clearTimeout(revealTimer.current);
    revealTimer.current = window.setTimeout(closeReveal, REVEAL_MS);
  };

  const onDown = (e: React.PointerEvent, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  };
  const onMove = (e: React.PointerEvent) => drag && setDrag({ ...drag, x: e.clientX, y: e.clientY });
  const onUp = (e: React.PointerEvent) => {
    if (!drag) return;
    setDrag(null);
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 12) return setPicked(drag.id === picked ? null : drag.id); // a tap
    const rects = [...slots.current].map(([id, el]) => ({ id, ...el.getBoundingClientRect().toJSON() }));
    place(drag.id, hitSlot(e.clientX, e.clientY, rects));
  };
  const tapSlot = (w: MapWord) => (picked ? place(picked, w.id) : sayWord(w));

  const dragged = drag && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) >= 12 ? words.find((w) => w.id === drag.id) : null;
  return (
    <div className="screen mm">
      <header>
        <button onClick={() => go({ name: 'picker' })} aria-label="Quay lại"><Icon name="back" /></button>
        <button className="sun" onClick={() => play(S.mindmapTitle.audio)} aria-label="Nghe hướng dẫn"><Icon name="sound" /></button>
        <h1>{S.mindmapTitle.text}</h1>
        <span className="mm-count">{placed.length} / {words.length}</span>
        <button className="sky" onClick={() => { play(S.playAgain.audio); restart(); }}>{S.playAgain.text}</button>
      </header>

      {/* Màn rộng: sơ đồ trên, khay ảnh dưới. Màn nhỏ: khay ảnh thành cột bên phải (styles.css). */}
      <div className="mm-body">
      <div className="mm-stage">
      <div className="mm-map">
        <svg viewBox={`0 0 ${W} ${H}`} className="mm-arrows" aria-hidden="true">
          <defs>
            <marker id="mm-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto">
              <path d="M0 0L10 5L0 10z" style={{ fill: 'var(--navy)' }} />
            </marker>
          </defs>
          {nodes.map((n, k) => {
            const [dx, dy] = [n.x - W / 2, n.y - H / 2];
            const a = leave(dx, dy, 18.6, 11.5), b = 1 - leave(dx, dy, 19.3, 14.5); // cỡ thẻ: styles.css .mm-center, .mm-node
            return <line key={k} x1={W / 2 + dx * a} y1={H / 2 + dy * a} x2={W / 2 + dx * b} y2={H / 2 + dy * b} markerEnd="url(#mm-head)" />;
          })}
        </svg>

        <button className={`mm-center ${board.kind}`} style={pct(W / 2, H / 2)} onClick={() => play(board.audio)} aria-label={board.label}>
          {board.kind !== 'tone' ? (
            <>
              {/* Hai kiểu chữ: chữ in (như trong sách) và chữ viết tay (như bé vừa tô). */}
              <span className="mm-print">{letter.char}</span>
              <Written id={letter.id} />
            </>
          ) : (
            <>
              {/* Tên dấu đúng như tên bài trong SHS. */}
              <ToneMark tone={board.target as Tone} />
              <span className="mm-tone-name">{board.label}</span>
            </>
          )}
        </button>

        {words.map((w, k) => {
          const done = placed.includes(w.id);
          return (
            <div key={w.id} data-id={w.id} className={`mm-node ${done ? 'done' : ''}`} style={{ ...pct(nodes[k].x, nodes[k].y), '--c': COLORS[k % COLORS.length][0], '--edge': COLORS[k % COLORS.length][1] } as React.CSSProperties}
              onClick={() => tapSlot(w)}>
              <span className="mm-label">
                {/* Ảnh gợi ý nhỏ: bé chưa đọc được từ nên ghép theo hình. */}
                {!done && <img className="mm-hint" src={w.image} alt="" draggable={false} />}
                <span className="mm-word"><Word w={w} board={board} /></span>
              </span>
              <span className={`mm-slot ${picked && !done ? 'ready' : ''}`} ref={(el) => { if (el && !done) slots.current.set(w.id, el); else slots.current.delete(w.id); }}>
                {done && <img src={w.image} alt={w.text} className="pop" />}
              </span>
            </div>
          );
        })}
      </div>
      </div>

      <div className="mm-tray">
        {tray.filter((w) => !placed.includes(w.id)).map((w) => (
          <button key={w.id} data-id={w.id} className={`mm-card ${picked === w.id ? 'picked' : ''} ${shake === w.id ? 'shake' : ''} ${drag?.id === w.id && dragged ? 'ghost' : ''}`}
            onPointerDown={(e) => onDown(e, w.id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => setDrag(null)}>
            <img src={w.image} alt="" draggable={false} />
          </button>
        ))}
      </div>
      </div>

      {reveal && (
        <div className="mm-reveal" onClick={closeReveal} role="dialog" aria-label={reveal.word.text}>
          <div className="mm-reveal-card pop">
            <img src={reveal.word.image} alt="" />
            <span className="mm-word"><Word w={reveal.word} board={board} /></span>
            <span className="mm-reveal-bar" style={{ animationDuration: `${REVEAL_MS}ms` }} />
          </div>
        </div>
      )}
      {dragged && drag && <img className="mm-drag" src={dragged.image} alt="" style={{ left: drag.x, top: drag.y }} />}
      {fb}
    </div>
  );
}
