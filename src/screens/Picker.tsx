import { useEffect, useState } from 'react';
import type { Go } from '../App';
import { LESSONS, S, VAN_LESSONS } from '../content';
import { db, type Progress } from '../db';
import { play } from '../audio';
import { Stars } from '../ui';

export type Tab = 'chu' | 'van';
/** Tab đang mở — nhớ qua các màn (quay lại từ bài vần thì về đúng tab Vần). */
export const pickerTab: { current: Tab } = { current: 'chu' };

const TABS: { id: Tab; label: string; sample: string }[] = [
  { id: 'chu', label: S.tabLetters, sample: 'a' },
  { id: 'van', label: S.tabRhymes, sample: 'an' },
];

export default function Picker({ go }: { go: Go }) {
  const [progress, setProgress] = useState<Map<string, Progress>>(new Map());
  const [tab, setTabState] = useState<Tab>(pickerTab.current);
  const setTab = (t: Tab) => { pickerTab.current = t; setTabState(t); };
  useEffect(() => { db.progress.toArray().then((ps) => setProgress(new Map(ps.map((p) => [p.letterId, p])))); }, []);
  const list = tab === 'van' ? VAN_LESSONS : LESSONS;
  const current = list.find((l) => !progress.has(l.id))?.id; // nothing is locked; this just marks where the child is

  return (
    <div className="screen picker">
      <header>
        {/* TODO(chuan): câu hướng dẫn riêng cho tab Vần (chưa có ghi âm) — tạm dùng câu chung. */}
        <button onClick={() => play(S.pickHelp.audio)} aria-label="Nghe hướng dẫn">🔊</button>
        <h1>{tab === 'van' ? S.pickTitleVan : S.pickTitle}</h1>
        <button className="small" onClick={() => go({ name: 'parent' })} aria-label="Phụ huynh">🔒</button>
      </header>
      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            <span className="tab-sample" aria-hidden="true">{t.sample}</span> {t.label}
          </button>
        ))}
      </nav>
      <div className="grid">
        {list.map((l) => (
          <button key={l.id} className={`tile ${l.kind} ${l.id === current ? 'current' : ''}`}
            onClick={() => go({ name: 'trace', letterId: l.id })}>
            <span className="char">{l.char}</span>
            <span className="upper">{l.upper}</span>
            <Stars n={progress.get(l.id)?.stars ?? 0} />
          </button>
        ))}
      </div>
    </div>
  );
}
