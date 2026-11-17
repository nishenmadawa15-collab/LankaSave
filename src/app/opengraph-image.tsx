import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_IMAGE } from "@/lib/site";

// Default share card for every page (pages can add their own later).
// Uses only next/og's bundled font — nothing is fetched at runtime — so the text
// is English only (the bundled font has no Sinhala/Tamil glyphs).

export const alt = OG_IMAGE.alt;
export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height };
export const contentType = OG_IMAGE.type;

export default async function OpengraphImage() {
  // The white leaf mark (generated from public/images/lankasave-logo.png).
  const mark = await readFile(join(process.cwd(), "public/icons/mark-white.png"), "base64");
  const markSrc = `data:image/png;base64,${mark}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: "#ffffff",
          background: "linear-gradient(135deg, #043a2b 0%, #0a6b4b 55%, #0c7a70 100%)",
          position: "relative",
        }}
      >
        {/* Soft ring, echoing the footer decoration */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -120,
            width: 420,
            height: 420,
            borderRadius: 9999,
            border: "48px solid rgba(255,255,255,0.06)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> */}
          <img src={markSrc} width={84} height={84} alt="" />
          <div style={{ display: "flex", fontSize: 56, fontWeight: 700, letterSpacing: -1 }}>
            <span>Lanka</span>
            <span style={{ color: "#f6b93b" }}>Save</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 96, height: 8, borderRadius: 8, background: "#f6b93b", marginBottom: 32 }} />
          <div style={{ display: "flex", fontSize: 66, lineHeight: 1.12, maxWidth: 960, letterSpacing: -1 }}>
            Plan your savings goal — in Sinhala, English and Tamil
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "rgba(255,255,255,0.8)" }}>
          <div style={{ width: 14, height: 14, borderRadius: 9999, background: "#f6b93b" }} />
          <span>Savings & investment goal planner for Sri Lanka · LKR</span>
        </div>
      </div>
    ),
    size,
  );
}
