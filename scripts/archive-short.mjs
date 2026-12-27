// Guarda lo necesario para analizar un Short después de publicarlo.
// Uso: node scripts/archive-short.mjs <youtubeId> <fecha ISO de publicación>
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [youtubeId, publishedAt] = process.argv.slice(2);
if (!/^[\w-]{11}$/.test(youtubeId ?? "") || Number.isNaN(Date.parse(publishedAt ?? ""))) {
  throw new Error("Uso: node scripts/archive-short.mjs <youtubeId> <fecha ISO>");
}

const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const short = read("content/short.json");
const timings = read("src/data/timings.json");
const metadata = read("out/metadata.json");
if (short.id !== timings.id) throw new Error("content/short.json y timings.json son de vídeos distintos.");

const dir = `content/archive/${short.id}`;
mkdirSync(dir, { recursive: true });
copyFileSync("content/short.json", `${dir}/short.json`);
copyFileSync("src/data/timings.json", `${dir}/timings.json`);
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "out/short-final.mp4", "-vf", "scale=270:-2", "-r", "15", "-crf", "30", "-c:a", "aac", "-b:a", "48k", `${dir}/preview.mp4`]);

// Cambios de plano detectados en la imagen, con al menos 0,5 s entre ellos.
const { stderr } = spawnSync("ffmpeg", ["-hide_banner", "-i", `${dir}/preview.mp4`, "-vf", "select='gt(scene,0.25)',showinfo", "-f", "null", "-"]);
const cuts = [0];
for (const [, t] of stderr.toString().matchAll(/pts_time:([\d.]+)/g)) {
  if (Number(t) - cuts[cuts.length - 1] >= 0.5) cuts.push(Number(Number(t).toFixed(2)));
}

const seconds = timings.scenes.reduce((sum, s) => sum + s.durationInFrames, 0) / 30;
const words = timings.scenes.flatMap((s) => s.words).length;
const published = new Date(publishedAt);
const meta = {
  id: short.id,
  youtubeId,
  title: metadata.title,
  publishedAt: published.toISOString(),
  madrid: published.toLocaleString("es-ES", { timeZone: "Europe/Madrid", weekday: "long", hour: "2-digit", minute: "2-digit" }),
  hook: short.scenes[0].text,
  seconds: Number(seconds.toFixed(1)),
  words,
  wordsPerSecond: Number((words / seconds).toFixed(2)),
  scenes: timings.scenes.length,
  shots: cuts,
  secondsPerShot: Number((seconds / cuts.length).toFixed(2)),
  experiment: short.experiment ?? null,
  prediction: short.prediction ?? null,
};
writeFileSync(`${dir}/meta.json`, JSON.stringify(meta, null, 2) + "\n");
console.log(meta);
