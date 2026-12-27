import { Audio } from "@remotion/media";
import { interpolate, Sequence, staticFile } from "remotion";
import timings from "./data/timings.json";
import { sceneStart } from "./timing";

const BASE = 0.209; // Unos 10 LU por debajo de la voz: se nota en el móvil sin tapar las palabras.
const GAP = 1.6; // Sube un poco en los respiros entre frases.

const speech = timings.scenes.flatMap((scene, i) =>
  scene.words.map((w) => [sceneStart(i) + w.start * 30, sceneStart(i) + w.end * 30] as const),
);

const volume = (frame: number) => {
  const distance = Math.min(...speech.map(([a, b]) => (frame < a ? a - frame : frame > b ? frame - b : 0)));
  return BASE * interpolate(distance, [1, 5], [1, GAP], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

export const Music: React.FC<{ track?: string }> = ({ track = "bed" }) => (
  <Sequence name="Música" layout="none">
    <Audio src={staticFile(`audio/music/${track}.mp3`)} loop volume={volume} />
  </Sequence>
);
