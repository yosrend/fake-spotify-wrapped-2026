"use client";
import React from "react";
import { Ed, Shell, Slot, Txt, useFrame } from "./core";
import { Card, CARD_H, CARD_W } from "./Card";
import { FRAMES } from "@/lib/data";

const meta = (id: string) => FRAMES.find((f) => f.id === id)!;
function F({ id, children }: { id: string; children: React.ReactNode }) {
  const m = meta(id);
  return <Shell fid={id} bg={m.bg} color={m.color}>{children}</Shell>;
}

/* centered row of editable parts */
function Row({ y, gap, children }: { y: number; gap: number; children: React.ReactNode }) {
  return <div style={{ position: "absolute", left: 0, top: y, width: 1080, display: "flex", justifyContent: "center", alignItems: "baseline", gap }}>{children}</div>;
}
function Inl({ k, html, fs, f = "body", fw, lh, ls }: { k: string; html: string; fs: number; f?: string; fw?: number; lh?: number; ls?: number }) {
  const { color } = useFrame();
  return <Ed k={k} html={html} className={`f-${f}`} style={{ fontSize: fs, color, fontWeight: fw, lineHeight: lh ? `${lh}px` : 1.2, letterSpacing: ls, whiteSpace: "pre" }} />;
}

/* ---------------- Year frames ---------------- */
type Year = {
  id: string; year: number; shape: "square" | "circle"; img: [number, number, number];
  extra?: [number, number, number]; t: { y: number; fs: number; lh: number; ls?: number }; s: { y: number; fs: number; lh: number; w: number; html: string };
};
const YEARS: Year[] = [
  { id: "y2017", year: 2017, shape: "square", img: [177, 591.56, 461.4], extra: [660, 699.38, 243.75], t: { y: 378.75, fs: 85.1, lh: 96.9 }, s: { y: 1170, fs: 45, lh: 64.9, w: 975, html: "<b>÷ (Deluxe)</b> by <b>Ed Sheeran</b> was my favorite,<br>with <b>1,734</b> minutes streamed. I’ve played<br>them <b>1,785</b> times since." } },
  { id: "y2024", year: 2024, shape: "square", img: [281.63, 564, 516.75], t: { y: 378.75, fs: 84.75, lh: 96.9 }, s: { y: 1170, fs: 45, lh: 64.9, w: 975, html: "If my 2024 had a soundtrack, it would be<br><b>Short n’ Sweet</b> by <b>Sabrina</b><br><b>Carpenter</b>. I played it <b>434</b> times." } },
  { id: "y2018", year: 2018, shape: "circle", img: [282, 595.5, 516], t: { y: 412.5, fs: 85, lh: 96.9 }, s: { y: 1203.75, fs: 45.375, lh: 64.9, w: 975, html: "<b>Ariana Grande</b> and I really clicked. I’ve heard<br>them <b>560</b> times since." } },
  { id: "y2023", year: 2023, shape: "circle", img: [282, 565.13, 516], t: { y: 378.75, fs: 85.875, lh: 96.9 }, s: { y: 1170, fs: 45.19, lh: 64.9, w: 975, html: "<b>Olivia Rodrigo</b> took over my listening, with<br><b>1,659</b> minutes streamed. I’ve hit play on<br>them <b>1,027</b> times since." } },
  { id: "y2020", year: 2020, shape: "square", img: [284, 532, 512], t: { y: 346, fs: 80, lh: 105.6, ls: 4.83 }, s: { y: 1136, fs: 46, lh: 66, w: 960, html: "I had <b>Blinding Lights</b> by <b>The Weeknd</b><br>on repeat, listening for <b>1,266</b> minutes.<br><b>Watermelon Sugar</b> is still in my rotation<br>today." } },
  { id: "y2025", year: 2025, shape: "circle", img: [284, 598, 512], t: { y: 412, fs: 80, lh: 105.6, ls: 4.67 }, s: { y: 1200, fs: 46, lh: 66, w: 892, html: "<b>Coldplay</b> and I really clicked. I’ve<br>heard them <b>600</b> times since." } },
  { id: "y2019", year: 2019, shape: "circle", img: [284, 598, 512], t: { y: 412, fs: 80, lh: 105.6, ls: 5.5 }, s: { y: 1200, fs: 46, lh: 66, w: 948, html: "My biggest <b>Queen</b> year to date. I spent<br><b>1,869</b> minutes listening to them." } },
  { id: "y2022", year: 2022, shape: "square", img: [284, 566, 512], t: { y: 380, fs: 80, lh: 105.6, ls: 4.67 }, s: { y: 1168, fs: 46, lh: 66, w: 940, html: "This year I listened to <b>As It Was</b> by <b>Harry</b><br><b>Styles</b> for <b>216</b> whole minutes. I’ve<br>played it <b>148</b> times since." } },
  { id: "y2016", year: 2016, shape: "square", img: [282, 564, 514], t: { y: 374, fs: 84.59, lh: 96 }, s: { y: 1162, fs: 45, lh: 66, w: 968, html: "I’ve never listened to Let Me Love You by<br>DJ Snake, Justin Bieber more, streaming<br>it for 20 minutes." } },
  { id: "y2021", year: 2021, shape: "circle", img: [282, 564, 514], t: { y: 374, fs: 83.9, lh: 96 }, s: { y: 1162, fs: 45, lh: 66, w: 968, html: "2021 was when I began listening to<br>Dua Lipa. I played them 212<br>times." } },
];
const yearFrame = (y: Year, gi: number) => function YearFrame() {
  return (
    <F id={y.id}>
      <Txt k="title" html={`My ${y.year}`} y={y.t.y} fs={y.t.fs} lh={y.t.lh} f="head" ta="center" ls={y.t.ls} />
      <Slot k="img" x={y.img[0]} y={y.img[1]} w={y.img[2]} shape={y.shape} g={gi} />
      {y.extra && <Slot k="img2" x={y.extra[0]} y={y.extra[1]} w={y.extra[2]} shape="circle" g={gi + 4} z={2} />}
      <Txt k="story" html={y.s.html} x={(1080 - y.s.w) / 2} y={y.s.y} w={y.s.w} fs={y.s.fs} lh={y.s.lh} ta="center" />
    </F>
  );
};

