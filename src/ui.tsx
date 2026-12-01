import { useRef, useState } from 'react';
import { ENCOURAGE, PRAISE } from './content';
import { play } from './audio';

let turn = 0;

/** Shared feedback for every game: a star and rotating praise, or an orange heart and encouragement. Never red. */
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
  const node = fb && <div className={`feedback ${fb.good ? 'good' : 'bad'}`}>{fb.good ? '⭐' : '🧡'} {fb.text}</div>;
  return [node, show] as const;
}

export const Stars = ({ n }: { n: number }) => (
  <span className="stars" aria-label={`${n} sao`}>{'★'.repeat(n)}<span className="dim">{'★'.repeat(3 - n)}</span></span>
);
