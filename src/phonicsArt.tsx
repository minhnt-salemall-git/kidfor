// Hình của bài ck · qu (tab Tiếng Anh): vịt, tên lửa, nữ hoàng, chăn ghép vải. Tự vẽ bằng SVG, không lấy từ sách.
// Cùng kiểu đồ chơi nhựa với đầu tàu (art.tsx): màu chuyển sáng ở trên, đậm ở dưới; viền cùng tông, không viền đen;
// hình bao vẽ thêm một lớp màu đậm hạ xuống vài đơn vị làm khối; vệt bóng trắng mờ; mắt nâu đen có chấm sáng, má hồng.
import { useId, type ReactNode } from 'react';
import type { PhonicsWord } from './content';

/** Mỗi hình tự đặt màu chuyển với id riêng: cùng một hình hiện hai chỗ (màn chơi, thẻ từ) vẫn không giẫm id của nhau. */
function useIds() {
  const u = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (name: string) => `${u}-${name}`;
}
const v = (id: string, stops: [string, string][]) => (
  <linearGradient id={id} x2="0" y2="1">{stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>
);
/** Sao lấp lánh bốn cánh, giống ở vương miện toa ba sao. */
const Twinkle = ({ x, y, r, fill = '#ffd23f' }: { x: number; y: number; r: number; fill?: string }) => (
  <path d={`M${x} ${y - r}q${r * 0.25} ${r * 0.75} ${r} ${r}q${-r * 0.75} ${r * 0.25} ${-r} ${r}q${-r * 0.25} ${-r * 0.75} ${-r} ${-r}q${r * 0.75} ${-r * 0.25} ${r} ${-r}z`}
    fill={fill} stroke="#f0a400" strokeWidth="1.2" strokeLinejoin="round" />
);
const Shadow = ({ y = 111, rx = 40 }: { y?: number; rx?: number }) => <ellipse cx="60" cy={y} rx={rx} ry="5" fill="#1e293b" opacity=".12" />;

const DUCK_BODY = 'M20 58Q30 65 42 66Q62 64 80 66Q102 70 100 84Q96 98 70 98H44Q24 96 22 80Q20 70 20 58z';
const WATER = 'M8 94Q18 88 28 94T48 94T68 94T88 94T108 94Q114 97 114 102Q114 110 104 110H16Q6 110 6 102Q6 96 8 94z';
/** Vịt vàng nổi trên nước, mỏ cam bẹt và rộng (theo nghĩa Minh đưa: "a wide, flat beak"). */
function Duck() {
  const id = useIds();
  return (
    <g>
      <defs>
        {v(id('than'), [['0', '#fff3a0'], ['.5', '#ffd93b'], ['1', '#f5b400']])}
        {v(id('mo'), [['0', '#ffb057'], ['.55', '#f97316'], ['1', '#e05c08']])}
        {v(id('nuoc'), [['0', '#a5e6ff'], ['1', '#38bdf8']])}
      </defs>
      <ellipse cx="60" cy="98" rx="50" ry="9" fill="#bfeaff" />
      <g fill="#d99a00" transform="translate(0 5)"><path d={DUCK_BODY} /><circle cx="80" cy="46" r="19" /></g>
      <g stroke="#c98a00" strokeWidth="2.6" strokeLinejoin="round">
        <path d={DUCK_BODY} fill={`url(#${id('than')})`} />
        <path d="M44 76Q58 67 74 76Q70 90 53 90Q42 86 44 76z" fill="#ffc61a" strokeWidth="2.2" />
        <circle cx="80" cy="46" r="19" fill={`url(#${id('than')})`} />
      </g>
      <g stroke="#c2410c" strokeWidth="2.2" strokeLinejoin="round" fill={`url(#${id('mo')})`}>
        <path d="M97 52Q110 52 113 55Q108 61 98 58z" />
        <path d="M95 44Q111 41 116 48Q114 54 97 53z" />
      </g>
      <path d="M100 46.5q6-1 10 0" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".55" fill="none" />
      <circle cx="85" cy="41" r="4.6" fill="#2b1b12" /><circle cx="86.6" cy="39.4" r="1.6" fill="#fff" />
      <circle cx="80" cy="53" r="4" fill="#ff7f7f" opacity=".5" />
      <ellipse cx="73" cy="35" rx="7" ry="3.6" fill="#fff" opacity=".6" transform="rotate(-30 73 35)" />
      <ellipse cx="38" cy="72" rx="8" ry="3" fill="#fff" opacity=".5" transform="rotate(-12 38 72)" />
      <path d={WATER} fill="#0e8fd0" transform="translate(0 4)" />
      <path d={WATER} fill={`url(#${id('nuoc')})`} />
      <path d="M18 100q6-3 12 0M52 101q6-3 12 0M86 100q6-3 12 0" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".75" />
    </g>
  );
}

const ROCKET = 'M60 8Q82 26 82 60V82Q82 90 74 90H46Q38 90 38 82V60Q38 26 60 8z';
/** Tên lửa đồ chơi: thân trắng, mũi và cánh đỏ, cửa sổ tròn viền vàng, lửa cam. */
function Rocket() {
  const id = useIds();
  const red = `url(#${id('do')})`;
  return (
    <g>
      <defs>
        <linearGradient id={id('than')}><stop stopColor="#fff" /><stop offset=".45" stopColor="#f1f5f9" /><stop offset="1" stopColor="#c3cfdc" /></linearGradient>
        <linearGradient id={id('do')}><stop stopColor="#ff7b73" /><stop offset=".55" stopColor="#ef4444" /><stop offset="1" stopColor="#c62828" /></linearGradient>
        <radialGradient id={id('kinh')} cx=".38" cy=".3" r=".8"><stop stopColor="#e0f2fe" /><stop offset=".55" stopColor="#7dd3fc" /><stop offset="1" stopColor="#0ea5e9" /></radialGradient>
        {v(id('vang'), [['0', '#ffe36b'], ['1', '#ffc41f']])}
        {v(id('lua'), [['0', '#fff6b0'], ['.4', '#ffd23f'], ['1', '#f97316']])}
        <clipPath id={id('bao')}><path d={ROCKET} /></clipPath>
      </defs>
      <Twinkle x={20} y={26} r={6} /><Twinkle x={100} y={22} r={4.5} fill="#fff" /><Twinkle x={104} y={70} r={5.5} /><Twinkle x={16} y={78} r={4} fill="#fff" />
      <path d="M48 92Q50 108 60 118Q70 108 72 92z" fill={`url(#${id('lua')})`} />
      <path d="M53.5 92Q55 103 60 110Q65 103 66.5 92z" fill="#fff6b0" />
      <rect x="47" y="86" width="26" height="9" rx="3" fill="#334155" />
      <g fill="#991b1b" transform="translate(0 4)"><path d="M42 66Q28 72 24 92Q24 97 29 95L44 88z" /><path d="M78 66Q92 72 96 92Q96 97 91 95L76 88z" /></g>
      <g fill={red} stroke="#b91c1c" strokeWidth="2.4" strokeLinejoin="round">
        <path d="M42 66Q28 72 24 92Q24 97 29 95L44 88z" /><path d="M78 66Q92 72 96 92Q96 97 91 95L76 88z" />
      </g>
      <path d={ROCKET} fill="#94a3b8" transform="translate(0 4)" />
      <path d={ROCKET} fill={`url(#${id('than')})`} />
      <g clipPath={`url(#${id('bao')})`}>
        <rect x="30" width="60" height="34" fill={red} /><rect x="30" y="80" width="60" height="12" fill={red} />
        <path d="M30 34H90M30 80H90" stroke="#b91c1c" strokeWidth="2.4" />
      </g>
      <path d={ROCKET} fill="none" stroke="#94a3b8" strokeWidth="2.4" strokeLinejoin="round" />
      <ellipse cx="51" cy="24" rx="3" ry="7" fill="#fff" opacity=".5" transform="rotate(28 51 24)" />
      <rect x="43.5" y="40" width="4.5" height="34" rx="2.25" fill="#fff" />
      <circle cx="60" cy="56" r="12" fill={`url(#${id('kinh')})`} stroke={`url(#${id('vang')})`} strokeWidth="4.6" />
      <circle cx="60" cy="56" r="14.3" fill="none" stroke="#ca8a04" strokeWidth="1.2" />
      <path d="M53 52.5a8 8 0 0 1 6-5.5" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <rect x="56" y="74" width="8" height="24" rx="4" fill={red} stroke="#b91c1c" strokeWidth="2.2" />
    </g>
  );
}

const GOWN = 'M60 58Q44 60 40 74Q32 96 26 103Q25 110 34 110H86Q95 110 94 103Q88 96 80 74Q76 60 60 58z';
/** Nữ hoàng kiểu búp bê gỗ đồ chơi: vương miện vàng, áo choàng tím, tay cầm quyền trượng. Không vẽ theo người thật nào. */
function Queen() {
  const id = useIds();
  const gown = `url(#${id('ao')})`, gold = `url(#${id('vang')})`, skin = `url(#${id('da')})`;
  return (
    <g>
      <defs>
        {v(id('ao'), [['0', '#d8c8ff'], ['.5', '#a78bfa'], ['1', '#7c5ad6']])}
        {v(id('vang'), [['0', '#ffe36b'], ['1', '#ffc41f']])}
        {v(id('toc'), [['0', '#a0673a'], ['1', '#6b3f1d']])}
        <radialGradient id={id('da')} cx=".4" cy=".35" r=".8"><stop stopColor="#ffe9d6" /><stop offset="1" stopColor="#f6c39b" /></radialGradient>
        <clipPath id={id('bao')}><path d={GOWN} /></clipPath>
      </defs>
      <Shadow y={113} rx={36} />
      <path d={GOWN} fill="#5b3bb5" transform="translate(0 4)" />
      <path d={GOWN} fill={gown} />
      <g clipPath={`url(#${id('bao')})`}>
        <path d="M54 60H66L74 112H46z" fill="#f3eeff" />
        <rect x="20" y="99" width="80" height="14" fill={gold} /><path d="M20 99H100" stroke="#ca8a04" strokeWidth="2" />
      </g>
      <path d={GOWN} fill="none" stroke="#6d4bc9" strokeWidth="2.6" strokeLinejoin="round" />
      <g fill={gold} stroke="#b36b00" strokeWidth="1.4"><circle cx="60" cy="74" r="2.6" /><circle cx="60" cy="84" r="2.6" /><circle cx="60" cy="94" r="2.6" /></g>
      <path d="M45 78Q41 88 36 97" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" fill="none" opacity=".45" />
      <rect x="82" y="48" width="4" height="54" rx="2" fill={gold} stroke="#b36b00" strokeWidth="1.4" />
      <circle cx="84" cy="46" r="6.5" fill={gold} stroke="#b36b00" strokeWidth="2" /><circle cx="84" cy="46" r="2.6" fill="#f0503c" />
      <g fill={gown} stroke="#6d4bc9" strokeWidth="2.2" strokeLinejoin="round">
        <path d="M46 66Q35 71 33 84Q35 89 40 87Q42 77 50 72z" /><path d="M74 66Q85 71 87 81Q85 87 80 85Q78 77 70 72z" />
      </g>
      <g fill={skin} stroke="#d69a6a" strokeWidth="2"><circle cx="37" cy="87" r="5" /><circle cx="84" cy="83" r="5" /></g>
      <ellipse cx="60" cy="62" rx="14" ry="4.6" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M38 44Q38 20 60 20Q82 20 82 44Q84 58 76 62H44Q36 58 38 44z" fill={`url(#${id('toc')})`} stroke="#5a3416" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="60" cy="42" r="17" fill={skin} stroke="#d69a6a" strokeWidth="2.2" />
      <path d="M43 38Q46 24 60 24Q74 24 77 38Q70 31 60 33Q50 31 43 38z" fill={`url(#${id('toc')})`} stroke="#5a3416" strokeWidth="2" strokeLinejoin="round" />
      <g fill="#2b1b12"><circle cx="53" cy="44" r="3.3" /><circle cx="67" cy="44" r="3.3" /></g>
      <g fill="#fff"><circle cx="54.2" cy="42.8" r="1.2" /><circle cx="68.2" cy="42.8" r="1.2" /></g>
      <path d="M55 51Q60 55.5 65 51" stroke="#9a4a2a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g fill="#ff7f7f" opacity=".5"><circle cx="48.5" cy="50" r="3.4" /><circle cx="71.5" cy="50" r="3.4" /></g>
      <path d="M46 27 44 10l8 7 8-11 8 11 8-7-2 17z" fill={gold} stroke="#b36b00" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="45" y="22" width="30" height="5" rx="2" fill="#f0a400" />
      <circle cx="60" cy="17.5" r="2.6" fill="#f0503c" /><circle cx="51" cy="24.5" r="1.6" fill="#2563c9" /><circle cx="69" cy="24.5" r="1.6" fill="#2563c9" />
      <Twinkle x={24} y={30} r={5} fill="#fff" /><Twinkle x={98} y={24} r={6} />
    </g>
  );
}

const QUILT = 'M16 30H104Q112 30 112 38V92Q99 101 86 95Q73 89 60 95Q47 101 34 95Q21 89 8 92V38Q8 30 16 30z';
const FOLD = 'M10 20Q10 13 17 13H103Q110 13 110 20V35Q110 42 103 42H17Q10 42 10 35z';
const PATCH = [['#ffb347', '#ffe066', '#7cc8f5'], ['#8fdc9c', '#ff9fbf', '#c3a6ff'], ['#ffe066', '#7cc8f5', '#ffb347']];
const W = 104 / 3, H = 22, X0 = 8, Y0 = 38;
/** Chăn ghép từ chín mảnh vải nhiều màu, đường may trắng, mép trên gập ngược lộ lớp lót màu kem, mép dưới rủ mềm. */
function Quilt() {
  const id = useIds();
  const dots = (x: number, y: number) => [[8, 6], [20, 6], [30, 6], [14, 12], [26, 12], [8, 18], [20, 18], [30, 18]].map(([dx, dy]) => <circle key={`${dx}-${dy}`} cx={x + dx} cy={y + dy} r="1.8" />);
  const patches: ReactNode[] = [];
  PATCH.forEach((row, r) => row.forEach((c, k) => {
    const x = X0 + k * W, y = Y0 + r * H;
    patches.push(<rect key={`${r}-${k}`} x={x} y={y} width={W + 0.5} height={H + 0.5} fill={c} />);
    patches.push(<rect key={`p${r}-${k}`} x={x} y={y} width={W} height={H} fill={`url(#${id('phong')})`} />);
    if ((r + k) % 2 === 0) patches.push(<g key={`d${r}-${k}`} fill="#fff" opacity=".65">{dots(x, y)}</g>);
  }));
  return (
    <g>
      <defs>
        <radialGradient id={id('phong')} cx=".4" cy=".3" r=".75"><stop stopColor="#fff" stopOpacity=".65" /><stop offset=".7" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#7c2d12" stopOpacity=".12" /></radialGradient>
        {v(id('lot'), [['0', '#fffaf0'], ['1', '#f3dfbf']])}
        <clipPath id={id('bao')}><path d={QUILT} /></clipPath>
      </defs>
      <Shadow y={106} rx={52} />
      <path d={QUILT} fill="#b23a26" transform="translate(0 5)" />
      <g clipPath={`url(#${id('bao')})`}>
        {patches}
        <rect x="8" y="30" width="104" height={Y0 - 30} fill={PATCH[2][2]} />
        <path d={`M${X0 + W} 30V104M${X0 + 2 * W} 30V104M8 ${Y0 + H}H112M8 ${Y0 + 2 * H}H112`} stroke="#fff" strokeWidth="2" strokeDasharray="4 3" />
      </g>
      <path d={QUILT} fill="none" stroke="#e2553b" strokeWidth="4" strokeLinejoin="round" />
      <path d={FOLD} fill="#c9a26b" transform="translate(0 4)" />
      <path d={FOLD} fill={`url(#${id('lot')})`} stroke="#d9a066" strokeWidth="2.4" />
      <path d="M17 28H103" stroke="#e8b27a" strokeWidth="2" strokeDasharray="4 3" />
      <rect x="20" y="16.5" width="62" height="3" rx="1.5" fill="#fff" />
    </g>
  );
}

const PICS: Record<PhonicsWord['id'], () => ReactNode> = { duck: Duck, rocket: Rocket, queen: Queen, quilt: Quilt };
export const WordPic = ({ id }: { id: PhonicsWord['id'] }) => {
  const Pic = PICS[id];
  return <svg viewBox="0 0 120 120" aria-hidden="true"><Pic /></svg>;
};
/** Hình trên toa tàu của bài: vịt (ck) và nữ hoàng (qu). */
export const PhonicsIcon = () => <span className="ph-icon"><WordPic id="duck" /><WordPic id="queen" /></span>;
