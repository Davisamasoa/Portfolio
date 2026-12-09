import type { CSSProperties } from "react";
import { cx } from "./cx";

/**
 * The Niveling mark: the flat Hunter, like the app's BrandLogo.tsx. The art is
 * split by brightness into four white layers (public/u/niv/brand/); each is
 * painted with one color of the theme (CSS mask) and they are stacked darkest
 * first, with the app's same tints: body (mid mixed into the background), mid,
 * top, white glow.
 */
const tints = [
  "color-mix(in srgb, var(--logo-mid) 22%, var(--bg-app))",
  "var(--logo-mid)",
  "var(--logo-top)",
  "#ffffff",
];

export function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <span className={cx("nv-logo", className)} style={{ width: size, height: size }} aria-hidden="true">
      {tints.map((tint, k) => (
        <span key={k} style={{ background: tint, "--m": `url(/u/niv/brand/mark-sm-${k}.png)` } as CSSProperties}></span>
      ))}
    </span>
  );
}
