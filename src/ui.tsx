import { useRef, useState } from 'react';
import { ENCOURAGE, PRAISE, S } from './content';
import { play } from './audio';
import { Cat, Icon, Star } from './art';

let turn = 0;

/** Shared feedback for every game: a happy cat and rotating praise, or the cat and encouragement. Never red. */
export function useFeedback() {
  const [fb, setFb] = useState<{ good: boolean; text: string } | null>(null);
  const timer = useRef(0);
  const show = (good: boolean) => {
    const list = good ? PRAISE : ENCOURAGE;
    const { text, audio } = list[turn++ % list.length];
    play(audio);
    setFb({ good, text });
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFb(null), 1300);
  };
  const node = fb && <div className={`feedback ${fb.good ? 'good' : 'bad'}`}><Cat face={fb.good ? 'happy' : 'awake'} /> {fb.text}</div>;
  return [node, show] as const;
}

/** Nút vào khu phụ huynh: ổ khoá kèm chữ, để phụ huynh biết bấm vào đâu. */
export const ParentButton = ({ onClick, className = '' }: { onClick: () => void; className?: string }) => (
  <button className={`parent ${className}`} onClick={onClick}><Icon name="lock" /><span>{S.parent}</span></button>
);

export const Stars = ({ n }: { n: number }) => (
  <span className="stars" role="img" aria-label={`${n} sao`}>{[1, 2, 3].map((k) => <Star key={k} on={k <= n} />)}</span>
);

/** Hình của một từ: tranh vẽ (đường dẫn) hoặc emoji khi chưa có tranh. */
export const Pic = ({ image }: { image: string }) =>
  /^(data:|\/|https?:)/.test(image) ? <img className="pic" src={image} alt="" draggable={false} /> : <>{image}</>;
