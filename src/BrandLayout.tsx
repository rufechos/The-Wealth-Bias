import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { Captions } from "./Captions";
import { C } from "./theme";
import type { SceneTiming } from "./types";

// Contenedor de marca: voz, subtítulos y márgenes seguros. Cada plano pinta su propio escenario.
// Lo importante va entre y=200 e y=1080; debajo están los subtítulos y la interfaz de Shorts.
export const SAFE = { top: 200, bottom: 440, left: 80, right: 130 } as const;

// Voz y subtítulos de una frase o escena.
export const VoiceLine: React.FC<{ timing: SceneTiming }> = ({ timing }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        right: SAFE.right,
        bottom: SAFE.bottom,
        height: 340,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Captions words={timing.words} keywords={timing.keywords} color={SPEAKER_COLOR[timing.speaker ?? ""]} />
    </div>
    <Audio src={staticFile(timing.audio)} volume={1} />
  </>
);

// Cada personaje habla en su color para que se sepa quién es sin mirar.
const SPEAKER_COLOR: Record<string, string | undefined> = { dark: "#CDB8FF" };

export const BrandLayout: React.FC<{ timing: SceneTiming; children: React.ReactNode }> = ({ timing, children }) => (
  <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
    {children}
    <VoiceLine timing={timing} />
  </AbsoluteFill>
);
