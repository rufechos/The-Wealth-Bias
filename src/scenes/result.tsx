import { Easing, useCurrentFrame } from "remotion";
import { Arena, Grid, MoneyRain, Rays } from "../art/backdrops";
import { Person } from "../art/Person";
import { Ball, Bundle, Gavel, Hoop, Impact, Label, Rim } from "../art/props";
import { bounce, G, mix, prog, shake, Shot, Stage } from "../motion";
import { BODY, C } from "../theme";
import { at } from "../timing";

const Swish: React.FC<{ gavel: number }> = ({ gavel }) => {
  const frame = useCurrentFrame();
  const fly = prog(frame, 0, 13, Easing.linear);
  const drop = prog(frame, 13, 24, Easing.in(Easing.quad));
  const x = mix(80, 540, fly);
  const y = mix(1000, 560, fly) - Math.sin(fly * Math.PI) * 420 + drop * 900;
  const hit = gavel + 5;
  const swing = mix(60, 0, prog(frame, gavel - 5, hit, Easing.in(Easing.cubic)));
  return (
    <Stage bg={C.night} back={<Arena />} zoom={1 + frame * 0.004} panY={shake(frame, hit, 34)}>
      <G x={540} y={560}>
        <Hoop swish={drop > 0 && drop < 1 ? 1 : 0} />
      </G>
      <G x={x} y={y} r={frame * 16} s={0.9}>
        <Ball />
      </G>
      <G x={540} y={560}>
        <Rim />
      </G>
      <G x={mix(1400, 480, prog(frame, gavel - 8, gavel))} y={860}>
        <G y={130}>
          <Impact t={prog(frame, hit, hit + 14, Easing.linear)} />
        </G>
        <g transform={`rotate(${swing} 420 0)`}>
          <Gavel />
        </g>
      </G>
    </Stage>
  );
};

const BASE = 1090;

const Climb: React.FC<{ card: number; twice: number }> = ({ card, twice }) => {
  const frame = useCurrentFrame();
  const cashH = 255 * bounce(frame, 5, 13, 120);
  const rise = prog(frame, card, twice, Easing.inOut(Easing.cubic));
  const cardH = 90 + 446 * rise;
  return (
    <Stage bg={C.paper} zoom={mix(1.14, 1, rise)} panY={mix(-60, 0, rise)} panX={shake(frame, twice)} back={<Grid color="#D9E3E0" />}>
      <G x={315} y={BASE - cashH - 118} s={0.52}>
        <Person body={C.paper} hair="#5B3A22" mood={frame > card + 8 ? "wow" : "smile"} />
      </G>
      <G x={755} y={BASE - cardH - 118} s={0.52}>
        <Person body={C.night} skin="#B97A50" mood={frame > card ? "wow" : "smile"} arm={rise} seed={2} />
      </G>
      <rect x={-200} y={BASE} width={1500} height={1200} fill={C.mint} />
      <rect x={150} y={BASE - cashH} width={330} height={cashH} fill={C.accent} stroke={C.ink} strokeWidth={12} />
      <rect x={590} y={BASE - cardH} width={330} height={cardH} fill={C.loss} stroke={C.ink} strokeWidth={12} />
      <G x={315} y={BASE - 100} s={bounce(frame, 9)}>
        <Label size={120}>$29</Label>
      </G>
      <G x={755} y={BASE - 100} s={bounce(frame, card + 9)}>
        <Label size={120}>${Math.round(mix(29, 61, rise))}</Label>
      </G>
      <G x={300} y={350} s={bounce(frame, twice, 10, 220) * 0.9} r={-12 + Math.sin(frame / 5) * 4}>
        <path
          d={new Array(24)
            .fill(0)
            .map((_, i) => {
              const r = i % 2 ? 168 : 215;
              const a = (i / 24) * Math.PI * 2;
              return `${i ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r}`;
            })
            .join("")
            .concat("Z")}
          fill={C.ball}
          stroke={C.ink}
          strokeWidth={14}
          strokeLinejoin="round"
        />
        <Label size={112} fill={C.ink}>
          2.1x
        </Label>
      </G>
      <text x={540} y={BASE + 52} textAnchor="middle" fontFamily={BODY} fontWeight={700} fontSize={38} fill={C.ink}>
        Average bid. Prelec & Simester, 2001
      </text>
    </Stage>
  );
};

export const ResultScene: React.FC = () => {
  const climb = at(2, "but") - 3;
  return (
    <>
      <Shot name="Canasta y mazo" from={0} to={climb}>
        <Swish gavel={at(2, "auction") - 5} />
      </Shot>
      <Shot name="Subida de pujas" from={climb} to={300} enter="up">
        <Climb card={at(2, "card") - climb} twice={at(2, "twice") - climb} />
      </Shot>
    </>
  );
};

const Royalty: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={C.ink} zoom={1 + frame * 0.006} back={<Rays color={C.night} speed={1.2} />}>
      <path d="M400 -100H680L980 1150H100Z" fill={C.mint} opacity={0.28} />
      <ellipse cx={540} cy={1120} rx={440} ry={70} fill={C.accent} />
      <G x={540} y={870} s={bounce(frame, 0) * 1.5}>
        <Person body={C.accent} hair="#5B3A22" crown arm={0.8} />
      </G>
    </Stage>
  );
};

const STEP = 62;

const Stack: React.FC<{ x: number; from: number; count: number; amount: number; color: string }> = ({ x, from, count, amount, color }) => {
  const frame = useCurrentFrame();
  const landed = Math.min(count, Math.max(0, (frame - from) / 3));
  return (
    <>
      {new Array(count).fill(0).map((_, i) => {
        const t = prog(frame, from + i * 3 - 6, from + i * 3, Easing.in(Easing.quad));
        return (
          <G key={i} x={x + (i % 2 ? 9 : -7)} y={mix(-400, BASE - 34 - i * STEP, t)}>
            <Bundle color={color} />
          </G>
        );
      })}
      <G x={x} y={BASE - landed * STEP - 95} s={bounce(frame, from)}>
        <Label size={160} outline={26} fill={color}>
          ${Math.round((amount * landed) / count)}
        </Label>
      </G>
    </>
  );
};

const Stacks: React.FC<{ cash: number; card: number }> = ({ cash, card }) => {
  const frame = useCurrentFrame();
  const land = card + 24;
  return (
    <Stage
      bg={C.night}
      zoom={mix(1.25, 1, prog(frame, card - 4, land))}
      panX={mix(170, 0, prog(frame, card - 8, card + 4)) + shake(frame, land)}
      panY={mix(-150, 0, prog(frame, card - 4, land))}
      back={<MoneyRain color={C.deep} o={0.5} speed={9} />}
    >
      <rect x={-300} y={BASE} width={1700} height={1300} fill={C.ink} />
      <Stack x={300} from={cash} count={3} amount={53} color={C.accent} />
      <Stack x={760} from={card} count={8} amount={142} color={C.loss} />
    </Stage>
  );
};

export const TopBiddersScene: React.FC = () => {
  const stacks = at(3, "fifty-three") - 5;
  return (
    <>
      <Shot name="Mejores postores" from={0} to={stacks}>
        <Royalty />
      </Shot>
      <Shot name="Pilas de dinero" from={stacks} to={300} enter="left">
        <Stacks cash={at(3, "fifty-three") - stacks} card={at(3, "hundred") - stacks} />
      </Shot>
    </>
  );
};
