import { Composition } from "remotion";
import timings from "./data/timings.json";
import { ViralShort } from "./ViralShort";

const totalFrames = timings.scenes.reduce((sum, scene) => sum + scene.durationInFrames, 0);

export const RemotionRoot: React.FC = () => (
  <Composition id="ViralShort" component={ViralShort} durationInFrames={totalFrames} fps={30} width={1080} height={1920} />
);
