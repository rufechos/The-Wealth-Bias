import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { BrandLayout } from "./BrandLayout";
import { Music } from "./Music";
import { AuctionScene } from "./scenes/auction";
import { BrainScene } from "./scenes/brain";
import { HookScene } from "./scenes/hook";
import { CardScene, LoopScene } from "./scenes/payoff";
import { ResultScene, TopBiddersScene } from "./scenes/result";
import { Sfx } from "./Sfx";
import { TRANSITION_FRAMES } from "./theme";
import { at, sceneFrames, scenes } from "./timing";

const timing = linearTiming({ durationInFrames: TRANSITION_FRAMES });

export const ViralShort: React.FC = () => (
  <>
    <Music />
    <TransitionSeries>
      <TransitionSeries.Sequence
        name="1 Hook"
        durationInFrames={sceneFrames(0)}
      >
        <BrandLayout timing={scenes[0]}>
          <HookScene />
          <Sfx name="pop" at={at(0, "same")} />
          <Sfx name="whoosh" at={at(0, "twenty-nine") - 4} />
          <Sfx name="whoosh" at={at(0, "sixty-one") - 5} />
        </BrandLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="2 Subasta"
        durationInFrames={sceneFrames(1)}
      >
        <BrandLayout timing={scenes[1]}>
          <AuctionScene />
          <Sfx name="gavel" at={at(1, "auction")} />
          <Sfx name="whoosh" at={at(1, "sold-out") - 2} />
          <Sfx name="pop" at={at(1, "cash")} />
          <Sfx name="pop" at={at(1, "card")} />
        </BrandLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={wipe({ direction: "from-bottom" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="3 Resultado"
        durationInFrames={sceneFrames(2)}
      >
        <BrandLayout timing={scenes[2]}>
          <ResultScene />
          <Sfx name="gavel" at={at(2, "auction")} />
          <Sfx name="whoosh" at={at(2, "card")} />
          <Sfx name="pop" at={at(2, "twice")} />
        </BrandLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="4 Mejores postores"
        durationInFrames={sceneFrames(3)}
      >
        <BrandLayout timing={scenes[3]}>
          <TopBiddersScene />
          <Sfx name="pop" at={at(3, "fifty-three")} />
          <Sfx name="whoosh" at={at(3, "hundred")} />
        </BrandLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="5 Cerebro"
        durationInFrames={sceneFrames(4)}
      >
        <BrandLayout timing={scenes[4]}>
          <BrainScene />
          <Sfx name="pop" at={at(4, "stranger")} />
          <Sfx name="whoosh" at={at(4, "card")} />
          <Sfx name="pop" at={at(4, "whatever")} />
        </BrandLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={wipe({ direction: "from-left" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="6 Comprar"
        durationInFrames={sceneFrames(5)}
      >
        <BrandLayout timing={scenes[5]}>
          <CardScene />
          <Sfx name="pop" at={at(5, "pay")} />
          <Sfx name="gavel" at={at(5, "buy")} />
        </BrandLayout>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={timing}
      />
      <TransitionSeries.Sequence
        name="7 Pregunta y bucle"
        durationInFrames={sceneFrames(6)}
      >
        <BrandLayout timing={scenes[6]}>
          <LoopScene />
          <Sfx name="pop" at={at(6, "ask")} />
          <Sfx name="whoosh" at={at(6, "would") - 3} />
          <Sfx name="pop" at={at(6, "paying")} />
          <Sfx name="whoosh" at={at(6, "for", 1) - 3} />
        </BrandLayout>
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </>
);
