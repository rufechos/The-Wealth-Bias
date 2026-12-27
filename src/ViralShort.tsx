import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Lock, TrendingDown, TrendingUp } from "lucide-react";
import { BrandLayout } from "./BrandLayout";
import timings from "./data/timings.json";
import { Sfx } from "./Sfx";
import { BODY, C, TRANSITION_FRAMES } from "./theme";
import { Bars } from "./visuals/Bars";
import { Counter } from "./visuals/Counter";
import { Curve } from "./visuals/Curve";
import { IconBadge } from "./visuals/IconBadge";

const { scenes } = timings;

// Cada escena dura su audio más el solape de la transición, así que la voz nunca se pisa
// y el total coincide con la suma de los audios.
const sceneFrames = (i: number) => scenes[i].durationInFrames + (i < scenes.length - 1 ? TRANSITION_FRAMES : 0);

const timing = linearTiming({ durationInFrames: TRANSITION_FRAMES });

// DEMO: sustituye las escenas en cada vídeo nuevo. Debe haber una por entrada de content/short.json.
export const ViralShort: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="1 Hook" durationInFrames={sceneFrames(0)}>
      <BrandLayout timing={scenes[0]}>
        <IconBadge icon={TrendingDown} color={C.loss} />
        <div style={{ height: 50 }} />
        <Counter to={50} prefix="-$" color={C.loss} size={270} delay={4} />
        <Sfx name="pop" at={4} />
      </BrandLayout>
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
    <TransitionSeries.Sequence name="2 Loss aversion" durationInFrames={sceneFrames(1)}>
      <BrandLayout timing={scenes[1]}>
        <Bars
          delay={8}
          stagger={45}
          bars={[
            { label: "Gain", value: 1, display: "1x", color: C.gain },
            { label: "Loss", value: 2, display: "~2x", color: C.loss },
          ]}
        />
        <Sfx name="whoosh" />
        <Sfx name="pop" at={53} />
      </BrandLayout>
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom" })} timing={timing} />
    <TransitionSeries.Sequence name="3 Payoff" durationInFrames={sceneFrames(2)}>
      <BrandLayout timing={scenes[2]}>
        <div style={{ display: "flex", gap: 60, marginBottom: 60 }}>
          <IconBadge icon={Lock} color={C.loss} size={200} delay={6} />
          <IconBadge icon={TrendingUp} color={C.gain} size={200} delay={40} />
        </div>
        <Curve points={[0.8, 0.68, 0.74, 0.5, 0.56, 0.3, 0.36, 0.1]} color={C.loss} delay={8} frames={60} />
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 48, color: C.paper, marginTop: 40 }}>
          The stock you won't sell
        </div>
        <Sfx name="whoosh" />
      </BrandLayout>
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
