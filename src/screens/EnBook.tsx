// Sách Raz-Kids (tab Tiếng Anh): một toa, hai bước. Bước 1 "Đọc sách": lật từng trang, app đọc câu, bé chạm từng chữ để nghe lại rồi đọc theo.
// Bước 2 "Sơ đồ": tên sách ở giữa, mỗi trang một nhánh có chữ; bé kéo hình (hoặc chạm hình rồi chạm ô) vào đúng chữ. Xong thì bấm "Thuyết trình":
// app đọc lại tên sách và từng câu theo vòng sơ đồ, chừa lúc cho bé nói theo (phụ huynh có thể ghi hình buổi học ở cổng phụ huynh).
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from 'react';
import type { Go } from '../App';
import { BOOK_SAY, EN_SAY, MINDMAP_SAY, S, type EnBook as Book } from '../content';
import { dropWord } from '../enMindmap';
import { enAudio, FRAMES, spokes, tokens } from '../enBook';
import { shuffle, starsFor } from '../piggy';
import { ding, hush, say } from '../audio';
import { saveLetter } from '../db';
import { isRecording, onRecording } from '../rec/recorder';
import { BookCover, BookPic } from '../bookArt';
import { Stars } from '../ui';
import { Icon } from '../art';

type Step = 'read' | 'map';
/** Một bước của chuỗi lời: file đọc, khoảng chờ (ms), hoặc việc cần làm giữa chừng. */
type Beat = string | number | (() => void);

/** Đọc lần lượt; lần gọi mới cắt ngang lần cũ. `now`: file đang đọc, để tô sáng câu hay chữ đang nghe. */
function useVoice() {
  const [now, setNow] = useState<string | null>(null);
  const run = useRef(0), timers = useRef(new Set<number>());
  const wait = (ms: number) => new Promise<void>((done) => {
    const t = window.setTimeout(() => { timers.current.delete(t); done(); }, ms);
    timers.current.add(t);
  });
  const stop = () => { run.current++; hush(); timers.current.forEach(clearTimeout); timers.current.clear(); setNow(null); };
  /** Hẹn giờ làm một việc, không theo lời đọc (bé chạm chỗ khác cắt ngang lời đọc thì việc vẫn chạy); `stop` huỷ hẹn. */
  const after = (ms: number, fn: () => void) => { wait(ms).then(fn); };
  const tell = async (...beats: Beat[]) => {
    const me = ++run.current;
    for (const b of beats) {
      if (me !== run.current) return;
      if (typeof b === 'string') { setNow(b); await say(b); }
      else if (typeof b === 'number') await wait(b);
      else b();
    }
    if (me === run.current) setNow(null);
  };
  useEffect(() => stop, []);
  return { now, tell, stop, after };
}

/** Màn dọc hay ngang; gọi matchMedia khi cần, không gọi lúc nạp module. */
const portrait = () => window.matchMedia?.('(orientation: portrait)');
const onTurn = (cb: () => void) => { const mq = portrait(); mq?.addEventListener('change', cb); return () => mq?.removeEventListener('change', cb); };
const isPortrait = () => portrait()?.matches ?? false;

function Top({ step, setStep, go, ask, note, onSound }: { step: Step; setStep: (s: Step) => void; go: Go; ask: string; note: string; onSound: () => void }) {
  return (
    <header>
      <button onClick={() => go({ name: 'picker' })} aria-label="Quay lại"><Icon name="back" /></button>
      <button className="sun" onClick={onSound} aria-label="Nghe hướng dẫn"><Icon name="sound" /></button>
      <div className="pg-ask" aria-live="polite"><h1 lang="en">{ask}</h1><p>{note}</p></div>
      <div className="bk-steps" role="tablist">
        {([['read', S.stepRead], ['map', S.stepMap]] as const).map(([s, label]) => (
          <button key={s} role="tab" aria-selected={step === s} className={step === s ? 'on' : ''} onClick={() => s !== step && setStep(s)}>
            <Icon name={s === 'read' ? 'book' : 'map'} /><span>{label}</span>
          </button>
        ))}
      </div>
    </header>
  );
}

