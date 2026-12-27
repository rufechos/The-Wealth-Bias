import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";

export const Sfx: React.FC<{
  name: string;
  at?: number;
  volume?: number;
  seconds?: number;
}> = ({ name, at = 0, volume = 0.3, seconds = 1 }) => (
  <Sequence
    from={at}
    durationInFrames={Math.round(seconds * 30)}
    layout="none"
    name={`SFX ${name}`}
  >
    <Audio
      src={staticFile(`audio/sfx/${name.includes(".") ? name : `${name}.mp3`}`)}
      volume={volume}
    />
  </Sequence>
);
