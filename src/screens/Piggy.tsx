// Trò "Cho heo đất ăn" (tab Tiếng Anh): bé nghe yêu cầu tiếng Anh rồi kéo đúng đồng tiền vào heo. Có thể chạm đồng tiền rồi chạm heo thay cho kéo.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from 'react';
import type { Go } from '../App';
import { COINS, EN_SAY, MONEY_ROUNDS, MONEY_WORDS, S, type CoinId } from '../content';
import { feed, money, shuffle, starsFor } from '../piggy';
import { ding, hush, say } from '../audio';
import { saveLetter } from '../db';
import { isRecording, onRecording } from '../rec/recorder';
import { CoinAt, CoinPic, coinSize, MoneyDefs, Pig, WordArt } from '../money';
import { Stars } from '../ui';
import { Icon } from '../art';

type Drag = { id: CoinId; pid: number; x: number; y: number; x0: number; y0: number; w: number };
const moved = (d: Drag) => Math.hypot(d.x - d.x0, d.y - d.y0) >= 10;

export default function Piggy({ lessonId, go }: { lessonId: string; go: Go }) {
  const [game, setGame] = useState(0);
  const [at, setAt] = useState(0);
  const [have, setHave] = useState(0); // số xu của lượt để dành
  const [saved, setSaved] = useState(0);
  const [misses, setMisses] = useState(0); // cả ván: tính sao
  const [wrongs, setWrongs] = useState(0); // lượt này: sai hai lần thì gợi ý
  const [note, setNote] = useState('');
  const [phase, setPhase] = useState<'play' | 'wait' | 'card' | 'end'>('play');
  const [picked, setPicked] = useState<CoinId | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [names, setNames] = useState(true);
  const [falling, setFalling] = useState<{ id: CoinId; n: number } | null>(null);
  const [mood, setMood] = useState<{ cls: '' | 'jump' | 'no'; n: number }>({ cls: '', n: 0 });
  const rec = useSyncExternalStore(onRecording, isRecording);
  const pig = useRef<SVGGElement>(null), dragged = useRef(false), run = useRef(0), timers = useRef(new Set<number>());
  const round = MONEY_ROUNDS[at], word = MONEY_WORDS[round.word];
  const tray = useMemo(() => shuffle(COINS), [game, at]);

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
  useEffect(() => { tell(round.audio); }, [game, at]);

  const react = (cls: 'jump' | 'no') => setMood((m) => ({ cls, n: m.n + 1 }));

  const drop = (id: CoinId) => {
    if (phase !== 'play') return;
    setPicked(null);
    const r = feed(round, have, id);
    if (r.result === 'wrong' || r.result === 'over') {
      setMisses(misses + 1);
      setWrongs(wrongs + 1);
      setNote(r.result === 'over' ? S.tooMuch : `${S.tryAgain} ${round.vi}`);
      react('no');
      tell(r.result === 'over' ? EN_SAY.tooMuch : EN_SAY.tryAgain, round.audio);
      return;
    }
    setHave(r.have);
    setNote('');
    setSaved(saved + COINS.find((c) => c.id === id)!.cents);
    setFalling((f) => ({ id, n: (f?.n ?? 0) + 1 }));
    later(() => { setFalling(null); ding(); react('jump'); }, 450);
    if (r.result === 'more') { tell(`en/${id}`); return; }
    setPhase('wait'); // chờ heo nhai xong rồi mới hiện thẻ từ
    later(() => { setPhase('card'); tell(EN_SAY.great, `en/${round.word}`, `en/${round.word}`); }, 1300);
  };

  const next = () => {
    setHave(0); setWrongs(0); setNote(''); setMood({ cls: '', n: 0 });
    if (at + 1 < MONEY_ROUNDS.length) { setPhase('play'); return setAt(at + 1); }
    setPhase('end');
    tell(EN_SAY.end);
    saveLetter(lessonId, starsFor(misses), 0).catch(() => {}); // không lưu được thì chỉ mất sao trên toa tàu
  };
  const restart = () => { setAt(0); setSaved(0); setMisses(0); setPhase('play'); setGame(game + 1); };

  const onDown = (e: PointerEvent<HTMLButtonElement>, id: CoinId) => {
    if (phase !== 'play' || drag) return; // đang kéo bằng ngón khác: bỏ qua ngón này
    dragged.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    const w = e.currentTarget.querySelector('svg')!.getBoundingClientRect().width;
    setDrag({ id, pid: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, w });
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
    const r = pig.current!.getBoundingClientRect(), pad = 30;
    if (e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad * 2 && e.clientY < r.bottom + pad) drop(drag.id);
  };
  const tapCoin = (id: CoinId) => {
    if (drag) return;
    if (dragged.current) { dragged.current = false; return; }
    if (phase !== 'play') return;
    setPicked(picked === id ? null : id);
    tell(`en/${id}`);
  };
  const tapPig = () => {
    if (phase !== 'play') return;
    if (picked) return drop(picked);
    react('jump');
    tell('en/piggy-bank');
  };

  const flying = drag && dragged.current ? drag : null;
  return (
    <div className="screen piggy">
      <MoneyDefs />
      <header>
        <button onClick={() => go({ name: 'picker' })} aria-label="Quay lại"><Icon name="back" /></button>
        <button className="sun" onClick={() => tell(round.audio)} aria-label="Nghe lại"><Icon name="sound" /></button>
        <div className="pg-ask" aria-live="polite"><h1 lang="en">{round.ask}</h1><p>{note || round.vi}</p></div>
        <button className={names ? 'pg-names on' : 'pg-names'} aria-pressed={names} onClick={() => setNames(!names)} aria-label="Hiện tên đồng tiền"><Icon name="eye" /></button>
      </header>

      <div className="pg-stage">
        <button className={`pg-pig ${picked || flying ? 'ready' : ''}`} onClick={tapPig} aria-label="Heo đất">
          <svg viewBox="0 -40 360 340" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <path d="M-900 288H1260" stroke="#93592a" strokeWidth="14" strokeDasharray="14 20" /><path d="M-900 279H1260" stroke="#64748b" strokeWidth="7" /><path d="M-900 277H1260" stroke="#a3b1c4" strokeWidth="2.5" />
            <rect x="34" y="226" width="292" height="34" rx="14" fill="url(#mo-xe)" /><rect x="44" y="230" width="272" height="6" rx="3" fill="#fff" opacity=".4" />
            <g fill="#334155" stroke="#ffd32a" strokeWidth="5"><circle cx="92" cy="260" r="16" /><circle cx="268" cy="260" r="16" /></g>
            {falling && <g clipPath="url(#mo-khe)"><g key={falling.n} className="pg-fall"><CoinAt id={falling.id} x={180} y={0} k={falling.id === 'dollar' ? 0.42 : 0.66} /></g></g>}
            <g key={mood.n} ref={pig} className={`pg-body ${mood.cls}`}>
              <Pig slot={<rect className="pg-slot" x="140" y="47" width="80" height="13" rx="6.5" fill="none" stroke="#ffd32a" strokeWidth="5" />} />
            </g>
          </svg>
        </button>
        <div className="pg-bank" lang="en">{round.kind === 'save' && phase !== 'end' ? `${have}¢ / ${round.cents}¢` : money(saved)}</div>
      </div>

      <div className="pg-dots" role="img" aria-label={`Lượt ${at + 1} trong ${MONEY_ROUNDS.length}`}>{MONEY_ROUNDS.map((r, k) => <i key={r.word} className={k < at || phase === 'end' ? 'on' : ''} />)}</div>
      {/* Đang ghi hình: chừa chỗ cho khung camera ở góc dưới bên phải (.rec-panel). */}
      <div className="pg-tray" style={rec ? { '--end': 'calc(clamp(118px, 15vw, 180px) + 24px)' } as CSSProperties : undefined}>
        {tray.map((c) => (
          <button key={c.id} data-id={c.id} aria-label={c.id} style={{ '--s': coinSize(c.id) } as CSSProperties}
            className={`${picked === c.id ? 'picked' : ''} ${flying?.id === c.id ? 'away' : ''} ${phase === 'play' && wrongs >= 2 && round.kind === 'name' && round.coin === c.id ? 'help' : ''}`}
            onPointerDown={(e) => onDown(e, c.id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={(e) => { if (e.pointerId === drag?.pid) setDrag(null); }} onClick={() => tapCoin(c.id)}>
            <CoinPic id={c.id} />{names && <span lang="en">{c.id}</span>}
          </button>
        ))}
      </div>
      {flying && <div className="pg-ghost" style={{ left: flying.x, top: flying.y, width: flying.w }}><CoinPic id={flying.id} /></div>}

      {phase === 'card' && (
        <div className="pg-veil" role="dialog" aria-modal="true" aria-label={word.text}>
          <div className="pg-card pop">
            <WordArt id={round.word} />
            <h2 lang="en">{word.text}</h2>
            <p className="pg-ipa">{word.ipa}</p>
            {word.eq && <p className="pg-eq" lang="en">{word.eq}</p>}
            <p>{word.vi}</p>
            <div className="row">
              <button className="sun" onClick={() => tell(`en/${round.word}`)} aria-label="Nghe lại từ này"><Icon name="sound" /></button>
              <button className="primary" autoFocus onClick={next}>{S.goOn} <Icon name="next" /></button>
            </div>
          </div>
        </div>
      )}
      {phase === 'end' && (
        <div className="pg-veil" role="dialog" aria-modal="true" aria-label={S.savedMoney}>
          <div className="pg-card pop">
            <div className="big-stars"><Stars n={starsFor(misses)} /></div>
            <h2 lang="en">You saved {money(saved)}!</h2>
            <p>{S.savedMoney}</p>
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