export default function EnBook({ lessonId, book, go }: { lessonId: string; book: Book; go: Go }) {
  const [step, setStep] = useState<Step>('read');
  return step === 'read'
    ? <Reader book={book} go={go} setStep={setStep} />
    : <SpokeMap lessonId={lessonId} book={book} go={go} setStep={setStep} />;
}

/** Bước 1: đọc sách. Trang 0 là bìa. */
function Reader({ book, go, setStep }: { book: Book; go: Go; setStep: (s: Step) => void }) {
  const [at, setAt] = useState(0);
  const { now, tell } = useVoice();
  const n = book.pages.length, page = at ? book.pages[at - 1] : null;
  const line = page ? enAudio(page.text) : enAudio(book.title);
  useEffect(() => { tell(BOOK_SAY.read.audio, enAudio(book.title)); }, []);
  const turn = (k: number) => { setAt(k); tell(k ? enAudio(book.pages[k - 1].text) : enAudio(book.title)); };

  return (
    <div className="screen piggy bk">
      <Top step="read" setStep={setStep} go={go} ask={BOOK_SAY.read.text} note={page ? `${page.key} – ${page.vi}` : S.readAsk}
        onSound={() => tell(BOOK_SAY.read.audio, line)} />
      <div className="bk-read">
        <button className="bk-turn" disabled={!at} onClick={() => turn(at - 1)} aria-label="Trang trước"><Icon name="back" /></button>
        <div className={`bk-page ${page ? '' : 'cover'}`} key={at}>
          <button className="bk-pic pop" onClick={() => tell(line)} aria-label={page ? page.key : book.title}>
            {page ? <BookPic id={page.key} /> : <BookCover book={book} />}
          </button>
          <p className={`bk-text ${now === line ? 'on' : ''}`} lang="en">
            {page ? tokens(page.text, page.key).map((t, k) => t.audio ? (
              <span key={k}>{k > 0 && ' '}<button className={`bk-w ${t.key ? 'key' : ''} ${now === t.audio ? 'on' : ''}`} onClick={() => tell(t.audio!)}>{t.text}</button></span>
            ) : <span key={k}>{t.text}</span>)
              : <button className="bk-w title" onClick={() => tell(line)}>{book.title}</button>}
          </p>
          {page && <i className="bk-no">{at}</i>}
        </div>
        {at < n
          ? <button className="bk-turn" onClick={() => turn(at + 1)} aria-label="Trang sau"><Icon name="next" /></button>
          : <button className="bk-turn go primary" onClick={() => setStep('map')}><Icon name="next" /><span>{S.toMap}</span></button>}
      </div>
      <div className="bk-dots" role="group" aria-label={`Trang ${at} trong ${n} trang`}>
        {Array.from({ length: n + 1 }, (_, k) => <button key={k} className={k === at ? 'on' : ''} onClick={() => turn(k)} aria-label={k ? `Trang ${k}` : 'Bìa'} />)}
      </div>
    </div>
  );
}

type Drag = { id: string; pid: number; x: number; y: number; x0: number; y0: number; w: number };
const moved = (d: Drag) => Math.hypot(d.x - d.x0, d.y - d.y0) >= 10;
const COLORS = ['orange', 'pink', 'blue', 'yellow', 'green', 'purple'];

