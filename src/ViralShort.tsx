import { AbsoluteFill, Sequence } from "remotion";
import { VoiceLine } from "./BrandLayout";
import { Music } from "./Music";
import { DarkScenes } from "./scenes/dark";
import { Sfx } from "./Sfx";
import { C } from "./theme";
import { global as g, sceneStart, scenes } from "./timing";

const S = "oscuridad/";

// [sonido, fotograma, volumen, segundos]. El fotograma es el de la acción que lo provoca.
const SOUNDS: [string, number, number, number][] = [
  ["switch.wav", g(0, "dark") - 6, 0.7, 0.7],
  ["bigwhoosh.wav", g(0, "didn't") - 14, 0.35, 1.2],
  ["stamp.wav", g(0, "bill"), 0.8, 0.5],
  ["growl.mp3", sceneStart(1), 0.35, 1.3],
  ["boing.wav", g(2, "what"), 0.4, 0.8],
  ["steps.wav", g(2, "pitch"), 0.4, 0.9],
  ["bonk.wav", g(2, "either"), 0.9, 0.6],
  ["bigwhoosh.wav", sceneStart(3) - 4, 0.4, 1.8],
  ["ding.wav", sceneStart(4), 0.35, 1],
  ["steps.wav", g(4, "bathroom"), 0.45, 1.6],
  ["creak.wav", g(5, "closet") - 14, 0.55, 1.2],
  ["pages.wav", g(5, "twelve") - 8, 0.6, 0.9],
  ["stamp.wav", g(5, "years"), 0.7, 0.5],
  ["register.wav", g(5, "rent") - 58, 0.35, 2.8],
  ["scratch.wav", sceneStart(6) - 22, 0.4, 1],
  ["whoosh.wav", g(7, "ankle") - 6, 0.5, 0.4],
  ["grab.wav", g(7, "ankle"), 0.9, 0.4],
  ["bubble.wav", g(7, "perfect"), 0.5, 0.4],
  ["knuckles.wav", g(7, "killing") - 44, 0.6, 1.8],
  ["heartbeat.wav", sceneStart(8), 0.5, 1.7],
  ["boing.wav", g(9, "scared"), 0.35, 0.8],
  ["whimper.mp3", sceneStart(10) + 4, 0.25, 1.6],
  ["switch.wav", g(10, "with") - 6, 0.6, 0.7],
];

export const ViralShort: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Music track="spooky-comedy" />
    <DarkScenes />
    {scenes.map((scene, i) => (
      <Sequence
        key={scene.audio}
        name={`Voz ${i + 1}`}
        from={sceneStart(i)}
        durationInFrames={scene.durationInFrames}
      >
        <VoiceLine timing={scene} />
      </Sequence>
    ))}
    {SOUNDS.map(([name, at, volume, seconds]) => (
      <Sfx
        key={`${name}${at}`}
        name={S + name}
        at={Math.max(0, at)}
        volume={volume}
        seconds={seconds}
      />
    ))}
  </AbsoluteFill>
);
