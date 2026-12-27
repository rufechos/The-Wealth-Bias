import type { LucideIcon } from "lucide-react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";

export const IconBadge: React.FC<{ icon: LucideIcon; color?: string; size?: number; delay?: number }> = ({
  icon: Icon,
  color = C.accent,
  size = 260,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 150 } });

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        scale: enter,
        rotate: `${(1 - enter) * -40 + Math.sin(frame / 14) * 3}deg`,
      }}
    >
      <Icon size={size * 0.56} color={C.ink} strokeWidth={2.4} />
    </div>
  );
};
