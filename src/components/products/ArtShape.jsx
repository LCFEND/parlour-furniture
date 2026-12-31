/** Original vector drawings, one per product type, tinted with each product's own colours. */
const DARK = 'rgba(30,15,40,.16)';
const LIGHT = 'rgba(255,255,255,.22)';
const METAL = '#3b3842';

const Legs = ({ xs, y, h, fill, w = 9 }) =>
  xs.map((x) => <rect key={x} x={x} y={y} width={w} height={h} rx="2" fill={fill} />);

const SHAPES = {
  Sofa: ({ c, w, v }) => (
    <>
      <Legs xs={[78, 313]} y={250} h={30} fill={w} />
      <rect x="66" y="128" width="268" height="100" rx={v === 1 ? 34 : 14} fill={c} />
      <rect x="66" y="128" width="268" height="100" rx={v === 1 ? 34 : 14} fill={DARK} />
      {(v === 2 ? [86, 202] : [86, 163, 240]).map((x) => (
        <g key={x}>
          <rect x={x} y="140" width={v === 2 ? 112 : 74} height="66" rx="12" fill={c} />
          <rect x={x} y="196" width={v === 2 ? 112 : 74} height="32" rx="8" fill={c} />
          <rect x={x} y="196" width={v === 2 ? 112 : 74} height="8" rx="4" fill={LIGHT} />
        </g>
      ))}
      <rect x="46" y="164" width="42" height="90" rx={v === 1 ? 20 : 10} fill={c} />
      <rect x="312" y="164" width="42" height="90" rx={v === 1 ? 20 : 10} fill={c} />
      <rect x="86" y="226" width="228" height="28" fill={c} />
      <rect x="86" y="226" width="228" height="28" fill={DARK} />
    </>
  ),
  Armchair: ({ c, w, v }) => (
    <>
      <Legs xs={[134, 257]} y={246} h={34} fill={w} />
      <rect x="126" y="92" width="148" height="140" rx={v === 0 ? 20 : 52} fill={c} />
      <rect x="126" y="92" width="148" height="140" rx={v === 0 ? 20 : 52} fill={DARK} />
      <rect x="148" y="110" width="104" height="92" rx="22" fill={c} />
      <rect x="144" y="196" width="112" height="34" rx="12" fill={c} />
      <rect x="144" y="196" width="112" height="9" rx="4" fill={LIGHT} />
      <rect x="108" y="164" width="40" height="88" rx="16" fill={c} />
      <rect x="252" y="164" width="40" height="88" rx="16" fill={c} />
      <rect x="146" y="228" width="108" height="24" fill={c} />
    </>
  ),
  'Dining Chair': ({ c, w, v }) => (
    <>
      <path d="M148 80 L158 280 M252 80 L242 280" stroke={w} strokeWidth="10" strokeLinecap="round" />
      {v === 2
        ? [108, 134, 160].map((y) => <rect key={y} x="154" y={y} width="92" height="13" rx="5" fill={w} />)
        : <rect x="150" y="84" width="100" height="70" rx={v ? 32 : 10} fill={c} />}
      <rect x="138" y="182" width="124" height="24" rx="10" fill={c} />
      <rect x="138" y="200" width="124" height="10" rx="3" fill={w} />
      <path d="M144 208 L134 280 M256 208 L266 280" stroke={w} strokeWidth="10" strokeLinecap="round" />
    </>
  ),
  'Office Chair': ({ c, v }) => (
    <>
      <rect x="154" y="62" width="92" height="110" rx={v ? 34 : 14} fill={c} />
      <rect x="166" y="74" width="68" height="40" rx="12" fill={LIGHT} />
      <rect x="194" y="168" width="12" height="28" fill={METAL} />
      <rect x="138" y="188" width="124" height="26" rx="12" fill={c} />
      <path d="M134 196 V150 H156 M266 196 V150 H244" stroke={METAL} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M200 214 V256 M200 252 L144 270 M200 252 L256 270 M200 252 V270" stroke={METAL} strokeWidth="9" strokeLinecap="round" />
      {[144, 200, 256].map((x) => <circle key={x} cx={x} cy="273" r="7" fill={METAL} />)}
    </>
  ),
  'Bar Stool': ({ c, w, v }) => (
    <>
      {v === 1 && <rect x="152" y="82" width="96" height="44" rx="16" fill={c} />}
      {v === 1 && <path d="M164 122 V150 M236 122 V150" stroke={w} strokeWidth="8" />}
      <rect x="146" y="138" width="108" height="24" rx="12" fill={c} />
      <path d="M164 160 L144 280 M236 160 L256 280" stroke={w} strokeWidth="10" strokeLinecap="round" />
      <path d="M152 236 H248" stroke={w} strokeWidth="8" />
    </>
  ),
  'Coffee Table': ({ c, w, v }) => (
    <>
      <path d="M118 206 L104 280 M282 206 L296 280" stroke={w} strokeWidth="11" strokeLinecap="round" />
      <rect x="78" y="192" width="244" height="18" rx={v === 1 ? 9 : 3} fill={w} />
      <rect x="78" y="192" width="244" height="6" rx="3" fill={LIGHT} />
      {v !== 0 && <rect x="112" y="242" width="176" height="9" rx="3" fill={w} />}
      <rect x="146" y="180" width="70" height="12" rx="2" fill={c} />
      <path d="M244 192 V172 H264 V192 Z" fill={c} />
      <path d="M254 172 Q242 150 250 138 M254 172 Q266 152 262 142" stroke="#4f7358" strokeWidth="4" fill="none" />
    </>
  ),
  'Dining Table': ({ c, w, v }) => (
    <>
      {v === 2
        ? <path d="M96 164 L132 280 M132 164 L96 280 M268 164 L304 280 M304 164 L268 280" stroke={w} strokeWidth="11" />
        : <Legs xs={[76, 312]} y={160} h={120} w={13} fill={w} />}
      <rect x="48" y="146" width="304" height="20" rx={v === 1 ? 10 : 3} fill={w} />
      <rect x="48" y="146" width="304" height="7" rx="3" fill={LIGHT} />
      <rect x="164" y="146" width="72" height="34" fill={c} />
      <path d="M182 146 Q176 116 190 112 H210 Q224 116 218 146 Z" fill={c} />
    </>
  ),
  Desk: ({ c, w, v }) => (
    <>
      <Legs xs={v === 1 ? [78] : [78, 310]} y={164} h={116} w={12} fill={w} />
      <rect x="60" y="150" width="280" height="17" rx="3" fill={w} />
      <rect x="60" y="150" width="280" height="6" rx="3" fill={LIGHT} />
      <rect x="236" y="167" width="86" height={v === 1 ? 113 : 40} fill={c} />
      <circle cx="279" cy="187" r="4" fill={METAL} />
      {v === 1 && <><path d="M236 206 H322 M236 242 H322" stroke={DARK} strokeWidth="3" /><circle cx="279" cy="224" r="4" fill={METAL} /></>}
      <rect x="112" y="92" width="92" height="48" rx="4" fill={METAL} />
      <rect x="104" y="140" width="108" height="10" rx="3" fill="#8b9096" />
    </>
  ),
  'Bedside Table': ({ c, w, v }) => (
    <>
      <Legs xs={[144, 246]} y={248} h={32} fill={w} />
      <rect x="132" y="160" width="136" height="92" rx={v === 1 ? 16 : 4} fill={w} />
      <rect x="144" y="174" width="112" height={v === 2 ? 28 : 64} rx="4" fill={c} />
      {v === 2 && <rect x="144" y="208" width="112" height="32" fill={DARK} />}
      <circle cx="200" cy="188" r="5" fill={METAL} />
      <path d="M176 128 L186 100 H214 L224 128 Z" fill="#f7e6bd" />
      <path d="M200 128 V160 M184 159 H216" stroke={METAL} strokeWidth="6" />
    </>
  ),
  Bed: ({ c, w, v }) => (
    <>
      <Legs xs={[66, 324]} y={246} h={34} fill={w} />
      <rect x="56" y="96" width="288" height="134" rx={v === 1 ? 46 : 12} fill={c} />
      {v !== 1 && <path d="M128 100 V200 M200 100 V200 M272 100 V200" stroke={DARK} strokeWidth="3" />}
      <rect x="66" y="188" width="268" height="44" rx="12" fill="#fbfaf7" />
      <rect x="84" y="160" width="104" height="42" rx="16" fill="#fff" />
      <rect x="212" y="160" width="104" height="42" rx="16" fill="#fff" />
      <rect x="60" y="206" width="280" height="46" rx="10" fill={c} />
      <rect x="60" y="206" width="280" height="12" rx="6" fill={LIGHT} />
    </>
  ),
  Wardrobe: ({ c, w, v }) => (
    <>
      <Legs xs={[124, 267]} y={262} h={18} fill={w} />
      <rect x="112" y="34" width="176" height="232" rx={v === 1 ? 16 : 4} fill={w} />
      <rect x="122" y="46" width="75" height={v === 2 ? 152 : 208} rx="3" fill={c} />
      <rect x="203" y="46" width="75" height={v === 2 ? 152 : 208} rx="3" fill={c} />
      {v === 2 && <rect x="122" y="206" width="156" height="48" rx="3" fill={c} />}
      <path d="M190 136 V164 M210 136 V164" stroke={METAL} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  Bookcase: ({ c, w, v }) => (
    <>
      <rect x="130" y="34" width="140" height="246" rx="4" fill={w} />
      {[46, 104, 162, 220].map((y, row) => (
        <g key={y}>
          <rect x="140" y={y} width="120" height="50" fill="rgba(30,15,40,.38)" />
          {[0, 1, 2, 3].map((n) => (
            <rect key={n} x={((row + v) % 2 ? 192 : 146) + n * 14} y={y + 8 + ((n + row) % 3) * 4} width="11" height={42 - ((n + row) % 3) * 4} fill={n % 2 ? c : '#e6dcc6'} />
          ))}
        </g>
      ))}
    </>
  ),
  Sideboard: ({ c, w, v }) => (
    <>
      <Legs xs={[78, 313]} y={238} h={42} fill={w} />
      <rect x="56" y="156" width="288" height="86" rx={v === 1 ? 14 : 4} fill={w} />
      {[66, 156, 246].map((x) => <rect key={x} x={x} y="168" width="88" height="62" rx="3" fill={v === 2 && x === 156 ? w : c} />)}
      {[144, 200, 256].map((x) => <circle key={x} cx={x} cy="198" r="4" fill={METAL} />)}
      <path d="M96 156 Q88 128 98 118 H112 Q122 128 114 156 Z" fill="#fbfaf7" />
    </>
  ),
  'Floor Lamp': ({ c, w, v }) => (
    <>
      <path d="M150 116 L120 280 H280 L250 116 Z" fill="#ffe9ae" opacity=".35" />
      {v === 2
        ? <path d="M200 116 L160 278 M200 116 L240 278 M200 116 V270" stroke={w} strokeWidth="7" strokeLinecap="round" />
        : <><path d="M200 112 V274" stroke={METAL} strokeWidth="7" /><ellipse cx="200" cy="276" rx="42" ry="7" fill={METAL} /></>}
      {v === 1 ? <path d="M148 116 A52 52 0 0 1 252 116 Z" fill={c} /> : <path d="M168 42 H232 L254 116 H146 Z" fill={c} />}
    </>
  ),
  Rug: ({ c, v }) => (
    <>
      <path d="M92 150 H308 L366 272 H34 Z" fill={c} />
      <path d="M106 164 H294 L340 258 H60 Z" fill="none" stroke="#fbfaf7" strokeWidth="5" opacity=".8" />
      {v === 0 && <path d="M130 211 L200 176 L270 211 L200 246 Z" fill="none" stroke="#fbfaf7" strokeWidth="6" />}
      {v === 1 && <path d="M98 190 H302 M88 211 H312 M78 232 H322" stroke="#fbfaf7" strokeWidth="6" />}
      {v === 2 && <ellipse cx="200" cy="211" rx="76" ry="30" fill={DARK} />}
    </>
  ),
  Mirror: ({ c, w, v }) => {
    const r = [8, 74, 74][v];
    const [x, y, width, height] = v === 2 ? [118, 66, 164, 164] : [130, 40, 140, 212];
    return (
      <>
        <rect x={x} y={y} width={width} height={height} rx={v === 2 ? 82 : r} fill={w} />
        <rect x={x + 9} y={y + 9} width={width - 18} height={height - 18} rx={v === 2 ? 73 : Math.max(2, r - 9)} fill={c} />
        <rect x={x + 15} y={y + 15} width={width - 30} height={height - 30} rx={v === 2 ? 67 : Math.max(2, r - 15)} fill="#dbe6ec" />
        <path d={`M${x + 42} ${y + height * 0.62} L${x + width - 42} ${y + height * 0.32}`} stroke="#fff" strokeWidth="10" strokeLinecap="round" opacity=".8" />
      </>
    );
  },
};

export default function ArtShape({ type, colour, wood, variant = 0 }) {
  const Shape = SHAPES[type] ?? SHAPES.Sofa;
  return <Shape c={colour} w={wood} v={variant} />;
}
