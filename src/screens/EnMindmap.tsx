// Trò "Làm sơ đồ tư duy" (tab Tiếng Anh, bài Hello, Butterfly): bé kéo thẻ từ vào đúng nhánh quanh chủ đề để tự dựng sơ đồ.
// Có thể chạm thẻ rồi chạm nhánh thay cho kéo. Chạm thẻ trên sơ đồ để nghe lại từ và nghĩa tiếng Anh.
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from 'react';
import type { Go } from '../App';
import { BUTTERFLY_MAP, BUTTERFLY_WORDS, EN_SAY, MINDMAP_SAY, S, type ButterflyWordId } from '../content';
import { branchOf, dropWord, leavesOf } from '../enMindmap';
import { shuffle, starsFor } from '../piggy';
import { ding, hush, say } from '../audio';
import { saveLetter } from '../db';
import { isRecording, onRecording } from '../rec/recorder';
import { BranchIcon, MapPic } from '../butterflyArt';
import { Stars } from '../ui';
import { Icon } from '../art';

type P = [number, number];
/** Toạ độ theo đơn vị của sơ đồ: màn ngang 160 × 100, màn dọc 100 × 160. Nhánh thứ k ở chỗ thứ k; tối đa 4 nhánh, mỗi nhánh 2 ô (MAP_LIMIT). */
const LAYOUT: Record<'land' | 'port', { w: number; h: number; center: P; branches: P[]; leaves: P[][] }> = {
  land: { w: 160, h: 100, center: [80, 50], branches: [[49, 25], [111, 25], [49, 75], [111, 75]],
    leaves: [[[17, 13], [17, 37]], [[143, 13], [143, 37]], [[17, 63], [17, 87]], [[143, 63], [143, 87]]] },
  port: { w: 100, h: 160, center: [50, 80], branches: [[25, 48], [75, 48], [25, 112], [75, 112]],
    leaves: [[[13, 18], [37, 18]], [[63, 18], [87, 18]], [[13, 142], [37, 142]], [[63, 142], [87, 142]]] },
};
/** Nhánh một ô thì ô nằm giữa hai chỗ. */
const leafAt = (spots: P[], n: number, k: number): P => (n === 1 ? [(spots[0][0] + spots[1][0]) / 2, (spots[0][1] + spots[1][1]) / 2] : spots[k]);
const COLORS = ['orange', 'pink', 'blue', 'yellow'];

/** Màn dọc hay ngang; gọi matchMedia khi cần, không gọi lúc nạp module. */
const portrait = () => window.matchMedia?.('(orientation: portrait)');
const onTurn = (cb: () => void) => { const mq = portrait(); mq?.addEventListener('change', cb); return () => mq?.removeEventListener('change', cb); };
const isPortrait = () => portrait()?.matches ?? false;

type Drag = { id: ButterflyWordId; pid: number; x: number; y: number; x0: number; y0: number; w: number };
const moved = (d: Drag) => Math.hypot(d.x - d.x0, d.y - d.y0) >= 10;
const wordOf = (id: string) => BUTTERFLY_WORDS.find((w) => w.id === id)!;
const { branches } = BUTTERFLY_MAP;