/* ---------------- Top Albums ---------------- */
function Albums() {
  const rows = [["1", "Midnights", "Taylor Swift"], ["2", "Un Verano Sin Ti", "Bad Bunny"], ["3", "After Hours", "The Weeknd"], ["4", "Certified Lover Boy", "Drake"], ["5", "Hit Me Hard and Soft", "Billie Eilish"]];
  return (
    <F id="albums">
      <Slot k="c1" x={114} y={279.3} w={388} rot={-0.1} g={0} />
      <Slot k="c2" x={220} y={632} w={308} rot={-2.75} g={1} z={2} />
      <Slot k="c3" x={449.2} y={80} w={394} rot={5.5} g={2} />
      <Slot k="c4" x={495} y={466.4} w={242} rot={-1.8} g={3} z={2} />
      <Slot k="c5" x={723.7} y={638} w={243} rot={2.2} g={4} z={2} />
      <Txt k="title" html="My Top Albums" y={154} fs={51.5} lh={62} f="head" ta="center" style={{ zIndex: 5 }} />
      {rows.map(([n, a, b], i) => (
        <React.Fragment key={i}>
          <Txt k={`n${i}`} html={n} x={78} y={1045 + i * 120 + 3} fs={34} lh={40} />
          <Txt k={`a${i}`} html={a} x={134} y={1045 + i * 120} w={868} fs={37.5} lh={54} f="wide" />
          <Txt k={`b${i}`} html={b} x={134} y={1045 + i * 120 + 54} w={868} fs={34} lh={40} />
        </React.Fragment>
      ))}
    </F>
  );
}

