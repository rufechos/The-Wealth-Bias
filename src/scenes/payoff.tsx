import { Easing, random, useCurrentFrame } from "remotion";
import { Grid, Rays } from "../art/backdrops";
import { Person } from "../art/Person";
import { Bag, Bill, Card, Finger, Impact, Label, PriceTag, Terminal, Waves } from "../art/props";
import { bounce, G, mix, prog, shake, Shot, Stage } from "../motion";
import { C } from "../theme";
import { at } from "../timing";
import { TicketHero } from "./hook";

const Shelves: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <rect width={1080} height={1920} fill={C.mint} />
      {[330, 610, 890].map((y, r) => (
        <g key={y}>
          {new Array(8).fill(0).map((_, i) => (
            <rect
              key={i}
              x={((i * 170 + r * 60 - frame * 1.5 + 340) % 1360) - 170}
              y={y - 90 - random(`h${r}${i}`) * 80}
              width={90 + random(`w${r}${i}`) * 40}
              height={90 + random(`h${r}${i}`) * 80}
              rx={14}
              fill={[C.accent, C.paper, C.ball, C.deep][(i + r) % 4]}
              opacity={0.75}
            />
          ))}
          <rect y={y} width={1080} height={26} fill={C.deep} />
        </g>
      ))}
      <rect y={1090} width={1080} height={900} fill={C.deep} />
    </>
  );
};

const TapToPay: React.FC<{ tap: number; paid: number }> = ({ tap, paid }) => {
  const frame = useCurrentFrame();
  const near = prog(frame, 0, tap, Easing.out(Easing.cubic));
  const ok = bounce(frame, paid, 9, 240);
  return (
    <Stage bg={C.mint} back={<Shelves />} zoom={1 + frame * 0.004}>
      <G x={650} y={790} r={5} s={1.08}>
        <Terminal screen={frame >= paid ? C.accent : C.paper}>
          <G y={-147} s={ok}>
            <path d="M-62 4L-16 50L66 -46" fill="none" stroke={C.paper} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
          </G>
          {frame < paid ? (
            <Label y={-147} size={104} fill={C.ink}>
              $29
            </Label>
          ) : null}
        </Terminal>
      </G>
      <G x={mix(-300, 330, near)} y={mix(1100, 560, near) + Math.sin(frame / 4) * 12} r={mix(-40, -16, near)} s={1.15}>
        <Card />
      </G>
      <G x={600} y={420} r={10}>
        {frame > tap - 4 ? <Waves t={frame} color={C.ink} /> : null}
      </G>
    </Stage>
  );
};

const PushBuy: React.FC<{ press: number }> = ({ press }) => {
  const frame = useCurrentFrame();
  const down = prog(frame, 4, press, Easing.in(Easing.cubic));
  const sink = frame < press ? 0 : 46 * (1 - prog(frame, press + 3, press + 12));
  return (
    <Stage bg={C.loss} back={<Rays color={C.lossDeep} speed={1} cy={860} />} panY={shake(frame, press, 36)} zoom={mix(1, 1.08, down)}>
      {new Array(14).fill(0).map((_, i) => {
        const t = prog(frame, press, press + 26, Easing.out(Easing.quad));
        const a = -Math.PI * (0.06 + 0.88 * (i / 13));
        const d = t * (560 + random(`b${i}`) * 420);
        return (
          <G key={i} x={540 + Math.cos(a) * d} y={880 + Math.sin(a) * d} s={t > 0 ? 0.6 + random(`c${i}`) * 0.5 : 0} r={t * 300 * (random(`d${i}`) - 0.5)}>
            <Bag color={[C.accent, C.paper, C.ball][i % 3]} />
          </G>
        );
      })}
      <path d="M170 900V985A370 110 0 0 0 910 985V900Z" fill={C.ink} />
      <G y={sink}>
        <path d="M200 860V930A340 100 0 0 0 880 930V860Z" fill={C.deep} stroke={C.ink} strokeWidth={14} />
        <ellipse cx={540} cy={860} rx={340} ry={120} fill={C.accent} stroke={C.ink} strokeWidth={14} />
        <Label x={540} y={864} size={150}>
          BUY
        </Label>
      </G>
      <G x={700} y={mix(100, 800, down) + sink} r={12}>
        <Finger />
      </G>
    </Stage>
  );
};

export const CardScene: React.FC = () => {
  const buy = at(5, "it") - 3;
  return (
    <>
      <Shot name="Pago en tienda" from={0} to={buy}>
        <TapToPay tap={at(5, "isn't")} paid={at(5, "pay")} />
      </Shot>
      <Shot name="Botón de compra" from={buy} to={300} enter="zoom">
        <PushBuy press={at(5, "buy") - buy} />
      </Shot>
    </>
  );
};

