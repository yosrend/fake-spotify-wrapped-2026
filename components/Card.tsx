"use client";
import { Ed, Slot, useFrame } from "./core";
import { useStore } from "@/lib/store";

export const CARD_W = 376, CARD_H = 525;

/* Artist trading card in base units (376x525). The card body/tab/ring artwork comes from the Figma
   "Trading card texture" asset (dark) and a recoloured copy (light); everything else is live text. */
export function Card({ id, x, y, sx, sy = sx, rot = 0, dark, name, fan, global, rank, plays, tied, z, g = 0 }: {
  id: string; x: number; y: number; sx: number; sy?: number; rot?: number; dark?: boolean; name: string;
  fan: string; global: string; rank: string; plays: string; tied?: boolean; z?: number; g?: number;
}) {
  const { fid } = useFrame();
  const { texts } = useStore();
  const nm = (texts[`${fid}.${id}.name`] ?? name).replace(/<[^>]*>/g, "");
  const nfs = Math.max(24, Math.min(62, 300 / (Math.max(nm.length, 1) * 0.46)));
  const ink = "#ffffff";
  const tab = "#151515";
  const small = { color: ink, fontSize: 15, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase" } as const;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: CARD_W, height: CARD_H, transform: `rotate(${rot}deg) scale(${sx}, ${sy})`, transformOrigin: "50% 50%", zIndex: z, filter: "drop-shadow(0 8px 18px rgba(0,0,0,.35))" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/assets/art/trading-card-${dark ? "dark" : "light"}.png`} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <Slot k={`${id}.photo`} x={42} y={31} w={237} shape="circle" g={g} />

      {/* tab */}
      <div className="f-cond-v" style={{ position: "absolute", left: 318, top: 62, width: 56, textAlign: "center", color: tab, fontSize: 30, fontWeight: 700, writingMode: "vertical-rl", whiteSpace: "nowrap", lineHeight: "56px" }}>
        <Ed k={`${id}.tab`} html="2026WRAPPED" style={{ display: "inline-block", whiteSpace: "nowrap" }} />
      </div>
      <div className="f-cond-v" style={{ position: "absolute", left: 318, top: 258, width: 56, textAlign: "center", color: tab, fontSize: 12, fontWeight: 700, writingMode: "vertical-rl", whiteSpace: "nowrap", lineHeight: "56px", letterSpacing: 1.2 }}>
        <Ed k={`${id}.rank`} html={rank} style={{ display: "inline-block", whiteSpace: "nowrap" }} />
      </div>
      <div className="f-cond-v" style={{ position: "absolute", left: 318, bottom: 16, width: 56, textAlign: "center", color: tab, fontSize: 13, fontWeight: 700 }}>
        <Ed k={`${id}.plays`} html={plays} style={{ whiteSpace: "nowrap" }} />
      </div>

      {tied && <div className="f-cond" style={{ position: "absolute", left: 200, top: 318, background: "#ecf8f7", color: "#171717", fontSize: 14, fontWeight: 700, padding: "1px 10px", borderRadius: 8 }}><Ed k={`${id}.tied`} html="TIED" /></div>}

      {/* name */}
      <div className="f-cond" style={{ position: "absolute", left: 24, top: 318, width: 292, color: ink, fontSize: nfs, fontWeight: 700, lineHeight: "70px", whiteSpace: "nowrap", letterSpacing: -0.5 }}>
        <Ed k={`${id}.name`} html={name} style={{ whiteSpace: "nowrap" }} />
      </div>

      {/* stats */}
      <div className="f-cond" style={{ position: "absolute", left: 24, top: 434, ...small }}><Ed k={`${id}.l1`} html="TOP FAN %" /></div>
      <div className="f-cond" style={{ position: "absolute", left: 150, top: 434, ...small }}><Ed k={`${id}.l2`} html="GLOBAL FAN #" /></div>
      <div className="f-cond" style={{ position: "absolute", left: 24, top: 456, color: ink, fontSize: 34, fontWeight: 700, lineHeight: "44px" }}><Ed k={`${id}.fan`} html={fan} /></div>
      <div className="f-cond" style={{ position: "absolute", left: 150, top: 456, color: ink, fontSize: 34, fontWeight: 700, lineHeight: "44px" }}><Ed k={`${id}.global`} html={global} /></div>
    </div>
  );
}
