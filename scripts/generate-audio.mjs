// Lee content/short.json, genera la voz y los efectos con ElevenLabs y escribe src/data/timings.json.
// Clave: en la nube la inyecta el proxy del entorno; en local, exporta ELEVENLABS_API_KEY.
// Nunca escribas la clave en este repositorio.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  // El fetch de Node solo usa el proxy si esta variable existe al arrancar.
  const { status } = spawnSync(process.execPath, process.argv.slice(1), {
    stdio: "inherit",
    env: { ...process.env, NODE_USE_ENV_PROXY: "1" },
  });
  process.exit(status ?? 1);
}

const FPS = 30;
const VOICES = {
  brian: "nPczCjzI2devNBz1zQrb", // Documental
  you: "TX3LPaxmHKxFdv7VOQHJ", // Liam: narrador con descaro
  dark: "N2lVS1w4EtoT3dr4eOWO", // Callum: la oscuridad
};
const API = "https://api.elevenlabs.io/v1";
const AUDIO = "public/audio";
const SFX = `${AUDIO}/sfx`;
const TEMPO = 1.1; // Acelera la voz sin cambiar el tono.
const MAX_PAUSE = 0.14; // Segundos: toda pausa más larga se recorta a esto.
const TAIL = 0.05; // Silencio que queda al final de cada escena.

const post = async (path, body) => {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "proxy-injected",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${path}: ${res.status} ${await res.text()}`);
  return res;
};

const probe = (file) =>
  Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file])
      .toString()
      .trim(),
  );

const toWords = ({ characters, character_start_times_seconds: s, character_end_times_seconds: e }) => {
  const words = [];
  let word = null;
  let tag = false;
  characters.forEach((c, i) => {
    // Las indicaciones entre corchetes no se pronuncian ni se subtitulan.
    if (c === "[") tag = true;
    if (tag) {
      if (c === "]") tag = false;
      return;
    }
    if (/\s/.test(c)) {
      word = null;
      return;
    }
    if (!word) words.push((word = { text: "", start: s[i], end: e[i] }));
    word.text += c;
    word.end = e[i];
  });
  return words;
};

const silences = (file) => {
  const { stderr } = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", `silencedetect=noise=-45dB:d=${TAIL}`, "-f", "null", "-"]);
  const log = stderr.toString();
  const starts = [...log.matchAll(/silence_start: ([\d.-]+)/g)].map((m) => Math.max(0, Number(m[1])));
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  return starts.map((start, i) => [start, ends[i] ?? Infinity]);
};

// Recorta los silencios y devuelve una función que traslada los tiempos originales a los nuevos.
const tighten = (input, output) => {
  const total = probe(input);
  const cuts = silences(input).flatMap(([start, rawEnd]) => {
    const end = Math.min(rawEnd, total);
    const keep = start < 0.05 ? 0 : total - end < 0.15 ? TAIL : MAX_PAUSE;
    if (end - start <= keep) return [];
    // El final de la escena se corta entero; en el resto se reparte la pausa a ambos lados.
    return keep === MAX_PAUSE ? [[start + keep / 2, end - keep / 2]] : keep ? [[start + keep, total]] : [[start, end]];
  });
  const removed = cuts.map(([a, b]) => `between(t,${a.toFixed(4)},${b.toFixed(4)})`).join("+") || "0";
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-af", `asetnsamples=64,aselect='not(${removed})',asetpts=N/SR/TB,atempo=${TEMPO}`, "-b:a", "192k", output]);
  return (t) => (t - cuts.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(t, b) - a), 0)) / TEMPO;
};

const short = JSON.parse(readFileSync("content/short.json", "utf8"));
mkdirSync(SFX, { recursive: true });
mkdirSync("out", { recursive: true });

const generated = [];
for (const scene of short.scenes) {
  const voice = VOICES[scene.speaker ?? "brian"];
  if (!voice) throw new Error(`Voz desconocida: ${scene.speaker}`);
  const res = await post(`/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
    text: scene.voice ?? scene.text, // `voice` lleva las indicaciones de interpretación: [curious], [shocked]...
    model_id: "eleven_v3",
    voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.4 },
  });
  generated.push(await res.json());
}

// Solo se borra el audio anterior cuando ya está toda la voz nueva.
for (const f of readdirSync(AUDIO)) if (f.endsWith(".mp3")) rmSync(`${AUDIO}/${f}`);

const scenes = generated.map((g, i) => {
  const name = `scene-${i + 1}.mp3`;
  const raw = `out/raw-${name}`;
  writeFileSync(raw, Buffer.from(g.audio_base64, "base64"));
  const move = tighten(raw, `${AUDIO}/${name}`);
  const seconds = probe(`${AUDIO}/${name}`);
  return {
    audio: `audio/${name}`,
    seconds,
    durationInFrames: Math.ceil(seconds * FPS),
    speaker: short.scenes[i].speaker ?? "brian",
    keywords: short.scenes[i].keywords,
    words: toWords(g.alignment).map((w) => ({ ...w, start: move(w.start), end: move(w.end) })),
  };
});

writeFileSync("src/data/timings.json", JSON.stringify({ id: short.id, scenes }, null, 2) + "\n");

const total = scenes.reduce((a, s) => a + s.durationInFrames, 0);
console.table(scenes.map((s) => ({ audio: s.audio, seconds: s.seconds, frames: s.durationInFrames })));
console.log(`Total: ${total} fotogramas (${(total / FPS).toFixed(1)} s). Objetivo: 35-55 s.`);

for (const { name, prompt, seconds } of short.sfx ?? []) {
  const file = `${SFX}/${name}.mp3`;
  if (existsSync(file)) continue; // Los efectos se reutilizan entre vídeos.
  const res = await post("/sound-generation", { text: prompt, duration_seconds: seconds });
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}
