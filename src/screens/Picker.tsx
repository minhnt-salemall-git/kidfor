import { useEffect, useState } from 'react';
import type { Go } from '../App';
import { DIGITS, DOCS, LESSONS, S, VAN_LESSONS, type Line } from '../content';
import { db, doneDocs, type Progress } from '../db';
import { play } from '../audio';
import { Stars } from '../ui';

export type Tab = 'chu' | 'so' | 'van' | 'doc';
/** Tab đang mở — nhớ qua các màn (quay lại từ bài vần thì về đúng tab Vần). */
export const pickerTab: { current: Tab } = { current: 'chu' };

const TABS: { id: Tab; label: string; sample: string }[] = [
  { id: 'chu', label: S.tabLetters, sample: 'a' },
  { id: 'so', label: S.tabDigits, sample: '1' },
  { id: 'van', label: S.tabRhymes, sample: 'an' },
  ...(DOCS.length ? [{ id: 'doc' as const, label: S.tabRead, sample: '📖' }] : []), // chưa có đoạn nào được duyệt thì ẩn tab
];

const HELP: Record<Tab, Line> = { chu: S.pickHelp, so: S.pickHelpSo, van: S.pickHelpVan, doc: S.pickHelpDoc };

export default function Picker({ go }: { go: Go }) {
  const [progress, setProgress] = useState<Map<string, Progress>>(new Map());
  const [read, setRead] = useState<Set<string>>(new Set());
  const [tab, setTabState] = useState<Tab>(pickerTab.current);
  const setTab = (t: Tab) => { pickerTab.current = t; setTabState(t); };
  useEffect(() => { db.progress.toArray().then((ps) => setProgress(new Map(ps.map((p) => [p.letterId, p])))); doneDocs().then(setRead); }, []);
  const list = tab === 'van' ? VAN_LESSONS : tab === 'so' ? DIGITS : LESSONS;
  const nextDoc = DOCS.find((d) => !read.has(d.id))?.id;
  const current = list.find((l) => !progress.has(l.id))?.id; // nothing is locked; this just marks where the child is

  return (
    <div className="screen picker">
      <header>
        <button onClick={() => play(HELP[tab].audio)} aria-label="Nghe hướng dẫn">🔊</button>
        <h1>{tab === 'doc' ? S.pickTitleDoc : tab === 'van' ? S.pickTitleVan : tab === 'so' ? S.pickTitleSo : S.pickTitle}</h1>
        <button className="small" onClick={() => go({ name: 'parent' })} aria-label="Phụ huynh">🔒</button>
      </header>
      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            <span className="tab-sample" aria-hidden="true">{t.sample}</span> {t.label}
          </button>
        ))}
      </nav>
      <div className={`grid ${tab}`}>
        {tab === 'doc' && DOCS.map((d) => (
          <button key={d.id} className={`tile doc ${d.id === nextDoc ? 'current' : ''}`} onClick={() => go({ name: 'doc', docId: d.id })}>
            <span className="upper">Bài {d.bai}</span>
            <span className="char">{d.ten}</span>
            {read.has(d.id) && <span className="stars" aria-label="đã đọc">★</span>}
          </button>
        ))}
        {tab !== 'doc' && list.map((l) => (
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