export default function EnMindmap({ lessonId, go }: { lessonId: string; go: Go }) {
  const [tray, setTray] = useState(() => shuffle(BUTTERFLY_WORDS.map((w) => w.id)));
  const [placed, setPlaced] = useState<ButterflyWordId[]>([]);
  const [misses, setMisses] = useState(0);
  const [wrongs, setWrongs] = useState<Partial<Record<ButterflyWordId, number>>>({}); // sai hai lần với một thẻ thì nhánh đúng nhún lên
  const [note, setNote] = useState('');
  const [picked, setPicked] = useState<ButterflyWordId | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [shake, setShake] = useState<ButterflyWordId | null>(null);
  const [end, setEnd] = useState(false);
  const port = useSyncExternalStore(onTurn, isPortrait);
  const rec = useSyncExternalStore(onRecording, isRecording);
  const dragged = useRef(false), run = useRef(0), timers = useRef(new Set<number>());
  const L = LAYOUT[port ? 'port' : 'land'];

  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => { timers.current.delete(t); fn(); }, ms);
    timers.current.add(t);
  };
  /** Đọc lần lượt các câu; lần gọi mới cắt ngang lần cũ. */
  const tell = async (...files: string[]) => {
    const me = ++run.current;
    for (const f of files) { if (me !== run.current) return; await say(f); }
  };
  useEffect(() => { tell(MINDMAP_SAY.ask.audio); return () => { run.current++; hush(); timers.current.forEach(clearTimeout); timers.current.clear(); }; }, []);

  const explain = (id: ButterflyWordId) => { setNote(`${id} – ${wordOf(id).vi}`); tell(`en/${id}`, `en/${id}-def`); };

  const place = (id: ButterflyWordId, branch: string | null) => {
    setPicked(null);
    const r = dropWord(branches, placed, id, branch);
    if (r === 'miss' || end) return;
    if (r === 'wrong') {
      setMisses(misses + 1);
      setWrongs({ ...wrongs, [id]: (wrongs[id] ?? 0) + 1 });
      setShake(id);
      setNote(S.tryAgain);
      tell(EN_SAY.tryAgain, `en/${id}`);
      return;
    }
    const next = [...placed, id];
    setPlaced(next);
    ding();
    explain(id);
    if (next.length < BUTTERFLY_WORDS.length) return;
    later(() => { setEnd(true); setNote(''); tell(MINDMAP_SAY.end.audio); }, 1600); // chờ bé nghe xong từ cuối
    saveLetter(lessonId, starsFor(misses), 0).catch(() => {}); // không lưu được thì chỉ mất sao trên toa tàu
  };
  const restart = () => {
    run.current++; hush(); timers.current.forEach(clearTimeout); timers.current.clear();
    setTray(shuffle(BUTTERFLY_WORDS.map((w) => w.id))); setPlaced([]); setMisses(0); setWrongs({}); setNote(''); setPicked(null); setEnd(false);
    tell(MINDMAP_SAY.ask.audio);
  };

  /** Nhánh của ô hay nhãn nhánh gần điểm (x, y) nhất, nới tới 14px cho ngón tay bé. Lấy gần nhất vì ô của hai nhánh kề nhau có thể cách nhau dưới 10px. */
  const branchAt = (x: number, y: number) => {
    let best: string | null = null, near = 14;
    for (const el of document.querySelectorAll<HTMLElement>('.bf-map [data-branch]')) {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d <= near) { best = el.dataset.branch!; near = d; }
    }
    return best;
  };
  const onDown = (e: PointerEvent<HTMLButtonElement>, id: ButterflyWordId) => {
    if (end || drag) return; // đang kéo bằng ngón khác: bỏ qua ngón này
    dragged.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id, pid: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, w: e.currentTarget.getBoundingClientRect().width });
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== drag?.pid) return;
    const d = { ...drag, x: e.clientX, y: e.clientY };
    if (moved(d)) dragged.current = true;
    setDrag(d);
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== drag?.pid) return;
    setDrag(null);
    if (dragged.current) place(drag.id, branchAt(e.clientX, e.clientY));
  };
  const tapCard = (id: ButterflyWordId) => {
    if (drag) return;
    if (dragged.current) { dragged.current = false; return; }
    if (end) return;
    setPicked(picked === id ? null : id);
    tell(`en/${id}`);
  };
  const tapBranch = (branch: string) => { if (picked) place(picked, branch); };

  const flying = drag && dragged.current ? drag : null;
  const help = Object.entries(wrongs).filter(([id, n]) => n! >= 2 && !placed.includes(id as ButterflyWordId)).map(([id]) => branchOf(branches, id));
  const pos = ([x, y]: P) => ({ left: `${(x / L.w) * 100}%`, top: `${(y / L.h) * 100}%` });
  const card = (id: ButterflyWordId) => <><MapPic id={id} /><span lang="en">{id}</span></>;
  return (
    <div className="screen piggy bf">
      <header>
        <button onClick={() => go({ name: 'picker' })} aria-label="Quay lại"><Icon name="back" /></button>
        <button className="sun" onClick={() => tell(MINDMAP_SAY.ask.audio)} aria-label="Nghe hướng dẫn"><Icon name="sound" /></button>
        <div className="pg-ask" aria-live="polite"><h1 lang="en">{MINDMAP_SAY.ask.text}</h1><p>{end ? S.mapDone : note || S.mapAsk}</p></div>
      </header>

      <div className="bf-body">
        <div className="bf-stage">
          <div className={`bf-map ${port ? 'port' : 'land'}`}>
            <svg className="bf-lines" viewBox={`0 0 ${L.w} ${L.h}`} aria-hidden="true">
              {branches.map((b, k) => {
                const [bx, by] = L.branches[k], [cx, cy] = L.center, filled = leavesOf(branches, placed, b.id).length;
                return (
                  <g key={b.id} className={`bf-c-${COLORS[k]}`}>
                    <path d={`M${cx} ${cy}Q${bx} ${cy} ${bx} ${by}`} strokeWidth="2.6" />
                    {b.words.map((_, j) => {
                      const [lx, ly] = leafAt(L.leaves[k], b.words.length, j);
                      return <path key={j} d={port ? `M${bx} ${by}Q${lx} ${by} ${lx} ${ly}` : `M${bx} ${by}Q${bx} ${ly} ${lx} ${ly}`} strokeWidth="1.6" strokeDasharray={j < filled ? undefined : '2.5 2.5'} />;
                    })}
                  </g>
                );
              })}
            </svg>

            <button className="bf-center" style={pos(L.center)} onClick={() => tell(BUTTERFLY_MAP.center.audio)} aria-label={BUTTERFLY_MAP.center.text}>
              <MapPic id="center" /><span lang="en">{BUTTERFLY_MAP.center.text}</span>
            </button>

            {branches.map((b, k) => {
              const leaves = leavesOf(branches, placed, b.id);
              return [
                <div key={b.id} data-branch={b.id} className={`bf-branch bf-c-${COLORS[k]} ${picked || flying ? 'ready' : ''} ${help.includes(b.id) ? 'help' : ''}`}
                  style={pos(L.branches[k])} onClick={() => tapBranch(b.id)}>
                  <BranchIcon id={b.id} /><span>{b.vi}</span>
                </div>,
                ...b.words.map((_, j) => {
                  const id = leaves[j];
                  return (
                    <div key={`${b.id}-${j}`} data-branch={b.id} className={`bf-leaf bf-c-${COLORS[k]} ${id ? 'on' : picked || flying ? 'ready' : ''}`}
                      style={pos(leafAt(L.leaves[k], b.words.length, j))} onClick={() => (id ? explain(id) : tapBranch(b.id))}>
                      {id && <button key={id} className="bf-card pop" aria-label={id}>{card(id)}</button>}
                    </div>
                  );
                }),
              ];
            })}
          </div>
        </div>

        {/* Đang ghi hình: chừa chỗ cho khung camera ở góc dưới bên phải (.rec-panel). */}
        <div className={`bf-tray ${end ? 'done' : ''}`} style={rec ? { '--end': 'calc(clamp(118px, 15vw, 180px) + 24px)' } as CSSProperties : undefined}>
          {end ? (
            <div className="bf-end pop" role="status">
              <div className="big-stars"><Stars n={starsFor(misses)} /></div>
              <h2 lang="en">{MINDMAP_SAY.end.text}</h2>
              <div className="row">
                <button onClick={() => go({ name: 'picker' })} aria-label="Về trang chọn bài"><Icon name="home" /></button>
                <button className="primary" onClick={restart}>{S.playAgain.text}</button>
              </div>
            </div>
          ) : tray.filter((id) => !placed.includes(id)).map((id) => (
            <button key={id} aria-label={id} aria-pressed={picked === id}
              className={`bf-card ${picked === id ? 'picked' : ''} ${flying?.id === id ? 'away' : ''} ${shake === id ? 'shake' : ''}`}
              onPointerDown={(e) => onDown(e, id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={(e) => { if (e.pointerId === drag?.pid) setDrag(null); }}
              onClick={() => tapCard(id)} onAnimationEnd={() => setShake(null)}>
              {card(id)}
            </button>
          ))}
        </div>
      </div>
      {flying && <div className="bf-card bf-ghost" style={{ left: flying.x, top: flying.y, width: flying.w }}>{card(flying.id)}</div>}
    </div>
  );
}
