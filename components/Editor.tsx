"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { useStore } from "@/lib/store";
import { FRAMES, GRADIENTS } from "@/lib/data";
import { FRAME_VIEWS } from "./frames";
import Preview from "./Preview";
import { download, frameToPng, settle } from "@/lib/export";
import { htmlToMd, mdToHtml } from "@/lib/sanitize";

export default function Editor() {
  const S = useStore();
  const { frame, setFrame, sel, select, imgs, urls, exporting, setExporting } = S;
  const meta = FRAMES[frame];
  const View = FRAME_VIEWS[meta.id];
  const box = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [scale, setScale] = useState(0.3);
  const [msg, setMsg] = useState("");
    const [busy, setBusy] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const [fields, setFields] = useState<{ id: string; def: string }[]>([]);
  useEffect(() => {
    if (!S.ready) return;
    const t = setTimeout(() => {
      const els = document.querySelectorAll<HTMLElement>("#frame .ed[data-key]");
      setFields([...els].map((e) => ({ id: e.dataset.key!, def: e.dataset.default ?? "" })));
    }, 60);
    return () => clearTimeout(t);
  }, [frame, S.ready]);
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const ta = document.querySelector<HTMLTextAreaElement>(`textarea[data-field="${id}"]`);
      if (ta) { ta.scrollIntoView({ block: "center", behavior: "smooth" }); ta.focus({ preventScroll: true }); ta.select(); }
    };
    window.addEventListener("wrapped:focus-field", on);
    return () => window.removeEventListener("wrapped:focus-field", on);
  }, []);
  const hl = (id: string, on: boolean) => document.querySelector(`#frame .ed[data-key="${id}"]`)?.classList.toggle("hl", on);
  const fieldName = (id: string) => { const k = id.split(".").slice(1).join("."); return ({ title: "Title", story: "Story", footer: "Footer link" } as Record<string, string>)[k] ?? k; };
  const prevFrame = useRef(frame);

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(FRAMES.length - 1, i));
    setFrame(n);
  }, [setFrame]);

  useEffect(() => {
    prevFrame.current = frame;
    strip.current?.querySelector<HTMLElement>(".th.on")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [frame]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /INPUT|TEXTAREA/.test(t.tagName)) return;
      if (e.key === "ArrowRight") go(frame + 1);
      if (e.key === "ArrowLeft") go(frame - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [frame, go]);

  useEffect(() => {
    if (!msg || busy) return;
    const t = setTimeout(() => setMsg(""), 2600);
    return () => clearTimeout(t);
  }, [msg, busy]);

  const scrollStrip = (d: number) => strip.current?.scrollBy({ left: d * 340, behavior: "smooth" });

  useEffect(() => {
    const el = box.current!;
    const fit = () => setScale(Math.max(0.1, Math.min((el.clientWidth - 32) / 1080, (el.clientHeight - 130) / 1920)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    document.body.toggleAttribute("data-exporting", exporting);
  }, [exporting]);

  const st = sel ? imgs[sel] ?? {} : null;
  const hasPhoto = sel ? !!urls[sel] : false;

  async function exportOne() {
    setExporting(true); setBusy(true); setMsg("Exporting…");
    try { await settle(); download(await frameToPng(), `${String(frame + 1).padStart(2, "0")}-${meta.id}.png`); setMsg("Saved ✓"); }
    catch (e) { setMsg("Export failed: " + (e as Error).message); }
    setExporting(false); setBusy(false);
  }
  async function exportAll() {
    const zip = new JSZip();
    const keep = frame;
    setExporting(true); setBusy(true);
    try {
      for (let i = 0; i < FRAMES.length; i++) {
        setMsg(`Exporting ${i + 1}/${FRAMES.length}…`);
        setFrame(i);
        await settle();
        const url = await frameToPng();
        zip.file(`${String(i + 1).padStart(2, "0")}-${FRAMES[i].id}.png`, url.split(",")[1], { base64: true });
      }
      download(URL.createObjectURL(await zip.generateAsync({ type: "blob" })), "my-wrapped-2026.zip");
      setMsg("ZIP saved.");
    } catch (e) { setMsg("Export failed: " + (e as Error).message); }
    setFrame(keep);
    setExporting(false); setBusy(false);
  }

  return (
    <div className="app">
      <header className="top">
        <div className="logo">W</div>
        <span className="title">Wrapped Editor</span>
        <span className="badge">2026</span>
        <span className="note">Fan-made editable template — not affiliated with or endorsed by Spotify.</span>
        <span className="sp" />
        <button className="btn" onClick={exportOne} disabled={exporting}>{busy ? <span className="spin" /> : null}Download PNG</button>
        <button className="btn accent" onClick={exportAll} disabled={exporting}>Download all (ZIP)</button>
      </header>

      <main className="stage" ref={box} onClick={() => select(null)}>
        <h2 className="stage-title" key={meta.id}><span>Wrapped</span> {meta.label}</h2>
        <div className="flow" onClick={(e) => e.stopPropagation()}>
          {[-2, -1, 0, 1, 2].map((o) => {
            const i = frame + o;
            if (i < 0 || i >= FRAMES.length) return null;
            const f = FRAMES[i];
            const V = FRAME_VIEWS[f.id];
            const w = 1080 * scale, h = 1920 * scale;
            const far = Math.abs(o) > 1;
            return (
              <div
                key={f.id}
                className={`flow-item ${o === 0 ? "cur" : ""}`}
                style={{
                  width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2,
                  transform: `translateX(${o * w * (o === 0 ? 0 : 1.02)}px) scale(${o === 0 ? 1 : 0.7})`,
                  opacity: far ? 0 : o === 0 ? 1 : 0.5, zIndex: 10 - Math.abs(o), pointerEvents: far ? "none" : "auto",
                }}
              >
                {o === 0 ? (
                  <div style={{ width: 1080, height: 1920, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{S.ready && <V />}</div>
                ) : (
                  <>
                    <Preview fid={f.id} scale={scale} />
                    <button className="flow-hit" onClick={() => go(i)} aria-label={`Go to ${f.label}`} />
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div className="flow-ctl">
          <button className="btn icon sm" onClick={() => go(frame - 1)} disabled={frame === 0} aria-label="Previous">‹</button>
          <span className="badge">{frame + 1} / {FRAMES.length}</span>
          <button className="btn icon sm" onClick={() => go(frame + 1)} disabled={frame === FRAMES.length - 1} aria-label="Next">›</button>
        </div>
      </main>

      <section className="strip">
        <button className="btn icon sm strip-btn l" onClick={() => scrollStrip(-1)} aria-label="Scroll left">‹</button>
        <div className="strip-scroll" ref={strip} onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) strip.current!.scrollLeft += e.deltaY; }}>
          {FRAMES.map((f, i) => (
            <button key={f.id} className={`th ${i === frame ? "on" : ""}`} onClick={() => go(i)} title={f.label}>
              <span className="thimg"><Preview fid={f.id} scale={0.0745} /></span>
            </button>
          ))}
        </div>
        <button className="btn icon sm strip-btn r" onClick={() => scrollStrip(1)} aria-label="Scroll right">›</button>
      </section>

      <aside className="insp">
        <div>
          <h3>{meta.label}</h3>
          <p className="hint" style={{ marginTop: 6 }}>Click any text to edit it in the Text fields panel. <kbd>←</kbd><kbd>→</kbd> switch frames.</p>
        </div>
        <div className="card sect">
          <span className="label">Text fields</span>
          <div className="fields">
            {fields.map((f) => {
              const val = S.texts[f.id] ?? f.def;
              return (
                <label className="fld" key={f.id}>
                  <span>{fieldName(f.id)}{S.texts[f.id] !== undefined && <button className="mini" onClick={(e) => { e.preventDefault(); S.setText(f.id, null); }}>reset</button>}</span>
                  <textarea
                    data-field={f.id}
                    rows={Math.min(4, Math.max(1, htmlToMd(val).split("\n").length))}
                    value={htmlToMd(val)}
                    placeholder={htmlToMd(f.def)}
                    onFocus={() => hl(f.id, true)}
                    onBlur={() => hl(f.id, false)}
                    onChange={(e) => { const h = mdToHtml(e.target.value); S.setText(f.id, h === f.def ? null : h); }}
                  />
                </label>
              );
            })}
          </div>
          <p className="hint small">Use **double asterisks** for bold. Enter adds a line break.</p>
        </div>
        <div className="card sect">
          <span className="label">Photo</span>
          {sel && st ? (
            <>
              <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) await S.upload(sel, f); e.target.value = ""; }} />
              <div className="row">
                <button className="btn accent sm" onClick={() => file.current?.click()}>{hasPhoto ? "Replace image" : "Upload image"}</button>
                {hasPhoto && <button className="btn sm" onClick={() => S.removeImg(sel)}>Remove</button>}
              </div>
              {hasPhoto ? (
                <>
                  <label className="fld"><span>Zoom <b>{(st.zoom ?? 1).toFixed(2)}×</b></span><input type="range" min={1} max={4} step={0.01} value={st.zoom ?? 1} onChange={(e) => S.patchImg(sel, { zoom: +e.target.value })} /></label>
                  <label className="fld"><span>Horizontal <b>{st.x ?? 0}</b></span><input type="range" min={-50} max={50} step={0.5} value={st.x ?? 0} onChange={(e) => S.patchImg(sel, { x: +e.target.value })} /></label>
                  <label className="fld"><span>Vertical <b>{st.y ?? 0}</b></span><input type="range" min={-50} max={50} step={0.5} value={st.y ?? 0} onChange={(e) => S.patchImg(sel, { y: +e.target.value })} /></label>
                </>
              ) : (
                <>
                  <span className="hint small">Placeholder gradient</span>
                  <div className="sw">{GRADIENTS.map((g, i) => <button key={i} className={st.g === i ? "on" : ""} style={{ background: g }} onClick={() => S.patchImg(sel, { g: i })} aria-label={`Gradient ${i + 1}`} />)}</div>
                </>
              )}
            </>
          ) : <p className="hint">Click a photo or cover on the frame to replace it or change its gradient.</p>}
        </div>
        <div className="card sect">
          <span className="label">Reset</span>
          <div className="row">
            <button className="btn sm" onClick={() => confirm("Reset this frame to the original content?") && S.resetFrame(meta.id)}>Reset frame</button>
            <button className="btn sm" onClick={() => confirm("Reset ALL frames and remove uploaded images?") && S.resetAll()}>Reset all</button>
          </div>
          <p className="hint small">Edits are saved in this browser only. Nothing is uploaded.</p>
        </div>
      </aside>
      {msg && <div className="toast" key={msg}>{msg}</div>}
    </div>
  );
}
