import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Banknote, Brain, CreditCard, Gavel, Hand, Nfc, UserRound } from "lucide-react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLayout } from "./BrandLayout";
import { Sfx } from "./Sfx";
import { BODY, C, DISPLAY, TRANSITION_FRAMES } from "./theme";
import { at, sceneFrames, scenes } from "./timing";
import { Bars } from "./visuals/Bars";
import { Counter } from "./visuals/Counter";
import { IconBadge } from "./visuals/IconBadge";
import { Pop } from "./visuals/Pop";
import { Ticket } from "./visuals/Ticket";

const timing = linearTiming({ durationInFrames: TRANSITION_FRAMES });

const label = { fontFamily: BODY, fontWeight: 700, fontSize: 48, color: C.paper } as const;
const row = { display: "flex", alignItems: "center", justifyContent: "center" } as const;

const PRICES = { height: 330, marginTop: 70, gap: 60, ...row } as const;

const Price: React.FC<{ from: number; amount: number; name: string; color: string }> = ({ from, amount, name, color }) => (
  <Pop at={from} style={{ width: 390, textAlign: "center" }}>
    <Counter to={amount} prefix="$" color={color} size={190} delay={from} frames={14} />
    <div style={{ ...label, marginTop: 18 }}>{name}</div>
  </Pop>
);

const Hook: React.FC = () => (
  <>
    <Ticket />
    <div style={PRICES}>
      <Price from={at(0, "twenty-nine")} amount={29} name="Cash" color={C.gain} />
      <Price from={at(0, "sixty-one")} amount={61} name="Credit card" color={C.loss} />
    </div>
  </>
);

const Bidders: React.FC<{ from: number; turn: number; color: string; children: React.ReactNode }> = ({
  from,
  turn,
  color,
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width: 380 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", rowGap: 24, justifyItems: "center" }}>
        {new Array(6).fill(0).map((_, i) => (
          <Pop key={i} at={from + i * 4}>
            <UserRound size={104} strokeWidth={2.6} color={frame >= turn + i * 2 ? color : C.paper} />
          </Pop>
        ))}
      </div>
      <div style={{ ...row, height: 200, marginTop: 24 }}>{children}</div>
    </div>
  );
};

const Auction: React.FC = () => {
  const frame = useCurrentFrame();
  const hit = at(1, "auction");
  const swing = interpolate(frame, [hit - 12, hit - 5, hit, hit + 10], [0, 35, -30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <div style={{ rotate: `${swing}deg`, marginBottom: 50 }}>
        <IconBadge icon={Gavel} size={230} />
      </div>
      <div style={{ display: "flex", gap: 70 }}>
        <Bidders from={at(1, "sold-out")} turn={at(1, "half")} color={C.gain}>
          <Pop at={at(1, "cash")}>
            <Banknote size={170} color={C.gain} />
          </Pop>
        </Bidders>
        <Bidders from={at(1, "sold-out") + 12} turn={at(1, "other")} color={C.loss}>
          <Pop at={at(1, "card")}>
            <CreditCard size={170} color={C.loss} />
          </Pop>
        </Bidders>
      </div>
    </>
  );
};

const Result: React.FC = () => (
  <>
    <div style={{ height: 120, ...row }}>
      <Pop at={at(2, "twice")} style={{ fontFamily: DISPLAY, fontSize: 88, color: C.paper }}>
        2.1x the bid
      </Pop>
    </div>
    <Bars
      height={430}
      delay={12}
      stagger={at(2, "card") - 12}
      bars={[
        { label: "Cash", value: 29, display: "$29", color: C.gain },
        { label: "Card", value: 61, display: "$61", color: C.loss },
      ]}
    />
    <div style={{ ...label, fontSize: 36, marginTop: 24 }}>Average bid. Prelec & Simester, 2001</div>
  </>
);

const BrainScan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fire = at(3, "fired");
  const lit = spring({ frame: frame - fire, fps, config: { damping: 12 } });
  const scan = 50 + 46 * Math.sin(frame / 9);
  return (
    <>
      <div style={{ position: "relative", width: 480, height: 480, ...row }}>
        {[0, 15, 30].map((offset) => {
          const age = frame - fire - offset;
          const progress = age < 0 ? 0 : (age % 45) / 45;
          return (
            <div
              key={offset}
              style={{
                position: "absolute",
                inset: 40,
                borderRadius: "50%",
                border: `10px solid ${C.accent}`,
                opacity: age < 0 ? 0 : 1 - progress,
                scale: 0.8 + progress * 0.8,
              }}
            />
          );
        })}
        <Brain
          size={400}
          strokeWidth={1.7}
          color={frame >= fire ? C.accent : C.paper}
          style={{ scale: 1 + lit * 0.1 + Math.sin(frame / 7) * 0.02 }}
        />
        <div
          style={{
            position: "absolute",
            left: 20,
            right: 20,
            top: `${scan}%`,
            height: 8,
            borderRadius: 4,
            backgroundColor: C.accent,
            opacity: frame < fire ? 1 : 0,
          }}
        />
      </div>
      <div style={{ position: "relative", height: 210, width: 800, marginTop: 20 }}>
        <Pop at={at(3, "paying")} until={at(3, "whatever") - 6} style={{ position: "absolute", inset: 0, ...row }}>
          <CreditCard size={200} color={C.paper} />
        </Pop>
        <div style={{ position: "absolute", inset: 0, gap: 60, ...row }}>
          {["$", "$$", "$$$"].map((price, i) => (
            <Pop key={price} at={at(3, "whatever") + i * 8} style={{ fontFamily: DISPLAY, fontSize: 130, color: C.accent }}>
              {price}
            </Pop>
          ))}
        </div>
      </div>
      <div style={{ ...label, fontSize: 36 }}>Banker et al., 2021</div>
    </>
  );
};

