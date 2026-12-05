"use client";
import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { useStore } from "@/lib/store";
import { FRAMES, GRADIENTS } from "@/lib/data";
import { FRAME_VIEWS } from "./frames";
import { download, frameToPng, settle } from "@/lib/export";

export default function Editor() {
  const S = useStore();
  const { frame, setFrame, sel, select, imgs, urls, exporting, setExporting } = S;
  const meta = FRAMES[frame];
  const View = FRAME_VIEWS[meta.id];
  const box = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [scale, setScale] = useState(0.3);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const el = box.current!;
    const fit = () => setScale(Math.max(0.1, Math.min((el.clientWidth - 32) / 1080, (el.clientHeight - 32) / 1920)));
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
    setExporting(true); setMsg("Exporting…");
    try { await settle(); download(await frameToPng(), `${String(frame + 1).padStart(2, "0")}-${meta.id}.png`); setMsg("Saved."); }
    catch (e) { setMsg("Export failed: " + (e as Error).message); }
    setExporting(false);
  }
  async function exportAll() {
    const zip = new JSZip();
    const keep = frame;
    setExporting(true);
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
    setExporting(false);
  }

  return (
    <div className="app">
      <header className="top">
        <b>Wrapped Editor</b>
        <span className="note">Fan-made editable template — not affiliated with or endorsed by Spotify.</span>
        <span className="sp" />
        <span className="msg">{msg}</span>
        <button onClick={exportOne} disabled={exporting}>Download PNG</button>
        <button className="pri" onClick={exportAll} disabled={exporting}>Download all (ZIP)</button>
      </header>
      <aside className="side">
        {FRAMES.map((f, i) => (
          <button key={f.id} className={`th ${i === frame ? "on" : ""}`} onClick={() => setFrame(i)} title={f.label}>
            <span className="thimg" style={{ backgroundImage: `url(/assets/thumbs/${f.bg}.webp)`, backgroundColor: f.color + "55" }} />
            <span className="thl">{i + 1}. {f.label}</span>
          </button>
        ))}
      </aside>
      <main className="stage" ref={box} onClick={() => select(null)}>
        <div style={{ width: 1080 * scale, height: 1920 * scale }}>
          <div style={{ width: 1080, height: 1920, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            {S.ready && <View key={meta.id} />}
          </div>
        </div>
      </main>
      <aside className="insp">
        <h3>{meta.label}</h3>
        <p className="hint">Click any text on the frame to edit it. <kbd>Ctrl/⌘</kbd>+<kbd>B</kbd> toggles bold. <kbd>Enter</kbd> adds a line break.</p>
        <button onMouseDown={(e) => { e.preventDefault(); document.execCommand("bold"); }}>Bold selection</button>

        <h4>Photo</h4>
        {sel && st ? (
          <div className="grp">
            <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) await S.upload(sel, f); e.target.value = ""; }} />
            <div className="row">
              <button className="pri" onClick={() => file.current?.click()}>{hasPhoto ? "Replace image" : "Upload image"}</button>
              {hasPhoto && <button onClick={() => S.removeImg(sel)}>Remove</button>}
            </div>
            {hasPhoto ? (
              <>
                <label>Zoom <input type="range" min={1} max={4} step={0.01} value={st.zoom ?? 1} onChange={(e) => S.patchImg(sel, { zoom: +e.target.value })} /></label>
                <label>Horizontal <input type="range" min={-50} max={50} step={0.5} value={st.x ?? 0} onChange={(e) => S.patchImg(sel, { x: +e.target.value })} /></label>
                <label>Vertical <input type="range" min={-50} max={50} step={0.5} value={st.y ?? 0} onChange={(e) => S.patchImg(sel, { y: +e.target.value })} /></label>
              </>
            ) : (
              <>
                <div className="lab">Placeholder gradient</div>
                <div className="sw">
                  {GRADIENTS.map((g, i) => <button key={i} className={st.g === i ? "on" : ""} style={{ background: g }} onClick={() => S.patchImg(sel, { g: i })} />)}
                </div>
              </>
            )}
          </div>
        ) : <p className="hint">Click a photo or cover on the frame to replace it or change its gradient.</p>}

        <h4>Reset</h4>
        <div className="row">
          <button onClick={() => confirm("Reset this frame to the original content?") && S.resetFrame(meta.id)}>Reset frame</button>
          <button onClick={() => confirm("Reset ALL frames and remove uploaded images?") && S.resetAll()}>Reset all</button>
        </div>
        <p className="hint small">Your edits are saved in this browser only (no account, nothing is uploaded).</p>
      </aside>
    </div>
  );
}
