// Hình của các cuốn sách Raz-Kids (tab Tiếng Anh): mỗi trang một hình cho từ chính, mỗi cuốn một bìa. Tự vẽ bằng SVG, không lấy tranh hay ảnh của sách.
// Cùng kiểu đồ chơi nhựa với đầu tàu (art.tsx): hình bao vẽ thêm một lớp đậm hạ xuống làm khối, màu chuyển sáng trên đậm dưới, viền cùng tông,
// vệt bóng trắng mờ; người vẽ kiểu búp bê đồ chơi (mắt nâu đen có chấm sáng, má hồng), không giống người thật nào.
// Sách Spring Weather: mỗi hình nằm trong một ô trời bo góc, vì mây trắng, sương mù không thấy được trên thẻ trắng.
import { useId, type ReactNode } from 'react';
import type { EnBook } from './content';

/** Mỗi hình tự đặt màu chuyển với id riêng: cùng một hình hiện nhiều chỗ (trang sách, khay, sơ đồ) vẫn không giẫm id của nhau. */
function useIds() {
  const u = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (name: string) => `${u}-${name}`;
}
/** [sáng, chính, đậm, viền, lớp khối] */
type Pal = [string, string, string, string, string];
const PAL = {
  green: ['#d1fadf', '#5fcf78', '#22a04b', '#1a7f3b', '#166534'],
  yellow: ['#fff3a0', '#ffd93b', '#f5b400', '#c98a00', '#a87400'],
  red: ['#ffc2bd', '#f87171', '#dc2626', '#b91c1c', '#991b1b'],
  blue: ['#d6f1ff', '#7cc8f5', '#38bdf8', '#0e8fd0', '#0b6fa3'],
  pink: ['#ffe4ee', '#ff9fbf', '#ec6f98', '#d2557f', '#b8436a'],
  orange: ['#ffd2a8', '#ffa654', '#f97316', '#c2410c', '#9a3412'],
  purple: ['#ede4ff', '#c3a6ff', '#a78bfa', '#7c5ad6', '#5b3bb5'],
  navy: ['#a9b8dc', '#5a73b0', '#3b5591', '#2c4377', '#22345e'],
} satisfies Record<string, Pal>;

/** Màu chuyển dọc: sáng ở trên, đậm ở dưới. */
const lin = (id: string, [a, b, c]: readonly string[], x2 = 0) => (
  <linearGradient id={id} x2={x2} y2={1 - x2}><stop stopColor={a} /><stop offset=".45" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>
);
const rad = (id: string, [a, b, c]: readonly string[]) => (
  <radialGradient id={id} cx=".38" cy=".3" r=".8"><stop stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>
);
/** Khối nhựa: lớp đậm hạ xuống `dy`, mặt màu chuyển, viền cùng tông. */
const Block = ({ d, fill, pal, dy = 5, sw = 2.4 }: { d: string; fill: string; pal: Pal; dy?: number; sw?: number }) => (
  <><path d={d} fill={pal[4]} transform={`translate(0 ${dy})`} /><path d={d} fill={fill} stroke={pal[3]} strokeWidth={sw} strokeLinejoin="round" /></>
);
const Shine = ({ x, y, rx, ry, rot = -30, o = 0.55 }: { x: number; y: number; rx: number; ry: number; rot?: number; o?: number }) =>
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={o} transform={`rotate(${rot} ${x} ${y})`} />;
const Shadow = ({ y = 111, rx = 40, x = 60 }: { y?: number; rx?: number; x?: number }) => <ellipse cx={x} cy={y} rx={rx} ry="5" fill="#1e293b" opacity=".12" />;
/** Sao lấp lánh bốn cánh, giống ở vương miện toa ba sao. */
const Twinkle = ({ x, y, r, fill = '#ffd23f' }: { x: number; y: number; r: number; fill?: string }) => (
  <path d={`M${x} ${y - r}q${r * 0.25} ${r * 0.75} ${r} ${r}q${-r * 0.75} ${r * 0.25} ${-r} ${r}q${-r * 0.25} ${-r * 0.75} ${-r} ${-r}q${r * 0.75} ${-r * 0.25} ${r} ${-r}z`}
    fill={fill} stroke="#f0a400" strokeWidth="1.2" strokeLinejoin="round" />
);
const Heart = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 9C-10 2-11-6-6-8C-3-9-1-7 0-5C1-7 3-9 6-8C11-6 10 2 0 9z" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.6" strokeLinejoin="round" />
    <ellipse cx="-4.5" cy="-4.5" rx="2" ry="1.2" fill="#fff" opacity=".6" transform="rotate(-30 -4.5 -4.5)" />
  </g>
);

// ——— Búp bê: Carlos, em gái, mẹ. Đầu vẽ quanh (0, 0), bán kính 19. ———
type Look = { kind: 'boy' | 'girl' | 'mom'; shirt: Pal; band?: string };
const SKIN = ['#fde6d0', '#f0bf95', '#dba173'] as const, SKIN_EDGE = '#c98e63';
const HAIR = ['#6b4430', '#3e2617', '#2a180d'] as const, HAIR_EDGE = '#24140a';

/** Phần tóc nằm sau đầu (tóc dài của mẹ, hai bím tóc của em gái). */
function HairBack({ look, hair }: { look: Look; hair: string }) {
  if (look.kind === 'mom') return <path d="M-22 2Q-24-23 0-23Q24-23 22 2V26Q22 32 16 32H-16Q-22 32-22 26z" fill={hair} stroke={HAIR_EDGE} strokeWidth="2" />;
  if (look.kind === 'girl') return <g fill={hair} stroke={HAIR_EDGE} strokeWidth="2"><circle cx="-22" cy="7" r="8" /><circle cx="22" cy="7" r="8" /></g>;
  return null;
}
function Head({ look, hair, skin }: { look: Look; hair: string; skin: string }) {
  const band = look.band ?? '#ff6fa3';
  return (
    <g>
      <g fill={skin} stroke={SKIN_EDGE} strokeWidth="2"><circle cx="-19" cy="3" r="4" /><circle cx="19" cy="3" r="4" /></g>
      <circle r="19" fill={skin} stroke={SKIN_EDGE} strokeWidth="2.2" />
      {look.kind === 'boy' && <path d="M-20 3Q-23-23 0-23Q23-23 20 3Q18-8 12-11Q4-5-6-10Q-14-7-20 3z" fill={hair} stroke={HAIR_EDGE} strokeWidth="2" strokeLinejoin="round" />}
      {look.kind === 'girl' && <>
        <path d="M-20 3Q-23-23 0-23Q23-23 20 3Q16-12 0-12Q-16-12-20 3z" fill={hair} stroke={HAIR_EDGE} strokeWidth="2" strokeLinejoin="round" />
        <g fill={band}><circle cx="-17" cy="3" r="3" /><circle cx="17" cy="3" r="3" /></g>
        <path d="M-17-8Q0-26 17-8" fill="none" stroke={band} strokeWidth="4.5" strokeLinecap="round" />
      </>}
      {look.kind === 'mom' && <>
        <path d="M-19-1Q-18-19 0-20Q18-19 19-1Q10-12-2-11Q-12-10-19-1z" fill={hair} stroke={HAIR_EDGE} strokeWidth="2" strokeLinejoin="round" />
        <rect x="7" y="-17" width="9" height="4.5" rx="2" fill="#ffd23f" stroke="#c98a00" strokeWidth="1.2" transform="rotate(25 11 -15)" />
      </>}
      <Shine x={-9} y={-15} rx={5} ry={2.4} o={0.35} />
      <g fill="#2b1b12"><circle cx="-7" cy="3" r="3" /><circle cx="7" cy="3" r="3" /></g>
      <g fill="#fff"><circle cx="-6" cy="1.9" r="1.1" /><circle cx="8" cy="1.9" r="1.1" /></g>
      <g fill="#ff7f7f" opacity=".5"><circle cx="-12" cy="9" r="3.4" /><circle cx="12" cy="9" r="3.4" /></g>
      <path d="M-5 9.5Q0 14 5 9.5" stroke="#9a4a2a" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  );
}

const TORSO = { boy: 'M44 66Q44 58 52 58H68Q76 58 76 66V92Q76 96 72 96H48Q44 96 44 92z',
  girl: 'M47 64Q47 58 53 58H67Q73 58 73 64L79 93Q79 97 75 97H45Q41 97 41 93z',
  mom: 'M47 63Q47 56 54 56H66Q73 56 73 63L83 104Q83 108 79 108H41Q37 108 37 104z' };