const Freeze: React.FC<{ ask: number }> = ({ ask }) => {
  const frame = useCurrentFrame();
  const near = prog(frame, 0, ask, Easing.out(Easing.cubic));
  const stop = prog(frame, ask, ask + 4);
  return (
    <Stage bg={C.night} back={stop < 1 ? <Shelves /> : <Rays color="#1C2C50" speed={0.8} />} zoom={mix(1, 1.12, stop)} panX={shake(frame, ask, 18)}>
      <G x={330} y={850} s={1.35}>
        <Person body={C.accent} hair="#5B3A22" mood={stop ? "wow" : "smile"} arm={0.42 + near * 0.06}>
          <G s={0.62} x={30} r={12}>
            <Card />
          </G>
        </Person>
      </G>
      <G x={870} y={920} s={0.72} r={6}>
        <Terminal screen={C.paper}>
          <Label y={-147} size={120} fill={C.ink}>
            $61
          </Label>
        </Terminal>
      </G>
      {[
        [760, 330, 1, 14],
        [250, 330, 0.55, -18],
        [960, 560, 0.45, 24],
      ].map(([x, y, s, r], i) => (
        <G key={x} x={x} y={y} s={bounce(frame, ask + i * 4, 8, 220) * s} r={r + Math.sin(frame / 5 + i) * 7}>
          <Label size={360} outline={34} fill={C.ball}>
            ?
          </Label>
        </G>
      ))}
    </Stage>
  );
};

const HandOver: React.FC<{ cash: number }> = ({ cash }) => {
  const frame = useCurrentFrame();
  const fan = bounce(frame, 2);
  return (
    <Stage bg={C.paper} back={<Grid color="#D9E3E0" drift={2} />} zoom={mix(1, 1.18, prog(frame, 0, 46, Easing.linear))}>
      <rect x={-200} y={1090} width={1500} height={1200} fill={C.accent} />
      <G x={540} y={960} s={1.35} r={Math.sin(frame / 3) * (frame > cash ? 2.5 : 0.8)}>
        {[-2, -1, 0, 1, 2].map((i) => (
          <g key={i} transform={`rotate(${i * 21 * fan}) translate(0 -300) rotate(90)`}>
            <G s={1.15}>
              <Bill color={i % 2 ? C.accent : C.mint} />
            </G>
          </g>
        ))}
        <rect x={-130} y={-140} width={260} height={230} rx={90} fill="#F2C9A1" stroke={C.ink} strokeWidth={12} />
        <path d="M-60 -60V-128M4 -60V-134M68 -60V-124" stroke={C.ink} strokeWidth={11} strokeLinecap="round" />
        <rect x={-105} y={70} width={210} height={900} fill={C.night} stroke={C.ink} strokeWidth={12} />
      </G>
    </Stage>
  );
};

const Double: React.FC<{ double: number }> = ({ double }) => {
  const frame = useCurrentFrame();
  const split = bounce(frame, double);
  return (
    <Stage bg={C.loss} back={<Rays color={C.lossDeep} speed={-1.2} />} panX={shake(frame, double, 30)} zoom={1 + frame * 0.003}>
      {[-1, 1].map((side) => (
        <G key={side} x={540 + side * 225 * split} y={690} r={side * 9 * split + Math.sin(frame / 5) * 4} s={mix(1.75, 1.3, split)}>
          <PriceTag color={side > 0 ? C.ball : C.paper}>
            <Label size={190} y={46} fill={C.ink}>
              $
            </Label>
          </PriceTag>
        </G>
      ))}
      <G x={540} y={330} s={bounce(frame, double, 7, 230)}>
        <Label size={260} outline={32}>
          x2
        </Label>
      </G>
      <G x={540} y={690} s={1.6}>
        <Impact t={prog(frame, double, double + 14, Easing.linear)} />
      </G>
    </Stage>
  );
};

export const LoopScene: React.FC = () => {
  const cash = at(6, "would") - 3;
  const double = at(6, "if") - 3;
  const loop = at(6, "for", 1) - 3;
  return (
    <>
      <Shot name="Antes de pagar" from={0} to={cash}>
        <Freeze ask={at(6, "ask") - 2} />
      </Shot>
      <Shot name="Billetes en mano" from={cash} to={double} enter="right">
        <HandOver cash={at(6, "cash") - cash} />
      </Shot>
      <Shot name="El doble" from={double} to={loop} enter="up">
        <Double double={at(6, "paying") - double} />
      </Shot>
      <Shot name="Vuelta a la entrada" from={loop} to={300} enter="zoom">
        <TicketHero />
      </Shot>
    </>
  );
};
