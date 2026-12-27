import { Easing, random, useCurrentFrame } from "remotion";
import { Grid, Rays } from "../art/backdrops";
import { BrainArt, Card, Impact, Label, PriceTag } from "../art/props";
import { bounce, G, mix, prog, shake, Shot, Stage } from "../motion";
import { BODY, C } from "../theme";
import { at } from "../timing";

const Scanner: React.FC<{ strange: number }> = ({ strange }) => {
  const frame = useCurrentFrame();
  const scan = Math.sin(frame / 8);
  const wow = frame > strange;
  return (
    <Stage bg={C.night} zoom={mix(0.94, 1.22, prog(frame, 0, 80, Easing.linear))} back={<Grid color="#223458" />}>
      <circle cx={540} cy={650} r={420} fill="#0D1730" stroke={C.paper} strokeWidth={90} />
      <g transform={`rotate(${frame * 5} 540 650)`}>
        <circle cx={540} cy={650} r={420} fill="none" stroke={C.accent} strokeWidth={30} strokeDasharray="150 180" />
      </g>
      <rect x={325} y={410} width={430} height={560} rx={205} fill="#F2C9A1" stroke={C.ink} strokeWidth={14} />
      <G x={540} y={560} s={0.72 + (wow ? 0.03 * Math.sin(frame / 2) : 0)}>
        <BrainArt left={C.mint} right={C.mint} />
      </G>
      <g fill={C.ink}>
        <circle cx={460} cy={790} r={wow ? 24 : 17} />
        <circle cx={620} cy={790} r={wow ? 24 : 17} />
        {wow ? <ellipse cx={540} cy={882} rx={27} ry={36} /> : <rect x={505} y={872} width={70} height={14} rx={7} />}
      </g>
      <rect x={250} y={640 + scan * 290} width={580} height={16} rx={8} fill={C.accent} />
      <rect x={250} y={640 + scan * 290} width={580} height={90} fill={C.accent} opacity={0.18} />
      <G x={830} y={430} s={bounce(frame, strange, 9, 230)} r={14}>
        <Label size={300} outline={30} fill={C.ball}>
          ?
        </Label>
      </G>
    </Stage>
  );
};

const nodes = new Array(26).fill(0).map((_, i) => ({
  x: random(`nx${i}`) * 1160 - 40,
  y: random(`ny${i}`) * 1800,
}));
const links = nodes.flatMap((a, i) =>
  nodes.slice(i + 1).flatMap((b) => (Math.hypot(a.x - b.x, a.y - b.y) < 370 ? [[a, b] as const] : [])),
);

const Reward: React.FC<{ swipe: number; fire: number; price: number }> = ({ swipe, fire, price }) => {
  const frame = useCurrentFrame();
  const on = frame >= fire;
  const fly = prog(frame, swipe, fire, Easing.in(Easing.cubic));
  const beat = on ? 1 + 0.09 * Math.abs(Math.sin((frame - fire) / 5)) : 1;
  return (
    <Stage
      bg={on ? C.deep : C.ink}
      panX={shake(frame, fire, 34)}
      zoom={mix(1.15, 1, prog(frame, fire, fire + 10))}
      back={on ? <Rays color={C.accent} speed={1.6} cy={620} /> : null}
    >
      <g>
        {links.map(([a, b], i) => {
          const t = ((frame * 1.6 + i * 13) % 40) / 40;
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={on ? C.mint : C.slate} strokeWidth={on ? 8 : 5} opacity={0.7} />
              {on ? <circle cx={mix(a.x, b.x, t)} cy={mix(a.y, b.y, t)} r={13} fill={C.paper} /> : null}
            </g>
          );
        })}
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={on ? 22 + 8 * Math.sin(frame / 3 + i) : 15} fill={on ? C.ball : C.slate} />
        ))}
      </g>
      <G x={540} y={620} s={1.3 * beat}>
        <BrainArt left={on ? C.accent : C.paper} right={on ? C.accent : C.paper} />
      </G>
      <G x={540} y={620} s={1.9}>
        <Impact t={prog(frame, fire, fire + 16, Easing.linear)} />
      </G>
      {on ? null : (
        <G x={mix(-300, 540, fly)} y={mix(1000, 620, fly)} r={mix(-50, 0, fly)} s={mix(1.5, 0.5, fly)}>
          <Card />
        </G>
      )}
      {(
        [
          ["$", 200, 330, 0.72, -14, C.paper],
          ["$$", 880, 420, 0.86, 10, C.ball],
          ["$$$", 260, 890, 0.9, -6, C.loss],
        ] as const
      ).map(([text, x, y, s, r, color], i) => (
        <G key={text} x={x} y={y} s={bounce(frame, price + i * 5) * s} r={r + Math.sin(frame / 5 + i) * 6}>
          <PriceTag color={color}>
            <Label size={118} y={50} fill={C.ink}>
              {text}
            </Label>
          </PriceTag>
        </G>
      ))}
    </Stage>
  );
};

const Source: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <text
      x={540}
      y={1105}
      textAnchor="middle"
      fontFamily={BODY}
      fontWeight={700}
      fontSize={38}
      fill={C.paper}
      stroke={C.ink}
      strokeWidth={10}
      paintOrder="stroke"
    >
      Banker et al., 2021
    </text>
  </svg>
);

export const BrainScene: React.FC = () => {
  const reward = at(4, "paying") - 3;
  return (
    <>
      <Shot name="Escáner" from={0} to={reward}>
        <Scanner strange={at(4, "stranger")} />
      </Shot>
      <Shot name="Dentro del cerebro" from={reward} to={400} enter="iris">
        <Reward swipe={at(4, "paying") - reward} fire={at(4, "fired") - reward} price={at(4, "whatever") - reward} />
        <Source />
      </Shot>
    </>
  );
};
