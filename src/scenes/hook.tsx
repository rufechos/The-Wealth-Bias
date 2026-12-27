import { useCurrentFrame } from "remotion";
import { MoneyRain, Rays } from "../art/backdrops";
import { Person } from "../art/Person";
import { Bill, Card, Label, Ticket } from "../art/props";
import { bounce, G, mix, prog, shake, Shot, Stage } from "../motion";
import { C } from "../theme";
import { at } from "../timing";

// Primer y último plano del vídeo: el fotograma 0 enlaza con el final para que el bucle no se note.
export const TicketHero: React.FC<{ clone?: number }> = ({ clone }) => {
  const frame = useCurrentFrame();
  const split = clone === undefined ? 0 : bounce(frame, clone);
  return (
    <Stage bg={C.accent} zoom={1 + frame * 0.003} back={<Rays color={C.deep} />}>
      <G x={540 + split * 26} y={640 + split * 150} r={split * 7} s={split ? 1.05 : 0}>
        <Ticket />
      </G>
      <G x={540 - split * 26} y={640 - split * 150} r={-6 * split + Math.sin(frame / 9) * 2} s={1.05}>
        <Ticket />
      </G>
    </Stage>
  );
};

const CashVersusCard: React.FC<{ card: number }> = ({ card }) => {
  const frame = useCurrentFrame();
  const q = prog(frame, card - 5, card + 5);
  const edge = mix(1500, 540, q);
  const cashPrice = Math.round(29 * prog(frame, 2, 16));
  const cardPrice = Math.round(61 * prog(frame, card, card + 16));
  return (
    <Stage bg={C.accent} back={<MoneyRain color={C.mint} o={0.55} />} panX={shake(frame, card + 2)}>
      <G x={mix(540, 262, q)} y={mix(840, 860, q)} s={mix(1.5, 1.05, q)}>
        <Person body={C.paper} hair="#5B3A22" arm={bounce(frame, 6)}>
          <G s={0.8} r={-8}>
            <Bill />
          </G>
        </Person>
      </G>
      <G x={mix(540, 262, q)} y={330} s={bounce(frame, 0) * mix(1.35, 1, q)}>
        <Label size={210} outline={26}>
          ${cashPrice}
        </Label>
      </G>
      <path d={`M${edge + 110} -200H1500V2100H${edge - 110}Z`} fill={C.loss} stroke={C.ink} strokeWidth={16} />
      <G x={mix(1500, 850, q)} y={860} s={1.05}>
        <Person flip body={C.night} skin="#B97A50" arm={bounce(frame, card + 8)} seed={2}>
          <G s={0.62} r={-10}>
            <Card color={C.paper} />
          </G>
        </Person>
      </G>
      <G x={800} y={330} s={bounce(frame, card) * (0.94 + 0.08 * Math.max(0, Math.sin((frame - card) / 6)))}>
        <Label size={210} outline={26}>
          ${cardPrice}
        </Label>
      </G>
    </Stage>
  );
};

export const HookScene: React.FC = () => {
  const cash = at(0, "twenty-nine") - 3;
  return (
    <>
      <Shot name="Entrada" from={0} to={cash}>
        <TicketHero clone={at(0, "same")} />
      </Shot>
      <Shot name="Efectivo contra tarjeta" from={cash} to={200} enter="zoom">
        <CashVersusCard card={at(0, "sixty-one") - cash} />
      </Shot>
    </>
  );
};
