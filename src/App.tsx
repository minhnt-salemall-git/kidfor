import { useEffect, useState } from 'react';
import { db, getValue } from './db';
import { inLessonOrder, pendingReview } from './review';
import { byId, EN_LESSONS, lessonIndex, mindmapBoards, S, type Word } from './content';
import { setVolume, unlockAudio } from './audio';
import { stopRec } from './rec/recorder';
import { tidyRecs } from './rec/recDb';
import Picker from './screens/Picker';
import Trace from './screens/Trace';
import Reward from './screens/Reward';
import Parent from './screens/Parent';
import Review from './screens/Review';
import Mindmap from './screens/Mindmap';
import Doc from './screens/Doc';
import Piggy from './screens/Piggy';
import Phonics from './screens/Phonics';
import EnMindmap from './screens/EnMindmap';
import EnBook from './screens/EnBook';
import RecPanel from './screens/RecPanel';
import { Scene } from './art';
import { ParentButton } from './ui';

export type Go = (s: Screen) => void;
export type Screen =
  | { name: 'picker' }
  | { name: 'trace'; letterId: string }
  | { name: 'mindmap'; letterId: string; stars: number; step: number }
  | { name: 'reward'; letterId: string; stars: number }
  | { name: 'doc'; docId: string }
  | { name: 'english'; lessonId: string }
  | { name: 'parent' }
  | { name: 'review'; words: Word[]; lastCompletedAt: number }
  | { name: 'sleep' };

/** Set by "Để sau": don't ask again until the app is next opened. */
export const later = { review: false };

/** Review waiting? Go there first, else where asked. Not used at app start: the app always opens on the letter list. */
export async function home(go: Go, otherwise: Screen = { name: 'picker' }) {
  // Ôn tập 5 từ chỉ tính bài chữ cái; bài dấu thanh không có từ khoá riêng.
  const letters = (await db.progress.toArray()).filter((p) => byId(p.letterId)?.kind === 'letter');
  const due = !later.review && pendingReview(letters, await getValue('lastReviewAt'));
  // The 5 words are shown in lesson order, not completion order (chuẩn mục 6).
  const words = due && inLessonOrder(due.map((p) => p.letterId), lessonIndex).map((id) => byId(id).word);
  go(due && words ? { name: 'review', words, lastCompletedAt: due[4].completedAt } : otherwise);
}

/** Mở trò của bài tiếng Anh. Bài không có trong danh sách (vd. bản build đang ẩn vì chưa duyệt ghi âm) thì về màn chọn bài, không mở nhầm trò. */
function English({ lessonId, go }: { lessonId: string; go: Go }) {
  const lesson = EN_LESSONS.find((l) => l.id === lessonId), game = lesson?.game;
  useEffect(() => { if (!game) go({ name: 'picker' }); }, [game]);
  return game === 'phonics' ? <Phonics lessonId={lessonId} go={go} /> : game === 'mindmap' ? <EnMindmap lessonId={lessonId} go={go} />
    : game === 'book' && lesson?.book ? <EnBook key={lessonId} lessonId={lessonId} book={lesson.book} go={go} />
    : game === 'money' ? <Piggy lessonId={lessonId} go={go} /> : null;
}

export default function App() {
  const [screen, go] = useState<Screen | null>(null);
  const [session, setSession] = useState(1); // bumped by the parent to restart the session timer; 0 = paused (settings open)

  // Mở app luôn vào trang danh sách chữ (Minh yêu cầu 2026-12-04). Ôn tập chỉ mời khi bé về trang chủ sau một bài.
  useEffect(() => { go({ name: 'picker' }); getValue('volume').then(setVolume); tidyRecs().catch(() => {}); }, []);

  // Session limit: when time is up the character "goes to sleep".
  useEffect(() => {
    if (!session) return;
    let t = 0;
    getValue('sessionMinutes').then((m) => { t = window.setTimeout(() => go({ name: 'sleep' }), m * 60_000); });
    return () => clearTimeout(t);
  }, [session]);
  useEffect(() => { if (screen?.name === 'sleep') stopRec(); }, [screen]);

  if (!screen) return null;
  const s = screen;
  return (
    <div className="app" onPointerDown={unlockAudio}>
      <Scene name={s.name === 'sleep' ? 'night' : s.name === 'reward' ? 'party' : 'day'} />
      <RecPanel />
      {s.name === 'picker' && <Picker go={go} />}
      {s.name === 'trace' && <Trace key={s.letterId} letterId={s.letterId} go={go} />}
      {s.name === 'mindmap' && (
        <Mindmap key={`${s.letterId}-${s.step}`} letterId={s.letterId} board={mindmapBoards(s.letterId)[s.step]} go={go}
          onDone={() => go(s.step + 1 < mindmapBoards(s.letterId).length
            ? { ...s, step: s.step + 1 } // sơ đồ chữ xong → sơ đồ dấu thanh của bài
            : { name: 'reward', letterId: s.letterId, stars: s.stars })} />
      )}
      {s.name === 'reward' && <Reward letterId={s.letterId} stars={s.stars} go={go} />}
      {s.name === 'doc' && <Doc key={s.docId} docId={s.docId} go={go} />}
      {s.name === 'english' && <English lessonId={s.lessonId} go={go} />}
      {s.name === 'parent' && <Parent go={go} onOpen={() => setSession(0)} onSaved={() => setSession((n) => n + 1)} />}
      {s.name === 'review' && <Review words={s.words} lastCompletedAt={s.lastCompletedAt} go={go} />}
      {s.name === 'sleep' && (
        <div className="screen center asleep">
          <h1>{S.sleep}</h1>
          <ParentButton className="corner" onClick={() => go({ name: 'parent' })} />
        </div>
      )}
    </div>
  );
}