/** Bước 2: sơ đồ tư duy mỗi trang một nhánh, rồi thuyết trình. */
function SpokeMap({ lessonId, book, go, setStep }: { lessonId: string; book: Book; go: Go; setStep: (s: Step) => void }) {
  const keys = useMemo(() => book.pages.map((p) => p.key), [book]);
  const branches = useMemo(() => keys.map((k) => ({ id: k, words: [k] })), [keys]);
  const [tray, setTray] = useState(() => shuffle(keys));
  const [placed, setPlaced] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [wrongs, setWrongs] = useState<Record<string, number>>({}); // sai hai lần với một hình thì ô đúng nhún lên
  const [note, setNote] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [end, setEnd] = useState(false);
  const [show, setShow] = useState<number | null>(null); // đang thuyết trình: -1 = tên sách, k = nhánh k
  const port = useSyncExternalStore(onTurn, isPortrait);
  const rec = useSyncExternalStore(onRecording, isRecording);
  const dragged = useRef(false);
  const { tell, stop, after } = useVoice();
  const F = FRAMES[port ? 'port' : 'land'];
  const pts = useMemo(() => spokes(keys.length, F), [keys.length, F]);
  const pageOf = (key: string) => book.pages.find((p) => p.key === key)!;

  useEffect(() => { tell(MINDMAP_SAY.ask.audio); }, []);

  const place = (id: string, slot: string | null) => {
    setPicked(null);
    const r = dropWord(branches, placed, id, slot);
    if (r === 'miss' || end) return;
    if (r === 'wrong') {
      setMisses(misses + 1);
      setWrongs({ ...wrongs, [id]: (wrongs[id] ?? 0) + 1 });
      setShake(id);
      setNote(S.tryAgain);
      tell(EN_SAY.tryAgain, enAudio(id));
      return;
    }
    const next = [...placed, id], p = pageOf(id);
    setPlaced(next);
    ding();
    setNote(`${id} – ${p.vi}`);
    tell(enAudio(p.text));
    if (next.length < keys.length) return;
    after(2200, () => { setEnd(true); setNote(''); tell(MINDMAP_SAY.end.audio); }); // chờ bé nghe xong câu cuối
    saveLetter(lessonId, starsFor(misses), 0).catch(() => {}); // không lưu được thì chỉ mất sao trên toa tàu
  };
  const restart = () => {
    stop();
    setTray(shuffle(keys)); setPlaced([]); setMisses(0); setWrongs({}); setNote(''); setPicked(null); setEnd(false); setShow(null);
    tell(MINDMAP_SAY.ask.audio);
  };
  /** Đọc lại tên sách rồi từng câu theo vòng sơ đồ, mỗi câu chừa lúc cho bé nói theo. Bấm lần nữa thì dừng. */
  const present = () => {
    if (show !== null) { stop(); setShow(null); setNote(''); return; }
    setNote(S.presentAsk);
    tell(() => setShow(-1), enAudio(book.title), 700,
      ...book.pages.flatMap((p, k): Beat[] => [() => setShow(k), enAudio(p.text), 2200]),
      () => { setShow(null); setNote(''); });
  };
  /** Ô gần điểm (x, y) nhất, nới tới 14px cho ngón tay bé. */
  const slotAt = (x: number, y: number) => {
    let best: string | null = null, near = 14;
    for (const el of document.querySelectorAll<HTMLElement>('.bk-map [data-slot]')) {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d <= near) { best = el.dataset.slot!; near = d; }
    }
    return best;
  };
  const onDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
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
    if (dragged.current) place(drag.id, slotAt(e.clientX, e.clientY));
  };
  /** Chạm hình trong khay: chọn hình (không đọc tên, để bé tự nhớ tên hình rồi tìm chữ). */
  const tapCard = (id: string) => {
    if (drag) return;
    if (dragged.current) { dragged.current = false; return; }
    if (!end) setPicked(picked === id ? null : id);
  };
  /** Chạm ô: đang chọn hình thì đặt vào; ô trống thì đọc chữ trong ô; ô đã có hình thì đọc câu của trang. */
  const tapSlot = (key: string) => {
    if (show !== null) return;
    if (placed.includes(key)) { setNote(`${key} – ${pageOf(key).vi}`); tell(enAudio(pageOf(key).text)); return; }
    if (picked) place(picked, key);
    else tell(enAudio(key));
  };

  const flying = drag && dragged.current ? drag : null;
  const help = Object.entries(wrongs).filter(([id, n]) => n >= 2 && !placed.includes(id)).map(([id]) => id);
  const pos = ([x, y]: [number, number]) => ({ left: `${(x / F.w) * 100}%`, top: `${(y / F.h) * 100}%` });
  const [cx, cy] = [F.w / 2, F.h / 2];
  return (
    <div className="screen piggy bf bk">
      <Top step="map" setStep={setStep} go={go} ask={MINDMAP_SAY.ask.text} note={end && show === null ? S.mapDone : note || S.bookMapAsk}
        onSound={() => tell(MINDMAP_SAY.ask.audio)} />
      <div className="bf-body">
        <div className="bf-stage">
          <div className={`bf-map bk-map ${port ? 'port' : 'land'}`}>
            <svg className="bf-lines" viewBox={`0 0 ${F.w} ${F.h}`} aria-hidden="true">
              {pts.map(([x, y], k) => (
                <g key={keys[k]} className={`bf-c-${COLORS[k % COLORS.length]}`}>
                  <path d={`M${cx} ${cy}L${x} ${y}`} strokeWidth="1.8" strokeDasharray={placed.includes(keys[k]) ? undefined : '2.5 2.5'} />
                </g>
              ))}
            </svg>
            <button className={`bf-center bk-hub ${show === -1 ? 'show' : ''}`} style={pos([cx, cy])} onClick={() => show === null && tell(enAudio(book.title))} aria-label={book.title}>
              <BookCover book={book} /><span lang="en">{book.title}</span>
            </button>
            {keys.map((key, k) => {
              const on = placed.includes(key);
              return (
                <div key={key} data-slot={key} style={pos(pts[k])} onClick={() => tapSlot(key)}
                  className={`bk-slot bf-c-${COLORS[k % COLORS.length]} ${on ? 'on' : picked || flying ? 'ready' : ''} ${help.includes(key) ? 'help' : ''} ${show === k ? 'show' : ''}`}>
                  {on ? <button key="on" className="bf-card pop" aria-label={key}><BookPic id={key} /><span lang="en">{key}</span></button>
                    : <span lang="en" style={{ '--len': key.length } as CSSProperties}>{key}</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Đang ghi hình: chừa chỗ cho khung camera ở góc dưới bên phải (.rec-panel). */}
        <div className={`bf-tray bk-tray ${end ? 'done' : ''}`}
          style={{ '--n': keys.length, '--half': Math.ceil(keys.length / 2), ...(rec ? { '--end': 'calc(clamp(118px, 15vw, 180px) + 24px)' } : {}) } as CSSProperties}>
          {end ? (
            <div className="bf-end pop" role="status">
              <div className="big-stars"><Stars n={starsFor(misses)} /></div>
              <h2 lang="en">{MINDMAP_SAY.end.text}</h2>
              <div className="row">
                <button onClick={() => go({ name: 'picker' })} aria-label="Về trang chọn bài"><Icon name="home" /></button>
                <button className="primary" onClick={present}><Icon name="sound" /> {show === null ? S.present : S.stop}</button>
                <button onClick={restart}>{S.playAgain.text}</button>
              </div>
            </div>
          ) : tray.filter((id) => !placed.includes(id)).map((id) => (
            <button key={id} aria-label={id} aria-pressed={picked === id}
              className={`bf-card ${picked === id ? 'picked' : ''} ${flying?.id === id ? 'away' : ''} ${shake === id ? 'shake' : ''}`}
              onPointerDown={(e) => onDown(e, id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={(e) => { if (e.pointerId === drag?.pid) setDrag(null); }}
              onClick={() => tapCard(id)} onAnimationEnd={() => setShake(null)}>
              <BookPic id={id} />
            </button>
          ))}
        </div>
      </div>
      {flying && <div className="bf-card bf-ghost" style={{ left: flying.x, top: flying.y, width: flying.w }}><BookPic id={flying.id} /></div>}
    </div>
  );
}