const ARM = 'M47 62Q38 66 36 80Q36 86 41 85Q44 74 51 70z';
/** Búp bê đứng, chân chạm (x, y). `arms`: false thì không vẽ tay (hình ôm tự vẽ tay ôm). `pack`: đeo ba lô xanh. */
function Doll({ x = 60, y = 112, s = 1, look, arms = true, pack = false }: { x?: number; y?: number; s?: number; look: Look; arms?: boolean; pack?: boolean }) {
  const id = useIds();
  const shirt = `url(#${id('ao')})`, skin = `url(#${id('da')})`, hair = `url(#${id('toc')})`, pants = `url(#${id('quan')})`;
  const [hx, hy] = look.kind === 'mom' ? [60, 36] : [60, 40];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-60 -112)`}>
      <defs>
        {lin(id('ao'), look.shirt)}{rad(id('da'), SKIN)}{lin(id('toc'), HAIR)}{lin(id('quan'), PAL.navy)}{lin(id('balo'), PAL.green)}
      </defs>
      <Shadow y={111} rx={24} />
      <g transform={`translate(${hx} ${hy})`}><HairBack look={look} hair={hair} /></g>
      {pack && <Block d="M42 62Q42 56 48 56H72Q78 56 78 62V88Q78 92 74 92H46Q42 92 42 88z" fill={`url(#${id('balo')})`} pal={PAL.green} dy={3} />}
      {look.kind !== 'mom' && <>
        <g fill={pants} stroke={PAL.navy[3]} strokeWidth="2"><rect x="49" y="88" width="9" height="20" rx="4" /><rect x="62" y="88" width="9" height="20" rx="4" /></g>
        <g fill="#334155"><ellipse cx="53" cy="109" rx="7" ry="4" /><ellipse cx="67" cy="109" rx="7" ry="4" /></g>
      </>}
      <Block d={TORSO[look.kind]} fill={shirt} pal={look.shirt} dy={3} />
      {look.kind === 'boy' && <path d="M52 60V94M60 58V96M68 60V94M45 70H75M45 82H75" stroke="#fff" strokeWidth="2" opacity=".3" />}
      {look.kind === 'girl' && <g fill="#fff" opacity=".8"><circle cx="60" cy="68" r="2" /><circle cx="60" cy="77" r="2" /><circle cx="60" cy="86" r="2" /></g>}
      {pack && <path d="M50 58Q49 72 51 86M70 58Q71 72 69 86" stroke={PAL.green[3]} strokeWidth="4" strokeLinecap="round" fill="none" />}
      {arms && <>
        <g fill={shirt} stroke={look.shirt[3]} strokeWidth="2" strokeLinejoin="round"><path d={ARM} /><path d={ARM} transform="translate(120 0) scale(-1 1)" /></g>
        <g fill={skin} stroke={SKIN_EDGE} strokeWidth="1.8"><circle cx="39" cy="85" r="4.5" /><circle cx="81" cy="85" r="4.5" /></g>
      </>}
      <Shine x={50} y={66} rx={2.4} ry={6} rot={10} o={0.4} />
      <g transform={`translate(${hx} ${hy})`}><Head look={look} hair={hair} skin={skin} /></g>
    </g>
  );
}
const CARLOS: Look = { kind: 'boy', shirt: PAL.red };
const SISTER: Look = { kind: 'girl', shirt: PAL.blue, band: '#ff6fa3' };
const MOM: Look = { kind: 'mom', shirt: PAL.pink };

// ——— Carlos Goes to School ———
const PACK = 'M33 36Q33 22 47 22H73Q87 22 87 36V98Q87 106 79 106H41Q33 106 33 98z';
const POCKET = 'M42 72Q42 66 48 66H72Q78 66 78 72V94Q78 100 72 100H48Q42 100 42 94z';
/** Ba lô xanh lá có quai xách, nắp gập, khoá vàng, túi trước có khoá kéo. */
function Backpack() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('mat'), PAL.green)}{lin(id('nap'), ['#e9fff0', '#8ee6a2', '#4cc06a'])}</defs>
      <Shadow y={110} rx={38} />
      <g fill={PAL.green[3]}><rect x="26" y="40" width="10" height="58" rx="5" /><rect x="84" y="40" width="10" height="58" rx="5" /></g>
      <path d="M50 24V16Q50 9 57 9H63Q70 9 70 16V24" fill="none" stroke={PAL.green[4]} strokeWidth="6" strokeLinecap="round" />
      <Block d={PACK} fill={`url(#${id('mat')})`} pal={PAL.green} />
      <path d="M33 36Q33 22 47 22H73Q87 22 87 36V52Q60 62 33 52z" fill={`url(#${id('nap')})`} stroke={PAL.green[3]} strokeWidth="2.4" strokeLinejoin="round" />
      <rect x="54" y="50" width="12" height="11" rx="3" fill="#ffd23f" stroke="#c98a00" strokeWidth="2" />
      <Block d={POCKET} fill={`url(#${id('nap')})`} pal={PAL.green} dy={3} />
      <path d="M46 75H74" stroke="#c98a00" strokeWidth="2.4" strokeDasharray="3 2" />
      <rect x="66" y="72" width="7" height="9" rx="2" fill="#ffd23f" stroke="#c98a00" strokeWidth="1.6" />
      <Shine x={44} y={32} rx={7} ry={3.2} />
      <rect x="37" y="58" width="4" height="34" rx="2" fill="#fff" opacity=".4" />
    </g>
  );
}

/** Một cây bút chì dựng đứng, đầu chì ở trên, gốc ở (0, 0); thân dài 60. */
function Pencil({ x, y, rot, pal }: { x: number; y: number; rot: number; pal: Pal }) {
  const id = useIds();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <linearGradient id={id('than')}><stop stopColor={pal[0]} /><stop offset=".5" stopColor={pal[1]} /><stop offset="1" stopColor={pal[2]} /></linearGradient>
        <linearGradient id={id('kim')}><stop stopColor="#f8fafc" /><stop offset=".5" stopColor="#cbd5e1" /><stop offset="1" stopColor="#94a3b8" /></linearGradient>
      </defs>
      <path d="M-8-74Q-4-77 0-74Q4-77 8-74L0-96z" fill="#f7d7a8" stroke="#c98a5a" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M-2.8-88L0-96L2.8-88z" fill="#334155" />
      <rect x="-8" y="-74" width="16" height="62" fill={`url(#${id('than')})`} stroke={pal[3]} strokeWidth="2" />
      <path d="M-2.7-73V-12M2.7-73V-12" stroke={pal[3]} strokeWidth="1.2" opacity=".55" />
      <rect x="-8.6" y="-13" width="17.2" height="8" rx="1.5" fill={`url(#${id('kim')})`} stroke="#94a3b8" strokeWidth="1.4" />
      <path d="M-8-5H8V0Q8 5 3 5H-3Q-8 5-8 0z" fill="#ff9fbf" stroke="#d2557f" strokeWidth="1.8" />
      <rect x="-6" y="-70" width="3" height="54" rx="1.5" fill="#fff" opacity=".5" />
    </g>
  );
}
/** Ba cây bút chì xoè ra, đầu chì đen (khác bút sáp màu: sáp màu nằm trong hộp, đầu sáp cùng màu thân). */
const Pencils = () => (
  <g>
    <Shadow y={111} rx={30} />
    <Pencil x={50} y={106} rot={-20} pal={PAL.blue} />
    <Pencil x={70} y={106} rot={20} pal={PAL.red} />
    <Pencil x={60} y={108} rot={0} pal={PAL.yellow} />
  </g>
);

/** Thước kẻ gỗ vàng nằm chéo, có vạch chia và số. */
function Ruler() {
  const id = useIds();
  const ticks = Array.from({ length: 19 }, (_, k) => 15 + k * 5);
  return (
    <g>
      <defs>{lin(id('go'), ['#fff3a0', '#ffd93b', '#f5b400'])}</defs>
      <Shadow y={104} rx={46} />
      <g transform="rotate(-20 60 62)">
        <Block d="M14 48Q10 48 10 52V74Q10 78 14 78H106Q110 78 110 74V52Q110 48 106 48z" fill={`url(#${id('go')})`} pal={PAL.yellow} dy={6} />
        <g stroke="#8a5a00" strokeWidth="1.6" strokeLinecap="round">{ticks.map((x, k) => <path key={x} d={`M${x} 49V${k % 2 ? 55 : 59}`} />)}</g>
        <g fill="#8a5a00" fontFamily="'Baloo 2', system-ui, sans-serif" fontWeight="700" fontSize="8" textAnchor="middle">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <text key={n} x={15 + n * 10} y="70">{n}</text>)}
        </g>
        <rect x="14" y="72" width="92" height="3" rx="1.5" fill="#fff" opacity=".5" />
      </g>
    </g>
  );
}

const RUBBER = 'M26 52Q26 44 34 44H94Q100 44 100 50V84Q100 90 94 90H34Q26 90 26 82z';
/** Cục tẩy hồng, nửa bọc giấy xanh, vài vụn tẩy rơi. */
function Eraser() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('hong'), PAL.pink)}{lin(id('bao'), PAL.blue)}</defs>
      <Shadow y={104} rx={42} />
      <g transform="rotate(-10 60 70)">
        <Block d={RUBBER} fill={`url(#${id('hong')})`} pal={PAL.pink} dy={7} />
        <path d="M64 44H94Q100 44 100 50V84Q100 90 94 90H64z" fill={`url(#${id('bao')})`} stroke={PAL.blue[3]} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M64 90H100V91Q100 97 94 97H64z" fill={PAL.blue[4]} />
        <path d="M70 58H94M70 66H94M70 74H94" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".7" />
        <Shine x={36} y={52} rx={6} ry={2.6} rot={-10} />
      </g>
      <g fill={PAL.pink[1]} stroke={PAL.pink[3]} strokeWidth="1.2"><circle cx="18" cy="100" r="3" /><circle cx="28" cy="106" r="2.2" /><circle cx="12" cy="92" r="1.8" /></g>
    </g>
  );
}

