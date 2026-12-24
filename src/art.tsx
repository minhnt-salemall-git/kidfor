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

/** `wave`: thêm một chân trước vẫy chào. */
export const Cat = ({ face = 'awake', wave = false, className = '' }: { face?: Face; wave?: boolean; className?: string }) => (
  <svg className={`cat ${className}`} viewBox={wave ? '0 0 138 112' : '0 0 120 112'} aria-hidden="true">
    {wave && (
      <g className="paw">
        <path d="M98 112Q100 84 108 66a13 13 0 0 1 24 9Q124 96 120 112z" fill="#ff9f45" stroke="#7a3e10" strokeWidth="4" strokeLinejoin="round" />
        <ellipse cx="119" cy="76" rx="6" ry="5" fill="#ffc2c2" /><g fill="#ffc2c2"><circle cx="113" cy="67" r="2.6" /><circle cx="120" cy="64.5" r="2.6" /><circle cx="127" cy="68" r="2.6" /></g>
      </g>
    )}
    <CatHead face={face} cap={face !== 'asleep'} />
  </svg>
);

/** Vương miện trên nóc toa đạt ba sao, hai bên có sao lấp lánh. */
export const Crown = () => (
  <svg className="crown" viewBox="0 0 92 44" aria-hidden="true">
    <path d="M24 40 20 13l14 11L46 6l12 18 14-11-4 27z" fill="#ffd23f" stroke="#b36b00" strokeWidth="3" strokeLinejoin="round" />
    <path d="M25 34h42" stroke="#f0a400" strokeWidth="4" /><circle cx="46" cy="28" r="4" fill="#f0503c" /><circle cx="33" cy="31" r="2.6" fill="#2563c9" /><circle cx="59" cy="31" r="2.6" fill="#2563c9" />
    <g className="twinkle" fill="#fff" stroke="#f0a400" strokeWidth="1.5"><path d="M9 14l2.5 6 6 2.5-6 2.5L9 31l-2.5-6-6-2.5 6-2.5z" /><path d="M83 8l2.2 5.3 5.3 2.2-5.3 2.2L83 23l-2.2-5.3-5.3-2.2 5.3-2.2z" /></g>
  </svg>
);

/** Hình bao của đầu tàu: vẽ hai lần, lần dưới tô đỏ đậm và hạ xuống 6 đơn vị để thành khối đồ chơi. */
const LocoShape = () => (
  <>
    <rect x="52.5" width="73.5" height="12" rx="6" /><rect x="57" y="8" width="64.5" height="62" rx="8" /><rect x="13" y="6" width="26.4" height="9" rx="4.5" />
    <rect x="10.7" y="31" width="58" height="42" rx="13" /><circle cx="12.9" cy="50" r="9.4" /><path d="M.5 73 18 56.5V73z" /><rect x="10.3" y="66" width="111.2" height="10.5" rx="5" />
    {WHEELS.map((x) => <circle key={x} cx={x} cy="77.9" r="14.7" />)}
  </>
);
const WHEELS = [33.6, 73, 105.4];