/* ---------------- Top Artist / Song / Album ---------------- */
function Trio() {
  return (
    <F id="trio">
      <Slot k="i1" x={388.13} y={473.25} w={390} g={0} z={3} />
      <Slot k="i2" x={39.94} y={168.75} w={390} shape="circle" g={1} z={2} />
      <Slot k="i3" x={656.44} y={104.25} w={390} g={2} />
      <Txt k="l1" html="Top Artist" x={78.75} y={1072.5} fs={35.25} lh={42} />
      <Txt k="l2" html="Top Song" x={562.5} y={1072.5} fs={35.25} lh={42} />
      <Txt k="l3" html="Top Album" x={78.75} y={1443.75} fs={35.25} lh={42} />
      <Txt k="v1" html="Taylor Swift" x={78.75} y={1136.25} w={468} fs={62.6} lh={78.75} f="head" />
      <Txt k="v2" html="Cruel<br>Summer" x={562.5} y={1136.25} w={502} fs={61.9} lh={78.75} f="head" />
      <Txt k="v3" html="Midnights" x={78.75} y={1507.5} w={468} fs={62.6} lh={78.75} f="wide" />
      <Txt k="s1" html="Top <b>0.6%</b> fan" x={78.75} y={1233.75} w={468} fs={35.25} lh={42} />
      <Txt k="s2" html="<b>32 plays</b>" x={562.5} y={1312.5} w={468} fs={35.25} lh={42} />
      <Txt k="s3" html="<b>590 minutes</b>" x={78.75} y={1601.25} w={468} fs={35.25} lh={42} />
    </F>
  );
}

/* ---------------- Top Artists ---------------- */
function boxAt(bx: number, by: number, w: number, h: number, rot: number) {
  const r = (Math.abs(rot) * Math.PI) / 180;
  const bw = w * Math.cos(r) + h * Math.sin(r);
  const bh = w * Math.sin(r) + h * Math.cos(r);
  return { x: bx + bw / 2 - CARD_W / 2, y: by + bh / 2 - CARD_H / 2, sx: w / CARD_W, sy: h / CARD_H };
}
function Artists() {
  const B = boxAt(139.88, 236.83, 376.1, 525, -4.2), S = boxAt(517.28, 284.25, 355.1, 476.25, 4);
  const D = boxAt(650.31, 795, 309.4, 435, 3.6), P = { x: 386.25 + 156 - CARD_W / 2, y: 802.5 + 218.05 - CARD_H / 2, sx: 312 / CARD_W, sy: 436.1 / CARD_H };
  const H = boxAt(65.25, 796.03, 313.9, 436.1, -3.1);
  const list = ["Taylor Swift", "Drake", "The Weeknd", "Bad Bunny", "Billie Eilish"];
  const tops = [1321.5, 1399.31, 1477.13, 1554.94, 1632.75];
  return (
    <F id="artists">
      <Txt k="title" html="My Top Artists" y={127.5} fs={49.3} lh={60} f="head" ta="center" />
      <Card id="bethel" {...B} rot={-4.2} name="Taylor Swift" fan="0.6%" global="146,951" rank="1ST TOP ARTIST" plays="601" g={0} />
      <Card id="s510" {...S} rot={4} dark name="Drake" fan="2%" global="30,520" rank="2ND TOP ARTIST" plays="586" g={1} />
      <Card id="denny" {...D} rot={3.6} name="Billie Eilish" fan="3%" global="183,018" rank="5TH TOP ARTIST" plays="556" g={2} />
      <Card id="perunggu" {...P} name="Bad Bunny" fan="1%" global="321,768" rank="4TH TOP ARTIST" plays="615" g={3} />
      <Card id="hindia" {...H} rot={-3.1} dark name="The Weeknd" fan="1%" global="677,082" rank="3RD TOP ARTIST" plays="622" g={4} />
      {list.map((n, i) => (
        <Row key={i} y={tops[i]} gap={22}>
          <Inl k={`r${i}`} html={String(i + 1)} fs={36} />
          <Inl k={`n${i}`} html={n} fs={35.8} f="wide" />
        </Row>
      ))}
    </F>
  );
}

