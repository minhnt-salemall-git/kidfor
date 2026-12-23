import { useEffect, useState, type ReactNode } from 'react';
import type { Go } from '../App';
import { DIGITS, DOCS, LESSONS, S, VAN_LESSONS, type Line } from '../content';
import { db, doneDocs, type Progress } from '../db';
import { play } from '../audio';
import { ParentButton, Stars } from '../ui';
import { Cat, Icon, Loco, Star } from '../art';

export type Tab = 'chu' | 'so' | 'van' | 'doc';
/** Tab đang mở — nhớ qua các màn (quay lại từ bài vần thì về đúng tab Vần). */
export const pickerTab: { current: Tab } = { current: 'chu' };

const TABS: { id: Tab; label: string; sample: ReactNode }[] = [
  { id: 'chu', label: S.tabLetters, sample: 'a' },
  { id: 'so', label: S.tabDigits, sample: '1' },
  { id: 'van', label: S.tabRhymes, sample: 'an' },
  ...(DOCS.length ? [{ id: 'doc' as const, label: S.tabRead, sample: <Icon name="book" /> }] : []), // chưa có đoạn nào được duyệt thì ẩn tab
];

const HELP: Record<Tab, Line> = { chu: S.pickHelp, so: S.pickHelpSo, van: S.pickHelpVan, doc: S.pickHelpDoc };

/** Đoàn tàu bài học: mỗi bài một toa, nối theo đúng thứ tự bài, mèo con lái ở đầu tàu. */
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
        <button className="sun" onClick={() => play(HELP[tab].audio)} aria-label="Nghe hướng dẫn"><Icon name="sound" /></button>
        <div className="says"><Cat /><h1>{tab === 'doc' ? S.pickTitleDoc : tab === 'van' ? S.pickTitleVan : tab === 'so' ? S.pickTitleSo : S.pickTitle}</h1></div>
        <ParentButton onClick={() => go({ name: 'parent' })} />
      </header>
      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={`${t.id} ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>
            <span className="tab-sample" aria-hidden="true">{t.sample}</span> {t.label}
          </button>
        ))}
      </nav>
      <div className="yard">
      <div className={`train ${tab}`}>
        <Loco />
        {tab === 'doc' && DOCS.map((d) => (
          <button key={d.id} className={`tile doc ${d.id === nextDoc ? 'current' : ''}`} onClick={() => go({ name: 'doc', docId: d.id })}>
            <span className="window">
              <span className="char">{d.ten}</span>
              {read.has(d.id) && <span className="stars" role="img" aria-label="đã đọc"><Star /></span>}
            </span>
            <span className="upper">Bài {d.bai}</span>
          </button>
        ))}
        {tab !== 'doc' && list.map((l) => (
          <button key={l.id} className={`tile ${l.kind} ${l.id === current ? 'current' : ''}`}
            onClick={() => go({ name: 'trace', letterId: l.id })}>
            <span className="window">
              <span className={l.char.length > 3 ? 'char long' : 'char'}>{l.char}</span>
              <Stars n={progress.get(l.id)?.stars ?? 0} />
            </span>
            <span className="upper">{l.upper}</span>
          </button>
        ))}
      </div>
      </div>
    </div>
  );
}
