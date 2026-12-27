import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame } from "remotion";
import { TRANSITION_FRAMES } from "./theme";

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Progreso suave de 0 a 1 entre dos fotogramas.
export const prog = (frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

// Entrada elástica de 0 a 1.
export const bounce = (frame: number, at: number, damping = 11, stiffness = 180) =>
  spring({ frame: frame - at, fps: 30, config: { damping, stiffness } });

// Sacudida de cámara tras un impacto.
export const shake = (frame: number, hit: number, power = 22) =>
  frame < hit ? 0 : power * Math.exp(-(frame - hit) / 5) * Math.sin((frame - hit) * 2.1 + 1);

export const G: React.FC<{
  x?: number;
  y?: number;
  s?: number;
  r?: number;
  o?: number;
  children: React.ReactNode;
}> = ({ x = 0, y = 0, s = 1, r = 0, o = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${Math.max(0, s)})`} opacity={o}>
    {children}
  </g>
);

// Lienzo de 1080x1920 con cámara: zoom y desplazamiento alrededor del centro de interés.
export const Stage: React.FC<{
  bg: string;
  zoom?: number;
  panX?: number;
  panY?: number;
  tilt?: number;
  back?: React.ReactNode;
  children: React.ReactNode;
}> = ({ bg, zoom = 1, panX = 0, panY = 0, tilt = 0, back, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ backgroundColor: bg, display: "block" }}>
    {back}
    <g transform={`translate(${540 + panX} ${700 + panY}) rotate(${tilt}) scale(${zoom}) translate(-540 -700)`}>{children}</g>
  </svg>
);

type Enter = "cut" | "iris" | "left" | "right" | "up" | "down" | "zoom";
const ENTER = 7;

const Entering: React.FC<{ enter: Enter; children: React.ReactNode }> = ({ enter, children }) => {
  const frame = useCurrentFrame();
  const t = enter === "cut" ? 1 : prog(frame, 0, ENTER, Easing.out(Easing.cubic));
  const off = (1 - t) * 100;
  const style: Record<Enter, React.CSSProperties> = {
    cut: {},
    iris: { clipPath: `circle(${t * 120}% at 50% 38%)` },
    left: { translate: `${-off}% 0` },
    right: { translate: `${off}% 0` },
    up: { translate: `0 ${off}%` },
    down: { translate: `0 ${-off}%` },
    zoom: { scale: mix(1.7, 1, t), opacity: Math.min(1, t * 2) },
  };
  return <AbsoluteFill style={style[enter]}>{children}</AbsoluteFill>;
};

// Un plano dentro de una escena. El anterior sigue debajo mientras entra el siguiente.
// Dentro, useCurrentFrame() empieza en 0.
export const Shot: React.FC<{
  name: string;
  from: number;
  to: number;
  enter?: Enter;
  children: React.ReactNode;
}> = ({ name, from, to, enter = "cut", children }) => (
  <Sequence name={name} from={from} durationInFrames={to - from + Math.max(ENTER, TRANSITION_FRAMES)}>
    <Entering enter={enter}>{children}</Entering>
  </Sequence>
);
