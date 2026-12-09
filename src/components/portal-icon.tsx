/** The site's mark as an image: a dark portal with a thin ring of bent light (Apple touch icon). */
import { ImageResponse } from "next/og";

export function renderPortalIcon(size: number) {
  const ring = Math.round(size * 0.55);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#05060a" }}>
        <div
          style={{
            width: ring,
            height: ring,
            borderRadius: "50%",
            background: "#000",
            border: `${Math.max(2, Math.round(size * 0.04))}px solid #f1eee8`,
            boxShadow: `0 0 ${Math.round(size * 0.12)}px ${Math.round(size * 0.03)}px rgba(233, 230, 223, 0.45)`,
          }}
        />
      </div>
    ),
    { width: size, height: size },
  );
}