/* ---------------- Connected ---------------- */
function Connected() {
  return (
    <F id="connected">
      <Txt k="title" html="How We’re Connected" y={270} fs={48.56} lh={58} f="head" ta="center" />
      <Slot k="a" x={215.25} y={442.69} w={296.25} shape="none" src="/assets/art/listening-globe.png" g={3} />
      <Slot k="b" x={566.44} y={442.69} w={296.25} shape="circle" g={7} />
      <Slot k="c" x={215.25} y={791.63} w={296.25} shape="square" g={0} />
      <Slot k="d" x={566.44} y={791.63} w={296.25} shape="none" src="/assets/art/connected-listeners.png" g={4} />
      <Txt k="p1" html="We both jump from <b>Drake</b> to <b>Taylor Swift</b> without missing<br>a beat." x={37.5} y={1203.75} w={1005} fs={34.9} lh={49.3} ta="center" />
      <Txt k="p2" html="<b>23</b> of our top artists are the same. We each played<br><b>Anti-Hero</b> by <b>Taylor Swift</b> <b>25</b> times." x={37.5} y={1335} w={1005} fs={34.9} lh={49.3} ta="center" />
    </F>
  );
}

/* ---------------- First song ---------------- */
function First() {
  return (
    <F id="first">
      <Slot k="cover" x={200.25} y={350.44} w={679.5} g={10} />
      <Txt k="eyebrow" html="My First Song of 2026" y={1091.25} fs={48.19} lh={60.7} f="head" ta="center" />
      <Txt k="song" html="Flowers by<br>Miley Cyrus" x={60} y={1166.25} w={960} fs={75.75} lh={94.5} f="wide" ta="center" />
      <Txt k="when" html="On January 1 at 12:02 PM" y={1425} fs={48.19} lh={60} f="wide" ta="center" />
    </F>
  );
}

/* ---------------- Listening age & status ---------------- */
function AgeStatus() {
  return (
    <F id="ageStatus">
      <Slot k="photo" x={162} y={106} w={756} shape="circle" g={9} />
      <Txt k="l1" html="Listening Age" x={80} y={1178} fs={34.8} lh={42} />
      <Txt k="l2" html="Sound Status" x={564} y={1178} fs={34.8} lh={42} />
      <Txt k="l3" html="Listening Place" x={80} y={1402} fs={34.8} lh={42} />
      <Txt k="v1" html="23" x={80} y={1242} w={440} fs={62.4} lh={82.4} f="head" />
      <Txt k="v2" html="Single" x={564} y={1242} w={440} fs={62.4} lh={82.4} f="head" />
      <Txt k="v3" html="A city street as the rain lets up" x={80} y={1466} w={940} fs={59} lh={77.9} f="head" ls={-0.84} />
    </F>
  );
}

/* ---------------- Playlists ---------------- */
function Playlists() {
  const rows: [string, string, number][] = [["2", "Release Radar", 1310], ["3", "On Repeat", 1376], ["4", "Discover Weekly", 1440], ["5", "Throwback Thursday Mix", 1506]];
  return (
    <F id="playlists">
      <Slot k="s1" x={774} y={320} w={160} g={1} />
      <Slot k="s2" x={82} y={694} w={160} g={2} />
      <Slot k="s3" x={188} y={786} w={160} g={3} />
      <Slot k="s4" x={838} y={602} w={160} g={4} />
      <Slot k="m" x={284} y={378} w={512} shape="square" src="/assets/art/daily-mixes-cover.png" g={7} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/icons/mark-playlist-cover.svg" alt="" style={{ position: "absolute", left: 302, top: 396, width: 38, height: 38, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 296, top: 800, width: 488, height: 62, background: "#efff41", pointerEvents: "none" }} />
      <Txt k="cover" html="Daily Mixes" x={306} y={802} w={460} fs={44} lh={58} f="head" c="#151515" />
      <Txt k="title" html="My Top Playlists" y={1050} fs={46} lh={56} f="head" ta="center" ls={2.4} />
      <Txt k="top" html="Daily Mixes" y={1114} fs={96} lh={116} f="wide" ta="center" ls={4.6} />
      {rows.map(([n, name, y], i) => (
        <Row key={i} y={y} gap={18}>
          <Inl k={`r${i}`} html={n} fs={34} />
          <Inl k={`n${i}`} html={name} fs={i === 3 ? 34.92 : 36} f="wide" />
        </Row>
      ))}
    </F>
  );
}