const CRAYON_COLORS: Pal[] = [PAL.red, PAL.blue, PAL.green, PAL.orange];
/** Hộp bút sáp màu: bốn cây sáp nhô lên, đầu sáp cùng màu thân, giấy bọc có sọc. */
function Crayons() {
  const id = useIds();
  const tops = [24, 16, 20, 28];
  return (
    <g>
      <defs>{lin(id('hop'), PAL.yellow)}{CRAYON_COLORS.map((p, k) => <linearGradient key={k} id={id(`sap${k}`)}><stop stopColor={p[0]} /><stop offset=".5" stopColor={p[1]} /><stop offset="1" stopColor={p[2]} /></linearGradient>)}</defs>
      <Shadow y={110} rx={38} />
      {CRAYON_COLORS.map((p, k) => {
        const x = 36 + k * 16, t = tops[k];
        return (
          <g key={k}>
            <path d={`M${x - 5} ${t + 14}L${x - 2} ${t + 2}Q${x} ${t - 2} ${x + 2} ${t + 2}L${x + 5} ${t + 14}z`} fill={p[2]} stroke={p[3]} strokeWidth="1.8" strokeLinejoin="round" />
            <rect x={x - 6} y={t + 13} width="12" height="60" rx="2" fill={`url(#${id(`sap${k}`)})`} stroke={p[3]} strokeWidth="1.8" />
            <path d={`M${x - 6} ${t + 22}H${x + 6}M${x - 6} ${t + 26}H${x + 6}`} stroke={p[3]} strokeWidth="1.6" />
            <rect x={x - 4} y={t + 15} width="2.4" height="50" rx="1.2" fill="#fff" opacity=".45" />
          </g>
        );
      })}
      <Block d="M26 56Q40 50 60 56Q80 62 94 56V100Q94 106 88 106H32Q26 106 26 100z" fill={`url(#${id('hop')})`} pal={PAL.yellow} />
      <path d="M26 92H94" stroke={PAL.green[3]} strokeWidth="6" />
      <path d="M26 92H94" stroke={PAL.green[1]} strokeWidth="3.4" />
      <Twinkle x={60} y={75} r={9} fill="#fff" />
      <Shine x={36} y={64} rx={6} ry={2.6} rot={-15} />
    </g>
  );
}

const TORSO_KNIT = 'M36 32Q48 40 60 40Q72 40 84 32L90 38V98Q90 104 84 104H36Q30 104 30 98V38z';
const SLEEVE = 'M36 32L22 39Q14 43 13 53L10 84Q10 90 16 90H24Q28 90 28 86L31 56z';
/** Áo len xanh lá trải phẳng: cổ, gấu và cổ tay đan sọc, một hàng hoa văn chữ chi trước ngực. */
function Sweater() {
  const id = useIds();
  const len = `url(#${id('len')})`;
  return (
    <g>
      <defs>{lin(id('len'), PAL.green)}</defs>
      <Shadow y={110} rx={46} />
      <g fill={PAL.green[4]} transform="translate(0 5)"><path d={SLEEVE} /><path d={SLEEVE} transform="translate(120 0) scale(-1 1)" /><path d={TORSO_KNIT} /></g>
      <g fill={len} stroke={PAL.green[3]} strokeWidth="2.4" strokeLinejoin="round">
        <path d={SLEEVE} /><path d={SLEEVE} transform="translate(120 0) scale(-1 1)" /><path d={TORSO_KNIT} />
      </g>
      <g stroke={PAL.green[3]} strokeWidth="1.6" opacity=".6">
        <path d="M30 94H90M11 80H27M93 80H109" />
        {[34, 40, 46, 52, 58, 64, 70, 76, 82, 88].map((x) => <path key={x} d={`M${x} 95V103`} />)}
        {[13, 18, 23, 97, 102, 107].map((x) => <path key={x} d={`M${x} 81V89`} />)}
      </g>
      <path d="M44 35Q60 48 76 35" fill="none" stroke={PAL.green[3]} strokeWidth="5" strokeLinecap="round" />
      <path d="M36 62l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" opacity=".75" />
      <path d="M36 72l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6" fill="none" stroke="#ffd23f" strokeWidth="2.6" strokeLinejoin="round" />
      <Shine x={22} y={50} rx={2.6} ry={8} rot={15} o={0.45} />
    </g>
  );
}

const Sister = () => <Doll look={SISTER} />;

const BOX = 'M24 54Q24 48 30 48H90Q96 48 96 54V98Q96 104 90 104H30Q24 104 24 98z';
/** Bữa trưa: hộp cơm cam có quai, bánh mì kẹp và quả táo xanh để trước hộp. */
function Lunch() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('hop'), PAL.orange)}{lin(id('banh'), ['#fff1d0', '#f6cf8a', '#e0a855'])}{rad(id('tao'), ['#d9fbe3', '#5fcf78', '#22a04b'])}</defs>
      <Shadow y={111} rx={46} />
      <path d="M46 48V38Q46 31 53 31H67Q74 31 74 38V48" fill="none" stroke={PAL.orange[4]} strokeWidth="6" strokeLinecap="round" />
      <Block d={BOX} fill={`url(#${id('hop')})`} pal={PAL.orange} />
      <path d="M24 64H96" stroke={PAL.orange[3]} strokeWidth="2.4" />
      <rect x="54" y="59" width="12" height="10" rx="3" fill="#ffd23f" stroke="#c98a00" strokeWidth="1.8" />
      <Shine x={34} y={55} rx={6} ry={2.6} rot={-10} />
      <g transform="translate(0 4)">
        <path d="M14 104L36 72Q40 68 44 72L56 104z" fill="#c98a3a" transform="translate(0 3)" />
        <path d="M14 104L36 72Q40 68 44 72L56 104z" fill={`url(#${id('banh')})`} stroke="#b7791f" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M19 97Q24 93 28 97T37 97T46 97T54 97" fill="none" stroke="#35a052" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M22 90H50" stroke="#f87171" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g transform="translate(88 92)">
        <circle r="13" fill="#166534" transform="translate(0 3)" />
        <circle r="13" fill={`url(#${id('tao')})`} stroke={PAL.green[3]} strokeWidth="2.2" />
        <path d="M0-12Q1-18 4-20" stroke="#7c4a1e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M2-16Q10-20 12-13Q5-11 2-16z" fill={PAL.green[1]} stroke={PAL.green[3]} strokeWidth="1.4" />
        <Shine x={-5} y={-5} rx={3.6} ry={2} />
      </g>
    </g>
  );
}

/** Cái ôm: mẹ ôm Carlos, hai trái tim bay trên đầu. */
function Hug() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('ao-me'), PAL.pink)}{lin(id('ao-con'), PAL.red)}{rad(id('da'), SKIN)}</defs>
      <Doll x={74} y={112} s={0.98} look={MOM} arms={false} />
      <Doll x={44} y={112} s={0.86} look={CARLOS} arms={false} />
      {/* Tay mẹ vòng qua lưng Carlos, tay Carlos vòng qua mẹ. */}
      <path d="M50 76Q62 72 72 78Q74 84 68 84Q60 80 50 83z" fill={`url(#${id('ao-con')})`} stroke={PAL.red[3]} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="70" cy="82" r="4" fill={`url(#${id('da')})`} stroke={SKIN_EDGE} strokeWidth="1.8" />
      <path d="M66 65Q48 57 32 66Q29 71 34 72Q48 64 64 71z" fill={`url(#${id('ao-me')})`} stroke={PAL.pink[3]} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="32" cy="69" r="4.4" fill={`url(#${id('da')})`} stroke={SKIN_EDGE} strokeWidth="1.8" />
      <Heart x={58} y={14} s={1.1} /><Heart x={92} y={22} s={0.8} /><Heart x={24} y={26} s={0.7} />
    </g>
  );
}

