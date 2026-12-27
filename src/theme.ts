import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Identidad del canal: negro carbón, blanco y verde esmeralda (igual que el logo).
export const C = {
  ink: "#090A0F",
  night: "#14203A",
  slate: "#232838",
  paper: "#FFFFFF",
  mint: "#C9F7E1",
  accent: "#10B981",
  gain: "#10B981",
  deep: "#0A7A56",
  loss: "#FF6250",
  lossDeep: "#D63F30",
  ball: "#F28C38",
  word: "#FFD23F", // Palabra clave de los subtítulos: se lee sobre cualquier escenario.
} as const;

export const DISPLAY = "Archivo Black";
export const BODY = "Archivo";
export const TRANSITION_FRAMES = 8;

loadFont({ family: DISPLAY, url: staticFile("fonts/ArchivoBlack.woff2") });
loadFont({ family: BODY, url: staticFile("fonts/Archivo-Bold.woff2"), weight: "700" });
