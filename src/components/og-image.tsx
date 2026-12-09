import { ImageResponse } from "next/og";
import { dictionaries, profile, type Locale } from "@/content";

export const ogSize = { width: 1200, height: 630 };

export function renderOgImage(locale: Locale) {
  const t = dictionaries[locale];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0b0a09",
          color: "#ece6da",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#8d867b" }}>
          <span style={{ color: "#ece6da" }}>{profile.name}</span>
          <span>{t.hero.role}</span>
        </div>
        <div style={{ fontSize: 72, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2.5, maxWidth: 980 }}>{t.hero.statement}</div>
        <div style={{ display: "flex", paddingTop: 24, fontSize: 24, color: "#c9a25a" }}>
          {profile.email}
        </div>
      </div>
    ),
    ogSize,
  );
}
