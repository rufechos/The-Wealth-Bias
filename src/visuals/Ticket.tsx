import { Ticket as TicketIcon } from "lucide-react";
import { useCurrentFrame } from "remotion";
import { BODY, C, DISPLAY } from "../theme";

export const Ticket: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        width: 780,
        height: 320,
        borderRadius: 28,
        display: "flex",
        overflow: "hidden",
        backgroundColor: C.paper,
        color: C.ink,
        rotate: `${Math.sin(frame / 16) * 2 - 3}deg`,
      }}
    >
      <div style={{ flex: 1, padding: "46px 48px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 88, lineHeight: 0.95 }}>
          SOLD
          <br />
          OUT
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 44 }}>Admit one</div>
      </div>
      <div
        style={{
          width: 240,
          backgroundColor: C.accent,
          borderLeft: `10px dashed ${C.ink}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <TicketIcon size={140} strokeWidth={2.2} />
      </div>
    </div>
  );
};
