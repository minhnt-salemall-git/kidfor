import { useEffect } from 'react';
import { home, type Go } from '../App';
import { byId, pictureOf, S, tabOf } from '../content';
import { play } from '../audio';
import { Pic, Stars } from '../ui';
import { Cat, Icon, Loco } from '../art';

export default function Reward({ letterId, stars, go }: { letterId: string; stars: number; go: Go }) {
  const l = byId(letterId);
  const list = tabOf(letterId); // bài tiếp trong cùng tab (Chữ / Số / Vần)
  const next = list[(list.indexOf(l) + 1) % list.length];
  const hear = () => play(l.kind === 'tone' ? `tones/${l.tone}` : l.kind === 'digit' || l.kind === 'van' ? `letters/${l.id}` : `words/${l.word.id}`);
  useEffect(() => { hear(); }, [letterId]);

  const image = pictureOf(l.word);
  return (
    <div className="screen center reward">
      <div className="passing" key={letterId}><Loco /></div>
      <Cat face="happy" wave />
      <div className="big-stars"><Stars n={stars} /></div>
      <button className="prize pop" onClick={hear} aria-label="Nghe">{image ? <Pic image={image} /> : l.char}</button>
      <h1>{l.kind === 'tone' ? l.upper : l.kind === 'van' ? l.char : `${l.char} — ${l.word.text}`}</h1>
      <div className="row">
        <button onClick={() => home(go)} aria-label="Về trang chọn chữ"><Icon name="home" /></button>
        <button className="primary" onClick={() => home(go, { name: 'trace', letterId: next.id })}>{l.kind === 'digit' ? S.nextDigit : l.kind === 'van' ? S.nextRhyme : S.nextLetter} <span className="lesson">{next.char}</span> <Icon name="next" /></button>
      </div>
    </div>
  );
}
