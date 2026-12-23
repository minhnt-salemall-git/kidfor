// Hình của trò "Cho heo đất ăn": đồng tiền và heo đất kiểu đồ chơi. Không mô phỏng chân dung trên tiền thật; mặt tiền ghi số xu cho bé dễ nhận.
import type { ReactNode } from 'react';
import { coinById, type CoinId, type MoneyWordId } from './content';

/** Màu chuyển dùng chung; đặt một lần trong mỗi màn có vẽ heo hoặc tiền. */
export const MoneyDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <radialGradient id="mo-heo" cx=".36" cy=".24" r=".85"><stop stopColor="#ffd3df" /><stop offset=".5" stopColor="#ff9dba" /><stop offset="1" stopColor="#e76a93" /></radialGradient>
      <radialGradient id="mo-mui" cx=".38" cy=".25" r=".85"><stop stopColor="#ffc1d2" /><stop offset="1" stopColor="#ee7ca0" /></radialGradient>
      <linearGradient id="mo-dong" x1=".15" x2=".8" y2="1"><stop stopColor="#ffc79a" /><stop offset="1" stopColor="#cf7238" /></linearGradient>
      <linearGradient id="mo-bac" x1=".15" x2=".8" y2="1"><stop stopColor="#fbfdff" /><stop offset="1" stopColor="#a9b9cb" /></linearGradient>
      <linearGradient id="mo-giay" x2="1" y2="1"><stop stopColor="#d3efc4" /><stop offset="1" stopColor="#8cc98c" /></linearGradient>
      <linearGradient id="mo-xe" x2="0" y2="1"><stop stopColor="#ff7a62" /><stop offset="1" stopColor="#d63d2b" /></linearGradient>
      <clipPath id="mo-khe"><rect x="60" y="-120" width="240" height="172" /></clipPath>
    </defs>
  </svg>
);

const label = { textAnchor: 'middle' as const, fontFamily: 'Baloo 2', fontWeight: 800 };

