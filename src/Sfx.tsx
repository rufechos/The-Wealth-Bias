import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";

export const Sfx: React.FC<{ name: string; at?: number }> = ({ name, at = 0 }) => (
  <Sequence from={at} durationInFrames={30} layout="none" name={`SFX ${name}`}>
    <Audio src={staticFile(`audio/sfx/${name}.mp3`)} volume={0.3} />
  </Sequence>
);
