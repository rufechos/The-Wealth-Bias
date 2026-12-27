import { spring, useCurrentFrame, useVideoConfig } from "remotion";

// Entrada elástica en el fotograma `at`; con `until`, sale de escena en ese fotograma.
export const Pop: React.FC<{
  at?: number;
  until?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at = 0, until, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 170 } });
  const exit = until === undefined ? 0 : spring({ frame: frame - until, fps, config: { damping: 200 }, durationInFrames: 8 });
  return <div style={{ ...style, scale: Math.max(0, enter - exit) }}>{children}</div>;
};
