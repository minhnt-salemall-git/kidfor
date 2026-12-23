// Hình trang trí của app: mèo con lái tàu, đầu tàu, biểu tượng nút, cảnh nền. Không chứa chữ hay nét chữ.
import type { ReactNode } from 'react';

const FACE = {
  awake: (
    <>
      <path d="M60 79v3M60 82q-6 7-11 1M60 82q6 7 11 1" fill="none" stroke="#7a3e10" strokeWidth="3" strokeLinecap="round" />
      <circle cx="43" cy="62" r="7" fill="#2b1b12" /><circle cx="77" cy="62" r="7" fill="#2b1b12" />
      <circle cx="45.5" cy="59.5" r="2.5" fill="#fff" /><circle cx="79.5" cy="59.5" r="2.5" fill="#fff" />
    </>
  ),
  happy: (
    <>
      <path d="M50 82q10 16 20 0z" fill="#b3324a" stroke="#7a3e10" strokeWidth="3" strokeLinejoin="round" />
      <path d="M35 64q8-11 16 0M69 64q8-11 16 0" fill="none" stroke="#2b1b12" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  asleep: (
    <>
      <path d="M56 84q4 4 8 0" fill="none" stroke="#7a3e10" strokeWidth="3" strokeLinecap="round" />
      <path d="M35 62q8 8 16 0M69 62q8 8 16 0" fill="none" stroke="#2b1b12" strokeWidth="4.5" strokeLinecap="round" />
    </>
  ),
};
export type Face = keyof typeof FACE;

const CatHead = ({ face, cap }: { face: Face; cap: boolean }) => (
  <>
    <path d="M22 52 26 14 54 32zM98 52 94 14 66 32z" fill="#ff9f45" stroke="#7a3e10" strokeWidth="4" strokeLinejoin="round" />
    <path d="M31 38 33 25 44 33zM89 38 87 25 76 33z" fill="#ffc2c2" />
    <ellipse cx="60" cy="66" rx="44" ry="37" fill="#ff9f45" stroke="#7a3e10" strokeWidth="4" />
    <path d="M18 66h12M20 78l11-3M102 66H90M100 78l-11-3" stroke="#7a3e10" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="60" cy="80" rx="19" ry="13" fill="#fff3e2" />
    <path d="M55 73h10l-5 6z" fill="#e8587a" stroke="#7a3e10" strokeWidth="2" strokeLinejoin="round" />
    {FACE[face]}
    <circle cx="33" cy="78" r="6" fill="#ff7f7f" opacity="0.55" /><circle cx="87" cy="78" r="6" fill="#ff7f7f" opacity="0.55" />
    {cap && (
      <>
        <path d="M30 34q2-26 30-26t30 26z" fill="#2563c9" stroke="#14305a" strokeWidth="4" strokeLinejoin="round" />
        <path d="M26 34q34-10 68 0l2 8q-36-10-72 0z" fill="#14305a" /><circle cx="60" cy="22" r="6" fill="#ffd23f" />
      </>
    )}
  </>
);

export const Cat = ({ face = 'awake', className = '' }: { face?: Face; className?: string }) => (
  <svg className={`cat ${className}`} viewBox="0 0 120 112" aria-hidden="true"><CatHead face={face} cap={face !== 'asleep'} /></svg>
);

/** Đầu tàu có mèo con lái: đứng trước toa của bài đầu tiên. */
export const Loco = () => (
  <svg className="loco" viewBox="0 0 234 146" aria-hidden="true">
    <circle cx="62" cy="14" r="10" fill="#fff" /><circle cx="84" cy="9" r="7" fill="#fff" />
    <path d="M6 128l22-30h14v30z" fill="#ffd23f" /><path d="M40 28h34l-6 30H46z" fill="#14305a" />
    <rect x="24" y="52" width="130" height="62" rx="28" fill="#f0503c" /><rect x="24" y="96" width="130" height="18" rx="9" fill="#c93425" />
    <path d="M92 52v62" stroke="#ffd23f" strokeWidth="7" /><circle cx="28" cy="80" r="11" fill="#fff3b0" stroke="#14305a" strokeWidth="4" />
    <rect x="138" y="18" width="92" height="104" rx="12" fill="#f0503c" /><rect x="130" y="8" width="104" height="16" rx="8" fill="#14305a" />
    <rect x="148" y="32" width="72" height="54" rx="10" fill="#e7f7ff" />
    <g transform="translate(151 26) scale(0.55)"><CatHead face="awake" cap /></g>
    <rect x="138" y="86" width="92" height="36" rx="8" fill="#c93425" />
    {[[52, 15], [94, 15], [182, 22]].map(([x, r]) => (
      <g key={x}><circle cx={x} cy={146 - r} r={r} fill="#14305a" /><circle cx={x} cy={146 - r} r={r * 0.45} fill="#ffd23f" /></g>
    ))}
  </svg>
);

const ICONS = {
  sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9q2 3 0 6M18.5 6.5q4 5.5 0 11',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  back: 'M20 12H5M11 5.5 4.5 12l6.5 6.5',
  next: 'M4 12h15M13 5.5l6.5 6.5-6.5 6.5',
  redo: 'M5 12a7 7 0 1 0 2.3-5.2M4.5 4v4.5H9',
  eye: 'M2.5 12q9.5-12 19 0q-9.5 12-19 0zM14.8 12a2.8 2.8 0 1 1-5.6 0a2.8 2.8 0 1 1 5.6 0z',
  home: 'M3.5 11.5 12 4l8.5 7.5M6 10v10h12V10M10.5 20v-5.5h3V20',
  book: 'M12 6.5q-4-3-9-2v14q5-1 9 2q4-3 9-2v-14q-5-1-9 2zM12 6.5v14',
  check: 'M4.5 12.5l5 5L19.5 7',
  erase: 'M9 5.5h12v13H9L2.5 12zM12.5 9.5l5 5M17.5 9.5l-5 5',
};
export const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg>
);

