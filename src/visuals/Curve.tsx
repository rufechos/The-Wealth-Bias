import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C } from "../theme";

const W = 800;

// points: valores de 0 (abajo) a 1 (arriba), repartidos a lo ancho.
export const Curve: React.FC<{
  points: number[];
  color?: string;
  height?: number;
  delay?: number;
  frames?: number;
}> = ({ points, color = C.gain, height = 420, delay = 0, frames = 45 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + frames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const xy = points.map((p, i) => [(i / (points.length - 1)) * W, height - p * height] as const);
  const at = progress * (points.length - 1);
  const i = Math.min(Math.floor(at), points.length - 2);
  const headX = xy[i][0] + (xy[i + 1][0] - xy[i][0]) * (at - i);
  const headY = xy[i][1] + (xy[i + 1][1] - xy[i][1]) * (at - i);
  const line = [...xy.slice(0, i + 1), [headX, headY]].map((p) => p.join(",")).join(" ");

  return (
    <svg width={W} height={height} viewBox={`0 0 ${W} ${height}`} style={{ overflow: "visible" }}>
      {[0, 0.5, 1].map((g) => (
        <line key={g} x1={0} x2={W} y1={g * height} y2={g * height} stroke={C.line} strokeWidth={3} />
      ))}
      <polygon points={`0,${height} ${line} ${headX},${height}`} fill={color} opacity={0.18} />
      <polyline points={line} fill="none" stroke={color} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={headX} cy={headY} r={22 + Math.sin(frame / 4) * 4} fill={color} />
    </svg>
  );
};
