import { useEffect, useState } from 'react';
import { db, getValue } from './db';
import { inLessonOrder, pendingReview } from './review';
import { byId, lessonIndex, S, type Word } from './content';
import { setVolume, unlockAudio } from './audio';
import Picker from './screens/Picker';
import Trace from './screens/Trace';
import Reward from './screens/Reward';
import Parent from './screens/Parent';
import Review from './screens/Review';

export type Go = (s: Screen) => void;
export type Screen =
  | { name: 'picker' }
  | { name: 'trace'; letterId: string }
  | { name: 'reward'; letterId: string; stars: number }
  | { name: 'parent' }
  | { name: 'review'; words: Word[]; lastCompletedAt: number }
  | { name: 'sleep' };

/** Set by "Để sau": don't ask again until the app is next opened. */
export const later = { review: false };

/** Review waiting? Go there first, else where asked. */
export async function home(go: Go, otherwise: Screen = { name: 'picker' }) {
  const due = !later.review && pendingReview(await db.progress.toArray(), await getValue('lastReviewAt'));
  // The 5 words are shown in lesson order, not completion order (chuẩn mục 6).
  const words = due && inLessonOrder(due.map((p) => p.letterId), lessonIndex).map((id) => byId(id).word);
  go(due && words ? { name: 'review', words, lastCompletedAt: due[4].completedAt } : otherwise);
}

export default function App() {
  const [screen, go] = useState<Screen | null>(null);
  const [session, setSession] = useState(0); // bumped by the parent to restart the session timer

  useEffect(() => { home(go); getValue('volume').then(setVolume); }, []);

  // Session limit: when time is up the character "goes to sleep".
  useEffect(() => {
    let t = 0;
    getValue('sessionMinutes').then((m) => { t = window.setTimeout(() => go({ name: 'sleep' }), m * 60_000); });
    return () => clearTimeout(t);
  }, [session]);

  if (!screen) return null;
  const s = screen;
  return (
    <div className="app" onPointerDown={unlockAudio}>
      {s.name === 'picker' && <Picker go={go} />}
      {s.name === 'trace' && <Trace key={s.letterId} letterId={s.letterId} go={go} />}
      {s.name === 'reward' && <Reward letterId={s.letterId} stars={s.stars} go={go} />}
      {s.name === 'parent' && <Parent go={go} onSaved={() => setSession((n) => n + 1)} />}
      {s.name === 'review' && <Review words={s.words} lastCompletedAt={s.lastCompletedAt} go={go} />}
      {s.name === 'sleep' && (
        <div className="screen center">
          <div className="huge">😴</div>
          <h1>{S.sleep}</h1>
          <button className="corner" onClick={() => go({ name: 'parent' })} aria-label="Phụ huynh">🔒</button>
        </div>
      )}
    </div>
  );
}
