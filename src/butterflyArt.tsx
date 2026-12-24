// Hình của bài "Hello, Butterfly" (tab Tiếng Anh): một con bướm vẽ theo tham số (màu, chấm, sọc, cỡ), bông hoa để so cỡ, kén để nói "new".
// Tự vẽ bằng SVG theo kiểu đồ chơi nhựa của đầu tàu (art.tsx): lớp khối đậm hạ xuống, màu chuyển sáng trên đậm dưới, viền cùng tông, vệt bóng trắng.
import { useId, type ReactNode } from 'react';
import type { ButterflyWordId } from './content';

function useIds() {
  const u = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (name: string) => `${u}-${name}`;
}
/** [sáng, chính, đậm, viền, lớp khối] */
type Pal = [string, string, string, string, string];
const PAL = {
  purple: ['#f3e8ff', '#c084fc', '#9333ea', '#7e22ce', '#6b21a8'],
  red: ['#ffc2bd', '#f87171', '#dc2626', '#b91c1c', '#991b1b'],
  green: ['#d1fadf', '#5fcf78', '#22a04b', '#1a7f3b', '#166534'],
} satisfies Record<string, Pal>;

const WING = 'M57 54C46 30 28 18 16 26C6 34 8 52 20 60C32 66 46 64 57 60zM57 62C44 64 30 70 28 84C28 96 40 100 48 92C54 86 57 76 57 68z';
const MIRROR = 'translate(120 0) scale(-1 1)';
const SPOTS: [number, number, number][] = [[26, 36, 5.5], [40, 47, 4], [17, 47, 3.5], [40, 82, 4.5], [33, 91, 2.8]];
const STRIPES = ['M6 32Q30 30 54 50', 'M8 44Q30 42 54 58', 'M14 56Q34 54 56 62', 'M26 74Q42 70 57 70', 'M28 86Q42 82 57 80'];

/** Bướm, tâm (60, 60) trong khung 120 × 120; `s`: tỉ lệ, (x, y): chỗ đặt tâm. */
function Fly({ pal, pattern, x = 60, y = 60, s = 1 }: { pal: Pal; pattern?: 'spots' | 'stripes'; x?: number; y?: number; s?: number }) {
  const id = useIds();
  const [light, main, dark, edge, depth] = pal;
  const wings = (props: object) => <><path d={WING} {...props} /><path d={WING} transform={MIRROR} {...props} /></>;
  return (
    <g transform={`translate(${x - 60 * s} ${y - 60 * s}) scale(${s})`}>
      <defs>
        <linearGradient id={id('canh')} x2="0" y2="1"><stop stopColor={light} /><stop offset=".45" stopColor={main} /><stop offset="1" stopColor={dark} /></linearGradient>
        <linearGradient id={id('than')}><stop stopColor="#8a7bb5" /><stop offset=".5" stopColor="#5b4b8a" /><stop offset="1" stopColor="#3f3566" /></linearGradient>
        <clipPath id={id('bao')}>{wings({})}</clipPath>
      </defs>
      <g fill={depth} transform="translate(0 4)">{wings({})}</g>
      <g fill={`url(#${id('canh')})`}>{wings({})}</g>
      <g clipPath={`url(#${id('bao')})`}>
        {pattern === 'spots' && <g fill="#1e293b">{SPOTS.map(([cx, cy, r]) => <g key={`${cx}-${cy}`}><circle cx={cx} cy={cy} r={r} /><circle cx={120 - cx} cy={cy} r={r} /></g>)}</g>}
        {pattern === 'stripes' && STRIPES.map((d, k) => (
          <g key={d} fill="none" stroke={k % 2 ? '#fff' : '#1e3a8a'} strokeWidth="4.6" strokeLinecap="round"><path d={d} /><path d={d} transform={MIRROR} /></g>
        ))}
        {!pattern && <g fill="#fff" opacity=".28"><ellipse cx="32" cy="42" rx="11" ry="7" transform="rotate(-28 32 42)" /><ellipse cx="88" cy="42" rx="11" ry="7" transform="rotate(28 88 42)" /></g>}
      </g>
      <g fill="none" stroke={edge} strokeWidth="2.4" strokeLinejoin="round">{wings({})}</g>
      <g fill="#fff" opacity=".55"><ellipse cx="22" cy="33" rx="6" ry="3" transform="rotate(-35 22 33)" /><ellipse cx="98" cy="33" rx="6" ry="3" transform="rotate(35 98 33)" /></g>
      <path d="M56 28Q50 15 42 12M64 28Q70 15 78 12" fill="none" stroke="#3f3566" strokeWidth="2.4" strokeLinecap="round" />
      <g fill="#ffd23f" stroke="#ca8a04" strokeWidth="1.4"><circle cx="42" cy="12" r="3.4" /><circle cx="78" cy="12" r="3.4" /></g>
      <rect x="55" y="42" width="10" height="50" rx="5" fill={`url(#${id('than')})`} stroke="#2e2448" strokeWidth="2" />
      <path d="M56 54h8M56 63h8M56 72h8M56 81h8" stroke="#2e2448" strokeWidth="1.4" opacity=".5" />
      <circle cx="60" cy="35" r="9.5" fill={`url(#${id('than')})`} stroke="#2e2448" strokeWidth="2" />
      <g fill="#1b1230"><circle cx="56.6" cy="34.5" r="2.1" /><circle cx="63.4" cy="34.5" r="2.1" /></g>
      <g fill="#fff"><circle cx="57.3" cy="33.8" r=".8" /><circle cx="64.1" cy="33.8" r=".8" /></g>
      <path d="M57.2 38.8Q60 41.3 62.8 38.8" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
      <g fill="#ff9fbf" opacity=".7"><circle cx="54" cy="38.4" r="1.7" /><circle cx="66" cy="38.4" r="1.7" /></g>
    </g>
  );
}

