"use client";
import { createContext, useContext, useLayoutEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { GRADIENTS } from "@/lib/data";
import { sanitize } from "@/lib/sanitize";

export const FrameCtx = createContext<{ fid: string; color: string }>({ fid: "", color: "#fff" });
export const useFrame = () => useContext(FrameCtx);
/** false for non-interactive previews (neighbours, filmstrip) */
export const LiveCtx = createContext(true);

type Css = React.CSSProperties;

/* ---------- editable text ---------- */
// Spotify Mix Black/Medium only exist as italic cuts. The design is upright, so each *line* is
// counter-skewed (.ln) while displayed; while editing, the raw (italic) text is shown instead.
const SKEWED = /\bf-(head|wide|cond|mid)\b/;
const lines = (html: string) => html.split("<br>").map((l) => `<span class="ln">${l || "\u200b"}</span>`).join("");

export function Ed({ k, html, style, className = "" }: { k: string; html: string; style?: Css; className?: string }) {
  const { fid } = useFrame();
  const live = useContext(LiveCtx);
  const id = `${fid}.${k}`;
  const { texts, setText } = useStore();
  const value = texts[id] ?? html;
  const ref = useRef<HTMLDivElement>(null);
  const editing = useRef(false);
  const skew = SKEWED.test(className);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || editing.current) return;
    const next = skew ? lines(value) : value;
    if (el.innerHTML !== next) el.innerHTML = next;
  }, [value, skew]);

  return (
    <div
      ref={ref}
      className={`ed ${className}`}
      style={style}
      contentEditable={live}
      suppressContentEditableWarning
      spellCheck={false}
      data-key={id}
      onClick={(e) => e.stopPropagation()}
      onFocus={(e) => {
        const el = e.currentTarget;
        editing.current = true;
        if (skew) {
          el.innerHTML = value;
          const r = document.createRange();
          r.selectNodeContents(el);
          r.collapse(false);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(r);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          document.execCommand("insertLineBreak");
        }
      }}
      onPaste={(e) => {
        e.preventDefault();
        const t = e.clipboardData.getData("text/plain").replace(/\r?\n/g, " ");
        document.execCommand("insertText", false, t);
      }}
      onBlur={(e) => {
        const el = e.currentTarget;
        const h = sanitize(el.innerHTML);
        editing.current = false;
        if (h === html) setText(id, null);
        else setText(id, h);
        el.innerHTML = skew ? lines(h) : h;
      }}
    />
  );
}

type TxtProps = {
  k: string; html: string; y: number; x?: number; w?: number; fs: number; lh?: number;
  f?: "head" | "wide" | "body" | "cond" | "mid"; fw?: number; ta?: "left" | "center" | "right";
  ls?: number; c?: string; style?: Css;
};
export function Txt({ k, html, x = 0, y, w, fs, lh, f = "body", fw, ta, ls, c, style }: TxtProps) {
  const { color } = useFrame();
  return (
    <Ed
      k={k}
      html={html}
      className={`f-${f}`}
      style={{
        position: "absolute", left: x, top: y, width: w ?? (ta ? 1080 - x : undefined),
        fontSize: fs, lineHeight: lh ? `${lh}px` : 1.2, textAlign: ta, letterSpacing: ls,
        color: c ?? color, fontWeight: fw, ...style,
      }}
    />
  );
}

/* ---------- image slot ---------- */
type SlotProps = {
  k: string; x: number; y: number; w: number; h?: number; shape?: "square" | "circle" | "none" | "round";
  g?: number; rot?: number; src?: string; radius?: string | number; z?: number; style?: Css;
};
export function Slot({ k, x, y, w, h, shape = "square", g = 0, rot = 0, src, radius, z, style }: SlotProps) {
  const { fid } = useFrame();
  const id = `${fid}.${k}`;
  const { imgs, urls, sel, select } = useStore();
  const st = imgs[id] ?? {};
  const url = urls[id];
  const grad = GRADIENTS[(st.g ?? g) % GRADIENTS.length];
  const br = radius ?? (shape === "circle" ? "50%" : shape === "round" ? 18 : 0);
  const zoom = st.zoom ?? 1;
  const transform = `translate(${st.x ?? 0}%, ${st.y ?? 0}%) scale(${zoom})`;
  const showArt = !url && src;
  return (
    <div
      className={`slot ${sel === id ? "sel" : ""}`}
      data-slot={id}
      onClick={(e) => { e.stopPropagation(); select(id); }}
      style={{
        position: "absolute", left: x, top: y, width: w, height: h ?? w, borderRadius: br, overflow: shape === "none" && !url ? "visible" : "hidden",
        transform: rot ? `rotate(${rot}deg)` : undefined, zIndex: z, background: url || showArt || shape === "none" ? "transparent" : grad,
        cursor: "pointer", ...style,
      }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", transform }} />
      ) : showArt ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : shape === "none" ? (
        <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: grad }} />
      ) : null}
      {!url && <div className="ui-only slot-hint">+</div>}
    </div>
  );
}

/* ---------- footer ---------- */
export function Footer() {
  const { color } = useFrame();
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/assets/icons/mark-${color.slice(1)}.svg`} alt="" style={{ position: "absolute", left: 68, top: 1784, width: 104, height: 104 }} />
      <Txt k="footer" html="SPOTIFY.COM/WRAPPED" x={336} y={1806} w={680} fs={46.5} lh={60} f="mid" ta="right" />
    </>
  );
}

/* ---------- frame shell ---------- */
export function Shell({ fid, bg, color, children }: { fid: string; bg: string; color: string; children: React.ReactNode }) {
  const { select } = useStore();
  const live = useContext(LiveCtx);
  return (
    <FrameCtx.Provider value={{ fid, color }}>
      <div id={live ? "frame" : undefined} onClick={() => select(null)} style={{ position: "relative", width: 1080, height: 1920, background: "#1b1b1b", overflow: "hidden" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/assets/bg/${bg}.webp`} alt="" draggable={false} onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
        {children}
        <Footer />
      </div>
    </FrameCtx.Provider>
  );
}
