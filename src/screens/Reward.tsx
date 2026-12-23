import { useEffect } from 'react';
import { home, type Go } from '../App';
import { byId, S, tabOf } from '../content';
import { play } from '../audio';
import { Stars } from '../ui';

export default function Reward({ letterId, stars, go }: { letterId: string; stars: number; go: Go }) {
  const l = byId(letterId);
  const list = tabOf(letterId); // bài tiếp trong cùng tab (Chữ / Số / Vần)
  const next = list[(list.indexOf(l) + 1) % list.length];
  const hear = () => play(l.kind === 'tone' ? `tones/${l.tone}` : l.kind === 'digit' || l.kind === 'van' ? `letters/${l.id}` : `words/${l.word.id}`);
  useEffect(() => { hear(); }, [letterId]);

  return (
    <div className="screen center">
      <button className="huge pop" onClick={hear}>{l.word.image || l.char}</button>
      <h1>{l.kind === 'tone' ? l.upper : l.kind === 'van' ? l.char : `${l.char} — ${l.word.text}`}</h1>
      <div className="big-stars"><Stars n={stars} /></div>
      <div className="row">
        <button onClick={() => home(go)} aria-label="Về trang chọn chữ">🏠</button>
        <button className="primary" onClick={() => home(go, { name: 'trace', letterId: next.id })}>{l.kind === 'digit' ? S.nextDigit : l.kind === 'van' ? S.nextRhyme : S.nextLetter} {next.char} ➡</button>
      </div>
    </div>
  );
}
