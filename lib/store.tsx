"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { del, get, set, keys } from "idb-keyval";

export type Img = { g?: number; has?: boolean; zoom?: number; x?: number; y?: number };
type Persist = { texts: Record<string, string>; imgs: Record<string, Img> };
const LS = "wrapped-v1";

type Store = {
  ready: boolean;
  texts: Record<string, string>;
  imgs: Record<string, Img>;
  urls: Record<string, string>;
  frame: number;
  sel: string | null;
  setFrame: (i: number) => void;
  select: (k: string | null) => void;
  setText: (k: string, html: string | null) => void;
  patchImg: (k: string, p: Img) => void;
  upload: (k: string, f: File) => Promise<void>;
  removeImg: (k: string) => void;
  resetFrame: (fid: string) => void;
  resetAll: () => void;
  exporting: boolean;
  setExporting: (b: boolean) => void;
};

const Ctx = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(Ctx);

async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const max = 1600;
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("encode"))), "image/webp", 0.9));
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [imgs, setImgs] = useState<Record<string, Img>>({});
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [frame, setFrameN] = useState(0);
  const [sel, select] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const urlsRef = useRef(urls);
  urlsRef.current = urls;

  useEffect(() => {
    (async () => {
      try {
        const raw = localStorage.getItem(LS);
        if (raw) {
          const p: Persist = JSON.parse(raw);
          setTexts(p.texts ?? {});
          setImgs(p.imgs ?? {});
          const u: Record<string, string> = {};
          for (const k of Object.keys(p.imgs ?? {})) {
            if (p.imgs[k].has) {
              const b = await get<Blob>("img:" + k);
              if (b) u[k] = URL.createObjectURL(b);
            }
          }
          setUrls(u);
        }
        const f = Number(sessionStorage.getItem("wrapped-frame") ?? 0);
        if (f >= 0 && f < 23) setFrameN(f);
      } catch {}
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(LS, JSON.stringify({ texts, imgs } satisfies Persist)); } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [texts, imgs, ready]);

  const setFrame = useCallback((i: number) => {
    setFrameN(i);
    select(null);
    try { sessionStorage.setItem("wrapped-frame", String(i)); } catch {}
  }, []);

  const setText = useCallback((k: string, html: string | null) => {
    setTexts((t) => {
      const n = { ...t };
      if (html === null) delete n[k]; else n[k] = html;
      return n;
    });
  }, []);

  const patchImg = useCallback((k: string, p: Img) => setImgs((m) => ({ ...m, [k]: { ...m[k], ...p } })), []);

  const upload = useCallback(async (k: string, f: File) => {
    const blob = await shrink(f);
    await set("img:" + k, blob);
    setUrls((u) => {
      if (u[k]) URL.revokeObjectURL(u[k]);
      return { ...u, [k]: URL.createObjectURL(blob) };
    });
    setImgs((m) => ({ ...m, [k]: { ...m[k], has: true, zoom: 1, x: 0, y: 0 } }));
  }, []);

  const removeImg = useCallback((k: string) => {
    del("img:" + k);
    setUrls((u) => { const n = { ...u }; delete n[k]; return n; });
    setImgs((m) => { const n = { ...m }; if (n[k]) n[k] = { ...n[k], has: false, zoom: 1, x: 0, y: 0 }; return n; });
  }, []);

  const resetFrame = useCallback((fid: string) => {
    const p = fid + ".";
    setTexts((t) => Object.fromEntries(Object.entries(t).filter(([k]) => !k.startsWith(p))));
    setImgs((m) => Object.fromEntries(Object.entries(m).filter(([k]) => !k.startsWith(p))));
    setUrls((u) => Object.fromEntries(Object.entries(u).filter(([k]) => !k.startsWith(p))));
    keys().then((ks) => ks.forEach((k) => typeof k === "string" && k.startsWith("img:" + p) && del(k)));
  }, []);

  const resetAll = useCallback(() => {
    setTexts({}); setImgs({}); setUrls({});
    keys().then((ks) => ks.forEach((k) => typeof k === "string" && k.startsWith("img:") && del(k)));
  }, []);

  const value = useMemo(
    () => ({ ready, texts, imgs, urls, frame, sel, setFrame, select, setText, patchImg, upload, removeImg, resetFrame, resetAll, exporting, setExporting }),
    [ready, texts, imgs, urls, frame, sel, setFrame, setText, patchImg, upload, removeImg, resetFrame, resetAll, exporting],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
