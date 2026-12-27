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
const VOICE_ID = "nPczCjzI2devNBz1zQrb"; // Brian
const API = "https://api.elevenlabs.io/v1";
const AUDIO = "public/audio";
const SFX = `${AUDIO}/sfx`;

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
  characters.forEach((c, i) => {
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

const short = JSON.parse(readFileSync("content/short.json", "utf8"));
mkdirSync(SFX, { recursive: true });

const generated = [];
for (const [i, scene] of short.scenes.entries()) {
  const res = await post(`/text-to-speech/${VOICE_ID}/with-timestamps?output_format=mp3_44100_128`, {
    text: scene.text,
    model_id: "eleven_turbo_v2_5",
    voice_settings: { stability: 0.4, similarity_boost: 0.75, style: 0.15 },
    previous_text: short.scenes[i - 1]?.text,
    next_text: short.scenes[i + 1]?.text,
  });
  generated.push(await res.json());
}

// Solo se borra el audio anterior cuando ya está toda la voz nueva.
for (const f of readdirSync(AUDIO)) if (f.endsWith(".mp3")) rmSync(`${AUDIO}/${f}`);

const scenes = generated.map((g, i) => {
  const name = `scene-${i + 1}.mp3`;
  writeFileSync(`${AUDIO}/${name}`, Buffer.from(g.audio_base64, "base64"));
  const seconds = probe(`${AUDIO}/${name}`);
  return {
    audio: `audio/${name}`,
    seconds,
    durationInFrames: Math.ceil(seconds * FPS),
    keywords: short.scenes[i].keywords,
    words: toWords(g.alignment),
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