/** Bông hoa đồ chơi để so cỡ, tâm hoa (60, 52) trong khung 120 × 120. */
function Flower({ x = 60, y = 60, s = 1 }: { x?: number; y?: number; s?: number }) {
  const id = useIds();
  const petals = Array.from({ length: 6 }, (_, k) => { const a = (k * Math.PI) / 3; return [60 + 17 * Math.cos(a), 52 + 17 * Math.sin(a)]; });
  return (
    <g transform={`translate(${x - 60 * s} ${y - 60 * s}) scale(${s})`}>
      <defs>
        <radialGradient id={id('canh')} cx=".4" cy=".3" r=".8"><stop stopColor="#ffe4ee" /><stop offset=".6" stopColor="#ff9fbf" /><stop offset="1" stopColor="#ec6f98" /></radialGradient>
        <radialGradient id={id('nhuy')} cx=".4" cy=".3" r=".8"><stop stopColor="#fff3a0" /><stop offset="1" stopColor="#f5b400" /></radialGradient>
      </defs>
      <path d="M60 66V116" stroke="#35a052" strokeWidth="5" strokeLinecap="round" />
      <path d="M60 96Q44 82 34 92Q44 104 60 98z" fill="#5fcf78" stroke="#35a052" strokeWidth="2" strokeLinejoin="round" />
      <g fill="#d9578a" transform="translate(0 3)">{petals.map(([cx, cy]) => <circle key={cx + cy} cx={cx} cy={cy} r="12.5" />)}</g>
      <g fill={`url(#${id('canh')})`} stroke="#e0628f" strokeWidth="2">{petals.map(([cx, cy]) => <circle key={cx + cy} cx={cx} cy={cy} r="12.5" />)}</g>
      <circle cx="60" cy="55" r="11" fill="#c98a00" />
      <circle cx="60" cy="52" r="11" fill={`url(#${id('nhuy')})`} stroke="#c98a00" strokeWidth="2" />
      <ellipse cx="56" cy="48" rx="4" ry="2.4" fill="#fff" opacity=".6" />
    </g>
  );
}

const Twinkle = ({ x, y, r, fill = '#ffd23f' }: { x: number; y: number; r: number; fill?: string }) => (
  <path d={`M${x} ${y - r}q${r * 0.25} ${r * 0.75} ${r} ${r}q${-r * 0.75} ${r * 0.25} ${-r} ${r}q${-r * 0.25} ${-r * 0.75} ${-r} ${-r}q${r * 0.75} ${-r * 0.25} ${r} ${-r}z`}
    fill={fill} stroke="#f0a400" strokeWidth="1.2" strokeLinejoin="round" />
);