const WIN = ['M42 64L51 49Q53 46 57 46H68V64z', 'M73 46H82Q87 46 89 50L96 64H73z'];
const CAR = 'M10 80Q10 68 22 66L36 64L47 46Q51 40 59 40H82Q90 40 94 48L102 64Q112 66 112 78V86Q112 92 106 92H16Q10 92 10 86z';
/** Một cái đầu nhỏ ló qua cửa kính xe. */
const Peek = ({ x, y, look }: { x: number; y: number; look: Look }) => {
  const id = useIds();
  return (
    <g transform={`translate(${x} ${y}) scale(.42)`}>
      <defs>{rad(id('da'), SKIN)}{lin(id('toc'), HAIR)}</defs>
      <HairBack look={look} hair={`url(#${id('toc')})`} /><Head look={look} hair={`url(#${id('toc')})`} skin={`url(#${id('da')})`} />
    </g>
  );
};
/** Chuyến xe: mẹ lái xe đỏ chở Carlos tới trường. */
function Ride() {
  const id = useIds();
  const wheel = (x: number) => (
    <g key={x}>
      <circle cx={x} cy="92" r="12" fill="#1f2937" /><circle cx={x} cy="91" r="12" fill={`url(#${id('lop')})`} stroke="#111827" strokeWidth="2" />
      <circle cx={x} cy="91" r="5" fill={`url(#${id('mam')})`} stroke="#94a3b8" strokeWidth="1.6" />
    </g>
  );
  return (
    <g>
      <defs>
        {lin(id('xe'), PAL.red)}{rad(id('lop'), ['#64748b', '#334155', '#1e293b'])}{rad(id('mam'), ['#fff', '#e2e8f0', '#94a3b8'])}
        {lin(id('kinh'), ['#e0f7ff', '#aee6fb', '#7dd3fc'])}
        <clipPath id={id('cua')}><path d={WIN[0]} /><path d={WIN[1]} /></clipPath>
      </defs>
      <rect x="4" y="100" width="112" height="9" rx="4.5" fill="#94a3b8" />
      <path d="M14 104.5H30M46 104.5H62M78 104.5H94" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <Block d={CAR} fill={`url(#${id('xe')})`} pal={PAL.red} />
      <g fill={`url(#${id('kinh')})`}><path d={WIN[0]} /><path d={WIN[1]} /></g>
      <g clipPath={`url(#${id('cua')})`}><Peek x={58} y={60} look={CARLOS} /><Peek x={84} y={59} look={MOM} /></g>
      <g fill="none" stroke={PAL.red[3]} strokeWidth="2" strokeLinejoin="round"><path d={WIN[0]} /><path d={WIN[1]} /></g>
      <path d="M42 64H96" stroke={PAL.red[3]} strokeWidth="2.4" />
      <path d="M71 46V90" stroke={PAL.red[3]} strokeWidth="2" opacity=".6" />
      <rect x="76" y="70" width="9" height="3.6" rx="1.8" fill={PAL.red[4]} />
      <circle cx="108" cy="74" r="4" fill="#fff6b0" stroke="#c98a00" strokeWidth="1.6" />
      <rect x="9" y="72" width="7" height="6" rx="2" fill="#fb923c" stroke={PAL.red[3]} strokeWidth="1.4" />
      {wheel(32)}{wheel(90)}
      <Shine x={30} y={70} rx={8} ry={2.6} rot={-8} />
    </g>
  );
}

/** Bìa "Carlos Goes to School": trường học mái đỏ có chuông, Carlos đeo ba lô đứng trước cửa. */
function CarlosCover() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('tuong'), PAL.yellow)}{lin(id('mai'), PAL.red)}{lin(id('kinh'), ['#e0f7ff', '#aee6fb', '#7dd3fc'])}{lin(id('cua'), PAL.blue)}</defs>
      <Shadow y={110} rx={52} />
      <Block d="M42 48H108Q110 48 110 50V104Q110 106 108 106H42Q40 106 40 104V50Q40 48 42 48z" fill={`url(#${id('tuong')})`} pal={PAL.yellow} />
      <Block d="M34 52L72 22Q75 20 78 22L116 52Q117 55 114 55H36Q33 55 34 52z" fill={`url(#${id('mai')})`} pal={PAL.red} dy={4} />
      <circle cx="75" cy="40" r="7" fill="#fff" stroke={PAL.red[3]} strokeWidth="2" />
      <path d="M75 36V40H78" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <g fill={`url(#${id('kinh')})`} stroke={PAL.yellow[3]} strokeWidth="2"><rect x="48" y="62" width="16" height="14" rx="3" /><rect x="88" y="62" width="16" height="14" rx="3" /></g>
      <path d="M56 62V76M96 62V76" stroke={PAL.yellow[3]} strokeWidth="1.6" />
      <path d="M66 106V84Q66 78 72 78H78Q84 78 84 84V106z" fill={`url(#${id('cua')})`} stroke={PAL.blue[3]} strokeWidth="2.2" />
      <circle cx="79" cy="93" r="1.8" fill="#ffd23f" />
      <Shine x={48} y={54} rx={5} ry={2} rot={0} />
      <Doll x={30} y={112} s={0.72} look={CARLOS} pack />
    </g>
  );
}

// ——— Spring Weather: mỗi hình trong một ô trời bo góc. ———
const TILE = 'M16 10H104Q112 10 112 18V98Q112 106 104 106H16Q8 106 8 98V18Q8 10 16 10z';
function Sky({ top, bottom, edge, children }: { top: string; bottom: string; edge: string; children: ReactNode }) {
  const id = useIds();
  return (
    <g>
      <defs>
        <linearGradient id={id('troi')} x2="0" y2="1"><stop stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
        <clipPath id={id('o')}><path d={TILE} /></clipPath>
      </defs>
      <path d={TILE} fill={edge} transform="translate(0 6)" />
      <path d={TILE} fill={`url(#${id('troi')})`} />
      <g clipPath={`url(#${id('o')})`}>{children}</g>
      <path d={TILE} fill="none" stroke={edge} strokeWidth="2.8" />
      <path d="M18 16H44" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".55" />
    </g>
  );
}
const CLOUD = 'M-26 10Q-35 10-35 1Q-35-8-25-9Q-23-21-9-20Q-1-29 11-25Q23-25 24-13Q35-12 35-1Q35 10 24 10z';
/** Đám mây đồ chơi, tâm (x, y). */
function Cloud({ x, y, s = 1, pal = ['#ffffff', '#f4f8fc', '#d6e2ef'], edge = '#a9c0d8', depth = '#b8cbe0' }: { x: number; y: number; s?: number; pal?: readonly string[]; edge?: string; depth?: string }) {
  const id = useIds();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>{lin(id('may'), pal)}</defs>
      <path d={CLOUD} fill={depth} transform="translate(0 4)" />
      <path d={CLOUD} fill={`url(#${id('may')})`} stroke={edge} strokeWidth={2.4 / s} strokeLinejoin="round" />
      <Shine x={-14} y={-10} rx={6} ry={2.6} rot={-20} o={0.8} />
    </g>
  );
}
const HILL = 'M-4 86Q30 66 62 80Q90 70 124 84V120H-4z';