/** Một đồng tiền, tâm (0, 0), bán kính 50. Dime và quarter có gờ khía quanh mép, penny và nickel mép trơn (như tiền thật). */
function CoinShape({ id }: { id: CoinId }) {
  if (id === 'dollar') return (
    <>
      <rect x="-86" y="-36" width="172" height="78" rx="9" fill="#4c9058" /><rect x="-86" y="-41" width="172" height="78" rx="9" fill="url(#mo-giay)" />
      <rect x="-78" y="-33" width="156" height="62" rx="6" fill="none" stroke="#3b7d49" strokeWidth="3" /><ellipse cy="-2" rx="34" ry="26" fill="#eefae6" stroke="#3b7d49" strokeWidth="3" />
      <text y="11" {...label} fontSize="36" fill="#215c2f">$1</text>
    </>
  );
  const [edge, face, ink] = id === 'penny' ? ['#a9531f', 'url(#mo-dong)', '#7d3a10'] : ['#7b8ea4', 'url(#mo-bac)', '#3f536b'];
  return (
    <>
      <circle cy="5" r="50" fill={edge} /><circle r="50" fill={face} />
      {(id === 'dime' || id === 'quarter') && <circle r="48.5" fill="none" stroke={edge} strokeWidth="3" strokeDasharray="2.5 2.6" />}
      <circle r="41" fill="none" stroke={edge} strokeWidth="2.5" opacity=".7" /><path d="M-33-19A38 38 0 0 1-4-37" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".75" />
      <text y="13" {...label} fontSize="38" fill={ink}>{coinById(id).cents}¢</text>
    </>
  );
}
export const CoinAt = ({ id, x, y, k }: { id: CoinId; x: number; y: number; k: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><CoinShape id={id} /></g>;
export const CoinPic = ({ id }: { id: CoinId }) => <svg viewBox={id === 'dollar' ? '-88 -43 176 88' : '-51 -51 102 108'} aria-hidden="true"><CoinShape id={id} /></svg>;
/** Cỡ hình so với quarter. Đồng xu theo tỉ lệ thật; tờ dollar thì không (thật ra to hơn nhiều). */
export const coinSize = (id: CoinId) => (id === 'dollar' ? 1.45 : coinById(id).mm / coinById('quarter').mm);

const EYES = (
  <><path className="pg-awake" d="M232 178q12 9 24 0" fill="none" stroke="#a83a63" strokeWidth="5" strokeLinecap="round" />
    <g className="pg-awake" fill="#3a1a28"><circle cx="216" cy="116" r="9" /><circle cx="272" cy="116" r="9" /><g fill="#fff"><circle cx="219" cy="112.5" r="3.3" /><circle cx="275" cy="112.5" r="3.3" /></g></g>
    <path className="pg-happy" d="M206 119q10-15 20 0M262 119q10-15 20 0" fill="none" stroke="#3a1a28" strokeWidth="6" strokeLinecap="round" /><path className="pg-happy" d="M226 175q18 26 36 0z" fill="#a83a63" /></>
);
/** Thân heo, khung khoảng 40–310 × 28–232; `slot`: vẽ thêm quanh khe bỏ tiền. */
export const Pig = ({ slot }: { slot?: ReactNode }) => (
  <>
    <path d="M66 128q-30-4-26-24t24-10-6 24" fill="none" stroke="#e76a93" strokeWidth="8" strokeLinecap="round" />
    <g fill="#d95a86"><rect x="104" y="196" width="40" height="36" rx="15" /><rect x="212" y="196" width="40" height="36" rx="15" /></g>
    <ellipse cx="180" cy="138" rx="122" ry="88" fill="url(#mo-heo)" /><ellipse cx="140" cy="82" rx="40" ry="13" fill="#fff" opacity=".45" transform="rotate(-22 140 82)" />
    <rect x="140" y="47" width="80" height="13" rx="6.5" fill="#8f2f55" />{slot}
    <g fill="url(#mo-heo)" stroke="#e76a93" strokeWidth="3" strokeLinejoin="round"><path d="M220 72q-2-38 14-44q22 8 28 44z" /><path d="M280 98q14-34 28-34q10 20-8 54z" /></g>
    <g fill="#ff5f8a" opacity=".4"><circle cx="196" cy="146" r="12" /><circle cx="288" cy="146" r="10" /></g>
    <ellipse cx="244" cy="146" rx="31" ry="23" fill="url(#mo-mui)" /><g fill="#a83a63"><ellipse cx="234" cy="145" rx="4.5" ry="7.5" /><ellipse cx="254" cy="145" rx="4.5" ry="7.5" /></g>
    {EYES}
  </>
);
/** Heo nhỏ trên toa tàu của tab Tiếng Anh. */
export const PigIcon = () => <><MoneyDefs /><svg className="pig-icon" viewBox="30 20 290 216" aria-hidden="true"><Pig /></svg></>;

const Eq = ({ x }: { x: number }) => <text x={x} y="86" {...label} fontSize="34" fill="#14305a">=</text>;
const pennies = (n: number, y: number) => Array.from({ length: n }, (_, i) => <CoinAt key={i} id="penny" x={172 + (i % 5) * 25} y={y + Math.floor(i / 5) * 25} k={0.2} />);
const SmallPig = () => <g transform="translate(48 -8) scale(.62)"><Pig /></g>;
/** Hình trên thẻ từ, khung 300 × 150: đồng tiền đổi được bao nhiêu. */
const CARDS: Record<MoneyWordId, ReactNode> = {
  penny: <CoinAt id="penny" x={150} y={72} k={1.1} />,
  nickel: <><CoinAt id="nickel" x={74} y={73} k={0.95} /><Eq x={136} />{pennies(5, 75)}</>,
  dime: <><CoinAt id="dime" x={74} y={73} k={0.8} /><Eq x={136} />{pennies(10, 62)}</>,
  quarter: ( // một phần tư của một dollar
    <><CoinAt id="quarter" x={64} y={73} k={1} /><Eq x={136} />
      {[[3, -3], [3, 3], [-3, 3], [-3, -3]].map(([x, y], k) => <path key={k} d="M0 0V-56A56 56 0 0 1 56 0z" transform={`translate(${212 + x} ${75 + y}) rotate(${k * 90})`} fill={k ? '#dfe8f1' : '#ffd32a'} stroke={k ? '#b4c1d1' : '#d9a700'} strokeWidth="3" strokeLinejoin="round" />)}</>
  ),
  dollar: <><CoinAt id="dollar" x={74} y={75} k={0.62} /><Eq x={150} />{[[195, 47], [250, 47], [195, 103], [250, 103]].map(([x, y]) => <CoinAt key={`${x}-${y}`} id="quarter" x={x} y={y} k={0.5} />)}</>,
  save: <><SmallPig /><CoinAt id="dime" x={96} y={14} k={0.36} /><CoinAt id="nickel" x={58} y={42} k={0.42} /></>,
  'piggy-bank': <SmallPig />,
};
export const WordArt = ({ id }: { id: MoneyWordId }) => <svg viewBox="0 0 300 150" aria-hidden="true">{CARDS[id]}</svg>;
