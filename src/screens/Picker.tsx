import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode, type WheelEvent } from 'react';
import type { Go } from '../App';
import { DOCS, EN_LESSONS, S, type EnLesson, type Line } from '../content';
import { db, doneDocs, getValue, type Progress } from '../db';
import { say } from '../audio';
import { findPage, groupsOf, nextLesson, openPage, SMALL, type Tab } from '../stations';
import { isRecording, onRecording } from '../rec/recorder';
import { ParentButton, Stars } from '../ui';
import { Cat, Crown, Icon, Loco, Star } from '../art';
import { PigIcon } from '../money';
import { PhonicsIcon } from '../phonicsArt';
import { ButterflyIcon } from '../butterflyArt';
import { BookCover } from '../bookArt';

/** Hình trên toa của bài tiếng Anh, theo trò của bài; bài sách thì là bìa sách. */
const EN_ICON: Record<Exclude<EnLesson['game'], 'book'>, ReactNode> = { money: <PigIcon />, phonics: <PhonicsIcon />, mindmap: <ButterflyIcon /> };
const enIcon = (l: EnLesson) => (l.book ? <span className="bk-icon"><BookCover book={l.book} /></span> : l.game !== 'book' && EN_ICON[l.game]);

/** Tab và ga đang mở — nhớ qua các màn (quay lại từ bài vần thì về đúng tab Vần).
 *  `at` = ga bé tự chọn (id nhóm, số ga); không có thì ga đi theo bài đang học. */
export const pickerTab: { current: Tab; at: Partial<Record<Tab, [string, number]>> } = { current: 'chu', at: {} };

const TABS: { id: Tab; label: string; sample: ReactNode }[] = [
  { id: 'chu', label: S.tabLetters, sample: 'a' },
  { id: 'so', label: S.tabDigits, sample: '1' },
  { id: 'van', label: S.tabRhymes, sample: 'an' },
  ...(DOCS.length ? [{ id: 'doc' as const, label: S.tabRead, sample: <Icon name="book" /> }] : []), // chưa có đoạn nào được duyệt thì ẩn tab
  ...(EN_LESSONS.length ? [{ id: 'en' as const, label: S.tabEnglish, sample: <PigIcon /> }] : []), // chưa duyệt đủ ghi âm thì ẩn tab
];

const HELP: Record<Tab, Line> = { chu: S.pickHelp, so: S.pickHelpSo, van: S.pickHelpVan, doc: S.pickHelpDoc, en: S.pickHelpEn };
const TITLE: Record<Tab, string> = { chu: S.pickTitle, so: S.pickTitleSo, van: S.pickTitleVan, doc: S.pickTitleDoc, en: S.pickTitleEn };

type Data = { progress: Map<string, Progress>; read: Set<string>; max: number };

