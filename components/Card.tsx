"use client";
import { Ed, Slot, useFrame } from "./core";
import { useStore } from "@/lib/store";

export const CARD_W = 376, CARD_H = 525;

/* Artist trading card in base units (376x525), scaled via the scale props */
export function Card({ id, x, y, sx, sy = sx, rot = 0, dark, name, fan, global, rank, plays, tied, z, g = 0 }: {
  id: string; x: number; y: number; sx: number; sy?: number; rot?: number; dark?: boolean; name: string;
  fan: string; global: string; rank: string; plays: string; tied?: boolean; z?: number; g?: number;
}) {
  const { fid } = useFrame();
  const { texts } = useStore();
  const nm = (texts[`${fid}.${id}.name`] ?? name).replace(/<[^>]*>/g, "");
  const nfs = Math.max(26, Math.min(60, 285 / (Math.max(nm.length, 1) * 0.62)));
  const ink = dark ? "#f4f1ff" : "#1a0b4b";
  const rim = "linear-gradient(135deg,#f3ff7a 0%,#9fd5ff 28%,#d9c8ff 50%,#b6ff9a 75%,#fff27a 100%)";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: CARD_W, height: CARD_H, transform: `rotate(${rot}deg) scale(${sx}, ${sy})`, transformOrigin: "50% 50%", zIndex: z, ["--fid" as string]: fid }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "135px 18.75px 18.75px 18.75px", background: rim, padding: 7, boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: "129px 12px 12px 12px", overflow: "hidden", background: dark ? "#151515" : "linear-gradient(165deg,#c9b9ff 0%,#9a7dff 55%,#7a55f0 100%)" }}>
          {/* tab */}
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 60, background: dark ? "linear-gradient(180deg,#e8ff5a,#7ac4ff 50%,#8fa84a)" : "linear-gradient(180deg,#f3ff7a,#a9d8ff 55%,#c9b9ff)" }} />
          <div className="f-cond-v" style={{ position: "absolute", right: 0, top: 18, width: 60, textAlign: "center", color: "#151515", fontSize: 20, fontWeight: 900, writingMode: "vertical-rl", letterSpacing: 2, height: 250 }}>
            <Ed k={`${id}.tab`} html="2026WRAPPED" style={{ display: "inline-block" }} />
          </div>
          {/* photo */}
          <div style={{ position: "absolute", left: 28, top: 44, width: 254, height: 254, borderRadius: "50%", padding: 8, background: "linear-gradient(135deg,#fff,#9aa0b5 40%,#fff 60%,#7c8299)" }}>
            <div style={{ position: "relative", width: "100%", height: "100%" }}>
              <Slot k={`${id}.photo`} x={0} y={0} w={238} shape="circle" g={g} />
            </div>
          </div>
          {/* labels */}
          <div className="f-cond" style={{ position: "absolute", left: 28, top: 306, color: ink, fontSize: 18, fontWeight: 900, letterSpacing: 1 }}>
            <Ed k={`${id}.rank`} html={rank} />
          </div>
          {tied && <div className="f-cond" style={{ position: "absolute", right: 76, top: 306, background: "#e8ff5a", color: "#151515", fontSize: 18, fontWeight: 900, padding: "0 8px", borderRadius: 4 }}><Ed k={`${id}.tied`} html="TIED" /></div>}
          <div className="f-cond" style={{ position: "absolute", left: 28, top: 330, width: 290, color: ink, fontSize: nfs, fontWeight: 900, lineHeight: "70px", textTransform: "uppercase", whiteSpace: "nowrap" }}>
            <Ed k={`${id}.name`} html={name} style={{ whiteSpace: "nowrap" }} />
          </div>
          <div style={{ position: "absolute", left: 28, top: 422, width: 290, height: 2, background: ink, opacity: 0.6 }} />
          <div className="f-cond" style={{ position: "absolute", left: 28, top: 436, color: ink, fontSize: 18, fontWeight: 900, letterSpacing: 1 }}><Ed k={`${id}.l1`} html="TOP FAN %" /></div>
          <div className="f-cond" style={{ position: "absolute", left: 170, top: 436, color: ink, fontSize: 18, fontWeight: 900, letterSpacing: 1 }}><Ed k={`${id}.l2`} html="GLOBAL FAN #" /></div>
          <div className="f-cond" style={{ position: "absolute", left: 28, top: 468, color: ink, fontSize: 30, fontWeight: 900, lineHeight: "40px" }}><Ed k={`${id}.fan`} html={fan} /></div>
          <div className="f-cond" style={{ position: "absolute", left: 170, top: 468, color: ink, fontSize: 30, fontWeight: 900, lineHeight: "40px" }}><Ed k={`${id}.global`} html={global} /></div>
          <div className="f-cond" style={{ position: "absolute", right: 0, bottom: 14, width: 60, textAlign: "center", color: "#151515", fontSize: 15, fontWeight: 900 }}><Ed k={`${id}.plays`} html={plays} /></div>
        </div>
      </div>
    </div>
  );
}
