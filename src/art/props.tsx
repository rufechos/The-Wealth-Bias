import { C, DISPLAY } from "../theme";
import { G } from "../motion";

// Objetos ilustrados, centrados en (0,0) y con contorno negro para que se lean sobre cualquier fondo.
const line = { stroke: C.ink, strokeWidth: 9, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export const Label: React.FC<{
  x?: number;
  y?: number;
  size: number;
  fill?: string;
  outline?: number;
  children: React.ReactNode;
}> = ({ x = 0, y = 0, size, fill = C.paper, outline = 0, children }) => (
  <text
    x={x}
    y={y}
    fontFamily={DISPLAY}
    fontSize={size}
    fill={fill}
    textAnchor="middle"
    dominantBaseline="central"
    stroke={C.ink}
    strokeWidth={outline}
    strokeLinejoin="round"
    paintOrder="stroke"
  >
    {children}
  </text>
);

export const Bill: React.FC<{ color?: string }> = ({ color = C.mint }) => (
  <g>
    <rect x={-150} y={-78} width={300} height={156} rx={16} fill={color} {...line} />
    <rect x={-128} y={-56} width={256} height={112} rx={8} fill="none" stroke={C.ink} strokeWidth={5} opacity={0.5} />
    <circle r={42} fill={C.paper} {...line} strokeWidth={6} />
    <Label size={56} fill={C.ink} y={3}>
      $
    </Label>
  </g>
);

export const Bundle: React.FC<{ color: string }> = ({ color }) => (
  <g>
    <rect x={-165} y={-32} width={330} height={64} rx={10} fill={color} {...line} />
    <path d="M-150 -10H150M-150 12H150" stroke={C.ink} strokeWidth={4} opacity={0.35} />
    <rect x={-42} y={-32} width={84} height={64} fill={C.paper} {...line} />
  </g>
);

export const Card: React.FC<{ color?: string }> = ({ color = C.loss }) => (
  <g>
    <rect x={-180} y={-113} width={360} height={226} rx={28} fill={color} {...line} />
    <path d="M-176 -62H176V-18H-176Z" fill={C.ink} />
    <rect x={-146} y={10} width={66} height={50} rx={9} fill={C.paper} {...line} strokeWidth={6} />
    <path d="M-40 36H20M46 36H106" stroke={C.paper} strokeWidth={16} strokeLinecap="round" />
    <path d="M-146 84H-20" stroke={C.paper} strokeWidth={12} strokeLinecap="round" opacity={0.7} />
  </g>
);

export const Ticket: React.FC<{ stub?: string }> = ({ stub = C.ball }) => (
  <g>
    <path
      d="M-390 -160H390V-46A46 46 0 0 0 390 46V160H-390V46A46 46 0 0 0 -390 -46Z"
      fill={C.paper}
      {...line}
      strokeWidth={12}
    />
    <path d="M170 -154H384V-46A46 46 0 0 0 384 46V154H170Z" fill={stub} />
    <path d="M170 -140V140" stroke={C.ink} strokeWidth={9} strokeDasharray="20 18" />
    <Label x={-105} y={-46} size={104} fill={C.ink}>
      SOLD
    </Label>
    <Label x={-105} y={56} size={104} fill={C.ink}>
      OUT
    </Label>
    <G x={278} s={0.62}>
      <Ball />
    </G>
  </g>
);

export const Ball: React.FC = () => (
  <g fill="none" {...line} strokeWidth={10}>
    <circle r={120} fill={C.ball} />
    <path d="M-120 0H120M0 -120V120M-85 -85C-30 -40 -30 40 -85 85M85 -85C30 -40 30 40 85 85" />
  </g>
);

export const Hoop: React.FC<{ swish?: number }> = ({ swish = 0 }) => (
  <g>
    <rect x={-300} y={-330} width={600} height={360} rx={20} fill={C.paper} {...line} strokeWidth={14} />
    <rect x={-105} y={-150} width={210} height={150} fill="none" stroke={C.loss} strokeWidth={16} />
    <g stroke={C.paper} strokeWidth={9} strokeLinecap="round" fill="none">
      {[-120, -60, 0, 60, 120].map((x) => (
        <path key={x} d={`M${x} 50Q${x * 0.8 + swish * 22} ${130 + swish * 20} ${x * 0.55} ${210 + swish * 50}`} />
      ))}
      <path d={`M-108 100Q0 ${120 + swish * 20} 108 100M-86 155Q0 ${176 + swish * 34} 86 155`} />
    </g>
  </g>
);

// Va por delante del balón para que este pase por dentro del aro.
export const Rim: React.FC = () => (
  <g>
    <rect x={-150} y={32} width={300} height={28} rx={14} fill={C.loss} {...line} />
  </g>
);

export const Gavel: React.FC = () => (
  <g>
    <rect x={40} y={-24} width={400} height={48} rx={24} fill={C.ball} {...line} strokeWidth={12} />
    <rect x={-90} y={-150} width={180} height={300} rx={26} fill={C.lossDeep} {...line} strokeWidth={12} />
    <path d="M-90 -92H90M-90 92H90" {...line} strokeWidth={12} />
  </g>
);

export const Impact: React.FC<{ t: number; color?: string }> = ({ t, color = C.paper }) =>
  t <= 0 || t >= 1 ? null : (
    <g stroke={color} strokeWidth={20 * (1 - t)} strokeLinecap="round">
      {new Array(12).fill(0).map((_, i) => (
        <line key={i} x1={160 + t * 170} x2={230 + t * 330} transform={`rotate(${i * 30 + 8})`} />
      ))}
    </g>
  );

export const Terminal: React.FC<{ screen: string; children?: React.ReactNode }> = ({ screen, children }) => (
  <g>
    <rect x={-190} y={-310} width={380} height={620} rx={52} fill={C.slate} {...line} strokeWidth={14} />
    <rect x={-145} y={-262} width={290} height={230} rx={22} fill={screen} {...line} />
    {children}
    {new Array(9).fill(0).map((_, i) => (
      <rect
        key={i}
        x={-140 + (i % 3) * 100}
        y={14 + Math.floor(i / 3) * 84}
        width={78}
        height={58}
        rx={15}
        fill={i === 8 ? C.accent : i === 6 ? C.loss : C.paper}
      />
    ))}
  </g>
);

export const Waves: React.FC<{ t: number; color?: string }> = ({ t, color = C.accent }) => (
  <g fill="none" stroke={color} strokeWidth={20} strokeLinecap="round">
    {[70, 125, 180].map((r, i) => (
      <path
        key={r}
        d={`M${-r * 0.7} ${-r * 0.7}A${r} ${r} 0 0 1 ${r * 0.7} ${-r * 0.7}`}
        opacity={Math.max(0, Math.sin(t / 2.6 - i * 0.9))}
      />
    ))}
  </g>
);

const HEMISPHERE =
  "M382 176A78 78 0 0 0 246 214A86 86 0 0 0 158 334A88 88 0 0 0 158 474A86 86 0 0 0 246 590A78 78 0 0 0 382 624Z";

// El cerebro del logo, completo.
export const BrainArt: React.FC<{ left?: string; right?: string }> = ({ left = C.paper, right = C.paper }) => {
  const half = (fill: string) => (
    <g>
      <path d={HEMISPHERE} fill={fill} stroke={C.ink} strokeWidth={14} strokeLinejoin="round" />
      <g fill="none" stroke={C.ink} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round">
        <path d="M382 318H316A46 46 0 0 1 270 272M158 404H262A44 44 0 0 1 306 448V470M382 540H330" />
      </g>
    </g>
  );
  return (
    <g>
      <g transform="translate(-382 -400)">{half(left)}</g>
      <g transform="scale(-1 1) translate(-382 -400)">{half(right)}</g>
    </g>
  );
};

export const Finger: React.FC = () => (
  <g>
    <rect x={-190} y={-900} width={380} height={420} rx={40} fill={C.ink} />
    <rect x={-180} y={-560} width={360} height={270} rx={90} fill={C.paper} {...line} strokeWidth={14} />
    <path d="M-65 -340V-70A65 65 0 0 0 65 -70V-340" fill={C.paper} {...line} strokeWidth={14} />
    <path d="M-34 -78A34 40 0 0 0 34 -78V-104H-34Z" fill={C.mint} />
    <path d="M65 -350V-420M120 -330V-420M-65 -350V-420" {...line} strokeWidth={12} fill="none" />
  </g>
);

export const PriceTag: React.FC<{ color?: string; children: React.ReactNode }> = ({ color = C.paper, children }) => (
  <g>
    <path d="M-150 -100L0 -210L150 -100V170A30 30 0 0 1 120 200H-120A30 30 0 0 1 -150 170Z" fill={color} {...line} strokeWidth={12} />
    <circle cy={-112} r={26} fill={C.ink} />
    {children}
  </g>
);

export const Bag: React.FC<{ color: string }> = ({ color }) => (
  <g>
    <path d="M-45 -70V-100A45 45 0 0 1 45 -100V-70" fill="none" {...line} strokeWidth={12} />
    <path d="M-95 -70H95L112 100H-112Z" fill={color} {...line} />
    <Label size={90} y={18} fill={C.ink}>
      $
    </Label>
  </g>
);
