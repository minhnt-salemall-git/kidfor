// Review after every 5 letters: intro → Nối từ → Tìm từ → Ghép chữ → Nhận quà.
import { useEffect, useMemo, useState } from 'react';
import { home, later, type Go } from '../App';
import { S, type Word } from '../content';
import { BONUS_STARS, db, finishReview } from '../db';
import { derange, distractors, shuffle } from '../review';
import { play } from '../audio';
import { useFeedback } from '../ui';

type Game = { words: Word[]; onDone: (mistakes: number) => void };
const GAMES = ['match', 'find', 'spell'] as const;
const sayWord = (w: Word) => play(`words/${w.id}`);

export default function Review({ words, lastCompletedAt, go }: { words: Word[]; lastCompletedAt: number; go: Go }) {
  const [step, setStep] = useState(-1); // -1 intro, 0..2 games, 3 done
  const [id, setId] = useState(0);
  const [results, setResults] = useState<Record<string, number>>({});

  useEffect(() => { if (step === -1) play(S.reviewIntro.audio); }, [step]);
  useEffect(() => { if (step === 3) finishReview(id, lastCompletedAt, results).then(() => play(S.reviewDone.audio)); }, [step]);

  const start = async () => {
    setId(await db.reviewSessions.add({ wordIds: words.map((w) => w.id), results: {}, startedAt: Date.now() }));
    setStep(0);
  };
  const onDone = (mistakes: number) => { setResults({ ...results, [GAMES[step]]: mistakes }); setStep(step + 1); };

  if (step === -1) return (
    <div className="screen center review">
      <h1>{S.reviewTitle}</h1>
      <div className="row">{words.map((w) => <button key={w.id} className="card" onClick={() => sayWord(w)}><span className="big">{w.image}</span>{w.text}</button>)}</div>
      <div className="row">
        <button onClick={() => { later.review = true; go({ name: 'picker' }); }}>{S.later}</button>
        <button className="primary" onClick={start}>{S.play}</button>
      </div>
    </div>
  );
  if (step === 0) return <Match words={words} onDone={onDone} />;
  if (step === 1) return <Find words={words} onDone={onDone} />;
  if (step === 2) return <Spell words={words} onDone={onDone} />;
  return (
    <div className="screen center review">
      <div className="huge pop">🏆</div>
      <div className="row">{words.map((w) => <span key={w.id} className="sticker">{w.image}</span>)}</div>
      <h1>+{BONUS_STARS} ⭐ {S.seeYou}</h1>
      <button className="primary" onClick={() => home(go)}>🏠</button>
    </div>
  );
}

/** Nối từ: tap a picture, then its word. */
function Match({ words, onDone }: Game) {
  const order = useMemo(() => derange(words), [words]);
  const [picked, setPicked] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [fb, feedback] = useFeedback();

  const tapWord = (w: Word) => {
    if (!picked || matched.includes(w.id)) return;
    setPicked(null);
    if (picked !== w.id) { setMistakes(mistakes + 1); return feedback(false); }
    feedback(true);
    const next = [...matched, w.id];
    setMatched(next);
    if (next.length === words.length) setTimeout(() => onDone(mistakes), 1400);
  };

  return (
    <div className="screen review">
      <h1>{S.matchTitle}</h1>
      <div className="columns">
        <div>{words.map((w) => <button key={w.id} className={`card ${matched.includes(w.id) ? 'ok' : picked === w.id ? 'picked' : ''}`} onClick={() => { setPicked(w.id); sayWord(w); }}><span className="big">{w.image}</span></button>)}</div>
        <div>{order.map((w) => <button key={w.id} className={`card word ${matched.includes(w.id) ? 'ok' : ''}`} onClick={() => tapWord(w)}>{w.text}</button>)}</div>
      </div>
      {fb}
    </div>
  );
}

/** Tìm từ: hear a word, tap its picture. A wrong tap stays on the same question. */
function Find({ words, onDone }: Game) {
  const [q, setQ] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [fb, feedback] = useFeedback();
  const choices = useMemo(() => shuffle(words), [q]);
  const word = words[q];
  useEffect(() => { sayWord(word); }, [q]);

  const tap = (w: Word) => {
    if (w.id !== word.id) { setMistakes(mistakes + 1); return feedback(false); }
    feedback(true);
    setTimeout(() => (q + 1 < words.length ? setQ(q + 1) : onDone(mistakes)), 1000);
  };

  return (
    <div className="screen center review">
      <h1><button onClick={() => sayWord(word)}>🔊</button> {word.text}</h1>
      <div className="row choices">{choices.map((w) => <button key={w.id} className="card" onClick={() => tap(w)}><span className="big">{w.image}</span></button>)}</div>
      {fb}
    </div>
  );
}

/** Ghép chữ: build the word from letter tiles, with distractors. */
function Spell({ words, onDone }: Game) {
  const [q, setQ] = useState(0);
  const [typed, setTyped] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [fb, feedback] = useFeedback();
  const word = words[q];
  const target = Array.from(word.text.normalize('NFC'));
  const tiles = useMemo(() => shuffle([...target, ...distractors(word.text)]), [q]);

  const tap = (ch: string) => {
    if (typed.length >= target.length) return; // waiting for feedback
    const next = [...typed, ch];
    setTyped(next);
    if (next.length < target.length) return;
    if (next.join('').normalize('NFC') !== word.text.normalize('NFC')) {
      setMistakes(mistakes + 1);
      feedback(false);
      return setTimeout(() => setTyped([]), 800);
    }
    feedback(true);
    setTimeout(() => { setTyped([]); q + 1 < words.length ? setQ(q + 1) : onDone(mistakes); }, 1000);
  };

  return (
    <div className="screen center review">
      <button className="huge" onClick={() => sayWord(word)}>{word.image}</button>
      <div className="row">{target.map((_, k) => <span key={k} className="slot">{typed[k] ?? ''}</span>)}</div>
      <div className="row">
        {tiles.map((ch, k) => <button key={k} className="card word" onClick={() => tap(ch)}>{ch}</button>)}
        <button onClick={() => setTyped(typed.slice(0, -1))} aria-label="Xoá">⌫</button>
      </div>
      {fb}
    </div>
  );
}
