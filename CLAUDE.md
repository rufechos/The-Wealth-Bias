# The Wealth Bias

Shorts en inglés sobre **psicología del dinero, sesgos y economía oculta** (EE. UU., Reino Unido, Canadá, Australia).
Documental animado con voz de Brian e intriga. La comedia de miedos vive en otro proyecto, `why-so-scared`: no la mezcles aquí.
Formato: 1080x1920, 30 fps, 35-55 s. Voz: Brian (`nPczCjzI2devNBz1zQrb`), `eleven_v3`,
stability 0.5, similarity_boost 0.75, style 0.4, acelerada x1,1. El usuario pidió una voz con subidas y bajadas, no plana.

## Voces aprobadas por el usuario
Todas con `eleven_v3`, stability 0.5, similarity_boost 0.75, style 0.4, aceleradas x1,1. Se eligen con `speaker` en `content/short.json`.
- **Documental:** `brian` = Brian (`nPczCjzI2devNBz1zQrb`).

## Sonido
- Efectos: primero `earshot` (`.venv/bin/earshot make "a creaky door" -o public/audio/sfx/<tema>/creak.wav --mono`), uso comercial
  libre. Lee su respuesta: si dice "makes no X" o "the pick is a guess", usa ElevenLabs. Se instala con `scripts/setup-sound.sh`.
- `real-sfx` es el apoyo si el usuario aporta grabaciones propias (solo CC0: el repositorio es público).
- Cada efecto va en el fotograma de la acción que lo provoca (lista `SOUNDS` de `src/ViralShort.tsx`).
- Música: `public/audio/music/bed.mp3` (intriga). Reutilízala.

## Animación
- Personajes de `src/art/Person.tsx`, con boca sincronizada (`mouth`).
- Cada movimiento lo provoca el anterior y cada corte continúa la dirección del plano previo.

## Identidad
Fondo `#090A0F`, blanco `#FFFFFF`, esmeralda `#10B981` (ganancias y palabras clave), rojo `#FF6250` solo para pérdidas.
Los colores se definen en `src/theme.ts`. Logo en `brand/logo.svg` y banner en `brand/banner.html`; `npm run brand` regenera los PNG.

## Seguridad
- Ninguna clave, token ni contraseña entra en el repositorio, los commits o los registros.
- La clave de ElevenLabs está guardada en el entorno de la nube y la inyecta el proxy. En local se usa la variable `ELEVENLABS_API_KEY`.

## Presupuesto de vidIQ (1 Short al día, plan de 150 créditos al mes)
Todo se hace en una sesión semanal, los lunes. Máximo 30 créditos por semana; 10 hasta el 27 de enero de 2027, más lo que sumen los créditos diarios gratuitos.
- Reclama antes los créditos diarios gratuitos (`vidiq_daily_credits_claim`). Lo que sumen es margen, no gasto previsto.
- Investigación, 5-20 créditos: 1-2 búsquedas de outliers **sin palabras clave** y con muchos resultados y, si hay margen, 1 de palabras clave y
  1 transcripción. De ahí salen **7 temas**, que se guardan en `research/topic-queue.md`.
- Revisión de resultados, 5-10 créditos: 1 consulta con los datos de todos los vídeos y 1 curva de retención.
- El resto de días no se consulta vidIQ: se toma el siguiente tema de la cola y se verifica con búsqueda web, que es gratis.

## Monetización: finanzas e IA
YouTube no monetiza a "personas" de IA que se presentan como expertos y aconsejan sobre finanzas. El narrador nunca se
presenta como asesor ni dice qué comprar o en qué invertir: contamos comportamiento, estudios e historias, con fuentes.

## API oficial de YouTube (`scripts/youtube.mjs`, gratis)
Si existen las variables `YT_CLIENT_ID`, `YT_CLIENT_SECRET` y la que indica `channel.json`, úsala en lugar de vidIQ para publicar y leer
datos: `whoami`, `upload --private | --public | --at FECHA` (con `--dry-run` para revisar), `stats` y `retention`.
- Publica solo con la aprobación expresa del usuario para ese vídeo, su canal y su hora. No cambies `channelId` para saltarte el control de canal.
- Nunca muestres ni guardes el contenido de esas variables. Si una subida falla a medias, comprueba el canal antes de repetirla.