/** Sương mù: dải sương trắng dày phủ ngang đồi và cây. */
const Fog = () => (
  <Sky top="#eef1f8" bottom="#c9d1e4" edge="#8e9bbb">
    <path d={HILL} fill="#7fb48a" /><path d="M-4 96Q40 84 124 98V120H-4z" fill="#6aa377" />
    <rect x="76" y="56" width="6" height="22" rx="3" fill="#8a6a50" /><circle cx="79" cy="52" r="14" fill="#6fae7d" /><circle cx="70" cy="58" r="9" fill="#6fae7d" />
    <g fill="#fff">
      <rect x="-10" y="40" width="84" height="14" rx="7" opacity=".85" />
      <rect x="34" y="60" width="96" height="16" rx="8" opacity=".9" />
      <rect x="-10" y="80" width="90" height="15" rx="7.5" opacity=".88" />
      <rect x="56" y="94" width="70" height="12" rx="6" opacity=".8" />
    </g>
    <g fill="#dfe5f1"><rect x="-6" y="52" width="76" height="3" rx="1.5" /><rect x="38" y="74" width="88" height="3" rx="1.5" /><rect x="-6" y="93" width="82" height="3" rx="1.5" /></g>
  </Sky>
);
/** Mây: ba đám mây trắng trên trời xanh. */
const Clouds = () => (
  <Sky top="#c7ecff" bottom="#5cc3f5" edge="#0e8fd0">
    <Cloud x={34} y={36} s={0.62} /><Cloud x={84} y={34} s={0.66} /><Cloud x={58} y={74} s={1.25} />
  </Sky>
);
const BOLT = 'M66 50L50 78H61L52 102L80 68H67L76 50z';
/** Cơn bão: mây đen trên trời tối, hai tia chớp vàng, mưa xiên. */
function Storm() {
  const id = useIds();
  return (
    <Sky top="#4b5878" bottom="#27314d" edge="#1e2740">
      <defs>{lin(id('chop'), ['#fff6b0', '#ffd23f', '#f5b400'])}</defs>
      <path d="M22 66l-6 12M38 70l-6 12M92 72l-6 12M100 54l-6 12M30 90l-6 12M86 92l-6 12" stroke="#cbd5e1" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
      <path d={BOLT} fill="#a87400" transform="translate(0 4)" />
      <path d={BOLT} fill={`url(#${id('chop')})`} stroke="#c98a00" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M34 52L26 66H32L28 78L42 60H35L40 52z" fill={`url(#${id('chop')})`} stroke="#c98a00" strokeWidth="1.8" strokeLinejoin="round" />
      <Cloud x={60} y={40} s={1.25} pal={['#a8b3c9', '#7c8aa6', '#5d6a86']} edge="#3f4a64" depth="#2f3850" />
    </Sky>
  );
}
const DROP = 'M0-7Q5 0 5 3A5 5 0 0 1-5 3Q-5 0 0-7z';
const DROPS: [number, number][] = [[26, 60], [44, 74], [62, 58], [80, 72], [98, 60], [34, 88], [70, 90], [52, 98], [92, 90]];
/** Mưa: mây xám, giọt mưa xanh rơi xuống vũng nước. */
function Rain() {
  const id = useIds();
  return (
    <Sky top="#dde7f3" bottom="#a9bdd6" edge="#6f87a8">
      <defs>{lin(id('giot'), ['#e0f4ff', '#5cc3f5', '#0e8fd0'])}</defs>
      <ellipse cx="60" cy="106" rx="46" ry="10" fill="#7cc8f5" opacity=".8" />
      <path d="M36 104q6-3 12 0M66 106q6-3 12 0" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".8" />
      {DROPS.map(([x, y]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><path d={DROP} fill={`url(#${id('giot')})`} stroke="#0b6fa3" strokeWidth="1.4" /><ellipse cx="-1.6" cy="1" rx="1.2" ry="2" fill="#fff" opacity=".7" /></g>)}
      <Cloud x={60} y={38} s={1.2} pal={['#ffffff', '#e3eaf3', '#bccbdc']} edge="#8ea4bf" depth="#93a8c2" />
    </Sky>
  );
}
/** Gió: luồng gió trắng uốn xoắn, diều đỏ bay, lá xanh bay theo. */
function Wind() {
  const id = useIds();
  const gust = ['M10 44H58Q72 44 72 32Q72 22 62 22Q55 22 55 29', 'M8 66H86Q100 66 100 77Q100 86 91 86Q85 86 85 80', 'M14 90H52'];
  return (
    <Sky top="#e6f6ff" bottom="#93d3f5" edge="#3aa6dd">
      <defs>{lin(id('dieu'), PAL.red)}{lin(id('la'), PAL.green)}</defs>
      <g fill="none" strokeLinecap="round" strokeWidth="5">
        <g stroke="#7cc0e6" transform="translate(0 3)">{gust.map((d) => <path key={d} d={d} />)}</g>
        <g stroke="#fff">{gust.map((d) => <path key={d} d={d} />)}</g>
      </g>
      <path d="M92 40Q80 52 84 62Q76 70 80 80" fill="none" stroke="#475569" strokeWidth="1.6" />
      <g fill="#ffd23f" stroke="#c98a00" strokeWidth="1.2"><path d="M84 60l-5-2 1 5zM86 64l5-1-3 4zM80 78l-5-1 2 4zM82 82l5 0-3 4z" /></g>
      <path d="M92 14L106 28L92 42L78 28z" fill="#991b1b" transform="translate(0 3)" />
      <path d="M92 14L106 28L92 42L78 28z" fill={`url(#${id('dieu')})`} stroke={PAL.red[3]} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M92 14V42M78 28H106" stroke="#ffd23f" strokeWidth="2" />
      {[[30, 30, -30], [46, 102, 20]].map(([x, y, r]) => (
        <path key={x} d="M0 0Q8-8 16 0Q8 8 0 0z" fill={`url(#${id('la')})`} stroke={PAL.green[3]} strokeWidth="1.6" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
    </Sky>
  );
}
/** Mặt trời: mặt trời vàng có mặt cười, tia nắng tròn đầu. */
function Sun() {
  const id = useIds();
  const rays = Array.from({ length: 12 }, (_, k) => (k * 30 * Math.PI) / 180);
  return (
    <Sky top="#fff8db" bottom="#ffd59e" edge="#e0a040">
      <defs>{rad(id('nang'), ['#fff6b0', '#ffd23f', '#f5a300'])}</defs>
      <g strokeLinecap="round" strokeWidth="7">
        {rays.map((a) => <path key={a} d={`M${60 + 34 * Math.cos(a)} ${60 + 34 * Math.sin(a)}L${60 + 44 * Math.cos(a)} ${60 + 44 * Math.sin(a)}`} stroke="#f59e0b" />)}
        {rays.map((a) => <path key={`s${a}`} d={`M${60 + 34 * Math.cos(a)} ${60 + 34 * Math.sin(a)}L${60 + 44 * Math.cos(a)} ${60 + 44 * Math.sin(a)}`} stroke="#ffd23f" strokeWidth="4" />)}
      </g>
      <circle cx="60" cy="64" r="27" fill="#d98a00" />
      <circle cx="60" cy="60" r="27" fill={`url(#${id('nang')})`} stroke="#d99400" strokeWidth="2.4" />
      <g fill="#2b1b12"><circle cx="51" cy="57" r="3.4" /><circle cx="69" cy="57" r="3.4" /></g>
      <g fill="#fff"><circle cx="52.2" cy="55.8" r="1.2" /><circle cx="70.2" cy="55.8" r="1.2" /></g>
      <g fill="#ff7f7f" opacity=".55"><circle cx="45" cy="65" r="4" /><circle cx="75" cy="65" r="4" /></g>
      <path d="M53 66Q60 73 67 66" stroke="#9a4a2a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <Shine x={48} y={44} rx={7} ry={3.4} />
      <Twinkle x={20} y={22} r={5} fill="#fff" /><Twinkle x={100} y={96} r={5} fill="#fff" />
    </Sky>
  );
}
/** Một bông hoa: cuống, lá, cánh tròn quanh nhuỵ vàng. Gốc cuống ở (x, y). */
function Bloom({ x, y, h, pal, petals = 6, r = 9 }: { x: number; y: number; h: number; pal: Pal; petals?: number; r?: number }) {
  const id = useIds();
  const cy = y - h, ring = Array.from({ length: petals }, (_, k) => { const a = (k * 2 * Math.PI) / petals - Math.PI / 2; return [x + r * 1.15 * Math.cos(a), cy + r * 1.15 * Math.sin(a)]; });
  return (
    <g>
      <defs>{rad(id('canh'), pal)}{rad(id('nhuy'), ['#fff6b0', '#ffd23f', '#f5a300'])}</defs>
      <path d={`M${x} ${cy + r}V${y}`} stroke="#35a052" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${x} ${y - 10}Q${x - 14} ${y - 22} ${x - 18} ${y - 12}Q${x - 10} ${y - 4} ${x} ${y - 8}z`} fill="#5fcf78" stroke="#35a052" strokeWidth="1.6" strokeLinejoin="round" />
      <g fill={pal[4]} transform="translate(0 2.5)">{ring.map(([px, py], k) => <circle key={k} cx={px} cy={py} r={r} />)}</g>
      <g fill={`url(#${id('canh')})`} stroke={pal[3]} strokeWidth="1.8">{ring.map(([px, py], k) => <circle key={k} cx={px} cy={py} r={r} />)}</g>
      <circle cx={x} cy={cy} r={r * 0.85} fill={`url(#${id('nhuy')})`} stroke="#c98a00" strokeWidth="1.8" />
      <Shine x={x - r * 0.3} y={cy - r * 0.35} rx={r * 0.32} ry={r * 0.18} />
    </g>
  );
}
/** Hoa: ba bông hoa hồng, vàng, tím mọc trên cỏ. */
const Flowers = () => (
  <Sky top="#e6f7ff" bottom="#bfe6fb" edge="#5fb3df">
    <path d="M-4 90Q60 74 124 90V120H-4z" fill="#5fcf78" /><path d="M-4 100Q60 90 124 100V120H-4z" fill="#35a052" />
    <Bloom x={30} y={104} h={44} pal={PAL.pink} />
    <Bloom x={90} y={104} h={48} pal={PAL.purple} />
    <Bloom x={60} y={108} h={62} pal={PAL.yellow} petals={7} r={10.5} />
  </Sky>
);
const RAINBOW = ['#ef4444', '#fb923c', '#ffd23f', '#5fcf78', '#38bdf8', '#a78bfa'];
/** Mùa xuân: cầu vồng, cây nở hoa hồng, cỏ non có hoa nhỏ. */
function Spring() {
  const id = useIds();
  return (
    <Sky top="#e9f8ff" bottom="#c8eefc" edge="#5fb3df">
      <defs>{rad(id('tan'), ['#ffe4ee', '#ffb3cd', '#f17aa3'])}</defs>
      <g fill="none" strokeWidth="5">{RAINBOW.map((c, k) => <path key={c} d={`M${4 + k * 5} 92A${56 - k * 5} ${56 - k * 5} 0 0 1 ${116 - k * 5} 92`} stroke={c} />)}</g>
      <path d="M-4 88Q60 76 124 90V120H-4z" fill="#5fcf78" /><path d="M-4 100Q60 92 124 102V120H-4z" fill="#35a052" />
      <path d="M58 98V64M58 76L46 66M58 72L70 62" stroke="#8a5a3a" strokeWidth="6" strokeLinecap="round" />
      <g fill="#d9578a" transform="translate(0 3)"><circle cx="58" cy="50" r="18" /><circle cx="42" cy="58" r="12" /><circle cx="74" cy="58" r="12" /></g>
      <g fill={`url(#${id('tan')})`} stroke="#e0628f" strokeWidth="2"><circle cx="42" cy="58" r="12" /><circle cx="74" cy="58" r="12" /><circle cx="58" cy="50" r="18" /></g>
      <g fill="#fff">{[[50, 44], [64, 40], [60, 56], [44, 60], [72, 58], [54, 52]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" />)}</g>
      <Shine x={50} y={40} rx={6} ry={2.6} />
      <g>{[[22, 100], [96, 102], [84, 96]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}V${y - 8}`} stroke="#1a7f3b" strokeWidth="2" /><circle cx={x} cy={y - 10} r="3.4" fill="#ffd23f" stroke="#c98a00" strokeWidth="1.2" /></g>)}</g>
    </Sky>
  );
}
/** Bìa "Spring Weather": mặt trời ló sau mây đang mưa, cầu vồng, hoa trên cỏ. */
function SpringCover() {
  const id = useIds();
  return (
    <Sky top="#e6f6ff" bottom="#b9e4fb" edge="#3aa6dd">
      <defs>{rad(id('nang'), ['#fff6b0', '#ffd23f', '#f5a300'])}{lin(id('giot'), ['#e0f4ff', '#5cc3f5', '#0e8fd0'])}</defs>
      <g fill="none" strokeWidth="4.4">{RAINBOW.map((c, k) => <path key={c} d={`M${10 + k * 4.4} 96A${50 - k * 4.4} ${50 - k * 4.4} 0 0 1 ${110 - k * 4.4} 96`} stroke={c} />)}</g>
      <g stroke="#f59e0b" strokeWidth="4.4" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((d) => { const a = (d * Math.PI) / 180; return <path key={d} d={`M${38 + 21 * Math.cos(a)} ${36 + 21 * Math.sin(a)}L${38 + 28 * Math.cos(a)} ${36 + 28 * Math.sin(a)}`} />; })}</g>
      <circle cx="38" cy="36" r="16" fill={`url(#${id('nang')})`} stroke="#d99400" strokeWidth="2.2" />
      <Shine x={32} y={28} rx={4.4} ry={2.2} />
      {[[70, 66], [82, 74], [94, 64]].map(([x, y]) => <path key={x} d={DROP} fill={`url(#${id('giot')})`} stroke="#0b6fa3" strokeWidth="1.4" transform={`translate(${x} ${y}) scale(.9)`} />)}
      <Cloud x={82} y={42} s={0.9} />
      <path d="M-4 96Q60 84 124 96V120H-4z" fill="#5fcf78" /><path d="M-4 104Q60 98 124 106V120H-4z" fill="#35a052" />
      <Bloom x={24} y={106} h={16} pal={PAL.pink} r={5.4} /><Bloom x={98} y={106} h={14} pal={PAL.yellow} r={5} />
    </Sky>
  );
}

// ——— He Runs: xe, nơi chốn; bìa là cậu bé chạy về nhà. ———
const GLASS = ['#e0f7ff', '#aee6fb', '#7dd3fc'] as const;
const TYRE = ['#64748b', '#334155', '#1e293b'] as const, RIM = ['#fff', '#e2e8f0', '#94a3b8'] as const;
/** Bánh xe cao su, tâm (x, y). */
function Wheel({ x, y, r = 12 }: { x: number; y: number; r?: number }) {
  const id = useIds();
  return (
    <g>
      <defs>{rad(id('lop'), TYRE)}{rad(id('mam'), RIM)}</defs>
      <circle cx={x} cy={y + 1} r={r} fill="#1f2937" />
      <circle cx={x} cy={y} r={r} fill={`url(#${id('lop')})`} stroke="#111827" strokeWidth="2" />
      <circle cx={x} cy={y} r={r * 0.42} fill={`url(#${id('mam')})`} stroke="#94a3b8" strokeWidth="1.6" />
    </g>
  );
}
const Road = () => (
  <><rect x="4" y="100" width="112" height="9" rx="4.5" fill="#94a3b8" />
    <path d="M14 104.5H30M46 104.5H62M78 104.5H94" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></>
);

const BUS = 'M8 40Q8 32 16 32H94Q103 32 106 40L112 62V86Q112 92 106 92H14Q8 92 8 86z';
/** Xe buýt: xe buýt trường học vàng, một hàng cửa kính, sọc đen dọc thân. */
function Bus() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('xe'), PAL.yellow)}{lin(id('kinh'), GLASS)}</defs>
      <Road />
      <Block d={BUS} fill={`url(#${id('xe')})`} pal={PAL.yellow} />
      <g fill={`url(#${id('kinh')})`} stroke={PAL.yellow[3]} strokeWidth="2">
        {[16, 35, 54, 73].map((x) => <rect key={x} x={x} y="40" width="15" height="18" rx="3" />)}
        <path d="M93 40H99Q102 40 103 43L108 58H93z" strokeLinejoin="round" />
      </g>
      <path d="M10 67H110M10 75H110" stroke="#334155" strokeWidth="2.6" />
      <rect x="9" y="80" width="6" height="7" rx="2" fill="#ef4444" stroke={PAL.yellow[3]} strokeWidth="1.4" />
      <circle cx="108" cy="82" r="3.6" fill="#fff6b0" stroke="#c98a00" strokeWidth="1.6" />
      <Wheel x={30} y={91} /><Wheel x={90} y={91} />
      <Shine x={34} y={36} rx={12} ry={2.2} rot={-3} />
    </g>
  );
}

const ENGINE = 'M36 46Q36 38 44 38H82Q97 38 105 50Q112 59 112 69V82Q112 87 107 87H41Q36 87 36 82z';
const COACH = 'M4 46Q4 38 12 38H31V87H9Q4 87 4 82z';
/** Tàu hoả: đầu tàu mũi tròn màu tím có cần lấy điện, kéo theo một toa, chạy trên đường ray. */
function Train() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('tau'), PAL.purple)}{lin(id('kinh'), GLASS)}</defs>
      <g fill="#b07a4a">{[6, 20, 34, 48, 62, 76, 90, 104].map((x) => <rect key={x} x={x} y="96" width="9" height="11" rx="2" />)}</g>
      <path d="M2 99H118" stroke="#64748b" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M56 39L65 27L74 39M59 27H71" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="29" y="58" width="9" height="16" rx="2" fill="#475569" />
      <Block d={COACH} fill={`url(#${id('tau')})`} pal={PAL.purple} />
      <Block d={ENGINE} fill={`url(#${id('tau')})`} pal={PAL.purple} />
      <g fill={`url(#${id('kinh')})`} stroke={PAL.purple[3]} strokeWidth="2">
        {[9, 21, 44, 61].map((x) => <rect key={x} x={x} y="46" width={x < 30 ? 8 : 12} height="14" rx="3" />)}
        <path d="M84 46H90Q97 46 101 53L105 61H84z" strokeLinejoin="round" />
      </g>
      <path d="M5 71H30M37 71H112" stroke="#ffd23f" strokeWidth="4.4" />
      <circle cx="107" cy="78" r="3.4" fill="#fff6b0" stroke="#c98a00" strokeWidth="1.6" />
      <g fill="#334155"><rect x="6" y="86" width="25" height="5" rx="2.5" /><rect x="40" y="86" width="68" height="5" rx="2.5" /></g>
      {[12, 25, 46, 59, 88, 101].map((x) => <Wheel key={x} x={x} y={92} r={6} />)}
      <Shine x={56} y={42} rx={10} ry={2} rot={-2} />
    </g>
  );
}

const HULL = 'M12 76H108L96 94Q93 98 88 98H32Q27 98 24 94z';
const SAIL = 'M64 20Q86 44 100 70H64z', JIB = 'M56 30V70H26Q44 52 56 30z';
const SAIL_PAL = ['#ffffff', '#f4f8fc', '#d6e2ef'] as const;
/** Thuyền: thuyền buồm thân đỏ, hai cánh buồm trắng có sọc xanh, sóng nước xanh. */
function Boat() {
  const id = useIds();
  return (
    <g>
      <defs>
        {lin(id('than'), PAL.red)}{lin(id('buom'), SAIL_PAL)}{lin(id('nuoc'), ['#bdeeff', '#5cc3f5', '#1d9fe0'])}
        <clipPath id={id('cat')}><path d={SAIL} /></clipPath>
      </defs>
      <rect x="58" y="16" width="4" height="62" rx="2" fill="#b07a4a" stroke="#8a5a30" strokeWidth="1.4" />
      <path d="M62 15L76 19L62 24z" fill="#ffd23f" stroke="#c98a00" strokeWidth="1.4" strokeLinejoin="round" />
      <path d={SAIL} fill={`url(#${id('buom')})`} />
      <g clipPath={`url(#${id('cat')})`}><rect x="60" y="44" width="44" height="9" fill={PAL.blue[1]} /></g>
      <path d={SAIL} fill="none" stroke="#a9c0d8" strokeWidth="2.2" strokeLinejoin="round" />
      <path d={JIB} fill={`url(#${id('buom')})`} stroke="#a9c0d8" strokeWidth="2.2" strokeLinejoin="round" />
      <Block d={HULL} fill={`url(#${id('than')})`} pal={PAL.red} dy={4} />
      <path d="M17 82H103" stroke="#fff" strokeWidth="3" opacity=".85" />
      <path d="M6 96Q12 91 22 96T46 96T70 96T94 96T114 96V108Q114 113 109 113H11Q6 113 6 108z" fill={`url(#${id('nuoc')})`} stroke="#0e8fd0" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 104Q20 101 26 104M62 106Q68 103 74 106M92 103Q98 100 104 103" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".7" />
      <Shine x={30} y={80} rx={8} ry={2} rot={0} />
    </g>
  );
}

const PLANE_PAL: Pal = ['#ffffff', '#eef3f8', '#cfd9e6', '#8aa0bb', '#9fb2c9'];
const FUSELAGE = 'M12 62Q12 52 24 51H90Q106 51 113 60Q114 62 113 64Q106 73 90 73H24Q12 72 12 62z';
/** Máy bay: máy bay chở khách trắng, cánh và đuôi xanh, một hàng cửa sổ tròn. */
function Plane() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('than'), PLANE_PAL)}{lin(id('canh'), PAL.blue)}{lin(id('kinh'), GLASS)}</defs>
      <Cloud x={30} y={96} s={0.42} /><Cloud x={96} y={28} s={0.36} />
      <path d="M62 54L76 38Q78 36 81 36H86Q89 36 88 39L78 54z" fill={PAL.blue[2]} stroke={PAL.blue[3]} strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 56L11 30Q11 26 15 26H22Q25 26 27 29L42 52z" fill={`url(#${id('canh')})`} stroke={PAL.blue[3]} strokeWidth="2.2" strokeLinejoin="round" />
      <Block d={FUSELAGE} fill={`url(#${id('than')})`} pal={PLANE_PAL} dy={4} />
      <path d="M15 66H109" stroke={PAL.blue[2]} strokeWidth="3" />
      <g fill={`url(#${id('kinh')})`} stroke="#5b7ea6" strokeWidth="1.4">{[32, 41, 50, 59, 68, 77, 86].map((x) => <circle key={x} cx={x} cy="59" r="2.8" />)}</g>
      <path d="M97 55Q105 55 110 60H97z" fill={`url(#${id('kinh')})`} stroke="#5b7ea6" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M14 64H30L23 75Q22 77 19 77H15Q13 77 13 75z" fill={`url(#${id('canh')})`} stroke={PAL.blue[3]} strokeWidth="2" strokeLinejoin="round" />
      <path d="M52 66H76L58 95Q56 98 52 98H46Q43 98 44 95z" fill={`url(#${id('canh')})`} stroke={PAL.blue[3]} strokeWidth="2.2" strokeLinejoin="round" />
      <Shine x={44} y={54} rx={12} ry={1.8} rot={0} o={0.8} />
    </g>
  );
}