/** Kén vừa nứt trên cành, bướm mới chui ra bay cạnh bên. */
function NewFly() {
  const id = useIds();
  return (
    <>
      <defs><linearGradient id={id('ken')} x2="0" y2="1"><stop stopColor="#f6dca0" /><stop offset=".55" stopColor="#e2b66e" /><stop offset="1" stopColor="#c98f45" /></linearGradient></defs>
      <path d="M4 16Q40 10 64 14" stroke="#8a5a2b" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M34 13V20" stroke="#8a5a2b" strokeWidth="2.4" />
      <path d="M34 20Q20 30 22 52Q24 64 28 70L32 62L36 70L40 62Q46 52 46 40Q46 26 34 20z" fill="#a8743a" transform="translate(0 3)" />
      <path d="M34 20Q20 30 22 52Q24 64 28 70L32 62L36 70L40 62Q46 52 46 40Q46 26 34 20z" fill={`url(#${id('ken')})`} stroke="#a8743a" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M28 34Q34 30 40 34M27 46Q34 42 42 46" stroke="#a8743a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <ellipse cx="28" cy="32" rx="2.4" ry="6" fill="#fff" opacity=".5" />
      <Fly pal={PAL.purple} x={80} y={72} s={0.62} />
      <Twinkle x={56} y={44} r={5} /><Twinkle x={108} y={40} r={6} /><Twinkle x={104} y={104} r={4} fill="#fff" /><Twinkle x={56} y={98} r={4.5} />
    </>
  );
}

// Bướm của big, small, spotted, striped cùng màu tím như bướm chủ đề: mỗi hình chỉ một đặc điểm nổi bật, bé không kéo nhầm vào nhánh "Màu sắc" vì thấy màu.
const SCENES: Record<ButterflyWordId | 'center', () => ReactNode> = {
  center: () => <><Fly pal={PAL.purple} x={60} y={58} s={0.98} /><Twinkle x={14} y={88} r={5} /><Twinkle x={106} y={92} r={6} fill="#fff" /></>,
  big: () => <><Fly pal={PAL.purple} x={54} y={54} s={0.92} /><Flower x={100} y={92} s={0.3} /></>,
  small: () => <><Flower x={56} y={62} s={0.98} /><Fly pal={PAL.purple} x={92} y={22} s={0.3} /></>,
  red: () => <Fly pal={PAL.red} />,
  green: () => <Fly pal={PAL.green} />,
  spotted: () => <Fly pal={PAL.purple} pattern="spots" />,
  striped: () => <Fly pal={PAL.purple} pattern="stripes" />,
  new: () => <NewFly />,
};
export const MapPic = ({ id }: { id: ButterflyWordId | 'center' }) => {
  const Scene = SCENES[id];
  return <svg viewBox="0 0 120 120" aria-hidden="true"><Scene /></svg>;
};
/** Hình trên toa tàu của bài. */
export const ButterflyIcon = () => <span className="bf-icon"><MapPic id="center" /></span>;

/** Biểu tượng nhánh: hai hình tròn to nhỏ, bảng màu, ô chấm và sọc, sao lấp lánh. */
const BRANCH_ICONS: Record<string, ReactNode> = {
  size: <><circle cx="9" cy="13" r="7.5" fill="#ff9f45" stroke="#c2410c" strokeWidth="1.5" /><circle cx="19.5" cy="16.5" r="3.8" fill="#ff9f45" stroke="#c2410c" strokeWidth="1.5" /></>,
  color: (
    <><path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1.2 1.4-2.3-.7-1.2.2-2.4 1.5-2.4H18a3 3 0 0 0 3-3C21 7 17 3 12 3z" fill="#fff3e2" stroke="#b07a46" strokeWidth="1.5" />
      <circle cx="8" cy="9" r="2" fill="#dc2626" /><circle cx="13" cy="7.3" r="2" fill="#22a04b" /><circle cx="17" cy="10.5" r="2" fill="#0e8fd0" /><circle cx="7.5" cy="14" r="2" fill="#f5b400" /></>
  ),
  pattern: (
    <><rect x="3" y="4" width="18" height="16" rx="4" fill="#d6f1ff" stroke="#0b6fa3" strokeWidth="1.5" />
      <g fill="#1e293b"><circle cx="7" cy="9" r="1.5" /><circle cx="7" cy="15" r="1.5" /><circle cx="10.5" cy="12" r="1.5" /></g>
      <path d="M14 5v14M17.5 5v14" stroke="#1e3a8a" strokeWidth="2" /></>
  ),
  new: <><Twinkle x={11} y={12} r={8} /><Twinkle x={19.5} y={5.5} r={3.5} fill="#fff" /></>,
};
export const BranchIcon = ({ id }: { id: string }) => <svg className="bf-branch-icon" viewBox="0 0 24 24" aria-hidden="true">{BRANCH_ICONS[id]}</svg>;