## Pipeline por vídeo
0. **Aprender:** lee `research/learnings.md` y aplica sus reglas. Una vez por semana, el agente
   `analista-resultados` revisa los vídeos de `content/archive/` con más de 72 horas.
   Aplica como mucho un experimento por vídeo y anótalo en `content/short.json`: `experiment` y `prediction`
   (retención a 3 s y porcentaje medio visto que esperas).
1. **Investigación (vidIQ, solo en la sesión semanal; a diario se usa `research/topic-queue.md`):** outliers recientes de canales pequeños,
   con formatos que se puedan llevar al dinero y la psicología. Analiza los mejores y su gancho; pide
   transcripciones y comentarios solo si cabe en el presupuesto. Elige un tema original que no esté en `research/published-topics.log` y añádelo.
2. **Guion:** 90-120 palabras en 5-7 escenas de 4-8 s. Gancho contraintuitivo en los 2 primeros segundos, sin saludos,
   frases cortas y final en bucle. Comprueba con una fuente las cifras y estudios que cites. Escríbelo en `content/short.json`:
   `text` es la frase y `voice` la misma frase con indicaciones de interpretación (`[curious]`, `[shocked]`) y MAYÚSCULAS para el énfasis.
3. **Audio:** `npm run audio` genera voz y efectos, mide con ffprobe y escribe `src/data/timings.json`.
   Recorta las pausas a 0,14 s: el ritmo no debe tener huecos. Consume créditos de ElevenLabs: repítelo solo si cambia el texto. Los efectos existentes se reutilizan.
4. **Vídeo:** animación narrativa, no iconos sobre un fondo. Crea los planos en `src/scenes/` y móntalos en `src/ViralShort.tsx`
   (una escena por entrada de `content/short.json`). La duración total se calcula sola en `src/Root.tsx`.
   - Cada frase se ilustra con lo que cuenta: personajes, objetos y lugares. Usa y amplía `src/art/`
     (`Person`, `props`, `backdrops`) y `src/motion.tsx` (`Shot`, `Stage`, `G`, `bounce`, `shake`).
   - Cambia de escenario y color de fondo en cada plano (`<Shot>` de 1-3 s); no repitas el mismo fondo seguido.
     Cada plano lleva movimiento de cámara y una acción sincronizada con la voz mediante `at(escena, "palabra")`.
   - Cada escena va dentro de `<BrandLayout>`; entre escenas, transiciones `slide` o `wipe` de 8 fotogramas.
     Lo importante, entre y=200 e y=1080.
   - Efectos con `<Sfx>` (volumen 0.3); voz a 1.0. Música en `public/audio/music/bed.mp3`, unos 10 LU por debajo (el usuario no la oía a 17) de la voz (`src/Music.tsx`):
     intriga de documental de investigación, tono menor, tictac y cuerdas tensas; nada alegre ni juguetón. El último plano repite el primero para cerrar el bucle.
   - `npm run lint`, borrador con `--scale=0.25`, revisa fotogramas y después `npm run render` (volumen a -14 LUFS).
5. **Publicación:** escribe `out/metadata.json` (`title` de máximo 50 caracteres + #Shorts, `description` de 2 líneas
   con 3-5 hashtags, `tags`). Se programa con vidIQ en el siguiente hueco libre de las 14:00 o 22:00, hora de Madrid.
   vidIQ exige que el usuario apruebe cada borrador antes de programarlo.
   Registra fecha, título, tema, hora y URL en `out/production-history.log`
   y ejecuta `node scripts/archive-short.mjs <youtubeId> <fecha ISO>` antes de empezar otro vídeo.

En lotes, cada vídeo trata un tema distinto y ocupa el siguiente hueco. Haz commit al terminar cada vídeo.
