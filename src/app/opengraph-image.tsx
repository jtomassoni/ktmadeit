import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#FAF7F2",
          color: "#354B3D",
          padding: 80,
        }}
      >
        <div style={{ fontSize: 72 }}>Katie Did</div>
        <div style={{ fontSize: 32, marginTop: 16 }}>Who made that? Katie Did.</div>
        <div style={{ fontSize: 24, marginTop: 24, color: "#C77D62" }}>Denver, Colorado</div>
      </div>
    ),
    size,
  );
}
