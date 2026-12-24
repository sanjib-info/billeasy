import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "BillEasy free billing for small shops, with a sample receipt";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function designToken(css: string, name: string) {
  const value = css.match(new RegExp(`(?:^|\\n)\\s*--${name}:\\s*([^;]+);`))?.[1].trim();
  if (!value) throw new Error(`Missing design token: ${name}`);
  return value;
}

export default function OpenGraphImage() {
  const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
  const surface = designToken(css, "page-surface");
  const paper = designToken(css, "panel-surface");
  const ink = designToken(css, "ink");
  const accent = designToken(css, "accent");
  const accentInk = designToken(css, "accent-ink");
  const highlight = designToken(css, "saffron");
  const spacing = Number.parseFloat(designToken(css, "space-lg")) * 16;
  const radius = Number.parseFloat(designToken(css, "radius")) * 16;

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", backgroundColor: surface, color: ink, padding: spacing * 3, alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: spacing, width: "62%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: spacing / 2, fontSize: 34, fontWeight: 700 }}>
          <div style={{ display: "flex", backgroundColor: accent, color: accentInk, borderRadius: radius, padding: spacing / 2 }}>B</div>
          BillEasy
        </div>
        <div style={{ display: "flex", fontSize: 64, lineHeight: 1.1, fontWeight: 700 }}>Bills for every shop, free forever.</div>
        <div style={{ display: "flex", fontSize: 28 }}>Create, track and print clear bills.</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: spacing / 2, backgroundColor: paper, color: ink, padding: spacing, width: "30%", borderRadius: radius, fontSize: 24 }}>
        <div style={{ display: "flex", color: accent, fontWeight: 700 }}>SAMPLE BILL</div>
        <div style={{ display: "flex", fontWeight: 700 }}>Corner Kirana</div>
        <div style={{ display: "flex", height: 4, backgroundColor: highlight }} />
        <div style={{ display: "flex", justifyContent: "space-between" }}><span>Rice</span><span>120.00</span></div>
        <div style={{ display: "flex", justifyContent: "space-between" }}><span>Tea</span><span>90.00</span></div>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}><span>Total</span><span>210.00</span></div>
      </div>
    </div>,
    size,
  );
}
