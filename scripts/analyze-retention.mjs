// Cruza la curva de retención de YouTube con el guion, la voz y los planos del vídeo archivado.
// Uso: node scripts/analyze-retention.mjs <id del vídeo> <retention.csv> [carpeta de salida]
// CSV sin cabecera, una fila por punto: elapsedVideoTimeRatio,audienceWatchRatio,relativeRetentionPerformance
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [id, csv, out = `research/reviews/${id}`] = process.argv.slice(2);
if (!id || !csv) throw new Error("Uso: node scripts/analyze-retention.mjs <id> <retention.csv> [salida]");

const dir = `content/archive/${id}`;
const meta = JSON.parse(readFileSync(`${dir}/meta.json`, "utf8"));
const { scenes } = JSON.parse(readFileSync(`${dir}/timings.json`, "utf8"));

const points = readFileSync(csv, "utf8")
  .trim()
  .split("\n")
  .map((row) => row.split(",").map((v) => (v.trim() === "" || v.trim() === "null" ? NaN : Number(v))))
  .filter(([ratio, watch]) => Number.isFinite(ratio) && Number.isFinite(watch))
  .map(([ratio, watch, relative]) => ({ t: ratio * meta.seconds, watch, relative }))
  .sort((a, b) => a.t - b.t);
if (points.length < 20) throw new Error(`Solo hay ${points.length} puntos válidos: datos insuficientes para analizar.`);

let start = 0;
const words = [];
const bounds = scenes.map((scene, i) => {
  scene.words.forEach((w) => words.push({ text: w.text, start: start + w.start, end: start + w.end }));
  const bound = { scene: i + 1, from: start, to: start + scene.durationInFrames / 30 };
  start = bound.to;
  return bound;
});

// Interpolación lineal entre los dos puntos medidos más cercanos.
const watchAt = (t) => {
  const next = points.findIndex((p) => p.t >= t);
  if (next === -1) return points[points.length - 1].watch;
  if (next === 0) return points[0].watch;
  const [a, b] = [points[next - 1], points[next]];
  return a.watch + ((b.watch - a.watch) * (t - a.t)) / (b.t - a.t);
};
const pct = (v) => Number((v * 100).toFixed(1));
const context = (from, to) => ({
  from: Number(from.toFixed(1)),
  to: Number(to.toFixed(1)),
  changePoints: pct(watchAt(to) - watchAt(from)),
  scene: bounds.find((b) => from < b.to)?.scene ?? bounds.length,
  shot: meta.shots.filter((s) => s <= from + 0.1).length,
  secondsIntoShot: Number((from - meta.shots.filter((s) => s <= from + 0.1).pop()).toFixed(1)),
  heard: words.filter((w) => w.end > from && w.start < to).map((w) => w.text).join(" "),
});

// Caídas en ventanas de 1,5 s que no se solapan, de mayor a menor. Se excluye el último segundo:
// ahí la bajada es normal y no indica un fallo.
const WINDOW = 1.5;
const windows = [];
for (let t = 0; t + WINDOW <= meta.seconds - 1; t += 0.25) windows.push([t, watchAt(t + WINDOW) - watchAt(t)]);
const pick = (list) => {
  const chosen = [];
  for (const [t] of list) {
    if (chosen.length < 4 && chosen.every((c) => Math.abs(c - t) >= WINDOW)) chosen.push(t);
  }
  return chosen.map((t) => context(t, t + WINDOW));
};
const drops = pick(windows.filter(([, d]) => d < 0).sort((a, b) => a[1] - b[1]));
const peaks = pick(windows.filter(([, d]) => d > 0).sort((a, b) => b[1] - a[1]));
const relative = points.filter((p) => Number.isFinite(p.relative));

const report = {
  id,
  youtubeId: meta.youtubeId,
  points: points.length,
  retention: {
    at1s: pct(watchAt(1)),
    at3s: pct(watchAt(3)),
    at25: pct(watchAt(meta.seconds * 0.25)),
    at50: pct(watchAt(meta.seconds * 0.5)),
    at75: pct(watchAt(meta.seconds * 0.75)),
    end: pct(watchAt(meta.seconds - 0.5)),
    averageCurve: pct(points.reduce((sum, p) => sum + p.watch, 0) / points.length),
    relativeAverage: relative.length ? Number((relative.reduce((s, p) => s + p.relative, 0) / relative.length).toFixed(2)) : null,
  },
  medianChangePerWindow: pct(windows.map(([, d]) => d).sort((a, b) => a - b)[Math.floor(windows.length / 2)]),
  scenes: bounds.map((b) => ({ scene: b.scene, from: Number(b.from.toFixed(1)), to: Number(b.to.toFixed(1)), changePoints: pct(watchAt(b.to) - watchAt(b.from)) })),
  drops,
  peaks,
};

mkdirSync(out, { recursive: true });
writeFileSync(`${out}/retention.json`, JSON.stringify(report, null, 2) + "\n");
// Tres fotogramas por caída (antes, durante, después) para ver qué había en pantalla.
drops.forEach((d, i) => {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(d.from), "-i", `${dir}/preview.mp4`, "-vf", "fps=2,tile=3x1", "-frames:v", "1", `${out}/drop-${i + 1}.jpg`]);
});
console.log(JSON.stringify(report, null, 2));