/** Đầu tàu đồ chơi, mèo con lái: nồi hơi cam, buồng lái đỏ, mái xanh, bánh viền vàng (theo ảnh mẫu). */
export const Loco = () => (
  <svg className="loco" viewBox="0 0 126 99" aria-hidden="true">
    <defs>
      <linearGradient id="lc-cam" x2="0" y2="1"><stop stopColor="#ffa654" /><stop offset=".45" stopColor="#f97316" /><stop offset="1" stopColor="#e05c08" /></linearGradient>
      <linearGradient id="lc-do" x2="0" y2="1"><stop stopColor="#ff6f68" /><stop offset=".5" stopColor="#ef4444" /><stop offset="1" stopColor="#d93434" /></linearGradient>
      <linearGradient id="lc-mai" x2="0" y2="1"><stop stopColor="#4468d6" /><stop offset=".7" stopColor="#1e3a8a" /></linearGradient>
      <linearGradient id="lc-ong"><stop stopColor="#1e293b" /><stop offset=".35" stopColor="#4d5f7a" /><stop offset="1" stopColor="#1e293b" /></linearGradient>
      <linearGradient id="lc-vang" x2="0" y2="1"><stop stopColor="#ffe36b" /><stop offset="1" stopColor="#ffc41f" /></linearGradient>
      <radialGradient id="lc-banh" cx=".38" cy=".3" r=".8"><stop stopColor="#64748b" /><stop offset=".5" stopColor="#334155" /><stop offset="1" stopColor="#1e293b" /></radialGradient>
      <radialGradient id="lc-den" cx=".4" cy=".35" r=".8"><stop stopColor="#fffce0" /><stop offset="1" stopColor="#ffe46b" /></radialGradient>
    </defs>
    {[[26, 0, 7], [30, -9, 9], [35, -19, 6.5]].map(([x, y, r]) => <circle key={x} className="puff" cx={x} cy={y} r={r} fill="#fff" />)}
    <g fill="#b91c1c" transform="translate(0 6)"><LocoShape /></g>
    <rect x="17.4" y="12" width="17.6" height="24" fill="url(#lc-ong)" /><rect x="13" y="6" width="26.4" height="9" rx="4.5" fill="url(#lc-ong)" />
    <rect x="57" y="8" width="64.5" height="62" rx="8" fill="url(#lc-do)" stroke="#b91c1c" strokeWidth="2.6" />
    <rect x="68.5" y="17.5" width="41.5" height="35.5" rx="8" fill="#e0f2fe" stroke="#b91c1c" strokeWidth="2.2" />
    <g transform="translate(68.8 15.6) scale(0.34)"><CatHead face="awake" cap /></g>
    <rect x="52.5" width="73.5" height="12" rx="6" fill="url(#lc-mai)" /><rect x="58" y="2.2" width="60" height="2.8" rx="1.4" fill="#fff" opacity=".35" />
    <rect x="10.7" y="31" width="58" height="42" rx="13" fill="url(#lc-cam)" stroke="#c2410c" strokeWidth="2.6" /><rect x="22" y="35.5" width="37" height="4.2" rx="2.1" fill="#fff" opacity=".45" />
    <path d="M1.5 72.5 18 57.5V72.5z" fill="url(#lc-vang)" stroke="#ca8a04" strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="12.9" cy="50" r="8" fill="url(#lc-den)" stroke="#ca8a04" strokeWidth="2.8" />
    <rect x="10.3" y="66" width="111.2" height="10.5" rx="5" fill="#334155" /><rect x="16" y="67.5" width="100" height="2" rx="1" fill="#fff" opacity=".18" />
    {WHEELS.map((x) => <circle key={x} cx={x} cy="77.9" r="12.4" fill="url(#lc-banh)" stroke="url(#lc-vang)" strokeWidth="4.6" />)}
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
  map: 'M9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M3.5 5.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16.5 5.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M3.5 18.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16.5 18.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M10.2 10.2 6.9 6.9M13.8 10.2 17.1 6.9M10.2 13.8 6.9 17.1M13.8 13.8 17.1 17.1', // sơ đồ tư duy
  check: 'M4.5 12.5l5 5L19.5 7',
  bulb: 'M9.5 20.5h5M9 17.5h6c0-2.5 3-4 3-7.5a6 6 0 0 0-12 0c0 3.5 3 5 3 7.5z',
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
  <svg className={`cloud c${n}`} viewBox="0 0 98 53"><rect y="22" width="98" height="31" rx="15.5" /><circle cx="35" cy="22" r="21.5" /><circle cx="66" cy="24" r="17" /></svg>
);

const NIGHT_STARS = [[80, 90, 4], [180, 210, 3], [300, 70, 5], [420, 160, 3], [540, 60, 4], [650, 190, 5], [700, 90, 3], [960, 240, 4], [60, 330, 4], [900, 380, 3], [240, 330, 3], [130, 430, 3], [770, 330, 4]];
const CONFETTI: [number, number, string, number][] = [[9, 12, '#f0503c', 20], [19, 24, '#2563c9', 40], [6, 39, '#1a7a41', -30], [25, 9, '#8a63d9', 15], [15, 55, '#2563c9', 60], [32, 20, '#1a7a41', -15],
  [91, 14, '#2563c9', -20], [80, 25, '#f0503c', 30], [94, 38, '#8a63d9', 35], [75, 10, '#1a7a41', 50], [85, 52, '#f0503c', -50], [68, 17, '#8a63d9', 10], [88, 73, '#2563c9', 25], [78, 83, '#1a7a41', -35]];

export type SceneName = 'day' | 'party' | 'night';
/** Cảnh nền phía sau mọi màn: ngày (trời xanh, bãi cỏ), tia nắng và giấy màu (thưởng), đêm (đi ngủ). */
export function Scene({ name }: { name: SceneName }) {
  const inside: Record<SceneName, ReactNode> = {
    day: (
      <>
        <Cloud n={1} /><Cloud n={2} /><div className="grass" />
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
