import { dominantHue, EMOJI_HUE_CANVAS as SIZE } from "./categoryTint";

/** En web Skia no tiene los emojis del sistema: se dibuja el emoji en un `<canvas>` del navegador. */
export function measureEmojiHue(emoji: string): number | null {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.font = `${SIZE * 0.8}px sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(emoji, SIZE / 2, SIZE / 2);
  return dominantHue(new Uint8Array(context.getImageData(0, 0, SIZE, SIZE).data));
}
