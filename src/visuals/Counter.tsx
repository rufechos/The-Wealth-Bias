import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, DISPLAY } from "../theme";

export const Counter: React.FC<{
  to: number;
  from?: number;
  prefix?: string;
  suffix?: string;
  color?: string;
  size?: number;
  delay?: number;
  frames?: number;
  decimals?: number;
}> = ({ to, from = 0, prefix = "", suffix = "", color = C.paper, size = 200, delay = 0, frames = 28, decimals = 0 }) => {
  const frame = useCurrentFrame();
  const value = interpolate(frame, [delay, delay + frames], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const text = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <div
      style={{ fontFamily: DISPLAY, fontSize: size, lineHeight: 1, color, fontVariantNumeric: "tabular-nums" }}
    >
      {prefix}
      {text}
      {suffix}
    </div>
  );
};
