"use client";
import { LiveCtx } from "./core";
import { FRAME_VIEWS } from "./frames";

/** Non-interactive scaled render of a frame (used for neighbours and the filmstrip). */
export default function Preview({ fid, scale }: { fid: string; scale: number }) {
  const View = FRAME_VIEWS[fid];
  return (
    <LiveCtx.Provider value={false}>
      <div style={{ width: 1080 * scale, height: 1920 * scale, overflow: "hidden", pointerEvents: "none" }} aria-hidden>
        <div style={{ width: 1080, height: 1920, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
          <View />
        </div>
      </div>
    </LiveCtx.Provider>
  );
}