/* ---------------- Genres ---------------- */
function Genres() {
  const g = ["Pop", "Hip Hop", "Indie Pop", "R&amp;B", "Alternative Rock"];
  const lines = [532, 734, 936, 1138, 1340, 1542];
  const rt = [604, 806, 1008, 1210, 1412], gt = [590, 792, 994, 1196, 1410];
  return (
    <F id="genres">
      <Txt k="title" html="My Top Genres" y={376} fs={48} lh={58} f="head" ta="center" ls={3.25} />
      {lines.map((y) => <div key={y} style={{ position: "absolute", left: 160, top: y, width: 760, height: 2, background: "#c1c2a6" }} />)}
      {g.map((name, i) => (
        <React.Fragment key={i}>
          <Txt k={`r${i}`} html={String(i + 1)} x={160} y={rt[i]} fs={46} lh={56} />
          <Txt k={`g${i}`} html={name} x={232} y={gt[i]} w={800} fs={i === 4 ? 46 : 63} lh={i === 4 ? 56 : 76} f="wide" />
        </React.Fragment>
      ))}
    </F>
  );
}

/* ---------------- Summary ---------------- */
function Summary() {
  const A = ["Taylor Swift", "Drake", "The Weeknd", "Bad Bunny", "Billie Eilish"];
  const S = ["Cruel Summer", "Anti-Hero", "Blinding Lights", "Flowers", "As It Was"];
  const tops = [1100, 1156, 1212, 1268, 1324];
  return (
    <F id="summary">
      <Slot k="photo" x={162} y={106} w={756} g={8} />
      <Txt k="h1" html="Top Artists" x={80} y={1040} fs={30} lh={36} />
      <Txt k="h2" html="Top Songs" x={564} y={1040} fs={30} lh={36} />
      {tops.map((y, i) => (
        <React.Fragment key={i}>
          <Txt k={`a${i}`} html={`${i + 1}  ${A[i]}`} x={80} y={y} w={470} fs={38} lh={52} f="head" style={{ whiteSpace: "pre", overflow: "hidden" }} />
          <Txt k={`s${i}`} html={`${i + 1}  ${S[i]}`} x={564} y={y} w={470} fs={38} lh={52} f="head" style={{ whiteSpace: "pre", overflow: "hidden" }} />
        </React.Fragment>
      ))}
      <Txt k="l1" html="Minutes Listened" x={80} y={1460} fs={30} lh={36} />
      <Txt k="l2" html="Top Genre" x={564} y={1460} fs={30} lh={36} />
      <Txt k="v1" html="46,006" x={80} y={1510} w={460} fs={62} lh={78} f="head" />
      <Txt k="v2" html="Pop" x={564} y={1510} w={460} fs={60} lh={78} f="head" />
    </F>
  );
}

