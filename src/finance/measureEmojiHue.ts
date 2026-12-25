import { Skia } from "@shopify/react-native-skia";
import { dominantHue, EMOJI_HUE_CANVAS as SIZE } from "./categoryTint";

export function measureEmojiHue(emoji: string): number | null {
  const surface = Skia.Surface.Make(SIZE, SIZE);
  if (!surface) return null;
  const canvas = surface.getCanvas();
  canvas.clear(Skia.Color("transparent"));

  const paragraph = Skia.ParagraphBuilder.Make({ textStyle: { fontSize: SIZE * 0.8 } }).addText(emoji).build();
  paragraph.layout(SIZE);
  paragraph.paint(canvas, (SIZE - paragraph.getMaxIntrinsicWidth()) / 2, (SIZE - paragraph.getHeight()) / 2);
  surface.flush();

  const image = surface.makeImageSnapshot();
  const pixels = image.readPixels();
  image.dispose();
  paragraph.dispose();
  surface.dispose();
  if (!pixels || !(pixels instanceof Uint8Array)) return null;
  return dominantHue(pixels);
}