/** Trường học: nhà rộng tường vàng mái đỏ, đồng hồ trên mái, cột cờ, bậc thềm trước cửa. */
function School() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('tuong'), PAL.yellow)}{lin(id('mai'), PAL.red)}{lin(id('kinh'), GLASS)}{lin(id('cua'), PAL.blue)}{lin(id('co'), PAL.green)}</defs>
      <Shadow y={110} rx={54} x={64} />
      <rect x="10" y="14" width="3.4" height="94" rx="1.7" fill="#94a3b8" stroke="#64748b" strokeWidth="1.2" />
      <path d="M13 16H34L29 23L34 30H13z" fill={`url(#${id('co')})`} stroke={PAL.green[3]} strokeWidth="1.6" strokeLinejoin="round" />
      <Block d="M30 56H108Q110 56 110 58V104Q110 106 108 106H30Q28 106 28 104V58Q28 56 30 56z" fill={`url(#${id('tuong')})`} pal={PAL.yellow} />
      <Block d="M22 58L66 28Q69 26 72 28L116 58Q117 61 114 61H24Q21 61 22 58z" fill={`url(#${id('mai')})`} pal={PAL.red} dy={4} />
      <circle cx="69" cy="47" r="7" fill="#fff" stroke={PAL.red[3]} strokeWidth="2" />
      <path d="M69 43V47H72" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <g fill={`url(#${id('kinh')})`} stroke={PAL.yellow[3]} strokeWidth="2">
        {[[34, 70], [34, 88], [90, 70], [90, 88]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="14" height="11" rx="2.6" />)}
      </g>
      <path d="M58 104V86Q58 80 64 80H74Q80 80 80 86V104z" fill={`url(#${id('cua')})`} stroke={PAL.blue[3]} strokeWidth="2.2" />
      <path d="M69 81V104" stroke={PAL.blue[3]} strokeWidth="1.8" />
      <rect x="53" y="103" width="32" height="5" rx="2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.4" />
      <Shine x={38} y={60} rx={5} ry={1.8} rot={0} />
    </g>
  );
}