/* ---------------- Twin / Age / Status / #2 ---------------- */
function Twin() {
  const g = [["Age", "34", 78, 936, 49.689], ["Star sign", "Virgo", 546, 936, 54.586], ["Usually listens", "Afternoon", 78, 1108, 51.238], ["Joined Spotify", "July 2016", 546, 1108, 51.837]] as const;
  return (
    <F id="twin">
      <Slot k="badge" x={366} y={98} w={348} h={360} shape="none" src="/assets/art/audio-twin-badge.png" g={3} />
      <Txt k="title" html="My Audio Twin" y={522} fs={52.268} lh={68} f="head" ta="center" />
      <Txt k="near" html="Located close to:" y={648} fs={34} lh={50} ta="center" />
      <Txt k="place" html="Haarlem,<br>Netherlands" y={710} fs={67.368} lh={78} f="wide" ta="center" />
      {g.map(([l, v, x, y, fs], i) => (
        <React.Fragment key={i}>
          <Txt k={`l${i}`} html={l} x={x} y={y} w={456} fs={34} lh={50} ta="center" />
          <Txt k={`v${i}`} html={v} x={x} y={y + 60} w={456} fs={fs} lh={68} f="wide" ta="center" />
        </React.Fragment>
      ))}
    </F>
  );
}
function Age() {
  return (
    <F id="age">
      <Txt k="title" html="My Listening Age" y={564} fs={67.647} lh={86} f="head" ta="center" />
      <Txt k="n" html="23" x={72} y={646} w={936} fs={465.823} lh={550} f="head" ta="center" />
      <Txt k="sub" html="That’s 1 year older than last year." x={74} y={1230} w={932} fs={45} lh={66} ta="center" />
    </F>
  );
}
function Status() {
  return (
    <F id="status">
      <Slot k="art" x={154} y={544} w={708} h={586} shape="none" src="/assets/art/binoculars.png" g={8} />
      <Txt k="title" html="My Sound Status" y={160} fs={50.546} lh={64} f="head" ta="center" />
      <Txt k="v" html="Single" y={226} fs={85.588} lh={104} f="wide" ta="center" />
      <Txt k="p" html="I like to play the field. 369 artists made<br>their way into my listening for the first<br>time ever. There was always a new sound<br>catching my ear." x={50} y={1310} w={980} fs={45} lh={66} ta="center" />
    </F>
  );
}
function Second() {
  const r = (cx: number, cy: number, w: number, lh: number) => ({ x: cx - w / 2, y: cy - lh / 2, w, lh });
  const T = (k: string, html: string, cx: number, cy: number, w: number, lh: number, fs: number, f: "head" | "wide" | "body", rot: number, c: string, extra?: React.CSSProperties) => {
    const p = r(cx, cy, w, lh);
    return <Txt k={k} html={html} x={p.x} y={p.y} w={w} fs={fs} lh={lh} f={f} c={c} style={{ transform: `rotate(${rot}deg)`, zIndex: 4, ...extra }} />;
  };
  return (
    <F id="second">
      <Txt k="title" html="My #2 Artist" y={140} fs={51.485} lh={68} f="head" ta="center" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/art/trading-card-dark.png" alt="" style={{ position: "absolute", left: 62, top: 312, width: 954, height: 1286 }} />
      <Slot k="portrait" x={170} y={384} w={604} shape="circle" g={1} z={2} />
      <div style={{ position: "absolute", left: 407.5, top: 1503, width: 52, height: 24, borderRadius: 10, background: "#ecf8f7", transform: "rotate(2.3deg)", zIndex: 3 }} />
      {T("name", "Drake", 355.8, 1169.5, 474, 148, 118, "head", 2.3, "#ecf8f7", { whiteSpace: "nowrap" })}
      {T("l1", "TOP FAN %", 251.1, 1382.4, 272, 38, 24, "wide", 2.3, "#ecf8f7")}
      {T("fan", "2%", 240.3, 1446.2, 260, 78, 56, "head", 2.3, "#ecf8f7")}
      {T("l2", "GLOBAL FAN #", 586.1, 1396.1, 354, 38, 24, "wide", 2.3, "#ecf8f7")}
      {T("global", "30,520", 559.3, 1457.1, 306, 78, 56, "head", 2.3, "#ecf8f7")}
      <Txt k="tied" html="TIED" x={413.4} y={1503.8} w={88} fs={15} lh={26} f="mid" c="#171717" style={{ transform: "rotate(2.3deg)", zIndex: 4 }} />
      {T("tab", "2026WRAPPED", 915.7, 655.4, 414, 72, 52.38, "head", 92.3, "#171717", { whiteSpace: "nowrap", textAlign: "center" })}
      {T("rank", "2ND TOP ARTIST", 934, 1115.2, 300, 32, 21, "head", 92.3, "#171717", { whiteSpace: "nowrap", textAlign: "center" })}
      {T("num", "586", 918.2, 1494.2, 90, 36, 26, "head", 92.3, "#171717", { whiteSpace: "nowrap", textAlign: "center" })}
    </F>
  );
}

export const FRAME_VIEWS: Record<string, React.ComponentType> = {
  albums: Albums, trio: Trio, artists: Artists, connected: Connected, first: First, ageStatus: AgeStatus,
  playlists: Playlists, genres: Genres, summary: Summary, twin: Twin, age: Age, status: Status, second: Second,
  ...Object.fromEntries(YEARS.map((y, i) => [y.id, yearFrame(y, i)])),
};
