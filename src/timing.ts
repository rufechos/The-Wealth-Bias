import timings from "./data/timings.json";
import { TRANSITION_FRAMES } from "./theme";

export const { scenes } = timings;

// Cada escena dura su audio más el solape de la transición, así que la voz nunca se pisa
// y el total coincide con la suma de los audios.
export const sceneFrames = (i: number) =>
  scenes[i].durationInFrames + (i < scenes.length - 1 ? TRANSITION_FRAMES : 0);

// Fotograma en que se pronuncia una palabra, para sincronizar los visuales con la voz.
export const at = (scene: number, word: string, occurrence = 0) => {
  const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9'-]/g, "");
  const hit = scenes[scene].words.filter((w) => clean(w.text) === word)[occurrence];
  if (!hit) throw new Error(`"${word}" no aparece en la escena ${scene + 1}`);
  return Math.round(hit.start * 30);
};

// Fotograma del vídeo en que empieza cada escena.
export const sceneStart = (i: number) => scenes.slice(0, i).reduce((sum, scene) => sum + scene.durationInFrames, 0);
