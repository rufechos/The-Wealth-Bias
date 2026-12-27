import { Easing, useCurrentFrame } from "remotion";
import { Arena, Stars } from "../art/backdrops";
import { Person } from "../art/Person";
import { Ball, Bill, Card, Gavel, Impact, Label, Ticket } from "../art/props";
import { bounce, G, mix, prog, shake, Shot, Stage } from "../motion";
import { C } from "../theme";
import { at } from "../timing";

const Campus: React.FC<{ walk: number }> = ({ walk }) => {
  const frame = useCurrentFrame();
  const stroke = { stroke: C.ink, strokeWidth: 10, strokeLinejoin: "round" } as const;
  return (
    <Stage
      bg={C.night}
      zoom={1 + frame * 0.0035}
      back={
        <>
          <Stars />
          <circle cx={130} cy={520 - frame * 0.8} r={70} fill={C.mint} />
        </>
      }
    >
      <rect x={-300} y={1010} width={1700} height={1300} fill={C.deep} />
      <G y={(1 - bounce(frame, 0, 14)) * 500}>
        <path d="M330 560A210 190 0 0 1 750 560Z" fill={C.mint} {...stroke} />
        <rect x={290} y={556} width={500} height={46} fill={C.paper} {...stroke} />
        <path d="M210 700L540 592L870 700Z" fill={C.paper} {...stroke} />
        <rect x={190} y={696} width={700} height={52} fill={C.mint} {...stroke} />
        {new Array(8).fill(0).map((_, i) => (
          <rect key={i} x={214 + i * 86} y={748} width={48} height={220} fill={C.paper} {...stroke} />
        ))}
        <rect x={150} y={966} width={780} height={34} fill={C.mint} {...stroke} />
        <rect x={110} y={1000} width={860} height={34} fill={C.paper} {...stroke} />
      </G>
      {["M", "I", "T"].map((letter, i) => (
        <G key={letter} x={[330, 520, 700][i]} y={mix(-200, 300, bounce(frame, i * 4))}>
          <Label size={230} outline={28} fill={C.accent}>
            {letter}
          </Label>
        </G>
      ))}
      <G x={mix(-200, 330, prog(frame, walk, walk + 14))} y={1000} s={0.9}>
        <Person body={C.paper} glasses hair="#8A8F9C" arm={0.35 + 0.1 * Math.sin(frame / 4)} />
      </G>
      <G x={mix(1300, 790, prog(frame, walk + 4, walk + 18))} y={1000} s={0.9}>
        <Person body={C.paper} glasses skin="#8D5A3B" arm={0.35 + 0.1 * Math.cos(frame / 4)} seed={3} />
      </G>
    </Stage>
  );
};

const Court: React.FC<{ hit: number; ticket: number }> = ({ hit, ticket }) => {
  const frame = useCurrentFrame();
  const swing = frame < hit ? mix(50, 0, prog(frame, 0, hit, Easing.in(Easing.cubic))) : 0;
  const leave = prog(frame, ticket - 6, ticket + 2);
  const jump = Math.abs(Math.cos((frame - ticket) / 6)) * 260;
  return (
    <Stage bg={C.night} back={<Arena />} panX={shake(frame, hit, 30) + shake(frame, ticket, 26)} panY={shake(frame, hit, 24)} zoom={1.02}>
      <G x={500} y={760 + leave * 1500}>
        <ellipse cy={210} rx={270} ry={62} fill={C.ball} stroke={C.ink} strokeWidth={12} />
        <G y={150}>
          <Impact t={prog(frame, hit, hit + 14, Easing.linear)} color={C.mint} />
        </G>
        <g transform={`rotate(${swing} 420 0)`}>
          <Gavel />
        </g>
      </G>
      <G x={850} y={1010 - jump} r={frame * 9} s={frame > ticket - 4 ? 0.95 : 0}>
        <Ball />
      </G>
      <G x={540} y={560} s={mix(3.2, 1.1, prog(frame, ticket, ticket + 7, Easing.in(Easing.quad)))} r={-8 + Math.sin(frame / 7) * 3} o={frame >= ticket ? 1 : 0}>
        <Ticket stub={C.accent} />
      </G>
    </Stage>
  );
};

const seats = [
  [125, 760, 0.74, "#5B3A22", "#F2C9A1"],
  [345, 700, 0.64, C.ink, "#B97A50"],
  [225, 985, 0.86, "#C98B3A", "#F2C9A1"],
] as const;

const Room: React.FC<{ cash: number; other: number; card: number }> = ({ cash, other, card }) => {
  const frame = useCurrentFrame();
  const left = prog(frame, 0, 10);
  const right = prog(frame, other - 4, other + 6);
  return (
    <Stage
      bg={C.slate}
      zoom={mix(1.12, 1, prog(frame, 0, 30)) + 0.0006 * frame}
      panX={mix(60, -40, prog(frame, other - 14, other + 6))}
    >
      <rect x={-200} y={-200} width={mix(0, 740, left)} height={2400} fill={C.accent} />
      <rect x={mix(1300, 540, right)} y={-200} width={900} height={2400} fill={C.loss} />
      <line x1={540} x2={540} y1={-200} y2={2200} stroke={C.ink} strokeWidth={18} />
      <G x={275} y={330} s={bounce(frame, cash) * 1.05} r={-6}>
        <Label size={128} outline={24}>
          CASH
        </Label>
      </G>
      <G x={810} y={330} s={bounce(frame, card) * 1.05} r={6}>
        <Label size={128} outline={24}>
          CARD
        </Label>
      </G>
      {seats.map(([x, y, s, hair, skin], i) => (
        <G key={x} x={x} y={y + (1 - bounce(frame, i * 3)) * 900} s={s}>
          <Person body={[C.paper, C.night, C.ball][i]} hair={hair} skin={skin} arm={bounce(frame, cash + i * 3)} seed={i}>
            <G s={0.7} r={-10 + Math.sin(frame / 4 + i) * 8}>
              <Bill />
            </G>
          </Person>
        </G>
      ))}
      {seats.map(([x, y, s, hair], i) => (
        <G key={x} x={1080 - x} y={y + (1 - bounce(frame, 6 + i * 3)) * 900} s={s}>
          <Person flip body={[C.night, C.ball, C.paper][i]} hair={hair} skin={seats[(i + 1) % 3][4]} arm={bounce(frame, card + i * 3)} seed={i + 4}>
            <G s={0.55} r={-10 + Math.sin(frame / 4 + i) * 8}>
              <Card color={C.accent} />
            </G>
          </Person>
        </G>
      ))}
    </Stage>
  );
};

export const AuctionScene: React.FC = () => {
  const court = at(1, "auction") - 8;
  const room = at(1, "half") - 3;
  return (
    <>
      <Shot name="MIT de noche" from={0} to={court}>
        <Campus walk={at(1, "researchers") - 8} />
      </Shot>
      <Shot name="Pista y mazo" from={court} to={room} enter="down">
        <Court hit={8} ticket={at(1, "sold-out") - court} />
      </Shot>
      <Shot name="Sala de subastas" from={room} to={400} enter="iris">
        <Room cash={at(1, "cash") - room} other={at(1, "other") - room} card={at(1, "card") - room} />
      </Shot>
    </>
  );
};
