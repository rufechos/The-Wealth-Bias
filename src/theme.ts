import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Identidad del canal: tinta de billete, papel y oro.
export const C = {
  ink: "#0C211B",
  inkSoft: "#17382E",
  line: "#2F6652",
  paper: "#F4EBD6",
  gold: "#F5B92E",
  gain: "#6BE0A2",
  loss: "#FF6250",
} as const;

export const DISPLAY = "Archivo Black";
export const BODY = "Archivo";
export const TRANSITION_FRAMES = 8;

loadFont({ family: DISPLAY, url: staticFile("fonts/ArchivoBlack.woff2") });
loadFont({ family: BODY, url: staticFile("fonts/Archivo-Bold.woff2"), weight: "700" });
