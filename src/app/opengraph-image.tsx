import { ImageResponse } from "next/og";

export const alt = "Trusted Word, a private one-word log";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#e7f2ea",
          color: "#17261d",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4 }}>TRUSTED WORD</div>
        <div style={{ fontSize: 84, marginTop: 24, lineHeight: 1 }}>One word for the day.</div>
        <div style={{ fontSize: 32, marginTop: 28, color: "#2c6848" }}>A private log. A name stored as text.</div>
      </div>
    ),
    size,
  );
}
