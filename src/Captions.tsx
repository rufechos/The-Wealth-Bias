import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, DISPLAY } from "./theme";
import type { Word } from "./types";

const MAX_WORDS = 4;

// Reparte cada frase en bloques equilibrados de hasta 4 palabras, sin mezclar frases.
const toBlocks = (words: Word[]) => {
  const sentences: Word[][] = [[]];
  for (const word of words) {
    sentences[sentences.length - 1].push(word);
    if (/[.!?]$/.test(word.text)) sentences.push([]);
  }
  return sentences.flatMap((sentence) => {
    const count = Math.ceil(sentence.length / MAX_WORDS);
    return new Array(count)
      .fill(0)
      .map((_, i) =>
        sentence.slice(Math.round((i * sentence.length) / count), Math.round(((i + 1) * sentence.length) / count)),
      );
  });
};

const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9%$']/g, "");

export const Captions: React.FC<{ words: Word[]; keywords: string[]; color?: string }> = ({ words, keywords, color = C.paper }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const blocks = toBlocks(words);
  const index = blocks.findLastIndex((block) => t >= block[0].start);
  const block = blocks[Math.max(0, index)];
  if (!block) return null;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 24,
        rowGap: 4,
        fontFamily: DISPLAY,
        fontSize: 92,
        lineHeight: 1.12,
        textTransform: "uppercase",
        textAlign: "center",
        WebkitTextStroke: `22px ${C.ink}`,
        paintOrder: "stroke fill",
      }}
    >
      {block.map((word) => (
        <span
          key={word.start}
          style={{
            display: "inline-block",
            color: keywords.includes(clean(word.text)) ? C.word : color,
            opacity: t >= word.start ? 1 : 0,
            scale: interpolate(frame - word.start * fps, [0, 5], [0.6, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.back(2.5)),
            }),
          }}
        >
          {word.text.replace(/,$/, "")}
        </span>
      ))}
    </div>
  );
};
