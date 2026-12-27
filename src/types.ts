export type Word = { text: string; start: number; end: number };

export type SceneTiming = {
  audio: string;
  speaker?: string;
  seconds: number;
  durationInFrames: number;
  keywords: string[];
  words: Word[];
};
