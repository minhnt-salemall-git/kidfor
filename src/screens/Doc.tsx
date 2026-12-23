// Bài đọc ôn vần: đọc vần → đọc từ → đọc đoạn văn ngắn. Chạm vào đâu nghe chỗ đó. Không chấm giọng đọc (micro chỉ dùng khi phụ huynh bật ghi hình).
import { useEffect, useRef, useState } from 'react';
import type { Go } from '../App';
import { docById, mindmapBoards, S } from '../content';
import { marks, telex } from '../mindmap';
import { docParts } from '../doc';
import { hush, say } from '../audio';
import { markDoc } from '../db';
import { useFeedback } from '../ui';
import { Icon } from '../art';

export default function Doc({ docId, go }: { docId: string; go: Go }) {
  const d = docById(docId);
  const [now, setNow] = useState<number | null>(null); // câu đang phát (0 = tên bài)
  const [done, setDone] = useState(false);
  const [fb, feedback] = useFeedback();
  const run = useRef(0), timer = useRef(0), open = useRef(true);
  useEffect(() => { open.current = true; return () => { open.current = false; run.current++; hush(); clearTimeout(timer.current); }; }, []);

  /** Phát lần lượt các câu; chạm chỗ khác thì dừng lượt cũ. */
  const read = async (from: number, to: number) => {
    const me = ++run.current;
    for (let k = from; k <= to && me === run.current; k++) { setNow(k); await say(`doc/${d.bai}-${k}`); }
    if (me === run.current) setNow(null);
  };
  const one = (file: string) => { run.current++; setNow(null); say(file); }; // say: tiếng mới cắt tiếng cũ, rời màn thì dừng
  const finish = async () => {
    if (done) return;
    setDone(true);
    run.current++; setNow(null); hush();
    await markDoc(d.id).catch(() => {}); // không lưu được thì chỉ mất ★, bé vẫn được khen và về trang chọn
    if (!open.current) return; // màn đã đóng lúc đang lưu (vd. hết giờ → màn ngủ): không tự chuyển màn
    feedback(true);
    timer.current = window.setTimeout(() => go({ name: 'picker' }), 1400);
  };

  // Ôn tập gộp nhiều bài: chỉ ôn vần rồi đọc đoạn, không liệt kê hết từ.
  const words = d.onTap ? [] : d.van.flatMap((v) => mindmapBoards(`van-${telex(v)}`).flatMap((b) => b.words.map((w) => ({ w, v }))));
  return (
    <div className="screen doc">
      <header>
        <button onClick={() => go({ name: 'picker' })} aria-label="Quay lại"><Icon name="back" /></button>
        <button className="sun" onClick={() => read(0, d.cau.length)} aria-label="Nghe cả bài"><Icon name="sound" /></button>
        <div className={d.onTap ? 'doc-van many' : 'doc-van'}>
          {d.van.map((v) => <button key={v} onClick={() => one(`letters/van-${telex(v)}`)}>{v}</button>)}
        </div>
        <span className="doc-bai" aria-hidden="true">Bài {d.bai}</span>
      </header>
      <div className="doc-body">
        {words.length > 0 && (
          <div className="doc-tu">
            {words.map(({ w, v }) => (
              <button key={w.id} onClick={() => one(`words/${w.id}`)}>
                <img src={w.image} alt="" />
                <span>{marks(w.text, v, 'van').map((m, j) => <span key={j} className={m.hit ? 'hit' : ''}>{m.text}</span>)}</span>
              </button>
            ))}
          </div>
        )}
        <div className="doc-doan">
          <h1 className={now === 0 ? 'on' : ''} role="button" tabIndex={0} onClick={() => read(0, 0)}>{d.ten}</h1>
          <p>
            {d.cau.map((c, k) => (
              <span key={k}>
                <span className={now === k + 1 ? 'cau on' : 'cau'} role="button" tabIndex={0} onClick={() => read(k + 1, k + 1)}>
                  {docParts(c, d.van).map((m, j) => <span key={j} className={m.hit ? 'hit' : ''}>{m.text}</span>)}
                </span>{' '}
              </span>
            ))}
          </p>
        </div>
      </div>
      <button className="primary" onClick={finish} disabled={done}>{S.readDone} <Icon name="check" /></button>
      {fb}
    </div>
  );
}