/** Cửa hàng: mái hiên sọc đỏ trắng, biển hiệu vàng, tủ kính bày sách, cửa ra vào. */
function Store() {
  const id = useIds();
  const w = 92 / 6;
  return (
    <g>
      <defs>{lin(id('tuong'), PAL.blue)}{lin(id('bien'), PAL.yellow)}{lin(id('kinh'), GLASS)}{lin(id('cua'), PAL.orange)}</defs>
      <Shadow y={110} rx={48} />
      <Block d="M20 44H100V102Q100 106 96 106H24Q20 106 20 102z" fill={`url(#${id('tuong')})`} pal={PAL.blue} />
      <Block d="M28 18Q28 14 32 14H88Q92 14 92 18V32Q92 36 88 36H32Q28 36 28 32z" fill={`url(#${id('bien')})`} pal={PAL.yellow} dy={3} />
      <Twinkle x={60} y={25} r={7} fill="#ff6fa3" />
      <g strokeLinejoin="round">
        {Array.from({ length: 6 }, (_, k) => {
          const a = 14 + k * w, b = a + w;
          return <path key={k} d={`M${a} 40H${b}V52Q${a + w / 2} 60 ${a} 52z`} fill={k % 2 ? '#fff' : '#f87171'} stroke={PAL.red[3]} strokeWidth="2" />;
        })}
      </g>
      <rect x="25" y="62" width="40" height="36" rx="3" fill={`url(#${id('kinh')})`} stroke={PAL.blue[3]} strokeWidth="2" />
      <path d="M27 80H63" stroke="#b07a4a" strokeWidth="2.4" />
      {[['#ef4444', 30, 12], ['#ffd23f', 36, 14], ['#5fcf78', 42, 11], ['#a78bfa', 48, 13], ['#fb923c', 54, 12]].map(([c, x, h]) => (
        <rect key={x} x={x} y={80 - (h as number)} width="5" height={h} rx="1" fill={c as string} stroke="#475569" strokeWidth="1" />
      ))}
      {[['#38bdf8', 32, 10], ['#ff6fa3', 38, 12], ['#ffd23f', 44, 9], ['#5fcf78', 50, 11]].map(([c, x, h]) => (
        <rect key={x} x={x} y={96 - (h as number)} width="5" height={h} rx="1" fill={c as string} stroke="#475569" strokeWidth="1" />
      ))}
      <path d="M72 106V66Q72 62 76 62H90Q94 62 94 66V106z" fill={`url(#${id('cua')})`} stroke={PAL.orange[3]} strokeWidth="2.2" />
      <rect x="77" y="68" width="12" height="14" rx="2" fill={`url(#${id('kinh')})`} stroke={PAL.orange[3]} strokeWidth="1.6" />
      <circle cx="90" cy="88" r="1.9" fill="#ffd23f" stroke="#c98a00" strokeWidth="1" />
      <Shine x={34} y={18} rx={4} ry={1.6} rot={0} />
    </g>
  );
}