/** Đoàn tàu bài học: một hàng ngang trên bãi cỏ, mỗi bài một toa, nối theo đúng thứ tự bài, mèo con lái ở đầu tàu. */
export default function Picker({ go }: { go: Go }) {
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTabState] = useState<Tab>(pickerTab.current);
  const [at, setAt] = useState(pickerTab.at);
  const line = useRef<HTMLDivElement>(null), thumb = useRef<HTMLElement>(null), rolled = useRef({ car: 0, time: 0 });
  const rec = useSyncExternalStore(onRecording, isRecording);
  const setTab = (t: Tab) => { pickerTab.current = t; setTabState(t); };
  useEffect(() => {
    Promise.all([db.progress.toArray(), doneDocs(), getValue('maxCars')])
      .then(([ps, read, max]) => setData({ progress: new Map(ps.map((p) => [p.letterId, p])), read, max }))
      .catch(() => setData({ progress: new Map(), read: new Set(), max: 0 })); // không đọc được bộ nhớ máy: vẫn hiện đủ bài
  }, []);

  const done = data && (tab === 'doc' ? data.read : data.progress);
  const current = done ? nextLesson(tab, done) : undefined; // không bài nào bị khoá; đây chỉ là chỗ bé đang học tới
  const groups = groupsOf(tab, data?.max ?? 0);
  const [g, p] = openPage(groups, at[tab], current);
  const cars = groups[g].pages[p], pages = groups[g].pages.length;
  const here = findPage([groups[g]], current)?.[1]; // ga có bài học tiếp, nếu nằm trong nhóm đang mở
  const show = (toG: number, toP: number) => {
    const [autoG, autoP] = openPage(groups, undefined, current); // chọn đúng ga mặc định thì lại đi theo bài đang học
    pickerTab.at = { ...at, [tab]: toG === autoG && toP === autoP ? undefined : [groups[toG].id, toP] };
    setAt(pickerTab.at);
  };

  /** Thanh dưới đường ray: khúc cam là phần đoàn tàu đang thấy. */
  const sync = () => {
    const el = line.current!, t = thumb.current!;
    el.style.setProperty('--x', `${el.scrollLeft}px`); // để toa khuất hẳn sau đầu tàu (.cars)
    t.style.left = `${(el.scrollLeft / el.scrollWidth) * 100}%`;
    t.style.width = `${(el.clientWidth / el.scrollWidth) * 100}%`;
    t.parentElement!.style.visibility = el.scrollWidth > el.clientWidth + 1 ? 'visible' : 'hidden';
  };
  /** Lăn chuột: mỗi nấc trôi một toa; bàn di chuột nhích từng chút thì cộng dồn. */
  const roll = (e: WheelEvent) => {
    if (e.deltaX) return; // cuộn ngang: trình duyệt tự lo
    const el = line.current!, [a, b] = el.querySelectorAll<HTMLElement>('.tile'), r = rolled.current;
    if (!b) return;
    const step = b.offsetLeft - a.offsetLeft, last = Math.ceil((el.scrollWidth - el.clientWidth) / step);
    if (e.timeStamp - r.time > 400) r.car = el.scrollLeft / step;
    r.time = e.timeStamp;
    r.car = Math.min(Math.max(r.car + e.deltaY / (e.deltaMode ? 3 : 100), 0), last);
    el.scrollTo({ left: Math.round(r.car) * step, behavior: 'smooth' });
  };
  const slide = (e: PointerEvent<HTMLElement>) => {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const el = line.current!, r = e.currentTarget.getBoundingClientRect();
    el.scrollLeft = ((e.clientX - r.left) / r.width) * el.scrollWidth - el.clientWidth / 2;
  };

  // Mở ga hoặc xoay máy: từ đầu tàu đã thấy toa bé học tiếp (hay ga không có toa ấy) thì để ở đầu tàu, không thì đưa toa ấy vào giữa.
  const ready = !!data;
  useLayoutEffect(() => {
    if (!ready) return;
    const el = line.current!, bar = document.querySelector<HTMLElement>('.groups'), on = bar?.querySelector<HTMLElement>('.on');
    const center = () => {
      const car = el.querySelector<HTMLElement>('.tile.current'), left = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0; // left: chỗ đầu tàu đứng
      el.scrollLeft = car && car.offsetLeft + car.offsetWidth * 1.1 > el.clientWidth ? car.offsetLeft - (left + el.clientWidth - car.offsetWidth) / 2 : 0;
      sync();
    };
    if (bar && on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    center();
    const ro = new ResizeObserver(center);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready, tab, g, p]);

  return (
    <div className="screen picker">
      <header>
        <button className="sun" onClick={() => say(HELP[tab].audio)} aria-label="Nghe hướng dẫn"><Icon name="sound" /></button>
        <div className="says"><Cat wave /><h1>{TITLE[tab]}</h1></div>
        <ParentButton onClick={() => go({ name: 'parent' })} />
      </header>
      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={`${t.id} ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>
            <span className="tab-sample" aria-hidden="true">{t.sample}</span> {t.label}
          </button>
        ))}
      </nav>
      {data && (groups.length > 1 || pages > 1) && (
        <div className="stations">
          {groups.length > 1 && (
            <div className="groups">
              {groups.map((x, k) => (
                <button key={x.id} aria-pressed={k === g} onClick={() => k !== g && show(k, findPage([x], current)?.[1] ?? 0)}
                  className={`${x.kind} ${k === g ? 'on' : here === undefined && x.id !== 'all' && findPage([x], current) ? 'hint' : ''}`}>
                  {x.id === 'all' ? <Loco /> : <i className="dot" />}<span className={tab === 'van' && x.id !== 'all' ? 'lesson' : ''}>{x.label}</span>
                </button>
              ))}
            </div>
          )}
          {pages > 1 && (
            <div className="pager">
              <button className={here !== undefined && here < p ? 'hint' : ''} disabled={p === 0} onClick={() => show(g, p - 1)} aria-label="Ga trước"><Icon name="back" /></button>
              <span role="img" aria-label={`Ga ${p + 1} trong ${pages} ga`}>{pages > 9 ? `${p + 1}/${pages}` : groups[g].pages.map((c, k) => <i key={c[0].id} className={k === p ? 'on' : ''} />)}</span>
              <button className={here !== undefined && here > p ? 'hint' : ''} disabled={p === pages - 1} onClick={() => show(g, p + 1)} aria-label="Ga sau"><Icon name="next" /></button>
            </div>
          )}
        </div>
      )}
      {data && done && (
        <div className={`yard ${cars.length <= SMALL && tab !== 'doc' ? 'few' : ''}`} onWheel={roll}>
          <div className="line" ref={line} onScroll={sync}>
            {/* Đang ghi hình: thêm đường ray ở cuối để kéo được toa cuối ra khỏi khung camera (.rec-panel, góc dưới bên phải). */}
            <div className="train" key={`${tab}-${g}-${p}`} style={rec ? { '--end': 'calc(clamp(118px, 15vw, 180px) + 24px)' } as CSSProperties : undefined}>
              <Loco />
              <div className="cars">{cars.map((c) => {
                const stars = 'cau' in c ? 0 : data.progress.get(c.id)?.stars ?? 0;
                const state = c.id === current ? 'current' : !done.has(c.id) ? 'new' : stars === 3 ? 'best' : '';
                return (
                  <Fragment key={c.id}>
                    <i className="hook" />
                    <button className={`tile ${'cau' in c ? 'doc' : c.kind} ${state} ${!('cau' in c) && c.kind === 'en' && c.title.length > 16 ? 'wide' : ''}`}
                      onClick={() => go('cau' in c ? { name: 'doc', docId: c.id } : c.kind === 'en' ? { name: 'english', lessonId: c.id } : { name: 'trace', letterId: c.id })}>
                      {state === 'best' && <Crown />}
                      {state === 'current' && <span className="now">{S.learning}</span>}
                      <span className="window">
                        {'cau' in c
                          ? <><span className="char">{c.ten}</span>{done.has(c.id) && <span className="stars" role="img" aria-label="đã đọc"><Star /></span>}</>
                          : c.kind === 'en' ? <>{enIcon(c)}<Stars n={stars} /></>
                          : <><span className={`char ${c.char.length > 3 ? 'long' : c.char.length > 2 ? 'mid' : ''}`}>{c.char}</span><Stars n={stars} /></>}
                      </span>
                      {/* Tên bài tiếng Anh dài (vd. "Hello, Butterfly"): --len cho CSS thu nhỏ chữ để nhãn một dòng vừa toa. */}
                      <span className="upper" style={!('cau' in c) && c.kind === 'en' ? { '--len': c.title.length } as CSSProperties : undefined}>
                        {'cau' in c ? `Bài ${c.bai}` : c.kind === 'en' ? c.title : c.upper}
                      </span>
                    </button>
                  </Fragment>
                );
              })}</div>
            </div>
          </div>
          <div className="foot">
            <div className="bar" onPointerDown={slide} onPointerMove={slide}><i ref={thumb} /></div>
            <p className="tip"><Icon name="bulb" /> {HELP[tab].text}</p>
          </div>
        </div>
      )}
    </div>
  );
}
