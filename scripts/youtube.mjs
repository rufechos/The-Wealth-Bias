// Cliente de la API oficial de YouTube: comprobar el canal, subir o programar un Short y leer sus datos.
//   node scripts/youtube.mjs whoami
//   node scripts/youtube.mjs upload --private | --public | --at 2026-12-28T14:00:00+01:00 [--dry-run]
//   node scripts/youtube.mjs stats [días]
//   node scripts/youtube.mjs retention <id del vídeo> <archivo.csv>
// Credenciales, solo en variables de entorno: YT_CLIENT_ID, YT_CLIENT_SECRET y la que indica channel.json.
// Publica únicamente con la aprobación del usuario para ese vídeo.
import { spawnSync } from "node:child_process";
import { createReadStream, readFileSync, statSync, writeFileSync } from "node:fs";
import { Readable } from "node:stream";

if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const { status } = spawnSync(process.execPath, process.argv.slice(1), {
    stdio: "inherit",
    env: { ...process.env, NODE_USE_ENV_PROXY: "1" },
  });
  process.exit(status ?? 1);
}

const [command, ...args] = process.argv.slice(2);
const channel = JSON.parse(readFileSync("channel.json", "utf8"));
const TEST = process.env.YT_TEST_BASE; // Solo para pruebas con un servidor simulado.
const HOST = {
  oauth: TEST ?? "https://oauth2.googleapis.com",
  api: TEST ?? "https://www.googleapis.com",
  analytics: TEST ?? "https://youtubeanalytics.googleapis.com",
};

const env = (name) => {
  if (!process.env[name]) throw new Error(`Falta la variable de entorno ${name}.`);
  return process.env[name];
};

const check = async (res, what) => {
  if (res.ok) return res;
  const body = await res.json().catch(() => ({}));
  const reason = body.error?.message ?? body.error_description ?? body.error ?? res.statusText;
  throw new Error(`${what}: ${res.status} ${typeof reason === "string" ? reason : JSON.stringify(reason)}`);
};

const login = async () => {
  const res = await fetch(`${HOST.oauth}/token`, {
    method: "POST",
    body: new URLSearchParams({
      client_id: env("YT_CLIENT_ID"),
      client_secret: env("YT_CLIENT_SECRET"),
      refresh_token: env(channel.tokenVariable),
      grant_type: "refresh_token",
    }),
  });
  await check(res, "Autorización");
  return { authorization: `Bearer ${(await res.json()).access_token}` };
};

const get = async (headers, url, what) => (await check(await fetch(url, { headers }), what)).json();

const whoami = async (headers) => {
  const { items = [] } = await get(headers, `${HOST.api}/youtube/v3/channels?part=snippet,statistics&mine=true`, "Canal");
  if (items.length !== 1) throw new Error("La autorización no corresponde a un único canal.");
  return items[0];
};

// Impide publicar en otro canal si las autorizaciones se mezclan.
const rightChannel = async (headers) => {
  const me = await whoami(headers);
  if (!channel.channelId) throw new Error(`channel.json no tiene channelId. Autorizado: ${me.snippet.title} (${me.id}).`);
  if (me.id !== channel.channelId) throw new Error(`Canal equivocado: ${me.snippet.title} (${me.id}). Se esperaba ${channel.name}.`);
  return me;
};

const upload = async () => {
  const at = args.includes("--at") ? new Date(args[args.indexOf("--at") + 1]) : null;
  const modes = [args.includes("--private"), args.includes("--public"), at !== null].filter(Boolean).length;
  if (modes !== 1) throw new Error("Indica solo una opción: --private, --public o --at FECHA.");
  if (at && !(at.getTime() > Date.now() + 5 * 60_000)) throw new Error("La fecha debe ser válida y al menos 5 minutos posterior.");

  const meta = JSON.parse(readFileSync("out/metadata.json", "utf8"));
  if (!meta.title || meta.title.length > 100 || /[<>]/.test(meta.title + meta.description)) throw new Error("Título o descripción no válidos.");
  const file = "out/short-final.mp4";
  const size = statSync(file).size;
  const body = {
    snippet: { title: meta.title, description: meta.description, tags: meta.tags, categoryId: String(meta.categoryId ?? 23), defaultLanguage: "en", defaultAudioLanguage: "en" },
    status: {
      privacyStatus: args.includes("--public") ? "public" : "private",
      ...(at ? { publishAt: at.toISOString() } : {}),
      selfDeclaredMadeForKids: false,
      containsSyntheticMedia: false,
    },
  };
  if (args.includes("--dry-run")) return console.log(JSON.stringify({ channel: channel.name, size, ...body }, null, 2));

  const headers = await login();
  await rightChannel(headers);
  const start = await fetch(`${HOST.api}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json", "x-upload-content-type": "video/mp4", "x-upload-content-length": String(size) },
    body: JSON.stringify(body),
  });
  await check(start, "Inicio de subida");
  // Sin reintentos automáticos: repetir una subida dudosa podría publicar el vídeo dos veces.
  const res = await fetch(start.headers.get("location"), {
    method: "PUT",
    headers: { ...headers, "content-type": "video/mp4", "content-length": String(size) },
    body: Readable.toWeb(createReadStream(file)),
    duplex: "half",
  });
  await check(res, "Subida");
  const video = await res.json();
  console.log(JSON.stringify({ id: video.id, url: `https://www.youtube.com/shorts/${video.id}`, status: video.status }, null, 2));
};

const day = (offset) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);
const report = async (headers, params) => {
  const query = new URLSearchParams({ ids: "channel==MINE", startDate: day(365), endDate: day(0), ...params });
  return get(headers, `${HOST.analytics}/v2/reports?${query}`, "Datos");
};

const commands = {
  whoami: async () => {
    const me = await whoami(await login());
    console.log(JSON.stringify({ id: me.id, title: me.snippet.title, handle: me.snippet.customUrl, ...me.statistics }, null, 2));
  },
  upload,
  stats: async () => {
    const headers = await login();
    await rightChannel(headers);
    const data = await report(headers, {
      startDate: day(Number(args[0] ?? 28)),
      dimensions: "video",
      metrics: "views,engagedViews,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained,subscribersLost",
      sort: "-views",
      maxResults: "50",
    });
    const names = data.columnHeaders.map((c) => c.name);
    console.log(JSON.stringify((data.rows ?? []).map((row) => Object.fromEntries(row.map((v, i) => [names[i], v]))), null, 2));
  },
  retention: async () => {
    const [id, csv] = args;
    if (!/^[\w-]{11}$/.test(id ?? "") || !csv) throw new Error("Uso: retention <id del vídeo> <archivo.csv>");
    const headers = await login();
    await rightChannel(headers);
    const data = await report(headers, {
      dimensions: "elapsedVideoTimeRatio",
      metrics: "audienceWatchRatio,relativeRetentionPerformance",
      filters: `video==${id}`,
    });
    if (!data.rows?.length) return console.log("YouTube aún no tiene datos de retención de este vídeo.");
    writeFileSync(csv, data.rows.map((row) => row.join(",")).join("\n") + "\n");
    console.log(`${data.rows.length} puntos guardados en ${csv}.`);
  },
};

if (!commands[command]) throw new Error(`Uso: node scripts/youtube.mjs ${Object.keys(commands).join(" | ")}`);
await commands[command]().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exit(1);
});
