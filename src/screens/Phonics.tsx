// Trò "Điền chữ còn thiếu" (tab Tiếng Anh, bài ck · qu): bé nghe từ, nhìn hình, kéo miếng "ck" hay "qu" vào chỗ trống. Chạm miếng chữ cũng được.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from 'react';
import type { Go } from '../App';
import { EN_SAY, PHONICS_SAY, PHONICS_SOUNDS, PHONICS_WORDS, S, type PhonicsSound } from '../content';
import { gapOf, phonicsStars } from '../phonics';
import { shuffle } from '../piggy';
import { ding, hush, say } from '../audio';
import { saveLetter } from '../db';
import { isRecording, onRecording } from '../rec/recorder';
import { WordPic } from '../phonicsArt';
import { Stars } from '../ui';
import { Icon } from '../art';

type Drag = { id: PhonicsSound; pid: number; x: number; y: number; x0: number; y0: number; w: number };
const moved = (d: Drag) => Math.hypot(d.x - d.x0, d.y - d.y0) >= 10;

/** Từ có âm đang học tô màu riêng: ck cam, qu tím (cùng màu miếng chữ). */
const Spelled = ({ word }: { word: string }) => {
  const g = gapOf(word, PHONICS_SOUNDS);
  return <>{g.pre}<span className={`ph-${g.gap}`}>{g.gap}</span>{g.post}</>;
};

