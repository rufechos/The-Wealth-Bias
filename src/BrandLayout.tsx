import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import { C } from "./theme";
import type { SceneTiming } from "./types";

// Márgenes que la interfaz de Shorts no tapa (título abajo, botones a la derecha).
export const SAFE = { top: 200, bottom: 460, left: 80, right: 130 } as const;

// Roseta de billete: 36 elipses giradas que rotan despacio.
const Guilloche: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <svg
        width={1900}
        height={1900}
        viewBox="-500 -500 1000 1000"
        style={{ flexShrink: 0, opacity: 0.9, rotate: `${frame * 0.12}deg` }}
      >
        {new Array(36).fill(0).map((_, i) => (
          <ellipse
            key={i}
            rx={480}
            ry={210}
            fill="none"
            stroke={C.line}
            strokeWidth={1.1}
            transform={`rotate(${i * 5})`}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const BrandLayout: React.FC<{ timing: SceneTiming; children: React.ReactNode }> = ({ timing, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Guilloche />
      <AbsoluteFill
        style={{ background: `radial-gradient(circle at 50% 42%, ${C.inkSoft}CC 0%, ${C.ink}66 60%, ${C.ink}CC 100%)` }}
      />
      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          left: SAFE.left,
          right: SAFE.right,
          height: 850,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          scale: interpolate(frame, [0, durationInFrames], [1, 1.07], { extrapolateRight: "clamp" }),
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          right: SAFE.right,
          bottom: SAFE.bottom,
          height: 340,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Captions words={timing.words} keywords={timing.keywords} />
      </div>
      <Audio src={staticFile(timing.audio)} volume={1} />
    </AbsoluteFill>
  );
};