const DECK_PAL: Pal = ['#ffffff', '#eef2f6', '#d5dde7', '#94a3b8', '#a8b5c6'];
/** Bể bơi: bể nước xanh viền gạch trắng, thang inox, phao bơi đỏ trắng. */
function Pool() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('thanh'), DECK_PAL)}{lin(id('nuoc'), ['#bdeeff', '#5cc3f5', '#1d9fe0'])}</defs>
      <Block d="M12 38Q12 28 22 28H98Q108 28 108 38V94Q108 104 98 104H22Q12 104 12 94z" fill={`url(#${id('thanh')})`} pal={DECK_PAL} />
      <path d="M21 42Q21 37 26 37H94Q99 37 99 42V90Q99 95 94 95H26Q21 95 21 90z" fill={`url(#${id('nuoc')})`} stroke="#0e8fd0" strokeWidth="2" />
      <path d="M21 52H99M21 70H99" stroke="#fff" strokeWidth="1.4" strokeDasharray="4 4" opacity=".5" />
      <path d="M30 60q6-4 12 0t12 0M62 84q6-4 12 0t12 0M68 50q5-3 10 0" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".75" />
      <g transform="translate(46 78)">
        <circle r="11" fill="none" stroke="#b91c1c" strokeWidth="10.6" opacity=".35" transform="translate(0 2)" />
        <circle r="11" fill="none" stroke="#ef4444" strokeWidth="8" />
        <circle r="11" fill="none" stroke="#fff" strokeWidth="8" strokeDasharray="8.64 8.64" />
        <circle r="15" fill="none" stroke="#b91c1c" strokeWidth="1.4" /><circle r="7" fill="none" stroke="#b91c1c" strokeWidth="1.4" />
        <Shine x={-6} y={-8} rx={3} ry={1.4} o={0.8} />
      </g>
      <g fill="none" strokeLinecap="round">
        {[78, 90].map((x) => <path key={x} d={`M${x} 46V26Q${x} 20 ${x - 5} 20`} stroke="#64748b" strokeWidth="4.6" />)}
        {[78, 90].map((x) => <path key={`s${x}`} d={`M${x} 46V26Q${x} 20 ${x - 5} 20`} stroke="#e2e8f0" strokeWidth="2.4" />)}
      </g>
      <path d="M78 41H90" stroke="#94a3b8" strokeWidth="2" opacity=".8" />
      <Shine x={28} y={32} rx={8} ry={1.6} rot={0} o={0.9} />
    </g>
  );
}

const CREAM: Pal = ['#fffaf0', '#fdebc8', '#f5d49a', '#c99a52', '#b0854a'];
/** Nhà: ngôi nhà nhỏ tường kem mái cam, ống khói có khói, cửa xanh lá, bụi cây hai bên. */
function Home() {
  const id = useIds();
  return (
    <g>
      <defs>{lin(id('tuong'), CREAM)}{lin(id('mai'), PAL.orange)}{lin(id('kinh'), GLASS)}{lin(id('cua'), PAL.green)}{lin(id('ong'), PAL.red)}{rad(id('bui'), PAL.green)}</defs>
      <Shadow y={110} rx={50} />
      <g fill="#fff" stroke="#cbd5e1" strokeWidth="1.6"><circle cx="88" cy="18" r="5" /><circle cx="95" cy="10" r="4" /></g>
      <Block d="M80 26Q80 24 82 24H92Q94 24 94 26V50H80z" fill={`url(#${id('ong')})`} pal={PAL.red} dy={3} />
      <Block d="M30 58H90V102Q90 106 86 106H34Q30 106 30 102z" fill={`url(#${id('tuong')})`} pal={CREAM} />
      <Block d="M18 60L57 27Q60 24 63 27L102 60Q104 63 100 63H20Q16 63 18 60z" fill={`url(#${id('mai')})`} pal={PAL.orange} dy={4} />
      <circle cx="60" cy="47" r="6" fill={`url(#${id('kinh')})`} stroke={PAL.orange[3]} strokeWidth="2" />
      <g fill={`url(#${id('kinh')})`} stroke={CREAM[3]} strokeWidth="2"><rect x="36" y="72" width="13" height="13" rx="2.6" /><rect x="71" y="72" width="13" height="13" rx="2.6" /></g>
      <path d="M42.5 72V85M36 78.5H49M77.5 72V85M71 78.5H84" stroke={CREAM[3]} strokeWidth="1.6" />
      <path d="M52 106V84Q52 78 58 78H62Q68 78 68 84V106z" fill={`url(#${id('cua')})`} stroke={PAL.green[3]} strokeWidth="2.2" />
      <circle cx="64" cy="94" r="1.9" fill="#ffd23f" stroke="#c98a00" strokeWidth="1" />
      <g fill={`url(#${id('bui')})`} stroke={PAL.green[3]} strokeWidth="2"><circle cx="22" cy="100" r="9" /><circle cx="98" cy="100" r="9" /></g>
      <Shine x={36} y={62} rx={5} ry={1.8} rot={0} />
    </g>
  );
}

const RUNNER: Look = { kind: 'boy', shirt: PAL.green };
/** Cậu bé búp bê đang chạy: chân dang, tay vung, đeo ba lô đỏ. Chân chạm (x, y). */
function Runner({ x, y, s }: { x: number; y: number; s: number }) {
  const id = useIds();
  const shirt = `url(#${id('ao')})`, skin = `url(#${id('da')})`, hair = `url(#${id('toc')})`, pants = `url(#${id('quan')})`;
  const leg = (cx: number, a: number) => (
    <g transform={`rotate(${a} ${cx} 88)`}>
      <rect x={cx - 4.5} y="86" width="9" height="20" rx="4" fill={pants} stroke={PAL.navy[3]} strokeWidth="2" />
      <ellipse cx={cx + (a > 0 ? -2 : 2)} cy="107" rx="7" ry="4" fill="#334155" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-60 -112)`}>
      <defs>{lin(id('ao'), RUNNER.shirt)}{rad(id('da'), SKIN)}{lin(id('toc'), HAIR)}{lin(id('quan'), PAL.navy)}{lin(id('balo'), PAL.red)}</defs>
      <Shadow y={111} rx={26} />
      <g>
        {leg(53, 26)}{leg(67, -18)}
        <g transform="rotate(6 60 90)">
          <Block d="M42 62Q42 56 48 56H72Q78 56 78 62V86Q78 90 74 90H46Q42 90 42 86z" fill={`url(#${id('balo')})`} pal={PAL.red} dy={3} />
          <Block d={TORSO.boy} fill={shirt} pal={RUNNER.shirt} dy={3} />
          <path d="M50 58Q49 72 51 86M70 58Q71 72 69 86" stroke={PAL.red[3]} strokeWidth="4" strokeLinecap="round" fill="none" />
          <g transform="rotate(48 48 62)">
            <path d={ARM} fill={shirt} stroke={RUNNER.shirt[3]} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="39" cy="85" r="4.5" fill={skin} stroke={SKIN_EDGE} strokeWidth="1.8" />
          </g>
          <g transform="rotate(-30 72 62)">
            <path d={ARM} transform="translate(120 0) scale(-1 1)" fill={shirt} stroke={RUNNER.shirt[3]} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="81" cy="85" r="4.5" fill={skin} stroke={SKIN_EDGE} strokeWidth="1.8" />
          </g>
          <Shine x={50} y={66} rx={2.4} ry={6} rot={10} o={0.4} />
          <g transform="translate(60 40)"><Head look={RUNNER} hair={hair} skin={skin} /></g>
        </g>
      </g>
    </g>
  );
}
/** Bìa "He Runs": cậu bé chạy trên đường cong về ngôi nhà nhỏ, vệt gió phía sau. */
function HeRunsCover() {
  return (
    <g>
      <ellipse cx="60" cy="104" rx="58" ry="14" fill="#a7e8b4" />
      <path d="M8 116Q34 100 60 96Q88 92 92 66" fill="none" stroke="#e7c98f" strokeWidth="15" strokeLinecap="round" />
      <path d="M8 116Q34 100 60 96Q88 92 92 66" fill="none" stroke="#fbe7bf" strokeWidth="10" strokeLinecap="round" />
      <g transform="translate(62 10) scale(.5)"><Home /></g>
      <path d="M8 50H18M4 60H16M8 70H16" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
      <Runner x={46} y={110} s={0.7} />
    </g>
  );
}

const PICS: Record<string, () => ReactNode> = {
  backpack: Backpack, pencils: Pencils, ruler: Ruler, eraser: Eraser, crayons: Crayons,
  sweater: Sweater, sister: Sister, lunch: Lunch, hug: Hug, ride: Ride,
  fog: Fog, clouds: Clouds, storm: Storm, rain: Rain, wind: Wind, sun: Sun, flowers: Flowers, spring: Spring,
  bus: Bus, train: Train, boat: Boat, plane: Plane, school: School, store: Store, pool: Pool, home: Home,
};
const COVERS: Record<string, () => ReactNode> = { carlos: CarlosCover, spring: SpringCover, 'he-runs': HeRunsCover };
/** Có hình cho từ chính này không (test kiểm mọi trang sách đều có hình). */
export const hasBookPic = (key: string) => key in PICS;
export const hasBookCover = (book: string) => book in COVERS;

/** Hình của từ chính một trang sách. */
export const BookPic = ({ id }: { id: string }) => {
  const Pic = PICS[id];
  return <svg viewBox="0 0 120 120" aria-hidden="true">{Pic && <Pic />}</svg>;
};
/** Bìa sách: ở trang đầu khi đọc, giữa sơ đồ, và trên toa tàu. */
export const BookCover = ({ book }: { book: EnBook }) => {
  const Pic = COVERS[book.id];
  return <svg viewBox="0 0 120 120" aria-hidden="true">{Pic && <Pic />}</svg>;
};
