// Keep only <b> and <br>; everything else becomes plain text with line breaks.
export function sanitize(html: string): string {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const out: string[] = [];
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const walk = (n: Node, bold: boolean) => {
    n.childNodes.forEach((c) => {
      if (c.nodeType === 3) {
        const t = (c.textContent ?? "").replace(/ /g, " ");
        if (t) out.push(bold ? `<b>${esc(t)}</b>` : esc(t));
      } else if (c instanceof HTMLElement) {
        const tag = c.tagName.toLowerCase();
        if (tag === "br") out.push("<br>");
        else if (tag === "b" || tag === "strong") walk(c, true);
        else if (tag === "div" || tag === "p") {
          if (out.length && out[out.length - 1] !== "<br>") out.push("<br>");
          walk(c, bold);
        } else {
          const fw = c.style.fontWeight;
          walk(c, bold || fw === "bold" || parseInt(fw || "0") >= 600);
        }
      }
    });
  };
  walk(doc.body, false);
  return out.join("").replace(/<\/b><b>/g, "").replace(/^(<br>)+/, "");
}
