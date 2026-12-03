import { useEffect, useState } from 'react';
import type { Go } from '../App';
import { LESSONS, S } from '../content';
import { db, type Progress } from '../db';
import { play } from '../audio';
import { Stars } from '../ui';

export default function Picker({ go }: { go: Go }) {
  const [progress, setProgress] = useState<Map<string, Progress>>(new Map());
  useEffect(() => { db.progress.toArray().then((ps) => setProgress(new Map(ps.map((p) => [p.letterId, p])))); }, []);
  const current = LESSONS.find((l) => !progress.has(l.id))?.id; // nothing is locked; this just marks where the child is

  return (
    <div className="screen picker">
      <header>
        <button onClick={() => play(S.pickHelp.audio)} aria-label="Nghe hướng dẫn">🔊</button>
        <h1>{S.pickTitle}</h1>
        <button className="small" onClick={() => go({ name: 'parent' })} aria-label="Phụ huynh">🔒</button>
      </header>
      <div className="grid">
        {LESSONS.map((l) => (
          <button key={l.id} className={`tile ${l.kind} ${l.id === current ? 'current' : ''}`} onClick={() => go({ name: 'trace', letterId: l.id })}>
            <span className="char">{l.char}</span>
            <span className="upper">{l.upper}</span>
            <Stars n={progress.get(l.id)?.stars ?? 0} />
          </button>
        ))}
      </div>
    </div>
  );
}