const PushToBuy: React.FC = () => {
  const frame = useCurrentFrame();
  const press = at(4, "buy");
  const down = interpolate(frame, [press - 4, press, press + 8], [0, 26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <Pop>
        <div
          style={{
            width: 640,
            height: 390,
            borderRadius: 40,
            backgroundColor: C.paper,
            padding: 48,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            color: C.ink,
            rotate: `${-6 + Math.sin(frame / 12) * 3}deg`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ width: 110, height: 84, borderRadius: 16, backgroundColor: C.accent }} />
            <Nfc size={90} />
          </div>
          <div style={{ fontFamily: DISPLAY, fontSize: 60 }}>•••• •••• ••••</div>
        </div>
      </Pop>
      <div style={{ height: 270, marginTop: 70 }}>
        <Pop at={at(4, "it")}>
          <div style={{ backgroundColor: "#0A6B4B", borderRadius: 50, paddingBottom: 30 }}>
            <div
              style={{
                fontFamily: DISPLAY,
                fontSize: 140,
                lineHeight: 1,
                padding: "40px 130px",
                borderRadius: 50,
                backgroundColor: C.accent,
                color: C.ink,
                translate: `0 ${down}px`,
              }}
            >
              BUY
            </div>
          </div>
        </Pop>
      </div>
    </>
  );
};

const Question: React.FC = () => {
  const cash = at(5, "would");
  const loop = at(5, "you", 1);
  return (
    <div style={{ position: "relative", width: 870, height: 850 }}>
      <Pop until={cash - 6} style={{ position: "absolute", inset: 0, ...row }}>
        <IconBadge icon={Nfc} size={420} />
      </Pop>
      <Pop
        at={cash}
        until={loop - 6}
        style={{ position: "absolute", inset: 0, flexDirection: "column", ...row }}
      >
        <Banknote size={330} color={C.accent} strokeWidth={1.8} />
        <Hand size={260} color={C.paper} strokeWidth={1.8} style={{ marginTop: -30 }} />
      </Pop>
      {/* Mismo encuadre que el inicio de la escena 1, para que el vídeo enlace consigo mismo. */}
      <Pop at={loop} style={{ position: "absolute", inset: 0, flexDirection: "column", ...row }}>
        <Ticket />
        <div style={PRICES} />
      </Pop>
    </div>
  );
};

export const ViralShort: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="1 Hook" durationInFrames={sceneFrames(0)}>
      <BrandLayout timing={scenes[0]}>
        <Hook />
        <Sfx name="pop" at={at(0, "twenty-nine")} />
        <Sfx name="pop" at={at(0, "sixty-one")} />
      </BrandLayout>
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
    <TransitionSeries.Sequence name="2 Auction" durationInFrames={sceneFrames(1)}>
      <BrandLayout timing={scenes[1]}>
        <Auction />
        <Sfx name="whoosh" />
        <Sfx name="gavel" at={at(1, "auction")} />
      </BrandLayout>
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom" })} timing={timing} />
    <TransitionSeries.Sequence name="3 Result" durationInFrames={sceneFrames(2)}>
      <BrandLayout timing={scenes[2]}>
        <Result />
        <Sfx name="whoosh" at={at(2, "card")} />
        <Sfx name="pop" at={at(2, "twice")} />
      </BrandLayout>
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
    <TransitionSeries.Sequence name="4 Brain scan" durationInFrames={sceneFrames(3)}>
      <BrandLayout timing={scenes[3]}>
        <BrainScan />
        <Sfx name="whoosh" />
        <Sfx name="pop" at={at(3, "fired")} />
      </BrandLayout>
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={timing} />
    <TransitionSeries.Sequence name="5 Push to buy" durationInFrames={sceneFrames(4)}>
      <BrandLayout timing={scenes[4]}>
        <PushToBuy />
        <Sfx name="pop" at={at(4, "buy")} />
      </BrandLayout>
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={timing} />
    <TransitionSeries.Sequence name="6 Question and loop" durationInFrames={sceneFrames(5)}>
      <BrandLayout timing={scenes[5]}>
        <Question />
        <Sfx name="whoosh" at={at(5, "would")} />
        <Sfx name="pop" at={at(5, "you", 1)} />
      </BrandLayout>
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