export const Star = ({ on = true }: { on?: boolean }) => (
  <svg className={on ? 'star on' : 'star'} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z" />
  </svg>
);

const Cloud = ({ n }: { n: number }) => (
  <svg className={`cloud c${n}`} viewBox="0 0 120 54"><path d="M20 52a17 17 0 0 1 2-34a26 26 0 0 1 48-4a20 20 0 0 1 30 14a12 12 0 0 1 0 24z" fill="#fff" /></svg>
);

const NIGHT_STARS = [[80, 90, 4], [180, 210, 3], [300, 70, 5], [420, 160, 3], [540, 60, 4], [650, 190, 5], [700, 90, 3], [960, 240, 4], [60, 330, 4], [900, 380, 3], [240, 330, 3], [130, 430, 3], [770, 330, 4]];
const CONFETTI: [number, number, string, number][] = [[9, 12, '#f0503c', 20], [19, 24, '#2563c9', 40], [6, 39, '#1a7a41', -30], [25, 9, '#8a63d9', 15], [15, 55, '#2563c9', 60], [32, 20, '#1a7a41', -15],
  [91, 14, '#2563c9', -20], [80, 25, '#f0503c', 30], [94, 38, '#8a63d9', 35], [75, 10, '#1a7a41', 50], [85, 52, '#f0503c', -50], [68, 17, '#8a63d9', 10], [88, 73, '#2563c9', 25], [78, 83, '#1a7a41', -35]];

export type SceneName = 'day' | 'party' | 'night';
/** Cảnh nền phía sau mọi màn: ngày (học), tia nắng và giấy màu (thưởng), đêm (đi ngủ). */
export function Scene({ name }: { name: SceneName }) {
  const inside: Record<SceneName, ReactNode> = {
    day: (
      <>
        <Cloud n={1} /><Cloud n={2} /><Cloud n={3} />
        <svg className="hills" viewBox="0 0 1024 210" preserveAspectRatio="none">
          <path d="M0 90Q200-30 430 70T1024 40V210H0z" fill="#a5df7a" /><path d="M0 150Q260 50 560 130T1024 110V210H0z" fill="#7cc957" />
        </svg>
      </>
    ),
    party: CONFETTI.map(([x, y, c, r], k) => <i key={k} style={{ left: `${x}%`, top: `${y}%`, background: c, transform: `rotate(${r}deg)` }} />),
    night: (
      <svg className="night" viewBox="0 0 1024 768" preserveAspectRatio="xMidYMid slice">
        {NIGHT_STARS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#ffe9a8" />)}
        <path d="M790 70a78 78 0 1 0 72 112a64 64 0 0 1-72-112z" fill="#ffd23f" />
        <path d="M0 590Q240 470 520 570T1024 540V768H0z" fill="#274a78" /><path d="M0 660Q300 570 600 650T1024 630V768H0z" fill="#1d3a62" />
        <path d="M0 644H1024" stroke="#8fa3bc" strokeWidth="8" /><path d="M4 654H1024" stroke="#6a4a32" strokeWidth="12" strokeDasharray="16 22" />
        <g transform="translate(402 222) scale(1.83)"><CatHead face="asleep" cap={false} /></g>
        <path d="M352 412q160-46 320 0v80H352z" fill="#8a63d9" /><path d="M352 412q160-46 320 0v24q-160-46-320 0z" fill="#c3a6ff" />
        <g fill="#ffd23f"><circle cx="420" cy="462" r="9" /><circle cx="512" cy="450" r="9" /><circle cx="604" cy="462" r="9" /></g>
        <rect x="322" y="482" width="380" height="122" rx="24" fill="#f0503c" /><rect x="322" y="570" width="380" height="34" rx="17" fill="#c93425" />
        <g fill="#0d1c3a" stroke="#ffd23f" strokeWidth="9"><circle cx="410" cy="608" r="28" /><circle cx="614" cy="608" r="28" /></g>
      </svg>
    ),
  };
  return <div className={`scene ${name}`} aria-hidden="true">{inside[name]}</div>;
}
