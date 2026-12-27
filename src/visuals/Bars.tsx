import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, DISPLAY } from "../theme";

type Bar = { label: string; value: number; display: string; color: string };

export const Bars: React.FC<{ bars: Bar[]; height?: number; delay?: number; stagger?: number }> = ({
  bars,
  height = 520,
  delay = 0,
  stagger = 12,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const max = Math.max(...bars.map((b) => b.value));

  return (
    <div style={{ display: "flex", gap: 70, alignItems: "flex-end", height: height + 200 }}>
      {bars.map((bar, i) => {
        const grow = spring({
          frame: frame - delay - i * stagger,
          fps,
          config: { damping: 13, stiffness: 90 },
        });
        return (
          <div key={bar.label} style={{ width: 270, textAlign: "center" }}>
            <div style={{ fontFamily: DISPLAY, fontSize: 96, color: bar.color, opacity: Math.min(1, grow * 1.5) }}>
              {bar.display}
            </div>
            <div style={{ height: (bar.value / max) * height * grow, backgroundColor: bar.color, borderRadius: 14 }} />
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 48, color: C.paper, marginTop: 20 }}>
              {bar.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
