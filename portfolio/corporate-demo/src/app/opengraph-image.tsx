import { ImageResponse } from "next/og";

export const alt = "Halden — Arquitectura e Ingeniería · Proyecto demostrativo de INIMEG ANALYTICS";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f2efe8", padding: 72, color: "#151513" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", position: "relative", width: 56, height: 56 }}>
            <div style={{ position: "absolute", left: 8, top: 6, width: 10, height: 44, background: "#151513" }} />
            <div style={{ position: "absolute", left: 38, top: 6, width: 10, height: 44, background: "#151513" }} />
            <div style={{ position: "absolute", left: 8, top: 18, width: 40, height: 8, background: "#151513" }} />
            <div style={{ position: "absolute", left: 18, top: 26, width: 20, height: 24, background: "#a5432a" }} />
          </div>
          <div style={{ fontSize: 34, letterSpacing: 12, fontWeight: 600 }}>HALDEN</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, lineHeight: 1, letterSpacing: -2, maxWidth: 950 }}>Edificios que se construyen como se dibujan.</div>
          <div style={{ marginTop: 28, fontSize: 26, color: "#6f6a5f" }}>Arquitectura e Ingeniería · Buenos Aires — Montevideo</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, color: "#6f6a5f", borderTop: "1px solid rgba(21,21,19,0.2)", paddingTop: 20 }}>
          <div>Empresa y contenido ficticios</div>
          <div>Proyecto demostrativo de INIMEG ANALYTICS</div>
        </div>
      </div>
    ),
    size,
  );
}