export default function Phonics({ lessonId, go }: { lessonId: string; go: Go }) {
  const [game, setGame] = useState(0);
  const [at, setAt] = useState(0);
  const [misses, setMisses] = useState(0); // cả ván: tính sao
  const [wrongs, setWrongs] = useState(0); // lượt này: sai hai lần thì gợi ý
  const [note, setNote] = useState('');
  const [phase, setPhase] = useState<'play' | 'wait' | 'card' | 'end'>('play');
  const [drag, setDrag] = useState<Drag | null>(null);
  const [mood, setMood] = useState<{ cls: '' | 'jump' | 'no'; n: number }>({ cls: '', n: 0 });
  const rec = useSyncExternalStore(onRecording, isRecording);
  const gap = useRef<HTMLSpanElement>(null), dragged = useRef(false), run = useRef(0), timers = useRef(new Set<number>());
  const [order, setOrder] = useState(() => shuffle(PHONICS_WORDS)); // state, không useMemo: thứ tự lượt không được xáo lại giữa ván
  const tray = useMemo(() => shuffle(PHONICS_SOUNDS), [game, at]);
  const word = order[at], parts = gapOf(word.id, PHONICS_SOUNDS);

  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => { timers.current.delete(t); fn(); }, ms);
    timers.current.add(t);
  };
  /** Đọc lần lượt các câu; lần gọi mới cắt ngang lần cũ. */
  const tell = async (...files: string[]) => {
    const me = ++run.current;
    for (const f of files) { if (me !== run.current) return; await say(f); }
  };
  useEffect(() => () => { run.current++; hush(); timers.current.forEach(clearTimeout); timers.current.clear(); }, []);
  useEffect(() => { tell(PHONICS_SAY.ask, `en/${word.id}`); }, [game, at]);

  const react = (cls: 'jump' | 'no') => setMood((m) => ({ cls, n: m.n + 1 }));

  const choose = (s: PhonicsSound) => {
    if (phase !== 'play') return;
    if (s !== parts.gap) {
      setMisses(misses + 1);
      setWrongs(wrongs + 1);
      setNote(S.tryAgain);
      react('no');
      tell(EN_SAY.tryAgain, `en/${word.id}`);
      return;
    }
    setNote('');
    setPhase('wait'); // chữ vừa điền hiện ra, hình nhún, rồi mới hiện thẻ từ
    ding();
    react('jump');
    tell(`en/${word.id}`);
    later(() => { setPhase('card'); tell(EN_SAY.great, `en/${word.id}`, `en/${word.id}-def`); }, 1300);
  };

  const next = () => {
    setWrongs(0); setNote(''); setMood({ cls: '', n: 0 });
    if (at + 1 < order.length) { setPhase('play'); return setAt(at + 1); }
    setPhase('end');
    tell(PHONICS_SAY.end);
    saveLetter(lessonId, phonicsStars(misses), 0).catch(() => {}); // không lưu được thì chỉ mất sao trên toa tàu
  };
  const restart = () => { setOrder(shuffle(PHONICS_WORDS)); setAt(0); setMisses(0); setWrongs(0); setNote(''); setMood({ cls: '', n: 0 }); setPhase('play'); setGame(game + 1); };

  const onDown = (e: PointerEvent<HTMLButtonElement>, id: PhonicsSound) => {
    if (phase !== 'play' || drag) return; // đang kéo bằng ngón khác: bỏ qua ngón này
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
    if (!dragged.current) return; // chạm: để onClick lo
    const r = gap.current!.getBoundingClientRect(), pad = 40;
    if (e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad) choose(drag.id);
  };
  const tapTile = (id: PhonicsSound) => {
    if (drag) return;
    if (dragged.current) { dragged.current = false; return; }
    choose(id);
  };
  const tapPic = () => {
    if (phase !== 'play') return;
    react('jump');
    tell(`en/${word.id}`);
  };

  const flying = drag && dragged.current ? drag : null;
  const filled = phase !== 'play';
  return (
    <div className="screen piggy phonics">
      <header>
        <button onClick={() => go({ name: 'picker' })} aria-label="Quay lại"><Icon name="back" /></button>
        <button className="sun" onClick={() => tell(`en/${word.id}`)} aria-label="Nghe lại"><Icon name="sound" /></button>
        <div className="pg-ask" aria-live="polite"><h1 lang="en">Find the missing letters!</h1><p>{note || S.findLetters}</p></div>
      </header>

      <div className="ph-stage">
        <button key={mood.n} className={`ph-car ${mood.cls}`} onClick={tapPic} aria-label={`Nghe từ ${word.id}`}><WordPic id={word.id} /></button>
        <p className="ph-word" lang="en">
          {parts.pre}
          <span ref={gap} className={`ph-gap ${filled ? `on ph-${parts.gap}` : flying ? 'ready' : ''}`}>{filled ? parts.gap : ''}</span>
          {parts.post}
        </p>
      </div>

      <div className="pg-dots" role="img" aria-label={`Lượt ${at + 1} trong ${order.length}`}>{order.map((w, k) => <i key={w.id} className={k < at || phase === 'end' ? 'on' : ''} />)}</div>
      {/* Đang ghi hình: chừa chỗ cho khung camera ở góc dưới bên phải (.rec-panel). */}
      <div className="ph-tray" style={rec ? { '--end': 'calc(clamp(118px, 15vw, 180px) + 24px)' } as CSSProperties : undefined}>
        {tray.map((s) => (
          <button key={s} lang="en" aria-label={s}
            className={`ph-tile ph-${s} ${flying?.id === s ? 'away' : ''} ${phase === 'play' && wrongs >= 2 && parts.gap === s ? 'help' : ''}`}
            onPointerDown={(e) => onDown(e, s)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={(e) => { if (e.pointerId === drag?.pid) setDrag(null); }} onClick={() => tapTile(s)}>
            {s}
          </button>
        ))}
      </div>
      {flying && <div className={`ph-tile ph-${flying.id} ph-ghost`} lang="en" style={{ left: flying.x, top: flying.y, width: flying.w }}>{flying.id}</div>}

      {phase === 'card' && (
        <div className="pg-veil" role="dialog" aria-modal="true" aria-label={word.id}>
          <div className="pg-card ph-card pop">
            <WordPic id={word.id} />
            <h2 lang="en"><Spelled word={word.id} /></h2>
            <p className="pg-ipa">{word.ipa}</p>
            <p>{word.vi}</p>
            <p className="ph-def" lang="en">{word.def}</p>
            <div className="row">
              <button className="sun" onClick={() => tell(`en/${word.id}`)} aria-label="Nghe lại từ này"><Icon name="sound" /></button>
              <button className="sky" onClick={() => tell(`en/${word.id}-def`)} aria-label="Nghe nghĩa tiếng Anh"><Icon name="book" /></button>
              <button className="primary" autoFocus onClick={next}>{S.goOn} <Icon name="next" /></button>
            </div>
          </div>
        </div>
      )}
      {phase === 'end' && (
        <div className="pg-veil" role="dialog" aria-modal="true" aria-label={S.lettersDone}>
          <div className="pg-card pop">
            <div className="big-stars"><Stars n={phonicsStars(misses)} /></div>
            <h2 lang="en">Hooray! You did it!</h2>
            <p>{S.lettersDone}</p>
            <div className="row">
              <button onClick={() => go({ name: 'picker' })} aria-label="Về trang chọn bài"><Icon name="home" /></button>
              <button className="primary" autoFocus onClick={restart}>{S.playAgain.text}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
