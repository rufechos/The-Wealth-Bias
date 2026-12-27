# The Wealth Bias

Shorts en inglés sobre psicología del dinero y finanzas conductuales (EE. UU., Reino Unido, Canadá, Australia).
Formato: 1080x1920, 30 fps, 35-55 s. Voz: Brian (`nPczCjzI2devNBz1zQrb`), `eleven_v3`,
stability 0.5, similarity_boost 0.75, style 0.4, acelerada x1,1. El usuario pidió una voz con subidas y bajadas, no plana.

## Identidad
Fondo `#090A0F`, blanco `#FFFFFF`, esmeralda `#10B981` (ganancias y palabras clave), rojo `#FF6250` solo para pérdidas.
Los colores se definen en `src/theme.ts`. Logo en `brand/logo.svg` y banner en `brand/banner.html`; `npm run brand` regenera los PNG.

## Seguridad
- Ninguna clave, token ni contraseña entra en el repositorio, los commits o los registros.
- La clave de ElevenLabs está guardada en el entorno de la nube y la inyecta el proxy. En local se usa la variable `ELEVENLABS_API_KEY`.

## Pipeline por vídeo
0. **Aprender:** lee `research/learnings.md` y aplica sus reglas. Si hay vídeos en `content/archive/` con más de 72 horas
   y sin informe en `research/reviews/`, revísalos antes con el agente `analista-resultados`.
   Aplica como mucho un experimento por vídeo y anótalo en `content/short.json`: `experiment` y `prediction`
   (retención a 3 s y porcentaje medio visto que esperas).
1. **Investigación (vidIQ):** outliers >5x de los últimos 7 días sobre "money psychology", "behavioral finance",
   "wealth habits", "hidden economics" y "cognitive biases money". Toma los 3 mejores, analiza transcripciones,
   comentarios y gancho. Elige un tema original que no esté en `research/published-topics.log` y añádelo.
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
