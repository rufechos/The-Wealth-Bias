import { useCurrentFrame } from "remotion";
import { C } from "../theme";

export type FearMood = "menace" | "confused" | "scared" | "dizzy" | "calm";

// "La Oscuridad": mancha viva con ojos y boca. Mide unos 640 px de ancho; origen en el centro.
export const Fear: React.FC<{
  mood: FearMood;
  talk?: number;
  look?: number;
  fill?: string;
  eyesOnly?: boolean;
  children?: React.ReactNode;
}> = ({ mood, talk = 0, look = 0, fill = "#120E26", eyesOnly, children }) => {
  const frame = useCurrentFrame();
  const shiver = mood === "scared" ? Math.sin(frame * 2.6) * 7 : 0;
  const points = new Array(14).fill(0).map((_, i) => {
    const a = (i / 14) * Math.PI * 2 - Math.PI / 2;
    const wobble = 1 + 0.05 * Math.sin(frame / 5 + i * 1.9) + (i % 2 ? 0.05 : -0.02);
    return [Math.cos(a) * 310 * wobble, Math.sin(a) * 340 * wobble + (Math.sin(a) > 0.5 ? 40 : 0)];
  });
  const mid = (i: number) => {
    const [a, b] = [points[i % 14], points[(i + 1) % 14]];
    return `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
  };
  const body = `M${mid(13)}${points.map((p, i) => `Q${p[0]} ${p[1]} ${mid(i)}`).join("")}Z`;
  const blink = (frame + 24) % 64 < 4 && mood !== "menace" ? 0.12 : 1;
  const big = mood === "scared" ? 1.25 : 1;
  const eye = (x: number, scale: number) => (
    <g transform={`translate(${x} -70) scale(${scale * big} ${scale * big * blink})`}>
      <ellipse rx={74} ry={mood === "menace" ? 60 : 78} fill="#FFE66B" stroke={C.ink} strokeWidth={10} />
      {mood === "dizzy" ? (
        <path d="M-32 -32L32 32M32 -32L-32 32" stroke={C.ink} strokeWidth={18} strokeLinecap="round" />
      ) : (
        <ellipse cx={look * 32} cy={6} rx={mood === "scared" ? 12 : mood === "menace" ? 16 : 26} ry={mood === "scared" ? 12 : 32} fill={C.ink} />
      )}
      {mood === "menace" ? <path d={x < 0 ? "M-96 -80L96 -14V-100Z" : "M96 -80L-96 -14V-100Z"} fill={fill} /> : null}
      {mood === "calm" ? <rect x={-90} y={-96} width={180} height={74} fill={fill} /> : null}
    </g>
  );
  const open = talk * 80;
  return (
    <g transform={`translate(${shiver} 0)`}>
      {eyesOnly ? null : <path d={body} fill={fill} stroke="#7C66E0" strokeWidth={16} strokeLinejoin="round" />}
      {eye(-104, 1)}
      {eye(104, mood === "confused" ? 0.72 : 1)}
      {mood === "scared" || mood === "confused" ? (
        <path d="M-190 -196L-70 -226M190 -196L70 -226" stroke="#7C66E0" strokeWidth={18} strokeLinecap="round" />
      ) : null}
      {eyesOnly && talk === 0 ? null : mood === "menace" ? (
        <g>
          <path d={`M-150 74Q0 ${130} 150 74Q${120} ${150 + open} 0 ${164 + open}Q-120 ${150 + open} -150 74Z`} fill="#D63F5C" stroke={C.ink} strokeWidth={10} />
          <path d="M-128 84L-100 126L-70 100L-38 142L0 108L38 142L70 100L100 126L128 84Q0 134 -128 84Z" fill={C.paper} />
        </g>
      ) : mood === "calm" ? (
        <path d="M-60 90Q0 130 60 90" fill="none" stroke="#7C66E0" strokeWidth={16} strokeLinecap="round" />
      ) : talk > 0 ? (
        <ellipse cy={110} rx={52} ry={18 + open * 0.55} fill="#D63F5C" stroke={C.ink} strokeWidth={10} />
      ) : (
        <path
          d={`M-90 110${new Array(6).fill(0).map((_, i) => `Q${-75 + i * 30} ${110 + (i % 2 ? 26 : -26)} ${-60 + i * 30} 110`).join("")}`}
          fill="none"
          stroke="#7C66E0"
          strokeWidth={16}
          strokeLinecap="round"
        />
      )}
      {children}
    </g>
  );
};

// Brazo de la Oscuridad: curva gruesa entre dos puntos.
export const FearArm: React.FC<{ d: string; hand: [number, number] }> = ({ d, hand }) => (
  <g strokeLinecap="round" fill="none">
    <path d={d} stroke="#7C66E0" strokeWidth={92} />
    <path d={d} stroke="#120E26" strokeWidth={62} />
    <circle cx={hand[0]} cy={hand[1]} r={62} fill="#120E26" stroke="#7C66E0" strokeWidth={15} />
  </g>
);
