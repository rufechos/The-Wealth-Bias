# The Wealth Bias

Shorts en inglés sobre psicología del dinero y finanzas conductuales (EE. UU., Reino Unido, Canadá, Australia).
Formato: 1080x1920, 30 fps, 35-55 s. Voz: Brian (`nPczCjzI2devNBz1zQrb`), `eleven_turbo_v2_5`,
stability 0.40, similarity_boost 0.75, style 0.15.

## Identidad
Fondo `#090A0F`, blanco `#FFFFFF`, esmeralda `#10B981` (ganancias y palabras clave), rojo `#FF6250` solo para pérdidas.
Los colores se definen en `src/theme.ts`. Logo en `brand/logo.svg` y banner en `brand/banner.html`; `npm run brand` regenera los PNG.

## Seguridad
- Ninguna clave, token ni contraseña entra en el repositorio, los commits o los registros.
- La clave de ElevenLabs está guardada en el entorno de la nube y la inyecta el proxy. En local se usa la variable `ELEVENLABS_API_KEY`.

## Pipeline por vídeo
1. **Investigación (vidIQ):** outliers >5x de los últimos 7 días sobre "money psychology", "behavioral finance",
   "wealth habits", "hidden economics" y "cognitive biases money". Toma los 3 mejores, analiza transcripciones,
   comentarios y gancho. Elige un tema original que no esté en `research/published-topics.log` y añádelo.
2. **Guion:** 90-120 palabras en 5-7 escenas de 4-8 s. Gancho contraintuitivo en los 2 primeros segundos, sin saludos,
   frases cortas y final en bucle. Comprueba con una fuente las cifras y estudios que cites. Escríbelo en `content/short.json`.
3. **Audio:** `npm run audio` genera voz y efectos, mide con ffprobe y escribe `src/data/timings.json`.
   Consume créditos de ElevenLabs: repítelo solo si cambia el texto. Los efectos existentes se reutilizan.
4. **Vídeo:** adapta las escenas de `src/ViralShort.tsx` (una por entrada de `content/short.json`).
   La duración total se calcula sola en `src/Root.tsx`.
   - Cada escena va dentro de `<BrandLayout>`; transiciones `slide` o `wipe` de 8 fotogramas en `<TransitionSeries>`.
   - Un icono de `lucide-react` o un gráfico de `src/visuals/` por escena, y nada estático más de 2 s.
   - Efectos con `<Sfx>` (volumen 0.3); voz a 1.0.
   - Sincroniza con la voz usando `at(escena, "palabra")` de `src/timing.ts`.
   - `npm run lint`, después `npm run render` (incluye volumen a -14 LUFS), y revisa fotogramas antes de entregar.
5. **Publicación:** escribe `out/metadata.json` (`title` de máximo 50 caracteres + #Shorts, `description` de 2 líneas
   con 3-5 hashtags, `tags`). Se programa con vidIQ en el siguiente hueco libre de las 14:00 o 22:00, hora de Madrid.
   vidIQ exige que el usuario apruebe cada borrador antes de programarlo.
   Registra fecha, título, tema, hora y URL en `out/production-history.log`.

En lotes, cada vídeo trata un tema distinto y ocupa el siguiente hueco. Haz commit al terminar cada vídeo.
