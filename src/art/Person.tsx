import { useCurrentFrame } from "remotion";
import { C } from "../theme";

// Personaje de cintura para arriba. Origen en el pecho; mide unos 420 px de alto.
// arm: 0 = brazo abajo, 1 = arriba. `children` se dibuja en la mano.
export const Person: React.FC<{
  body: string;
  skin?: string;
  hair?: string;
  arm?: number;
  mood?: "smile" | "wow" | "flat";
  glasses?: boolean;
  crown?: boolean;
  flip?: boolean;
  cap?: boolean; // Gorro de dormir
  talk?: number; // Apertura de la boca, de 0 a 1
  seed?: number;
  children?: React.ReactNode;
}> = ({ body, skin = "#F2C9A1", hair = C.ink, arm = 0, mood = "smile", glasses, crown, flip, cap, talk = 0, seed = 0, children }) => {
  const frame = useCurrentFrame() + 12 + seed * 17;
  const blink = frame % 70 < 4 ? 0.1 : 1;
  const bob = Math.sin(frame / 7) * 5;
  const angle = 62 - arm * 122;
  const stroke = { stroke: C.ink, strokeWidth: 10, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      <path d="M-215 2300L-120 20A84 84 0 0 1 -36 -64H36A84 84 0 0 1 120 20L215 2300Z" fill={body} {...stroke} />
      <path d="M-34 -64L0 -14L34 -64Z" fill={C.paper} {...stroke} strokeWidth={7} />
      <g transform={`translate(0 ${-150 + bob})`}>
        <rect x={-24} y={60} width={48} height={40} fill={skin} />
        <rect x={-82} y={-92} width={164} height={176} rx={78} fill={skin} {...stroke} />
        <path d="M-84 -14C-92 -128 92 -128 84 -14C60 -58 -20 -66 -84 -14Z" fill={hair} {...stroke} />
        <g fill={C.ink} transform={`translate(0 8) scale(1 ${blink})`}>
          <circle cx={-30} r={10} />
          <circle cx={30} r={10} />
        </g>
        {glasses ? (
          <g fill="none" stroke={C.ink} strokeWidth={7}>
            <circle cx={-32} cy={8} r={25} />
            <circle cx={32} cy={8} r={25} />
            <path d="M-7 8H7" />
          </g>
        ) : null}
        {talk > 0.15 ? <path d={`M-30 38Q0 ${30 - talk * 6} 30 38Q${26} ${50 + talk * 44} 0 ${52 + talk * 44}Q-26 ${50 + talk * 44} -30 38Z`} fill="#7A1F2B" {...stroke} strokeWidth={8} /> : null}
        {talk <= 0.15 && mood === "smile" ? <path d="M-24 42Q0 64 24 42" fill="none" {...stroke} strokeWidth={8} /> : null}
        {talk <= 0.15 && mood === "flat" ? <path d="M-20 48H20" {...stroke} strokeWidth={8} /> : null}
        {talk <= 0.15 && mood === "wow" ? <ellipse cy={50} rx={15} ry={20} fill={C.ink} /> : null}
        {cap ? (
          <g>
            <path d="M-88 -46C-80 -150 20 -190 120 -150C150 -138 166 -96 158 -60C140 -96 104 -100 86 -46Z" fill="#10B981" {...stroke} />
            <rect x={-98} y={-66} width={196} height={42} rx={21} fill={C.paper} {...stroke} />
            <circle cx={160} cy={-46} r={26} fill={C.paper} {...stroke} />
          </g>
        ) : null}
        {crown ? <path d="M-74 -92L-84 -168L-38 -128L0 -184L38 -128L84 -168L74 -92Z" fill={C.ball} {...stroke} /> : null}
      </g>
      <g transform={`translate(92 6) rotate(${angle})`}>
        <path d="M0 0H165" stroke={C.ink} strokeWidth={76} strokeLinecap="round" />
        <path d="M0 0H165" stroke={body} strokeWidth={56} strokeLinecap="round" />
        <g transform={`translate(205 0) rotate(${-angle})`}>
          <g transform="translate(0 -62)">{children}</g>
          <circle r={36} fill={skin} {...stroke} />
        </g>
      </g>
    </g>
  );
};
