import { random, useCurrentFrame } from "remotion";
import { C } from "../theme";
import { Bill } from "./props";
import { G } from "../motion";

export const Rays: React.FC<{ color: string; cx?: number; cy?: number; count?: number; speed?: number; o?: number }> = ({
  color,
  cx = 540,
  cy = 640,
  count = 14,
  speed = 0.5,
  o = 1,
}) => {
  const frame = useCurrentFrame();
  const step = (Math.PI * 2) / count;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${frame * speed})`} fill={color} opacity={o}>
      {new Array(count).fill(0).map((_, i) => {
        const a = i * step;
        const b = a + step / 2;
        return (
          <path key={i} d={`M0 0L${Math.cos(a) * 2000} ${Math.sin(a) * 2000}L${Math.cos(b) * 2000} ${Math.sin(b) * 2000}Z`} />
        );
      })}
    </g>
  );
};

export const Stars: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {new Array(60).fill(0).map((_, i) => (
        <circle
          key={i}
          cx={random(`sx${i}`) * 1080}
          cy={random(`sy${i}`) * 1100}
          r={2 + random(`sr${i}`) * 5}
          fill={C.paper}
          opacity={0.45 + 0.45 * Math.sin(frame / 6 + i)}
        />
      ))}
    </>
  );
};

export const MoneyRain: React.FC<{ color: string; count?: number; o?: number; speed?: number }> = ({
  color,
  count = 16,
  o = 1,
  speed = 14,
}) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={o}>
      {new Array(count).fill(0).map((_, i) => {
        const pace = speed * (0.7 + random(`mp${i}`) * 0.7);
        const y = ((random(`my${i}`) * 2300 + frame * pace) % 2300) - 190;
        return (
          <G key={i} x={random(`mx${i}`) * 1080} y={y} r={random(`mr${i}`) * 360 + frame * 3} s={0.45 + random(`ms${i}`) * 0.35}>
            <Bill color={color} />
          </G>
        );
      })}
    </g>
  );
};

export const Grid: React.FC<{ color: string; size?: number; width?: number; drift?: number }> = ({
  color,
  size = 90,
  width = 3,
  drift = 1,
}) => {
  const frame = useCurrentFrame();
  const off = (frame * drift) % size;
  return (
    <g stroke={color} strokeWidth={width}>
      {new Array(26).fill(0).map((_, i) => (
        <g key={i}>
          <line x1={0} x2={1080} y1={i * size - off} y2={i * size - off} />
          <line y1={0} y2={1920} x1={i * size - off} x2={i * size - off} />
        </g>
      ))}
    </g>
  );
};

// Pabellón: público, focos y parqué.
export const Arena: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <rect width={1080} height={1920} fill={C.night} />
      {new Array(7).fill(0).map((_, r) =>
        new Array(14).fill(0).map((__, c) => (
          <circle
            key={`${r}-${c}`}
            cx={c * 84 + (r % 2) * 42 - 10}
            cy={300 + r * 82 - Math.abs(Math.sin(frame / 5 + r * 2 + c * 1.7)) * 16}
            r={33}
            fill={["#2B3B63", "#22304F", C.deep][(r + c * 2) % 3]}
          />
        )),
      )}
      {[200, 540, 880].map((x, i) => (
        <path
          key={x}
          d="M-30 0L30 0L230 1000L-230 1000Z"
          fill={C.paper}
          opacity={0.1}
          transform={`translate(${x} 60) rotate(${Math.sin(frame / 14 + i * 2) * 14})`}
        />
      ))}
      <rect y={900} width={1080} height={1020} fill={C.accent} />
      <g stroke={C.deep} strokeWidth={6}>
        {new Array(9).fill(0).map((_, i) => (
          <line key={i} x1={540 + (i - 4) * 110} y1={900} x2={540 + (i - 4) * 330} y2={1920} />
        ))}
      </g>
      <ellipse cx={540} cy={1330} rx={430} ry={150} fill="none" stroke={C.paper} strokeWidth={14} />
      <line x1={0} x2={1080} y1={900} y2={900} stroke={C.paper} strokeWidth={14} />
    </>
  );
};
