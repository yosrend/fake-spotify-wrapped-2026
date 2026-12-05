import { toPng } from "html-to-image";

const raf = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
export const settle = async () => { await raf(); await raf(); await new Promise((r) => setTimeout(r, 60)); };

export async function frameToPng(): Promise<string> {
  const node = document.getElementById("frame");
  if (!node) throw new Error("no frame");
  (document.activeElement as HTMLElement | null)?.blur?.();
  const opts = { width: 1080, height: 1920, pixelRatio: 1, style: { transform: "none", margin: "0" } };
  await toPng(node, opts); // warm-up: lets fonts/images embed
  return toPng(node, opts);
}

export function download(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
}
