// Renderiza el Short y normaliza el volumen a -14 LUFS, la referencia de YouTube.
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";

const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });
const raw = "out/raw.mp4";

run("npx", ["remotion", "render", "src/index.ts", "ViralShort", raw, "--concurrency=100%", "--log=error"]);
run("ffmpeg", [
  "-v", "error", "-y", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-2:LRA=11,aresample=192000,alimiter=limit=0.82:level=false",
  "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "out/short-final.mp4",
]);
rmSync(raw);
