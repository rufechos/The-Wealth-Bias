import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Identidad del canal: negro carbón, blanco y verde esmeralda (igual que el logo).
export const C = {
  ink: "#090A0F",
  inkSoft: "#10261F",
  line: "#1C5A47",
  paper: "#FFFFFF",
  accent: "#10B981",
  gain: "#10B981",
  loss: "#FF6250",
} as const;

export const DISPLAY = "Archivo Black";
export const BODY = "Archivo";
export const TRANSITION_FRAMES = 8;

loadFont({ family: DISPLAY, url: staticFile("fonts/ArchivoBlack.woff2") });
loadFont({ family: BODY, url: staticFile("fonts/Archivo-Bold.woff2"), weight: "700" });
